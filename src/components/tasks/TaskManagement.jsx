
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";

import CreateTaskForm from "./CreateTaskForm.jsx";
import TaskList from "./TaskList.jsx";

function TaskManagement() {
  const { profile } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const canCreateTask =
    profile?.role === "super_admin" ||
    profile?.role === "admin";

  return (
    <div className="space-y-6">
      {canCreateTask && (
        <div className="flex">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Create Task
          </button>
        </div>
      )}

      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setIsCreateModalOpen(false);
            }
          }}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-task-title"
          >
            <div className="mb-1 flex items-center justify-between">
              <h2
                id="create-task-title"
                className="text-xl font-semibold text-slate-800"
              >
                Create New Task
              </h2>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-lg px-3 py-1 text-2xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <CreateTaskForm
              onClose={() => setIsCreateModalOpen(false)}
            />
          </div>
        </div>
      )}

      <TaskList />
    </div>
  );
}

export default TaskManagement;
