// Live model calls: every playground that takes a prompt goes through here.
// The browser talks to our Cloudflare Worker proxy (worker/), which holds the Groq key.
window.LLM = (() => {
  // Set this to your Worker URL after `npx wrangler deploy` (it ends with /chat).
  const DEFAULT_ENDPOINT = "https://ai-advent-proxy.capsuledekro.workers.dev/chat";
  const MODEL = "gpt-oss-120b";
  // For local testing you can override it: ?api=http://localhost:8787/chat (remembered in this browser).
  const fromUrl = new URLSearchParams(location.search).get("api");
  try { if (fromUrl) localStorage.setItem("aiadvent-api", fromUrl); } catch {}
  const endpoint = () => { try { return localStorage.getItem("aiadvent-api") || DEFAULT_ENDPOINT; } catch { return DEFAULT_ENDPOINT; } };

  // opts: { messages, temperature, top_p, reasoning_effort, max_completion_tokens, tools, response_format }
  // returns { content, reasoning, tool_calls, usage, finish_reason, message }
  async function chat(opts) {
    const url = endpoint();
    if (url.includes("YOUR-SUBDOMAIN")) throw new Error("The live model isn't connected yet (proxy URL not configured).");
    let res;
    try {
      res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reasoning_effort: "low", ...opts }) });
    } catch {
      throw new Error("Couldn't reach the model. Check your connection and try again.");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.failed_generation = data.failed_generation;
      throw err;
    }
    const choice = data.choices?.[0] || {}, message = choice.message || {};
    return { content: message.content || "", reasoning: message.reasoning || "", tool_calls: message.tool_calls || [], usage: data.usage || {}, finish_reason: choice.finish_reason, message };
  }

  // Run async jobs with a small concurrency cap (keeps us under the proxy's rate limit).
  async function pool(jobs, size = 3) {
    const out = new Array(jobs.length);
    let next = 0;
    const worker = async () => { while (next < jobs.length) { const i = next++; try { out[i] = { ok: true, value: await jobs[i]() }; } catch (e) { out[i] = { ok: false, error: e }; } } };
    await Promise.all(Array.from({ length: Math.min(size, jobs.length) }, worker));
    return out;
  }

  return { chat, pool, MODEL };
})();
