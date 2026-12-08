
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";

import { useCreateTaskMutation } from "../../features/tasks/taskApi.js";
import { useGetAssignableUsersQuery } from "../../features/users/userApi.js";

function CreateTaskForm({ onClose }) {
  const { profile } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  const [error, setError] = useState("");

  const canCreateTask =
    profile?.role === "super_admin" ||
    profile?.role === "admin";

  const [createTask, { isLoading }] = useCreateTaskMutation();

  const {
    data: users = [],
    isLoading: usersLoading,
    isError: usersError,
    error: usersErrorDetails,
  } = useGetAssignableUsersQuery(profile?.role, {
    skip: !canCreateTask,
  });

  if (!canCreateTask) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!selectedUser) {
      setError("Please select someone to assign this task to.");
      return;
    }

    try {
      await createTask({
        title: title.trim(),
        description: description.trim(),
        assignedTo: selectedUser,
        dueDate: dueDate
          ? new Date(dueDate).toISOString()
          : null,
      }).unwrap();

      // Close the modal after successful creation
      onClose();
    } catch (err) {
      setError(
        err?.error || err?.message || "Failed to create task."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Task Title */}
      <div className="mb-4 rounded-lg border border-slate-300 px-4 py-2.5">
        <label className="mb-1 block text-sm font-medium">
          Task Title
        </label>

        <input
          className="w-full border-none bg-transparent p-0 text-sm outline-none focus:ring-0"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
          required
        />
      </div>

      {/* Description */}
      <div className="mb-4 rounded-lg border border-slate-300 px-4 py-2.5">
        <label className="mb-1 block text-sm font-medium">
          Description
        </label>

        <textarea
          className="w-full border-none bg-transparent p-0 text-sm outline-none focus:ring-0"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
        />
      </div>

      {/* Assignee */}
      <div className="mb-4 rounded-lg border border-slate-300 px-4 py-2.5">
        <label className="mb-1 block text-sm font-medium">
          Assign To
        </label>

        <select
          className="w-full border-none bg-transparent p-0 text-sm outline-none focus:ring-0"
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          required
          disabled={usersLoading || usersError}
        >
          <option value="">
            {usersLoading
              ? "Loading people..."
              : "Select an assignee"}
          </option>

          {users.map((item) => (
            <option key={item.id} value={item.id}>
              {item.full_name} ({item.role}) — {item.email}
            </option>
          ))}
        </select>

        {usersError && (
          <p className="mt-2 text-sm text-red-600">
            {usersErrorDetails?.error ||
              "Failed to load assignees."}
          </p>
        )}

        {!usersLoading && !usersError && users.length === 0 && (
          <p className="mt-2 text-sm text-slate-500">
            No assignable people found.
          </p>
        )}
      </div>

      {/* Due Date */}
      <div className="mb-4 rounded-lg border border-slate-300 px-4 py-2.5">
        <label className="mb-1 block text-sm font-medium">
          Due Date
        </label>

        <input
          className="w-full border-none bg-transparent p-0 text-sm outline-none focus:ring-0"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      {error && (
        <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isLoading ||
            usersLoading ||
            usersError ||
            users.length === 0
          }
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Creating..." : "Create Task"}
        </button>
      </div>
    </form>
  );
}

export default CreateTaskForm;
