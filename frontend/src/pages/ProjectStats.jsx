import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjectStats } from "../store/slices/projectsSlice.js";
import { fetchWorkflowTabs } from "../store/slices/logsSlice.js";
import ProjectTabs from "../components/ProjectTabs.jsx";

export default function ProjectStats() {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const { currentProjectStats, statsLoading } = useSelector(
    (state) => state.projects,
  );
  const { workflowTabs } = useSelector((state) => state.logs);

  useEffect(() => {
    dispatch(fetchProjectStats(projectId));
    dispatch(fetchWorkflowTabs(projectId));
  }, [dispatch, projectId]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-8 py-4">
        <Link
          to="/dashboard"
          className="text-emerald-400 hover:underline text-sm"
        >
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold mt-2">Project Statistics</h1>
        <ProjectTabs />
      </header>

      <main className="max-w-6xl mx-auto px-8 py-10">
        {statsLoading ? (
          <p className="text-slate-400">Loading stats...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-sm text-slate-400">Total Workflows</div>
              <div className="text-3xl font-bold text-cyan-300 mt-2">
                {currentProjectStats?.totalWorkflows ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-sm text-slate-400">Total Requests</div>
              <div className="text-3xl font-bold text-emerald-300 mt-2">
                {currentProjectStats?.totalRequests ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-sm text-slate-400">
                Avg Requests / Workflow
              </div>
              <div className="text-3xl font-bold text-amber-300 mt-2">
                {currentProjectStats?.averageRequestsPerWorkflow ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="text-sm text-slate-400">Avg Execution Time</div>
              <div className="text-3xl font-bold text-fuchsia-300 mt-2">
                {currentProjectStats?.averageExecutionTimeMs ?? 0}ms
              </div>
            </div>
          </div>
        )}

        <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-bold mb-4">Workflow Breakdown</h2>
          <div className="space-y-3">
            {workflowTabs.map((flow) => (
              <div
                key={flow.id}
                className="flex items-center justify-between rounded-lg bg-slate-950 border border-slate-800 px-4 py-3"
              >
                <div>
                  <div className="font-semibold">{flow.name}</div>
                  <div className="text-xs text-slate-500">ID: {flow.id}</div>
                </div>
                <div className="text-right text-sm">
                  <div className="text-slate-300">
                    Requests: {flow.request_count}
                  </div>
                  <div className="text-slate-500">
                    Avg time:{" "}
                    {Number(flow.avg_execution_time_ms || 0).toFixed(2)}ms
                  </div>
                </div>
              </div>
            ))}
            {workflowTabs.length === 0 && (
              <div className="text-sm text-slate-500">
                No workflows found for this project yet.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
