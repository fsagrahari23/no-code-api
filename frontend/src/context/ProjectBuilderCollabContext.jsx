"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";
import { envConfig } from "@/lib/config";

const ProjectBuilderCollabContext = createContext(null);

const SOCKET_URL = envConfig.socketUrl;
const YJS_ORIGIN = "builder-collab-local";

const sortById = (items) =>
  [...items].sort((left, right) =>
    String(left.id).localeCompare(String(right.id)),
  );

const sanitizeNode = (node) => ({
  id: node.id,
  type: node.type || "custom",
  position: node.position || { x: 0, y: 0 },
  data: node.data || {},
});

const sanitizeEdge = (edge) => ({
  id: edge.id,
  source: edge.source,
  target: edge.target,
  sourceHandle: edge.sourceHandle || null,
  targetHandle: edge.targetHandle || null,
  type: edge.type || "default",
  label: edge.label || undefined,
});

const serialize = (value) => JSON.stringify(value);

const normalizeUsers = (users = []) => {
  const seen = new Map();

  users.forEach((user) => {
    if (!user?.id || seen.has(user.id)) {
      return;
    }
    seen.set(user.id, user);
  });

  return Array.from(seen.values());
};

const syncYMap = (map, items, sanitizer) => {
  const nextItems = sortById(items.map(sanitizer));
  const nextIds = new Set(nextItems.map((item) => String(item.id)));

  Array.from(map.keys()).forEach((key) => {
    if (!nextIds.has(String(key))) {
      map.delete(key);
    }
  });

  nextItems.forEach((item) => {
    const current = map.get(String(item.id));
    if (serialize(current) !== serialize(item)) {
      map.set(String(item.id), item);
    }
  });
};

const readSharedFlow = (nodesMap, edgesMap) => ({
  nodes: sortById(Array.from(nodesMap.values())),
  edges: sortById(Array.from(edgesMap.values())),
});

