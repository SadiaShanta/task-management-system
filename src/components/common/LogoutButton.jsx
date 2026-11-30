
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

function LogoutButton() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  // This component's work is to logout the user and redirect him to login page.
  // It uses useAuth hook to call logout function and useNavigate hook to redirect user to login page after logout.
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true }); //replace from history 
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  };

  return (
    <button onClick={handleLogout}>
      Logout
    </button>
  );
}

export default LogoutButton;
