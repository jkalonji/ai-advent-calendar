// Days 1–6 · Foundations
(() => {
const { el } = H;

/* ---------------- Day 1 · Tokens ---------------- */
const COMMON = new Set(("the of and to a in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first been call who its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world meeting model data email team report please send summary language customer price help today tomorrow next week thanks hello question file document project client company budget review agent tool call sales plan update draft let check bill cloud cost token words letters many how count strawberry " +
  "le la les de des un une et est pour que qui dans en du au pas ce il elle nous vous je on sur avec par plus se ne").split(" "));
const PIECES = new Set(("straw berry token tok izer ization iz believ able ible ation ations tion tions ment ments ness ing ings ed er ers est ly ity ous ive ize ise ful less al ent ant ence ance ary ory un re pre dis inter trans con com pro sub over under out up down auto micro super multi semi anti non mis " +
  "agent ic ical ally ification ify sum mar ize ly pl an ning sched ule meet ings quar ter ly rev enue fore cast cust omer comp any inv oice deliver able prior it ies kn ow ledge eng ine er ing " +
  "ré dé union ment ments tion ique iques eur euse eurs aire ité ités ance ence ée és er ez ons ont ait aient ais tre dre pren ant ants elle elles ègue gues ation ations prés ent ion ions cour rier compt ab ilité ".trim()).split(/\s+/));
function tokenize(text) {
  const out = [];
  const re = /( ?[A-Za-zÀ-ÿ]+)|( ?\d+)|(\s+)|([^\sA-Za-zÀ-ÿ\d])/g;
  let m;
  while ((m = re.exec(text))) {
    const s = m[0];
    if (m[1]) {
      const lead = s.startsWith(" ") ? " " : "", w = s.trim(), lw = w.toLowerCase();
      if (COMMON.has(lw)) { out.push(s); continue; }
      let i = 0, first = true;
      while (i < w.length) {
        let take = 0;
        for (let L = Math.min(10, w.length - i); L >= 2; L--) if (PIECES.has(w.slice(i, i + L).toLowerCase())) { take = L; break; }
        if (!take) take = /[À-ÿ]/.test(w[i]) ? 1 : Math.min(2, w.length - i);
        out.push((first ? lead : "") + w.slice(i, i + take)); i += take; first = false;
      }
    } else if (m[2]) {
      const lead = s.startsWith(" ") ? " " : "", d = s.trim();
      for (let i = 0; i < d.length; i += 3) out.push((i === 0 ? lead : "") + d.slice(i, i + 3));
    } else if (m[3]) { out.push(s); }
    else { const c = s.codePointAt(0); out.push(s); if (c > 0x2000) out.push("·"); }
  }
  return out;
}
const TOKEN_COLORS = ["#dfe7f5", "#f6dfe2", "#dcece4", "#f6ecd2", "#e9e0f5", "#dff1f3"];

DAYS.push({
  n: 1, slug: "tokens", title: "Tokens",
  tagline: "AI models don't read words. They read tokens, and almost everything (price, limits, quirks) is counted in them.",
  what: [
    "A <b>token</b> is the unit of text a language model reads and writes: usually a word or a piece of a word, sometimes a single character. <code>unbelievable</code> may become <code>un</code> + <code>believ</code> + <code>able</code>.",
    "Before your message reaches the model, a <b>tokenizer</b> cuts it into tokens and turns each one into a number (its ID in a vocabulary of roughly 100,000 to 200,000 entries). The model only ever sees that list of numbers.",
  ],
  why: [
    "Everything you deal with is measured in tokens: usage limits in Claude, API bills, the size of the context window (Day 3). A useful rule of thumb in English: <b>1 token ≈ 4 characters ≈ ¾ of a word</b>.",
    "Other languages often need <b>more tokens for the same idea</b>. The same email in French usually costs more and fills the context faster than in English. Tokens also explain famous quirks: the model doesn't see the letters of <code>strawberry</code>, only a few chunks, which is why counting its r's was hard for so long.",
  ],
  takeaway: "Think in tokens, not words: they are the currency of every AI model.",
  notebook: { title: "Build a tokenizer, then use a real one", part1: "write a tiny Byte-Pair Encoding (BPE) tokenizer from scratch and watch it learn merges on a small corpus.", part2: "compare real tokenizers (GPT-2 and Qwen) on English vs French, numbers and code, and measure the 'language tax'." },
  widget(root) {
    let real = null, overhead = null;
    const outBox = el("div", { class: "out", style: "line-height:2" }), stats = el("div", { class: "stats" });
    const ta = H.prompt({ rows: 3, placeholder: "Type or paste any text: an email, a sentence in your language, an invoice number, some code…", onSubmit: () => count.trigger() });
    function upd() {
      const toks = tokenize(ta.value);
      outBox.innerHTML = "";
      if (!ta.value) outBox.append(el("span", { style: "color:var(--muted)", text: "Your tokens will appear here as you type." }));
      toks.forEach((t, i) => outBox.append(el("span", { class: "tok", style: `background:${TOKEN_COLORS[i % TOKEN_COLORS.length]}`, title: `token #${i + 1}`, text: t.replace(/ /g, "␣") })));
      const words = (ta.value.match(/\S+/g) || []).length;
      stats.innerHTML = "";
      stats.append(H.stat("Tokens (simulated)", toks.length), H.stat(`Tokens (${LLM.MODEL})`, real == null ? "–" : real), H.stat("Characters", ta.value.length), H.stat("Words", words),
        H.stat("Chars / token", real ? (ta.value.length / real).toFixed(1) : toks.length ? (ta.value.length / toks.length).toFixed(1) : "–"));
    }
    // The API reports how many tokens it received (usage.prompt_tokens), chat wrapper included.
    // We measure the wrapper once with a one-character message and subtract it.
    const promptTokens = async (text) => (await LLM.chat({ messages: [{ role: "user", content: text }], max_completion_tokens: 1 })).usage.prompt_tokens;
    const count = H.action("Count with the real tokenizer", async () => {
      const [withText, base] = await Promise.all([promptTokens(ta.value), overhead == null ? promptTokens(".") : Promise.resolve(null)]);
      if (base != null) overhead = base - 1;
      real = Math.max(1, withText - overhead);
      upd();
    }, { need: () => (ta.value.trim() ? null : "Type some text first.") });
    ta.addEventListener("input", () => { real = null; upd(); });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Type anything. Each coloured chip is one token; <code>␣</code> marks a space, which is usually glued to the start of the next word. Try the same sentence in English and in another language, or a long number."),
      ta, count.node, H.lab("What the model receives"), outBox, stats,
      H.hint("<span class=\"sim\">Simulated split</span> The chips come from a simplified tokenizer that imitates real ones: the API counts tokens but doesn't show where it cuts. The <b>real count</b> comes from the live model's own tokenizer. The notebook shows the real cuts.")));
    upd();
  },
});

