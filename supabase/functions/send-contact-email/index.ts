import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("EXTERNAL_SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY");
const CONTACT_TO_EMAIL = Deno.env.get("CONTACT_TO_EMAIL") ?? "officialsuraphel@gmail.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactEmailRequest {
  name: string;
  email: string;
  message: string;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

/** Escape user input before it is placed inside the notification e-mail HTML. */
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Returns a cleaned payload or an error message. */
const validate = (input: unknown): ContactEmailRequest | string => {
  if (!input || typeof input !== "object") return "Invalid request body";
  const { name, email, message } = input as Record<string, unknown>;
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
    return "Name, email, and message are required";
  }
  const clean = { name: name.trim(), email: email.trim(), message: message.trim() };
  if (!clean.name || !clean.email || !clean.message) return "Name, email, and message are required";
  if (clean.name.length > LIMITS.name) return `Name must be at most ${LIMITS.name} characters`;
  if (clean.email.length > LIMITS.email || !EMAIL_RE.test(clean.email)) return "Please provide a valid email address";
  if (clean.message.length > LIMITS.message) return `Message must be at most ${LIMITS.message} characters`;
  return clean;
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("EXTERNAL_SUPABASE_URL / EXTERNAL_SUPABASE_SERVICE_ROLE_KEY are not configured");
    return json({ error: "Contact service is not configured" }, 500);
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Request body must be JSON" }, 400);
  }

  const result = validate(payload);
  if (typeof result === "string") {
    return json({ error: result }, 400);
  }
  const { name, email, message } = result;

  try {
    console.log("Processing contact form submission");

    // Service-role client: the table only allows inserts, reads stay private.
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { error: dbError } = await supabase
      .from("contact_messages")
      .insert({ name, email, message });

    if (dbError) {
      console.error("Database error:", dbError);
      throw new Error("Failed to save message");
    }

    // E-mail notification is best effort: the message is already stored.
    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY not set, skipping e-mail notification");
    } else {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "Portfolio Contact <onboarding@resend.dev>",
          to: [CONTACT_TO_EMAIL],
          reply_to: email,
          subject: `New Contact Message from ${name.replace(/[\r\n]+/g, " ")}`,
          html: `
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Message:</strong></p>
            <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
            <hr>
            <p style="color: #666; font-size: 12px;">This message was sent from your portfolio contact form and saved to your database.</p>
          `,
        }),
      });

      if (!res.ok) {
        console.error("Resend API error:", await res.text());
      }
    }

    return json({ success: true }, 200);
  } catch (error: unknown) {
    console.error("Error in send-contact-email function:", error);
    return json({ error: "Could not send message, please try again later" }, 500);
  }
};

serve(handler);
