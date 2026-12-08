
import { useGetUserAnalyticsQuery } from
  "../../features/analytics/analyticsApi.js";

import { useAuth } from "../../hooks/useAuth.js";

import StatCard from "./StatCard.jsx";

import {
  ListTodo,
  CheckCircle,
  Clock,
  ClipboardList,
} from "lucide-react";

function UserAnalytics() {
  const { user } = useAuth();

  const {
    data: analytics,
    isLoading,  //isLoading, isFetching, isError come from RTK query
    isFetching,
    isError,
  } = useGetUserAnalyticsQuery();

  if (isLoading) {
    return <p>Loading your dashboard...</p>;
  }

  if (isError) {
    return <p>Failed to load your task statistics.</p>;
  }

  //summary contains assignedTasks, totalTasks, completedTasks, pendingTasks
  const summary = analytics?.summary ?? {};

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            My Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, {user?.email}
          </p>
        </div>

        {isFetching && (
          <span className="text-sm text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Tasks"
          value={summary.assignedTasks}
          icon={ClipboardList}
        />

        <StatCard
          title="Total Tasks"
          value={summary.totalTasks}
          icon={ListTodo}
        />

        <StatCard
          title="Completed Tasks"
          value={summary.completedTasks}
          icon={CheckCircle}
        />

        <StatCard
          title="Pending Tasks"
          value={summary.pendingTasks}
          icon={Clock}
        />
      </div>
    </div>
  );
}

export default UserAnalytics;
