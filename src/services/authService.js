import { supabase } from "../lib/supabase.js";


//supabase built in authentication method to login user with email and password     
//if successful return the session information and if not throw an error
export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
};