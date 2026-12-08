
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";

// RTK Query er main API slice create kortesi.
//
export const apiSlice = createApi({
  reducerPath: "api", //// Redux store er moddhe ei API slice er state "api" name e save hobe.

  //amra default fetchbase query use na kore fakebase query use kortesi, karon amra supabase er sathe direct query korte chai, tai amader custom query function likhte hobe.
  baseQuery: fakeBaseQuery(),

  //tagTypes diye amra RTK Query ke boltesi je amader API te kon kon type er data ache
   // Query te providesTags ebong mutation e invalidatesTags use kore
  // kon data change hole kon query abar fetch hobe seta control korbo.
  tagTypes: [
    "Task",
    "User",
    "Analytics",
    "Profile",
  ],

   // Empty endpoints diye start kortesi.
  // Porobortite taskApi, userApi, analyticsApi file theke
  // injectEndpoints() use kore ei API slice e endpoint add korbo.
  endpoints: () => ({}),
});
