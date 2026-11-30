
function UserStatsTable({ users }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b p-5">
            <h2 className="text-2xl font-semibold text-slate-800">User Performance</h2>
        </div>
        <div className="overflow-x-auto">
            {users.length === 0 ? (
                <p>No user statistics available.</p>
            ) : (
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                <tr>
                    <th className="px-5 py-4 font-medium">Name</th>
                    <th className="px-5 py-4 font-medium">Email</th>
                    <th className="px-5 py-4 font-medium">Assigned</th>
                    <th className="px-5 py-4 font-medium">Completed</th>
                    <th className="px-5 py-4 font-medium">Pending</th>
                </tr>
                </thead>

                <tbody>
                {users.map((user) => (
                    <tr key={user.userId} className="hover:bg-slate-50">
                    <td className="px-5 py-4">{user.fullName}</td>
                    <td className="px-5 py-4">{user.email}</td>
                    <td className="px-5 py-4">{user.assigned}</td>
                    <td className="px-5 py-4">{user.completed}</td>
                    <td className="px-5 py-4">{user.pending}</td>
                </tr>
                ))}
                </tbody>
            </table>
            )}
        </div>
    </div>
  );
}

export default UserStatsTable;
