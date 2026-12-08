//mainly check kore logged in user role allowedRoles er modhye ache kina. Jodi na thake tahole user ke dashboard e pathano hobe.jehetu dashboard a shob role access korte pare. 
// A protected route checks three things before allowing a user to access a page:
// 1. Is the user logged in?
// 2. Has the user's profile been loaded?
// 3. Does the user's role have permission to access this page?

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// allowedRoles tells the component which roles can access a particular route.
function ProtectedRoute({ allowedRoles }) {
  const { user, profile, loading, error } = useAuth();

  // 1. Wait until authentication and profile loading are complete
  if (loading) {
    return <p>Loading...</p>;
  }

  // 2. Redirect users who are not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }
    if (error) {
    return (
      <p>
        Unable to load your profile:{" "}
        {error.error || error.message || "Please contact support."}
      </p>
    );
  }

  // 3. Handle a missing profile
  if (!profile) {
    return <p>Unable to load your profile. Please contact support.</p>;
  }

  
  // replace means replace the current browser history entry instead of adding a new one.

  //check logged in users role is included in the allowedRoles array. If not, redirect to /dashboard.
  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
  // Outlet is provided by React Router. 
  // It renders the child route when the user passes the protection checks.
  // When an admin visits /admin/dashboard, React Router renders AdminDashboard inside Outlet
}

export default ProtectedRoute;
