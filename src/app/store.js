
// Central state storage
// Stores the state managed by authSlice.

// import { configureStore } from "@reduxjs/toolkit";
// import authReducer from "../features/auth/authSlice.js";

// //authreducer → the reducer function created by authSlice. It updates the Redux store whenever an action is dispatched.
// export const store = configureStore({
//   reducer: {
//     auth: authReducer,
//   },
// });

// Redux store configured with RTK Query
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice.js";
import { apiSlice } from "../features/api/apiSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,

    // RTK Query reducer
    [apiSlice.reducerPath]: apiSlice.reducer, //This registers RTK Query's cache inside Redux.
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
    // This enables RTK Query to manage requests, caching, subscriptions, and cache invalidation.
});
