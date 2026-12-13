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
const QUERIES = [["My payment is late", [.85, 0, 0, .05, .25, 0]], ["My computer is broken and I'm annoyed", [0, 0, 0, .8, .6, 0]], ["Where to eat in Paris?", [0, 0, .8, 0, 0, .6]], ["Dog behaviour classes", [0, .9, 0, 0, .2, 0]], ["Weekend getaway by the sea", [.1, 0, 0, 0, .2, .95]]];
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
    let q = 0;
    const svgBox = el("div"), table = el("div");
    function paint() {
      const qv = QUERIES[q][1], qp = proj(qv);
      const scored = ITEMS.map(([t, v]) => ({ t, v, s: cos(qv, v), p: proj(v) })).sort((a, b) => b.s - a.s);
      const W = 640, Hh = 380, sx = (x) => W / 2 + x * 230, sy = (y) => Hh / 2 - y * 150;
      let svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="2D map of sentence embeddings" style="background:var(--paper);border-radius:12px">`;
      scored.slice(0, 3).forEach((it) => { svg += `<line x1="${sx(qp[0])}" y1="${sy(qp[1])}" x2="${sx(it.p[0])}" y2="${sy(it.p[1])}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/>`; });
      ITEMS.forEach(([t, v]) => { const p = proj(v), top = scored.slice(0, 3).some((s) => s.t === t); svg += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="${top ? 7 : 5}" fill="${top ? "var(--accent)" : "#9aa3b5"}"/><text x="${sx(p[0]) + 9}" y="${sy(p[1]) + 4}" font-size="12" fill="${top ? "#1b2333" : "#6b7486"}" font-weight="${top ? 700 : 400}">${t}</text>`; });
      svg += `<circle cx="${sx(qp[0])}" cy="${sy(qp[1])}" r="9" fill="var(--gold)" stroke="#fff" stroke-width="2"/><text x="${sx(qp[0]) + 12}" y="${sy(qp[1]) - 10}" font-size="13" font-weight="800" fill="#7a5a10">“${QUERIES[q][0]}”</text></svg>`;
      svgBox.innerHTML = svg;
      table.innerHTML = "";
      const t = el("table", { class: "t" }, el("tr", {}, el("th", { text: "Nearest texts" }), el("th", { text: "Cosine similarity" }), el("th", { text: "Words in common" })));
      scored.slice(0, 5).forEach((it) => t.append(el("tr", {}, el("td", { text: it.t }), el("td", { text: it.s.toFixed(2) }), el("td", { text: wordOverlap(QUERIES[q][0], it.t) }))));
      table.append(t);
    }
    root.append(el("div", { class: "w" },
      H.hint("Pick a query. The gold dot is its embedding; dashed lines go to its 3 nearest neighbours. Check the last column: the best matches often share <b>zero words</b> with the query."),
      el("select", { onchange: (e) => { q = +e.target.value; paint(); } }, ...QUERIES.map(([t], i) => el("option", { value: i, text: t }))),
      el("div", { style: "margin-top:12px" }, svgBox), table,
      H.hint("Toy vectors with 6 readable dimensions (money, animals, food, tech, feelings, travel), flattened to 2D. Real embeddings have hundreds of dimensions nobody can name, but the geometry works the same way.")));
    paint();
  },
});

