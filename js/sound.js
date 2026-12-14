// Sleigh bells for the home page, synthesized with the Web Audio API (no audio files).
// - a light ambient track: a soft jingle every few seconds
// - jingles while the tree spins, faster and louder the faster it turns
// Browsers only allow sound after a user gesture, so audio starts on the first click, drag or key.
window.Sound = (() => {
  const KEY = "aiadvent-sound";
  const AC = window.AudioContext || window.webkitAudioContext;
  let on = (() => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } })();
  let ctx = null, master = null, noise = null, active = true, timer = null, acc = 0, lastSpin = 0;
  const btn = () => document.getElementById("sound");

  function setup() {
    if (ctx || !AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    // Small room: a convolver fed with a generated, decaying noise impulse.
    const verb = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.28;
    master.connect(ctx.destination); master.connect(verb); verb.connect(wet); wet.connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  // One small bell: inharmonic partials that ring briefly, plus a tiny metallic "chik".
  function bell(t, vol, pan) {
    const f = 2500 + Math.random() * 1500;
    const out = ctx.createGain(); out.gain.value = vol;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); out.connect(p); p.connect(master); } else out.connect(master);
    [[1, 1, 0.32], [2.32, 0.55, 0.2], [4.25, 0.3, 0.12], [6.63, 0.16, 0.08]].forEach(([ratio, amp, dec]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f * ratio;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dec + 0.02);
    });
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    n.buffer = noise; bp.type = "bandpass"; bp.frequency.value = 7000; bp.Q.value = 1.2;
    ng.gain.setValueAtTime(0.5, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.08);
  }
  // A shake: a cluster of bells, bunched at the start like a real sleigh bell.
  function shake(t, n, spread, vol, pan) {
    for (let i = 0; i < n; i++) bell(t + Math.pow(Math.random(), 1.6) * spread, vol * (0.5 + Math.random() * 0.5), pan + (Math.random() - 0.5) * 0.4);
  }

  const playing = () => on && active && ctx && ctx.state === "running" && !document.hidden;
  function ambient() {
    clearTimeout(timer);
    if (!on || !active) return;
    timer = setTimeout(() => {
      if (playing()) {
        const t = ctx.currentTime + 0.05, pan = Math.random() * 1.2 - 0.6;
        if (Math.random() < 0.25) for (let k = 0; k < 4; k++) shake(t + k * 0.42, 4 + Math.floor(Math.random() * 4), 0.18, 0.05, pan); // a little sleigh rhythm
        else shake(t, 5 + Math.floor(Math.random() * 8), 0.3, 0.06, pan);
      }
      ambient();
    }, 2200 + Math.random() * 3300);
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
    ambient();
  }
  function toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
    paint();
    if (on) { start().then(() => ctx && shake(ctx.currentTime + 0.02, 8, 0.25, 0.12, 0)); }
    else { clearTimeout(timer); if (ctx) ctx.suspend(); }
  }

  // Called by the tree every frame with its angular speed (radians per second).
  function spin(speed) {
    const now = performance.now(), dt = Math.min(0.1, (now - lastSpin) / 1000);
    lastSpin = now;
    if (!playing()) return;
    const s = speed - 0.6; // ignore the slow automatic rotation
    if (s <= 0) { acc = 0; return; }
    acc += Math.min(28, s * 7) * dt; // bells per second
    while (acc >= 1) { acc -= 1; bell(ctx.currentTime + Math.random() * 0.02, Math.min(0.2, 0.05 + s * 0.03), Math.random() * 0.8 - 0.4); }
  }

  // Ambient only on the home page (not while a day is open).
  function setActive(v) { active = v; v ? ambient() : clearTimeout(timer); }

  function init() {
    const b = btn();
    if (!AC) { if (b) b.hidden = true; return; }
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
