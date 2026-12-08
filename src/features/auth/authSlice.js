import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // Supabase auth session change hole ei reducer run korbe.
    authSessionChanged: (state, action) => {

      // Current user information Redux state-e save kortesi.
      state.user = action.payload;
      state.initialized = true;
    },
  },
});

//
export const { authSessionChanged } = authSlice.actions;

export default authSlice.reducer;
