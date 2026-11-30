
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { createTask } from "../../services/taskService.js";
import { getAssignableUsers } from "../../services/userService.js";

function CreateTaskForm({ onTaskCreated }) {
  const { user, profile } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
//whenever role changes, and if the user is admin then we will fetch the list of users that can be assigned tasks. 
// The fetched users are stored in the users state variable, which is then used to populate the dropdown for assigning tasks.
  // Load assignable users only for Admins
  useEffect(() => {
    if (profile?.role !== "admin") return;

    const loadUsers = async () => {
      try {
        const data = await getAssignableUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadUsers();
  }, [profile?.role]); //Run this effect when profile.role changes

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    // Admin selects an assignee.
    // User automatically assigns the task to themselves.
    const assignedTo =
      profile.role === "admin" ? selectedUser : user.id; //If the logged-in user is an Admin, use the selected user's UUID.
    // Otherwise, use the logged-in user's own UUID.

    if (!assignedTo) {
      setError("Please select a user.");
      return;
    }

    try {
      setLoading(true);

      await createTask({
        title: title.trim(),
        description: description.trim(),
        assignedTo,
        dueDate: dueDate
          ? new Date(dueDate).toISOString()
          : null,
      });

      setTitle("");
      setDescription("");
      setDueDate("");
      setSelectedUser("");

      setSuccess("Task created successfully!");

      // Refresh the task list
      if (onTaskCreated) {
        await onTaskCreated();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!profile || !user) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm gap-2 sm:gap-6">
      <h2 className="mb-5 text-lg font-semibold text-slate-800">
        Create New Task
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Task Title</label>
          <input
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />
        </div>

        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Description</label>
          <textarea 
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
          />
        </div>

        {profile.role === "admin" && (
          <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
            <label>Assign To</label>

            <select
              className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              required
            >
              <option value="">Select a user</option>

              {users.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.full_name} ({item.email})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-4">
          <label>Due Date</label>
          <input
            className="w-full border-none bg-transparent p-0 text-sm text-slate-700 placeholder-slate-400 focus:ring-0 outline-none"
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <button type="submit" disabled={loading} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Creating..." : "Create Task"}
        </button>
      </form>
    </div>
  );
}

export default CreateTaskForm;
