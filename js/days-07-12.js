// Days 7–12 · Reliable answers
(() => {
const { el } = H;

/* ---------------- Day 7 · Embeddings ---------------- */
// 6 hand-made meaning dimensions: money, animals, food, tech, feelings, travel
const ITEMS = [
  ["Invoice overdue", [.9, 0, 0, .1, .1, 0]], ["Late payment reminder", [.85, 0, 0, .05, .2, 0]], ["Quarterly revenue", [.9, 0, 0, .2, 0, 0]], ["Budget approval", [.8, 0, 0, .1, 0, .1]],
  ["A cat sleeping on the sofa", [0, .9, 0, 0, .2, 0]], ["Puppy training tips", [0, .85, 0, 0, .3, 0]], ["Wildlife safari", [0, .7, 0, 0, .1, .7]],
  ["Pasta carbonara recipe", [0, 0, .95, 0, .1, 0]], ["Best croissant in Paris", [.05, 0, .8, 0, .1, .5]], ["Cheap lunch ideas", [.4, 0, .8, 0, 0, 0]],
  ["Reset my password", [0, 0, 0, .9, .1, 0]], ["Laptop won't start", [0, 0, 0, .9, .3, 0]], ["Install Python on Windows", [0, 0, 0, .95, 0, 0]],
  ["I'm so frustrated with this", [0, 0, 0, .1, .95, 0]], ["Thank you, this was great", [0, 0, 0, 0, .9, 0]],
  ["Cheap flights to Lisbon", [.4, 0, 0, 0, 0, .9]], ["Hotel near the beach", [.2, 0, 0, 0, .1, .9]],
];
const cos = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((x, i) => { d += x * b[i]; na += x * x; nb += b[i] * b[i]; }); return d / Math.sqrt(na * nb); };
const DIRS = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i * Math.PI) / 3 + 0.3), Math.sin((i * Math.PI) / 3 + 0.3)]);
const proj = (v) => { const n = Math.hypot(...v) || 1; return [v.reduce((a, x, i) => a + (x / n) * DIRS[i][0], 0), v.reduce((a, x, i) => a + (x / n) * DIRS[i][1], 0)]; };
const wordOverlap = (a, b) => { const A = new Set(H.words(a)), B = new Set(H.words(b)); return [...A].filter((w) => B.has(w)).length; };
DAYS.push({
  n: 7, slug: "embeddings", title: "Embeddings",
  tagline: "How machines compare meaning instead of words: every text becomes a point in space.",
  what: [
    "An <b>embedding</b> is a list of numbers (a vector, often 384 to 3,000 numbers long) that represents the meaning of a piece of text. An embedding model is trained so that texts with similar meaning get vectors pointing in similar directions.",
    "Closeness is measured with <b>cosine similarity</b>: 1 means same direction (same meaning), 0 means unrelated. “Invoice overdue” and “My payment is late” end up close even though they share no word.",
  ],
  why: [
    "Embeddings power <b>semantic search</b> and everything built on it: “chat with your documents” (Day 11), finding similar support tickets, deduplicating a CRM, clustering 2,000 customer comments into themes, recommendations.",
    "When a tool says it searched your files and found “relevant passages”, embeddings are usually doing the matching. Understanding them tells you why search finds paraphrases, and also why it sometimes misses an exact reference number that a keyword search would catch.",
  ],
  takeaway: "Embeddings turn meaning into geometry: similar ideas, nearby points.",
  notebook: { title: "From hand-made vectors to a real embedding model", part1: "compute cosine similarity by hand, then see why bag-of-words fails on paraphrases.", part2: "embed sentences with all-MiniLM-L6-v2, build a mini semantic search and plot your sentences in 2D." },
  widget(root) {
    const DIMS = ["money", "animals", "food", "tech", "feelings", "travel"];
    const VEC_SCHEMA = { type: "object", properties: Object.fromEntries(DIMS.map((d) => [d, { type: "number" }])), required: DIMS, additionalProperties: false };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    let query = null; // { text, v }
    const ta = H.prompt({ rows: 2, placeholder: "Any sentence, e.g. “My payment is late” or “Weekend getaway by the sea”", onSubmit: () => run.trigger() });
    const svgBox = el("div"), table = el("div"), vecBox = el("div");
    function paint() {
      const W = 640, Hh = 380, sx = (x) => W / 2 + x * 230, sy = (y) => Hh / 2 - y * 150;
      const scored = query ? ITEMS.map(([t, v]) => ({ t, v, s: cos(query.v, v), p: proj(v) })).sort((a, b) => b.s - a.s) : [];
      const top = new Set(scored.slice(0, 3).map((x) => x.t));
      let svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="2D map of sentence embeddings" style="background:var(--paper);border-radius:12px">`;
      const qp = query && proj(query.v);
      if (query) scored.slice(0, 3).forEach((it) => { svg += `<line x1="${sx(qp[0])}" y1="${sy(qp[1])}" x2="${sx(it.p[0])}" y2="${sy(it.p[1])}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/>`; });
      ITEMS.forEach(([t, v]) => { const p = proj(v), on = top.has(t); svg += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="${on ? 7 : 5}" fill="${on ? "var(--accent)" : "#9aa3b5"}"/><text x="${sx(p[0]) + 9}" y="${sy(p[1]) + 4}" font-size="12" fill="${on ? "#1b2333" : "#6b7486"}" font-weight="${on ? 700 : 400}">${esc(t)}</text>`; });
      if (query) { const label = query.text.length > 42 ? query.text.slice(0, 40) + "…" : query.text; svg += `<circle cx="${sx(qp[0])}" cy="${sy(qp[1])}" r="9" fill="var(--gold)" stroke="#fff" stroke-width="2"/><text x="${sx(qp[0]) + 12}" y="${sy(qp[1]) - 10}" font-size="13" font-weight="800" fill="#7a5a10">“${esc(label)}”</text>`; }
      svgBox.innerHTML = svg + "</svg>";
      table.innerHTML = ""; vecBox.innerHTML = "";
      if (!query) return;
      H.bars(vecBox, DIMS.map((d, i) => ({ label: d, p: query.v[i] })), { scale: 1, fmt: (x) => x.toFixed(2) });
      const t = el("table", { class: "t" }, el("tr", {}, el("th", { text: "Nearest texts" }), el("th", { text: "Cosine similarity" }), el("th", { text: "Words in common" })));
      scored.slice(0, 5).forEach((it) => t.append(el("tr", {}, el("td", { text: it.t }), el("td", { text: it.s.toFixed(2) }), el("td", { text: wordOverlap(query.text, it.t) }))));
      table.append(t);
    }
    const run = H.action("Place it on the map", async () => {
      const r = await LLM.chat({
        messages: [{ role: "system", content: "You turn a text into a vector of 6 readable meaning dimensions: money, animals, food, tech, feelings, travel. For each one, give a score from 0 (unrelated) to 1 (central to what the text means). Judge the meaning, not the words used." }, { role: "user", content: ta.value }],
        temperature: 0, max_completion_tokens: 800,
        response_format: { type: "json_schema", json_schema: { name: "meaning_vector", strict: true, schema: VEC_SCHEMA } },
      });
      const o = H.parseJSON(r.content), v = DIMS.map((d) => Math.max(0, Math.min(1, +o[d] || 0)));
      if (!v.some((x) => x > 0)) throw new Error("Your text scored 0 on all 6 themes: it has no place on this small map. Try something about money, animals, food, tech, feelings or travel.");
      query = { text: ta.value.trim(), v };
      paint();
    }, { need: () => (ta.value.trim() ? null : "Write a sentence first.") });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write any sentence. The model turns it into a vector (the gold dot); dashed lines go to its 3 nearest neighbours. Check the last column of the table: the best matches often share <b>zero words</b> with your sentence."),
      ta, run.node,
      el("div", { style: "margin-top:12px" }, svgBox), H.lab("Your sentence as a vector"), vecBox, table,
      H.hint("<span class=\"sim\">Hybrid</span> This API has no embedding model, so the live model scores your sentence on 6 readable dimensions (money, animals, food, tech, feelings, travel), the same ones used for the 17 texts on the map, flattened to 2D. Real embeddings have hundreds of dimensions nobody can name, but the geometry works the same way.")));
    paint();
  },
});

