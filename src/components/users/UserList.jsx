//we are not using api for search and pagination , the useGetUsersQuery() hook fetches all users from the getuser endpoint and keep it in users variable, then we are filtering and paginating the users in the frontend using useState() hook. This is because we want to keep the search and pagination logic in the frontend for better user experience and performance. If we use api for search and pagination, it will make a request to the server every time the user types in the search box or changes the page, which will be slow and inefficient.
import { useState } from "react";
import { useGetUsersQuery } from "../../features/users/userApi.js";

const PAGE_SIZE = 10;

function UserList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: users = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetUsersQuery(); //fetched all users from the backend using RTK query  

  // Filter users based on name, email, or role
  const filteredUsers = users.filter((user) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return (
      user.full_name?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search) ||
      user.role?.toLowerCase().includes(search)
    );
  });

  // Calculate pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / PAGE_SIZE) //25 filtered users.Math.ceil(25 / 10) = 3 pages
  );

  // Keep the current page within valid bounds
  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Get users for the current page
  const paginatedUsers = filteredUsers.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  if (isLoading) return <p>Loading users...</p>;

  if (isError) {
    return (
      <p className="text-red-600">
        {error?.error || "Failed to load users."}
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header and Search */}
      <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">
            Registered Users
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {filteredUsers.length} of {users.length} users
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="7" />
              <path
                strokeLinecap="round"
                d="m16 16 4 4"
              />
            </svg>
          </span>
{/* jokhn search input field a kichu likha hoi tokhn setSearchTerm(e.target.value) call hoi and searchTerm state update hoi jar jonno react trigger kore component k re rendered korte tai filteredUsers code ta abr execute hoi r filter hoi */}
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value); //e.target.value gets the text entered in the input.
              setCurrentPage(1);
            }}
            placeholder="Search by name, email or role..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
{/* jodi search Term thake tahole clear button show hobe, jeta click korle searchTerm empty hoi r currentPage 1 hoi. */}
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setCurrentPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Refreshing indicator */}
      {isFetching && (
        <p className="px-5 py-2 text-sm text-slate-500">
          Refreshing users...
        </p>
      )}

      {/* Users Table */}
      <div className="overflow-x-auto">
        {filteredUsers.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">
            {searchTerm
              ? `No users found matching "${searchTerm}".`
              : "No users found."}
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">Email</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Created At</th>
                <th className="px-5 py-4 font-medium">Total Tasks</th>
                <th className="px-5 py-4 font-medium">Completed Tasks</th>
                <th className="px-5 py-4 font-medium">Pending Tasks</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    {user.full_name}
                  </td>

                  <td className="px-5 py-4">
                    {user.email}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {user.role}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="px-5 py-4">
                    {user.totalTasks ?? 0}
                  </td>
                  <td className="px-5 py-4">
                    {user.completedTasks ?? 0}
                  </td>
                  <td className="px-5 py-4">
                    {user.pendingTasks ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {filteredUsers.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t p-4 sm:flex-row">
          <p className="text-sm text-slate-600">
            Showing{" "}
            {(safeCurrentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(
              safeCurrentPage * PAGE_SIZE,
              filteredUsers.length
            )}{" "}
            of {filteredUsers.length} users
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={safeCurrentPage === 1}
              className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={safeCurrentPage === totalPages}
              className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;
