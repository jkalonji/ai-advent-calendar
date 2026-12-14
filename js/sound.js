// Background music on the home page: "Winter's Quiet Hush" (first 53 s), looped with a crossfade,
// only while the tree is on screen. Web Audio is used instead of <audio loop> so the loop has no gap.
// Browsers only allow sound after a user gesture, so it starts on the first click, drag or key.
window.Sound = (() => {
  const KEY = "aiadvent-sound";
  const SRC = "assets/music.mp3";
  const VOLUME = 0.45, XFADE = 2.5, FADE = 1.2; // seconds
  const AC = window.AudioContext || window.webkitAudioContext;
  let on = (() => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } })();
  let ctx = null, master = null, buffer = null, loading = null, active = true, unlocked = false;
  let nextAt = 0, timer = null, voices = [];
  const btn = () => document.getElementById("sound");

  function load() {
    if (loading) return loading;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    loading = fetch(SRC).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((a) => new Promise((ok, ko) => ctx.decodeAudioData(a, ok, ko)))
      .then((b) => { buffer = b; })
      .catch(() => { const b = btn(); if (b) b.hidden = true; });
    return loading;
  }

  // One pass of the track, fading in and out; the next pass starts XFADE seconds before this one ends.
  function voice(t) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), L = buffer.duration;
    src.buffer = buffer;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + XFADE);
    g.gain.setValueAtTime(1, t + L - XFADE); g.gain.linearRampToValueAtTime(0, t + L);
    src.connect(g); g.connect(master); src.start(t); src.stop(t + L);
    voices.push(src); src.onended = () => { voices = voices.filter((v) => v !== src); };
    return t + L - XFADE;
  }
  function schedule() {
    clearTimeout(timer);
    while (nextAt < ctx.currentTime + 1) nextAt = voice(Math.max(nextAt, ctx.currentTime + 0.05));
    timer = setTimeout(schedule, 500);
  }

  const shouldPlay = () => on && active && unlocked && !document.hidden;
  async function sync() {
    if (!AC) return;
    if (shouldPlay()) {
      await load();
      if (!buffer || !shouldPlay()) return;
      if (ctx.state !== "running") { try { await ctx.resume(); } catch {} }
      if (!voices.length) { nextAt = 0; schedule(); }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE);
    } else if (ctx && ctx.state === "running") {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      setTimeout(() => { if (!shouldPlay()) { clearTimeout(timer); voices.forEach((v) => v.stop()); voices = []; ctx.suspend(); } }, 550);
    }
  }

  function paint() {
    const b = btn(); if (!b) return;
    b.setAttribute("aria-pressed", String(on));
    b.querySelector(".ic").textContent = on ? "🔊" : "🔇";
    b.querySelector(".tx").textContent = on ? "Music on" : "Music off";
    b.title = on ? "Mute the music" : "Play the music";
  }
  function toggle() {
    on = !on; unlocked = true;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
    paint(); sync();
  }

  // Music only on the home page (not while a day is open).
  function setActive(v) { active = v; sync(); }

  function init() {
    const b = btn();
    if (!AC) { if (b) b.hidden = true; return; }
    if (b) b.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    paint();
    const unlock = (e) => {
      if (b && b.contains(e.target)) return; // the button handles itself
      window.removeEventListener("pointerdown", unlock, true); window.removeEventListener("keydown", unlock, true);
      unlocked = true; sync();
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", sync);
  }

  return { init, setActive };
})();