/* ---------------- Day 2 · Next-token prediction ---------------- */
DAYS.push({
  n: 2, slug: "next-token-prediction", title: "Next-token prediction",
  tagline: "Under the hood, every answer you've ever had from an AI was written one token at a time, by a very well-read guesser.",
  what: [
    "A large language model (LLM) does one thing: given all the text so far, it computes a <b>probability for every token in its vocabulary</b> to come next. One token is chosen, appended to the text, and the whole thing runs again.",
    "A 500-word answer is this loop running about 650 times. There is no separate 'thinking' module and no database lookup in the basic loop: just very good, very fast next-token predictions, learned from huge amounts of text.",
  ],
  why: [
    "It explains most of what surprises people about Claude and its peers. The model is optimised for a <b>plausible</b> continuation, not a <b>verified</b> one: that's why it can sound confident and still be wrong (Day 8).",
    "It also explains why the same prompt can give different answers (the choice among the top tokens involves chance, Day 5), and why the beginning of an answer steers everything after it. Once a token is written, the model builds on it.",
  ],
  takeaway: "One token at a time, each one a probability bet on what comes next.",
  notebook: { title: "Predict the next word, from bigrams to GPT-2", part1: "build a bigram language model from a small corpus, print its next-word probabilities and generate text with it.", part2: "ask GPT-2 for its real top-10 next tokens on your own sentences and generate step by step." },
  widget(root) {
    const SAMPLES = 6;
    let path = [], dist = null;
    const ta = H.prompt({ rows: 2, placeholder: "Start a sentence, e.g. “The meeting has been moved to”", onSubmit: () => sample.trigger() });
    const textBox = el("div", { class: "out" }), barsBox = el("div"), info = el("p", { class: "hint" });
    const text = () => ta.value.trimEnd() + path.join("");
    const glue = (w) => (/^[.,;:!?)'’]/.test(w) ? w : " " + w);
    function paint() {
      textBox.innerHTML = "";
      textBox.append(el("span", { text: ta.value.trimEnd() || "…" }), ...path.map((t) => el("b", { style: "color:var(--accent)", text: t })), el("span", { style: "opacity:.4", text: " ▍" }));
      barsBox.innerHTML = "";
      if (!dist) { barsBox.append(el("p", { class: "hint", text: "Ask the model for its next word to see the candidates." })); return; }
      const box = el("div", { class: "bars" });
      dist.forEach((o) => box.append(el("div", { class: "b", style: "cursor:pointer", title: "Click to pick this word", onclick: () => pick(o.t) },
        el("span", { class: "t", text: o.t }),
        el("span", { class: "track" }, el("span", { class: "fill", style: `display:block;width:${(o.p / dist[0].p) * 100}%` })),
        el("span", { class: "p", text: `${o.n} / ${SAMPLES}` }))));
      barsBox.append(box);
      info.innerHTML = `Step ${path.length + 1}. <b>Click a bar</b> to append that word, then ask again. One answer dominating means the model is sure; a spread means several continuations are plausible.`;
    }
    const ask = () => LLM.chat({
      messages: [{ role: "system", content: "You are a text-continuation engine. The user gives you the beginning of a text. Reply with ONLY the single next word (or punctuation mark) that should follow it. No quotes, no explanation." },
        { role: "user", content: text() }],
      temperature: 1, max_completion_tokens: 300,
    });
    const sample = H.action(`Ask for the next word (${SAMPLES} samples)`, async () => {
      const res = await LLM.pool(Array.from({ length: SAMPLES }, () => ask), SAMPLES);
      const words = res.filter((r) => r.ok).map((r) => (r.value.content.trim().split(/\s+/)[0] || "").replace(/^["“]|["”]$/g, "")).filter(Boolean);
      if (!words.length) throw res.find((r) => !r.ok)?.error || new Error("No answer came back.");
      const counts = {};
      words.forEach((w) => (counts[w] = (counts[w] || 0) + 1));
      dist = Object.entries(counts).map(([t, n]) => ({ t, n, p: n / words.length })).sort((a, b) => b.n - a.n);
      paint();
    }, { need: () => (ta.value.trim() ? null : "Write the beginning of a sentence first.") });
    function pick(w) { path.push(glue(w)); dist = null; paint(); sample.trigger(); }
    ta.addEventListener("input", () => { path = []; dist = null; paint(); });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write the beginning of a sentence. The model is asked for its next word several times, at temperature 1: the bars show how often each word came out. Pick one and keep going, one word at a time."),
      ta, sample.node, textBox, H.lab("Next-word candidates"), barsBox, info,
      el("div", { class: "row" },
        el("button", { class: "btn small", type: "button", text: "Pick the top word", onclick: () => dist && pick(dist[0].t) }),
        el("button", { class: "btn small", type: "button", text: "Reset", onclick: () => { path = []; dist = null; paint(); } })),
      H.hint("<span class=\"sim\">Estimated</span> This API doesn't expose the model's internal probabilities, so we estimate them by sampling. A real model scores all ~200,000 tokens of its vocabulary at every step; it works on tokens, which are often pieces of words. Notice that the model has no idea what's true: it picks what is <b>plausible</b>.")));
    paint();
  },
});

