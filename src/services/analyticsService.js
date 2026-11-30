
import { supabase } from "../lib/supabase.js";

// Fetch dashboard analytics from PostgreSQL
export const getDashboardAnalytics = async () => {
  const { data, error } = await supabase.rpc(
    "get_dashboard_analytics"
  );

  if (error) throw error;

  return data;
};
