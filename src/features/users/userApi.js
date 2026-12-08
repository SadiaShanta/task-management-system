
import { apiSlice } from "../api/apiSlice.js";
import { supabase } from "../../lib/supabase.js";

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Fetch users that an Admin can assign tasks to
    
getAssignableUsers: builder.query({
  async queryFn(currentRole) {
    const allowedRoles =
      currentRole === "super_admin"
        ? ["admin", "user"]
        : currentRole === "admin"
          ? ["user"]
          : [];

    if (allowedRoles.length === 0) {
      return { data: [] };
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .in("role", allowedRoles)
      .order("full_name");

    if (error) {
      return {
        error: {
          status: "CUSTOM_ERROR",
          error: error.message,
        },
      };
    }

    return { data };
  },

  providesTags: [{ type: "User", id: "ASSIGNABLE" }],
}),


    // Fetch profiles visible to the logged-in user
    
getUsers: builder.query({
  async queryFn() {
    const { data, error } = await supabase
      .from("profiles")
      .select(`
        id,
        full_name,
        email,
        role,
        created_at,
        tasks:tasks!tasks_assigned_to_fkey(
          id,
          status
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        error: {
          status: "CUSTOM_ERROR",
          error: error.message,
        },
      };
    }

    // Calculate task statistics for each user
    const usersWithTaskCounts = data.map((user) => {
      const tasks = user.tasks || [];

      const totalTasks = tasks.length;

      const completedTasks = tasks.filter(
        (task) => task.status === "completed"
      ).length;

      const pendingTasks = tasks.filter(
        (task) => task.status === "pending"
      ).length;

      return {
        ...user,
        totalTasks,
        completedTasks,
        pendingTasks,
      };
    });

    return { data: usersWithTaskCounts };
  },

  providesTags: (result) =>
    result
      ? [
          ...result.map((user) => ({
            type: "User",
            id: user.id,
          })),
          { type: "User", id: "LIST" },
        ]
      : [{ type: "User", id: "LIST" }],
}),

    // Create a new account through the Supabase Edge Function
    createUser: builder.mutation({
      async queryFn({ fullName, email, password, role }) {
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

        if (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }

        if (data?.error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: data.error,
            },
          };
        }

        return { data };
      },

      // Refresh user lists after successful creation
      invalidatesTags: [
        { type: "User", id: "LIST" },
        { type: "User", id: "ASSIGNABLE" },
        { type: "Analytics", id: "DASHBOARD" },
      ],
    }),
  }),
});

export const {
  useGetAssignableUsersQuery,
  useGetUsersQuery,
  useCreateUserMutation,
} = userApi;
