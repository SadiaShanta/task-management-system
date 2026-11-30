// the create-user function is this entire index.ts file
// We use it to communicate with Supabase Auth and the Database.
import { createClient } from "@supabase/supabase-js";

// CORS allows your React frontend to communicate with this Edge Function.
// These headers tell the browser which requests and headers are allowed.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Deno.serve() starts an HTTP server for this Edge Function.
// Whenever the frontend sends a request, this callback function runs.
// req contains information about the incoming HTTP request.
Deno.serve(async (req) => {

  // 1. Handle the OPTIONS request.
  // Browsers may send an OPTIONS preflight request before the actual POST request.
  // We respond immediately so the browser knows the request is allowed.
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // 2. Only allow POST requests.
  // We use POST because the frontend will send new user information
  // (name, email, password, and role) to this function.
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405, // HTTP 405 means the method is not allowed.
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }

  try {

    // 3. Get the Authorization header from the incoming request.
    // Supabase sends the logged-in user's access token in this header.
    const authHeader = req.headers.get("Authorization");
console.log("authHeader", authHeader);
    // If the header is missing, we cannot identify the caller.
    if (!authHeader) {
      throw new Error("Missing authorization token.");
    }

    // Remove "Bearer " from the beginning of the Authorization header.
    // The remaining value is the user's access token.
    const token = authHeader.replace("Bearer ", "");
    // 4. Get the Supabase project URL from environment variables.
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    // Get the public/anonymous API key.
    // This client will operate using the logged-in caller's permissions.
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    // 5. Create a Supabase client representing the currently logged-in user.
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: {
        // Attach the caller's access token to every request made by this client.
        // This allows Supabase to identify the logged-in user.
        headers: { Authorization: authHeader },
      },
    });
    console.log("callerClient", callerClient);

    // 6. Verify the access token with Supabase Auth.
    // getUser() checks whether the token is valid and retrieves the user information.
    const { data: authData, error: authError } =
      await callerClient.auth.getUser(token);

      console.log("authData.user.id", authData.user?.id);
    // If authentication fails or no user is found, reject the request.
    if (authError || !authData.user) {
      throw new Error("Unauthorized.");
    }

    // 7. Get the logged-in user's role from the profiles table.
    // We use the authenticated user's UUID to find their profile.
    const { data: callerProfile, error: profileError } =
      await callerClient
        .from("profiles")
        .select("role") // Retrieve only the role column.
        .eq("id", authData.user.id) // Match the profile ID with the authenticated user's ID.
        .single(); // Expect exactly one matching profile.

        console.log("callerProfile", callerProfile);
        console.log("profileError", profileError);
    // If the profile cannot be retrieved, we cannot verify the caller's role.
    if (profileError || !callerProfile) {
      throw new Error("Could not verify your account role.");
    }

    // 8. Read the new account information sent by the frontend.
    // req.json() converts the request body from JSON into a JavaScript object.
    const { fullName, email, password, role } = await req.json();

    // Validate the received information.
    // Check that all fields have the expected data types.
    // Also check that name and email are not empty and password has at least 8 characters.
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof role !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      throw new Error(
        "Please provide valid account details. Password must be at least 8 characters."
      );
    }

    // 9. Decide which roles the logged-in caller is allowed to create.
    //
    // If the caller is super_admin:
    // They can create admin and user accounts.
    //
    // If the caller is admin:
    // They can create only user accounts.
    //
    // Otherwise:
    // They cannot create any account.
    console.log("callerProfile.role", callerProfile.role);
    const allowedRoles =
      callerProfile.role === "super_admin"
        ? ["admin", "user"]
        : callerProfile.role === "admin"
          ? ["user"]
          : [];

    // Check whether the requested role exists in the caller's allowed roles.
    // includes() returns true if the role is found in the array.
    if (!allowedRoles.includes(role)) {
      return new Response(
        JSON.stringify({
          error: "You are not allowed to create this role.",
        }),
        {
          status: 403, // HTTP 403 means the caller is not authorized.
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // 10. Get the Supabase Service Role Key.
    // This is a highly privileged secret available to the server-side function.
    // It allows us to perform administrative operations, such as creating Auth users.
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        console.log("serviceRoleKey", serviceRoleKey);

    // Create a second Supabase client using the Service Role Key.
    // Unlike callerClient, this client has administrative privileges.
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
console.log("adminClient", adminClient);
    // 11. Normalize the email address.
    // trim() removes extra spaces from the beginning and end.
    // toLowerCase() converts the email to lowercase.
    const normalizedEmail = email.trim().toLowerCase();
    console.log("normalizedEmail", normalizedEmail);

    // 12. Create a new authentication account in Supabase Auth.
    // createUser() is an administrative Auth operation.
    const { data: createdAuth, error: createAuthError } =
      await adminClient.auth.admin.createUser({
        email: normalizedEmail,
        password,

        // Automatically confirm the user's email.
        // The new user will not need to click an email confirmation link.
        email_confirm: true,

        // Store the user's full name in Supabase Auth metadata.
        user_metadata: {
          full_name: fullName.trim(),
        },
      });
console.log("createdAuth", createdAuth);
    // If Auth account creation fails, stop execution.
    if (createAuthError || !createdAuth.user) {
      throw createAuthError ??
        new Error("Could not create authentication account.");
    }

    // 13. Create the corresponding profile in the profiles table.
    // Supabase Auth and the profiles table are separate.
    // We use the UUID generated by Auth as the profile's ID.
    const { error: insertProfileError } = await adminClient
      .from("profiles")
      .insert({
        id: createdAuth.user.id,
        full_name: fullName.trim(),
        email: normalizedEmail,
        role,
      });

    // 14. Handle profile creation failure.
    // If the Auth account was created but the profile insert failed,
    // delete the Auth account to avoid leaving an incomplete account.
    console.log("insertProfileError", insertProfileError);
    if (insertProfileError) {
      await adminClient.auth.admin.deleteUser(createdAuth.user.id);
      throw insertProfileError;
    }

    // 15. Return a success response to the frontend.
    // HTTP 201 means a new resource was successfully created.
    return new Response(
      JSON.stringify({
        message: "User created successfully.",
        user: {
          id: createdAuth.user.id,
          full_name: fullName.trim(),
          email: normalizedEmail,
          role,
        },
      }),
      {
        status: 201,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );

  } catch (error: unknown) {

    // 16. Catch errors from the try block.
    // If error is an Error object, retrieve its message.
    // Otherwise, return a generic error message.
    const errorMessage = error instanceof Error
      ? error.message
      : "Something went wrong.";

    // Send the error response back to the frontend.
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
