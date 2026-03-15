"use client";

import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import {
  fetchLogs,
  fetchWorkflowTabs,
  fetchWorkflowLogs,
  fetchDeploymentLogs,
} from "../store/slices/logsSlice.js";
import ProjectTabs from "../components/ProjectTabs.jsx";

export default function Logs() {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const { logs, loading, workflowTabs, workflowStats, selectedDeploymentLogs } =
    useSelector((state) => state.logs);
  const [activeFlowId, setActiveFlowId] = useState(null);
  const [selectedDeploymentId, setSelectedDeploymentId] = useState("");

  useEffect(() => {
    dispatch(fetchLogs(projectId));
    dispatch(fetchWorkflowTabs(projectId));
  }, [dispatch, projectId]);

  useEffect(() => {
    if (workflowTabs.length > 0 && !activeFlowId) {
      const firstFlowId = workflowTabs[0].id;
      setActiveFlowId(firstFlowId);
      dispatch(fetchWorkflowLogs({ projectId, flowId: firstFlowId }));
    }
  }, [workflowTabs, activeFlowId, dispatch, projectId]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-8 py-4">
        <Link
          to="/dashboard"
          className="text-emerald-400 hover:underline text-sm"
        >
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold mt-2">Request Logs</h1>
        <ProjectTabs />
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12">
        <div className="mb-6 flex flex-wrap gap-2">
          {workflowTabs.map((flow, index) => (
            <button
              key={flow.id}
              onClick={() => {
                setActiveFlowId(flow.id);
                setSelectedDeploymentId("");
                dispatch(fetchWorkflowLogs({ projectId, flowId: flow.id }));
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                activeFlowId === flow.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Workflow {index + 1}: {flow.name}
            </button>
          ))}
        </div>

        {workflowStats && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
              <div className="text-xs text-slate-400">Total Requests</div>
              <div className="text-2xl font-bold text-cyan-300">
                {workflowStats.total_requests || 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
              <div className="text-xs text-slate-400">Total Execution Time</div>
              <div className="text-2xl font-bold text-emerald-300">
                {workflowStats.total_execution_time_ms || 0}ms
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
              <div className="text-xs text-slate-400">
                Average Execution Time
              </div>
              <div className="text-2xl font-bold text-amber-300">
                {Number(workflowStats.avg_execution_time_ms || 0).toFixed(2)}ms
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-slate-400">Loading...</p>
        ) : logs.length === 0 ? (
          <p className="text-slate-400">No logs yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-4 py-2">Time</th>
                  <th className="text-left px-4 py-2">Method</th>
                  <th className="text-left px-4 py-2">Path</th>
                  <th className="text-left px-4 py-2">Status</th>
                  <th className="text-left px-4 py-2">Requests</th>
                  <th className="text-left px-4 py-2">Duration</th>
                  <th className="text-left px-4 py-2">Deployment ID</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-slate-800 hover:bg-slate-900"
                  >
                    <td className="px-4 py-2 text-sm">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-sm font-mono">
                      {log.method}
                    </td>
                    <td className="px-4 py-2 text-sm font-mono text-cyan-400">
                      {log.path}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          log.status >= 200 && log.status < 300
                            ? "bg-emerald-900 text-emerald-200"
                            : log.status >= 400
                              ? "bg-red-900 text-red-200"
                              : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-300">
                      {log.request_count || 1}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-400">
                      {log.duration}ms
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {log.deployment_id ? (
                        <button
                          className="text-cyan-400 hover:underline font-mono text-xs"
                          onClick={() => {
                            setSelectedDeploymentId(log.deployment_id);
                            dispatch(
                              fetchWorkflowLogs({
                                projectId,
                                flowId: activeFlowId,
                                deploymentId: log.deployment_id,
                              }),
                            );
                            dispatch(fetchDeploymentLogs(log.deployment_id));
                          }}
                        >
                          {log.deployment_id}
                        </button>
                      ) : (
                        <span className="text-slate-600">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedDeploymentId && (
          <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900 p-4">
            <h3 className="font-semibold text-cyan-300">
              Deployment {selectedDeploymentId} Logs (
              {selectedDeploymentLogs.length})
            </h3>
            <div className="mt-3 text-xs text-slate-400 space-y-1">
              {selectedDeploymentLogs.map((log) => (
                <div key={`${log.id}-dep`}>
                  [{new Date(log.timestamp).toLocaleTimeString()}] {log.method}{" "}
                  {log.path} ({log.status})
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
