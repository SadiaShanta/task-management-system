
//Decides which dashboard content to display

import { useAuth } from "../../hooks/useAuth.js";

import SuperAdminAnalytics from
  "../../components/dashboard/SuperAdminAnalytics.jsx";

import AdminAnalytics from
  "../../components/dashboard/AdminAnalytics.jsx";

import UserAnalytics from
  "../../components/dashboard/UserAnalytics.jsx";

function DashboardOverview() {
  const { profile } = useAuth();

  if (!profile) {
    return <p>Loading dashboard...</p>;
  }

  switch (profile.role) {
    case "super_admin":
      return <SuperAdminAnalytics />;

    case "admin":
      return <AdminAnalytics />;

    case "user":
      return <UserAnalytics />;

    default:
      return <p>Unauthorized access.</p>;
  }
}

export default DashboardOverview;
