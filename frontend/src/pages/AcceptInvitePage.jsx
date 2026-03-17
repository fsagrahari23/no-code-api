"use client";

import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle, AlertCircle } from "lucide-react";

import { acceptInvite } from "../store/slices/projectCollabSlice";

export default function AcceptInvite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { inviteStatus, inviteError, acceptedProjectId } = useSelector(
    (state) => state.projectCollab,
  );

  useEffect(() => {
    dispatch(acceptInvite(token));
  }, [token, dispatch]);

  // 🔥 Auto redirect
  useEffect(() => {
    if (inviteStatus === "success" && acceptedProjectId) {
      setTimeout(() => {
        navigate(`/project/${acceptedProjectId}/builder`);
      }, 2000);
    }
  }, [inviteStatus, acceptedProjectId, navigate]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-xl">
        {/* LOADING */}
        {inviteStatus === "loading" && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              Accepting Invitation...
            </h2>
            <p className="text-slate-400 text-sm">
              Please wait while we add you to the project.
            </p>
          </>
        )}

        {/* SUCCESS */}
        {inviteStatus === "success" && (
          <>
            <CheckCircle className="mx-auto mb-4 text-emerald-400" size={50} />

            <h2 className="text-2xl font-bold text-emerald-400 mb-2">
              Invitation Accepted 🎉
            </h2>

            <p className="text-slate-400 mb-6">
              You now have access to the project.
            </p>

            <button
              onClick={() => navigate(`/project/${acceptedProjectId}/builder`)}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-semibold transition"
            >
              Go to Project
            </button>
          </>
        )}

        {/* ERROR */}
        {inviteStatus === "error" && (
          <>
            <AlertCircle className="mx-auto mb-4 text-red-400" size={50} />

            <h2 className="text-xl font-semibold text-red-400 mb-2">
              Invitation Failed
            </h2>

            <p className="text-slate-400 mb-6 text-sm">
              {inviteError || "This invite may be invalid or expired."}
            </p>

            <button
              onClick={() => dispatch(acceptInvite(token))}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition font-semibold mb-3"
            >
              Try Again
            </button>

            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 transition font-semibold"
            >
              Go to Dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}
