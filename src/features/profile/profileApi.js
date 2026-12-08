
import { apiSlice } from "../api/apiSlice.js";
import { supabase } from "../../lib/supabase.js";

//creating profile api and adding its endpoints to existing apiSlice using injectEndpoints() method.
export const profileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query({
      async queryFn(userId) {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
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

      providesTags: (result, error, userId) => [
        { type: "Profile", id: userId },
      ],
    }),
  }),
});

export const { useGetProfileQuery } = profileApi;