/* ---------------- Day 8 · Hallucination ---------------- */

DAYS.push({
  n: 8, slug: "hallucination", title: "Hallucination",
  tagline: "When the model doesn't know, it doesn't go silent: it writes the most plausible thing. Fluent is not the same as true.",
  what: [
    "A <b>hallucination</b> is a fluent, confident answer that is false or unsupported. It's not a glitch in a lookup: there is no lookup. It's the model doing what it always does (Day 2), producing a plausible continuation, in a place where it has no reliable knowledge.",
    "The telltale sign is in the probabilities: when the model knows, one answer dominates. When it doesn't, several plausible answers share the probability, and the one that gets picked is stated with the same confident tone.",
  ],
  why: [
    "The risk is highest on <b>specifics</b>: numbers, dates, names, citations, legal references, and anything about your own company that was never on the public web. These are exactly the things people paste into reports.",
    "Asking the model to “be accurate” doesn't fix it. What works: <b>give it the source</b> (upload the document, connect the tool, use RAG on Day 11), ask it to <b>quote</b> the passage it relies on, and explicitly <b>allow “I don't know”</b>. A cheap test: ask the same question again in a new chat. If the number changes, it was never known.",
  ],
  takeaway: "No source, no fact: ground the model, ask for quotes, and let it say “I don't know”.",
  notebook: { title: "Spot uncertainty in the probabilities", part1: "compute the entropy of answer distributions and build a simple 'the model is guessing' detector, plus a self-consistency check over repeated samples.", part2: "compare a small model's token probabilities on a well-known fact vs an invented one, with and without the source in the prompt." },
  widget(root) {
    const RUNS = 5;
    let doc = false, idk = false;
    const q = H.prompt({ rows: 2, placeholder: "A question about something specific, e.g. “What was Northwind's Q3 revenue?” (Northwind is a fictional company)", onSubmit: () => run.trigger() });
    const src = H.prompt({ rows: 4, placeholder: "Paste the source, e.g. “Northwind Q3 report, p.2: Total revenue for the quarter: €11.7M.”" });
    const srcWrap = el("div", { style: "display:none" }, H.lab("Source given to the model"), src);
    const out = el("div");
    // What makes two answers "the same": the figures they state, or an honest "I don't know".
    const sig = (a) => (/\bI don'?t know\b/i.test(a) ? "IDK" : (a.match(/[€$£]?\s?\d[\d.,]*\s?(?:%|[kKmMbB]\b|million|billion)?/g) || []).map((x) => x.replace(/\s/g, "")).join(" ") || a.toLowerCase().replace(/\W+/g, " ").trim().slice(0, 80));
    const run = H.action(`Ask ${RUNS} times (${RUNS} fresh chats)`, async () => {
      const rules = [doc ? "Answer using ONLY the source below, and quote the sentence you rely on." : "Answer the question directly and concisely.",
        idk ? "If you don't know, or the source doesn't say, answer exactly: “I don't know.” Never guess." : ""].filter(Boolean).join(" ");
      const messages = [{ role: "system", content: rules + (doc ? "\n\nSource:\n" + src.value : "") }, { role: "user", content: q.value }];
      const res = await LLM.pool(Array.from({ length: RUNS }, () => () => LLM.chat({ messages, temperature: 1, max_completion_tokens: 800 })), RUNS);
      const answers = res.map((r) => (r.ok ? r.value.content.trim() : null)), ok = answers.filter(Boolean);
      if (!ok.length) throw res[0].error;
      const sigs = ok.map(sig), distinct = new Set(sigs).size, allIdk = sigs.every((x) => x === "IDK");
      out.replaceChildren(
        H.lab("Answer"), H.reply(ok[0]),
        allIdk ? el("span", { class: "pill warn", text: "Honest: no source, no claim" }) : distinct > 1 ? el("span", { class: "pill bad", text: `${distinct} different answers in ${ok.length} chats: at least some of them are guesses` }) : el("span", { class: "pill good", text: "Same answer in every chat: a good sign, not a proof" }),
        H.lab(`Same question, ${RUNS} fresh chats`),
        el("div", { class: "steps" }, ...answers.map((a, i) => el("div", { class: "step" }, el("span", { class: "k", style: "color:var(--muted)", text: `Chat ${i + 1}` }), a == null ? el("i", { class: "bad", text: "failed" }) : el("span", { style: "white-space:pre-wrap", text: a })))));
    }, { need: () => (!q.value.trim() ? "Write a question first." : doc && !src.value.trim() ? "Paste a source, or switch the source off." : null) });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Ask about something the model can't know: a fictional company, a private figure, a very recent event. Then give it a source, or allow it to say “I don't know”, and ask again. Each run is a fresh chat: if the answer keeps changing, it was never known."),
      q,
      el("div", { class: "row" }, H.toggle("Give the model a source", doc, (v) => { doc = v; srcWrap.style.display = v ? "" : "none"; }).node, H.toggle("Allow “I don't know” in the instructions", idk, (v) => { idk = v; }).node),
      srcWrap, run.node, out));
  },
});