/* ---------------- Day 3 · Context window ---------------- */
DAYS.push({
  n: 3, slug: "context-window", title: "The context window",
  tagline: "The model's working memory for one conversation. What doesn't fit in it simply doesn't exist.",
  what: [
    "The <b>context window</b> is the maximum number of tokens a model can take into account at once. Everything counts: the system prompt, your messages, uploaded files, tool results, and the model's own previous replies.",
    "Frontier models now handle hundreds of thousands of tokens, roughly several novels. But the window is a hard limit, and when a conversation grows past it, something has to go: old messages are dropped or compressed into a summary.",
  ],
  why: [
    "Long chats degrade not because the model 'gets tired' but because the window fills up. Early instructions get compacted or dropped, and even inside the window, details buried in a huge context get less attention than recent ones.",
    "Practical habits follow from that. Start a <b>fresh conversation</b> for a new task. Keep a short written brief and paste it in instead of relying on message #3 of a 200-message thread. And don't upload 40 files when 3 are relevant: more context is not always better context.",
  ],
  takeaway: "Context is a budget: spend it on what the model actually needs.",
  notebook: { title: "Count, budget and trim a conversation", part1: "estimate tokens for messages and documents, then implement two strategies when the window overflows: truncate the oldest messages, or compact them into a summary.", part2: "count tokens with a real tokenizer, find a model's maximum context length, and watch truncation cut a long document." },
  widget(root) {
    const KINDS = { sys: ["System prompt", 600, "#9aa7c0"], rule: ["Your instruction: “Always answer in English, max 5 bullets”", 60, "#c99a2e"], msg: ["Chat message", 400, "#2c4f8a"], email: ["Email thread", 3000, "#1f5a45"], pdf: ["PDF report", 15000, "#b3263a"], code: ["Code file", 5000, "#6a4c93"], sum: ["Summary of older content", 0, "#8a5a14"] };
    let items, win = 32000, mode = "truncate";
    const reset = () => { items = [{ k: "sys" }, { k: "rule" }, { k: "msg" }, { k: "msg" }]; };
    reset();
    const meter = el("div", { class: "meter", style: "height:34px" }), list = el("div"), status = el("div"), stats = el("div", { class: "stats" });
    const fit = () => {
      let live = items.map((it) => ({ ...it, tokens: it.tokens || KINDS[it.k][1], gone: false }));
      const total = () => live.filter((x) => !x.gone).reduce((a, x) => a + x.tokens, 0);
      if (mode === "truncate") { for (let i = 1; i < live.length && total() > win; i++) live[i].gone = true; }
      else {
        let summarized = 0, idx = 1;
        while (total() > win && idx < live.length - 1) { summarized += live[idx].tokens; live[idx].gone = true; idx++; }
        if (summarized) live.splice(idx, 0, { k: "sum", tokens: Math.max(200, Math.round(summarized * 0.06)), from: idx - 1 });
        while (total() > win) { const j = live.findIndex((x, i) => i > 0 && !x.gone && x.k !== "sum"); if (j < 0) break; live[j].gone = true; }
      }
      return live;
    };
    function paint() {
      const live = fit(), used = live.filter((x) => !x.gone).reduce((a, x) => a + x.tokens, 0);
      meter.innerHTML = "";
      live.filter((x) => !x.gone).forEach((x) => meter.append(el("div", { title: `${KINDS[x.k][0]} · ${x.tokens} tokens`, style: `width:${(x.tokens / win) * 100}%;background:${KINDS[x.k][2]};border-right:1px solid #fff` })));
      list.innerHTML = "";
      const t = el("table", { class: "t" }, el("tr", {}, el("th", { text: "In order" }), el("th", { text: "Tokens" }), el("th", { text: "Seen by the model?" })));
      live.forEach((x) => t.append(el("tr", { style: x.gone ? "opacity:.45" : "" }, el("td", {}, el("span", { style: `display:inline-block;width:10px;height:10px;border-radius:3px;background:${KINDS[x.k][2]};margin-right:8px` }), KINDS[x.k][0]), el("td", { text: x.tokens.toLocaleString("en") }),
        el("td", {}, x.gone ? el("span", { class: "pill bad", text: mode === "truncate" ? "dropped" : "folded into summary" }) : el("span", { class: "pill good", text: "yes" })))));
      list.append(t);
      const rule = live.find((x) => x.k === "rule"), sum = live.find((x) => x.k === "sum");
      status.innerHTML = "";
      status.append(el("p", { style: "font-weight:600" }, !rule.gone ? el("span", { class: "good", text: "✓ Your instruction is still in context, word for word." }) : sum ? el("span", { style: "color:#8a5a14", text: "≈ Your instruction survives only as a line in a summary: the gist may stay, the exact wording is gone." }) : el("span", { class: "bad", text: "✗ Your first instruction has fallen out of the window. The model no longer knows about it." })));
      stats.innerHTML = "";
      stats.append(H.stat("Window", win.toLocaleString("en")), H.stat("Used", used.toLocaleString("en")), H.stat("Full", Math.round((used / win) * 100) + "%"));
    }
    const add = (k) => { items.push({ k }); paint(); };
    root.append(el("div", { class: "w" },
      H.hint("Add content to the conversation and watch the window fill up. Then switch the strategy the app uses when it overflows."),
      el("div", { class: "row" }, el("span", { style: "font-weight:600;font-size:13px", text: "Window size" }), H.seg([[8000, "8K"], [32000, "32K"], [200000, "200K"]], win, (v) => { win = v; paint(); }).node,
        el("span", { style: "font-weight:600;font-size:13px", text: "When full" }), H.seg([["truncate", "Drop oldest"], ["compact", "Summarize oldest"]], mode, (v) => { mode = v; paint(); }).node),
      el("div", { class: "row" }, ...[["msg", "+ Message"], ["email", "+ Email thread"], ["code", "+ Code file"], ["pdf", "+ PDF report"]].map(([k, t]) => el("button", { class: "btn small", type: "button", text: t, onclick: () => add(k) })),
        el("button", { class: "btn small", type: "button", text: "Reset", onclick: () => { reset(); paint(); } })),
      meter, stats, status, list,
      H.hint("Token counts are typical orders of magnitude. Real apps use smarter variants of these two strategies, but the trade-off is the same.")));
    paint();
  },
});

