# Real-Time Collaboration System Documentation

This document provides a detailed overview of the real-time collaboration architecture and features implemented in the No-Code API Builder.

---

## 🚀 Overview

The collaboration system enables multiple developers to work on the same API project and flow simultaneously. It handles live synchronization of canvas elements (nodes and edges), shared user presence, real-time cursor tracking, and collaborative execution monitoring.

### Key Components
- **CRDT (Yjs)**: Conflict-free Replicated Data Types for consistent flow state across clients.
- **Socket.IO**: The communication backbone for events and data streaming.
- **Redis**: Persistence layer for collaborative documents.
- **React Context**: Centralized frontend state management for collaboration.

---

## 🧠 Core Concepts

### 1. Conflict-Free Replicated Data Types (CRDTs)
We use **Yjs** to manage the shared state of `nodes` and `edges`.
- **Consistency**: Ensures that even if two users edit the same node at the same time, the state eventually converges to the same result for everyone.
- **Granularity**: Only the changes (updates) are sent over the wire, not the entire flow.

### 2. Room-Based Communication
Collaboration is scoped using Socket.IO namespaces and rooms:
- **Project Room**: `project:{projectId}` - Used for presence and execution broadcasts.
- **Flow Room**: `project:{projectId}:flow:{flowId}` - Used for Yjs document synchronization.

### 3. Presence & Awareness
We distinguish between "Online" (being in the project) and "Active" (moving cursors on a specific flow).
- **Online Users**: Tracked via server-side session management in `projectPresence` Map.
- **Awareness**: Yjs-native awareness tracks ephemeral states like mouse positions (cursors).

---

## ✨ Features

### 🛠️ Live Flow Sync
When you move a node or change a configuration in the `FlowEditor`, the change is instantly propagated to all other users in that flow.
- **Sanitization**: Before syncing, data is sanitized to ensure only critical properties (id, type, position, data) are transmitted.
- **Optimization**: The `YJS_ORIGIN` constant prevents infinite loops where a remote update triggers a local update.

### 👥 Multi-User Presence
A UI indicator shows who is currently viewing the project.
- **Auto-Join**: Users join the project room automatically on the dashboard or builder.
- **Real-time updates**: User list updates instantly when someone joins or leaves.

### 🖱️ Shared Cursors
Real-time "ghost cursors" appear on the canvas for every active user.
- **Identification**: Each cursor is labeled with the user's username.
- **Efficiency**: Cursor positions are updated via the Yjs awareness protocol, which is highly optimized for high-frequency events.

### ⚡ Collaborative Execution
If a user clicks "Run" on a flow, the execution progress is shared.
- **Terminal Logs**: Live logs from the execution are broadcasted.
- **Node Status**: Active nodes glow for everyone in the room.
- **Broadcast**: The executing client emits `flow:execution-broadcast`, which server relays via `flow:execution-update`.

---

## 🏗️ Technical Architecture

### Backend ([server.js](file:///home/phd/Desktop/no-code-api/backend/server.js))
- **`y-socket.io`**: Integrates Yjs with Socket.IO.
- **Redis Persistence**:
  ```javascript
  ySocketIO.on("document-update", async (doc, update) => {
    const key = `yjs:v2:doc:${doc.name}`;
    const state = Y.encodeStateAsUpdate(doc);
    const base64Str = Buffer.from(state).toString('base64');
    await redisClient.set(key, base64Str);
  });
  ```
- **Access Control**: Middleware verifies JWT tokens and project membership before allowing a socket connection to a room.

### Frontend ([ProjectBuilderCollabContext.jsx](file:///home/phd/Desktop/no-code-api/frontend/src/context/ProjectBuilderCollabContext.jsx))
- **[ProjectBuilderCollabProvider](file:///home/phd/Desktop/no-code-api/frontend/src/context/ProjectBuilderCollabContext.jsx#82-367)**: Wraps the builder to provide collaboration logic.
- **`publishFlowState`**: Function to push local changes to the shared document.
- **Awareness Listener**:
  ```javascript
  provider.awareness.on("change", () => {
    const states = Array.from(provider.awareness.getStates().entries());
    // ... map to cursors state
  });
  ```

---

## 📝 Example Scenario

1.  **User A** opens "Order API" -> "Process Flow".
2.  **User B** opens the same flow.
3.  **User B** moves a "Database" node.
4.  **Yjs** detects the change in `nodesMap`, creates a binary update.
5.  **Socket.IO** sends update to Server.
6.  **Server** relays to **User A** and saves to **Redis**.
7.  **User A**'s `FlowEditor` receives the update, `nodesMap.observe` triggers, and the UI re-renders with the new position.

---

## 👥 Project & Member Management

Collaboration begins with granting access to other developers. This is managed through our robust Invitation and Roles system.

### 1. Inviting Collaborators
Project owners and admins can invite new members by:
- **Search**: Finding users by username (real-time debounced search in [InvitePage.jsx](file:///home/phd/Desktop/no-code-api/frontend/src/pages/InvitePage.jsx)).
- **Invitations**: Sending an invite request which generates a unique token.
- **Acceptance**: The invited user receives a link (e.g., `/projects/accept/:token`), which adds them to the project with the default `editor` role.

### 2. Role-Based Access Control (RBAC)
Every member has a role that determines their permissions:
- **Owner**: Full control, delete project, manage all members.
- **Admin**: Manage members (except owner), edit flows, view logs.
- **Editor**: Create and edit flows, trigger executions.
- **Viewer**: Read-only access to flows and stats (planned).

### 3. Member Management
The [ProjectMembers](file:///home/phd/Desktop/no-code-api/frontend/src/pages/ProjectMembers.jsx#13-118) page allows authorized users to:
- **View Members**: See everyone currently in the project.
- **Remove Members**: Owners and admins can revoke access for any member (except the owner).

---

## 🔒 Security & Authorization

The collaboration system ensures that data is only shared with authorized individuals:
- **HTTP Middleware**: Every API request for projects or members checks the `project_members` table.
- **Socket Middleware**: When a socket tries to join a room, the server validates:
    1. The user's JWT token is valid.
    2. The user is a member of the project requested.
    3. The flow requested actually belongs to that project.
- **Redis Isolation**: Collaborative documents are stored in Redis using a key format that includes the flow ID, preventing cross-project data leakage.

---

## 🏁 Summary of Built Features

| Feature | Concept | Implementation |
| :--- | :--- | :--- |
| **Flow Sync** | CRDT (Yjs) | Real-time node/edge updates via `nodesMap` and `edgesMap`. |
| **Presence List** | Project Channels | Live list of online members shown in the Builder header. |
| **Real-time Cursors** | Yjs Awareness | High-frequency mouse position sharing with user labels. |
| **Execution Sync** | Socket Relay | Live broadcast of logs and node execution status. |
| **Invitations** | Tokenized Access | Email-based invites with secure acceptance flow. |
| **Persistence** | Redis Cache | Base64-encoded Yjs updates stored in Redis for persistence. |
