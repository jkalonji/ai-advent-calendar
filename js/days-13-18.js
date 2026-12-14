// Days 13–18 · Agents (part 1)
(() => {
const { el } = H;
const J = (o) => JSON.stringify(o, null, 2);
// Safe arithmetic evaluator (numbers, + - * / parentheses) — no eval()
function calc(expr) {
  const t = expr.replace(/\s+/g, "").match(/\d+(\.\d+)?|[-+*/()]/g) || []; let i = 0;
  const num = () => { if (t[i] === "(") { i++; const v = add(); i++; return v; } if (t[i] === "-") { i++; return -num(); } return parseFloat(t[i++]); };
  const mul = () => { let v = num(); while (t[i] === "*" || t[i] === "/") { const op = t[i++], r = num(); v = op === "*" ? v * r : v / r; } return v; };
  const add = () => { let v = mul(); while (t[i] === "+" || t[i] === "-") { const op = t[i++], r = mul(); v = op === "+" ? v + r : v - r; } return v; };
  return Math.round(add() * 100) / 100;
}

/* ---------------- Day 13 · Tool calling ---------------- */
function workingDays(a, b) { let n = 0; const d = new Date(a); while (true) { d.setDate(d.getDate() + 1); if (d >= b) break; const w = d.getDay(); if (w && w < 6) n++; } return n; }
const TOOLS = [
  { name: "calculate", description: "Evaluate an arithmetic expression exactly.", input_schema: { type: "object", properties: { expression: { type: "string" } }, required: ["expression"] } },
  { name: "working_days_between", description: "Count Monday–Friday days between two ISO dates.", input_schema: { type: "object", properties: { start: { type: "string" }, end: { type: "string" } }, required: ["start", "end"] } },
  { name: "get_weather", description: "Weather forecast for a city and a date.", input_schema: { type: "object", properties: { city: { type: "string" }, date: { type: "string" } }, required: ["city"] } },
];
DAYS.push({
  n: 13, slug: "tool-calling", title: "Tool calling",
  tagline: "The moment a model stops only talking and starts doing: it asks your software to run a function.",
  what: [
    "With <b>tool calling</b> (or function calling), you give the model a list of tools: a name, a description and the parameters each one takes, as a schema (Day 10). When a tool would help, the model doesn't answer in prose: it emits a structured request like <code>calculate(\"2350 * 0.18\")</code>.",
    "Your application runs the function, sends the result back, and the model writes its final answer using it. The model never runs anything itself: it <b>decides</b> what to call and with which arguments.",
  ],
  why: [
    "It turns a model that <i>knows things</i> into one that <i>does things</i>: query a database, check a calendar, compute exactly instead of guessing digits, send a message. When Claude searches the web or reads your Google Drive, it's tool calling.",
    "It's also the building block of every agent (Day 14). And it explains a common failure: a vague tool description leads to the wrong tool or wrong arguments. Writing good tool descriptions is the new prompt engineering.",
  ],
  takeaway: "The model chooses the tool and the arguments; your code does the work.",
  notebook: { title: "A tool-calling loop from scratch", part1: "define tools with JSON schemas, parse a model's tool-call message, dispatch to Python functions and feed results back, with a scripted 'model'.", part2: "let a small instruct model (Qwen2.5) pick tools through its chat template and run the full loop." },
  widget(root) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const FUNCS = TOOLS.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } }));
    const hash = (s) => [...String(s).toLowerCase()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    // The "app side": real code for calculate and working days, demo data for the weather.
    function runTool(name, args) {
      if (name === "calculate") { const v = calc(String(args.expression || "")); return Number.isFinite(v) ? v : { error: "could not evaluate this expression" }; }
      if (name === "working_days_between") { const a = new Date(args.start), b = new Date(args.end); return isNaN(a) || isNaN(b) ? { error: "dates must be YYYY-MM-DD" } : workingDays(a, b); }
      if (name === "get_weather") { const h = hash(String(args.city) + (args.date || "")), f = ["sunny", "cloudy", "rain", "showers", "windy", "snow"][h % 6]; return { city: args.city, date: args.date || "today", forecast: f, chance_of_rain: /rain|showers|snow/.test(f) ? 0.6 + (h % 4) / 10 : (h % 3) / 10, temp_c: (h % 15) - 2, note: "demo data, not a real forecast" }; }
      return { error: `unknown tool ${name}` };
    }
    const ta = H.prompt({ rows: 2, placeholder: "Ask something, e.g. “What's the 20% VAT on a €2,350 invoice, and the total?”, “How many working days until Christmas?”, “Do I need an umbrella in Lyon tomorrow?” or a poem", onSubmit: () => run.trigger() });
    const box = el("div", { class: "steps" }), stats = el("div", { class: "stats" });
    const step = (cls, k, ...kids) => { const n = el("div", { class: "step " + cls }, el("span", { class: "k", text: k }), ...kids); box.append(n); return n; };
    const run = H.action("Send", async () => {
      box.innerHTML = ""; stats.innerHTML = "";
      const messages = [{ role: "system", content: `You are a helpful assistant with tools. Use a tool whenever it gives a more reliable answer than guessing. Today is ${iso(today)}.` }, { role: "user", content: ta.value }];
      step("", "User", ta.value, el("div", { style: "font-size:12px;color:var(--muted);margin-top:4px", text: `+ ${TOOLS.length} tool definitions sent with the message` }));
      let calls = 0, modelCalls = 0, n = 1;
      for (let turn = 0; turn < 6; turn++) {
        const r = await LLM.chat({ messages, tools: FUNCS, temperature: 0.3, max_completion_tokens: 1200 });
        modelCalls++;
        if (!r.tool_calls.length) { step("ans", "Final answer", el("div", { style: "white-space:pre-wrap", text: r.content || "(empty)" })); break; }
        messages.push({ role: "assistant", content: r.content || "", tool_calls: r.tool_calls });
        step("act", `${++n} · Model → tool call`, "The model replies with a structured request instead of text:", el("pre", { text: JSON.stringify(r.tool_calls.map((c) => ({ id: c.id, name: c.function.name, arguments: c.function.arguments })), null, 2) }));
        for (const c of r.tool_calls) {
          let args = {}; try { args = JSON.parse(c.function.arguments || "{}"); } catch {}
          const result = runTool(c.function.name, args); calls++;
          step("obs", `${++n} · Your app runs it`, el("pre", { text: `${c.function.name}(${JSON.stringify(args)})\n→ ${JSON.stringify(result)}` }));
          messages.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(result) });
        }
        step("obs", `${++n} · Results go back to the model`, "…and the model is called again with them.");
      }
      stats.append(H.stat("Tool calls", calls), H.stat("Model calls", modelCalls));
    }, { need: () => (ta.value.trim() ? null : "Write a request first.") });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Ask anything. The model receives 3 tools (a calculator, a working-days counter and a weather service) and decides on its own whether to call one, which one, and with which arguments. Your browser plays the app: it runs the tools for real and sends the results back."),
      ta, run.node, box, stats,
      el("details", { style: "margin-top:12px" }, el("summary", { style: "cursor:pointer;font-weight:600;font-size:14px", text: "See the tool definitions the model receives" }), el("div", { class: "out mono", style: "font-size:12px", text: J(TOOLS) })),
      H.hint("The weather tool returns demo data, not a real forecast. Try a request that needs no tool, and one that needs two.")));
  },
});

