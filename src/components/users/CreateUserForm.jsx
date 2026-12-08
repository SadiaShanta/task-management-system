
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useCreateUserMutation } from "../../features/users/userApi.js";

function CreateUserForm({ onSuccess }) {
  const { profile } = useAuth(); // custom React hook. use it to access the currently authenticated user's profile, which includes information such as their role.

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const [error, setError] = useState("");

  const [createUser, { isLoading }] = useCreateUserMutation();

  const isSuperAdmin = profile?.role === "super_admin";

  const handleSubmit = async (e) => {
    //e represents the event object generated when the form is submitted.
    e.preventDefault(); // default submission hole page reload hoi, preventDefault() use kore page reload prevent kora hoi.
    setError("");

    try {
      await createUser({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      }).unwrap();

      // Close the modal after successful creation.
      onSuccess?.(); //After the user is successfully created, onSuccess?.() calls the parent function, which closes the modal.
    } catch (err) {
      setError(
        err?.error || err?.message || "Failed to create user."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Full Name
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          placeholder="Enter full name"
        />
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="Enter email address"
        />
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Temporary Password
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
          placeholder="Enter temporary password"
        />
      </div>

      <div className="mb-6">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Account Role
        </label>
        <select
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="user">User</option>

          {isSuperAdmin && (
            <option value="admin">Admin</option>
          )}
        </select>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Creating..." : "Create Account"}
        </button>
      </div>
    </form>
  );
}

export default CreateUserForm;
