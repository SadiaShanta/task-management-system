
import { useEffect, useState } from "react";
import { getUsers } from "../../services/userService.js";

function UserList({ refreshKey = 0 }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getUsers()
      .then((data) => {
        if (!ignore) {
          setUsers(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  if (loading) return <p>Loading users...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b p-5">
            <h2 className="text-2xl font-semibold text-slate-800">Registered Users</h2>
        </div>
        <div className="overflow-x-auto">
            {users.length === 0 ? (
                <p>No users found.</p>
                ) : (
                <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                    <tr>
                    <th className="px-5 py-4 font-medium">Name</th>
                    <th className="px-5 py-4 font-medium">Email</th>
                    <th className="px-5 py-4 font-medium">Role</th>
                    <th className="px-5 py-4 font-medium">Created At</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">{user.full_name}</td>
                        <td className="px-5 py-4">{user.email}</td>
                        <td className="px-5 py-4">{user.role}</td>
                        <td className="px-5 py-4">
                        {new Date(user.created_at).toLocaleDateString()}
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            )}
        </div>

    </div>
  );
}

export default UserList;