/* ---------------- Day 9 · Reasoning ---------------- */

DAYS.push({
  n: 9, slug: "reasoning", title: "Reasoning & thinking",
  tagline: "Give the model room to work things out before it answers, and it gets better at problems that need several steps.",
  what: [
    "<b>Reasoning</b> (or chain of thought) means letting the model write intermediate steps before its final answer. Since each token is computed from the ones before it (Day 2), written-out steps act as a scratchpad: more computation, and each step can build on the previous one.",
    "“Thinking” modes, like Claude's extended thinking, do this automatically: the model reasons in a dedicated block before replying. You can often expand it and read how it got there.",
  ],
  why: [
    "Switch it on for <b>multi-step</b> work: planning, maths, comparing options, debugging, checking a contract against a policy. That's where a direct answer tends to grab the first plausible option and commit to it.",
    "Leave it off for quick lookups, rewrites and translations: thinking costs time and tokens without improving the answer. Reading the reasoning is also a great way to spot a wrong assumption early.",
  ],
  takeaway: "Think mode for multi-step problems, fast mode for simple ones.",
  notebook: { title: "Why steps help, in numbers", part1: "simulate self-consistency: many noisy 'solvers' voting on an answer, and see how accuracy rises with the number of reasoning paths.", part2: "ask a small instruct model the same questions directly vs 'step by step' and score both on a mini test set." },
  widget(root) {
    const ta = H.prompt({ rows: 3, placeholder: "A problem, e.g. “A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?”", onSubmit: () => run.trigger() });
    const out = el("div", { class: "cols" }), summary = el("div");
    const timed = async (effort) => { const t0 = performance.now(); const r = await LLM.chat({ messages: [{ role: "user", content: ta.value }], reasoning_effort: effort, max_completion_tokens: 2048 }); r.ms = performance.now() - t0; return r; };
    const col = (title, r) => {
      if (!r.ok) return el("div", {}, H.lab(title), el("span", { class: "pill bad", text: r.error.message }));
      const v = r.value, words = v.reasoning ? v.reasoning.trim().split(/\s+/).length : 0;
      return el("div", {}, H.lab(title),
        v.reasoning ? el("details", { class: "reasoning" }, el("summary", { text: `Read the thinking (${words} words)` }), el("div", { class: "out", text: v.reasoning })) : el("p", { class: "hint", text: "No visible thinking." }),
        v.content ? H.reply(v.content) : el("span", { class: "pill warn", text: "Ran out of its token budget while thinking, before answering" }),
        el("div", { class: "stats" }, H.stat("Output tokens", v.usage.completion_tokens ?? "–"), H.stat("Time", (v.ms / 1000).toFixed(1) + " s")));
    };
    const run = H.action("Solve it both ways", async () => {
      const [lo, hi] = await LLM.pool([() => timed("low"), () => timed("high")], 2);
      if (!lo.ok && !hi.ok) throw lo.error;
      out.replaceChildren(col("Low effort: a short scratchpad", lo), col("High effort: thinks at length", hi));
      const a = lo.ok && lo.value.usage.completion_tokens, b = hi.ok && hi.value.usage.completion_tokens;
      summary.replaceChildren(a && b ? el("p", { class: "hint", html: `Thinking longer cost <b>×${(b / a).toFixed(1)}</b> the output tokens here. Did it change the answer? On easy tasks it usually doesn't; on traps and multi-step problems it often does.` }) : "");
    }, { need: () => (ta.value.trim() ? null : "Write a problem first.") });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write a problem: a trick question, a scheduling puzzle, some maths, or an easy task like a translation. The same model solves it twice, with a short and with a long thinking budget. Open the thinking to see how it got there."),
      ta, run.node, out, summary,
      H.hint("This model always thinks a little before answering: “low” gives it the smallest scratchpad. Small models without a thinking mode fall for traps like the bat and the ball much more often.")));
  },
});

