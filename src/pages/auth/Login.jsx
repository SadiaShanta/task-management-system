import { useState } from "react";
import { loginUser } from "../../services/authService.js";
import { useNavigate } from "react-router-dom";

//here we are creating constant of mail and pass, 
//getting the values from user input field sending them to handleLogin function which is called on form submit,
//handleLogin calls loginUser function from authService.js which uses supabase built in authentication method to login user with email and password, 
//if successful return the session information and if not throw an error.

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);
    setError("");

    await loginUser(email, password);

    navigate("/", { replace: true });

  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
  <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-2xl font-bold text-white">
          T
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          Welcome Back
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Sign in to manage your tasks
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Contact your administrator if you need an account.
      </p>
    </div>
  </div>
);
}

export default Login;

// if we don't use replace: 
// /login → /
//           ↓
//        Back button
//           ↓
//        /login

// after use replace: login page replaced from history with / 
// / → / (back button won't return to /login)




// import { useAuth } from "../../hooks/useAuth";

// function Login() {
//   const { user, profile, loading, logout } = useAuth();

//   if (loading) {
//     return <p>Loading authentication...</p>;
//   }

//   return (
//     <div>
//       <h1>Authentication Test</h1>

//       <p>Email: {user?.email}</p>

//       <p>Name: {profile?.full_name}</p>

//       <p>Role: {profile?.role}</p>

//       <button onClick={logout}>
//         Logout
//       </button>
//     </div>
//   );
// }

// export default Login;