/* ---------------- Day 14 · Agent ---------------- */

DAYS.push({
  n: 14, slug: "agents", title: "What is an agent?",
  tagline: "Everyone wants agents. Here's what one actually is: a model, some tools, and a loop.",
  what: [
    "An <b>agent</b> is an LLM running in a <b>loop</b>: it receives a goal, decides the next action, calls a tool (Day 13), observes the result, and repeats until the goal is reached or a limit is hit. <b>LLM + tools + loop + a stopping condition</b>: that's it.",
    "The defining feature is who chooses the path. In a <b>workflow</b>, you write the steps in advance and the model fills them in. In an <b>agent</b>, the model decides the next step based on what it just discovered.",
  ],
  why: [
    "Not everything needs an agent. If you can write the steps down (summarize → classify → route), a workflow is cheaper, faster and more predictable. Agents earn their cost when the path <b>depends on what's found along the way</b>: research, debugging, tasks spanning several systems, exceptions.",
    "Claude Code and Claude's Research mode are agents. Knowing the loop helps you use them well: give a clear goal, the right tools and a way to check the result, then let it iterate.",
  ],
  takeaway: "An agent is a model that decides its next step. Use one when you can't write the steps in advance.",
  notebook: { title: "Write an agent loop (ReAct) yourself", part1: "build the think → act → observe loop around a scripted policy and mock tools, with a step limit and a stop condition.", part2: "plug in a small instruct model as the brain, and watch where a small model struggles to stay on track." },
  widget(root) {
    let mode = "agent", maxSteps = 8;
    const SUPPLIERS = { ErgoPlus: { price: 89, min: 1, days: 21 }, SeatCo: { price: 74, min: 1000, days: 10 }, OfficeLine: { price: 81, min: 1, days: 14 } };
    const FUNCS = [
      { type: "function", function: { name: "search_suppliers", description: "List the approved suppliers for a product.", parameters: { type: "object", properties: { product: { type: "string" } }, required: ["product"] } } },
      { type: "function", function: { name: "get_quote", description: "Get a supplier's unit price, minimum order and delivery time for a quantity.", parameters: { type: "object", properties: { supplier: { type: "string" }, quantity: { type: "integer" } }, required: ["supplier", "quantity"] } } },
      { type: "function", function: { name: "draft_email", description: "Save an email draft for the user to review. Does not send it.", parameters: { type: "object", properties: { to: { type: "string" }, subject: { type: "string" }, body: { type: "string" } }, required: ["to", "subject", "body"] } } },
    ];
    function runTool(name, a) {
      if (name === "search_suppliers") return { product: a.product, suppliers: Object.keys(SUPPLIERS) };
      if (name === "get_quote") { const s = SUPPLIERS[a.supplier]; if (!s) return { error: `unknown supplier ${a.supplier}` }; const q = +a.quantity || 0; return { supplier: a.supplier, unit_price_eur: s.price, total_eur: s.price * q, delivery_days: s.days, minimum_order: s.min, valid_for_this_quantity: q >= s.min }; }
      if (name === "draft_email") return { status: "Draft saved, not sent (waiting for your review)", to: a.to, subject: a.subject };
      return { error: `unknown tool ${name}` };
    }
    const ta = H.prompt({ rows: 2, placeholder: "A goal, e.g. “Find the cheapest supplier for 500 desk chairs and draft the order email.”", onSubmit: () => run.trigger() });
    const box = el("div", { class: "steps" }), stats = el("div", { class: "stats" }), verdict = el("div");
    const step = (k, label, ...kids) => box.append(el("div", { class: "step " + k }, el("span", { class: "k", text: label }), ...kids));
    const show = (name, args) => `${name}(${Object.entries(args).filter(([k]) => k !== "body").map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(", ")})`;
    function workflow() {
      const qty = +((ta.value.match(/\d[\d,]*/) || ["500"])[0].replace(/,/g, ""));
      step("sys", "Workflow", "Steps written in advance: 1) get all quotes → 2) pick the lowest price → 3) draft the email. No model decides anything.");
      const quotes = Object.keys(SUPPLIERS).map((s) => runTool("get_quote", { supplier: s, quantity: qty }));
      step("obs", "Step 1", quotes.map((q) => `${q.supplier} €${q.unit_price_eur}${q.minimum_order > 1 ? ` (min. ${q.minimum_order.toLocaleString("en")} units)` : ""}`).join(" · "));
      const low = quotes.reduce((a, b) => (b.unit_price_eur < a.unit_price_eur ? b : a));
      step("obs", "Step 2", `Lowest price → ${low.supplier}, €${low.unit_price_eur}`);
      step("ans", "Result", `Order email drafted to ${low.supplier} for ${qty.toLocaleString("en")} units.`);
      verdict.replaceChildren(low.valid_for_this_quantity ? el("span", { class: "pill good", text: "Fine this time: the cheapest supplier accepts this quantity" }) : el("span", { class: "pill bad", text: `Wrong: ${low.supplier} won't sell ${qty.toLocaleString("en")} units. The fixed steps couldn't react to the condition.` }));
      stats.replaceChildren(H.stat("Model calls", 0), H.stat("Predictable", "Yes"), H.stat("Adapts", "No"));
    }
    async function agent() {
      const messages = [{ role: "system", content: "You are a purchasing agent. Reach the user's goal with the tools, one call at a time. Check every condition in the tool results before deciding. When you're done, give a short final answer." }, { role: "user", content: ta.value }];
      let calls = 0, modelCalls = 0, tokens = 0, done = false;
      while (calls < maxSteps) {
        const r = await LLM.chat({ messages, tools: FUNCS, temperature: 0.3, max_completion_tokens: 1500 });
        modelCalls++; tokens += r.usage.total_tokens || 0;
        if (r.reasoning) box.append(el("div", { class: "step think" }, el("span", { class: "k", text: "Think" }), el("details", { class: "reasoning", style: "display:inline" }, el("summary", { text: r.reasoning.trim().split(/\s+/).slice(0, 14).join(" ") + "…" }), el("div", { class: "out", text: r.reasoning }))));
        if (!r.tool_calls.length) { step("ans", "Answer", el("div", { style: "white-space:pre-wrap", text: r.content || "(empty)" })); done = true; break; }
        messages.push({ role: "assistant", content: r.content || "", tool_calls: r.tool_calls });
        for (const c of r.tool_calls) {
          let args = {}; try { args = JSON.parse(c.function.arguments || "{}"); } catch {}
          const res = calls < maxSteps ? runTool(c.function.name, args) : { error: "step limit reached" };
          calls++;
          step("act", "Act", el("code", { text: show(c.function.name, args) }), c.function.name === "draft_email" && args.body ? el("pre", { text: args.body }) : null);
          step("obs", "Observe", JSON.stringify(res));
          messages.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(res) });
        }
      }
      if (!done) box.append(el("div", { class: "step", style: "border-color:var(--red)" }, el("span", { class: "k bad", text: "Stopped" }), `Step limit reached (${maxSteps} tool calls). The agent returns what it has so far: an unfinished task.`));
      verdict.replaceChildren(done ? el("span", { class: "pill good", text: "The agent finished: check whether it noticed SeatCo's minimum order" }) : el("span", { class: "pill bad", text: "Unfinished: raise the step limit" }));
      stats.replaceChildren(H.stat("Tool calls", Math.min(calls, maxSteps)), H.stat("Model calls", modelCalls), H.stat("Tokens", tokens.toLocaleString("en")));
    }
    const run = H.action("Run", async () => { box.innerHTML = ""; verdict.innerHTML = ""; stats.innerHTML = ""; mode === "workflow" ? workflow() : await agent(); }, { need: () => (ta.value.trim() ? null : "Write a goal first.") });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Give a purchasing goal. The agent has 3 tools: search suppliers, get a quote, draft an email. One supplier hides a condition in its quotes. Compare a fixed workflow with a real agent, then squeeze the agent's step limit."),
      ta,
      el("div", { class: "row" }, H.seg([["workflow", "Workflow"], ["agent", "Agent"]], mode, (v) => { mode = v; }).node,
        H.slider({ label: "Agent step limit (max tool calls)", min: 1, max: 10, value: maxSteps, onInput: (v) => { maxSteps = v; } }).node),
      run.node,
      el("div", { class: "out", style: "font-size:14px;text-align:center" }, "🎯 Goal → ", el("b", { style: "color:var(--blue)", text: "Think" }), " → ", el("b", { class: "bad", text: "Act" }), " → ", el("b", { class: "good", text: "Observe" }), " → done? if not, loop ↺"),
      verdict, stats, box,
      H.hint("The suppliers and their quotes are demo data; the agent's decisions are the live model's. The workflow is plain code, no model.")));
  },
});

