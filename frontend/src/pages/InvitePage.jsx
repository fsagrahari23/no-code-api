"use client";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, UserPlus } from "lucide-react";

import { searchUsers, inviteUser } from "../store/slices/projectCollabSlice";

export default function InvitePage() {
  const { projectId } = useParams();
  const dispatch = useDispatch();

  const { users, loading, invited } = useSelector(
    (state) => state.projectCollab,
  );

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // 🔥 Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  // 🔥 Call Redux thunk
  useEffect(() => {
    if (debouncedQuery.length < 2) return;

    dispatch(
      searchUsers({
        query: debouncedQuery,
        projectId,
      }),
    );
  }, [debouncedQuery, projectId, dispatch]);

  const handleInvite = (email) => {
    dispatch(inviteUser({ projectId, email }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-8 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-emerald-400 mb-2">
            Invite Members
          </h1>
          <p className="text-slate-400">
            Search users and invite them to collaborate on your project.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            size={20}
          />
          <input
            type="text"
            placeholder="Search users by username..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500 transition text-lg"
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Empty */}
        {!loading && debouncedQuery.length >= 2 && users.length === 0 && (
          <div className="text-center py-16 text-slate-500">No users found</div>
        )}

        {/* Users */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {users.map((u) => (
            <div
              key={u.id}
              className="group p-5 rounded-2xl border border-slate-800 bg-slate-900 hover:border-emerald-600 hover:shadow-lg hover:shadow-emerald-900/30 transition flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-lg group-hover:text-emerald-400 transition">
                  {u.username}
                </p>
                <p className="text-sm text-slate-500">{u.email}</p>
              </div>

              <button
                disabled={invited[u.email]}
                onClick={() => handleInvite(u.email)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                  invited[u.email]
                    ? "bg-emerald-900/40 text-emerald-300 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                <UserPlus size={18} />
                {invited[u.email] ? "Invited" : "Invite"}
              </button>
            </div>
          ))}
        </div>

        {/* Initial */}
        {!query && (
          <div className="text-center py-20 text-slate-600">
            Start typing to search users...
          </div>
        )}
      </div>
    </div>
  );
}
