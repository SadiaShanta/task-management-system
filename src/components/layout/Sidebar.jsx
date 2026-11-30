//App.jsx decides where a user can go; Sidebar.jsx helps the user navigate to those pages.


import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ListTodo,
  BarChart3,
  X,
} from "lucide-react";

// For super_admin, admin, and user roles, we define the navigation items that will be displayed in the sidebar. 
// Each role has a different set of navigation items based on their permissions and access levels.
const navigation = {
  super_admin: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Users", path: "/dashboard/users", icon: Users },
    { label: "Tasks", path: "/dashboard/tasks", icon: ListTodo },
    { label: "Analytics", path: "/dashboard/analytics", icon: BarChart3 },
  ],

  admin: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Users", path: "/dashboard/users", icon: Users },
    { label: "Tasks", path: "/dashboard/tasks", icon: ListTodo },
  ],

  user: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "My Tasks", path: "/dashboard/tasks", icon: ListTodo },
  ],
};

// Sidebar component that renders the navigation menu based on the user's role.
function Sidebar({ role, mobileOpen, onClose }) {
  const items = navigation[role] || []; //role er jonno navigation items pawa jabe from navigation function, jodi role na thake tahole empty array pawa jabe.

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        /> //mobileOpen true hole ekta overlay show hobe, jeta user ke sidebar close korte help korbe.
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white
        transition-transform lg:translate-x-0
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      > 
      {/* aside element jeita sidebar ke represent kore. large screen e sidebar always visible thakbe, kintu small screen e mobileOpen true hole sidebar show hobe, false hole hide hobe. */}
        <div className="flex h-16 items-center justify-between border-b border-slate-700 px-6">
          <h2 className="text-xl font-bold">TaskFlow</h2>

          <button onClick={onClose} className="lg:hidden">
            <X size={22} />
          </button>
        </div>

        <nav className="space-y-2 p-4">
          {items.map((item) => {
            const Icon = item.icon;

            return (
                // NavLink component from react-router-dom is used to create navigation links. It automatically applies an "active" class to the link when the current URL matches the link's path.
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/dashboard"}
                    onClick={onClose}
                    className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition
                    ${
                    isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                    }`}
                >
                    <Icon size={19} />
                    {item.label}
                </NavLink>

            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
