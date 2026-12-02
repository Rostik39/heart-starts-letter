(function () {
  "use strict";

  const L = window.LETTER || {};
  const TEXT = L.text || "";
  const $ = (id) => document.getElementById(id);

  const audio = $("voice");
  const playBtn = $("play");
  const statusEl = $("status");
  const fill = $("fill");
  const bar = $("bar");
  const elapsedEl = $("elapsed");
  const totalEl = $("total");
  const typedEl = $("typed");
  const restEl = $("rest");
  const body = $("letter-body");
  const signoff = $("signoff");

  // Word positions in the text: [{start, end}]
  const words = [];
  TEXT.replace(/\S+/g, (m, i) => { words.push({ start: i, end: i + m.length }); return m; });

  let timings = Array.isArray(L.timings) && L.timings.length ? L.timings : null;
  let useAudio = !!L.audio;
  let fakeTime = 0;          // used when there is no audio file
  let fakePlaying = false;
  let lastTick = 0;
  let raf = 0;

  const fallbackDuration = () => TEXT.length / (L.fallbackSpeed || 16);
  const duration = () => (useAudio && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : fallbackDuration());
  const now = () => (useAudio ? audio.currentTime : fakeTime);
  const playing = () => (useAudio ? !audio.paused && !audio.ended : fakePlaying);

  function fmt(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  // How many characters should be visible at time t
  function charsAt(t) {
    const d = duration();
    if (t >= d - 0.05) return TEXT.length;
    if (!timings) return Math.floor((t / d) * TEXT.length);

    // k = number of words whose start time has passed
    let k = 0;
    while (k < timings.length && timings[k] <= t) k++;
    if (k === 0) return 0;
    const w = words[Math.min(k - 1, words.length - 1)];
    const from = k >= 2 ? words[k - 2].end : 0;
    const next = k < timings.length ? timings[k] : d;
    const typeFor = Math.max(0.08, Math.min(0.35, next - timings[k - 1]));
    const frac = Math.min(1, (t - timings[k - 1]) / typeFor);
    const n = from + Math.round(frac * (w.end - from));
    return k >= words.length && frac >= 1 ? TEXT.length : n;
  }

  function render() {
    const t = now();
    const n = charsAt(t);
    typedEl.textContent = TEXT.slice(0, n);
    restEl.textContent = TEXT.slice(n);
    const done = n >= TEXT.length;
    body.classList.toggle("done", done);
    signoff.classList.toggle("show", done);
    fill.style.width = Math.min(100, (t / duration()) * 100) + "%";
    elapsedEl.textContent = fmt(t);
    totalEl.textContent = fmt(duration());
  }

  function setUI() {
    const p = playing();
    playBtn.classList.toggle("is-playing", p);
    playBtn.setAttribute("aria-label", p ? "Поставить письмо на паузу" : "Включить письмо");
    const t = now();
    if (p) statusEl.textContent = "Слушаем…";
    else if (t >= duration() - 0.05) statusEl.textContent = "Включи ещё раз, когда соскучишься";
    else if (t > 0) statusEl.textContent = "Пауза. Нажми play, чтобы слушать дальше";
    else statusEl.textContent = "Нажми на play и слушай, пока я пишу тебе";
  }

  function loop(ts) {
    if (!useAudio && fakePlaying) {
      fakeTime = Math.min(fallbackDuration(), fakeTime + (ts - lastTick) / 1000);
      lastTick = ts;
      if (fakeTime >= fallbackDuration()) { fakePlaying = false; setUI(); }
    }
    render();
    if (playing()) raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    lastTick = performance.now();
    raf = requestAnimationFrame(loop);
    setUI();
  }

  function toggle() {
    if (useAudio) {
      if (playing()) { audio.pause(); return; }
      if (audio.ended || audio.currentTime >= duration() - 0.05) audio.currentTime = 0;
      audio.play().catch(() => { switchToFallback(); toggle(); });
    } else {
      if (fakePlaying) { fakePlaying = false; setUI(); render(); return; }
      if (fakeTime >= fallbackDuration()) fakeTime = 0;
      fakePlaying = true;
      start();
    }
  }

  function switchToFallback() {
    if (!useAudio) return;
    useAudio = false;
    timings = null; // timings belong to the recording
    render(); setUI();
  }

  function seek(e) {
    const r = bar.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width));
    const t = Math.min(x * duration(), duration() - 0.01);
    if (useAudio) audio.currentTime = t; else fakeTime = t;
    render(); setUI();
  }

  // ── Wire up ──
  if (useAudio) {
    audio.src = L.audio;
    audio.addEventListener("loadedmetadata", () => { render(); setUI(); });
    audio.addEventListener("play", start);
    audio.addEventListener("pause", () => { render(); setUI(); });
    audio.addEventListener("ended", () => { render(); setUI(); });
    audio.addEventListener("seeked", render);
    audio.addEventListener("error", switchToFallback);
  }
  playBtn.addEventListener("click", toggle);
  bar.addEventListener("click", seek);
  render(); setUI();

  // ── Gentle reveal on scroll ──
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // ── Sync tool: open index.html?sync ──
  if (new URLSearchParams(location.search).has("sync")) {
    const panel = $("sync"), startBtn = $("sync-start"), tap = $("sync-tap"), info = $("sync-info"), out = $("sync-out");
    panel.classList.add("on");
    let marks = [];
    const show = () => {
      const next = words[marks.length];
      info.textContent = marks.length + " / " + words.length + " слов" + (next ? '. Дальше: «' + TEXT.slice(next.start, next.end) + '»' : ". Готово!");
      out.value = "timings: " + JSON.stringify(marks.map((t) => Math.round(t * 100) / 100)) + ",";
    };
    const mark = () => {
      if (tap.disabled || marks.length >= words.length) return;
      marks.push(audio.currentTime);
      show();
      if (marks.length >= words.length) {
        tap.disabled = true;
        info.textContent += " Скопируй строку ниже в letter.js (вместо timings: null) и перезагрузи страницу без ?sync.";
      }
    };
    startBtn.addEventListener("click", () => {
      if (!useAudio) { info.textContent = "Сначала добавь запись (audio/voice.mp3) и перезагрузи страницу."; return; }
      marks = []; timings = null; tap.disabled = false; show();
      audio.currentTime = 0; audio.play();
      tap.focus();
    });
    tap.addEventListener("click", mark);
    document.addEventListener("keydown", (e) => {
      if (e.code !== "Space" || tap.disabled || e.repeat) return;
      if (e.target === tap) return; // the button's own click handles it
      e.preventDefault(); mark();
    });
    show();
  }
})();