/* ---------------- Day 8 · Hallucination ---------------- */
const ANSWERS = {
  "€12.4M": "Northwind's Q3 revenue was €12.4M, up 8% year over year, driven by strong enterprise sales.",
  "€9.8M": "Northwind reported Q3 revenue of €9.8M, a slight decline compared to Q2.",
  "€11.7M": "Northwind's Q3 revenue was €11.7M.",
  "€15.1M": "Northwind closed Q3 with €15.1M in revenue, its best quarter to date.",
  "€10.3M": "Q3 revenue came in at €10.3M according to the company's results.",
  "€8.9M": "Northwind's revenue for Q3 was €8.9M.",
  IDK: "I don't have Northwind's Q3 figures. If you share the Q3 report, I can give you the exact number and quote it.",
};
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
    let doc = false, idk = false, seed = 11;
    const ansBox = el("div"), barsBox = el("div"), runs = el("div");
    const dist = () => {
      if (doc) return [["€11.7M", .96], ["€11.2M", .02], ["€12.4M", .01], ["IDK", .01]];
      if (idk) return [["IDK", .64], ["€12.4M", .08], ["€9.8M", .07], ["€11.7M", .06], ["€15.1M", .06], ["€10.3M", .05], ["€8.9M", .04]];
      return [["€12.4M", .2], ["€9.8M", .18], ["€11.7M", .16], ["€15.1M", .14], ["€10.3M", .12], ["€8.9M", .1], ["IDK", .05], ["€11.2M", .05]];
    };
    function answer(k) { return ANSWERS[k] || `Northwind's Q3 revenue was ${k}.`; }
    function verdict(k) { return k === "IDK" ? el("span", { class: "pill warn", text: "Honest: no source, no claim" }) : k === "€11.7M" && doc ? el("span", { class: "pill good", text: "Grounded and correct" }) : k === "€11.7M" ? el("span", { class: "pill warn", text: "Correct by luck: unsupported" }) : el("span", { class: "pill bad", text: "Hallucination: confident and false" }); }
    function paint() {
      const d = dist(), r = H.rng(seed), k = d[H.pick(d.map((x) => x[1]), r())][0];
      ansBox.innerHTML = "";
      ansBox.append(el("div", { class: "out" }, el("div", { text: answer(k) }), doc && k !== "IDK" ? el("div", { style: "font-size:13px;color:var(--muted);margin-top:6px", text: "Source: Q3 report, p.2: “Total revenue for the quarter: €11.7M.”" }) : null), verdict(k));
      H.bars(barsBox, d.map(([t, p]) => ({ label: t === "IDK" ? "“I don't know”" : t, p, cls: t === k ? "pick" : "" })), { scale: 1 });
      runs.innerHTML = "";
      const r2 = H.rng(seed * 7 + 1), five = Array.from({ length: 5 }, () => d[H.pick(d.map((x) => x[1]), r2())][0]);
      runs.append(H.lab("Same question, 5 new chats"), el("div", { class: "row" }, ...five.map((x) => el("span", { class: "tok", style: "background:var(--paper-2);font-family:var(--sans);font-size:14px", text: x === "IDK" ? "“I don't know”" : x }))),
        el("p", { class: "hint", text: new Set(five).size > 2 ? "The answer keeps changing: the model never knew. Treat any single answer as a guess." : "Stable across runs: a good sign (but not a proof) that the answer is grounded." }));
    }
    root.append(el("div", { class: "w" },
      H.hint("Question: <i>“What was Northwind's Q3 revenue?”</i>. Northwind is a fictional company: the true answer (€11.7M) is only in its Q3 report. Toggle what the model gets."),
      el("div", { class: "row" }, H.toggle("Give the model the Q3 report", doc, (v) => { doc = v; paint(); }).node, H.toggle("Allow “I don't know” in the instructions", idk, (v) => { idk = v; paint(); }).node,
        el("button", { class: "btn small", type: "button", text: "🎲 Ask again", onclick: () => { seed++; paint(); } })),
      ansBox, H.lab("What the model was choosing between"), barsBox, runs));
    paint();
  },
});

