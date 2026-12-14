// Santa's sleigh bells for the home page, synthesized with the Web Audio API (no audio files).
// - ambient: now and then a sleigh passes by, bells shaking in a trotting rhythm, from one side to the other
// - spinning the tree shakes the bells in rhythm: the faster it turns, the faster and louder
// Each "shake" (a strap of ~20 bells hit at once, pellets rattling inside) is rendered once at start-up
// with an OfflineAudioContext, then simply replayed: cheap, even when spinning fast.
// Browsers only allow sound after a user gesture, so audio starts on the first click, drag or key.
window.Sound = (() => {
  const KEY = "aiadvent-sound";
  const AC = window.AudioContext || window.webkitAudioContext;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let on = (() => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } })();
  let ctx = null, master = null, shakes = [], active = true, timer = null, acc = 0, lastSpin = 0, rendering = null;
  const btn = () => document.getElementById("sound");
  const rnd = (a, b) => a + Math.random() * (b - a);

  // One bell of the strap: slightly detuned partials (the shimmer), a pellet that rattles 3 times,
  // and a short metallic sizzle.
  function ringBell(c, dest, noise, t, f, vol, pan) {
    const out = c.createGain(), p = c.createStereoPanner();
    p.pan.value = pan; out.connect(p); p.connect(dest);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    let tt = t, a = vol;
    for (let k = 0; k < 3; k++) { // pellet rattle
      g.gain.linearRampToValueAtTime(a, tt + 0.002);
      g.gain.exponentialRampToValueAtTime(a * 0.3, tt + rnd(0.02, 0.035));
      tt += rnd(0.022, 0.045); a *= 0.55;
    }
    g.gain.exponentialRampToValueAtTime(0.0001, tt + rnd(0.45, 0.75));
    g.connect(out);
    [[1, 1], [1.006, 0.55], [2.41, 0.42], [3.88, 0.26], [5.62, 0.16]].forEach(([ratio, amp]) => {
      const o = c.createOscillator(), og = c.createGain();
      o.frequency.value = f * ratio; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t); o.stop(tt + 0.8);
    });
    const n = c.createBufferSource(), hp = c.createBiquadFilter(), ng = c.createGain();
    n.buffer = noise; hp.type = "highpass"; hp.frequency.value = 5200;
    ng.gain.setValueAtTime(vol * 0.9, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + rnd(0.07, 0.12));
    n.connect(hp); hp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.15);
  }

  async function renderShakes() {
    const sr = ctx.sampleRate, out = [];
    for (let v = 0; v < 6; v++) {
      const c = new OAC(2, Math.floor(sr * 1.3), sr);
      const noise = c.createBuffer(1, Math.floor(sr * 0.15), sr), nd = noise.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const bus = c.createGain(); bus.connect(c.destination);
      const N = 18 + Math.floor(Math.random() * 10);
      for (let i = 0; i < N; i++) ringBell(c, bus, noise, 0.005 + Math.pow(Math.random(), 2.2) * 0.11, rnd(1700, 4000), rnd(0.06, 0.12), rnd(-0.5, 0.5));
      const buf = await c.startRendering();
      let peak = 0; for (let ch = 0; ch < 2; ch++) for (const x of buf.getChannelData(ch)) peak = Math.max(peak, Math.abs(x));
      if (peak > 0) for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= 0.9 / peak; }
      out.push(buf);
    }
    shakes = out;
  }

  function setup() {
    if (ctx || !AC || !OAC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8;
    // Snowy outdoor space: a convolver fed with a generated, decaying noise impulse.
    const verb = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5); }
    verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    master.connect(ctx.destination); master.connect(verb); verb.connect(wet); wet.connect(ctx.destination);
    rendering = renderShakes();
  }

  function play(t, vol, pan) {
    if (!shakes.length) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
    src.buffer = shakes[Math.floor(Math.random() * shakes.length)];
    src.playbackRate.value = rnd(0.94, 1.06);
    g.gain.value = vol; p.pan.value = Math.max(-1, Math.min(1, pan));
    src.connect(g); g.connect(p); p.connect(master); src.start(t);
  }

  // A sleigh passing by: a trotting rhythm (short-long, short-long), swelling in and out, left to right.
  function sleighPass() {
    const dur = rnd(4, 6), dir = Math.random() < 0.5 ? 1 : -1, t0 = ctx.currentTime + 0.05;
    let t = 0, k = 0;
    while (t < dur) {
      const x = t / dur, env = Math.pow(Math.sin(Math.PI * x), 1.5);
      play(t0 + t + rnd(-0.01, 0.01), 0.22 * env * (k % 2 ? 1 : 0.7), dir * (-0.8 + 1.6 * x));
      t += k % 2 ? 0.27 : 0.16; k++;
    }
    return dur;
  }

  const playing = () => on && active && ctx && ctx.state === "running" && !document.hidden;
  function ambient(first) {
    clearTimeout(timer);
    if (!on || !active) return;
    timer = setTimeout(() => {
      const dur = playing() && shakes.length ? sleighPass() : 0;
      timer = null; setTimeout(() => ambient(), dur * 1000);
    }, first ? 1200 : rnd(6000, 11000));
  }

  function paint() {
    const b = btn(); if (!b) return;
    b.setAttribute("aria-pressed", String(on));
    b.querySelector(".ic").textContent = on ? "🔔" : "🔕";
    b.querySelector(".tx").textContent = on ? "Sound on" : "Sound off";
    b.title = on ? "Mute the sleigh bells" : "Play the sleigh bells";
  }
  async function start() {
    setup();
    if (!ctx) return;
    if (ctx.state !== "running") { try { await ctx.resume(); } catch {} }
    await rendering;
    ambient(true);
  }
  function toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
    paint();
    if (on) start().then(() => { if (ctx) { const t = ctx.currentTime + 0.02; play(t, 0.3, 0); play(t + 0.16, 0.22, 0); } });
    else { clearTimeout(timer); if (ctx) ctx.suspend(); }
  }

  // Called by the tree every frame with its angular speed (radians per second).
  function spin(speed) {
    const now = performance.now(), dt = Math.min(0.1, (now - lastSpin) / 1000);
    lastSpin = now;
    if (!playing()) return;
    const s = speed - 0.6; // ignore the slow automatic rotation
    if (s <= 0) { acc = 0.6; return; } // the next spin starts with a shake almost at once
    acc += Math.min(9, 1.5 + s * 1.6) * dt; // shakes per second, like a faster and faster trot
    if (acc >= 1) { acc -= 1; play(ctx.currentTime + 0.01, Math.min(0.38, 0.1 + s * 0.05), rnd(-0.3, 0.3)); }
  }

  // Ambient only on the home page (not while a day is open).
  function setActive(v) { active = v; v ? ambient() : clearTimeout(timer); }

  function init() {
    const b = btn();
    if (!AC || !OAC) { if (b) b.hidden = true; return; }
    if (b) b.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    paint();
    const unlock = (e) => {
      if (b && b.contains(e.target)) return; // the button handles itself
      window.removeEventListener("pointerdown", unlock, true); window.removeEventListener("keydown", unlock, true);
      if (on) start();
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", () => { if (!ctx || !on) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  }

  return { init, spin, setActive };
})();
