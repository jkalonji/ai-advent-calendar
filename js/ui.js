// Small UI toolkit shared by all widgets. No dependencies, fully deterministic.
window.DAYS = [];
const H = {
  el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.setAttribute("style", v);
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  },
  hint(text) { return H.el("p", { class: "hint", html: text }); },
  lab(text) { return H.el("div", { class: "lab", text }); },
  slider({ label, min, max, step = 1, value, fmt = (v) => v, onInput }) {
    const v = H.el("span", { class: "v" });
    const input = H.el("input", { type: "range", min, max, step, value, "aria-label": label });
    const node = H.el("label", { class: "ctl" }, H.el("span", {}, label + " ", v), input);
    const upd = () => { v.textContent = fmt(+input.value); onInput && onInput(+input.value); };
    input.addEventListener("input", upd);
    v.textContent = fmt(+value);
    return { node, input, get: () => +input.value, set: (x) => { input.value = x; upd(); } };
  },
  seg(options, value, onChange) {
    const node = H.el("div", { class: "seg", role: "group" });
    let cur = value;
    const btns = options.map(([val, text]) => {
      const b = H.el("button", { type: "button", text, onclick: () => { cur = val; paint(); onChange(val); } });
      node.append(b); return [val, b];
    });
    const paint = () => btns.forEach(([val, b]) => { b.classList.toggle("on", val === cur); b.setAttribute("aria-pressed", val === cur); });
    paint();
    return { node, get: () => cur, set: (v) => { cur = v; paint(); } };
  },
  toggle(label, checked, onChange) {
    const input = H.el("input", { type: "checkbox" });
    input.checked = !!checked;
    input.addEventListener("change", () => onChange(input.checked));
    return { node: H.el("label", { class: "toggle" }, input, label), get: () => input.checked };
  },
  // items: [{label, p, cls}] — p in [0,1]; scale: max value for full width
  bars(container, items, { scale, fmt } = {}) {
    container.innerHTML = "";
    const max = scale || Math.max(...items.map((i) => i.p), 1e-9);
    const box = H.el("div", { class: "bars" });
    for (const it of items) {
      box.append(H.el("div", { class: "b " + (it.cls || "") },
        H.el("span", { class: "t", title: it.label, text: it.label }),
        H.el("span", { class: "track" }, H.el("span", { class: "fill", style: `display:block;width:${Math.max(0, Math.min(100, (it.p / max) * 100)).toFixed(1)}%` })),
        H.el("span", { class: "p", text: fmt ? fmt(it.p) : H.pct(it.p) })));
    }
    container.append(box);
  },
  // ---- Live-model helpers ----
  // A prompt box. Ctrl/Cmd+Enter calls onSubmit.
  prompt({ placeholder = "", rows = 3, value = "", onSubmit } = {}) {
    const ta = H.el("textarea", { rows, placeholder, class: "prompt" });
    ta.value = value;
    ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && onSubmit) { e.preventDefault(); onSubmit(); } });
    return ta;
  },
  // A button that runs an async job, shows a busy state, and reports errors next to itself.
  // need: optional () => string|null — a reason to refuse (e.g. "Write a prompt first").
  action(label, job, { primary = true, need } = {}) {
    const btn = H.el("button", { class: "btn" + (primary ? " primary" : ""), type: "button", text: label });
    const err = H.el("span", { class: "llm-err", role: "status" });
    let busy = false;
    const trigger = async () => {
      if (busy) return;
      err.textContent = "";
      const why = need && need();
      if (why) { err.textContent = why; return; }
      busy = true; btn.disabled = true; btn.classList.add("busy"); btn.textContent = "Thinking…";
      try { await job(); } catch (e) { err.textContent = e.message || String(e); console.error(e); }
      finally { busy = false; btn.disabled = false; btn.classList.remove("busy"); btn.textContent = label; }
    };
    btn.addEventListener("click", trigger);
    return { node: H.el("div", { class: "row llm-row" }, btn, err), trigger, err };
  },
  // Model text, always rendered as text (never as HTML).
  reply(text, extra = "") { return H.el("div", { class: "out reply", style: extra, text: text || "(empty answer)" }); },
  live() { return H.el("span", { class: "live", title: "Answers come from a real model, called live", text: `● Live · ${window.LLM ? LLM.MODEL : "model"}` }); },
  // Parse JSON from a model answer, tolerating a ```json fence.
  parseJSON(s) { return JSON.parse(String(s).trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "")); },
  stat(k, n) { return H.el("div", { class: "stat" }, H.el("span", { class: "k", text: k }), H.el("span", { class: "n", text: n })); },
  pct(p) { return p >= 0.995 ? "100%" : p < 0.001 ? "<0.1%" : (p * 100).toFixed(p < 0.1 ? 1 : 0) + "%"; },
  softmax(logits, T = 1) {
    const t = Math.max(T, 1e-4);
    const m = Math.max(...logits.map((l) => l / t));
    const e = logits.map((l) => Math.exp(l / t - m));
    const s = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / s);
  },
  entropy(p) { return -p.reduce((a, x) => a + (x > 0 ? x * Math.log(x) : 0), 0); },
  rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  // inverse-CDF sampling over items already sorted by probability (desc)
  pick(probs, u) { let c = 0; for (let i = 0; i < probs.length; i++) { c += probs[i]; if (u < c) return i; } return probs.length - 1; },
  fmtNum(n, d = 1) { return n >= 1e9 ? (n / 1e9).toFixed(d) + "B" : n >= 1e6 ? (n / 1e6).toFixed(d) + "M" : n >= 1e3 ? (n / 1e3).toFixed(d) + "K" : String(Math.round(n)); },
  gb(bytes) { return (bytes / 1e9).toFixed(bytes / 1e9 < 10 ? 1 : 0) + " GB"; },
  // Tiny TF-IDF engine used by the retrieval days (real, deterministic)
  words(s) { return (s.toLowerCase().match(/[a-z0-9€$%]+/g) || []).filter((w) => !H.STOP.has(w)).map(H.stem); },
  stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w; },
  STOP: new Set("a an the of to in on for and or is are was were be been it its this that with as at by from can do does did i my we our you your me how what when which who whom will would should could there their they them if not no yes may per than then so any all".split(" ")),
  tfidf(docs) {
    const toks = docs.map(H.words), df = {};
    toks.forEach((t) => new Set(t).forEach((w) => (df[w] = (df[w] || 0) + 1)));
    const N = docs.length, idf = (w) => Math.log((N + 1) / ((df[w] || 0) + 1)) + 1;
    const vec = (t) => { const v = {}; t.forEach((w) => (v[w] = (v[w] || 0) + 1)); let n = 0; for (const w in v) { v[w] *= idf(w); n += v[w] ** 2; } n = Math.sqrt(n) || 1; for (const w in v) v[w] /= n; return v; };
    const dv = toks.map(vec);
    return { score(q) { const qv = vec(H.words(q)); return dv.map((d) => { let s = 0; for (const w in qv) if (d[w]) s += qv[w] * d[w]; return s; }); } };
  },
};
