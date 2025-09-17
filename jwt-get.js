import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "your_url";
const SUPABASE_ANON_KEY = "your_anon.public.key";
const EDGE_FUNCTION_URL = "your_url";

const TEST_EMAIL = "your_auth_email";
const TEST_PASSWORD = "your_auth_pass";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

(async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  if (error) {
    console.error("Login failed:", error.message);
    return;
  }

  const jwt = data.session?.access_token;
  if (!jwt) {
    console.error("No access_token returned");
    return;
  }

  console.log(" Logged in. JWT acquired.");
  console.log(" JWT:", jwt);
})();