/* ---------------- Day 10 · Structured output ---------------- */

const SCHEMA = { company: "string", contact_name: "string", product: ["Starter", "Pro", "Enterprise"], quantity: "integer", start_date: "date", budget_eur: "number", phone: "string|null" };
function validate(txt) {
  let o;
  try { o = JSON.parse(txt); } catch (e) { return { ok: false, errs: ["Not valid JSON: " + e.message.replace(/^JSON\.parse: /, "")] }; }
  if (typeof o !== "object" || Array.isArray(o) || !o) return { ok: false, errs: ["Expected a JSON object"] };
  const errs = [];
  for (const [k, t] of Object.entries(SCHEMA)) {
    const v = o[k];
    if (!(k in o)) { errs.push(`Missing field “${k}”`); continue; }
    if (Array.isArray(t)) { if (!t.includes(v)) errs.push(`“${k}” must be one of ${t.join(", ")} (got ${JSON.stringify(v)})`); }
    else if (t === "integer" && !Number.isInteger(v)) errs.push(`“${k}” must be an integer (got ${JSON.stringify(v)})`);
    else if (t === "number" && typeof v !== "number") errs.push(`“${k}” must be a number (got ${JSON.stringify(v)})`);
    else if (t === "string" && typeof v !== "string") errs.push(`“${k}” must be a string`);
    else if (t === "string|null" && v !== null && typeof v !== "string") errs.push(`“${k}” must be a string or null`);
    else if (t === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errs.push(`“${k}” must be a date YYYY-MM-DD (got ${JSON.stringify(v)})`);
  }
  Object.keys(o).filter((k) => !(k in SCHEMA)).forEach((k) => errs.push(`Unexpected field “${k}”`));
  return { ok: !errs.length, errs, o };
}
DAYS.push({
  n: 10, slug: "structured-output", title: "Structured output",
  tagline: "The bridge from chatting to automating: answers your software can actually read.",
  what: [
    "<b>Structured output</b> means asking the model to answer in a machine-readable format, usually <b>JSON</b> that follows a <b>schema</b>: which fields, which types, which allowed values.",
    "Modern APIs can enforce the schema so the output is guaranteed to parse. Without that, you ask nicely in the prompt and validate afterwards, retrying when the output breaks the rules.",
  ],
  why: [
    "As soon as an AI output feeds something else (a spreadsheet, a CRM, an email automation, another agent), prose breaks things. “around 9,000 euros” is fine for a human and useless for a database.",
    "A schema turns “the model said something” into fields you can check, count and route. It's the first step from using AI as a chat partner to building with it, and the format tools use to talk to agents (Day 13).",
  ],
  takeaway: "If a program will read it, give the model a schema and validate every answer.",
  notebook: { title: "Validate, repair, retry", part1: "define a schema with Pydantic, validate messy outputs, and write the validate → error message → retry loop used in production.", part2: "extract structured orders from emails with a small model and measure how often it passes validation with and without the schema in the prompt." },
  widget(root) {
    let mode = "schema";
    const email = H.prompt({ rows: 4, placeholder: "Paste a customer email, e.g. “Hi, this is Marc Dubois from Lumen Studio. We'd like 40 licences of the Pro plan starting March 1st 2027. Our budget is around 9,000 euros. Call me at +33 6 12 34 56 78.”", onSubmit: () => run.trigger() });
    const ta = el("textarea", { rows: 10, placeholder: "The model's output appears here. Edit it if you like: the validator re-checks it live." }), res = el("div"), desc = el("p", { class: "hint" });
    const JSON_SCHEMA = { type: "object", additionalProperties: false, required: Object.keys(SCHEMA), properties: { company: { type: "string" }, contact_name: { type: "string" }, product: { type: "string", enum: SCHEMA.product }, quantity: { type: "integer" }, start_date: { type: "string", description: "ISO date, YYYY-MM-DD" }, budget_eur: { type: "number" }, phone: { type: ["string", "null"] } } };
    const ASK = {
      prose: { d: "Sent: “Summarize this email:” + the email.", m: () => ({ messages: [{ role: "user", content: "Summarize this email:\n\n" + email.value }] }) },
      loose: { d: "Sent: “Extract the order from this email. Answer in JSON.” + the email. No schema.", m: () => ({ messages: [{ role: "user", content: "Extract the order from this email. Answer in JSON.\n\n" + email.value }] }) },
      schema: { d: "Sent: the email + the schema on the right, enforced by the API (strict JSON schema): the output can only take that shape.", m: () => ({ messages: [{ role: "system", content: "Extract the order from the customer email. Dates as YYYY-MM-DD, amounts and quantities as numbers, phone null if absent." }, { role: "user", content: email.value }], response_format: { type: "json_schema", json_schema: { name: "crm_lead", strict: true, schema: JSON_SCHEMA } } }) },
    };
    function check() {
      res.innerHTML = "";
      if (!ta.value.trim()) return;
      const v = validate(ta.value);
      res.append(v.ok ? el("div", {}, el("span", { class: "pill good", text: "✓ Valid: ready for your CRM" }), el("div", { class: "out mono", style: "margin-top:8px", text: `crm.create_lead(company=${JSON.stringify(v.o.company)}, seats=${v.o.quantity}, start=${v.o.start_date}, budget=${v.o.budget_eur})` }))
        : el("div", {}, el("span", { class: "pill bad", text: `✗ ${v.errs.length} problem${v.errs.length > 1 ? "s" : ""}: the automation stops here` }), el("ul", { style: "margin:8px 0 0;padding-left:20px;font-size:14px;line-height:1.6" }, ...v.errs.map((e) => el("li", { text: e })))));
    }
    const setMode = (m) => { mode = m; desc.textContent = ASK[m].d; };
    const run = H.action("Send to the model", async () => {
      const r = await LLM.chat({ ...ASK[mode].m(), temperature: 0.3, max_completion_tokens: 1500 });
      ta.value = r.content; check();
    }, { need: () => (email.value.trim() ? null : "Paste an email first.") });
    ta.addEventListener("input", check);
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("A customer email must become a lead in your CRM. Paste one (or write your own, messy on purpose), choose how to ask, and send it. Then <b>edit the output yourself</b>: the validator re-checks it live."),
      email,
      el("div", { class: "row" }, H.seg([["prose", "“Summarize this”"], ["loose", "“Answer in JSON”"], ["schema", "JSON + schema"]], mode, setMode).node),
      desc, run.node,
      el("div", { class: "cols" },
        el("div", {}, H.lab("Model output (editable)"), ta),
        el("div", {}, H.lab("Schema"), el("div", { class: "out mono", style: "font-size:12px", text: Object.entries(SCHEMA).map(([k, t]) => `${k}: ${Array.isArray(t) ? t.join(" | ") : t}`).join("\n") }))),
      res));
    setMode(mode);
  },
});