/* ---------------- Day 4 · System prompt ---------------- */
DAYS.push({
  n: 4, slug: "system-prompt", title: "The system prompt",
  tagline: "The standing instructions the model reads before your first word. Set them once, benefit in every conversation.",
  what: [
    "A conversation with an LLM is a stack of messages with roles: <b>system</b>, <b>user</b>, <b>assistant</b>. The <b>system prompt</b> sits on top: who the assistant is, what it should do, the tone, the format, what to avoid.",
    "Every AI app has one, even when you don't see it. When you write <b>Project instructions</b> or pick a <b>style</b> in Claude, or a <code>CLAUDE.md</code> file in Claude Code, you are adding standing context that the model reads before your message, every time.",
  ],
  why: [
    "If you start every chat by pasting 'I'm a CFO, be concise, use euros, flag risks first', you are hand-writing a system prompt again and again. Put it in a Project once, and every new conversation starts aligned.",
    "It's also the first lever when an AI tool behaves wrongly for your team. Before blaming the model, look at what it is told before your message arrives. Same model, same question, different system prompt: very different answers.",
  ],
  takeaway: "Set the frame once, reuse it everywhere.",
  notebook: { title: "Messages, roles and chat templates", part1: "build message lists by hand and render them into the raw text a model actually receives (a chat template), special tokens included.", part2: "run a small instruct model (Qwen2.5-0.5B) with different system prompts on the same question and compare." },
  widget(root) {
    const sys = H.prompt({ rows: 3, placeholder: "System prompt, e.g. “You assist the CFO. Be concise. Bullet points only. Lead with risks, then wins.”", onSubmit: () => run.trigger() });
    const user = H.prompt({ rows: 3, placeholder: "Your message, e.g. “Summarize this quarter: revenue €4.2M (+12%), churn 3.1% (was 2.4%), 2 new enterprise clients.”", onSubmit: () => run.trigger() });
    const out = el("div", { class: "cols" });
    const column = (title, s, answer) => el("div", {}, H.lab(title), el("div", { class: "steps" },
      el("div", { class: "step sys" }, el("span", { class: "k", style: "color:var(--muted)", text: "system" }), s ? s : el("i", { style: "color:var(--muted)", text: "(empty: generic default behaviour)" })),
      el("div", { class: "step" }, el("span", { class: "k", style: "color:var(--blue)", text: "assistant" }), H.reply(answer, "margin:6px 0 0;font-size:14px"))));
    const run = H.action("Send to both", async () => {
      const call = (messages) => LLM.chat({ messages, temperature: 0.6, max_completion_tokens: 1200 });
      const [a, b] = await Promise.all([call([{ role: "user", content: user.value }]), call([{ role: "system", content: sys.value }, { role: "user", content: user.value }])]);
      out.replaceChildren(column("Without a system prompt", "", a.content), column("With your system prompt", sys.value, b.content));
    }, { need: () => (!sys.value.trim() ? "Write a system prompt first." : !user.value.trim() ? "Write a user message first." : null) });
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write a system prompt and a user message. The same message is sent twice to the same model: once bare, once with your system prompt on top. Compare the answers."),
      H.lab("System prompt"), sys, H.lab("User message"), user, run.node, out,
      H.hint("Try a persona, a format (“answer only in JSON”), a tone, or a rule (“never give prices”). Then do it for real: put it in a Claude Project's instructions.")));
  },
});

