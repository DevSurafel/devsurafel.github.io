/**
 * Sends a Telegram message when someone visits the portfolio or clicks a tracked link.
 * The visitor's IP address is only used to look up an approximate location and to
 * limit repeated requests. It is never logged, stored or sent to Telegram.
 */
const ALLOWED_ORIGIN = "https://devsurafel.github.io";
const EVENTS = new Set(["visit", "Resume", "GitHub", "LinkedIn", "Send Message"]);
const MAX_BODY = 2000;
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT_PER_VISITOR = 12;
const LIMIT_TOTAL = 60;
const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|axios|monitor/i;

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const reply = (status: number) => new Response(null, { status, headers: corsHeaders });

// Best effort: kept in memory, so it resets when the function restarts.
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

/** Visitor-supplied text: strip control characters, shorten, escape for Telegram HTML. */
const clean = (value: unknown, max: number) =>
  typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    : "";

const describeDevice = (ua: string) => {
  const system = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) ? "iPad"
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet")
    : /Windows/.test(ua) ? "Windows computer"
    : /Mac OS X/.test(ua) ? "Mac"
    : /CrOS/.test(ua) ? "Chromebook"
    : /Linux/.test(ua) ? "Linux computer"
    : "Unknown device";
  const browser = /Edg(A|iOS)?\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /Chrome|CriOS/.test(ua) ? "Chrome"
    : /Safari/.test(ua) ? "Safari"
    : "unknown browser";
  return `${system}, ${browser}`;
};

const lookUpLocation = async (ip: string) => {
  if (!ip) return "Unknown";
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city`,
      { signal: AbortSignal.timeout(3000) },
    );
    const place = await res.json();
    if (!place.success) return "Unknown";
    return [...new Set([place.city, place.region, place.country])]
      .map((part) => clean(part, 60)).filter(Boolean).join(", ") || "Unknown";
  } catch {
    return "Unknown";
  }
};

export const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return reply(204);
  if (req.method !== "POST") return reply(405);
  if (req.headers.get("origin") !== ALLOWED_ORIGIN) return reply(403);

  const token = Deno.env.get("PORTFOLIO_TELEGRAM_BOT_TOKEN");
  const chatId = Deno.env.get("PORTFOLIO_TELEGRAM_CHAT_ID");
  if (!token || !chatId) {
    console.error("PORTFOLIO_TELEGRAM_BOT_TOKEN / PORTFOLIO_TELEGRAM_CHAT_ID are not configured");
    return reply(500);
  }

  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT_RE.test(ua)) return reply(204);

  let data: Record<string, unknown>;
  try {
    const body = await req.text();
    if (body.length > MAX_BODY) return reply(413);
    data = JSON.parse(body);
    if (!data || typeof data !== "object") return reply(400);
  } catch {
    return reply(400);
  }
  if (typeof data.event !== "string" || !EVENTS.has(data.event)) return reply(400);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (overLimit(`ip:${ip}`, LIMIT_PER_VISITOR) || overLimit("total", LIMIT_TOTAL)) return reply(429);

  const visitor = /^[a-z0-9]{4}$/.test(String(data.visitor)) ? `#${data.visitor}` : "";
  let text: string;
  if (data.event === "visit") {
    const location = await lookUpLocation(ip);
    const language = clean(data.language, 20);
    const screen = /^\d{2,5}x\d{2,5}$/.test(String(data.screen)) ? String(data.screen) : "";
    const campaign = clean(data.campaign, 60);
    text = [
      `👀 <b>New visitor</b> ${visitor}`,
      `📍 ${location}`,
      `💻 ${[describeDevice(ua), screen, language].filter(Boolean).join(" · ")}`,
      `🔗 From: ${clean(data.referrer, 100) || "direct link or unknown"}`,
      campaign && `🏷 Link tag: <b>${campaign}</b>`,
    ].filter(Boolean).join("\n");
  } else {
    text = `👆 Visitor ${visitor} clicked <b>${data.event}</b>`;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Telegram refused the message, HTTP", res.status);
      return reply(502);
    }
  } catch {
    // The error can contain the request URL, which holds the token, so it isn't logged.
    console.error("Could not reach Telegram");
    return reply(502);
  }
  return reply(204);
};

if (import.meta.main) Deno.serve(handler);