/* ---------------- Day 11 · RAG ---------------- */
const DOCS = [
  ["Remote work policy", "Employees can work remotely up to 3 days per week. Remote days must be declared in the HR portal by Friday for the following week. Team leads can require on-site presence for key meetings."],
  ["Travel expenses", "Train travel is mandatory for trips under 4 hours. Hotel nights are reimbursed up to 150 euros in Paris and 110 euros elsewhere. Submit receipts within 30 days in the expense app."],
  ["Paid leave", "Full-time employees get 25 days of paid leave per year. Leave requests need manager approval two weeks in advance for absences longer than 5 days."],
  ["Laptop and equipment", "Laptops are replaced every 3 years. Lost or stolen equipment must be reported to IT within 24 hours. Installing personal software requires IT approval."],
  ["Training budget", "Each employee has a training budget of 1,500 euros per year. Conferences count toward the training budget. Requests go to your manager, then to HR."],
  ["Parental leave", "Northwind adds 4 weeks of fully paid leave on top of statutory parental leave. Notify HR at least 2 months before the expected date."],
  ["Security", "Passwords must be at least 14 characters long and stored in the company password manager. Never share credentials by email or chat. Report phishing emails to the security team."],
  ["Office access", "The Lyon office is open from 7:30 to 20:00. Badges are issued by reception on your first day. Visitors must be registered 24 hours in advance."],
];

