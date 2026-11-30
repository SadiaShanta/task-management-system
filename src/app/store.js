
// Central state storage
// Stores the state managed by authSlice.

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";

//authreducer → the reducer function created by authSlice. It updates the Redux store whenever an action is dispatched.
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});
