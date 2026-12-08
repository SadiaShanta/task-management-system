
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";

import { supabase } from "../../lib/supabase.js";
import { apiSlice } from "../api/apiSlice.js";
import { authSessionChanged } from "./authSlice.js";

function AuthListener() {
  
  // Redux action dispatch korar jonno useDispatch use kortesi.
  const dispatch = useDispatch(); //dispatch mane redux store a action pathano.
  
  //Initialize the ref with null
  const previousUserId = useRef(null);

  useEffect(() => {
    // Supabase er auth state change listener set up
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
//subscription er kaj holo Supabase-er authentication state change listener-er sathe connection maintain kora, jate login, logout ba session change hole amra seta detect korte pari.


      // Get the current authenticated user from the session
      const currentUser = session?.user ?? null;

      // Get the current user ID, or null if no user is authenticated
      const currentUserId = currentUser?.id ?? null;

      // Clear cached API data when the authenticated user changes.
      if (previousUserId.current !== currentUserId) {
        dispatch(apiSlice.util.resetApiState());
        previousUserId.current = currentUserId;
      }

      // Update the authenticated user in Redux.
      dispatch(authSessionChanged(currentUser));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [dispatch]);

  return null;
}

export default AuthListener;
