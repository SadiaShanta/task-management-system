
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth.js";
import CreateTaskForm from "./CreateTaskForm.jsx";
import TaskList from "./TaskList.jsx";

function TaskManagement() {
  const { profile } = useAuth();

  const [refreshKey, setRefreshKey] = useState(0);

  const refreshTasks = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <div>
      {/* Admins and Users can create tasks */}
      {(profile?.role === "admin" ||
        profile?.role === "user") && (
        <CreateTaskForm onTaskCreated={refreshTasks} />
      )}

      {/* All roles can view tasks allowed by RLS */}
      <TaskList refreshKey={refreshKey} />
      {/* When a task is created, refreshTasks() increases the value of refreshKey.

Because TaskList receives it as a prop, its useEffect runs again and fetches the latest tasks.

This avoids manually refreshing the browser. */}
    </div>
  );
}

export default TaskManagement;
