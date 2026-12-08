
import { apiSlice } from "../api/apiSlice.js";
import { supabase } from "../../lib/supabase.js";

//creating task api and adding its endpoints to existing apiSlice using injectEndpoints() method.
export const taskApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    // Fetch tasks with assigned user and creator information
    getTasks: builder.query({
      async queryFn() {
        const { data, error } = await supabase
          .from("tasks")
          .select(`
            *,
            assigned_user:profiles!tasks_assigned_to_fkey(
              full_name,
              email
            ),
            creator:profiles!tasks_created_by_fkey(
              full_name,
              email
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

        return { data };
      },

      providesTags: (result) =>
        result
          ? [
              ...result.map((task) => ({
                type: "Task",
                id: task.id,
              })),
              { type: "Task", id: "LIST" },
            ]
          : [{ type: "Task", id: "LIST" }],
    }),

    //two types of tags working together:
    // 1. providesTags — used by queries to identify the data they provide.
    // 2. invalidatesTags — used by mutations to tell RTK Query that some cached data may now be outdated.

    //get tag shobgulo tag fetch kore ane then providesTags cached result a tags assign kore. 
    //jokhn ekta new task create kora hoi invalidatesTags use kore tag gulo k invalid kore dawa hoi 
    //trpr RTQ Query automatically data refetch kore , jara same tag provide kore tader jonno.

    // Create a task
    createTask: builder.mutation({
      //builder.mutation() defines an endpoint for performing an operation that changes data.
      async queryFn({
        title,
        description,
        assignedTo,
        dueDate,
      }) {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: authError.message,
            },
          };
        }

        if (!user) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: "You must be logged in.",
            },
          };
        }

        const { data, error } = await supabase
          .from("tasks")
          .insert({
            title,
            description: description || null,
            assigned_to: assignedTo,
            created_by: user.id,
            status: "pending",
            due_date: dueDate || null,
          })
          .select()
          .single();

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

      invalidatesTags: [{ type: "Task", id: "LIST" },{ type: "Analytics" },],
    }),

    // Complete an assigned task
    completeTask: builder.mutation({
      async queryFn(taskId) {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: authError.message,
            },
          };
        }

        if (!user) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: "You must be logged in.",
            },
          };
        }

        const { data, error } = await supabase
          .from("tasks")
          .update({ status: "completed" })
          .eq("id", taskId)
          .eq("assigned_to", user.id)
          .eq("status", "pending")
          .select()
          .single();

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

      invalidatesTags: (result, error, taskId) => [
        { type: "Task", id: taskId },
        { type: "Task", id: "LIST" },
        { type: "Analytics", id: "DASHBOARD" },
      ],
    }),

    // Edit a task
    updateTask: builder.mutation({
      async queryFn({ taskId, title, description, dueDate }) {
        const { data, error } = await supabase
          .from("tasks")
          .update({
            title,
            description: description || null,
            due_date: dueDate || null,
          })
          .eq("id", taskId)
          .select()
          .single();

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

      invalidatesTags: (result, error, { taskId }) => [
        { type: "Task", id: taskId },
        { type: "Task", id: "LIST" },
        { type: "Analytics" },
      ],
    }),

    // Delete a task
    deleteTask: builder.mutation({
      async queryFn(taskId) {
        const { data, error } = await supabase
          .from("tasks")
          .delete()
          .eq("id", taskId)
          .select()
          .single();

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

      invalidatesTags: [
        { type: "Task", id: "LIST" },
        { type: "Analytics"},
      ],
    }),

  }),
});

export const {
  useGetTasksQuery,
  useCreateTaskMutation,
  useCompleteTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = taskApi;
