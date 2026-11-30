
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import CreateUserForm from "./CreateUserForm.jsx";
import UserList from "./UserList.jsx";

function UserManagement() {
  const { profile } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshUsers = () => {
    setRefreshKey((previous) => previous + 1);
  };

  if (
    profile?.role !== "super_admin" &&
    profile?.role !== "admin"
  ) {
    return <p>You are not authorized to access this page.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="mb-2 mt-5 text-2xl font-semibold text-slate-800">User Management</h1>

      <CreateUserForm onUserCreated={refreshUsers} />

      <hr />

      <UserList refreshKey={refreshKey} />
    </div>
  );
}

export default UserManagement;