export function ProjectBuilderCollabProvider({
  projectId,
  activeFlow,
  children,
}) {
  const { token, user } = useSelector((state) => state.auth);
  const [socketStatus, setSocketStatus] = useState("disconnected");
  const [roomStatus, setRoomStatus] = useState("idle");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [sharedFlowState, setSharedFlowState] = useState(null);
  const [cursors, setCursors] = useState([]);
  const [remoteExecution, setRemoteExecution] = useState(null);

  const socketRef = useRef(null);
  const providerRef = useRef(null);
  const docRef = useRef(null);
  const applyingRemoteRef = useRef(false);

  useEffect(() => {
    if (!token || !projectId) {
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ["websocket"],
      auth: { token },
      withCredentials: true,
    });

    socketRef.current = socket;

    const handleConnect = () => {
      setSocketStatus("connected");
      setRoomStatus("joining");
      socket.emit("project:join", { projectId });
    };

    const handleDisconnect = () => {
      setSocketStatus("disconnected");
      setRoomStatus("idle");
      setOnlineUsers([]);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("project:joined", ({ onlineUsers: joinedUsers }) => {
      setRoomStatus("joined");
      setOnlineUsers(normalizeUsers(joinedUsers));
    });
    socket.on("project:online-users", ({ onlineUsers: nextUsers }) => {
      setOnlineUsers(normalizeUsers(nextUsers));
    });
    socket.on("project:error", () => {
      setRoomStatus("error");
    });
    socket.on("flow:execution-update", ({ flowId, executionState, terminalLogs, nodeStatusMap }) => {
      setRemoteExecution({ flowId, executionState, terminalLogs, nodeStatusMap });
    });

    if (socket.connected) {
      handleConnect();
    } else {
      setSocketStatus("connecting");
    }

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [projectId, token]);

  useEffect(() => {
    if (!token || !projectId || !activeFlow?.id) {
      setSharedFlowState(null);

      if (providerRef.current) {
        providerRef.current.destroy();
        providerRef.current = null;
      }
      if (docRef.current) {
        docRef.current.destroy();
        docRef.current = null;
      }

      return undefined;
    }

    if (providerRef.current) {
      providerRef.current.destroy();
      providerRef.current = null;
    }
    if (docRef.current) {
      docRef.current.destroy();
      docRef.current = null;
    }

    const roomName = `project:${projectId}:flow:${activeFlow.id}`;
    const doc = new Y.Doc();
    const provider = new SocketIOProvider(SOCKET_URL, roomName, doc, {
      auth: {
        token,
        projectId,
        flowId: activeFlow.id,
      },
      autoConnect: true,
    });

    const nodesMap = doc.getMap("nodes");
    const edgesMap = doc.getMap("edges");

    const updateSharedState = () => {
      applyingRemoteRef.current = true;
      setSharedFlowState({
        flowId: activeFlow.id,
        ...readSharedFlow(nodesMap, edgesMap),
        synced: provider.synced,
      });

      window.clearTimeout(updateSharedState.releaseTimer);
      updateSharedState.releaseTimer = window.setTimeout(() => {
        applyingRemoteRef.current = false;
      }, 0);
    };

    updateSharedState.releaseTimer = null;

    const bootstrapSharedDoc = () => {
      const isEmpty = nodesMap.size === 0 && edgesMap.size === 0;

      if (!isEmpty) {
        updateSharedState();
        return;
      }

      doc.transact(() => {
        syncYMap(nodesMap, activeFlow.nodes || [], sanitizeNode);
        syncYMap(edgesMap, activeFlow.edges || [], sanitizeEdge);
      }, YJS_ORIGIN);

      updateSharedState();
    };

    const handleSync = (isSynced) => {
      if (!isSynced) {
        setSharedFlowState((prev) =>
          prev
            ? {
                ...prev,
                synced: false,
              }
            : prev,
        );
        return;
      }

      bootstrapSharedDoc();
    };

    const handleMapChange = () => {
      updateSharedState();
    };

    const handleAwarenessChange = () => {
      const states = Array.from(provider.awareness.getStates().entries());
      const newCursors = states
        .filter(
          ([clientId, state]) =>
            clientId !== doc.clientID && state.user && state.cursor
        )
        .map(([clientId, state]) => ({
          clientId,
          ...state.user,
          cursor: state.cursor,
        }));
      setCursors(newCursors);
    };

    provider.awareness.on("change", handleAwarenessChange);
    provider.awareness.setLocalStateField("user", {
      id: user?.id,
      username: user?.username,
      email: user?.email,
    });

    provider.on("sync", handleSync);
    nodesMap.observe(handleMapChange);
    edgesMap.observe(handleMapChange);
    updateSharedState();

    providerRef.current = provider;
    docRef.current = doc;

    return () => {
      provider.awareness.off("change", handleAwarenessChange);
      provider.off("sync", handleSync);
      nodesMap.unobserve(handleMapChange);
      edgesMap.unobserve(handleMapChange);
      provider.destroy();
      doc.destroy();
      providerRef.current = null;
      docRef.current = null;
      setSharedFlowState(null);
    };
  }, [activeFlow?.id, projectId, token, user?.id, user?.username, user?.email]);

  const updateCursor = useCallback((position) => {
    if (providerRef.current?.awareness) {
      providerRef.current.awareness.setLocalStateField("cursor", position);
    }
  }, []);

  const publishFlowState = useCallback(
    ({ flowId, nodes, edges }) => {
      const doc = docRef.current;
      const provider = providerRef.current;

      if (
        !doc ||
        !provider ||
        !provider.synced ||
        applyingRemoteRef.current ||
        !activeFlow?.id ||
        String(flowId) !== String(activeFlow.id)
      ) {
        return;
      }

      const nodesMap = doc.getMap("nodes");
      const edgesMap = doc.getMap("edges");

      doc.transact(() => {
        syncYMap(nodesMap, nodes || [], sanitizeNode);
        syncYMap(edgesMap, edges || [], sanitizeEdge);
      }, YJS_ORIGIN);
    },
    [activeFlow?.id],
  );

  const broadcastExecution = useCallback(({ flowId, executionState, terminalLogs, nodeStatusMap }) => {
    const socket = socketRef.current;
    if (!socket || !projectId) return;
    socket.emit("flow:execution-broadcast", {
      projectId,
      flowId,
      executionState,
      terminalLogs,
      nodeStatusMap,
    });
  }, [projectId]);

  const value = useMemo(
    () => ({
      socketStatus,
      roomStatus,
      onlineUsers,
      sharedFlowState,
      publishFlowState,
      cursors,
      updateCursor,
      remoteExecution,
      broadcastExecution,
      hasActiveCollaboration: Boolean(activeFlow?.id && sharedFlowState),
    }),
    [
      activeFlow?.id,
      onlineUsers,
      publishFlowState,
      roomStatus,
      sharedFlowState,
      socketStatus,
      cursors,
      updateCursor,
      remoteExecution,
      broadcastExecution,
    ],
  );

  return (
    <ProjectBuilderCollabContext.Provider value={value}>
      {children}
    </ProjectBuilderCollabContext.Provider>
  );
}

export function useProjectBuilderCollab() {
  const context = useContext(ProjectBuilderCollabContext);

  if (!context) {
    throw new Error(
      "useProjectBuilderCollab must be used within ProjectBuilderCollabProvider",
    );
  }

  return context;
}
