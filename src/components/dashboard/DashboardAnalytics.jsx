
import { useEffect, useState } from "react";
import { getDashboardAnalytics } from "../../services/analyticsService.js";
import StatCard from "./StatCard.jsx";
import TaskCharts from "./TaskCharts.jsx";
import UserStatsTable from "./UserStatsTable.jsx";
import {
  Users,
  UserCog,
  ListTodo,
  CheckCircle,
  Clock,
} from "lucide-react";

function DashboardAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getDashboardAnalytics()
      .then((data) => {
        if (!ignore) {
          setAnalytics(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return <p>Loading dashboard analytics...</p>;
  }

  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }

  if (!analytics) {
    return <p>No analytics available.</p>;
  }

  const { summary, weeklyCompleted, monthlyCompleted, userStats } =
    analytics;

  return (
    <div>
      <h1 className="mb-5 text-2xl font-semibold text-slate-800">Super Admin Analytics</h1>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "15px",
        }}
      >
        <StatCard
          title="Total Users"
          value={summary.totalUsers}
          icon={Users}
        />

        <StatCard
          title="Total Admins"
          value={summary.totalAdmins}
          icon={UserCog}
        />

        <StatCard
          title="Total Tasks"
          value={summary.totalTasks}
          icon={ListTodo}
        />

        <StatCard
          title="Completed Tasks"
          value={summary.completedTasks}
          color="green"
          icon={CheckCircle}
        />

        <StatCard
          title="Pending Tasks"
          value={summary.pendingTasks}
          color="orange"
          icon={Clock}
        />
      </div>

      {/* Weekly and Monthly Charts */}
      <TaskCharts
        weeklyData={weeklyCompleted}
        monthlyData={monthlyCompleted}
      />

      {/* Individual User Performance */}
      <UserStatsTable users={userStats} />
    </div>
  );
}

export default DashboardAnalytics;
