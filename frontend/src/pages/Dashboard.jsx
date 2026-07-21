"use client";

import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  fetchProjects,
  fetchProjectApiKeys,
  createProject,
  deleteProject,
  updateProject,
} from "../store/slices/projectsSlice.js";
import { logout } from "../store/slices/authSlice.js";
import {
  X,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  AlertCircle,
  Search,
  Filter,
  Grid,
  List,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { buildApiDocsUrl } from "@/lib/config";

/**
 * Professional Dashboard
 * - Sidebar + Topbar layout
 * - Card <-> Table view toggle
 * - Accessible controls and improved spacing
 * - Modals as small subcomponents inside this file
 *
 * Note: keeps your existing redux actions and payload shapes.
 */

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const {
    projects = [],
    loading,
    projectApiKeys,
  } = useSelector((s) => s.projects);

  // UI & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState("cards"); // 'cards' or 'table'

  // Create modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showMongoUri, setShowMongoUri] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [lastCreatedApiKey, setLastCreatedApiKey] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    mongoUri: "",
    description: "",
  });
  const [errors, setErrors] = useState({});

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState(null);
  const [confirmText, setConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchProjectApiKeys());
  }, [dispatch]);

  // filtering
  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        !q ||
        project.name.toLowerCase().includes(q) ||
        (project.description || "").toLowerCase().includes(q) ||
        (project.slug || "").toLowerCase().includes(q);

      const matchesStatus = !statusFilter || project.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  // validation & create
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Project name is required";
    if (!formData.mongoUri.trim())
      newErrors.mongoUri = "MongoDB URI is required";
    else if (!/^mongodb(\+srv)?:\/\//i.test(formData.mongoUri.trim()))
      newErrors.mongoUri = "Invalid MongoDB URI";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm() || isCreating) return;
    setIsCreating(true);
    try {
      const createdProject = await dispatch(
        createProject({
          name: formData.name.trim(),
          slug: formData.name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
          mongoUri: formData.mongoUri.trim(),
          description: formData.description.trim() || undefined,
        }),
      ).unwrap();

      if (!createdProject?.apiKey) {
        throw new Error("Project not finalized — API key missing");
      }

      setLastCreatedApiKey(createdProject.apiKey);
      dispatch(fetchProjectApiKeys());
      setIsCreateOpen(false);
      setFormData({ name: "", mongoUri: "", description: "" });
      setShowMongoUri(false);
      setErrors({});
    } catch (err) {
      console.error(err);
      // Optionally set form-level error here
    } finally {
      setIsCreating(false);
    }
  };

  // delete handlers
  const openDeleteModal = (project) => {
    setDeleteModal({ id: project.id, name: project.name });
    setConfirmText("");
  };
  const closeDeleteModal = () => {
    setDeleteModal(null);
    setConfirmText("");
  };
  const handleDelete = async () => {
    if (confirmText !== "DELETE" || isDeleting) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteProject(deleteModal.id)).unwrap();
      closeDeleteModal();
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleProjectStatus = (project) => {
    dispatch(
      updateProject({
        projectId: project.id,
        data: {
          status: project.status === "active" ? "draft" : "active",
        },
      }),
    );
  };

  const copyUri = () => navigator.clipboard.writeText(formData.mongoUri || "");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-[1400px] mx-auto min-h-screen grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="col-span-12 md:col-span-3 lg:col-span-2 border-r border-slate-800 p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-lg bg-emerald-600 grid place-items-center font-bold text-slate-900">
              API
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">No-Code API</h3>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>

          <nav className="space-y-1">
            <NavItem
              to="/overview"
              label="Overview"
              icon={<Grid size={16} />}
            />
            <NavItem
              to="/projects"
              label="Projects"
              icon={<List size={16} />}
              active
            />
            <NavItem
              to="/docs"
              label="Documentation"
              icon={<ChevronDown size={16} />}
            />
            <button
              onClick={() => dispatch(logout())}
              className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-900/60 transition"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </nav>

          <div className="mt-8">
            <h4 className="text-xs uppercase text-slate-400 tracking-wide mb-2">
              Quick Actions
            </h4>
            <button
              onClick={() => setIsCreateOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-slate-900 font-semibold transition"
              aria-label="Create new project"
            >
              <Plus size={16} /> New Project
            </button>
          </div>

          <div className="mt-8 text-xs text-slate-500">
            <p>
              Projects:{" "}
              <span className="text-slate-300 font-medium">
                {projects.length}
              </span>
            </p>
            <p>
              Keys:{" "}
              <span className="text-slate-300 font-medium">
                {projectApiKeys?.length ?? 0}
              </span>
            </p>
          </div>
        </aside>

        {/* Main */}
        <main className="col-span-12 md:col-span-9 lg:col-span-10 p-6">
          {/* Topbar */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Projects</h1>
              <p className="text-sm text-slate-400 mt-1">
                Manage your APIs, keys and analytics from one place.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-72">
                <Search
                  className="absolute top-3 left-3 text-slate-500"
                  size={18}
                />
                <input
                  aria-label="Search projects"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, slugs or descriptions..."
                  className="w-full pl-10 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:outline-none"
                >
                  <option value="">All status</option>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>

                <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
                  <button
                    onClick={() => setView("cards")}
                    className={`p-2 rounded ${view === "cards" ? "bg-slate-800" : "hover:bg-slate-900"}`}
                    aria-pressed={view === "cards"}
                    title="Card view"
                  >
                    <Grid size={16} />
                  </button>
                  <button
                    onClick={() => setView("table")}
                    className={`p-2 rounded ${view === "table" ? "bg-slate-800" : "hover:bg-slate-900"}`}
                    aria-pressed={view === "table"}
                    title="Table view"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-slate-900 border border-slate-800 rounded-2xl p-6 h-44"
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <EmptyState
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              onCreate={() => setIsCreateOpen(true)}
            />
          ) : view === "cards" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onDelete={() => openDeleteModal(p)}
                  onToggle={() => toggleProjectStatus(p)}
                />
              ))}
            </div>
          ) : (
            <ProjectsTable
              projects={filteredProjects}
              onDelete={(p) => openDeleteModal(p)}
              onToggle={toggleProjectStatus}
            />
          )}
        </main>
      </div>

      {/* Create Modal */}
      {isCreateOpen && (
        <CreateModal
          formData={formData}
          setFormData={setFormData}
          showMongoUri={showMongoUri}
          setShowMongoUri={setShowMongoUri}
          copyUri={copyUri}
          errors={errors}
          isCreating={isCreating}
          onClose={() => setIsCreateOpen(false)}
          onCreate={handleCreate}
          setIsCreating={setIsCreating}
        />
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <DeleteModal
          deleteModal={deleteModal}
          confirmText={confirmText}
          setConfirmText={setConfirmText}
          onClose={closeDeleteModal}
          onDelete={handleDelete}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}

/* ------------------------------
   Small presentational subcomponents (kept inline)
   ------------------------------ */

function NavItem({ to = "#", label, icon, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${
        active
          ? "bg-emerald-700/10 text-emerald-300"
          : "text-slate-300 hover:bg-slate-900/50"
      }`}
    >
      <span className="text-slate-300">{icon}</span>
      <span className="text-sm">{label}</span>
    </Link>
  );
}

function ProjectCard({ project, onDelete, onToggle }) {
  const statusStyles =
    project.status === "active"
      ? "bg-emerald-900/30 text-emerald-300 border border-emerald-700"
      : project.status === "draft"
        ? "bg-slate-800 text-slate-400"
        : "bg-orange-900/30 text-orange-300 border border-orange-700";

  return (
    <article className="relative p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-600 transition-shadow shadow-sm">
      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 hover:opacity-100 transition-opacity">
        <button
          onClick={onDelete}
          className="p-2 rounded-lg hover:bg-red-900/30"
          aria-label="Delete project"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <h3 className="text-lg font-semibold text-white mb-1">{project.name}</h3>
      <p className="text-sm text-slate-400 mb-3 line-clamp-2">
        {project.description || "No description provided."}
      </p>

      <div className="flex items-center justify-between mb-4">
        <div
          className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles}`}
        >
          {project.status || "draft"}
        </div>
        <div className="text-xs text-slate-500">
          {new Date(project.created_at).toLocaleDateString()}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link
          to={`/project/${project.id}/builder`}
          className="py-2 rounded-lg text-center bg-emerald-600 hover:bg-emerald-700 font-semibold"
        >
          Builder
        </Link>
        <Link
          to={`/project/${project.id}/playground`}
          className="py-2 rounded-lg border border-emerald-600 text-emerald-400 hover:bg-emerald-950 font-semibold text-center"
        >
          Test
        </Link>

        <Link
          to={`/project/${project.id}/logs`}
          className="py-2 rounded-lg border border-cyan-700 text-cyan-300 hover:bg-cyan-950 font-semibold text-center"
        >
          Activity
        </Link>

        <button
          onClick={() => onToggle(project)}
          className={`py-2 rounded-lg font-semibold ${project.status === "active" ? "bg-orange-600 hover:bg-orange-700" : "bg-cyan-600 hover:bg-cyan-700"}`}
        >
          {project.status === "active" ? "Deactivate" : "Activate"}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <a
          href={project.base_url || "#"}
          className="text-xs text-slate-400 hover:underline truncate max-w-[60%]"
          target={project.base_url ? "_blank" : undefined}
          rel={project.base_url ? "noreferrer" : undefined}
        >
          {project.base_url || "No base URL"}
        </a>
        <a
          href={buildApiDocsUrl(project.owner_username, project.slug)}
          className="text-xs text-amber-300 font-semibold hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          Docs ->
        </a>
      </div>
    </article>
  );
}

