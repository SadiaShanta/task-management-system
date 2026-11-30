
import { supabase } from "../lib/supabase.js";

// Fetch users that an Admin can assign tasks to
export const getAssignableUsers = async () => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("role", "user")
    .order("full_name");

  if (error) throw error;

  return data;
};
// Now React needs a service to communicate with our Edge Function.  Update src/services/userService.js with create user and get user function.

// Create a new account through the Supabase Edge Function
//Super Admin/Admin creates a new account
export const createUser = async ({
  fullName,
  email,
  password,
  role,
}) => {
  const { data, error } = await supabase.functions.invoke(
    "create-user",
    {
      body: {
        fullName,
        email,
        password,
        role,
      },
    }
  );

  if (error) throw error;
  if (data?.error) throw new Error(data.error);

  return data;
};

// Fetch profiles visible to the logged-in user
//Super Admin/Admin views registered profiles
export const getUsers = async () => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
};
