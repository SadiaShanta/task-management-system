// this Component allows an Admin or Super Admin to create a new user account.


import { useState } from "react";
// useAuth: Gets the logged-in user's profile.
// createUser: Calls the service function to create a new account through Supabase Edge Function.
import { useAuth } from "../../hooks/useAuth.js";
import { createUser } from "../../services/userService.js";



function CreateUserForm({ onUserCreated }) {
  const { profile } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isSuperAdmin = profile?.role === "super_admin";

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");
      setError("");

      await createUser({
        fullName,
        email,
        password,
        role,
      });

      setMessage("User created successfully!");

      setFullName("");
      setEmail("");
      setPassword("");
      setRole("user");

      onUserCreated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-lg font-semibold text-slate-800">Create New Account</h2>

      <form onSubmit={handleSubmit}>
        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Full Name</label>
          <input
          className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            placeholder="Enter full name"
          />
        </div>

        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Email</label>
          <input
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter email address"
          />
        </div>

        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Temporary Password</label>
          <input
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            placeholder="Enter temporary password"
          />
        </div>

        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Account Role</label>
          <select
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">User</option>

            {isSuperAdmin && (
              <option value="admin">Admin</option> //Super Admin can create both Admin and User accounts. Admin can create only User accounts.
            )}
          </select>
        </div>

        <button type="submit" disabled={loading} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default CreateUserForm;
