
import { useGetSuperAdminAnalyticsQuery } from "../../features/analytics/analyticsApi.js";
import { useAuth } from "../../hooks/useAuth.js";

import StatCard from "./StatCard.jsx";
import TaskCharts from "./TaskCharts.jsx";
// import UserStatsTable from "./UserStatsTable.jsx";

import {
  Users,
  UserCog,
  ListTodo,
  CheckCircle,
  Clock,
} from "lucide-react";

function SuperAdminAnalytics() {
  const { profile } = useAuth();

  //we called the useGetSuperAdminAnalyticsQuery hook to fetch the super admin analytics data from the backend. By default rtk query will give isLoading, isFetching, isError, error, data.
  const {
    data: analytics,
    isLoading, 
    isFetching,
    isError,
    error,
  } = useGetSuperAdminAnalyticsQuery(undefined, {
    skip: profile?.role !== "super_admin",
  });

  if (profile?.role !== "super_admin") {
    return <p>You are not authorized to view analytics.</p>;
  }

  if (isLoading) {
    return <p>Loading dashboard analytics...</p>;
  }

  if (isError) {
    return (
      <p className="text-red-600">
        {error?.error || "Failed to load dashboard analytics."}
      </p>
    );
  }

  if (!analytics) {
    return <p>No analytics available.</p>;
  }

  const {
    summary,
    weeklyCompleted,
    monthlyCompleted,
  } = analytics;  // summary contains totalUsers, totalAdmins, totalTasks, completedTasks, pendingTasks
  //analytics contains all these data. 

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">
          Super Admin Analytics
        </h1>

        {isFetching && (
          <span className="text-sm text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        }}
      >
        <StatCard title="Total Users" value={summary.totalUsers} icon={Users} />
        <StatCard title="Total Admins" value={summary.totalAdmins} icon={UserCog} />
        <StatCard title="Total Tasks" value={summary.totalTasks} icon={ListTodo} />
        <StatCard title="Completed Tasks" value={summary.completedTasks} color="green" icon={CheckCircle} />
        <StatCard title="Pending Tasks" value={summary.pendingTasks} color="orange" icon={Clock} />
      </div>

      <TaskCharts
        weeklyData={weeklyCompleted}
        monthlyData={monthlyCompleted}
      />

      {/* <UserStatsTable users={userStats} /> */}
    </div>
  );
}

export default SuperAdminAnalytics;
