import { createClient } from "npm:@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("EXTERNAL_SUPABASE_URL") ?? Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("EXTERNAL_SUPABASE_SERVICE_ROLE_KEY") ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const CONTACT_TO_EMAIL = Deno.env.get("CONTACT_TO_EMAIL") ?? "officialsuraphel@gmail.com";

const TELEGRAM_BOT_TOKEN = Deno.env.get("PORTFOLIO_TELEGRAM_BOT_TOKEN");
const TELEGRAM_CHAT_ID = Deno.env.get("PORTFOLIO_TELEGRAM_CHAT_ID");
const ALLOWED_ORIGIN = "https://devsurafel.github.io";

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LIMITS = { name: 100, email: 254, message: 5000 };

// Best effort: kept in memory, so it resets when the function restarts.
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();
const overLimit = (key: string, limit: number) => {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) return true;
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return false;
};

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
  if (req.method !== "POST" && req.method !== "GET") {
    return json({ error: "Method not allowed" }, 405);
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("EXTERNAL_SUPABASE_URL / EXTERNAL_SUPABASE_SERVICE_ROLE_KEY are not configured");
    return json({ error: "Contact service is not configured" }, 500);
  }

  // GET is a health check: one tiny query, which also stops the free project from being paused.
  if (req.method === "GET") {
    if (overLimit("health", 20)) return json({ error: "Too many requests" }, 429);
    const { error } = await createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
      .from("contact_messages").select("id").limit(1);
    if (error) console.error("Health check failed:", error.message);
    return json({ ok: !error }, error ? 500 : 200);
  }

  if (req.headers.get("origin") !== ALLOWED_ORIGIN) {
    return json({ error: "Not allowed" }, 403);
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (overLimit(`ip:${ip}`, 5) || overLimit("total", 30)) {
    return json({ error: "Too many messages, please try again later" }, 429);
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

    // Notifications are best effort: the message is already stored.
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      try {
        const short = message.length > 3000 ? `${message.slice(0, 3000)}…` : message;
        const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: `✉️ New message from your portfolio\n\nName: ${name}\nEmail: ${email}\n\n${short}`,
            link_preview_options: { is_disabled: true },
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) console.error("Telegram refused the message, HTTP", res.status);
      } catch {
        // The error can contain the request URL, which holds the token, so it isn't logged.
        console.error("Could not reach Telegram");
      }
    }

    if (RESEND_API_KEY) {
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

Deno.serve(handler);