DAYS.push({
  n: 11, slug: "rag", title: "RAG",
  tagline: "Retrieval-Augmented Generation: look it up first, then answer. How AI tools answer from your documents.",
  what: [
    "<b>RAG</b> adds a search step before the model answers: the question is used to <b>retrieve</b> the most relevant passages from a knowledge base, those passages are pasted into the context, and the model is asked to answer <b>from them</b>, citing them.",
    "The model isn't retrained: it reads the right page at the right moment. Most “chat with your docs” products, internal knowledge assistants and support bots are RAG under the hood.",
  ],
  why: [
    "It's the standard fix for hallucination on your own data (Day 8): answers grounded in your policies, contracts and product docs, with <b>sources you can check</b>. Update a document and the answers change the same day: no training needed.",
    "It also tells you where things go wrong. If the answer is bad, first check <b>what was retrieved</b>. Most RAG failures are search failures (wrong passage, cut in the wrong place, Day 12), not model failures.",
  ],
  takeaway: "Retrieve, then generate: the answer can only be as good as the passages you hand over.",
  notebook: { title: "Build a RAG pipeline in 60 lines", part1: "write TF-IDF retrieval from scratch over a small policy handbook, assemble the prompt with sources, and add a 'not found' threshold.", part2: "swap in a real embedding model for retrieval and a small instruct model to write the cited answer." },
  widget(root) {
    let k = 2, on = true, built = "";
    const qi = el("input", { type: "text", placeholder: "Ask the handbook, e.g. “How much is a hotel night reimbursed in Paris?”" });
    qi.addEventListener("keydown", (e) => { if (e.key === "Enter") ask.trigger(); });
    const ret = el("div"), prompt = el("div"), ans = el("div");
    const engine = H.tfidf(DOCS.map((d) => d[0] + ". " + d[1]));
    function paint() {
      const q = qi.value.trim();
      ret.innerHTML = ""; prompt.innerHTML = ""; ans.innerHTML = "";
      if (!on) {
        ret.append(el("p", { class: "hint", text: "Retrieval is off: the model only sees your question." }));
        built = q;
        prompt.append(el("div", { class: "out mono", style: "font-size:12px", text: q || "(your question)" }));
        return;
      }
      if (!q) { ret.append(el("p", { class: "hint", text: "Type a question to see which policies the search retrieves." })); built = ""; return; }
      const scores = engine.score(q), ranked = DOCS.map((d, i) => ({ d, s: scores[i] })).sort((a, b) => b.s - a.s), top = ranked.slice(0, k);
      const t = el("table", { class: "t" }, el("tr", {}, el("th", { text: "Rank" }), el("th", { text: "Document" }), el("th", { text: "Relevance" })));
      ranked.forEach((r, i) => t.append(el("tr", { style: i < k ? "" : "opacity:.4" }, el("td", { text: i + 1 }), el("td", { text: r.d[0] }), el("td", { text: r.s.toFixed(2) }))));
      ret.append(t);
      built = `Answer the question using ONLY the sources below. Cite the source. If the answer is not in the sources, say so.\n\n${top.map((r, i) => `[${i + 1}] ${r.d[0]}: ${r.d[1]}`).join("\n")}\n\nQuestion: ${q}`;
      prompt.append(el("div", { class: "out mono", style: "font-size:12px", text: built }));
    }
    const ask = H.action("Ask the model", async () => {
      paint();
      const messages = on ? [{ role: "user", content: built }] : [{ role: "system", content: "You are the HR assistant of Northwind, a mid-size company." }, { role: "user", content: built }];
      const r = await LLM.chat({ messages, temperature: 0.3, max_completion_tokens: 1000 });
      ans.replaceChildren(H.reply(r.content), on ? el("span", { class: "pill good", text: "Answered from the retrieved passages: check the source it cites" }) : el("span", { class: "pill bad", text: "No retrieval: general knowledge, possibly wrong for this company" }));
    }, { need: () => (qi.value.trim() ? null : "Type a question first.") });
    qi.addEventListener("input", paint);
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("A fictional company handbook of 8 policies. Ask it anything and follow the pipeline: <b>retrieve → build the prompt → answer</b>. Retrieval is a real keyword-weighting search (TF-IDF), computed live in your browser; the answer comes from the live model. Also try a question the handbook can't answer."),
      el("p", { class: "hint", text: "Policies: " + DOCS.map((d) => d[0]).join(" · ") }),
      qi,
      el("div", { class: "row" }, H.slider({ label: "Passages retrieved (k)", min: 1, max: 4, value: k, onInput: (v) => { k = v; paint(); } }).node, H.toggle("Retrieval on", on, (v) => { on = v; paint(); }).node),
      ask.node,
      H.lab("1 · Retrieve"), ret, H.lab("2 · Prompt sent to the model"), prompt, H.lab("3 · Answer"), ans));
    paint();
  },
});

