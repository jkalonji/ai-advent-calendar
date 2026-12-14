// 3D Christmas tree for the home page. A canvas draws the tree; the 24 baubles are real
// <button>s positioned on top, so they stay clickable, focusable and readable by screen readers.
// No dependencies: a tiny hand-rolled perspective projection.
window.Tree3D = (() => {
  const TAU = Math.PI * 2;
  const GOLDEN = 2.399963;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = 0.4;    // base radius, as a fraction of the tree height
  const TOP = 0.05; // y of the tip (world y goes down: 0 = top of the scene, 1 = base)
  const F = 2.8;    // perspective strength (bigger = flatter)
  const radius = (y) => R * Math.max(0, (y - TOP) / (1 - TOP));
  const rand = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

  // Static scene, deterministic.
  const GREENS = ["#2d6a4f", "#40916c", "#52a37c", "#74b49b", "#a8d5ba"];
  const NEEDLES = 3718; // dense foliage
  const needles = Array.from({ length: NEEDLES }, (_, i) => {
    const y = TOP + Math.sqrt((i + 0.5) / NEEDLES) * (1 - TOP);
    return { y, th: i * GOLDEN, k: 0.5 + 0.5 * Math.sqrt(rand(i)), c: GREENS[Math.floor(rand(i + 7) * GREENS.length)], a: 0.55 + 0.45 * rand(i + 3) };
  });
  const needlesByColor = GREENS.map((c) => needles.filter((n) => n.c === c));
  // Garland: a 6.5-turn spiral. Lights are placed by distance along the wire, so the gap between
  // them grows only gently from top to bottom (from the 2nd loop's spacing to the 4th loop's).
  const lights = (() => {
    const TURNS = 6.5, GAP_TOP = 0.028, GAP_BOTTOM = 0.055, STEPS = 4000;
    const at = (t) => { const y = 0.12 + t * 0.84, th = t * TAU * TURNS, r = radius(y) * 1.03; return { y, th, x: r * Math.sin(th), z: r * Math.cos(th) }; };
    const pts = [at(0)], len = [0];
    for (let i = 1; i <= STEPS; i++) { const p = at(i / STEPS), q = pts[i - 1]; pts.push(p); len.push(len[i - 1] + Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)); }
    const total = len[STEPS], out = [];
    for (let d = 0, j = 0; d <= total; d += GAP_TOP + (GAP_BOTTOM - GAP_TOP) * (d / total)) {
      while (len[j] < d) j++;
      out.push({ y: pts[j].y, th: pts[j].th, tw: rand(out.length + 99) * TAU });
    }
    return out;
  })();
  const flakes = Array.from({ length: 110 }, (_, i) => ({
    th: rand(i + 3) * TAU, r: 0.15 + rand(i + 5) * 0.95, y: rand(i + 11) * 1.4 - 0.3, v: 0.02 + rand(i + 13) * 0.035, s: 0.6 + rand(i + 17),
  }));
  // Day 1 hangs at the bottom, day 24 near the star.
  const place = (n) => { const y = 0.94 - ((n - 1) / 23) * 0.7; return { y, th: n * GOLDEN + 0.7, r: radius(y) + 0.03 }; };

  function mount(stage, onOpen) {
    const canvas = document.createElement("canvas");
    canvas.className = "tree-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const layer = document.createElement("div");
    layer.className = "tree-layer";
    stage.append(canvas, layer);
    const ctx = canvas.getContext("2d");

    let W = 0, Hh = 0, unit = 1, cx = 0, cy = 0;
    let yaw = 0, pitch = 0.16, vel = 0, target = null, lastInteract = -1e9, paused = false, last = 0;
    let drag = null, moved = 0, lastYaw = 0;
    let cy0 = 1, sy0 = 0, cp = 1, sp = 0;
    const orns = new Map();

    function project(x, y, z) {
      const x1 = x * cy0 + z * sy0, z1 = -x * sy0 + z * cy0, yc = y - 0.5;
      const y2 = yc * cp - z1 * sp, z2 = yc * sp + z1 * cp;
      const p = F / (F + z2);
      return { x: cx + x1 * unit * p, y: cy + y2 * unit * p, p };
    }

    function resize() {
      const b = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = b.width; Hh = b.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr);
      canvas.style.width = W + "px"; canvas.style.height = Hh + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      unit = Math.min(Hh * 0.8, W * 1.3);
      cx = W / 2; cy = Hh / 2 + unit * 0.02;
    }

    function dot(x, y, s) { ctx.fillRect(x - s / 2, y - s / 2, s, s); }

    function drawPass(front, time, k) {
      for (let c = 0; c < GREENS.length; c++) {
        ctx.fillStyle = GREENS[c];
        for (const n of needlesByColor[c]) {
          const d = (1 + Math.cos(n.th + yaw)) / 2; // 0 = facing us, 1 = behind
          if ((d < 0.5) !== front) continue;
          const r = radius(n.y) * n.k;
          const P = project(r * Math.sin(n.th), n.y, r * Math.cos(n.th));
          ctx.globalAlpha = n.a * (1 - 0.65 * d) * (0.7 + 0.3 * n.k);
          dot(P.x, P.y, 2.8 * P.p * k);
        }
      }
      ctx.fillStyle = "#ffd98a";
      for (const l of lights) {
        const d = (1 + Math.cos(l.th + yaw)) / 2;
        if ((d < 0.5) !== front) continue;
        const r = radius(l.y) * 1.03;
        const P = project(r * Math.sin(l.th), l.y, r * Math.cos(l.th));
        const tw = REDUCE ? 0.85 : 0.55 + 0.45 * Math.sin(time * 2.2 + l.tw);
        const a = Math.min(1, 1.6 * tw * (1 - 0.75 * d)); // garland intensity: +60%
        ctx.globalAlpha = a * 0.22;
        ctx.beginPath(); ctx.arc(P.x, P.y, 4.2 * P.p * k, 0, TAU); ctx.fill(); // soft halo
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(P.x, P.y, 1.7 * P.p * k, 0, TAU); ctx.fill();
      }
    }

    // The star's glow (shadowBlur) is expensive: draw it once into a sprite, redraw only on resize.
    let starSprite = null, starKey = "";
    function makeStar(size, blur, dpr) {
      const pad = Math.ceil(blur * 2), half = Math.ceil(size + pad), c = document.createElement("canvas");
      c.width = c.height = Math.ceil(half * 2 * dpr);
      const g = c.getContext("2d");
      g.scale(dpr, dpr); g.translate(half, half);
      g.shadowColor = "rgba(255, 210, 120, 0.85)"; g.shadowBlur = blur * dpr;
      g.fillStyle = "#f4cf72";
      g.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? size * 0.42 : size, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      g.closePath(); g.fill();
      return { c, half };
    }
    function drawStar(k) {
      const S = project(0, TOP - 0.035, 0);
      const size = 0.04 * unit * S.p, dpr = Math.min(2, window.devicePixelRatio || 1);
      const key = `${size.toFixed(1)}|${k.toFixed(3)}|${dpr}`;
      if (key !== starKey) { starSprite = makeStar(size, 26 * k, dpr); starKey = key; }
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(S.x, S.y);
      ctx.scale(0.25 + 0.75 * Math.abs(Math.cos(yaw)), 1);
      ctx.drawImage(starSprite.c, -starSprite.half, -starSprite.half, starSprite.half * 2, starSprite.half * 2);
      ctx.restore();
    }

    function draw(time, dt) {
      const k = unit / 620;
      ctx.clearRect(0, 0, W, Hh);
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(cx, cy + unit * 0.1, 0, cx, cy + unit * 0.1, unit * 0.7);
      g.addColorStop(0, "rgba(116, 180, 155, 0.10)"); g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      // ground: a ring of snow
      ctx.fillStyle = "#e9eef5";
      for (let i = 0; i < 160; i++) {
        const th = (i / 160) * TAU, rr = R * (1.12 + 0.1 * rand(i + 300));
        const P = project(rr * Math.sin(th), 1.0, rr * Math.cos(th));
        ctx.globalAlpha = 0.08 + 0.2 * (1 - (1 + Math.cos(th + yaw)) / 2);
        dot(P.x, P.y, 1.6 * P.p * k);
      }
      drawPass(false, time, k);
      drawStar(k);
      drawPass(true, time, k);
      // snow, falling in the same 3D space as the tree
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        if (!REDUCE) { f.y += f.v * dt; if (f.y > 1.05) f.y = -0.3; }
        const P = project(f.r * Math.sin(f.th), f.y, f.r * Math.cos(f.th));
        ctx.globalAlpha = 0.25 + 0.35 * (1 - (1 + Math.cos(f.th + yaw)) / 2);
        ctx.beginPath(); ctx.arc(P.x, P.y, f.s * 1.1 * P.p * k, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // baubles
      for (const o of orns.values()) {
        const P = project(o.r * Math.sin(o.th), o.y, o.r * Math.cos(o.th));
        const d = (1 + Math.cos(o.th + yaw)) / 2;
        const s = clamp(P.p * k * (1 - 0.22 * d), 0.62, 1.4);
        o.el.style.transform = `translate(${P.x.toFixed(1)}px, ${P.y.toFixed(1)}px) scale(${s.toFixed(3)})`;
        // Everything below forces a style recalculation: write it only when it changes.
        const st = o.st || (o.st = {}), sv = s.toFixed(2), op = (1 - 0.68 * d).toFixed(2), z = 10 + Math.round((1 - d) * 40) * 2, back = d > 0.6;
        if (st.sv !== sv) { o.el.style.setProperty("--s", sv); st.sv = sv; }
        if (st.op !== op) { o.el.style.opacity = op; st.op = op; }
        if (st.z !== z) { o.el.style.zIndex = String(z); st.z = z; }
        if (st.back !== back) { o.el.classList.toggle("back", back); st.back = back; }
      }
    }

    function frame(t) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
      last = t;
      if (paused || document.hidden || !stage.offsetParent) return;
      if (target != null) {
        const d = wrap(target - yaw);
        yaw += d * Math.min(1, dt * 5);
        if (Math.abs(d) < 0.002) target = null;
      } else if (!drag) {
        yaw += vel * dt;
        vel *= Math.pow(0.06, dt);
        if (Math.abs(vel) < 0.01) vel = 0;
        if (!REDUCE && !vel && t - lastInteract > 3500) yaw += 0.11 * dt;
      }
      if (api.onSpin && dt) api.onSpin(Math.abs(wrap(yaw - lastYaw)) / dt);
      lastYaw = yaw;
      cy0 = Math.cos(yaw); sy0 = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
      draw(t / 1000, dt);
    }

    // Interaction: drag to turn (and tilt, with a mouse), arrow keys, focus brings a bauble to the front.
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType === "touch" };
      moved = 0; target = null; vel = 0; lastInteract = performance.now();
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now();
      moved += Math.abs(dx) + Math.abs(dy);
      const dyaw = -dx * 0.0075;
      yaw += dyaw;
      vel = dyaw / Math.max(0.008, (now - drag.t) / 1000);
      if (!drag.touch) pitch = clamp(pitch + dy * 0.004, -0.12, 0.55);
      drag.x = e.clientX; drag.y = e.clientY; drag.t = now; lastInteract = now;
      if (moved > 6) stage.classList.add("dragging");
    });
    const end = () => {
      if (!drag) return;
      if (performance.now() - drag.t > 80) vel = 0;
      drag = null; lastInteract = performance.now();
      stage.classList.remove("dragging");
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    stage.addEventListener("keydown", (e) => {
      moved = 0;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        target = (target ?? yaw) + (e.key === "ArrowLeft" ? 0.5 : -0.5);
        lastInteract = performance.now();
      }
    });

    new ResizeObserver(resize).observe(stage);
    resize();
    requestAnimationFrame(frame);

    function update(items) {
      for (const it of items) {
        let o = orns.get(it.n);
        if (!o) {
          const el = document.createElement("button");
          const ball = document.createElement("span"); ball.className = "ball"; ball.textContent = it.n;
          const tip = document.createElement("span"); tip.className = "tip";
          el.append(ball, tip);
          o = { el, tip, ...place(it.n) };
          el.addEventListener("click", () => { if (moved <= 6 && !el.classList.contains("locked")) onOpen(it.n); });
          el.addEventListener("focus", () => {
            if (el.matches(":focus-visible")) { target = Math.PI - o.th; lastInteract = performance.now() + 4000; }
          });
          orns.set(it.n, o);
          layer.append(el);
        }
        o.el.className = ["orn", it.locked && "locked", it.visited && "visited", it.today && "today"].filter(Boolean).join(" ");
        o.el.style.setProperty("--accent", it.color);
        o.el.setAttribute("aria-label", it.aria);
        o.tip.innerHTML = "";
        const b = document.createElement("b"); b.textContent = it.title;
        const m = document.createElement("small"); m.textContent = it.meta;
        o.tip.append(b, m);
      }
    }

    // onSpin(radiansPerSecond) is called every frame: the sound module listens to it.
    const api = {
      update,
      onSpin: null,
      pause(v) { paused = v; },
      face(n) { const o = place(n); yaw = lastYaw = Math.PI - o.th; },
    };
    return api;
  }

  return { mount };
})();
