
import { apiSlice } from "../api/apiSlice.js";
import { supabase } from "../../lib/supabase.js";

// Helper: Generate weekly and monthly task completion data
//here we are passing tasks, for admin that tasks are created by them and for user the tasks are assigned to them
function getCompletionCharts(tasks) { 
  const completedTasks = tasks.filter(
    (task) => task.status === "completed" && task.completed_at
  );

  const now = new Date();
  // Create an array for the last 7 days.
  const weeklyCompleted = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index)); //now.getDate() returns the current day only, and we are subtracting (6 - index) to get the previous 6 days and today. So for index 0, it will be 6 days ago, for index 1, it will be 5 days ago, and so on until index 6, which will be today.
    // JavaScript setDate automatically adjusts the month and year if the calculated day goes below the start of the month, so it rolls back to the previous month.

    const dateString = date.toISOString().slice(0, 10);
    //slice(0, 10) means take the first 10 characters from a string that already exists. In this case, it keeps the year, month, and day, and cuts off the time.


    return {
      date: dateString,
      completed: completedTasks.filter( //filter() checks every task in the completedTasks array and keeps only the tasks that match a condition.
        (task) =>
          task.completed_at.slice(0, 10) === dateString //compare the task's completion date with the date we're currently processing.
      ).length, //After filter() keeps all matching tasks, .length counts how many tasks are in the filtered array.
    };
  });

  const monthlyCompleted = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (29 - index));

    const dateString = date.toISOString().slice(0, 10);

    return {
      date: dateString,
      completed: completedTasks.filter(
        (task) =>
          task.completed_at.slice(0, 10) === dateString
      ).length,
    };
  });

  return {
    weeklyCompleted,
    monthlyCompleted,
  };
}

export const analyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    // ===== SUPER ADMIN ANALYTICS

    getSuperAdminAnalytics: builder.query({
      async queryFn() {
        const { data, error } = await supabase.rpc(
          "get_dashboard_analytics"   //getting from supabase sql
        );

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

      providesTags: [{ type: "Analytics", id: "SUPER_ADMIN" }],
    }),

    // ===== ADMIN ANALYTICS
    getAdminAnalytics: builder.query({
      async queryFn() {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: authError?.message || "User not authenticated",
            },
          };
        }

        const { data: tasks, error } = await supabase
          .from("tasks")
          .select("id, assigned_to, status, completed_at")
          .eq("created_by", user.id); //tasks are create by admin, so we are fetching tasks created by admin

        if (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }

        const totalTasks = tasks.length; //how many tasks that admin created

        const completedTasks = tasks.filter(
          (task) => task.status === "completed"
        ).length; //how many tasks that admin created and they are completed by other users

        const totalUsers = new Set(   //how many unique users are assigned to the admin's tasks
          tasks
            .map((task) => task.assigned_to)
            .filter(Boolean)
        ).size;

        const { weeklyCompleted, monthlyCompleted } =
          getCompletionCharts(tasks); //getCompletionCharts is a function that takes the tasks and returns the weekly and monthly completed tasks data for charting.

        return {
          data: {
            summary: {
              totalUsers,
              totalTasks,
              completedTasks,
              pendingTasks: totalTasks - completedTasks,
            },
            weeklyCompleted,
            monthlyCompleted,
          },
        };
      },

      providesTags: [{ type: "Analytics", id: "ADMIN" }],
    }),


  
    // = = = = = USER ANALYTICS

    getUserAnalytics: builder.query({
      async queryFn() {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: authError?.message || "User not authenticated",
            },
          };
        }

        const { data: tasks, error } = await supabase
          .from("tasks")
          .select("id, status")
          .eq("assigned_to", user.id);

        if (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }

        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(
          (task) => task.status === "completed"
        ).length;

        return {
          data: {
            summary: {
              assignedTasks: totalTasks,
              totalTasks,
              completedTasks,
              pendingTasks: totalTasks - completedTasks,
            },
          },
        };
      },

      providesTags: [{ type: "Analytics", id: "USER" }],
    }),

  }),
});

export const {
  useGetSuperAdminAnalyticsQuery,
  useGetAdminAnalyticsQuery,
  useGetUserAnalyticsQuery,
} = analyticsApi;