/* ---------------- Day 12 · Chunking & vector search ---------------- */
const LONG = "Northwind Backup protects files on laptops and servers. Backups run automatically every night at 2 am. You can also start a manual backup from the tray icon. Each backup is encrypted with AES-256 before it leaves your device. Encryption keys stay in your company vault and are never stored by Northwind. Deleted files are kept for 90 days in the recycle area. After 90 days they are permanently erased. To restore a file, open the web console, pick a date, and select the files you need. Restores of more than 50 GB are shipped on an encrypted drive within 48 hours. The Starter plan includes 1 TB of storage for up to 10 devices. The Business plan includes 10 TB and unlimited devices. Extra storage costs 8 euros per TB per month. Support is available by chat from 8 am to 8 pm, Monday to Friday. Business customers also get a phone line for urgent incidents. Our status page shows live incidents and maintenance windows. Planned maintenance happens on the first Sunday of each month.";

DAYS.push({
  n: 12, slug: "chunking-vector-search", title: "Chunking & vector search",
  tagline: "Before a document can be searched, it gets cut into pieces. Where you cut decides what the AI can find.",
  what: [
    "Long documents are split into <b>chunks</b> (a few sentences to a page each). Each chunk gets an embedding (Day 7) and is stored in a <b>vector database</b>. At question time, the question is embedded too, and <b>vector search</b> returns the chunks whose vectors are closest.",
    "Two settings matter most: <b>chunk size</b> and <b>overlap</b> (how much consecutive chunks share, so an idea isn't cut in half).",
  ],
  why: [
    "Many disappointing “chat with your docs” projects fail here, not in the model. Chunks <b>too small</b> lose context (“it costs 8 euros”: what does?). Chunks <b>too large</b> drown the one relevant sentence in noise, and fill the context window with filler.",
    "If you're evaluating a RAG tool for your team, ask how it chunks your documents, and test it with questions whose answers sit at the boundary between two paragraphs.",
  ],
  takeaway: "Good retrieval starts with good cuts: size and overlap are design decisions, not defaults.",
  notebook: { title: "Chunkers and a tiny vector store", part1: "implement fixed-size, overlapping and sentence-based chunkers, plus a NumPy vector store, and measure retrieval hit rate on a set of questions.", part2: "embed chunks with a real model and compare chunking strategies on the same questions." },
  widget(root) {
    let size = 40, ov = 0, bestText = "";
    const words = LONG.split(/\s+/);
    const qi = el("input", { type: "text", placeholder: "Ask the FAQ, e.g. “How long are deleted files kept?”" });
    qi.addEventListener("keydown", (e) => { if (e.key === "Enter") ask.trigger(); });
    const vis = el("div", { class: "out", style: "font-size:14px;line-height:1.9" }), stats = el("div", { class: "stats" }), ans = el("div");
    function chunks() { const step = Math.max(1, Math.round(size * (1 - ov / 100))), out = []; for (let i = 0; i < words.length; i += step) { out.push([i, Math.min(words.length, i + size)]); if (i + size >= words.length) break; } return out; }
    function paint() {
      const cs = chunks(), texts = cs.map(([a, b]) => words.slice(a, b).join(" ")), q = qi.value.trim();
      const scores = q ? H.tfidf(texts).score(q) : texts.map(() => 0), max = Math.max(...scores), best = q && max > 0 ? scores.indexOf(max) : -1;
      bestText = best >= 0 ? texts[best] : "";
      vis.innerHTML = "";
      const colors = ["#dfe7f5", "#dcece4"];
      cs.forEach(([a, b], i) => {
        const isBest = i === best;
        vis.append(el("span", { style: `background:${isBest ? "var(--gold-soft)" : colors[i % 2]};border-radius:6px;padding:3px 5px;margin:2px;display:inline;${isBest ? "outline:2px solid var(--gold)" : ""}`, title: `chunk ${i + 1} · score ${scores[i].toFixed(2)}` },
          el("b", { style: "font-size:11px;color:var(--muted);margin-right:4px", text: `#${i + 1}` }), words.slice(a, b).join(" ") + " "));
      });
      stats.replaceChildren(H.stat("Chunks", cs.length), H.stat("Retrieved chunk", best >= 0 ? "#" + (best + 1) : "–"), H.stat("Its score", best >= 0 ? max.toFixed(2) : "–"));
      ans.innerHTML = "";
    }
    const ask = H.action("Answer from the retrieved chunk", async () => {
      paint();
      const r = await LLM.chat({ messages: [{ role: "user", content: `Answer the question using ONLY this passage. If the passage doesn't contain the full answer, say what is missing.\n\nPassage: ${bestText}\n\nQuestion: ${qi.value.trim()}` }], temperature: 0.2, max_completion_tokens: 800 });
      ans.replaceChildren(H.lab("Answer, written from the gold chunk only"), H.reply(r.content));
    }, { need: () => (!qi.value.trim() ? "Type a question first." : !bestText ? "The search found no matching chunk: try words that appear in the FAQ." : null) });
    qi.addEventListener("input", paint);
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("A product FAQ cut into chunks (alternating colours). Ask a question: the gold chunk is what search retrieves, and the model must answer from that chunk alone. Change size and overlap, ask again, and watch the answer break or recover."),
      qi,
      el("div", { class: "row" }, H.slider({ label: "Chunk size (words)", min: 6, max: 160, value: size, onInput: (v) => { size = v; paint(); } }).node, H.slider({ label: "Overlap", min: 0, max: 60, step: 5, value: ov, fmt: (v) => v + "%", onInput: (v) => { ov = v; paint(); } }).node),
      ask.node, ans, stats, vis,
      H.hint("Scores come from a real keyword-based similarity (TF-IDF) standing in for embeddings, computed live. Try size 6 vs 160, then 30 with 0% vs 30% overlap.")));
    paint();
  },
});
})();
