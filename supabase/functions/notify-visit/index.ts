/**
 * Sends a Telegram message when someone visits the portfolio or clicks a tracked link,
 * and a summary every Monday. POST reports an event; GET sends the summary if it is due.
 * The visitor's IP address is only used to look up an approximate location and to
 * limit repeated requests. It is never logged, stored or sent to Telegram.
 */
const ALLOWED_ORIGIN = "https://devsurafel.github.io";
const EVENTS = new Set(["visit", "Resume", "GitHub", "LinkedIn", "Send Message", "Live Demo"]);
const MAX_BODY = 2000;
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT_PER_VISITOR = 12;
const LIMIT_TOTAL = 60;
const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|axios|monitor/i;

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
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

/** Visitor-supplied text: strip control characters and shorten. */
const clean = (value: unknown, max: number) =>
  typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max)
    : "";
/** Escape for Telegram HTML. */
const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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
  const unknown = { country: "", region: "", city: "" };
  if (!ip) return unknown;
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city`,
      { signal: AbortSignal.timeout(3000) },
    );
    const place = await res.json();
    if (!place.success) return unknown;
    return { country: clean(place.country, 60), region: clean(place.region, 60), city: clean(place.city, 60) };
  } catch {
    return unknown;
  }
};

/** Calls the project's database API with the service role key. */
const db = async (path: string, init: RequestInit = {}) => {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Database returned HTTP ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

const sendTelegram = async (text: string): Promise<boolean> => {
  try {
    const res = await fetch(`https://api.telegram.org/bot${Deno.env.get("PORTFOLIO_TELEGRAM_BOT_TOKEN")}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: Deno.env.get("PORTFOLIO_TELEGRAM_CHAT_ID"),
        text,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Telegram refused the message, HTTP", res.status);
    return res.ok;
  } catch {
    // The error can contain the request URL, which holds the token, so it isn't logged.
    console.error("Could not reach Telegram");
    return false;
  }
};

const DAY = 24 * 60 * 60 * 1000;
const ADDIS_OFFSET = 3 * 60 * 60 * 1000; // UTC+3, no daylight saving
type VisitEvent = { event: string; country: string | null; device: string | null; referrer: string | null; campaign: string | null };

const loadEvents = async (from: Date, to: Date) => {
  const events: VisitEvent[] = [];
  for (let offset = 0; offset < 20000; offset += 1000) {
    const page = await db(
      `visit_events?select=event,country,device,referrer,campaign&created_at=gte.${from.toISOString()}` +
        `&created_at=lt.${to.toISOString()}&order=id&limit=1000&offset=${offset}`,
    );
    events.push(...page);
    if (page.length < 1000) break;
  }
  return events;
};

const top = (values: string[], count: number) => {
  const totals = new Map<string, number>();
  for (const v of values) totals.set(v, (totals.get(v) ?? 0) + 1);
  return [...totals].sort((a, b) => b[1] - a[1]).slice(0, count).map(([name, n]) => `${esc(name)} ${n}`).join(" · ");
};