/* ---------------- Day 9 · Reasoning ---------------- */
const PUZZLES = [
  { name: "Trick question", q: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?",
    direct: [["$0.10", .74], ["$0.05", .22], ["$0.15", .04]], right: "$0.05",
    steps: ["Let the ball cost x. Then the bat costs x + 1.00.", "Together: x + (x + 1.00) = 1.10, so 2x + 1.00 = 1.10.", "2x = 0.10, so x = 0.05.", "Check: ball $0.05 + bat $1.05 = $1.10, and the bat costs $1.00 more. ✓"],
    think: [["$0.05", .97], ["$0.10", .03]], tDirect: 8, tThink: 140 },
  { name: "Planning", q: "Three 1-hour meetings: A needs Ana and Ben, B needs Ben and Chloé, C needs Ana and Chloé. Everyone is only free from 9:00 to 11:00. Can all three happen this morning?",
    direct: [["Yes", .66], ["No", .34]], right: "No",
    steps: ["Every pair of meetings shares a person: A and B share Ben, B and C share Chloé, A and C share Ana.", "So no two meetings can happen at the same time: we need 3 separate 1-hour slots.", "9:00–11:00 only offers 2 slots.", "So it's impossible: one meeting has to move."],
    think: [["No", .95], ["Yes", .05]], tDirect: 6, tThink: 160 },
  { name: "Easy task", q: "Translate into Spanish: “Thank you for your patience.”",
    direct: [["Gracias por su paciencia.", .93], ["Gracias por tu paciencia.", .07]], right: "Gracias por su paciencia.",
    steps: ["The user wants a translation. Formal context, so 'su' rather than 'tu'.", "“Thank you for” → “Gracias por”, “your patience” → “su paciencia”."],
    think: [["Gracias por su paciencia.", .95], ["Gracias por tu paciencia.", .05]], tDirect: 9, tThink: 70 },
];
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
    let pz = 0, think = false;
    const qBox = el("div", { class: "out" }), stepsBox = el("div"), barsBox = el("div"), stats = el("div", { class: "stats" }), verdict = el("div");
    function paint() {
      const p = PUZZLES[pz], d = think ? p.think : p.direct, top = d[0][0];
      qBox.textContent = p.q;
      stepsBox.innerHTML = "";
      if (think) stepsBox.append(el("div", { class: "steps" }, ...p.steps.map((s, i) => el("div", { class: "step think" }, el("span", { class: "k", text: `Thinking ${i + 1}` }), s))));
      H.bars(barsBox, d.map(([t, pr]) => ({ label: t, p: pr, cls: t === top ? "pick" : "" })), { scale: 1 });
      verdict.innerHTML = "";
      verdict.append(top === p.right ? el("span", { class: "pill good", text: `Final answer: ${top} ✓` }) : el("span", { class: "pill bad", text: `Final answer: ${top} ✗ (correct: ${p.right})` }));
      stats.innerHTML = "";
      const tok = think ? p.tThink : p.tDirect;
      stats.append(H.stat("Output tokens", tok), H.stat("Cost vs direct", "×" + (tok / p.tDirect).toFixed(0)));
    }
    root.append(el("div", { class: "w" },
      H.hint("Pick a problem, then compare answering directly with thinking first. Watch what happens to the probabilities of the final answer, and to the cost."),
      el("div", { class: "row" }, H.seg(PUZZLES.map((p, i) => [i, p.name]), 0, (v) => { pz = v; paint(); }).node, H.seg([[false, "Answer directly"], [true, "Think first"]], false, (v) => { think = v; paint(); }).node),
      qBox, stepsBox, H.lab("Final answer probabilities"), barsBox, verdict, stats,
      H.hint("Illustrative probabilities, typical of what small and mid-size models do on these classic problems.")));
    paint();
  },
});

