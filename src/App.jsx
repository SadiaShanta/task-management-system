// App.jsx decides where a user can go; Sidebar.jsx helps the user navigate to those pages.

//App.jsx as the route controller, it decides which page should be shown  

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login.jsx";
import Dashboard from "./pages/dashboard/Dashboard.jsx";

import DashboardOverview from "./pages/dashboard/DashboardOverview.jsx";
import UsersPage from "./pages/dashboard/UsersPage.jsx";
import TasksPage from "./pages/dashboard/TasksPage.jsx";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage.jsx";

import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import { useAuth } from "./hooks/useAuth.js";

function RoleHomeRedirect() {
  const { user, profile, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!profile) {
    return <p>Unable to load your profile.</p>;
  }

  return <Navigate to="/dashboard" replace />; //used replace so that user can not go back to previous page. 
}

function App() {
  return (
    <BrowserRouter> {/* main container that enables routing in your React application. */}
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Shared dashboard layout */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["super_admin", "admin", "user"]}
            />
          }
        >
          <Route path="/dashboard" element={<Dashboard />}>
            {/* Dashboard overview: all roles */}
            <Route index element={<DashboardOverview />} />

            {/* ekhane allowed rolse pathacchi protected route a, r protected route check kore dekhche logged in user er role er sathe mile kina */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["super_admin", "admin"]}
                />
              }
            >
              <Route path="users" element={<UsersPage />} />
            </Route>

            {/* Tasks: all roles */}
            <Route path="tasks" element={<TasksPage />} />

            {/* Analytics: Super Admin only */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["super_admin"]} />
              }
            >
              <Route path="analytics" element={<AnalyticsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Default route */}
        <Route path="/" element={<RoleHomeRedirect />} />

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
