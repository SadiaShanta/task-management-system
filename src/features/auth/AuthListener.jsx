// This component listens to Supabase auth changes
// and updates the Redux store.

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { supabase } from "../../lib/supabase.js";

import {
  authSessionChanged,
  fetchProfile,
} from "./authSlice.js";

function AuthListener() {
  // dispatch() is used to send actions to Redux
  const dispatch = useDispatch();

  // Get the logged-in user's ID from Redux
  const userId = useSelector((state) => state.auth.user?.id);

  // 1. Listen for Supabase login/logout changes

  useEffect(() => {
    // Supabase will call this function whenever the authentication session changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {

      // Get the user from the session. If there is no session, set user to null.
      const currentUser = session?.user ?? null;

      // Send the current user to Redux. This updates state.auth.user
      dispatch(authSessionChanged(currentUser));
    });

    // Cleanup:
    // Stop listening to Supabase when this component is removed from the application.
    return () => {
      subscription.unsubscribe();
    };
  }, [dispatch]);

  // 2. Fetch the user's profile from the database

  useEffect(() => {

    // If a user is logged in, userId will exist.
    if (userId) {

      // Fetch that user's profile from the
      // Supabase "profiles" table.
      dispatch(fetchProfile(userId));
    }

  // Run this effect whenever userId changes.
  // Example: user logs in or a different user logs in.
  }, [userId, dispatch]);

  // This component doesn't display anything.
  // Its job is only to listen and update Redux.
  return null;
}

export default AuthListener;