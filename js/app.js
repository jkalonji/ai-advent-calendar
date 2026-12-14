// Calendar shell: unlock rules, door grid, day page, routing.
(() => {
  const REPO = "jkalonji/ai-advent-calendar"; // change here if you rename the repo
  const BRANCH = "main";
  const YEAR = 2026;
  const OPEN_AT_LAUNCH = 14; // days 1..14 are open from the start, then one gift per day
  const ACTS = [
    { name: "Foundations", from: 1, to: 6, color: "#1d3461", soft: "#dfe6f2" },
    { name: "Reliable answers", from: 7, to: 12, color: "#1b4d3e", soft: "#e2eee7" },
    { name: "Agents", from: 13, to: 20, color: "#b3263a", soft: "#f6dfe2" },
    { name: "Under the hood", from: 21, to: 24, color: "#9a6f12", soft: "#f8eccb" },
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

  function items() {
    const visited = new Set(store.get()), today = todayN();
    return Array.from({ length: 24 }, (_, i) => {
      const n = i + 1, d = byN(n), a = act(n), ok = isOpen(n), left = daysUntil(n);
      return {
        n, color: a.color, locked: !ok, visited: ok && visited.has(n), today: ok && n === today,
        title: ok ? d.title : `Day ${n}`,
        meta: ok ? (n === today ? "New today" : visited.has(n) ? "✓ opened" : a.name) : left === 1 ? "Opens tomorrow" : `Opens Dec ${n} · in ${left} days`,
        aria: ok ? `Day ${n}: ${d.title}` : `Day ${n}, opens December ${n}`,
      };
    });
  }

  function renderGrid(list) {
    const grid = document.getElementById("grid");
    grid.innerHTML = "";
    const byNum = new Map(list.map((it) => [it.n, it]));
    for (const n of ORDER) {
      const it = byNum.get(n);
      const cls = ["door", WIDE.has(n) && "wide", TALL.has(n) && "tall", it.locked && "locked", it.visited && "visited", it.today && "today"].filter(Boolean).join(" ");
      grid.append(H.el("button", { class: cls, style: `--accent:${it.color}`, "aria-label": it.aria, onclick: () => !it.locked && openDay(n, true) },
        it.today ? H.el("span", { class: "ribbon", text: "New today" }) : null,
        H.el("span", { class: "num", text: n }),
        H.el("span", {}, H.el("div", { class: "lbl", text: it.locked ? "Locked" : it.title }), H.el("div", { class: "meta", text: it.meta }))));
    }
  }

  let tree = null;
  function render() {
    const list = items();
    if (!tree) {
      tree = Tree3D.mount(document.getElementById("stage"), (n) => openDay(n, true));
      tree.onSpin = (s) => Sound.spin(s);
      const focus = list.find((it) => it.today) || [...list].reverse().find((it) => !it.locked);
      if (focus) tree.face(focus.n);
    }
    tree.update(list);
    renderGrid(list);
    document.getElementById("count").textContent = `${list.filter((it) => !it.locked).length} / 24`;
  }

  function setView(v) {
    document.body.dataset.view = v;
    document.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === v));
    try { localStorage.setItem("aiadvent-view", v); } catch {}
  }
  document.querySelectorAll(".switch button").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  setView((() => { try { return localStorage.getItem("aiadvent-view") || "tree"; } catch { return "tree"; } })());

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
        H.el("p", { class: "tagline", text: `This gift opens on December ${n}. Come back then. In the meantime, the open gifts are waiting for you.` }),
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
      analogy(n),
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
      resources(n),
      H.el("div", { class: "daynav" },
        H.el("button", { class: "btn", disabled: !prev, onclick: () => prev && openDay(prev, true), text: prev ? `← Day ${prev}` : "←" }),
        H.el("a", { class: "btn", target: "_blank", rel: "noopener", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(siteBase() + "?day=" + n)}`, text: "Share on LinkedIn" }),
        H.el("button", { class: "btn", disabled: !next, onclick: () => next && openDay(next, true), text: next ? `Day ${next} →` : n < 24 ? `Day ${n + 1} opens Dec ${n + 1}` : "🎄 That's all!" })),
      H.el("p", { class: "sign", html: `The AI Advent Calendar, by <b>Jérémie Kalonji</b>.` })));
    try { d.widget(widgetBox); } catch (e) { widgetBox.append(H.el("div", { class: "w", text: "This playground failed to load: " + e.message })); console.error(e); }
    show(view, n, push);
  }

  function analogy(n) {
    const a = (window.ANALOGIES || {})[n];
    if (!a) return null;
    return H.el("section", { class: "sec" }, H.el("h3", { text: "In everyday terms" }),
      H.el("div", { class: "analogy" }, H.el("h4", { text: a.title }), H.el("p", { html: a.text })));
  }

  function resources(n) {
    const r = (window.RESOURCES || {})[n];
    if (!r) return null;
    const ext = { target: "_blank", rel: "noopener" };
    const group = (label, items) => items && items.length ? H.el("div", { class: "rgroup" }, H.el("div", { class: "rlabel", text: label }), ...items) : null;
    const videos = (r.videos || []).map((v) => H.el("a", { class: "rvideo", href: `https://www.youtube.com/watch?v=${v.id}`, ...ext },
      H.el("span", { class: "thumb" }, H.el("img", { src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, alt: "", loading: "lazy", width: 320, height: 180 }), H.el("span", { class: "play", "aria-hidden": "true" })),
      H.el("span", { class: "rbody" }, H.el("b", { text: v.title }), H.el("small", { text: `${v.by} · YouTube` }), H.el("span", { class: "rnote", text: v.note }))));
    const papers = (r.papers || []).map((p) => H.el("a", { class: "ritem", href: p.url, ...ext },
      H.el("span", { class: "rkind", text: "Paper" }),
      H.el("span", { class: "rbody" }, H.el("b", { text: p.title }), H.el("small", { text: `${p.authors}, ${p.year} · open access` }), H.el("span", { class: "rnote", text: p.note }))));
    const explore = (r.explore || []).map((x) => H.el("a", { class: "ritem", href: x.url, ...ext },
      H.el("span", { class: "rkind", text: x.kind || "Interactive" }),
      H.el("span", { class: "rbody" }, H.el("b", { text: x.title }), H.el("small", { text: x.by }), H.el("span", { class: "rnote", text: x.note }))));
    return H.el("section", { class: "sec resources" }, H.el("h3", { text: "Resources" }),
      group("Watch", videos), group("Read", papers), group("Explore", explore));
  }

  function bar(n) {
    return H.el("div", { class: "bar" }, H.el("div", { class: "in" },
      H.el("button", { class: "btn small", onclick: closeDay, text: "← Calendar" }),
      H.el("span", { style: "font-size:13px;color:var(--muted);font-weight:600", text: `Day ${n} of 24` })));
  }
  function show(view, n, push) {
    view.classList.add("open");
    tree && tree.pause(true);
    Sound.setActive(false);
    document.getElementById("home").inert = true;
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
    tree && tree.pause(false);
    Sound.setActive(true);
    document.getElementById("home").inert = false;
    render();
  }
  window.addEventListener("popstate", () => { const n = +new URLSearchParams(location.search).get("day"); n ? openDay(n, false) : closeDay(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("day").classList.contains("open")) closeDay(); });

  Sound.init();
  renderActs();
  render();
  const start = +params.get("day");
  if (start >= 1 && start <= 24) openDay(start, false);
})();