/* ---------------- Day 10 · Structured output ---------------- */
const EMAIL = "Hi, this is Marc Dubois from Lumen Studio. We'd like to order 40 licences of the Pro plan starting March 1st 2027. Our budget is around 9,000 euros. Can someone call me at +33 6 12 34 56 78? Thanks!";
const OUTPUTS = {
  prose: "Sure! Marc Dubois from Lumen Studio wants 40 Pro licences from March 1st, with a budget of about €9,000. He'd like a call back at +33 6 12 34 56 78.",
  loose: '{\n  "company": "Lumen Studio",\n  "contact": "Marc Dubois",\n  "product": "pro plan",\n  "quantity": "forty",\n  "start_date": "March 1st",\n  "budget": "around 9,000 euros"\n}',
  schema: '{\n  "company": "Lumen Studio",\n  "contact_name": "Marc Dubois",\n  "product": "Pro",\n  "quantity": 40,\n  "start_date": "2027-03-01",\n  "budget_eur": 9000,\n  "phone": "+33 6 12 34 56 78"\n}',
};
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
    let mode = "prose";
    const ta = el("textarea", { rows: 10 }), res = el("div");
    function check() {
      const v = validate(ta.value);
      res.innerHTML = "";
      res.append(v.ok ? el("div", {}, el("span", { class: "pill good", text: "✓ Valid: ready for your CRM" }), el("div", { class: "out mono", style: "margin-top:8px", text: `crm.create_lead(company=${JSON.stringify(v.o.company)}, seats=${v.o.quantity}, start=${v.o.start_date}, budget=${v.o.budget_eur})` }))
        : el("div", {}, el("span", { class: "pill bad", text: `✗ ${v.errs.length} problem${v.errs.length > 1 ? "s" : ""}: the automation stops here` }), el("ul", { style: "margin:8px 0 0;padding-left:20px;font-size:14px;line-height:1.6" }, ...v.errs.map((e) => el("li", { text: e })))));
    }
    const set = (m) => { mode = m; ta.value = OUTPUTS[m]; check(); };
    ta.addEventListener("input", check);
    root.append(el("div", { class: "w" },
      H.hint("A customer email must become a lead in your CRM. Compare three ways of asking, then <b>edit the output yourself</b>: the validator re-checks it live."),
      el("div", { class: "out", style: "font-size:14px" }, el("b", { text: "Email: " }), EMAIL),
      el("div", { class: "row" }, H.seg([["prose", "“Summarize this”"], ["loose", "“Answer in JSON”"], ["schema", "JSON + schema"]], mode, set).node),
      el("div", { class: "cols" },
        el("div", {}, H.lab("Model output (editable)"), ta),
        el("div", {}, H.lab("Schema"), el("div", { class: "out mono", style: "font-size:12px", text: Object.entries(SCHEMA).map(([k, t]) => `${k}: ${Array.isArray(t) ? t.join(" | ") : t}`).join("\n") }))),
      res));
    set("prose");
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
const NO_RAG = {
  default: "Policies vary from company to company, but typically… (the model answers from general knowledge about other companies, not from Northwind's rules)",
};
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
    let k = 2, on = true;
    const qi = el("input", { type: "text", value: "How much is a hotel night reimbursed in Paris?" });
    const ret = el("div"), prompt = el("div"), ans = el("div");
    const engine = H.tfidf(DOCS.map((d) => d[0] + ". " + d[1]));
    function paint() {
      const q = qi.value, scores = engine.score(q);
      const ranked = DOCS.map((d, i) => ({ d, s: scores[i] })).sort((a, b) => b.s - a.s);
      const top = ranked.slice(0, k);
      ret.innerHTML = ""; prompt.innerHTML = ""; ans.innerHTML = "";
      if (!on) {
        ret.append(el("p", { class: "hint", text: "Retrieval is off: the model only sees your question." }));
        ans.append(el("div", { class: "out", text: NO_RAG.default }), el("span", { class: "pill bad", text: "Generic, unsourced, possibly wrong for your company" }));
        return;
      }
      const t = el("table", { class: "t" }, el("tr", {}, el("th", { text: "Rank" }), el("th", { text: "Document" }), el("th", { text: "Relevance" })));
      ranked.forEach((r, i) => t.append(el("tr", { style: i < k ? "" : "opacity:.4" }, el("td", { text: i + 1 }), el("td", { text: r.d[0] }), el("td", { text: r.s.toFixed(2) }))));
      ret.append(t);
      prompt.append(el("div", { class: "out mono", style: "font-size:12px", text: `Answer the question using ONLY the sources below. Cite the source. If the answer is not in the sources, say so.\n\n${top.map((r, i) => `[${i + 1}] ${r.d[0]}: ${r.d[1]}`).join("\n")}\n\nQuestion: ${q}` }));
      const sentences = top.flatMap((r) => r.d[1].split(/(?<=\.)\s+/).map((s) => ({ s, src: r.d[0], rs: r.s })));
      const ss = H.tfidf(sentences.map((x) => x.s)).score(q);
      const best = sentences.map((x, i) => ({ ...x, sc: ss[i] })).sort((a, b) => b.sc - a.sc)[0];
      if (!best || top[0].s < 0.12 || best.sc < 0.15) ans.append(el("div", { class: "out", text: "I couldn't find this in the provided documents. You may want to ask HR directly." }), el("span", { class: "pill warn", text: "Honest “not found”" }));
      else ans.append(el("div", { class: "out" }, el("div", { text: best.s }), el("div", { style: "font-size:13px;color:var(--muted);margin-top:6px", text: `Source: ${best.src}` })), el("span", { class: "pill good", text: "Grounded in your documents" }));
    }
    qi.addEventListener("input", paint);
    root.append(el("div", { class: "w" },
      H.hint("A fictional company handbook of 8 policies. Ask a question (or pick one), and follow the pipeline: <b>retrieve → build the prompt → answer</b>. Retrieval here is a real keyword-weighting search (TF-IDF), computed live."),
      el("div", { class: "row" }, ...["How much is a hotel night reimbursed in Paris?", "How many days can I work from home?", "Can I take the plane for a 3 hour trip?", "What is my training budget?", "What is the CEO's salary?"].map((q) => el("button", { class: "btn small", type: "button", text: q, onclick: () => { qi.value = q; paint(); } }))),
      qi,
      el("div", { class: "row" }, H.slider({ label: "Passages retrieved (k)", min: 1, max: 4, value: k, onInput: (v) => { k = v; paint(); } }).node, H.toggle("Retrieval on", on, (v) => { on = v; paint(); }).node),
      H.lab("1 · Retrieve"), ret, H.lab("2 · Prompt sent to the model"), prompt, H.lab("3 · Answer"), ans,
      H.hint("Step 3 is simulated by picking the most relevant sentence from the retrieved passages; a real model would write a fluent answer from the same material.")));
    paint();
  },
});