/* ---------------- Day 5 · Temperature & top-p ---------------- */
const NAMES = [["The Daily Grind", 3.0], ["Bean There", 2.6], ["Brew Haven", 2.3], ["Common Grounds", 2.1], ["Espresso Yourself", 1.6], ["Café Lumière", 1.2], ["Mug Life", 0.9], ["The Caffeinated Owl", 0.6], ["Liquid Thoughts", 0.2], ["Purple Spreadsheet", -1.0], ["Wet Gravel", -2.0], ["Banana Tuesday", -2.5]];
DAYS.push({
  n: 5, slug: "temperature-top-p", title: "Temperature & top-p",
  tagline: "Two dials that decide how adventurous the model is when it picks the next token.",
  what: [
    "At each step the model produces probabilities (Day 2). <b>Temperature</b> reshapes them before one is picked: <b>low</b> temperature sharpens the distribution (the favourite almost always wins), <b>high</b> temperature flattens it (long shots get a real chance). At 0, the top token is always chosen.",
    "<b>Top-p</b> (nucleus sampling) then cuts the long tail: it keeps only the smallest set of tokens whose probabilities add up to <i>p</i>, and the pick happens inside that set.",
  ],
  why: [
    "This is why the same prompt gives different answers. For extraction, classification, data cleaning or code, you want <b>low temperature</b>: consistent, repeatable. For brainstorming names or angles, <b>higher temperature</b> gives more variety.",
    "In the Claude app you don't set these: they're fixed for you. Through the API, in automation tools and in most agent frameworks, you do. And if you ever see an automation that 'works one day and not the next', randomness is the first suspect.",
  ],
  takeaway: "Low temperature for reliability, higher for variety, and top-p to keep the nonsense out.",
  notebook: { title: "Sampling from scratch", part1: "implement softmax with temperature, top-k and top-p sampling in NumPy, then sample 1,000 times to see the distributions move.", part2: "generate the same sentence with GPT-2 at different temperatures and top-p values, with a fixed random seed." },
  widget(root) {
    const RUNS = 5;
    let T = 1, P = 1;
    const ta = H.prompt({ rows: 2, placeholder: "A prompt with many possible answers, e.g. “Suggest a name for our new coffee shop. Answer with the name only.”", onSubmit: () => run.trigger() });
    const results = el("div"), rstats = el("div", { class: "stats" }), barsBox = el("div"), stats = el("div", { class: "stats" });
    const tS = H.slider({ label: "Temperature", min: 0, max: 2, step: 0.05, value: T, fmt: (v) => v.toFixed(2), onInput: (v) => { T = v; paint(); } });
    const pS = H.slider({ label: "Top-p", min: 0.1, max: 1, step: 0.01, value: P, fmt: (v) => v.toFixed(2), onInput: (v) => { P = v; paint(); } });
    const run = H.action(`Run it ${RUNS} times`, async () => {
      const t = T, p = P;
      const res = await LLM.pool(Array.from({ length: RUNS }, () => () => LLM.chat({ messages: [{ role: "user", content: ta.value }], temperature: t, top_p: p, max_completion_tokens: 600 })), RUNS);
      const answers = res.map((r) => (r.ok ? r.value.content.trim() : null));
      if (!answers.some((a) => a != null)) throw res[0].error;
      results.replaceChildren(H.lab(`${RUNS} runs of the same prompt · temperature ${t.toFixed(2)} · top-p ${p.toFixed(2)}`),
        el("div", { class: "steps" }, ...answers.map((a, i) => el("div", { class: "step" }, el("span", { class: "k", style: "color:var(--muted)", text: `Run ${i + 1}` }), a == null ? el("i", { class: "bad", text: "failed" }) : el("span", { style: "white-space:pre-wrap", text: a })))));
      const ok = answers.filter((a) => a != null), distinct = new Set(ok.map((a) => a.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim())).size;
      rstats.replaceChildren(H.stat("Distinct answers", `${distinct} / ${ok.length}`), H.stat("Temperature", t.toFixed(2)), H.stat("Top-p", p.toFixed(2)));
    }, { need: () => (ta.value.trim() ? null : "Write a prompt first.") });
    // Illustration: how the two dials reshape a toy distribution (same dials as the live runs).
    function paint() {
      const probs = T === 0 ? NAMES.map((_, i) => (i === 0 ? 1 : 0)) : H.softmax(NAMES.map((n) => n[1]), T);
      let c = 0; const keep = probs.map((p) => { const k = c < P - 1e-9; c += p; return k; });
      const z = probs.reduce((a, p, i) => a + (keep[i] ? p : 0), 0), final = probs.map((p, i) => (keep[i] ? p / z : 0));
      H.bars(barsBox, NAMES.map((n, i) => ({ label: n[0], p: final[i] || probs[i], cls: keep[i] ? "" : "dim" })), { scale: 1 });
      stats.replaceChildren(H.stat("Tokens in play", keep.filter(Boolean).length + " / " + NAMES.length), H.stat("Top choice", H.pct(final[0])));
    }
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write a prompt with many possible answers, set the two dials, and run it several times. Compare temperature 0 with 1.5: how many different answers do you get?"),
      ta,
      el("div", { class: "row" }, ...[["Extraction", 0, 1], ["Default", 1, 1], ["Brainstorm", 1.3, 0.95], ["Chaos", 2, 1]].map(([k, t, p]) => el("button", { class: "btn small", type: "button", text: k, onclick: () => { tS.set(t); pS.set(p); } }))),
      el("div", { class: "row" }, tS.node, pS.node), run.node, rstats, results,
      H.lab("Under the hood: what the dials do to the next-token probabilities"),
      H.hint("<span class=\"sim\">Illustration</span> A toy distribution of coffee-shop names, reshaped by the same dials. Greyed-out candidates are cut by top-p and can never be picked. The API doesn't expose the real probabilities."),
      barsBox, stats,
      H.hint("At very high temperature a reasoning model can drift into odd text: that's the long tail being sampled.")));
    paint();
  },
});

