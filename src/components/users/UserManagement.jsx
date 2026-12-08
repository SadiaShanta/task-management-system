

import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import CreateUserForm from "./CreateUserForm.jsx";
import UserList from "./UserList.jsx";

function UserManagement() {
  const { profile } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (
    profile?.role !== "super_admin" &&
    profile?.role !== "admin"
  ) {
    return <p>You are not authorized to access this page.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mt-1 text-sm text-slate-500">
            Manage registered users and create new accounts.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Create User
        </button>
      </div>

      {/* User List */}
      <UserList />

      {/* Create User Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsModalOpen(false)}
        > {/* Clicking outside the modal closes it */}
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          > {/* Prevents the modal from closing when clicking inside it */}
            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-800">
                Create New Account
              </h2>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md px-2 py-1 text-2xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close modal"
              > {/* Close modal button */}
                &times;
              </button>
            </div>

            <CreateUserForm
              onSuccess={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