/* ---------------- Day 12 · Chunking & vector search ---------------- */
const LONG = "Northwind Backup protects files on laptops and servers. Backups run automatically every night at 2 am. You can also start a manual backup from the tray icon. Each backup is encrypted with AES-256 before it leaves your device. Encryption keys stay in your company vault and are never stored by Northwind. Deleted files are kept for 90 days in the recycle area. After 90 days they are permanently erased. To restore a file, open the web console, pick a date, and select the files you need. Restores of more than 50 GB are shipped on an encrypted drive within 48 hours. The Starter plan includes 1 TB of storage for up to 10 devices. The Business plan includes 10 TB and unlimited devices. Extra storage costs 8 euros per TB per month. Support is available by chat from 8 am to 8 pm, Monday to Friday. Business customers also get a phone line for urgent incidents. Our status page shows live incidents and maintenance windows. Planned maintenance happens on the first Sunday of each month.";
const CQ = [
  ["How long are deleted files kept?", "Deleted files are kept for 90 days in the recycle area."],
  ["How much does extra storage cost?", "Extra storage costs 8 euros per TB per month."],
  ["Does Northwind store my encryption keys?", "Encryption keys stay in your company vault and are never stored by Northwind."],
  ["When does planned maintenance happen?", "Planned maintenance happens on the first Sunday of each month."],
];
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
    let size = 40, ov = 0, qi = 0;
    const words = LONG.split(/\s+/);
    const vis = el("div", { class: "out", style: "font-size:14px;line-height:1.9" }), stats = el("div", { class: "stats" }), verdict = el("div");
    function chunks() { const step = Math.max(1, Math.round(size * (1 - ov / 100))), out = []; for (let i = 0; i < words.length; i += step) { out.push([i, Math.min(words.length, i + size)]); if (i + size >= words.length) break; } return out; }
    function paint() {
      const cs = chunks(), texts = cs.map(([a, b]) => words.slice(a, b).join(" "));
      const [q, ansS] = CQ[qi], scores = H.tfidf(texts).score(q), best = scores.indexOf(Math.max(...scores));
      const aw = ansS.split(/\s+/).length, start = words.findIndex((_, i) => words.slice(i, i + aw).join(" ") === ansS), end = start + aw;
      const [ba, bb] = cs[best], contains = ba <= start && bb >= end, partial = !contains && bb > start && ba < end;
      vis.innerHTML = "";
      const colors = ["#dfe7f5", "#dcece4"];
      cs.forEach(([a, b], i) => {
        const isBest = i === best;
        vis.append(el("span", { style: `background:${isBest ? "var(--gold-soft)" : colors[i % 2]};border-radius:6px;padding:3px 5px;margin:2px;display:inline;${isBest ? "outline:2px solid var(--gold)" : ""}`, title: `chunk ${i + 1} · score ${scores[i].toFixed(2)}` },
          el("b", { style: "font-size:11px;color:var(--muted);margin-right:4px", text: `#${i + 1}` }), ...words.slice(a, b).map((w, j) => { const idx = a + j; return el("span", { style: idx >= start && idx < end ? "text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:2px" : "", text: w + " " }); })));
      });
      const prec = contains ? aw / (bb - ba) : 0;
      stats.innerHTML = "";
      stats.append(H.stat("Chunks", cs.length), H.stat("Best chunk", "#" + (best + 1)), H.stat("Answer share of chunk", contains ? Math.round(prec * 100) + "%" : "–"));
      verdict.innerHTML = "";
      verdict.append(!contains && partial ? el("span", { class: "pill bad", text: "Answer cut in half: the retrieved chunk only has part of it" }) : !contains ? el("span", { class: "pill bad", text: "Wrong chunk retrieved: the answer is elsewhere" }) : prec < 0.2 ? el("span", { class: "pill warn", text: "Found, but diluted: mostly noise around the answer" }) : el("span", { class: "pill good", text: "Clean hit: the answer is in a focused chunk" }));
    }
    root.append(el("div", { class: "w" },
      H.hint("A product FAQ cut into chunks (alternating colours). The underlined sentence is the true answer; the gold chunk is what search retrieves. Change size and overlap and watch the hit break or recover."),
      el("select", { onchange: (e) => { qi = +e.target.value; paint(); } }, ...CQ.map(([q], i) => el("option", { value: i, text: q }))),
      el("div", { class: "row" }, H.slider({ label: "Chunk size (words)", min: 6, max: 160, value: size, onInput: (v) => { size = v; paint(); } }).node, H.slider({ label: "Overlap", min: 0, max: 60, step: 5, value: ov, fmt: (v) => v + "%", onInput: (v) => { ov = v; paint(); } }).node),
      verdict, stats, vis,
      H.hint("Scores come from a real keyword-based similarity (TF-IDF) standing in for embeddings, computed live. Try size 6 vs 160, then 30 with 0% vs 30% overlap.")));
    paint();
  },
});
})();