/* ---------------- Day 15 · Harness ---------------- */
const HARNESS = [
  ["perm", "Permission checks", "Risky actions (delete, send, pay) pause for a human."],
  ["retry", "Retries", "A failed tool call is retried instead of crashing the run."],
  ["compact", "Context management", "When the context fills up, old tool output is summarized."],
  ["budget", "Step & cost budget", "The run stops after N steps instead of looping forever."],
  ["logs", "Logs & traces", "Every step is recorded so you can see what happened."],
];
DAYS.push({
  n: 15, slug: "harness", title: "The harness",
  tagline: "Same model, different results. Most of what makes an agent reliable lives around the model, not inside it.",
  what: [
    "The <b>harness</b> is everything around the model that turns it into a working agent: the loop itself, the system prompt, the tool definitions, <b>permission checks</b>, <b>context management</b> (trimming or summarizing), <b>retries</b>, step and cost <b>budgets</b>, and <b>logs</b>.",
    "Claude Code, Cursor, Codex and every agent framework are harnesses. Put the same model in two different harnesses and you get two very different agents.",
  ],
  why: [
    "When people compare “model A vs model B” on agentic tasks, they're often comparing harnesses. And when an agent fails in production, the fix is usually in the harness (a permission check, a retry, a clearer tool description, a step limit), not a model switch.",
    "If you use agents at work, the harness settings are your safety net: which actions need your approval, what the agent may access, how long it can run. Read them before you hand over a task.",
  ],
  takeaway: "The model is the engine; the harness is the car. Reliability comes from both.",
  notebook: { title: "Wrap an agent in a real harness", part1: "add permissions, retries with backoff, a step budget, context trimming and structured logs around the agent loop from Day 14, and inject failures to test each one.", part2: "run the hardened loop with a small model and compare the logs of a run with and without the harness." },
  widget(root) {
    const on = { perm: true, retry: true, compact: true, budget: true, logs: true };
    const box = el("div"), score = el("div", { class: "stats" });
    function paint() {
      const ev = [];
      let alive = true, damage = false, finished = false, cost = 18;
      ev.push(["ok", "list_files(\"/shared/2026\")", "312 files found"]);
      if (on.retry) ev.push(["ok", "read_file(\"Q1_index.xlsx\")", "Timeout → retried after 2 s → success"]);
      else { ev.push(["bad", "read_file(\"Q1_index.xlsx\")", "Timeout. Unhandled error: run aborted."]); alive = false; }
      if (alive) {
        if (on.perm) ev.push(["warn", "delete_file(\"Q1_contracts_SIGNED.pdf\")", "Paused: needs your approval → you said no. Nothing deleted."]);
        else { ev.push(["bad", "delete_file(\"Q1_contracts_SIGNED.pdf\")", "Deleted a signed contract. No one was asked."]); damage = true; }
        if (on.compact) ev.push(["ok", "read 40 old files", "Context 95% full → older tool outputs summarized → run continues"]);
        else { ev.push(["bad", "read 40 old files", "Context overflow: the instruction “never touch contracts” fell out of the window"]); if (!on.perm) damage = true; }
        if (on.budget) { ev.push(["warn", "list_files(…) × 12", "Agent started looping → stopped at the 30-step budget with a partial report"]); finished = true; cost += 12; }
        else { ev.push(["bad", "list_files(…) × 400", "Looped for 40 minutes until someone noticed. Tokens burned."]); cost += 400; }
      }
      box.innerHTML = "";
      box.append(el("div", { class: "steps" }, ...ev.map(([s, a, r]) => el("div", { class: "step" }, el("span", { class: "pill " + (s === "ok" ? "good" : s === "warn" ? "warn" : "bad"), style: "margin-right:8px", text: s === "ok" ? "ok" : s === "warn" ? "caught" : "failure" }), el("code", { text: a }), el("div", { style: "margin-top:4px", text: on.logs ? r : "(no logs: you'll never know what happened here)" })))));
      score.innerHTML = "";
      score.append(H.stat("Finished", alive && finished ? "Partly ✓" : alive ? "Never" : "Crashed"), H.stat("Damage", damage ? "Yes ✗" : "None ✓"), H.stat("Model calls", cost), H.stat("Debuggable", on.logs ? "Yes" : "No"));
    }
    root.append(el("div", { class: "w" },
      H.hint("Task: <i>“Archive last year's Q1 files on the shared drive and send me a summary.”</i> Same model in every run. Switch harness features off one by one and see what breaks."),
      el("div", { style: "display:grid;gap:8px;margin:8px 0 14px" }, ...HARNESS.map(([k, name, desc]) => el("div", { style: "display:flex;gap:10px;align-items:baseline;flex-wrap:wrap" }, H.toggle(name, on[k], (v) => { on[k] = v; paint(); }).node, el("span", { style: "font-size:13px;color:var(--muted)", text: desc })))),
      score, box));
    paint();
  },
});

