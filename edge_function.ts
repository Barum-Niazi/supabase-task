// Deno runtime for Supabase Edge Functions
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
serve(async (req)=>{
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders
    });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({
      status: "error",
      reason: "method_not_allowed"
    }), {
      status: 405,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  const supabase = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_ANON_KEY"), {
    global: {
      headers: {
        Authorization: req.headers.get("Authorization") ?? ""
      }
    }
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    console.error("❌ Auth error:", userError);
    return new Response(JSON.stringify({
      status: "error",
      reason: "unauthorized"
    }), {
      status: 401,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  const userId = userData.user.id;
  let body;
  try {
    body = await req.json();
  } catch  {
    return new Response(JSON.stringify({
      status: "error",
      reason: "invalid_json"
    }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  const { product_name, amount } = body ?? {};
  if (!product_name || typeof amount !== "number") {
    return new Response(JSON.stringify({
      status: "error",
      reason: "invalid_payload"
    }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  if (amount <= 0) {
    return new Response(JSON.stringify({
      status: "error",
      reason: "invalid_amount"
    }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  const { data, error } = await supabase.from("orders").insert([
    {
      product_name,
      amount,
      user_id: userId
    }
  ]).select("id").single();
  if (error) {
    console.error("DB Insert Error:", error); 
    return new Response(JSON.stringify({
      status: "error",
      reason: error.message ?? "db_error",
      details: error.details ?? null,
      hint: error.hint ?? null,
      code: error.code ?? null
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    });
  }
  return new Response(JSON.stringify({
    status: "success",
    order_id: data.id
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders
    }
  });
});