function ProjectsTable({ projects, onDelete, onToggle }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-950/30">
          <tr>
            <th className="text-left px-4 py-3">Project</th>
            <th className="text-left px-4 py-3 hidden md:table-cell">
              Description
            </th>
            <th className="text-left px-4 py-3">Status</th>
            <th className="text-left px-4 py-3">Created</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} className="border-t border-slate-800">
              <td className="px-4 py-3">
                <div className="font-semibold text-white">{p.name}</div>
                <div className="text-xs text-slate-400">{p.slug}</div>
              </td>
              <td className="px-4 py-3 hidden md:table-cell text-slate-400">
                {p.description || "-"}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    p.status === "active"
                      ? "bg-emerald-900/30 text-emerald-300 border border-emerald-700"
                      : p.status === "draft"
                        ? "bg-slate-800 text-slate-400"
                        : "bg-orange-900/30 text-orange-300 border border-orange-700"
                  }`}
                >
                  {p.status || "draft"}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-500">
                {new Date(p.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2 justify-end">
                  <Link
                    to={`/project/${p.id}/builder`}
                    className="px-3 py-1 rounded bg-emerald-700 text-xs font-medium"
                  >
                    Builder
                  </Link>
                  <button
                    onClick={() => onToggle(p)}
                    className="px-3 py-1 rounded bg-slate-800 text-xs"
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => onDelete(p)}
                    className="px-3 py-1 rounded bg-red-800 text-xs"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({ searchQuery, statusFilter, onCreate }) {
  const searching = Boolean(searchQuery || statusFilter);
  return (
    <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center">
      <div className="mx-auto w-40 h-40 rounded-xl bg-slate-900 grid place-items-center mb-6">
        {searching ? (
          <Search size={48} className="text-slate-600" />
        ) : (
          <Plus size={48} className="text-slate-600" />
        )}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">
        {searching ? "No projects found" : "Nothing to show yet"}
      </h3>
      <p className="text-slate-400 mb-6">
        {searching
          ? "Try adjusting your search or status filter."
          : "Create a new project to get started with your APIs."}
      </p>
      {!searching && (
        <button
          onClick={onCreate}
          className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus size={14} /> Create Project
        </button>
      )}
    </div>
  );
}

/* Create Modal */
function CreateModal({
  formData,
  setFormData,
  showMongoUri,
  setShowMongoUri,
  copyUri,
  errors,
  isCreating,
  onClose,
  onCreate,
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-slate-800">
            <h2 className="text-xl font-bold text-emerald-400">
              Create New Project
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded hover:bg-slate-800"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Project name <span className="text-red-400">*</span>
              </label>
              <input
                autoFocus
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="My Awesome API"
                className={`w-full px-4 py-3 rounded-lg bg-slate-800 border ${errors.name ? "border-red-500" : "border-slate-700"}`}
              />
              {errors.name && (
                <p className="text-red-400 mt-1 text-sm">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">
                MongoDB URI <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showMongoUri ? "text" : "password"}
                  value={formData.mongoUri}
                  onChange={(e) =>
                    setFormData({ ...formData, mongoUri: e.target.value })
                  }
                  placeholder="mongodb+srv://..."
                  className={`w-full px-4 py-3 pr-36 rounded-lg bg-slate-800 border ${errors.mongoUri ? "border-red-500" : "border-slate-700"} font-mono text-sm`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
                  {formData.mongoUri && (
                    <button
                      type="button"
                      onClick={copyUri}
                      className="p-2 hover:bg-slate-800 rounded"
                    >
                      <Copy size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => setShowMongoUri(!showMongoUri)}
                    className="p-2 hover:bg-slate-800 rounded"
                  >
                    {showMongoUri ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {errors.mongoUri && (
                <p className="text-red-400 mt-1 text-sm">{errors.mongoUri}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Description (optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700"
                placeholder="Short description about this project"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-800">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={onCreate}
              disabled={!formData.name || !formData.mongoUri || isCreating}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 flex items-center gap-2"
            >
              {isCreating ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus size={14} /> Create
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* Delete modal */
function DeleteModal({
  deleteModal,
  confirmText,
  setConfirmText,
  onClose,
  onDelete,
  isDeleting,
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-red-900/50 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-red-400 mb-4">
            <AlertCircle size={28} />
            <h3 className="text-lg font-bold">Delete project</h3>
          </div>

          <p className="text-slate-300 mb-3">
            This action <strong>cannot be undone</strong>. You're about to
            permanently delete{" "}
            <span className="font-semibold text-white">
              "{deleteModal.name}"
            </span>
            .
          </p>

          <p className="text-slate-400 text-sm mb-3">
            Type <span className="font-bold text-red-400">DELETE</span> to
            confirm.
          </p>

          <input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 font-mono text-lg"
          />

          <div className="flex justify-end gap-3 mt-5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={onDelete}
              disabled={confirmText !== "DELETE" || isDeleting}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Delete Project"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