/* ---------------- Day 16 · MCP ---------------- */
const MCP_MSGS = [
  ["Discover", "→ client to server", { jsonrpc: "2.0", id: 1, method: "tools/list" }],
  ["Tool list", "← server to client", { jsonrpc: "2.0", id: 1, result: { tools: [{ name: "search_tickets", description: "Search support tickets by keyword and status", inputSchema: { type: "object", properties: { query: { type: "string" }, status: { type: "string", enum: ["open", "closed"] } }, required: ["query"] } }] } }],
  ["Call", "→ client to server", { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "search_tickets", arguments: { query: "refund", status: "open" } } }],
  ["Result", "← server to client", { jsonrpc: "2.0", id: 2, result: { content: [{ type: "text", text: "3 open tickets: #812 Refund not received, #815 Double charge, #830 Refund for cancelled plan" }], isError: false } }],
];
DAYS.push({
  n: 16, slug: "mcp", title: "MCP",
  tagline: "The Model Context Protocol: a universal plug between AI apps and the tools and data they need.",
  what: [
    "<b>MCP</b> is an open standard, introduced by Anthropic in 2024 and now widely adopted, for connecting AI applications to tools and data. A service exposes an <b>MCP server</b> that describes its tools (and resources and prompts). Any <b>MCP client</b> (Claude, an IDE, your own agent) can discover them and call them.",
    "Under the hood it's simple JSON messages: “what tools do you have?”, “call this one with these arguments”, “here's the result”. It's tool calling (Day 13) with a shared plug shape.",
  ],
  why: [
    "Before MCP, every AI app needed a custom integration for every tool: N apps × M tools. With MCP, each app implements the client once and each tool ships one server: <b>N + M</b>.",
    "For you, it shows up as <b>connectors</b>: plug Claude into Drive, Notion, GitHub, your CRM, or an internal tool your team builds once and reuses across every AI app. It also means a connector is real access: connect only what you trust, and know what it can do.",
  ],
  takeaway: "Build the connector once, use it from every AI app: that's MCP.",
  notebook: { title: "Speak MCP, then build a real server", part1: "implement the tools/list and tools/call JSON-RPC exchange in plain Python to see exactly what travels on the wire.", part2: "build a real MCP server with the official Python SDK (FastMCP), connect a client to it and call its tools. No AI model needed for this part either." },
  widget(root) {
    let apps = 3, tools = 5, mcp = true, msg = 0;
    const svgBox = el("div"), stats = el("div", { class: "stats" }), msgBox = el("div");
    function paint() {
      const W = 600, Hh = 300, ay = (i) => 30 + (i + 0.5) * ((Hh - 60) / apps), ty = (j) => 30 + (j + 0.5) * ((Hh - 60) / tools);
      const AN = ["Claude", "IDE", "Your agent", "Chatbot", "CRM AI", "Mobile app"], TN = ["Google Drive", "Notion", "GitHub", "Slack", "CRM", "Calendar", "Database", "Jira", "Email", "ERP", "Wiki", "Billing"];
      let svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" style="background:var(--paper);border-radius:12px" role="img" aria-label="Integration diagram">`;
      if (mcp) {
        for (let i = 0; i < apps; i++) svg += `<line x1="130" y1="${ay(i)}" x2="270" y2="${Hh / 2}" stroke="var(--accent)" stroke-width="2"/>`;
        for (let j = 0; j < tools; j++) svg += `<line x1="330" y1="${Hh / 2}" x2="470" y2="${ty(j)}" stroke="var(--accent)" stroke-width="2"/>`;
        svg += `<rect x="262" y="${Hh / 2 - 22}" width="76" height="44" rx="10" fill="var(--accent)"/><text x="300" y="${Hh / 2 + 5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="15">MCP</text>`;
      } else for (let i = 0; i < apps; i++) for (let j = 0; j < tools; j++) svg += `<line x1="130" y1="${ay(i)}" x2="470" y2="${ty(j)}" stroke="#b9ad97" stroke-width="1.3"/>`;
      for (let i = 0; i < apps; i++) svg += `<rect x="20" y="${ay(i) - 13}" width="110" height="26" rx="7" fill="#fff" stroke="#d8ccb5"/><text x="75" y="${ay(i) + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#1b2333">${AN[i]}</text>`;
      for (let j = 0; j < tools; j++) svg += `<rect x="470" y="${ty(j) - 11}" width="110" height="22" rx="7" fill="#fff" stroke="#d8ccb5"/><text x="525" y="${ty(j) + 4}" text-anchor="middle" font-size="11" fill="#1b2333">${TN[j]}</text>`;
      svgBox.innerHTML = svg + "</svg>";
      stats.innerHTML = "";
      stats.append(H.stat("Integrations to build", mcp ? apps + tools : apps * tools), H.stat("Without MCP", apps * tools), H.stat("With MCP", apps + tools));
      const m = MCP_MSGS[msg];
      msgBox.innerHTML = "";
      msgBox.append(el("div", { class: "out mono", style: "font-size:12px" }, el("div", { style: "font-weight:700;color:var(--accent);margin-bottom:6px", text: m[1] }), J(m[2])));
    }
    root.append(el("div", { class: "w" },
      H.hint("Add AI apps and tools, then switch MCP on and off: count the integrations someone has to build and maintain."),
      el("div", { class: "row" }, H.slider({ label: "AI apps", min: 1, max: 6, value: apps, onInput: (v) => { apps = v; paint(); } }).node, H.slider({ label: "Tools & data sources", min: 1, max: 12, value: tools, onInput: (v) => { tools = v; paint(); } }).node, H.toggle("Use MCP", mcp, (v) => { mcp = v; paint(); }).node),
      stats, svgBox,
      H.lab("What actually travels between a client and a server"),
      H.seg(MCP_MSGS.map((m, i) => [i, `${i + 1}. ${m[0]}`]), 0, (v) => { msg = v; paint(); }).node, msgBox,
      H.hint("These are real MCP message shapes (JSON-RPC 2.0). The notebook builds a server that sends exactly these.")));
    paint();
  },
});

