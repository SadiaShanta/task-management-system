
import { useAuth } from "../../hooks/useAuth.js";

function DashboardOverview() {
  const { profile } = useAuth();

  const roleNames = {
    super_admin: "Super Admin",
    admin: "Admin",
    user: "User",
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        {roleNames[profile?.role]} Dashboard
      </h1>

      <p className="mt-2 text-slate-500">
        Welcome back, {profile?.full_name}!
      </p>

      <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">
          Welcome to TaskFlow
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Manage your tasks and monitor your activities from here.
        </p>
      </div>
    </div>
  );
}

export default DashboardOverview;
