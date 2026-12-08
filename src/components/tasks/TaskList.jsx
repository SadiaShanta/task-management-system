
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";

import {
  useGetTasksQuery,
  useCompleteTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} from "../../features/tasks/taskApi.js";

const PAGE_SIZE = 5;

function TaskList() {
  const { user, profile } = useAuth();

  // Task action states
  const [completingTaskId, setCompletingTaskId] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);

  // Edit form state
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    dueDate: "",
  });

  // Search and pagination states
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Feedback states
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Fetch tasks
  const {
    data: tasks = [],
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetTasksQuery();

  // Task mutations
  const [completeTask] = useCompleteTaskMutation();

  const [updateTask, { isLoading: isUpdating }] =
    useUpdateTaskMutation();

  const [deleteTask] = useDeleteTaskMutation();

  // Check whether the current user can manage tasks
  const canManageTasks =
    profile?.role === "super_admin" ||
    profile?.role === "admin";

  // Search tasks by title, description, assignee, creator, or status
  const filteredTasks = tasks.filter((task) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return (
      task.title?.toLowerCase().includes(search) ||
      task.description?.toLowerCase().includes(search) ||
      task.assigned_user?.full_name?.toLowerCase().includes(search) ||
      task.assigned_user?.email?.toLowerCase().includes(search) ||
      task.creator?.full_name?.toLowerCase().includes(search) ||
      task.creator?.email?.toLowerCase().includes(search) ||
      task.status?.toLowerCase().includes(search)
    );
  });

  // Calculate pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTasks.length / PAGE_SIZE)
  );

  // Prevent an invalid page after filtering or deleting tasks
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedTasks = filteredTasks.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  // Complete task
  const handleComplete = async (taskId) => {
    try {
      setCompletingTaskId(taskId);
      setActionError("");
      setActionSuccess("");

      await completeTask(taskId).unwrap();

      setActionSuccess("Task completed successfully!");
    } catch (err) {
      setActionError(
        err?.error || err?.message || "Failed to complete task."
      );
    } finally {
      setCompletingTaskId(null);
    }
  };

  // Open edit form
  const handleEditClick = (task) => {
    setEditingTaskId(task.id);

    setEditForm({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.due_date
        ? task.due_date.split("T")[0]
        : "",
    });

    setActionError("");
    setActionSuccess("");
  };

  // Update task
  const handleUpdate = async (e, taskId) => {
    e.preventDefault();

    if (!editForm.title.trim()) {
      setActionError("Task title is required.");
      return;
    }

    try {
      setActionError("");
      setActionSuccess("");

      await updateTask({
        taskId,
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        dueDate: editForm.dueDate
          ? new Date(`${editForm.dueDate}T00:00:00`).toISOString()
          : null,
      }).unwrap();

      setEditingTaskId(null);
      setActionSuccess("Task updated successfully!");
    } catch (err) {
      setActionError(
        err?.error || err?.message || "Failed to update task."
      );
    }
  };

  // Delete task
  const handleDelete = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setDeletingTaskId(taskId);
      setActionError("");
      setActionSuccess("");

      await deleteTask(taskId).unwrap();

      setActionSuccess("Task deleted successfully!");
    } catch (err) {
      setActionError(
        err?.error || err?.message || "Failed to delete task."
      );
    } finally {
      setDeletingTaskId(null);
    }
  };

  // Loading state
  if (isLoading) {
    return <p>Loading tasks...</p>;
  }

  // Error state
  if (isError) {
    return (
      <p className="text-red-600">
        {error?.error || "Failed to load tasks."}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Heading */}
      <div className="mt-3 flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-slate-800">
          {profile?.role === "super_admin"
            ? "All Tasks"
            : profile?.role === "admin"
              ? "Assigned & Created Tasks"
              : "My Tasks"}
        </h2>

        {isFetching && (
          <span className="text-xs text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      {/* Search */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by title, description, assignee, creator, or status..."
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-md"
        />

        <p className="text-sm text-slate-500">
          {filteredTasks.length} tasks found
        </p>
      </div>

      {/* Error feedback */}
      {actionError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {actionError}
        </p>
      )}

      {/* Success feedback */}
      {actionSuccess && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {actionSuccess}
        </p>
      )}

      {/* Task list */}
      {filteredTasks.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-500">
          {tasks.length === 0
            ? "No tasks found."
            : "No tasks match your search."}
        </p>
      ) : (
        <div className="space-y-4">
          {paginatedTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              {/* Edit form */}
              {editingTaskId === task.id ? (
                <form
                  onSubmit={(e) => handleUpdate(e, task.id)}
                  className="space-y-3"
                >
                  <h3 className="font-semibold text-slate-800">
                    Edit Task
                  </h3>

                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        title: e.target.value,
                      })
                    }
                    placeholder="Task title"
                    className="w-full rounded-lg border p-2"
                    required
                  />

                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Task description"
                    className="w-full rounded-lg border p-2"
                    rows={3}
                  />

                  <input
                    type="date"
                    value={editForm.dueDate}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        dueDate: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border p-2"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {isUpdating ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingTaskId(null)}
                      className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Task information */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-slate-800">
                        {task.title}
                      </h3>

                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-500">
                        {task.description || "No description"}
                      </p>
                    </div>

                    <div className="text-sm text-slate-500">
                      <p>
                        <span className="font-medium">
                          Assigned to:{" "}
                        </span>
                        {task.assigned_user?.full_name || "Unknown"}
                      </p>

                      <p className="mt-2">
                        <span className="font-medium">
                          Created by:{" "}
                        </span>
                        {task.creator?.full_name || "Unknown"}
                      </p>
                    </div>

                    {/* Task status */}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        task.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  {/* Due date */}
                  <div className="mt-4 border-t pt-3 text-xs text-slate-500">
                    Due:{" "}
                    {task.due_date
                      ? new Date(task.due_date).toLocaleDateString()
                      : "No due date"}
                  </div>

                  {/* Task actions */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {canManageTasks && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEditClick(task)}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(task.id)}
                          disabled={deletingTaskId === task.id}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {deletingTaskId === task.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </>
                    )}

                    {task.assigned_to === user?.id &&
                      task.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleComplete(task.id)}
                          disabled={completingTaskId === task.id}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {completingTaskId === task.id
                            ? "Completing..."
                            : "Mark as Completed"}
                        </button>
                      )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredTasks.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row">
          <p className="text-sm text-slate-600">
            Showing{" "}
            {(safeCurrentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(
              safeCurrentPage * PAGE_SIZE,
              filteredTasks.length
            )}{" "}
            of {filteredTasks.length} tasks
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

export default TaskList;