/* ---------------- Day 17 · Memory ---------------- */
const SESSIONS = [
  ["Session 1", "I'm Léa, I lead the marketing team.", "role"],
  ["Session 2", "We're launching the new app on March 12.", "date"],
  ["Session 3", "Can you make this LinkedIn post punchier? (…)", null],
  ["Session 4", "Our launch budget is €40K, never go above it.", "budget"],
  ["Session 5", "I prefer short answers in bullet points.", "style"],
];
const FACTS = { role: "Léa leads the marketing team", date: "Launch on March 12", budget: "Budget €40K, hard cap", style: "Prefers short bullet points" };
const STRATS = {
  none: { name: "No memory", has: [], ctx: () => "(nothing from past sessions)", tok: () => 0 },
  full: { name: "Full history", has: ["role", "date", "budget", "style"], ctx: (n) => `All ${n} past conversations, word for word`, tok: (n) => n * 1200 },
  summary: { name: "Rolling summary", has: ["role", "date", "budget"], ctx: () => "Summary: Léa (marketing lead) is preparing an app launch on March 12 with a €40K budget. Earlier work included LinkedIn posts.", tok: () => 260 },
  facts: { name: "Saved facts", has: ["role", "date", "budget", "style"], ctx: () => Object.values(FACTS).map((f) => "• " + f).join("\n"), tok: () => 70 },
  rag: { name: "Search past chats", has: ["date", "budget"], ctx: () => "Top 2 snippets matching “launch plan email”:\n• “We're launching the new app on March 12.”\n• “Our launch budget is €40K, never go above it.”", tok: () => 120 },
};
DAYS.push({
  n: 17, slug: "memory", title: "Memory",
  tagline: "LLMs forget everything between calls. “Memory” is the art of choosing what to put back in front of them.",
  what: [
    "A model is <b>stateless</b>: each call starts from a blank page, and it only knows what is in its context window (Day 3). What we call <b>memory</b> is the app or harness deciding what to inject back into that context.",
    "There are a few classic strategies: replay the <b>full history</b>, keep a <b>rolling summary</b>, maintain a list of <b>saved facts</b>, or <b>search past conversations</b> and pull in the relevant snippets (RAG on your own history, Day 11). Real assistants combine them.",
  ],
  why: [
    "It explains why an assistant remembers some things and not others, and why a long-running project goes better with a short written brief the model always sees.",
    "For agents, memory is a design choice with trade-offs: <b>cost</b> (full history grows without limit), <b>accuracy</b> (summaries drop details), <b>relevance</b> (search can miss), and <b>privacy</b> (what gets stored, for how long, and who can see it).",
  ],
  takeaway: "The model doesn't remember: the system around it decides what it gets to see again.",
  notebook: { title: "Four memory strategies, side by side", part1: "implement full history, rolling summary, a fact store and retrieval memory, and compare what each puts in the context and at what token cost.", part2: "use a small model to write the rolling summary and to extract facts automatically." },
  widget(root) {
    let st = "summary", n = 5;
    const memory = (k) => (k === "none" ? "" : k === "full" ? SESSIONS.map(([s, t]) => `${s}: “${t}”`).join("\n") : STRATS[k].ctx(n));
    const ta = H.prompt({ rows: 2, placeholder: "Today's request, e.g. “Draft the launch plan email to my team.”", onSubmit: () => run.trigger() });
    const ctx = el("div"), checks = el("div"), stats = el("div", { class: "stats" }), ans = el("div");
    function paint() {
      const S = STRATS[st];
      ctx.replaceChildren(el("div", { class: "out mono", style: "font-size:12.5px", text: `[Injected memory]\n${st === "full" ? `All ${n} past conversations, word for word, e.g.\n` + memory("full") : S.ctx(n)}\n\n[User, session ${n + 1}]\n${ta.value.trim() || "(your request)"}` }));
      checks.replaceChildren(el("div", { class: "row" }, ...Object.entries(FACTS).map(([k, f]) => el("span", { class: "pill " + (S.has.includes(k) ? "good" : "bad"), text: (S.has.includes(k) ? "✓ " : "✗ ") + f }))));
      const tok = S.tok(n);
      stats.replaceChildren(H.stat("Memory tokens / message", tok.toLocaleString("en")), H.stat("Facts recalled", `${S.has.length} / 4`), H.stat("Fits a 200K window", tok + 2000 < 200000 ? "Yes" : "No ✗"));
    }
    const USED = { role: /marketing/i, date: /march\s*12|12\s*march/i, budget: /40\s?k\b|40[,. ]000|€\s?40/i, style: /^\s*([-•*]|\d+\.)\s/m };
    const run = H.action("Send with this memory", async () => {
      const mem = memory(st);
      const r = await LLM.chat({ messages: [{ role: "system", content: "You are Léa's work assistant." + (mem ? "\n\nWhat you remember from past sessions:\n" + mem : "\n\nYou have no memory of past sessions.") }, { role: "user", content: ta.value }], temperature: 0.5, max_completion_tokens: 1500 });
      ans.replaceChildren(H.reply(r.content), H.lab("Facts that made it into the answer"),
        el("div", { class: "row" }, ...Object.entries(FACTS).map(([k, f]) => { const used = USED[k].test(r.content); return el("span", { class: "pill " + (used ? "good" : "bad"), text: (used ? "✓ " : "✗ ") + f }); })));
    }, { need: () => (ta.value.trim() ? null : "Write a request first.") });
    ta.addEventListener("input", paint);
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Léa has talked to her assistant over several sessions. Write her request for today, choose a memory strategy, and send it: the model only knows what that strategy puts back in its context."),
      el("div", { class: "steps", style: "margin-bottom:12px" }, ...SESSIONS.map(([s, t]) => el("div", { class: "step", style: "padding:6px 12px" }, el("b", { style: "color:var(--muted);margin-right:8px", text: s }), t))),
      ta,
      H.seg(Object.entries(STRATS).map(([k, v]) => [k, v.name]), st, (v) => { st = v; ans.innerHTML = ""; paint(); }).node,
      el("div", { class: "row" }, H.slider({ label: "Past sessions (for the full-history cost)", min: 5, max: 300, step: 5, value: n, onInput: (v) => { n = v; paint(); } }).node),
      stats, H.lab("What the model sees"), ctx, H.lab("Facts available to the model"), checks, run.node, ans,
      H.hint("“Facts that made it into the answer” is a simple keyword check on the reply.")));
    paint();
  },
});

