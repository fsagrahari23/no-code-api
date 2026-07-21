import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Users, Search, CheckCircle, UserPlus } from "lucide-react";
import { envConfig } from "@/lib/config";

/**
 * Docs page with Collaboration section added
 * - Sidebar navigation
 * - Rich content blocks (instructions, API examples, email template)
 * - Collaboration section includes Invite flow, Accept flow, permissions, examples
 *
 * Paste into your project and style with Tailwind (already used).
 */

export default function Docs() {
  const [activeSection, setActiveSection] = useState("quickstart");

  const sections = {
    quickstart: {
      title: "Quick Start",
      content: (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">Get Started in 5 Minutes</h2>
          <p className="text-slate-300">
            Learn how to build your first API with NoCodeAPI Platform.
          </p>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Step 1: Create a Project</h3>
            <ol className="list-decimal list-inside space-y-2 text-slate-300">
              <li>Sign up or login to your NoCodeAPI account</li>
              <li>
                Click <strong>New Project</strong> on the dashboard
              </li>
              <li>
                Enter a project name (e.g.,{" "}
                <code className="font-mono">user-management</code>)
              </li>
              <li>
                Paste your MongoDB URI and click <strong>Create</strong>
              </li>
            </ol>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">
              Step 2: Build Your First Flow
            </h3>
            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <p className="text-sm font-mono text-emerald-400">
                1. Click the "+" button on the canvas
                <br />
                2. Add an <strong>HTTP</strong> node → set method & path
                <br />
                3. Add a <strong>MongoDB</strong> node → choose operation
                <br />
                4. Connect to <strong>Response</strong> node → Deploy
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Step 3: Test Your API</h3>
            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <pre className="text-sm font-mono text-emerald-400 whitespace-pre-wrap">
                {`# Create user
curl -X POST ${envConfig.apiBasePath}/projects/[projectId]/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# Get users
curl ${envConfig.apiBasePath}/projects/[projectId]/users`}
              </pre>
            </div>
          </div>
        </div>
      ),
    },

    collaboration: {
      title: "Collaboration",
      content: (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Users className="text-emerald-400" />
            <h2 className="text-3xl font-bold">Collaboration & Invites</h2>
          </div>

          <p className="text-slate-300">
            Projects now support team collaboration. Invite teammates, assign
            roles, and work on the same project concurrently. Use the{" "}
            <strong>Invite</strong> tab in your project to search users, send
            invites, and manage members.
          </p>

          {/* Flow overview */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-5">
            <h3 className="text-lg font-semibold mb-2">
              How it works (high-level)
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-slate-300">
              <li>
                <strong>Search user</strong> by email/username in Invite tab →
                select user.
              </li>
              <li>
                <strong>Send invite</strong> (role: viewer/editor/admin) →
                system sends an email with an accept link.
              </li>
              <li>
                Invitee clicks the accept link → token validated → user joins
                project with chosen role.
              </li>
              <li>
                Team members can collaborate in the builder and see activity
                logs & role-based controls.
              </li>
            </ol>
          </div>

          {/* Invite UI example */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-900 rounded-lg border border-slate-700 p-4">
              <h4 className="text-md font-semibold text-emerald-300 mb-2">
                Invite Tab (UI)
              </h4>
              <div className="space-y-2 text-slate-300">
                <div className="flex items-center gap-2">
                  <Search className="text-slate-400" />
                  <input
                    className="flex-1 bg-slate-800 rounded px-3 py-2 text-sm"
                    placeholder="Search users by email or name"
                  />
                  <button className="ml-2 px-3 py-2 bg-emerald-600 rounded text-slate-900 font-medium">
                    Search
                  </button>
                </div>

                <div className="mt-3">
                  <p className="text-sm text-slate-400 mb-2">
                    <strong>Found user:</strong>
                  </p>
                  <div className="flex items-center justify-between bg-slate-800 p-3 rounded">
                    <div>
                      <div className="text-white font-medium">
                        Monu Agrahari
                      </div>
                      <div className="text-xs text-slate-400">
                        monu@example.com
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select className="bg-slate-900 border border-slate-700 px-2 py-1 rounded text-sm">
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button className="px-3 py-2 bg-emerald-600 rounded text-slate-900 font-semibold flex items-center gap-2">
                        <Mail size={14} /> Send Invite
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-lg border border-slate-700 p-4">
              <h4 className="text-md font-semibold text-emerald-300 mb-2">
                Pending Invites
              </h4>
              <div className="space-y-3 text-slate-300">
                <div className="flex items-center justify-between bg-slate-800 p-3 rounded">
                  <div>
                    <div className="text-white">alice@example.com</div>
                    <div className="text-xs text-slate-400">
                      Invited • Editor • sent 2 hours ago
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-2 py-1 text-xs rounded bg-slate-700">
                      Resend
                    </button>
                    <button className="px-2 py-1 text-xs rounded bg-red-700">
                      Revoke
                    </button>
                  </div>
                </div>

                <div className="text-sm text-slate-400">
                  Once accepted, members appear in{" "}
                  <strong>Project → Members</strong> with role and joined
                  timestamp.
                </div>
              </div>
            </div>
          </div>

          {/* Backend / API examples */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-5">
            <h3 className="text-lg font-semibold mb-2">
              API Endpoints (Invite flow)
            </h3>

            <div className="space-y-3 text-slate-300">
              <div>
                <div className="text-sm font-mono text-emerald-400 mb-1">
                  POST /api/projects/:projectId/invite
                </div>
                <div className="text-sm text-slate-400">
                  Send invite to an email/user (requires project admin).
                </div>
                <pre className="mt-2 p-3 bg-slate-800 rounded text-sm font-mono text-emerald-300 whitespace-pre-wrap">
                  {`Request body:
{
  "email": "alice@example.com",
  "role": "editor" // viewer | editor | admin
}

Response:
{ "success": true, "inviteId": "xyz", "expiresAt": "2026-04-01T..." }`}
                </pre>
              </div>

              <div>
                <div className="text-sm font-mono text-emerald-400 mb-1">
                  GET /api/invites/accept?token=...
                </div>
                <div className="text-sm text-slate-400">
                  Accept invite: token-based link delivered by email. Server
                  validates token and adds user to project.
                </div>
                <pre className="mt-2 p-3 bg-slate-800 rounded text-sm font-mono text-emerald-300 whitespace-pre-wrap">
                  {`Accept flow (server):
1. Verify invite token (not expired, matches project & email)
2. Ensure user exists (or prompt signup)
3. Add user to project_members with role
4. Mark invite as accepted and emit notification`}
                </pre>
              </div>

              <div>
                <div className="text-sm font-mono text-emerald-400 mb-1">
                  POST /api/projects/:projectId/members/:userId/role
                </div>
                <div className="text-sm text-slate-400">
                  Change member role (admin-only).
                </div>
                <pre className="mt-2 p-3 bg-slate-800 rounded text-sm font-mono text-emerald-300 whitespace-pre-wrap">
                  {`Request body:
{ "role": "admin" }`}
                </pre>
              </div>
            </div>
          </div>

          {/* Frontend fetch examples */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-5">
            <h3 className="text-lg font-semibold mb-2">Frontend examples</h3>

            <p className="text-slate-300 mb-2">
              Send invite (example using fetch):
            </p>
            <pre className="p-3 bg-slate-800 rounded text-sm font-mono text-emerald-300 whitespace-pre-wrap">
              {`// sendInvite.js
export async function sendInvite(projectId, email, role, token) {
  const res = await fetch(\`/api/projects/\${projectId}/invite\`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({ email, role })
  });
  return res.json();
}`}
            </pre>

            <p className="text-slate-300 mb-2">
              Accept invite (frontend route):
            </p>
            <pre className="p-3 bg-slate-800 rounded text-sm font-mono text-emerald-300 whitespace-pre-wrap">
              {`// /invites/accept?token=...
fetch('/api/invites/accept?token=TOKEN', { method: 'GET', credentials: 'include' })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // redirect to project
      window.location.href = '/project/' + data.projectId + '/builder';
    } else {
      // show error
    }
  });`}
            </pre>
          </div>

          {/* Email template */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-5">
            <h3 className="text-lg font-semibold mb-2">
              Invite email (template)
            </h3>
            <div className="text-slate-300 space-y-2">
              <div className="bg-slate-800 p-4 rounded font-mono text-sm">
                {`Subject: You're invited to collaborate on "My Project" - NoCodeAPI

Hello Alice,

Monu invited you to collaborate on the project "My Project" with the role: Editor.

Accept invite: https://app.example.com/invites/accept?token=LONG_SECURE_TOKEN

If you don't have an account yet, sign up and the invite will be applied automatically after verification.

Invite expires in 7 days.`}
              </div>

              <p className="text-sm text-slate-400">
                Tip: Include project name, inviter name, role, expiration, and a
                clear accept CTA.
              </p>
            </div>
          </div>

          {/* Collaboration UX & Security */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-5">
            <h3 className="text-lg font-semibold mb-2">
              UX & Security considerations
            </h3>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>
                <strong>Role-based access:</strong> Viewer (read-only), Editor
                (modify flows), Admin (manage invites & delete project).
              </li>
              <li>
                <strong>Invite tokens:</strong> one-time, expire in 7 days,
                stored hashed server-side.
              </li>
              <li>
                <strong>Email verification:</strong> require invitee to confirm
                their account (prevents impersonation).
              </li>
              <li>
                <strong>Audit log:</strong> record who invited, accepted, role
                changes and major actions for accountability.
              </li>
              <li>
                <strong>Revoke & Resend:</strong> admins can revoke pending
                invites and resend emails from the Invite tab.
              </li>
            </ul>
          </div>
        </div>
      ),
    },

    mongodb: {
      title: "MongoDB Setup",
      content: (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">Configure MongoDB Database</h2>
          <p className="text-slate-300">
            Connect your MongoDB database to NoCodeAPI for data persistence.
          </p>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Getting Your MongoDB URI</h3>
            <ol className="list-decimal list-inside space-y-3 text-slate-300">
              <li>Create a free MongoDB Atlas account and cluster.</li>
              <li>
                Click <strong>Connect</strong> & choose{" "}
                <em>Connect your application</em>
              </li>
              <li>
                Copy the connection string and paste into project settings
              </li>
            </ol>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">URI Format</h3>
            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <pre className="text-sm font-mono text-emerald-400 whitespace-pre-wrap">
                {`mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`}
              </pre>
            </div>
            <p className="text-sm text-slate-400">
              Replace username, password, cluster, and database with your values
            </p>
          </div>
        </div>
      ),
    },

    building: {
      title: "Building Your First API",
      content: (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">Build a Complete User API</h2>
          <p className="text-slate-300">
            This tutorial shows how to build a user management API from scratch.
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-3">
                Part 1: Create Users (POST)
              </h3>
              <div className="bg-slate-900 p-4 rounded border border-slate-700">
                <p className="text-sm text-slate-300">
                  <strong>Endpoint:</strong> POST /users
                </p>
                <p className="text-sm font-mono text-emerald-400">
                  HTTP → MongoDB (Insert) → Response
                </p>
              </div>
              <ol className="list-decimal list-inside mt-3 text-slate-300">
                <li>Drag an HTTP node → set method = POST</li>
                <li>Drag a MongoDB insert node → map request.body</li>
                <li>Connect to Response node → Deploy</li>
              </ol>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3">
                Part 2: Get Users (GET)
              </h3>
              <div className="bg-slate-900 p-4 rounded border border-slate-700">
                <p className="text-sm font-mono text-emerald-400">
                  HTTP → MongoDB (Find) → Response
                </p>
              </div>
              <p className="text-slate-300">Use query params for filtering.</p>
            </div>
          </div>
        </div>
      ),
    },

    nodeTypes: {
      title: "Node Types Reference",
      content: (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">Available Node Types</h2>
          <div className="space-y-4">
            <div className="border border-slate-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-emerald-400 mb-2">
                HTTP Node
              </h3>
              <p className="text-slate-300">
                Handle incoming HTTP requests (GET/POST/PUT/DELETE/PATCH)
              </p>
            </div>

            <div className="border border-slate-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-emerald-400 mb-2">
                MongoDB Node
              </h3>
              <p className="text-slate-300">
                Find, Insert, Update, Delete operations against your connected
                DB
              </p>
            </div>

            <div className="border border-slate-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-emerald-400 mb-2">
                Condition Node
              </h3>
              <p className="text-slate-300">
                Branch flows conditionally (if / else)
              </p>
            </div>
          </div>
        </div>
      ),
    },

    api: {
      title: "API Reference",
      content: (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">API Endpoints</h2>

          <div className="space-y-3">
            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <p className="text-sm font-mono text-emerald-400">
                POST /api/projects/:projectId/invite
              </p>
              <p className="text-sm text-slate-300 mt-2">
                Send invite to email (body: {`{ email, role }`}). Requires
                admin.
              </p>
            </div>

            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <p className="text-sm font-mono text-emerald-400">
                GET /api/invites/accept?token=...
              </p>
              <p className="text-sm text-slate-300 mt-2">
                Accept invite link (token-based).
              </p>
            </div>

            <div className="bg-slate-900 p-4 rounded border border-slate-700">
              <p className="text-sm font-mono text-emerald-400">
                POST /api/projects/:projectId/members/:userId/role
              </p>
              <p className="text-sm text-slate-300 mt-2">
                Change a member's role (admin-only).
              </p>
            </div>
          </div>
        </div>
      ),
    },
  };

  const sidebarItems = [
    { id: "quickstart", label: "Quick Start" },
    { id: "collaboration", label: "Collaboration" },
    { id: "mongodb", label: "MongoDB Setup" },
    { id: "building", label: "Building Your First API" },
    { id: "nodeTypes", label: "Node Types Reference" },
    { id: "api", label: "API Reference" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-emerald-400">
            NoCodeAPI
          </Link>
          <nav className="flex gap-6">
            <Link to="/docs" className="text-emerald-400">
              Documentation
            </Link>
            <Link to="/dashboard" className="text-slate-300 hover:text-white">
              Dashboard
            </Link>
            <Link to="/support" className="text-slate-300 hover:text-white">
              Support
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar */}
        <aside className="w-64 border-r border-slate-800 py-8 sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto">
          <div className="px-6 space-y-3">
            <div className="text-slate-400 text-xs uppercase tracking-wide mb-3">
              Docs
            </div>
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`block w-full text-left px-4 py-2 rounded transition ${
                  activeSection === item.id
                    ? "bg-emerald-900/40 text-emerald-300"
                    : "text-slate-300 hover:text-white hover:bg-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 py-8 px-8">
          <div className="max-w-4xl space-y-6">
            {sections[activeSection].content}
          </div>
        </main>
      </div>
    </div>
  );
}
