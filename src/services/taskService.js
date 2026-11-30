// createTask() — create a task.
// getTasks() — fetch tasks visible to the logged-in user.
// completeTask() — mark an assigned task as completed.
// getTaskById() — fetch one task by its ID.

import { supabase } from "../lib/supabase.js";

// 1. Create a new task
export const createTask = async ({
  title,
  description,
  assignedTo,
  dueDate,
}) => {
  // Get the currently authenticated user
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("You must be logged in.");

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      title,
      description,
      assigned_to: assignedTo,
      created_by: user.id,
      status: "pending",
      due_date: dueDate || null,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};


// 2. Fetch tasks visible to the logged-in user
// export const getTasks = async () => {
//   const { data, error } = await supabase
//     .from("tasks")
//     .select("*")
//     .order("created_at", { ascending: false });

//   if (error) throw error;

//   return data;
// };

export const getTasks = async () => {
  const { data, error } = await supabase
    .from("tasks")
    .select(`
      id,
      title,
      description,
      assigned_to,
      created_by,
      status,
      due_date,
      assigned_user:profiles!tasks_assigned_to_fkey (
        full_name
      ),
      creator:profiles!tasks_created_by_fkey (
        full_name
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};

// 3. Fetch one task by ID
export const getTaskById = async (taskId) => {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .single();

  if (error) throw error;

  return data;
};


// 4. Mark an assigned task as completed
export const completeTask = async (taskId) => {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("You must be logged in.");

  const { data, error } = await supabase
    .from("tasks")
    .update({ status: "completed" })
    .eq("id", taskId)
    .eq("assigned_to", user.id)
    .eq("status", "pending")
    .select()
    .single();

  if (error) throw error;

  return data;
};
