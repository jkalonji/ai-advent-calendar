// Groq proxy for The AI Advent Calendar.
// The browser never sees the Groq key: it calls this Worker, which checks the request,
// forces the model, caps the cost of each call, rate-limits per IP, then forwards to Groq.
//
// Secrets / vars (see wrangler.toml):
//   GROQ_API_KEY     secret, set with `npx wrangler secret put GROQ_API_KEY`
//   ALLOWED_ORIGINS  comma-separated list of sites allowed to call the proxy
//   RL               rate-limit binding (requests per IP per minute)

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";
const MAX_MESSAGES = 30;
const MAX_CHARS = 30000;          // all message contents together
const MAX_COMPLETION = 2048;      // output tokens, reasoning included
const MAX_TOOLS = 6;
const ROLES = new Set(["system", "user", "assistant", "tool"]);

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// Keep only the fields we know, with sane bounds. Anything else is dropped.
function sanitize(body) {
  if (!body || !Array.isArray(body.messages) || !body.messages.length) throw new Error("messages must be a non-empty array");
  if (body.messages.length > MAX_MESSAGES) throw new Error(`at most ${MAX_MESSAGES} messages`);
  let chars = 0;
  const messages = body.messages.map((m) => {
    if (!m || !ROLES.has(m.role)) throw new Error("invalid message role");
    const content = m.content == null ? "" : String(m.content);
    chars += content.length;
    const out = { role: m.role, content };
    if (m.role === "assistant" && Array.isArray(m.tool_calls)) {
      out.tool_calls = m.tool_calls.slice(0, 8).map((c) => ({ id: String(c.id), type: "function", function: { name: String(c.function?.name || ""), arguments: String(c.function?.arguments || "{}") } }));
      chars += JSON.stringify(out.tool_calls).length;
      if (!content) out.content = null;
    }
    if (m.role === "tool") out.tool_call_id = String(m.tool_call_id || "");
    return out;
  });
  if (chars > MAX_CHARS) throw new Error("the conversation is too long for this demo");

  const req = { model: MODEL, messages, max_completion_tokens: clamp(+body.max_completion_tokens || 1024, 1, MAX_COMPLETION) };
  if (body.temperature != null) req.temperature = clamp(+body.temperature, 0, 2);
  if (body.top_p != null) req.top_p = clamp(+body.top_p, 0, 1);
  if (["low", "medium", "high"].includes(body.reasoning_effort)) req.reasoning_effort = body.reasoning_effort;
  if (typeof body.include_reasoning === "boolean") req.include_reasoning = body.include_reasoning;
  if (Array.isArray(body.tools) && body.tools.length) {
    if (body.tools.length > MAX_TOOLS) throw new Error(`at most ${MAX_TOOLS} tools`);
    req.tools = body.tools;
    if (JSON.stringify(req.tools).length > 8000) throw new Error("tool definitions too large");
  }
  if (body.response_format && ["json_object", "json_schema"].includes(body.response_format.type)) {
    req.response_format = body.response_format;
    if (JSON.stringify(req.response_format).length > 8000) throw new Error("schema too large");
  }
  return req;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return json({ error: "origin not allowed" }, 403, {});
    const headers = cors(origin);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const path = new URL(request.url).pathname;
    if (request.method !== "POST" || path !== "/chat") return json({ error: "not found" }, 404, headers);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (env.RL) {
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return json({ error: "Too many requests: please wait a minute and try again." }, 429, headers);
    }

    let req;
    try {
      const raw = await request.text();
      if (raw.length > 60000) throw new Error("request too large");
      req = sanitize(JSON.parse(raw));
    } catch (e) {
      return json({ error: e.message || "bad request" }, 400, headers);
    }

    const upstream = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const msg = data?.error?.message || `Groq error ${upstream.status}`;
      // Groq's own 429 means the shared key is out of quota for now.
      return json({ error: upstream.status === 429 ? "The demo is very busy right now: try again in a minute." : msg, failed_generation: data?.error?.failed_generation }, upstream.status === 429 ? 429 : 502, headers);
    }
    return json(data, 200, headers);
  },
};
