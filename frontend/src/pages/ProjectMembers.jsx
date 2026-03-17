"use client";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, Users } from "lucide-react";

import {
  fetchProjectMembers,
  removeProjectMember,
} from "../store/slices/projectCollabSlice";

export default function ProjectMembers() {
  const { projectId } = useParams();
  const dispatch = useDispatch();

  const { members, loading, error } = useSelector(
    (state) => state.projectCollab,
  );

  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    dispatch(fetchProjectMembers(projectId));
  }, [projectId, dispatch]);

  const handleRemove = async (userId) => {
    try {
      setRemoving(userId);
      await dispatch(removeProjectMember({ projectId, userId })).unwrap();
    } catch (err) {
      console.error(err);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-8 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <Users className="text-emerald-400" size={28} />
          <h1 className="text-3xl font-bold text-emerald-400">
            Project Members
          </h1>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-900/30 text-red-300 border border-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-20 text-slate-500">No members yet</div>
        ) : (
          <div className="space-y-4">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-5 rounded-2xl border border-slate-800 bg-slate-900 hover:border-emerald-600 transition"
              >
                {/* Member Info */}
                <div>
                  <p className="font-semibold text-lg">
                    {m.username || m.email}
                  </p>
                  <p className="text-sm text-slate-500">{m.email}</p>
                </div>

                {/* Role + Actions */}
                <div className="flex items-center gap-4">
                  {/* Role Badge */}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      m.role === "owner"
                        ? "bg-purple-900/40 text-purple-300 border border-purple-700"
                        : m.role === "admin"
                          ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700"
                          : m.role === "editor"
                            ? "bg-blue-900/40 text-blue-300 border border-blue-700"
                            : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {m.role}
                  </span>

                  {/* Remove Button */}
                  {m.role !== "owner" && (
                    <button
                      onClick={() => handleRemove(m.id)}
                      disabled={removing === m.id}
                      className="p-2 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/50 transition"
                    >
                      {removing === m.id ? (
                        <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
