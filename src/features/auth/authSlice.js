// It has two main jobs:
// 1. Keep track of who is logged in
// 2. Fetch and store that user's profile from the profiles table

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { supabase } from "../../lib/supabase.js";
// You import:
// - createSlice → creates the Redux slice
// - createAsyncThunk → handles asynchronous operations such as API/database calls
// - supabase → your Supabase client
// So this file connects: React → Redux → Supabase


// Fetch the user's profile from Supabase
export const fetchProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (userId, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      return rejectWithValue(error.message);
    }

    return data;
  }
);

const initialState = {
  user: null,
  profile: null,
  loading: true,
  error: null,
  profileRequestId: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
//reducers er moddhe amra synchronous action define kori.
  reducers: {
    // Update Redux whenever Supabase reports an auth session change
    authSessionChanged: (state, action) => {
      const nextUser = action.payload;
      const previousUserId = state.user?.id;

      state.user = nextUser;
      state.error = null;

      if (!nextUser) {
        state.profile = null;
        state.loading = false;
        state.profileRequestId = null;
      } else if (previousUserId !== nextUser.id || !state.profile) {
        state.profile = null;
        state.loading = true;
        state.profileRequestId = null;
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state, action) => {
        if (state.user?.id !== action.meta.arg) return;

        state.loading = true;
        state.error = null;
        state.profileRequestId = action.meta.requestId;
      })

      .addCase(fetchProfile.fulfilled, (state, action) => {
        if (
          state.user?.id !== action.meta.arg ||
          state.profileRequestId !== action.meta.requestId
        ) {
          return;
        }

        state.profile = action.payload;
        state.loading = false;
        state.error = null;
        state.profileRequestId = null;
      })

      .addCase(fetchProfile.rejected, (state, action) => {
        if (
          state.user?.id !== action.meta.arg ||
          state.profileRequestId !== action.meta.requestId
        ) {
          return;
        }

        state.profile = null;
        state.loading = false;
        state.error = action.payload || action.error.message;
        state.profileRequestId = null;
      });
  },
});

export const { authSessionChanged } = authSlice.actions;

export default authSlice.reducer;