/* ---------------- Day 6 · Perplexity ---------------- */
const SLOTS = [
  { before: "The best way to start a Monday morning is with a cup of", c: [[" coffee", 4.0], [" tea", 3.0], [" hot chocolate", 1.6], [" water", 1.0], [" orange juice", 0.6], [" soup", -0.6], [" motor oil", -1.8], [" gravel", -2.4], [" regret", -2.6], [" thunder", -3.0]] },
  { before: " and", c: [[" a short walk", 2.6], [" a croissant", 2.4], [" a quick plan for the day", 2.2], [" some quiet time", 1.8], [" the news", 1.4], [" ten push-ups", 0.6], [" a pickle", -1.2], [" an accordion", -1.8], [" seven ghosts", -2.4], [" the moon", -2.8]] },
  { before: "", c: [[".", 3.0], [" before opening your inbox.", 2.4], [" in silence.", 1.6], [" with your team.", 1.2], [" on the balcony.", 0.8], [" while it's still quiet.", 0.6], [" underwater.", -1.6], [" backwards.", -2.0], [" for the bees.", -2.4], [" inside a volcano.", -2.8]] },
];
DAYS.push({
  n: 6, slug: "perplexity", title: "Perplexity",
  tagline: "A single number that tells you how surprised a model is by a text, and the go-to health check when you shrink a model.",
  what: [
    "<b>Perplexity</b> measures how well a model predicts a piece of text. For each token, take the probability the model gave it; perplexity is the exponential of the average 'surprise' (negative log-probability) over the text.",
    "Intuitively: a perplexity of <b>5</b> means that on average the model was as uncertain as if it were choosing between 5 equally likely tokens. <b>1</b> means it saw every token coming. Lower is better: the text looked predictable, 'natural', to the model.",
  ],
  why: [
    "It's the standard quality check when you <b>quantize</b> a model (Day 22): you shrink it from 16-bit to 4-bit so it runs on a laptop, then measure perplexity on the same reference text before and after. If it barely moves, you kept the quality. If it jumps, the model will start drifting off topic and rambling.",
    "It also reveals a model's comfort zone: low perplexity on everyday English, high on your niche jargon or a rare language, which is often a hint that RAG (Day 11) or fine-tuning (Day 21) will help.",
  ],
  takeaway: "Perplexity is the model's surprise, in one number: watch it whenever you change or compress a model.",
  notebook: { title: "Compute perplexity by hand, then on GPT-2", part1: "compute perplexity from token probabilities, and compare a bigram model on in-domain vs out-of-domain text.", part2: "measure GPT-2's perplexity on a normal sentence, a shuffled one and a technical one, and see why the number moves." },
  widget(root) {
    // ---- Live part: the same opening, continued at a low and at your temperature ----
    let LT = 1.6;
    const ta = H.prompt({ rows: 2, placeholder: "The opening of a text, e.g. “The best way to start a Monday morning is”", onSubmit: () => run.trigger() });
    const liveOut = el("div", { class: "cols" });
    const lS = H.slider({ label: "Your temperature", min: 0, max: 2, step: 0.05, value: LT, fmt: (v) => v.toFixed(2), onInput: (v) => { LT = v; } });
    const cont = (t) => LLM.chat({ messages: [{ role: "system", content: "Continue the user's text with one or two sentences. Output only the continuation, nothing else." }, { role: "user", content: ta.value }], temperature: t, max_completion_tokens: 700 });
    const run = H.action("Continue it twice", async () => {
      const t = LT, [a, b] = await LLM.pool([() => cont(0.2), () => cont(t)], 2);
      const col = (label, r) => el("div", {}, H.lab(label), r.ok ? H.reply(ta.value.trim() + " " + r.value.content.trim(), "font-size:15px") : el("span", { class: "pill bad", text: r.error.message }));
      liveOut.replaceChildren(col("Temperature 0.20: low surprise", a), col(`Temperature ${t.toFixed(2)}`, b));
    }, { need: () => (ta.value.trim() ? null : "Write the opening of a text first.") });

    // ---- Simulation: perplexity computed from known probabilities ----
    let T = 0.7, focus = 0, seed = 3;
    const sorted = SLOTS.map((s) => s.c);
    const base = sorted.map((c) => H.softmax(c.map((x) => x[1]), 1));
    let us = [];
    const reroll = () => { const r = H.rng(seed * 101); us = SLOTS.map(() => 0.12 + 0.8 * r()); };
    reroll();
    const textBox = el("div", { class: "out", style: "font-size:18px" }), barsBox = el("div"), stats = el("div", { class: "stats" }), verdict = el("p", { style: "font-weight:600;margin:6px 0" });
    const tS = H.slider({ label: "Temperature (how adventurous the sampling is)", min: 0.1, max: 3, step: 0.05, value: T, fmt: (v) => v.toFixed(2), onInput: (v) => { T = v; paint(); } });
    const segF = H.seg([[0, "Next token"], [1, "Token 2"], [2, "Token 3"]], 0, (v) => { focus = v; paint(); });
    function paint() {
      const tempered = sorted.map((c) => H.softmax(c.map((x) => x[1]), T));
      const picks = tempered.map((p, i) => H.pick(p, us[i]));
      const surprise = picks.map((k, i) => -Math.log(base[i][k]));
      const ppl = Math.exp(surprise.reduce((a, b) => a + b, 0) / surprise.length);
      textBox.innerHTML = "";
      textBox.append(el("span", { text: SLOTS[0].before }));
      SLOTS.forEach((s, i) => {
        if (i > 0 && s.before) textBox.append(el("span", { text: s.before }));
        const bits = surprise[i] / Math.LN2;
        const col = bits < 1.5 ? "var(--green-soft)" : bits < 3.5 ? "var(--gold-soft)" : "var(--red-soft)";
        textBox.append(el("span", { style: `background:${col};border-radius:5px;padding:1px 3px;font-weight:600${i === focus ? ";outline:2px solid var(--accent)" : ""}`, title: `model gave it ${H.pct(base[i][picks[i]])}`, text: sorted[i][picks[i]][0] }));
      });
      H.bars(barsBox, sorted[focus].map((x, k) => ({ label: x[0].trim(), p: tempered[focus][k], cls: k === picks[focus] ? "pick" : "" })), { scale: 1 });
      const hes = Math.exp(H.entropy(tempered[focus]));
      stats.innerHTML = "";
      stats.append(H.stat("Perplexity of the text", ppl.toFixed(1)), H.stat("Hesitation right now", "≈ " + hes.toFixed(1) + " tokens"), H.stat("Best possible here", Math.exp(base.reduce((a, b) => a - Math.log(b[0]), 0) / base.length).toFixed(1)));
      verdict.innerHTML = "";
      verdict.append(ppl < 2.5 ? el("span", { class: "good", text: "Low perplexity: sensible, predictable text." }) : ppl < 6 ? el("span", { style: "color:#7a5a10", text: "Medium: still coherent, more creative choices." }) : ppl < 14 ? el("span", { class: "bad", text: "High: the text is drifting away from common sense." }) : el("span", { class: "bad", text: "Very high: the model is producing nonsense from its own point of view." }));
    }
    root.append(el("div", { class: "w" },
      H.live(),
      H.hint("Write the opening of a text. The model continues it twice: at a low temperature, and at yours. Push yours high and see the text drift from the obvious to the odd: that drift is what perplexity puts a number on."),
      ta, el("div", { class: "row" }, lS.node), run.node, liveOut,
      H.lab("Measuring the surprise: perplexity"),
      H.hint("<span class=\"sim\">Simulation</span> Perplexity needs the model's probability for every token, which this API doesn't expose. So here the probabilities are known in advance, and perplexity is computed live from them."),
      H.hint("Slide the temperature to the right: the sampled tokens drift from the obvious to the absurd, and the perplexity of the resulting sentence (measured by the original model) climbs. Colours show the model's surprise at each pick: green = expected, red = shocked."),
      el("div", { class: "row" }, tS.node), textBox, verdict, stats,
      el("div", { class: "row" }, el("span", { style: "font-size:13px;font-weight:600", text: "Show candidates for" }), segF.node, el("button", { class: "btn small", type: "button", text: "🎲 New dice rolls", onclick: () => { seed++; reroll(); paint(); } })),
      barsBox,
      H.hint("“Hesitation right now” is exp(entropy) of the highlighted step: the effective number of tokens the model is choosing between. Words and phrases stand in for sub-word tokens to keep it readable.")));
    paint();
  },
});
})();
