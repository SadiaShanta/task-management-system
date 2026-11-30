
// src/hooks/useAuth.js

// import { useContext } from "react";
// import AuthContext from "../context/AuthContext.jsx";

// export const useAuth = () => {
//   return useContext(AuthContext);
// };

// AuthContext.jsx → creates and provides authentication information
// useAuth.js → makes that information easy to use inside component

//-----start ----
// instead of reading authentication information from React Context, useAuth() reads it from Redux.

import { useCallback } from "react";
import { useSelector } from "react-redux";

import { supabase } from "../lib/supabase.js";

export const useAuth = () => {
  const { user, profile, loading, error } = useSelector(
    (state) => state.auth
  ); //Go to the Redux store and get the entire auth state.

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }, []);

  return {
    user,
    profile,
    loading,
    error,
    logout,
  };
};
