import { NavLink, useParams } from "react-router-dom";

const tabs = [
  { label: "Builder", to: "builder" },
  { label: "Test", to: "playground" },
  { label: "Activity", to: "logs" },
  { label: "Stats", to: "stats" },
  { label: "Invite", to: "invite" },
  { label: "Members", to: "members" },
];

export default function ProjectTabs() {
  const { projectId } = useParams();

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={`/project/${projectId}/${tab.to}`}
          className={({ isActive }) =>
            `px-4 py-2 rounded-lg text-sm font-semibold transition ${
              isActive
                ? "bg-emerald-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}
