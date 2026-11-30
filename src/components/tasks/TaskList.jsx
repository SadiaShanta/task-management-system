
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import {
  getTasks,
  completeTask as markTaskComplete,
} from "../../services/taskService.js";

function TaskList({ refreshKey = 0 }) {
  const { user, profile } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completingTaskId, setCompletingTaskId] = useState(null);

  // Fetch tasks whenever refreshKey changes
  useEffect(() => {
    let ignore = false;

    getTasks()
      .then((data) => {
        if (!ignore) {
          setTasks(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // Complete a task
  const handleComplete = async (taskId) => {
    try {
      setCompletingTaskId(taskId);
      setError("");

      await markTaskComplete(taskId);

      // Refresh the task list after completion
      const updatedTasks = await getTasks();
      setTasks(updatedTasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setCompletingTaskId(null);
    }
  };

  if (loading) return <p>Loading tasks...</p>;

  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }
console.log("Tasks fetched:", tasks);
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-slate-800 mt-3">
        {profile?.role === "super_admin" ? "All Tasks" : "My Tasks"}
      </h2>

      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        tasks.map((task) => (
          <div
            key={task.id}
          >
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">{task.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{task.description}</p>
                </div>
                <div>
                  <p className="mt-2 text-sm text-slate-500"><span className="font-medium">Assigned to: </span>{task.assigned_user?.full_name}</p>
                  <p className="mt-2 text-sm text-slate-500"><span className="font-medium">Created by: </span>{task.creator?.full_name}</p>
                </div>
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
              <div className="mt-4 border-t pt-3 text-xs text-slate-500">
                Due: {task.due_date
                ? new Date(task.due_date).toLocaleDateString()
                : "No due date"}
              </div>

                {task.assigned_to === user?.id &&
                  task.status === "pending" && (
                    <button
                      className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={() => handleComplete(task.id)}
                      disabled={completingTaskId === task.id}
                    >
                      {completingTaskId === task.id
                        ? "Completing..."
                        : "Mark as Completed"}
                    </button>
                  )}

            </div>

          </div>
        ))
      )}
    </div>
  );
}

export default TaskList;
