import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjectApiKeys } from "../store/slices/projectsSlice";
import { Copy, KeyRound, ShieldAlert, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { projectApiKeys, loading } = useSelector((state) => state.projects);

  useEffect(() => {
    dispatch(fetchProjectApiKeys());
  }, [dispatch]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-emerald-400 mb-2">My Profile</h1>
            <p className="text-slate-400 flex items-center gap-2">
              Logged in as <strong className="text-white">{user?.email}</strong>
            </p>
          </div>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </header>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="flex items-start justify-between mb-6 border-b border-slate-800 pb-6">
            <div>
              <h2 className="text-2xl font-semibold flex items-center gap-3">
                <KeyRound className="text-cyan-400" />
                API Keys
              </h2>
              <p className="text-slate-400 mt-2 text-sm max-w-2xl">
                These keys allow you to authenticate Gateway API requests for your active projects. Keep them secure and never share them publicly. Pass them via the <code className="bg-slate-950 px-2 py-0.5 rounded text-emerald-300">x-api-key</code> header.
              </p>
            </div>
            <ShieldAlert size={40} className="text-slate-700 opacity-50 hidden sm:block" />
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-500 border-t-transparent"></div>
            </div>
          ) : projectApiKeys.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/50 rounded-xl border border-slate-800/50">
              <KeyRound size={48} className="mx-auto text-slate-700 mb-4" />
              <p className="text-slate-400">You don't have any API keys yet.</p>
              <p className="text-sm text-slate-500 mt-1">Create a new project to generate one.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projectApiKeys.map((apiKey) => (
                <div 
                  key={apiKey.id}
                  className="group flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-900/50 transition-colors"
                >
                  <div className="mb-4 sm:mb-0">
                    <h3 className="font-semibold text-lg text-slate-200">
                      {apiKey.project_name || "Unassigned Project"}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">
                        /{apiKey.project_slug}
                      </span>
                      <span className="text-xs text-slate-500">
                        Created {new Date(apiKey.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto bg-slate-900 p-2 pl-4 rounded-lg border border-slate-800 group-hover:border-slate-700 transition-colors">
                    <code className="text-emerald-400 font-mono text-sm truncate flex-1 sm:w-64">
                      {apiKey.key}
                    </code>
                    <button
                      onClick={() => copyToClipboard(apiKey.key)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 hover:text-white transition-colors flex items-center gap-2 group/btn"
                      title="Copy API Key"
                    >
                      <Copy size={16} />
                      <span className="text-xs font-semibold hidden md:block">Copy</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
