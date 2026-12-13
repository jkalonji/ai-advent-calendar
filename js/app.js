// Calendar shell: unlock rules, door grid, day page, routing.
(() => {
  const REPO = "jkalonji/ai-advent-calendar"; // change here if you rename the repo
  const BRANCH = "main";
  const YEAR = 2026;
  const OPEN_AT_LAUNCH = 14; // days 1..14 are open from the start, then one door per day
  const ACTS = [
    { name: "Foundations", from: 1, to: 6, color: "#2c4f8a", soft: "#dfe7f5" },
    { name: "Reliable answers", from: 7, to: 12, color: "#1f5a45", soft: "#dcece4" },
    { name: "Agents", from: 13, to: 20, color: "#b3263a", soft: "#f6dfe2" },
    { name: "Under the hood", from: 21, to: 24, color: "#8a5a14", soft: "#f4e6cf" },
  ];
  const ORDER = [7, 15, 1, 22, 10, 18, 3, 24, 12, 5, 20, 9, 14, 2, 17, 8, 23, 11, 6, 19, 4, 13, 21, 16];
  const WIDE = new Set([1, 6, 11, 14, 19, 24]);
  const TALL = new Set([]);

  const params = new URLSearchParams(location.search);
  const PREVIEW = params.get("preview") === "all";
  const parisDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const iso = (n) => `${YEAR}-12-${String(n).padStart(2, "0")}`;
  const isOpen = (n) => PREVIEW || n <= OPEN_AT_LAUNCH || parisDate() >= iso(n);
  const todayN = () => { const d = parisDate(); return d.startsWith(`${YEAR}-12-`) ? +d.slice(8) : 0; };
  const daysUntil = (n) => Math.round((Date.parse(iso(n)) - Date.parse(parisDate())) / 864e5);
  const act = (n) => ACTS.find((a) => n >= a.from && n <= a.to);
  const store = {
    get() { try { return JSON.parse(localStorage.getItem("aiadvent-visited") || "[]"); } catch { return []; } },
    add(n) { try { const s = new Set(store.get()); s.add(n); localStorage.setItem("aiadvent-visited", JSON.stringify([...s])); } catch {} },
  };
  const byN = (n) => window.DAYS.find((d) => d.n === n);
  const nbFile = (d) => `day${String(d.n).padStart(2, "0")}-${d.slug}.ipynb`;
  const siteBase = () => location.origin + location.pathname;

  function renderGrid() {
    const grid = document.getElementById("grid");
    grid.innerHTML = "";
    const visited = new Set(store.get());
    const today = todayN();
    let open = 0;
    for (const n of ORDER) {
      const d = byN(n), a = act(n), ok = isOpen(n);
      if (ok) open++;
      const cls = ["door", WIDE.has(n) && "wide", TALL.has(n) && "tall", !ok && "locked", ok && visited.has(n) && "visited", ok && n === today && "today"].filter(Boolean).join(" ");
      const left = daysUntil(n);
      const door = H.el("button", { class: cls, style: `--accent:${a.color}`, "aria-label": ok ? `Day ${n}: ${d.title}` : `Day ${n}, opens December ${n}`, onclick: () => ok && openDay(n, true) },
        n === today && ok ? H.el("span", { class: "ribbon", text: "New today" }) : null,
        H.el("span", { class: "num", text: n }),
        H.el("span", {},
          H.el("div", { class: "lbl", text: ok ? d.title : "🔒 Locked" }),
          H.el("div", { class: "meta", text: ok ? (visited.has(n) ? "✓ opened" : a.name) : left === 1 ? "Opens tomorrow" : `Opens Dec ${n} · in ${left} days` })));
      grid.append(door);
    }
    document.getElementById("count").textContent = `${open} / 24`;
  }

  function renderActs() {
    const box = document.getElementById("acts");
    box.innerHTML = "";
    ACTS.forEach((a) => box.append(H.el("span", {}, H.el("i", { style: `background:${a.color}` }), `${a.name} · days ${a.from}–${a.to}`)));
  }

  function openDay(n, push) {
    const d = byN(n);
    const view = document.getElementById("day");
    if (!d) return;
    const a = act(n);
    view.style.setProperty("--accent", a.color);
    view.style.setProperty("--accent-soft", a.soft);
    view.innerHTML = "";
    if (!isOpen(n)) {
      view.append(bar(n), H.el("article", {}, H.el("span", { class: "chip", text: `Day ${n}` }), H.el("h2", { class: "dtitle", text: "Not yet!" }),
        H.el("p", { class: "tagline", text: `This door opens on December ${n}. Come back then. In the meantime, the open doors are waiting for you.` }),
        H.el("button", { class: "btn primary", onclick: closeDay, text: "← Back to the calendar" })));
      show(view, n, push);
      return;
    }
    store.add(n);
    const widgetBox = H.el("div");
    const colab = `https://colab.research.google.com/github/${REPO}/blob/${BRANCH}/notebooks/${nbFile(d)}`;
    const gh = `https://github.com/${REPO}/blob/${BRANCH}/notebooks/${nbFile(d)}`;
    const prev = [...Array(n - 1).keys()].map((i) => i + 1).reverse().find(isOpen);
    const next = n < 24 && isOpen(n + 1) ? n + 1 : null;
    view.append(bar(n), H.el("article", {},
      H.el("span", { class: "chip", text: `Day ${n} · ${a.name}` }),
      H.el("h2", { class: "dtitle", text: d.title }),
      H.el("p", { class: "tagline", text: d.tagline }),
      H.el("section", { class: "sec" }, H.el("h3", { text: "What it is" }), ...d.what.map((p) => H.el("p", { html: p }))),
      H.el("section", { class: "sec" }, H.el("h3", { text: "Why it matters" }), H.el("div", { class: "why" }, ...d.why.map((p) => H.el("p", { html: p })))),
      H.el("section", { class: "sec" }, H.el("h3", { text: "Play with it" }), widgetBox),
      H.el("div", { class: "takeaway", text: d.takeaway }),
      H.el("section", { class: "sec" }, H.el("h3", { text: "Go hands-on" }),
        H.el("div", { class: "nb" },
          H.el("h4", { text: d.notebook.title }),
          H.el("ol", {}, H.el("li", { html: `<b>No model needed:</b> ${d.notebook.part1}` }), H.el("li", { html: `<b>With a real model (optional):</b> ${d.notebook.part2}` })),
          H.el("div", { class: "actions" },
            H.el("a", { class: "btn", href: colab, target: "_blank", rel: "noopener", text: "Open in Google Colab ↗" }),
            H.el("a", { class: "btn ghost", href: gh, target: "_blank", rel: "noopener", text: "View on GitHub" })),
          H.el("div", { style: "font-size:13px;color:#aab4c4", text: "Free, runs in your browser with a Google account. Part 1 works everywhere, even offline in Jupyter." }))),
      H.el("div", { class: "daynav" },
        H.el("button", { class: "btn", disabled: !prev, onclick: () => prev && openDay(prev, true), text: prev ? `← Day ${prev}` : "←" }),
        H.el("a", { class: "btn", target: "_blank", rel: "noopener", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(siteBase() + "?day=" + n)}`, text: "Share on LinkedIn" }),
        H.el("button", { class: "btn", disabled: !next, onclick: () => next && openDay(next, true), text: next ? `Day ${next} →` : n < 24 ? `Day ${n + 1} opens Dec ${n + 1}` : "🎄 That's all!" })),
      H.el("p", { class: "sign", html: `The AI Advent Calendar, by <b>Jérémie Kalonji</b>.` })));
    try { d.widget(widgetBox); } catch (e) { widgetBox.append(H.el("div", { class: "w", text: "This playground failed to load: " + e.message })); console.error(e); }
    show(view, n, push);
  }

  function bar(n) {
    return H.el("div", { class: "bar" }, H.el("div", { class: "in" },
      H.el("button", { class: "btn small", onclick: closeDay, text: "← Calendar" }),
      H.el("span", { style: "font-size:13px;color:var(--muted);font-weight:600", text: `Day ${n} of 24` })));
  }
  function show(view, n, push) {
    view.classList.add("open");
    view.scrollTop = 0;
    document.body.style.overflow = "hidden";
    document.title = `Day ${n}: ${byN(n).title} · The AI Advent Calendar`;
    if (push) history.pushState({ day: n }, "", `?day=${n}${PREVIEW ? "&preview=all" : ""}`);
  }
  function closeDay(push = true) {
    const view = document.getElementById("day");
    view.classList.remove("open");
    view.innerHTML = "";
    document.body.style.overflow = "";
    document.title = "The AI Advent Calendar · 24 days, 24 AI concepts · Jérémie Kalonji";
    if (push !== false) history.pushState({}, "", location.pathname + (PREVIEW ? "?preview=all" : ""));
    renderGrid();
  }
  window.addEventListener("popstate", () => { const n = +new URLSearchParams(location.search).get("day"); n ? openDay(n, false) : closeDay(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("day").classList.contains("open")) closeDay(); });

  renderActs();
  renderGrid();
  const start = +params.get("day");
  if (start >= 1 && start <= 24) openDay(start, false);
})();