/** Sends last week's summary once, from Monday 08:00 in Addis Ababa. */
const sendSummaryIfDue = async (now: number): Promise<"sent" | "not due"> => {
  const local = new Date(now + ADDIS_OFFSET - 8 * 60 * 60 * 1000);
  const daysSinceMonday = (local.getUTCDay() + 6) % 7;
  const thisMonday = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - daysSinceMonday);
  const weekStart = new Date(thisMonday - 7 * DAY).toISOString().slice(0, 10);

  // Claiming the week first means two calls at the same moment can't both send it.
  const claimed = await db("weekly_summaries?on_conflict=week_start", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify({ week_start: weekStart }),
  });
  if (!claimed?.length) return "not due";

  try {
    const end = new Date(thisMonday - ADDIS_OFFSET);
    const start = new Date(end.getTime() - 7 * DAY);
    const [events, previous, messages] = await Promise.all([
      loadEvents(start, end),
      loadEvents(new Date(start.getTime() - 7 * DAY), start),
      db(`contact_messages?select=id&created_at=gte.${start.toISOString()}&created_at=lt.${end.toISOString()}&limit=1000`),
    ]);
    const visits = events.filter((e) => e.event === "visit");
    const before = previous.filter((e) => e.event === "visit").length;
    const clicks = (name: string) => events.filter((e) => e.event === name).length;
    const label = (ms: number) =>
      new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    const text = [
      `📊 <b>Your week: ${label(thisMonday - 7 * DAY)} to ${label(thisMonday - DAY)}</b>`,
      "",
      `👀 Visits: <b>${visits.length}</b> (week before: ${before})`,
      visits.length ? `🌍 Countries: ${top(visits.map((v) => v.country || "Unknown"), 5)}` : "",
      visits.length
        ? `🔗 Sources: ${top(visits.map((v) => v.campaign || v.referrer || "Direct or unknown"), 5)}`
        : "",
      visits.length ? `💻 Devices: ${top(visits.map((v) => (v.device || "Unknown").split(",")[0]), 3)}` : "",
      "",
      `📄 Resume clicks: ${clicks("Resume")}`,
      `🐙 GitHub clicks: ${clicks("GitHub")}`,
      `💼 LinkedIn clicks: ${clicks("LinkedIn")}`,
      `🚀 Live demo clicks: ${clicks("Live Demo")}`,
      `✉️ Contact messages: ${messages.length}`,
    ].filter((line, i, all) => line || (i > 0 && all[i - 1])).join("\n");
    if (!(await sendTelegram(text))) throw new Error("Summary was not delivered");
  } catch (error) {
    // Release the week so the next call tries again.
    await db(`weekly_summaries?week_start=eq.${weekStart}`, { method: "DELETE" });
    throw error;
  }
  await db(`visit_events?created_at=lt.${new Date(now - 365 * DAY).toISOString()}`, { method: "DELETE" })
    .catch(() => console.error("Could not remove old visit records"));
  return "sent";
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return reply(204);
  if (req.method !== "POST" && req.method !== "GET") return reply(405);
  if (!Deno.env.get("PORTFOLIO_TELEGRAM_BOT_TOKEN") || !Deno.env.get("PORTFOLIO_TELEGRAM_CHAT_ID")) {
    console.error("PORTFOLIO_TELEGRAM_BOT_TOKEN / PORTFOLIO_TELEGRAM_CHAT_ID are not configured");
    return reply(500);
  }

  // Safe to leave open: whoever calls it, each week's summary goes only to the owner, once.
  if (req.method === "GET") {
    if (overLimit("summary", 20)) return reply(429);
    try {
      return Response.json({ summary: await sendSummaryIfDue(Date.now()) }, { headers: corsHeaders });
    } catch (error) {
      console.error("Weekly summary failed:", error instanceof Error ? error.message : "unknown error");
      return reply(500);
    }
  }

  if (req.headers.get("origin") !== ALLOWED_ORIGIN) return reply(403);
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

  const visitor = /^[a-z0-9]{4}$/.test(String(data.visitor)) ? String(data.visitor) : "";
  const tag = visitor && `#${visitor}`;
  const device = describeDevice(ua);
  const record: Record<string, string | null> = { event: data.event, visitor: visitor || null, device };
  let text: string;
  if (data.event === "visit") {
    const { country, region, city } = await lookUpLocation(ip);
    const place = [...new Set([city, region, country])].filter(Boolean).join(", ") || "Unknown";
    const language = clean(data.language, 20);
    const screen = /^\d{2,5}x\d{2,5}$/.test(String(data.screen)) ? String(data.screen) : "";
    const campaign = clean(data.campaign, 60);
    const referrer = clean(data.referrer, 100);
    Object.assign(record, { country: country || null, city: city || null, referrer: referrer || null, campaign: campaign || null });
    text = [
      `👀 <b>New visitor</b> ${tag}`,
      `📍 ${esc(place)}`,
      `💻 ${esc([device, screen, language].filter(Boolean).join(" · "))}`,
      `🔗 From: ${esc(referrer) || "direct link or unknown"}`,
      campaign && `🏷 Link tag: <b>${esc(campaign)}</b>`,
    ].filter(Boolean).join("\n");
  } else if (/^[a-z0-9-]{1,30}$/.test(String(data.from))) {
    // Opened through the /go/ link page, for example from a button on GitHub.
    const from = String(data.from);
    const { country, region, city } = await lookUpLocation(ip);
    const place = [...new Set([city, region, country])].filter(Boolean).join(", ") || "Unknown";
    Object.assign(record, { country: country || null, city: city || null, campaign: from });
    text = `👆 Someone opened your <b>${data.event}</b> from <b>${from}</b>\n📍 ${esc(place)}\n💻 ${esc(device)}`;
  } else {
    text = `👆 Visitor ${tag} clicked <b>${data.event}</b>`;
  }

  // A database problem must not stop the alert.
  const [sent] = await Promise.all([
    sendTelegram(text),
    db("visit_events", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(record) })
      .catch((error) => console.error("Could not save the visit:", error.message)),
  ]);
  return reply(sent ? 204 : 502);
};

Deno.serve(handler);