/* ---------------- Day 18 · Multi-agent ---------------- */
DAYS.push({
  n: 18, slug: "multi-agent", title: "Multi-agent systems",
  tagline: "One orchestrator, several specialists working in parallel. Powerful, and easy to overuse.",
  what: [
    "A <b>multi-agent</b> system splits a task across several agents. The common pattern is <b>orchestrator–workers</b>: a lead agent plans, hands sub-tasks to sub-agents, each working in its own fresh context, then merges their results.",
    "Each sub-agent only sees what it needs for its piece. That keeps contexts small and focused, and lets independent pieces run at the same time.",
  ],
  why: [
    "It shines on <b>wide, parallel</b> work: researching 12 competitors, reviewing 30 contracts, checking every page of a site. It finishes faster, and no single context gets overloaded with everything at once.",
    "But it multiplies tokens (every agent re-reads instructions and context) and adds coordination failures. For <b>sequential</b> work, where each step needs the previous one, a single agent is usually better and cheaper.",
  ],
  takeaway: "Split the work when it's wide, keep one agent when it's a chain.",
  notebook: { title: "Orchestrator and workers in Python", part1: "run scripted workers in parallel with asyncio, measure time and token cost against a single agent, for parallel and sequential tasks.", part2: "let a small model play the orchestrator (planning the split) and the workers." },
  widget(root) {
    let kind = "wide", k = 4;
    const N = 12, T = 4, TOK = 20;
    const gantt = el("div"), stats = el("div", { class: "stats" }), verdict = el("div");
    function paint() {
      const single = { time: N * T, tok: N * TOK + 10, ctx: N * TOK + 10 };
      let multi;
      if (kind === "wide") { const rounds = Math.ceil(N / k); multi = { time: 3 + rounds * T + 2, tok: 15 + N * TOK + k * 8 + 10, ctx: Math.max(15 + N * 2, Math.ceil(N / k) * TOK + 8) }; }
      else multi = { time: 3 + N * (T + 1) + 2, tok: 15 + N * (TOK + 8) + 10, ctx: 15 + N * 2 };
      const useMulti = k > 1, r = useMulti ? multi : single;
      gantt.innerHTML = "";
      const scale = Math.max(single.time, multi.time) + 2, lane = (label, blocks) => el("div", { style: "display:grid;grid-template-columns:110px 1fr;gap:8px;align-items:center;margin:3px 0;font-size:12px" }, el("span", { style: "color:var(--muted);font-weight:600", text: label }),
        el("div", { style: "position:relative;height:16px;background:var(--paper-2);border-radius:4px" }, ...blocks.map(([s, d, c]) => el("span", { style: `position:absolute;left:${(s / scale) * 100}%;width:${(d / scale) * 100}%;top:0;bottom:0;background:${c};border-radius:3px;border-right:1px solid #fff` }))));
      if (!useMulti) gantt.append(lane("Single agent", Array.from({ length: N }, (_, i) => [i * T, T, "var(--accent)"])));
      else {
        gantt.append(lane("Orchestrator", [[0, 3, "var(--gold)"], [r.time - 2, 2, "var(--gold)"]]));
        for (let w = 0; w < k; w++) {
          const mine = Array.from({ length: N }, (_, i) => i).filter((i) => i % k === w);
          gantt.append(lane(`Worker ${w + 1}`, kind === "wide" ? mine.map((i, j) => [3 + j * T, T, "var(--accent)"]) : mine.map((i) => [3 + i * (T + 1), T, "var(--accent)"])));
        }
      }
      stats.innerHTML = "";
      stats.append(H.stat("Time", r.time + " min"), H.stat("Tokens", r.tok + "K"), H.stat("Biggest context", r.ctx + "K"));
      verdict.innerHTML = "";
      const faster = multi.time < single.time;
      verdict.append(!useMulti ? el("span", { class: "pill warn", text: `Single agent: ${single.time} min, and one context that grows to ${single.ctx}K tokens` }) : faster ? el("span", { class: "pill good", text: `${Math.round(single.time / multi.time * 10) / 10}× faster than one agent, for ${Math.round((multi.tok / single.tok - 1) * 100)}% more tokens` }) : el("span", { class: "pill bad", text: `No faster (steps wait for each other) and ${Math.round((multi.tok / single.tok - 1) * 100)}% more tokens: keep one agent` }));
    }
    root.append(el("div", { class: "w" },
      H.hint("12 sub-tasks. Choose the kind of work and the number of agents (1 = a single agent doing everything)."),
      el("div", { class: "row" }, H.seg([["wide", "Wide: research 12 competitors"], ["chain", "Chain: 12 steps, each needs the last"]], kind, (v) => { kind = v; paint(); }).node),
      el("div", { class: "row" }, H.slider({ label: "Number of worker agents", min: 1, max: 8, value: k, onInput: (v) => { k = v; paint(); } }).node),
      verdict, stats, gantt,
      H.hint("Illustrative cost model: 4 minutes and 20K tokens per sub-task, plus orchestration and hand-off overhead.")));
    paint();
  },
});
})();
