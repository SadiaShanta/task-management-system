
import { Menu, LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useNavigate } from "react-router-dom";

function Header({ onMenuClick }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="text-slate-600 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h1 className="text-lg font-semibold text-slate-800">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-800">
            {profile?.full_name}
          </p>
          <p className="text-xs capitalize text-slate-500">
            {profile?.role?.replace("_", " ")}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
