/*
 * The Alert Recognition Test, web app (Platform 2 of 06_SoundGuard_Alert_Test, README_Alert_Test.md section 6).
 * The nine steps: Open -> Language and appearance -> Consent -> Background (5 questions) -> Alert size (Your Apple
 * Watch menu and Fine-tune size) -> Sound check -> Start and How it works -> the test -> Finished, with Your tests
 * (the tests done in this browser: Send by email, Delete, Take the test again).
 * The test (since Dec 2, 2026, as the apps' StudySchedule.make): 5 practice alerts, one of each format in a fixed order
 * (text, pictogram, voice, text + voice, pictogram + voice), each named on screen and followed by feedback; then 50
 * test alerts, 10 per format, all mixed in random order (the format is not named), with a short break before test
 * alerts 11, 21, 31 and 41. No order of formats is dealt any more.
 * The test itself follows SoundGuard Research's iPhone runner (03_SoundGuard_Research/iPhone/PhoneStudy.swift): the same
 * schedule (schedule.js, checked against the Swift code), countdown and Next, Answer, the two questions in random
 * order, practice feedback for 2.5 s, Pause and Stop, the page leaving the screen, and the same log columns
 * (StudyLog.header) with alert_device = "web".
 */
(function () {
  "use strict";

  const SPEC = window.ALERT_TEST_SPEC;
  const TEXTS = window.ALERT_TEST_TEXTS;
  const CFG = window.ALERT_TEST_CONFIG;
  const SCHED = window.AlertSchedule;
  const AV = window.AlertView;

  const LOG_HEADER = ["participant", "block", "format", "theme", "language", "practice", "trial", "hazard",
    "alarm_class", "direction", "alert_time", "screen_dimmed_at_alert", "wake_s",
    "tap_time", "rt_s", "timeout", "hazard_answer", "hazard_correct", "direction_answer",
    "direction_correct", "both_correct", "answer_time", "hazard_option_order",
    "direction_option_order", "voice_start_s", "voice_end_s", "voice_text",
    "answer_device", "phone_hazard_s", "phone_direction_s",
    "alert_device", "phone_alert_ack_s", "answer_total_s"];
  // the lab app's language codes (AppLanguage.rawValue), written in the log's language column as the app does
  const APP_LANG = { en: "en", vi: "vi", zh: "zh-Hans", es: "es-419" };
  const LANG_NAMES = { en: "English", vi: "Tiếng Việt", zh: "简体中文", es: "Español" };
  const COUNTDOWN_S = 3;
  const VOICE_FALLBACK_S = 10;
  const FEEDBACK_MS = 2500;
  const HAZARDS = SCHED.HAZARDS;
  const DIRECTIONS = SCHED.DIRECTIONS;
  // the design (schedule.js = StudySchedule): 5 practice alerts, 50 test alerts, a break after every 10
  const PRACTICE_TOTAL = SCHED.PRACTICE_TOTAL;
  const TESTS_TOTAL = SCHED.TESTS_TOTAL;
  // the appearance the participant chooses at the Language step (Light preselected, config.js theme)
  const DEFAULT_THEME = CFG.theme === "dark" ? "dark" : "light";
  // the alerts are drawn at the chosen watch's size (the Alert size page's menu; No Apple Watch = spec
  // watch_models.default_when_none, Series 10, 11, 12 46 mm) times Fine-tune size (spec watch_models.fine_tune)
  const WM = SPEC.watch_models;
  const SHOWN_MODEL = WM.list.find((m) => m.raw === (WM.default_when_none || WM.shown_at));
  // spec web_alert_size: a standard CSS pixel size, no calibration: 163 CSS px per inch on phones and tablets
  // (iOS points and Android dp are about 1/160 in), 96 on computers (the CSS reference pixel)
  const CSS_PX_PER_INCH = { phone_or_tablet: 163, computer: 96 };
  const FINE = Object.assign({ min: 0.75, max: 1.25, default: 1.0 }, WM.fine_tune || {});
  const STUDY_EMAIL = CFG.studyEmail || (SPEC.results_email && SPEC.results_email.address) || "";

  const app = document.getElementById("app");
  const state = {
    lang: "en",
    background: {},
    qIndex: 0,
    model: SHOWN_MODEL,   // spec watch model the alerts are drawn at
    watchChoice: "none",  // the menu: "none" (No Apple Watch) or a model's raw value
    fine: FINE.default,   // Fine-tune size (1 = 100%)
    theme: DEFAULT_THEME,
    size: null,
    soundOK: false,
    // Preview alerts on the Alert size page: times opened, alerts shown, voice phrases played (study_info alert_preview)
    preview: { opened: 0, views: 0, voice_plays: 0 },
    previewAt: null,
  };

  // ------------------------------------------------------------------------------------------------ words

  function fmt(s, args) {
    let i = 0;
    return s.replace(/%(%|d|ld|@|s)/g, (m, c) => (c === "%" ? "%" : String(args[i++])));
  }

  // the one wording of every shared screen (spec participant_texts, keys as the iPhone app's), then the lab app's
  // words (Localization.swift), then the web's own (tools/web_texts.json)
  const SHARED = (SPEC.participant_texts && SPEC.participant_texts.texts) || {};

  /** A word in the chosen language; English when not translated. */
  function T(key, ...args) {
    const entry = SHARED[key] || TEXTS.app[key] || TEXTS.web[key];
    if (!entry) return key;
    const s = entry[state.lang] || entry.en || key;
    return args.length ? fmt(s, args) : s;
  }

  /** A spec text {en, vi, ...} in the chosen language (English until translated). */
  function P(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || "";
  }

  function hazardLabel(h) {
    if (h === "intellicone") return "INTELLICONE";
    if (h === "sonoblaster") return "SONOBLASTER";
    if (h === "trafficguard") return "TRAFFIC GUARD";
    return T(`hud.name.${h}`);
  }

  const DIR_KEY = { moving_toward: "toward", moving_away: "away", constant_distance: "same" };
  function directionWords(d) {
    return T(`hud.direction.${DIR_KEY[d]}`).replace(/\n/g, state.lang === "zh" ? "" : " ");
  }

  function formatLabel(raw) {
    const f = SPEC.formats.find((x) => x.raw === raw);
    return f ? P(f.label) : raw;
  }

  /** The voice phrase as the app speaks it (VoiceAlerts.alertUtterance): name and direction. */
  function voicePhrase(hazard, direction) {
    const parts = [T(`voice.name.${hazard}`), T(`voice.dir.${DIR_KEY[direction]}`)];
    return parts.join(state.lang === "zh" ? "" : " ");
  }

  // ------------------------------------------------------------------------------------------------ DOM helpers

  function h(tag, attrs, ...children) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === "class") e.className = v;
        else if (k === "style") Object.assign(e.style, v);
        else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
        else if (k === "text") e.textContent = v;
        else e.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }

  function show(...nodes) {
    app.className = "page";
    app.textContent = "";
    nodes.forEach((n) => n && app.appendChild(n));
    const card = app.querySelector(":scope > main.card");
    if (card) pinBottom(card);
    window.scrollTo(0, 0);
  }

  /**
   * As the iPhone app: the page's last button row (Back / Next), and the parts marked "pin" (the Alert size
   * preview and Fine-tune size), stay at the bottom of the screen, always in view above the browser's own bottom bar;
   * only the rest of the card scrolls (style.css .card.split). The same elements are moved, so their handlers stay.
   */
  function pinBottom(card) {
    const kids = Array.from(card.children);
    const last = kids[kids.length - 1];
    const pinned = kids.filter((k) => k.classList.contains("pin") || (k === last && k.classList.contains("row")));
    if (!pinned.length) return;
    const scroll = h("div", { class: "card-scroll" });
    const bottom = h("div", { class: "card-pinned" });
    // the "pin" parts can shrink and scroll on a short screen; the button row itself is always shown whole
    const group = h("div", { class: "pin-group" });
    kids.forEach((k) => {
      if (!pinned.includes(k)) scroll.appendChild(k);
      else if (k.classList.contains("pin")) group.appendChild(k);
      else bottom.appendChild(k);
    });
    if (group.children.length) bottom.prepend(group);
    card.append(scroll, bottom);
    card.classList.add("split");
  }

  /**
   * On a short screen (an iPhone SE, or any iPhone with Safari's bars) the pinned Alert size preview and Fine-tune
   * size would leave almost no room above them, and the Your Apple Watch menu was hidden in a sliver of scrolling
   * text. Then they go back into the scrolling part (in their place, under the menu), and only Back / Next stay pinned.
   */
  function relaxPins(card) {
    if (!card) return;
    const scroll = card.querySelector(":scope > .card-scroll");
    const group = card.querySelector(":scope > .card-pinned > .pin-group");
    if (!scroll || !group || !group.children.length || scroll.clientHeight >= 160) return;
    const parts = Array.from(group.children).filter((k) => !k.classList.contains("msg"));
    if (!parts.length) return;
    // the pinned parts came between the menu (and its note) and the hint: put them back before the hint
    const hint = scroll.lastElementChild;
    parts.forEach((k) => scroll.insertBefore(k, hint));
    if (!group.children.length) group.remove();
  }

  function showStudy(...nodes) {
    app.className = `study theme-${state.theme}`;
    app.textContent = "";
    nodes.forEach((n) => n && app.appendChild(n));
  }

  /**
   * Answer buttons never break a word in the middle ("CONSTANT-E" in Spanish on a 393 px phone): the buttons of one
   * group get a smaller font, 1 px at a time down to 12 px, until every word fits its button; only if a word still
   * does not fit may it break (style.css .qbtn overflow-wrap).
   */
  function fitWords(grid) {
    const btns = Array.from(grid.querySelectorAll(".qbtn"));
    if (!btns.length) return;
    btns.forEach((b) => { b.style.fontSize = ""; b.style.overflowWrap = "normal"; });
    let size = parseFloat(getComputedStyle(btns[0]).fontSize);
    const over = () => btns.some((b) => b.scrollWidth > b.clientWidth + 0.5);
    while (size > 12 && over()) {
      size -= 1;
      btns.forEach((b) => { b.style.fontSize = `${size}px`; });
    }
    if (over()) btns.forEach((b) => { b.style.overflowWrap = ""; });
  }

  function button(label, onClick, cls) {
    return h("button", { class: cls || "btn", type: "button", onclick: onClick }, label);
  }

  function nowString(date) {
    const d = date || new Date();
    const p = (n, w) => String(n).padStart(w || 2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:` +
      `${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`;
  }

  /** A performance.now() time as the wall clock "yyyy-MM-dd HH:mm:ss.SSS" (the app's timeFormatter). */
  function wall(perf) {
    if (perf == null) return "";
    return nowString(new Date(performance.timeOrigin + perf));
  }

  function timeZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
  }

  function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame((t) => resolve(t)));
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function storage() {
    try { return window.localStorage; } catch (e) { return null; }
  }

  // ------------------------------------------------------------------------------------------------ sending

  /**
   * Everything sent to the study's database goes through this outbox: kept in localStorage until the server says
   * ok, sent in order, retried with a growing wait and when the browser comes back online. Items left from an
   * earlier visit are sent when the page opens again.
   */
  const Outbox = {
    KEY: "alertTest.outbox.v1",
    items: [],
    busy: false,
    failures: 0,
    timer: null,
    listeners: [],
    load() {
      const s = storage();
      try { this.items = s ? JSON.parse(s.getItem(this.KEY) || "[]") : []; } catch (e) { this.items = []; }
    },
    save() {
      const s = storage();
      try { if (s) s.setItem(this.KEY, JSON.stringify(this.items)); } catch (e) { /* full or blocked: kept in memory */ }
    },
    push(payload) {
      this.items.push({ uid: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, payload });
      this.save();
      this.flush();
    },
    pending(participant) {
      return this.items.filter((i) => !participant || i.payload.participant === participant).length;
    },
    /** Drop a participant's unsent items (a deleted test); the item being sent right now stays first in line. */
    dropFor(participant) {
      const keep = this.busy ? 1 : 0;
      this.items = this.items.filter((it, i) => i < keep || it.payload.participant !== participant);
      this.save();
    },
    notify() { this.listeners.forEach((f) => f()); },
    async flush() {
      if (this.busy || !CFG.endpoint) { this.notify(); return; }
      this.busy = true;
      clearTimeout(this.timer);
      while (this.items.length) {
        const item = this.items[0];
        try {
          const res = await post(Object.assign({ uid: item.uid }, item.payload));
          if (!res || !res.ok) throw new Error((res && res.error) || "not ok");
          this.items.shift();
          this.save();
          this.failures = 0;
          this.notify();
        } catch (e) {
          this.failures += 1;
          const wait = Math.min(30000, 2000 * Math.pow(2, Math.min(this.failures - 1, 4)));
          this.timer = setTimeout(() => this.flush(), wait);
          break;
        }
      }
      this.busy = false;
      this.notify();
    },
  };

  async function post(body, timeoutMs) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 15000) : null;
    try {
      // text/plain: a "simple" request, so no CORS preflight (Apps Script does not answer one)
      const r = await fetch(CFG.endpoint, {
        method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined,
      });
      return await r.json();
    } finally {
      if (t) clearTimeout(t);
    }
  }

  async function getStatus() {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
    try {
      const r = await fetch(`${CFG.endpoint}?action=status`, { redirect: "follow", signal: ctrl ? ctrl.signal : undefined });
      return await r.json();
    } finally {
      if (t) clearTimeout(t);
    }
  }

  window.addEventListener("online", () => Outbox.flush());

  /**
   * The tests done in this browser (Your tests), kept in localStorage: the ID, start time, status, alerts done,
   * whether Send by email was used, and the whole results (study_info and the log rows) for the results file.
   * Without localStorage (blocked) they are kept for this visit only.
   */
  const Sessions = {
    KEY: "alertTest.tests.v1",
    mem: [],
    list() {
      const s = storage();
      if (!s) return this.mem.slice();
      try {
        const v = JSON.parse(s.getItem(this.KEY) || "[]");
        return Array.isArray(v) ? v : [];
      } catch (e) { return this.mem.slice(); }
    },
    saveAll(list) {
      this.mem = list;
      const s = storage();
      try { if (s) s.setItem(this.KEY, JSON.stringify(list)); } catch (e) { /* full or blocked: kept in memory */ }
    },
    get(id) { return this.list().find((r) => r.participant === id) || null; },
    put(rec) {
      const list = this.list().filter((r) => r.participant !== rec.participant);
      list.push(rec);
      this.saveAll(list);
    },
    update(id, fields) {
      this.saveAll(this.list().map((r) => (r.participant === id ? Object.assign({}, r, fields) : r)));
    },
    remove(ids) {
      this.saveAll(this.list().filter((r) => !ids.includes(r.participant)));
    },
  };

  /** The test in progress in this browser (its ID), so a page reload goes back to it, paused (Study.restore). */
  /**
   * web 1.11 (Jake: a reload before the test went back to the first page): the page the participant is on before the
   * test (language, consent, the background questions, Alert size, Preview alerts, sound check, How it works) and
   * the answers so far, kept in this browser so a reload (F5, or the phone reloading the page) comes back to that
   * page. Cleared when the test starts (the test itself has Active / Study.restore), at the start page and the end.
   */
  const Setup = {
    KEY: "alertTest.setup.v1",
    MAX_AGE_MS: 24 * 3600 * 1000,
    current: null,
    save(step) {
      this.current = step;
      try {
        localStorage.setItem(this.KEY, JSON.stringify({ step, t: Date.now(), lang: state.lang, theme: state.theme,
          background: state.background, qIndex: state.qIndex, watchChoice: state.watchChoice,
          model: state.model && state.model.raw, fine: state.fine, preview: state.preview, previewAt: state.previewAt }));
      } catch (e) { /* private mode: no reload return */ }
    },
    get() {
      try {
        const r = JSON.parse(localStorage.getItem(this.KEY) || "null");
        return r && r.step && Date.now() - (r.t || 0) < this.MAX_AGE_MS ? r : null;
      } catch (e) { return null; }
    },
    clear() { this.current = null; try { localStorage.removeItem(this.KEY); } catch (e) { /* ignore */ } },
  };
  // the answer chosen on the page being left is kept too (a reload or the phone hiding the page)
  const saveSetupNow = () => { if (Setup.current) Setup.save(Setup.current); };
  window.addEventListener("pagehide", saveSetupNow);
  window.addEventListener("beforeunload", saveSetupNow);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveSetupNow(); });

  const Active = {
    KEY: "alertTest.active.v1",
    get() { try { const s = storage(); return s ? s.getItem(this.KEY) : null; } catch (e) { return null; } },
    set(id) { try { const s = storage(); if (s) s.setItem(this.KEY, id); } catch (e) { /* blocked: no restore */ } },
    clear() { try { const s = storage(); if (s) s.removeItem(this.KEY); } catch (e) { /* */ } },
  };

  /** Leaving the page for a link (the email app) and saving a file; replaceable in tools/run_through.js. */
  const Links = {
    open(url) { window.location.href = url; },
    save(name, blob) {
      const a = h("a", { href: URL.createObjectURL(blob), download: name });
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    },
  };

  // ------------------------------------------------------------------------------------------------ audio

  /**
   * The voice alerts: the recorded phrases of the chosen language, decoded once into Web Audio buffers, so a phrase
   * starts within a few milliseconds and its start and end are known on the page's clock.
   */
  const Voice = {
    ctx: null,
    buffers: {},
    /** The phrases as downloaded (not decoded), so a new audio context can decode them again without the network. */
    raw: {},
    lang: null,
    /**
     * The language of the phrases in raw / buffers (web 1.12). lang is the language wanted; when they differ (a test
     * continued from Your tests in another language than the last one this page loaded), the phrases are loaded again.
     */
    loadedLang: null,
    /** Why the last wake made a new context (none, suspended, interrupted, clock_stopped), for the events. */
    replaced: "",
    source: null,
    /** The page left the screen since the audio context was made: iPhones can leave it interrupted or silent. */
    stale: false,
    unlock() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error("no Web Audio");
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* Safari 16.4+ only */ }
      if (!this.ctx) this.ctx = new AC({ latencyHint: "interactive" });
      if (this.ctx.state !== "running") this.ctx.resume();
      this.prime();
    },
    /** A silent sample inside the tap, which unlocks (or keeps) the audio on iOS. */
    prime() {
      try {
        const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
      } catch (e) { /* a closed context */ }
    },
    /** The context renders: its clock moves on (a stopped one keeps the same time). */
    async clockMoves(ms) {
      const c = this.ctx;
      if (!c || c.state !== "running") return false;
      const t0 = c.currentTime;
      await new Promise((r) => setTimeout(r, ms || 150));
      return c.currentTime > t0;
    },
    /**
     * Resume, and Begin after the page left the screen (web 1.7). A context that still runs is kept and primed inside
     * the tap: replacing it and closing the old one in the same moment could leave an iPhone silent (web 1.6). Only a
     * context that iOS stopped (interrupted or suspended: its clock no longer moves, as in web 1.4) is replaced, inside
     * the tap (renew).
     */
    async wake() {
      const c = this.ctx;
      if (c && c.state === "running") {
        this.prime();
        this.stale = false;
        if (await this.clockMoves(150)) {
          if (Object.keys(this.buffers).length < 15 || this.loadedLang !== this.lang) await this.load(this.lang);
          return true;
        }
        this.replaced = "clock_stopped";
        return this.renew();                 // after the tap: may not start on an iPhone, and is then logged
      }
      this.replaced = c ? c.state : "none";
      return this.renew();
    },
    keepAlive() {
      if (this.ctx && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    },
    async load(lang) {
      if (this.loadedLang === lang && Object.keys(this.buffers).length === 15) return;
      this.buffers = {};
      this.raw = {};
      this.lang = lang;
      this.loadedLang = null;
      const jobs = [];
      for (const hz of HAZARDS) {
        for (const d of DIRECTIONS) {
          const name = `${hz}_${d}`;
          jobs.push(fetch(`${CFG.voiceBase}${lang}/${name}.m4a`)
            .then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer(); })
            .then((ab) => { this.raw[name] = ab.slice(0); return this.decode(ab); })
            .then((buf) => { this.buffers[name] = buf; }));
        }
      }
      await Promise.all(jobs);
      if (this.lang === lang) this.loadedLang = lang;
    },
    decode(ab) {
      return new Promise((res, rej) => this.ctx.decodeAudioData(ab, res, rej));
    },
    /**
     * Resume (and Begin after the page left the screen): a new audio context, made and unlocked inside the tap, with
     * the phrases decoded again. On iPhones (Safari and Chrome alike) the old context can stay interrupted or play
     * nothing after a pause or after another app was opened, and resume() alone does not bring the sound back.
     */
    async renew() {
      this.stop();
      const old = this.ctx;
      this.ctx = null;
      this.unlock();                       // synchronous, so still inside the tap
      this.stale = false;
      // the old context is closed only once the new one plays (closing it at once could switch the sound off)
      if (old && old.close) setTimeout(() => { try { old.close().catch(() => {}); } catch (e) { /* closed */ } }, 5000);
      if (!Object.keys(this.raw).length || this.loadedLang !== this.lang) {
        // after a page reload nothing is kept, and a continued test may be in another language: download them again
        await this.load(this.lang);
      } else {
        const fresh = {};
        await Promise.all(Object.keys(this.raw).map((name) =>
          this.decode(this.raw[name].slice(0)).then((buf) => { fresh[name] = buf; })));
        this.buffers = fresh;
      }
      if (this.ctx.state !== "running") {
        await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 2000))]);
      }
      return this.ctx.state === "running";
    },
    /** The page clock (performance.now) at which a sample scheduled at context time t is heard. */
    heardAt(t) {
      const c = this.ctx;
      if (c.getOutputTimestamp) {
        const ts = c.getOutputTimestamp();
        if (ts && ts.performanceTime > 0) return ts.performanceTime + (t - ts.contextTime) * 1000;
      }
      return performance.now() + (t - c.currentTime) * 1000 + (c.outputLatency || c.baseLatency || 0) * 1000;
    },
    /** Play a phrase now. Returns {start, end} on the page clock (the heard start and end) and calls onEnd then. */
    play(name, onEnd) {
      this.stop();
      const buf = this.buffers[name];
      if (!buf || !this.ctx) return null;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      const t0 = this.ctx.currentTime;
      src.start(t0);
      const start = this.heardAt(t0);
      const timing = { start, end: start + buf.duration * 1000, stopped: false };
      src.onended = () => {
        if (this.source === src) this.source = null;
        if (timing.stopped) return;
        // the end is heard after the output delay
        setTimeout(() => onEnd && onEnd(timing), Math.max(0, timing.end - performance.now()));
      };
      this.source = src;
      return timing;
    },
    stop() {
      if (this.source) {
        const s = this.source;
        this.source = null;
        try { s.onended = null; s.stop(); } catch (e) { /* already ended */ }
        return true;
      }
      return false;
    },
    info() {
      const c = this.ctx;
      return c ? { sample_rate: c.sampleRate, base_latency_s: c.baseLatency ?? null,
                   output_latency_s: c.outputLatency ?? null, state: c.state } : null;
    },
  };

  // ------------------------------------------------------------------------------------------------ step 1: open

  /** A word in all four languages, for the pages before the language is chosen. */
  function allLangs(key, sep) {
    const entry = SHARED[key] || TEXTS.app[key] || TEXTS.web[key] || {};
    return SPEC.languages.map((l) => entry[l] || entry.en).join(sep || " · ");
  }

  /** "Your tests", on the Open and Closed pages when this browser holds at least one test. */
  function yourTestsLink() {
    if (!Sessions.list().length) return null;
    return button(allLangs("home.your_tests"), () => stepYourTests("open"), "btn tests-link");
  }

  /** Step 1: the test's name in the four languages and Start (no language or appearance choice here). */
  function stepOpen() {
    Setup.clear();
    state.theme = DEFAULT_THEME;
    applyTheme();
    const names = SPEC.languages.map((l) => SPEC.names.test_name[l]);
    const status = h("p", { class: "muted", text: CFG.endpoint ? "..." : "" });
    const go = button(allLangs("control.start"), () => stepLanguage(), "btn primary big");
    go.disabled = !!CFG.endpoint;
    show(h("main", { class: "card center" },
      h("div", { class: "brand" }, "SoundGuard"),
      h("h1", { text: names[0] }),
      h("p", { class: "names" }, names.slice(1).join(" · ")),
      h("div", { class: "subtitles" }, SPEC.languages.map((l) => h("p", { lang: l, text: (SHARED["home.subtitle"] || {})[l] }))),
      status, go, yourTestsLink()));
    if (!CFG.endpoint) return;
    getStatus().then((s) => {
      if (s && s.closed) return stepClosed(false);
      status.textContent = "";
      go.disabled = false;
    }).catch(() => {
      // the check is repeated when the test starts; an offline page can still go on
      status.textContent = "";
      go.disabled = false;
    });
  }

  /** The study is closed: in the chosen language, or in all four before the choice. */
  function stepClosed(chosen) {
    show(h("main", { class: "card center" },
      h("h1", { text: chosen ? T("test.name") : allLangs("test.name") }),
      chosen ? h("p", { class: "lead", text: T("home.closed") })
             : SPEC.languages.map((l) => h("p", { class: "lead", lang: l, text: (SHARED["home.closed"] || {})[l] })),
      yourTestsLink()));
  }

  // ------------------------------------------------------------------------------------------------ step 2: language

  /** The page's colours follow the appearance from here on (the pages and the test screens). */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  /** Step 2: language, then appearance (Light preselected, or Dark), with a small preview of an alert. */
  /** The language shown first: the browser's own when it is one of the test's languages, otherwise English (as the
   *  iPhone app starts in the phone's language), so the page opens once, already in a language. */
  function initialLang() {
    const prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
    for (const p of prefs) {
      const code = String(p || "").toLowerCase().split("-")[0];
      if (SPEC.languages.includes(code)) return code;
    }
    return "en";
  }

  function stepLanguage(chosen) {
    const lang = chosen || initialLang();
    state.lang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    Setup.save("language");
    const langButtons = SPEC.languages.map((l) => h("button", {
      type: "button", class: `btn choice big${lang === l ? " chosen" : ""}`, "aria-pressed": lang === l ? "true" : "false",
      onclick: () => {
        state.lang = l;
        document.documentElement.lang = l === "zh" ? "zh-Hans" : l;
        stepLanguage(l);
      },
    }, LANG_NAMES[l]));
    const nodes = [
      lang ? h("h1", { text: T("language.title") })
           : h("h1", null, SPEC.languages.map((l, i) => h("span", { class: "nowrap", lang: l,
               text: (SHARED["language.title"] || {})[l] + (i < SPEC.languages.length - 1 ? " ·" : "") })).flatMap((x, i) => i ? [" ", x] : [x])),
      h("div", { class: "choices" }, langButtons),
    ];
    if (lang) {
      const host = h("div", { class: "preview-host small" });
      const themeButton = (t) => h("button", {
        type: "button", class: `btn choice${state.theme === t ? " chosen" : ""}`,
        "aria-pressed": state.theme === t ? "true" : "false",
        onclick: () => { state.theme = t; applyTheme(); stepLanguage(lang); },
      }, T(`appearance.${t}`));
      nodes.push(
        h("p", { class: "appearance-note", text: T("appearance.note") }),
        h("div", { class: "row theme-row" }, themeButton("light"), themeButton("dark")),
        host,
        h("div", { class: "row" }, button(T("nav.next"), () => stepConsent(), "btn primary")));
      show(h("main", { class: "card" }, nodes));
      // a preview at a fixed size (the real size is set in the Alert size step)
      const w = AV.words(T, HAZARDS, "backup", "moving_toward");
      const img = AV.images(CFG.assetBase, "backup", "moving_toward", state.theme);
      AV.render(host, Object.assign({ format: "text", words: w, model: SHOWN_MODEL, s: 0.75, theme: state.theme, clock: true,
                                      outline: true }, img));
    } else {
      show(h("main", { class: "card" }, nodes));
    }
  }

  // ------------------------------------------------------------------------------------------------ step 3: consent

  /** Text with each email address as a mailto link. */
  function withMailLinks(text) {
    return text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/)
      .map((part, i) => (i % 2 ? h("a", { href: `mailto:${part}` }, part) : part));
  }

  function stepConsent() {
    Setup.save("consent");
    const c = SPEC.consent[state.lang] || SPEC.consent.en;
    // each language's own fill-ins for this platform ({MINUTES}, {DEVICE}, {EMAIL_NOTE}, {REMOVE_AFTER})
    const fill = (c.platform_fill || SPEC.consent.en.platform_fill).web_app;
    const sub = (s) => s.replace(/\{(\w+)\}/g, (m, k) => fill[k] ?? "");
    show(h("main", { class: "card consent" },
      h("p", { class: "muted", text: T("test.name") }),
      h("h1", { class: "small", text: c.title }),
      c.sections.map(([title, body]) => h("p", null, h("strong", { text: `${title}: ` }), withMailLinks(sub(body)))),
      h("div", { class: "stack" },
        button(c.agree, () => { state.qIndex = 0; stepBackground(); }, "btn primary"),
        button(c.disagree, () => stepEnd(T("end.declined")), "btn"))));
  }

  function stepEnd(message) {
    Setup.clear();
    state.background = {};
    show(h("main", { class: "card center" }, h("h1", { text: T("test.name") }),
      h("p", { class: "lead", text: message })));
  }

  // ------------------------------------------------------------------------------------------------ step 4: background

  /** The questions shown; one that depends on an answer is hidden only once that answer rules it out (as the iPhone
   *  app counts them: "Question 1 of 5" before the role type is chosen). */
  function visibleQuestions() {
    return SPEC.background_questions.filter((q) => !q.show_if ||
      Object.entries(q.show_if).every(([k, v]) => state.background[k] === undefined || state.background[k] === v));
  }

  function stepBackground() {
    Setup.save("background");
    const qs = visibleQuestions();
    const q = qs[state.qIndex];
    const chosen = state.background[q.id];
    const next = button(T("nav.next"), () => {
      const c = findChoice(q, state.background[q.id]);
      if (c && c.ends_test) return stepEnd(T("end.not_eligible"));
      // a student has no role: drop an answer left from going back
      for (const other of SPEC.background_questions) {
        if (!visibleQuestions().includes(other)) delete state.background[other.id];
      }
      const now = visibleQuestions();
      const i = now.indexOf(q);
      if (i + 1 < now.length) { state.qIndex = i + 1; stepBackground(); } else stepAlertSize();
    }, "btn primary");
    next.disabled = !chosen;
    const choiceButton = (c) => h("button", {
      type: "button", class: `btn choice${chosen === c.id ? " chosen" : ""}`, "aria-pressed": chosen === c.id ? "true" : "false",
      onclick: () => { state.background[q.id] = c.id; stepBackground(); },
    }, bgText(`bg.${q.id}.${c.id}`, c));
    const body = q.groups
      ? q.groups.map((g) => h("section", { class: "group" },
          h("h2", { text: bgText(`bg.${q.id}.group.${String(g.en).toLowerCase().replace(/\W+/g, "_")}`, g) }),
          h("div", { class: "choices" }, g.choices.map(choiceButton))))
      : h("div", { class: "choices" }, q.choices.map(choiceButton));
    show(h("main", { class: "card" },
      h("p", { class: "muted", text: `${T("bg.title")} · ${T("bg.count", state.qIndex + 1, qs.length)}` }),
      h("h1", { class: "q", text: bgText(`bg.${q.id}`, q.text) }),
      body,
      h("div", { class: "row" },
        button(T("nav.back"), () => {
          if (state.qIndex === 0) stepConsent(); else { state.qIndex -= 1; stepBackground(); }
        }, "btn"), next)));
  }

  /** A background text from participant_texts (bg.<question>[.<choice>]), else the spec question's own text. */
  function bgText(key, fallback) {
    return SHARED[key] ? T(key) : P(fallback);
  }

  function findChoice(q, id) {
    if (q.choices) return q.choices.find((c) => c.id === id);
    for (const g of q.groups || []) { const c = g.choices.find((x) => x.id === id); if (c) return c; }
    return null;
  }

  // ------------------------------------------------------------------------------------------------ step 5: alert size

  /** Phones and tablets (a touch screen as the main pointer) or computers: which standard CSS pixel size applies. */
  function deviceClass() {
    const coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    return coarse ? "phone_or_tablet" : "computer";
  }

  /** The drawing size: the chosen watch's points at its real size, with a standard CSS px per inch, times fine-tune. */
  function computeSize() {
    const m = state.model;
    const cls = deviceClass();
    const ppi = CSS_PX_PER_INCH[cls];
    const base = ppi / m.ppi_points;                     // CSS px per Watch point at 100%
    const s = base * state.fine;
    const mm = [m.points[0] / m.ppi_points * 25.4 * state.fine, m.points[1] / m.ppi_points * 25.4 * state.fine];
    state.size = {
      mode: "watch_screen", watch_model: m.raw, watch_name: m.name, watch_model_choice: state.watchChoice,
      watch_points: m.points, watch_points_per_inch: m.ppi_points, fine_tune: state.fine,
      size_method: "standard_css", device_class: cls, css_px_per_inch: ppi, css_px_per_mm: ppi / 25.4,
      css_px_per_watch_point_at_100: base, css_px_per_watch_point: s, drawn_mm: mm,
      drawn_css_px: [m.points[0] * s, m.points[1] * s], device_pixel_ratio: window.devicePixelRatio,
      screen_css_px: [screen.width, screen.height],
      viewport_css_px: [document.documentElement.clientWidth, window.innerHeight],
    };
    return s;
  }

  /**
   * Alert size, one page: the menu Your Apple Watch (No Apple Watch first and chosen at first, then the spec's 8
   * models), the sample alert at the chosen watch's size, and Fine-tune size (75% to 125%) with its hint.
   */
  function stepAlertSize() {
    Setup.save("alert_size");
    const lo = Math.round(FINE.min * 100);
    const hi = Math.round(FINE.max * 100);
    const mt = WM.menu_texts || {};
    const host = h("div", { class: "preview-host" });
    const readout = h("p", { class: "fine-readout", "aria-live": "polite" });
    const noneNote = h("p", { class: "muted none-note", text: SHARED["size.none_note"] ? T("size.none_note") : P(mt.none_note) });
    const menu = h("select", { id: "watch-menu", class: "watch-menu" },
      h("option", { value: "none" }, SHARED["size.none"] ? T("size.none") : P(mt.none)),
      WM.list.map((m) => h("option", { value: m.raw }, m.name)));
    menu.value = state.watchChoice;
    const slider = h("input", { type: "range", min: String(lo), max: String(hi), step: "1",
                                value: String(Math.round(state.fine * 100)), "aria-label": T("study.size_adjust") });
    const draw = () => {
      const s = computeSize();
      const pct = Math.round(state.fine * 100);
      slider.value = String(pct);
      noneNote.style.display = state.watchChoice === "none" ? "" : "none";
      readout.textContent = `${pct}% · ${state.size.drawn_mm[0].toFixed(1)} × ${state.size.drawn_mm[1].toFixed(1)} mm`;
      const w = AV.words(T, HAZARDS, "backup", "moving_toward");
      const img = AV.images(CFG.assetBase, "backup", "moving_toward", state.theme);
      AV.render(host, Object.assign({ format: "text", words: w, model: state.model, s, theme: state.theme, clock: true,
                                      outline: true }, img));
      relaxPins(app.querySelector(":scope > main.card"));
    };
    menu.addEventListener("change", () => {
      state.watchChoice = menu.value;
      state.model = WM.list.find((m) => m.raw === menu.value) || SHOWN_MODEL;    // the fine-tune stays
      draw();
    });
    const setPct = (p) => { state.fine = Math.max(lo, Math.min(hi, Math.round(p))) / 100; draw(); };
    slider.addEventListener("input", () => setPct(parseFloat(slider.value)));
    show(h("main", { class: "card" },
      h("h1", { text: T("size.title") }),
      h("label", { class: "menu-label", for: "watch-menu", text: SHARED["size.menu_label"] ? T("size.menu_label") : P(mt.label) }),
      menu, noneNote,
      // the preview and Fine-tune size stay in view above Back and Next (pinBottom), as in the iPhone app
      Object.assign(host, { className: "preview-host pin" }),
      h("h2", { class: "pin", text: T("study.size_adjust") }),
      h("div", { class: "slider-row pin" },
        button("−", () => setPct(state.fine * 100 - 1), "btn step"), slider,
        button("+", () => setPct(state.fine * 100 + 1), "btn step")),
      Object.assign(readout, { className: "fine-readout pin" }),
      h("p", { class: "muted", text: T("size.hint_screen") }),
      h("div", { class: "row" },
        button(T("nav.back"), () => { state.qIndex = visibleQuestions().length - 1; stepBackground(); }, "btn"),
        // Next: the Preview alerts page (web 1.10, a step for every participant); this tap also wakes the sound
        button(T("nav.next"), () => { try { Voice.unlock(); } catch (e) { /* no Web Audio */ } stepPreview(); },
               "btn primary"))));
    draw();
  }

  /**
   * Preview alerts (web 1.8; since web 1.10 a page of its own between Alert size and Sound check, a step for every
   * participant, with Back / Next), as SoundGuard Research's AlertSizePreview: every format (Text, Pictogram, Voice, Text +
   * voice, Pictogram + voice, in two rows), every direction (Toward, Away, Constant) and every alarm (‹ 1 of 5 ›), drawn
   * exactly as in the test at the chosen watch size, fine-tune and appearance. A format with a voice plays the phrase
   * when it, the alarm or the direction is chosen, and again with Play again. Back returns to Alert size. What was
   * looked at is counted in study_info alert_preview (opened, views, voice_plays). No zoom (the app's pinch and
   * double-tap): the page shows the alert at its real size only.
   */
  function stepPreview() {
    Setup.save("preview");
    state.preview.opened += 1;
    const formats = SPEC.formats.map((f) => f.raw);
    const dirs = [["moving_toward", "preview.toward"], ["moving_away", "preview.away"], ["constant_distance", "preview.same"]];
    const pv = state.previewAt || (state.previewAt = { format: formats[0], index: 0, direction: "moving_toward" });
    let ready = null;
    const hasVoice = (raw) => !!(SPEC.formats.find((f) => f.raw === raw) || {}).voice;
    const audio = () => {
      if (!ready) ready = Voice.load(state.lang).catch(() => null);
      return ready;
    };
    const speak = () => {
      if (!hasVoice(pv.format)) { Voice.stop(); return; }
      Voice.keepAlive();
      const name = `${HAZARDS[pv.index]}_${pv.direction}`;
      audio().then(() => {
        if (!app.querySelector(".pv-page") || !hasVoice(pv.format)) return;
        if (Voice.play(name, null)) state.preview.voice_plays += 1;
      });
    };
    const host = h("div", { class: "pv-alert" });
    const chipRow = (list) => h("div", { class: "pv-chips" }, list.map((raw) =>
      h("button", { type: "button", class: "pv-chip", "data-format": raw, onclick: () => { pv.format = raw; render(true); } },
        formatLabel(raw))));
    const seg = h("div", { class: "pv-seg" }, dirs.map(([d, key]) =>
      h("button", { type: "button", class: "pv-segbtn", "data-dir": d, onclick: () => { pv.direction = d; render(true); } }, T(key))));
    const count = h("p", { class: "pv-count" });
    const name = h("p", { class: "pv-name" });
    const play = h("button", { type: "button", class: "pv-play", onclick: () => speak() },
      svgIcon([["M14 38 L32 38 L52 20 L52 80 L32 62 L14 62 Z", "currentColor"],
               ["M64 36 Q72 50 64 64", null, "currentColor"], ["M76 26 Q90 50 76 74", null, "currentColor"]], "currentColor", 26),
      h("span", { text: T("preview.play") }));
    const step = (by) => { pv.index = (pv.index + by + HAZARDS.length) % HAZARDS.length; render(true); };
    const render = (chosen) => {
      for (const b of app.querySelectorAll(".pv-chip")) b.classList.toggle("on", b.dataset.format === pv.format);
      for (const b of app.querySelectorAll(".pv-segbtn")) b.classList.toggle("on", b.dataset.dir === pv.direction);
      const hz = HAZARDS[pv.index];
      AV.render(host, Object.assign({ format: pv.format, words: AV.words(T, HAZARDS, hz, pv.direction), model: state.model,
        s: state.size.css_px_per_watch_point, theme: state.theme, clock: true, outline: true },
        AV.images(CFG.assetBase, hz, pv.direction, state.theme)));
      fitPreview();
      count.textContent = T("preview.count", pv.index + 1, HAZARDS.length);
      name.textContent = hazardLabel(hz);
      play.style.display = hasVoice(pv.format) ? "" : "none";
      state.preview.views += 1;
      if (chosen) speak();
    };
    // web 1.11: the watch is drawn at the chosen watch's size; when the space between the bars is smaller (a short
    // phone screen, the browser's bars), it is drawn smaller so the whole screen shows (as the iPhone app, build 17)
    const fitPreview = () => {
      const f = host.firstElementChild;
      if (!f) return;
      f.style.transform = "";
      const fw = f.offsetWidth, fh = f.offsetHeight, hw = host.clientWidth, hh = host.clientHeight;
      if (!fw || !fh || !hw || !hh) return;
      const k = Math.min(1, (hw - 4) / fw, (hh - 4) / fh);
      if (k < 1) { f.style.transformOrigin = "center center"; f.style.transform = `scale(${k.toFixed(4)})`; }
    };
    if (window.ResizeObserver) new ResizeObserver(() => fitPreview()).observe(host);
    const back = () => { Voice.stop(); stepAlertSize(); };
    const forward = () => { Voice.stop(); stepSound(); };
    if (!state.size) computeSize();
    showStudy(h("div", { class: "pv-page" },
      h("div", { class: "pv-head" }, h("p", { class: "pv-title", text: T("settings.preview") })),
      h("div", { class: "pv-bar" }, chipRow(formats.slice(0, 3)), chipRow(formats.slice(3)), seg),
      host,
      h("div", { class: "pv-bar pv-bottom" },
        h("div", { class: "pv-pager" },
          h("button", { type: "button", class: "pv-arrow", "aria-label": T("preview.back"), onclick: () => step(-1) }, "‹"),
          h("div", { class: "pv-mid" }, count, name),
          h("button", { type: "button", class: "pv-arrow", "aria-label": T("study.next"), onclick: () => step(1) }, "›")),
        play),
      h("div", { class: "row pv-nav" }, button(T("nav.back"), back, "btn"), button(T("nav.next"), forward, "btn primary"))));
    audio();
    render(hasVoice(pv.format));
  }

  // ------------------------------------------------------------------------------------------------ step 6: sound check

  /**
   * Sound check (as the iPhone app): two numbered steps, Play (then Play again), "Which alarm did you hear?" with the
   * spec's three choices (the answer label and the direction words) in random order; a wrong one plays the phrase
   * again; Next only after the right one.
   */
  function stepSound() {
    Setup.save("sound");
    const sc = SPEC.sound_check;
    const target = `${sc.phrase_hazard}_${sc.phrase_direction}`;
    const choices = SCHED.shuffled(sc.choices, cryptoRng());
    const isRight = (c) => c.hazard === sc.phrase_hazard && c.direction === sc.phrase_direction;
    const msg = h("p", { class: "msg", "aria-live": "polite" });
    let played = false;
    let busy = false;
    let picked = null;
    const next = button(T("nav.next"), () => stepHowItWorks(), "btn primary");
    // as in the iPhone app: each time this page opens, Next waits for the right choice (alarm and direction)
    state.soundOK = false;
    next.disabled = true;
    const choiceRow = h("div", { class: "choices" });
    const playButton = button(T("sound.play"), () => play(), "btn primary big");
    const play = async () => {
      if (busy) return;
      busy = true;
      msg.textContent = T("web.loading");
      try {
        Voice.unlock();
        await Voice.load(state.lang);
        // the browser starts audio only inside a tap: never wait on it for more than 3 s
        if (Voice.ctx.state !== "running") {
          await Promise.race([Voice.ctx.resume(), new Promise((r) => setTimeout(r, 3000))]);
          if (Voice.ctx.state !== "running") throw new Error("audio not started");
        }
        msg.textContent = "";
        Voice.play(target, null);
        played = true;
        playButton.textContent = T("preview.play");
        renderChoices();
      } catch (e) {
        msg.textContent = T("web.sound_error");
      } finally {
        busy = false;
      }
    };
    const renderChoices = () => {
      choiceRow.textContent = "";
      choiceRow.appendChild(h("h2", { text: T("sound.question") }));
      for (const c of choices) {
        const key = `${c.hazard}_${c.direction}`;
        const b = h("button", {
          type: "button", class: `btn choice two-line${picked === key ? " chosen" : ""}`, "data-choice": key,
          onclick: () => {
            picked = key;
            if (isRight(c)) {
              state.soundOK = true;
              msg.textContent = T("sound.right");
              next.disabled = false;
            } else {
              msg.textContent = T("sound.wrong");
              Voice.play(target, null);      // a wrong choice plays it again
            }
            renderChoices();
          },
        }, h("span", { class: "line1", text: hazardLabel(c.hazard) }),
           h("span", { class: "line2", text: directionWords(c.direction) }));
        b.disabled = !played || state.soundOK;      // the choices lock once the right one is chosen
        choiceRow.appendChild(b);
      }
    };
    renderChoices();
    show(h("main", { class: "card" },
      h("h1", { text: T("sound.title") }),
      h("ol", { class: "steps" }, h("li", { text: T("sound.step1") }), h("li", { text: T("sound.step2") })),
      playButton,
      choiceRow, Object.assign(msg, { className: "msg pin" }),     // "Not quite" / "Correct" in view above Back / Next
      h("div", { class: "row" }, button(T("nav.back"), () => { try { Voice.unlock(); } catch (e) { /* */ } stepPreview(); }, "btn"), next)));
  }

  /** A SeededGenerator-like source for the page's own random orders (question buttons): crypto random. */
  function cryptoRng() {
    return {
      intBelow(n) {
        const a = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / n) * n;
        do { crypto.getRandomValues(a); } while (a[0] >= limit);
        return a[0] % n;
      },
    };
  }

  // ------------------------------------------------------------------------------------------------ step 7: how it works

  /** How it works, its own step before the test (as the iPhone app), then Start the test. */
  function stepHowItWorks() {
    Setup.save("how");
    const msg = h("p", { class: "msg" });
    const steps = [T("test.how_1"), T("study.how_2", COUNTDOWN_S), T("test.how_3"), T("study.how_4"),
                   T("study.how_5", PRACTICE_TOTAL), T("test.how_headphones")];
    const start = button(T("test.start"), async () => {
      start.disabled = true;
      Voice.unlock();
      enterFullscreen();
      msg.textContent = T("web.loading");
      try {
        await Voice.load(state.lang);
        await preloadImages();
      } catch (e) {
        msg.textContent = T("web.sound_error");
        start.disabled = false;
        return;
      }
      const ok = await Study.begin(msg);
      if (!ok) start.disabled = false;
    }, "btn primary");
    // Start the test beside Back in the pinned bottom row (as Back / Next on the other pages); its loading or error
    // message just above that row, so it is seen without scrolling
    show(h("main", { class: "card how-page" },
      h("h1", { text: T("study.how_title") }),
      h("ol", { class: "steps" }, steps.map((x) => h("li", { text: x }))),
      Object.assign(msg, { className: "msg pin" }),
      h("div", { class: "row" }, button(T("nav.back"), () => stepSound(), "btn"), start)));
  }

  function enterFullscreen() {
    const d = document.documentElement;
    try {
      const f = d.requestFullscreen || d.webkitRequestFullscreen;
      if (f) { const r = f.call(d); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* iPhone Safari: no full screen for pages */ }
  }

  async function preloadImages() {
    const urls = [];
    for (const hz of HAZARDS) {
      for (const d of DIRECTIONS) {
        const im = AV.images(CFG.assetBase, hz, d, state.theme);
        urls.push(im.symbol, im.directionImage);
      }
    }
    await Promise.all([...new Set(urls)].map((u) => new Promise((res) => {
      const i = new Image();
      i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(res);
      i.onerror = res;
      i.src = u;
    })));
  }

  // ------------------------------------------------------------------------------------------------ step 8: the test

  let wakeLock = null;
  async function keepScreenOn() {
    try { if (navigator.wakeLock && !wakeLock) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) { /* */ }
    if (wakeLock) wakeLock.addEventListener("release", () => { wakeLock = null; });
  }

  const Study = {
    phase: "off",
    participant: "",
    info: null,
    schedule: [],
    position: 0,
    trial: null,
    events: [],
    rows: [],
    pauseRequested: false,
    waking: false,
    restored: false,
    timer: null,
    fallbackTimer: null,
    alertToken: 0,
    answerReady: false,
    onset: null,
    tapAt: null,
    voiceTiming: null,
    hazardOptions: [],
    directionOptions: [],
    hazardChoice: null,
    directionChoice: null,
    hazardS: null,
    directionS: null,
    questionShownAt: 0,
    lastCorrect: false,
    countdown: COUNTDOWN_S,
    status: "",

    /**
     * Make the ID and the schedule, tell the study's database (which answers closed once the study is full), and
     * show the practice intro. No order is dealt: every test has the same design (schedule.js).
     */
    async begin(msg) {
      this.participant = SCHED.makeID(new Date());
      const pre = this.baseInfo();
      let reached = false;
      if (CFG.endpoint) {
        for (let attempt = 0; attempt < 3 && !reached; attempt++) {
          try {
            const r = await post({ action: "start", participant: this.participant, info: pre });
            if (r && r.closed) { stepClosed(true); return false; }
            if (r && r.ok) reached = true;
          } catch (e) {
            await sleep(2000);
          }
        }
      }
      const { seed, rotation, trials } = SCHED.forParticipant(this.participant, SPEC.schedule.gap_s);
      this.schedule = trials;
      this.position = 0;
      this.events = [];
      this.rows = [];
      this.pauseRequested = false;
      this.info = Object.assign(pre, {
        seed: seed.toString(), schedule_rotation: rotation,
        schedule: trials.map((t) => ({ block: t.block, format: t.format, practice: t.practice, index: t.index,
          hazard: t.hazard, alarm_class: t.alarmClass, direction: t.direction })),
        status: "started",
      });
      // no connection at the start: the start is sent later, from the queue
      if (CFG.endpoint && !reached) Outbox.push({ action: "start", participant: this.participant, info: this.info });
      this.sendInfo();
      this.saveLocal();
      Active.set(this.participant);
      Setup.clear();
      keepScreenOn();
      window.addEventListener("beforeunload", beforeUnload);
      this.enterIntro(this.schedule[0]);
      return true;
    },

    /**
     * The page was reloaded (or closed and opened again) during the test: the same test comes back on the Paused
     * screen, with its ID, language, appearance, alert size and the answers so far. An alert that was on the screen,
     * not yet answered, comes again after Resume (as when the page leaves the screen).
     */
    restore(rec) {
      this.restoreSettings(rec);
      this.info = Object.assign({}, rec.info, { status: "started" });
      this.restored = true;
      if (this.position >= this.schedule.length) return this.finish("complete");
      this.trial = this.schedule[this.position];
      this.logEvent("page_reloaded", "web");
      this.sendInfo();
      window.addEventListener("beforeunload", beforeUnload);
      preloadImages().catch(() => {});
      this.enterPaused();
    },

    /**
     * web 1.12 (Dec 3, 2026), as the iPhone app's build 18: Your tests > Continue the unfinished test. A stopped (or
     * not finished) test that was not submitted goes on with the same ID, schedule, language, appearance and alert
     * size, from the first alert not answered, on an intro that says "Continue the test" and the alerts answered.
     * Its rows go on in the same session (the database takes the new rows; "finish" sets its status again).
     */
    continueTest(rec) {
      this.restoreSettings(rec);
      if (this.position >= this.schedule.length) return;
      this.info = Object.assign({}, rec.info, { status: "started", resumed: (rec.info.resumed || 0) + 1 });
      delete this.info.end_time;
      this.restored = false;
      this.resumedIntro = true;
      this.trial = this.schedule[this.position];
      this.logEvent("resume_session", "your_tests");
      this.sendInfo();
      this.saveLocal();
      Active.set(this.participant);
      Setup.clear();
      keepScreenOn();
      enterFullscreen();
      window.addEventListener("beforeunload", beforeUnload);
      preloadImages().catch(() => {});
      this.enterIntro(this.trial);
    },

    /** A saved test's language, appearance, alert size, ID, schedule and answers so far (restore, continueTest). */
    restoreSettings(rec) {
      const info = rec.info;
      state.lang = rec.lang;
      document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
      state.theme = rec.theme || DEFAULT_THEME;
      applyTheme();
      state.model = WM.list.find((m) => m.raw === info.watch_model) || SHOWN_MODEL;
      state.watchChoice = info.watch_model_choice || "none";
      state.fine = info.fine_tune || FINE.default;
      state.size = info.alert_size || null;
      if (!state.size) computeSize();
      state.background = Object.assign({}, info.background || {});
      this.participant = rec.participant;
      this.schedule = SCHED.forParticipant(this.participant, SPEC.schedule.gap_s).trials;
      this.rows = (rec.rows || []).slice();
      this.position = this.rows.length;
      this.events = (info.events || []).slice();
      this.pauseRequested = false;
      this.resumedIntro = false;
      Voice.lang = state.lang;
      Voice.stale = true;
    },

    baseInfo() {
      return {
        study: "Paper 2 H2 online: text, pictogram, voice, text + voice, pictogram + voice alerts",
        platform: "web_app",
        device: "web",
        app: "SoundGuard Alert Test web app",
        app_or_page_version: CFG.pageVersion,
        participant: this.participant,
        participant_id_method: "automatic",
        // the design since Dec 2, 2026, as the apps write it (PhoneStudy.swift, StudyMode.swift)
        design: "practice_1_per_format_then_50_tests_random_order",
        practice_order: SCHED.PRACTICE_ORDER.slice(),
        tests_per_format: SCHED.TESTS_PER_FORMAT,
        tests_total: TESTS_TOTAL,
        rest_every: SCHED.REST_EVERY,
        practice_total: PRACTICE_TOTAL,
        response_timeout_s: "none",
        gap_s: SPEC.schedule.gap_s,
        practice_gap_s: SPEC.schedule.practice_gap_s,
        theme: state.theme,
        language: APP_LANG[state.lang],
        voice_language: APP_LANG[state.lang],
        voice_words: "name_and_direction",
        voice_brand_names: "english_voice",
        voice_constant_distance_spoken: true,
        voice_source: CFG.voiceSource,
        voice_answer_fallback_s: VOICE_FALLBACK_S,
        answer_button: "voice_alone_after_whole_phrase_other_formats_at_once",
        answer_event: CFG.answerEvent,
        instructions_shown: true,
        movement_direction_shown: true,
        vibration: false,
        alerts_on: "web",
        answers_on: "web",
        pacing: "countdown_auto_next_skips",
        countdown_s: COUNTDOWN_S,
        alert_size: state.size,
        alert_preview: Object.assign({}, state.preview),
        watch_model: state.model.raw,
        watch_model_choice: state.watchChoice,
        fine_tune: state.fine,
        // a question not shown (the role, for a student) is recorded as not_asked
        background: Object.fromEntries(SPEC.background_questions.map((q) =>
          [q.id, visibleQuestions().includes(q) ? state.background[q.id] : "not_asked"])),
        audio_route: "unknown_in_browser",
        audio: Voice.info(),
        user_agent: navigator.userAgent,
        time_zone: timeZone(),
        times: "local time of the device (time_zone): start_time, end_time, events and the log's alert_time, tap_time, answer_time",
        start_time: nowString(),
      };
    },

    /** This test in Your tests (this browser): its status, alerts done and the whole results, after every change. */
    saveLocal() {
      const prev = Sessions.get(this.participant);
      Sessions.put({
        participant: this.participant, started: this.info.start_time, status: this.info.status,
        alerts_done: this.rows.length, alerts_total: this.schedule.length, lang: state.lang, theme: state.theme,
        emailed: prev ? prev.emailed : null,
        info: Object.assign({}, this.info, { events: this.events, n_trials: this.rows.length }),
        rows: this.rows,
      });
    },

    sendInfo() {
      this.info.events = this.events;
      this.info.n_trials = this.rows.length;
      this.info.audio = Voice.info();
      Outbox.push({ action: "info", participant: this.participant, info: this.info });
    },

    logEvent(event, from) {
      const next = this.schedule[this.position];
      this.events.push({ time: nowString(), event, from,
        next_trial: next ? `${next.block}-${next.practice ? "practice" : "main"}-${next.index}` : "" });
    },

    segment(t) { return `${t.block}-${t.practice ? "practice" : "main"}`; },

    clearTimers() {
      clearTimeout(this.timer);
      clearTimeout(this.fallbackTimer);
      this.timer = null;
      this.fallbackTimer = null;
    },

    // --- screens

    /**
     * The intro screens (StudyText.introTitle / introNote): Practice (5 alerts, one of each type), Main test (50
     * alerts in random order), and a Short break with the alerts left before test alerts 11, 21, 31 and 41. Every
     * part has voice alerts, so Begin wakes the audio at each of them.
     */
    introTitle(t) {
      return T(t.practice ? "study.practice" : (t.block <= 1 ? "study.main" : "study.rest"));
    },

    introNote(t) {
      if (t.practice) return T("study.practice_note", PRACTICE_TOTAL);
      if (t.block <= 1) return T("study.main_note", TESTS_TOTAL);
      return T("study.remaining", TESTS_TOTAL - t.index + 1);
    },

    enterIntro(t) {
      this.trial = t;
      this.phase = "intro";
      Voice.keepAlive();
      // continued from Your tests (web 1.12): "Continue the test", the alerts answered and the alerts left
      const resumed = this.resumedIntro;
      showStudy(
        h("div", { class: "study-scroll" },
          h("p", { class: "intro-title", text: resumed ? T("finish.continue") : this.introTitle(t) }),
          h("p", { class: "intro-note", text: resumed ? T("finish.progress", this.rows.length) : this.introNote(t) }),
          resumed ? h("p", { class: "intro-note", text: T("study.remaining", this.schedule.length - this.rows.length) })
                  : null),
        h("div", { class: "study-bottom" },
          button(T("study.begin"), async (e) => {
            if (this.phase !== "intro" || this.waking) return;
            // the phrases may have to be downloaded first (a continued test on a page opened again, or in another
            // language): then up to 20 s, as Resume after a reload
            const download = !Object.keys(Voice.raw).length || Voice.loadedLang !== Voice.lang;
            if (Voice.stale) await this.wakeAudio(e.currentTarget, download ? 20000 : 3000); else Voice.keepAlive();
            if (Object.keys(Voice.buffers).length < 15) this.logEvent("voice_not_loaded", "web");
            this.resumedIntro = false;
            if (this.phase === "intro") this.enterReady();
          }, "sbtn green begin"),
          this.controls(null)));
    },

    /** "Practice 2 of 5 · Pictogram" (each practice alert is named) or "Alert 12 of 50" (test alerts are not). */
    progressText(t) {
      return t.practice
        ? T("study.progress_practice", t.index, PRACTICE_TOTAL, formatLabel(t.format))
        : T("study.progress_test", t.index, TESTS_TOTAL);
    },

    enterReady() {
      if (this.phase !== "intro" && this.phase !== "paused" && this.phase !== "between") return;
      this.phase = "ready";
      this.countdown = COUNTDOWN_S;
      const count = h("p", { class: "countdown", text: T("study.next_in", this.countdown) });
      showStudy(
        h("div", { class: "study-center" },
          h("p", { class: "gray progress", text: this.progressText(this.trial) }),
          count,
          button(T("study.next"), () => { Voice.keepAlive(); this.next(); }, "sbtn green nextbtn")),
        h("div", { class: "study-bottom" }, this.controls(T("study.pause"), () => this.pause("web"))));
      const tick = () => {
        if (this.phase !== "ready") return;
        this.countdown -= 1;
        if (this.countdown <= 0) {
          this.phase = "waiting";
          this.showAlert();
          return;
        }
        count.textContent = T("study.next_in", this.countdown);
        this.timer = setTimeout(tick, 1000);
      };
      this.timer = setTimeout(tick, 1000);
    },

    next() {
      if (this.phase !== "ready") return;
      this.clearTimers();
      this.phase = "waiting";
      this.showAlert();
    },

    async showAlert() {
      if (this.phase !== "waiting" || !this.trial) return;
      const t = this.trial;
      const fmtSpec = SPEC.formats.find((f) => f.raw === t.format);
      const withVoice = fmtSpec.voice;
      const screenKind = fmtSpec.screen === "speaker_symbol" ? "voice" : fmtSpec.screen;
      this.alertToken += 1;
      const token = this.alertToken;
      this.tapAt = null;
      this.voiceTiming = null;
      this.hazardS = null;
      this.directionS = null;
      this.hazardOptions = [];
      this.directionOptions = [];
      this.answerReady = !(t.format === "voice");      // voice alone: Answer once the whole phrase has played
      this.onset = null;

      const host = h("div", { class: "alert-host" });
      const answer = h("button", { type: "button", class: "answer", "aria-hidden": "true" }, T("study.answer_button"));
      answer.style.opacity = "0";
      answer.disabled = true;
      const take = (e) => {
        e.preventDefault();
        if (this.phase !== "alert" || !this.answerReady || token !== this.alertToken) return;
        let at = e.timeStamp;
        const now = performance.now();
        if (!(at > 0) || at > now + 50 || at < now - 5000) at = now;     // a browser without high-resolution events
        this.alertTapped(at);
      };
      answer.addEventListener(CFG.answerEvent === "pointerdown" ? "pointerdown" : "click", take);
      // SAFE (PhoneStudy's .waiting) stays on screen while the alert is laid out underneath, hidden
      const screenEl = h("div", { class: "alert-screen", style: { visibility: "hidden" } }, host,
                         h("div", { class: "answer-area" }, answer));
      const safe = h("div", { class: "safe-overlay" },
        h("div", { class: "study-center safe" }, shieldIcon(), h("p", { class: "safe-word", text: T("watch.safe") })),
        h("div", { class: "study-bottom" }, this.controls(T("study.pause"), () => this.pause("web"))));
      showStudy(screenEl, safe);
      const w = AV.words(T, HAZARDS, t.hazard, t.direction);
      const img = AV.images(CFG.assetBase, t.hazard, t.direction, state.theme);
      const frame = AV.render(host, Object.assign({ format: screenKind, words: w, model: state.model,
        s: state.size.css_px_per_watch_point, theme: state.theme, clock: true, outline: true }, img));
      // the pictures are decoded before the alert's first frame, so the whole alert appears at once
      await Promise.all([...frame.querySelectorAll("img")].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      if (token !== this.alertToken || this.phase !== "waiting") return;
      // frame A: the alert is made visible; it is on the screen from the next frame, whose time is the onset
      await nextFrame();
      if (token !== this.alertToken || this.phase !== "waiting") return;
      this.phase = "alert";
      safe.remove();
      screenEl.style.visibility = "visible";
      const onset = await nextFrame();
      if (token !== this.alertToken || this.phase !== "alert") return;
      this.onset = onset;
      if (this.answerReady) { answer.style.opacity = "1"; answer.disabled = false; answer.removeAttribute("aria-hidden"); }
      if (withVoice) {
        Voice.keepAlive();
        this.voiceTiming = Voice.play(`${t.hazard}_${t.direction}`, () => this.voiceFinished(token, false, answer));
        if (!this.voiceTiming) this.logEvent("voice_not_played", "web");       // web 1.12: no phrase or no audio
        // a voice that cannot be heard: the audio clock stands still (logged, so the alert can be checked)
        Voice.clockMoves(300).then((moves) => {
          if (!moves && token === this.alertToken) this.logEvent("audio_clock_stalled", "web");
        });
        if (t.format === "voice") {
          this.fallbackTimer = setTimeout(() => this.voiceFinished(token, true, answer), VOICE_FALLBACK_S * 1000);
        }
      }
    },

    voiceFinished(token, fallback, answer) {
      if (this.phase !== "alert" || token !== this.alertToken || this.answerReady) return;
      clearTimeout(this.fallbackTimer);
      this.answerReady = true;
      answer.style.opacity = "1";
      answer.disabled = false;
      answer.removeAttribute("aria-hidden");
      if (fallback) this.logEvent("voice_end_not_reported", "web");
    },

    alertTapped(at) {
      if (this.phase !== "alert" || !this.answerReady) return;
      this.clearTimers();
      this.tapAt = Math.max(at, this.onset);
      if (Voice.stop() && this.voiceTiming && performance.now() < this.voiceTiming.end) this.voiceTiming.stopped = true;
      const rng = cryptoRng();
      this.hazardOptions = SCHED.shuffled(HAZARDS, rng);
      this.directionOptions = SCHED.shuffled(DIRECTIONS, rng);
      this.hazardChoice = null;
      this.directionChoice = null;
      this.phase = "hazard";
      this.renderQuestions();
      this.questionShownAt = performance.now();
    },

    /**
     * The two questions on one screen, as two numbered cards that fit without scrolling (spec
     * questions_after_alert.layout): 1 the 5 alarms in 2 columns (the 5th across both), 2 the 3 directions in one
     * row with the direction words on one line (wrapping naturally). Buttons in the random order drawn for this alert; the chosen one is dark
     * with a tick.
     */
    renderQuestions() {
      const qbtn = (kind, x, chosen, label, onclick) => h("button", {
        type: "button", class: `qbtn${chosen ? " chosen" : ""}`, "data-kind": kind, "data-value": x,
        "aria-pressed": chosen ? "true" : "false", onclick }, label);
      const card = (n, title, cls, buttons) => h("section", { class: `qcard ${cls}` },
        h("div", { class: "qhead" }, h("span", { class: "qnum", text: String(n) }), h("span", { text: title })),
        h("div", { class: `qgrid ${cls}` }, buttons));
      const q = h("div", { class: "questions" },
        card(1, T("study.which_hazard"), "hz", this.hazardOptions.map((x) =>
          qbtn("hazard", x, this.hazardChoice === x, hazardLabel(x), () => this.answerHazard(x)))),
        card(2, T("study.which_direction"), "dir", this.directionOptions.map((x) =>
          qbtn("direction", x, this.directionChoice === x, directionWords(x), () => this.answerDirection(x)))));
      showStudy(q);
      q.querySelectorAll(".qgrid").forEach(fitWords);
    },

    answerHazard(x) {
      const now = performance.now();
      if (this.phase !== "hazard" || now - this.questionShownAt <= 300) return;
      this.hazardChoice = x;
      this.hazardS = now - this.questionShownAt;
      if (this.directionChoice) this.answered(now); else this.renderQuestions();
    },

    answerDirection(x) {
      const now = performance.now();
      if (this.phase !== "hazard" || now - this.questionShownAt <= 300) return;
      this.directionChoice = x;
      this.directionS = now - this.questionShownAt;
      if (this.hazardChoice) this.answered(now); else this.renderQuestions();
    },

    answered(answerAt) {
      const t = this.trial;
      const hazardOK = this.hazardChoice === t.hazard;
      const directionOK = this.directionChoice === t.direction;
      this.writeRow(t, answerAt, hazardOK, directionOK);
      this.afterTrial(t, hazardOK && directionOK);
    },

    writeRow(t, answerAt, hazardOK, directionOK) {
      const shown = this.onset;
      const b = (x) => (x ? "1" : "0");
      const secs = (x) => (x == null ? "" : ((x - shown) / 1000).toFixed(3));
      const s3 = (ms) => (ms == null ? "" : (ms / 1000).toFixed(3));
      const fmtSpec = SPEC.formats.find((f) => f.raw === t.format);
      const v = this.voiceTiming;
      const voiceCols = fmtSpec.voice
        ? [v ? secs(v.start) : "", v && !v.stopped ? secs(v.end) : "", voicePhrase(t.hazard, t.direction)]
        : ["", "", ""];
      const row = [this.participant, String(t.block), t.format, state.theme, APP_LANG[state.lang], b(t.practice),
        String(t.index), t.hazard, t.alarmClass, t.direction, wall(shown), "", "",
        wall(this.tapAt), secs(this.tapAt), "0",
        this.hazardChoice, b(hazardOK), this.directionChoice, b(directionOK), b(hazardOK && directionOK), wall(answerAt),
        this.hazardOptions.join("|"), this.directionOptions.join("|"),
        ...voiceCols,
        "web", s3(this.hazardS), s3(this.directionS), "web", "", secs(answerAt)];
      this.rows.push(row);
      Outbox.push({ action: "trial", participant: this.participant, row });
      this.saveLocal();
    },

    afterTrial(t, correct) {
      this.position += 1;
      this.lastCorrect = correct;
      if (t.practice) {
        this.phase = "feedback";
        this.renderFeedback(t);
        this.timer = setTimeout(() => this.nextOrIntro(t), FEEDBACK_MS);
      } else {
        this.nextOrIntro(t);
      }
    },

    renderFeedback(t) {
      if (this.lastCorrect) {
        showStudy(h("div", { class: "study-center feedback ok" }, checkIcon(), h("p", { class: "fb-word", text: T("study.correct") })));
      } else {
        showStudy(h("div", { class: "study-center feedback" },
          h("p", { class: "gray fb-label", text: T("study.answer") }),
          h("p", { class: "fb-answer", text: `${hazardLabel(t.hazard)}\n${directionWords(t.direction)}` })));
      }
    },

    nextOrIntro(done) {
      if (this.position >= this.schedule.length) return this.finish("complete");
      const next = this.schedule[this.position];
      if (this.segment(next) !== this.segment(done)) {
        if (this.pauseRequested) { this.pauseRequested = false; this.logEvent("pause_at_intro", "after_trial"); }
        if (next.block !== done.block) this.sendInfo();       // the info (events, count) at each intro and break
        this.enterIntro(next);
      } else {
        this.waitForNextAlert();
      }
    },

    waitForNextAlert() {
      if (this.position >= this.schedule.length) return this.finish("complete");
      this.trial = this.schedule[this.position];
      if (this.pauseRequested) {
        this.pauseRequested = false;
        this.logEvent("pause", "after_trial");
        return this.enterPaused();
      }
      this.phase = "between";
      this.enterReady();
    },

    // --- pause, leaving the page, stop

    pause(from) {
      if (this.phase === "ready" || this.phase === "waiting") {
        this.clearTimers();
        this.alertToken += 1;
        this.logEvent("pause", from);
        this.pauseRequested = false;
        this.enterPaused();
      } else if (["alert", "hazard", "feedback"].includes(this.phase)) {
        if (!this.pauseRequested) this.logEvent("pause_requested", from);
        this.pauseRequested = true;
      }
    },

    enterPaused() {
      this.phase = "paused";
      this.saveLocal();
      showStudy(
        h("div", { class: "study-center" }, pauseIcon(), h("p", { class: "paused-word", text: T("study.paused") })),
        h("div", { class: "study-bottom" }, this.controls(T("study.resume"), (e) => this.resume(e))));
    },

    /** The page left the screen (another tab or app, the screen locked): as PhoneStudy.appLeftScreen. */
    leftScreen() {
      if (this.phase === "ready" || this.phase === "waiting") {
        this.pause("page_hidden");
      } else if (this.phase === "alert") {
        // the alert is cancelled, not written, and comes again after Resume
        this.clearTimers();
        this.alertToken += 1;
        Voice.stop();
        this.logEvent("trial_repeated", "page_hidden");
        this.pauseRequested = false;
        this.enterPaused();
      } else if (this.phase === "hazard" || this.phase === "feedback") {
        this.pause("page_hidden");
      }
    },

    async resume(e) {
      if (this.phase !== "paused" || this.waking) return;
      keepScreenOn();
      const reloaded = this.restored;
      if (reloaded) enterFullscreen();
      await this.wakeAudio(e && e.currentTarget, reloaded ? 20000 : 3000);
      if (this.phase !== "paused") return;          // stopped meanwhile
      this.logEvent("resume", "web");
      this.restored = false;
      const next = this.schedule[this.position];
      const prev = this.schedule[this.position - 1];
      if (reloaded && next && (!prev || this.segment(next) !== this.segment(prev))) {
        this.enterIntro(next);                       // reloaded on a part's intro or a break: show it again
        return;
      }
      this.phase = "between";
      this.waitForNextAlert();
    },

    /** A new audio context inside the tap (Voice.renew); the button waits, at most 3 s, while the voices decode. */
    async wakeAudio(btn, ms) {
      this.waking = true;
      if (btn) btn.disabled = true;
      let ok = false;
      try {
        Voice.replaced = "";
        ok = await Promise.race([Voice.wake(), new Promise((r) => setTimeout(() => r(false), ms || 3000))]);
      } catch (err) {
        ok = false;
      }
      if (Voice.replaced) this.logEvent("audio_renewed", Voice.replaced);
      if (!ok) this.logEvent("audio_not_running", "web");
      if (btn) btn.disabled = false;
      this.waking = false;
      return ok;
    },

    controls(first, action) {
      return h("div", { class: "controls" },
        first ? button(first, action, "sbtn outline") : null,
        button(T("study.stop"), () => {
          if (this.phase === "ready" || this.phase === "waiting") this.pause("web_stop");
          this.stopPage();
        }, "sbtn outline red"));
    },

    /**
     * web 1.12 (Dec 3, 2026; replaces the Stop question, as the iPhone app's build 18): "Test not finished", the
     * alerts answered, a request to finish all 55, and Continue the test (first), Submit results (ends the test and
     * opens Your tests: send, delete or take again) or Close (ends the test; the results stay in Your tests). No tick:
     * the test is complete only when the results are submitted. The test stays paused (or on its intro) behind it, so
     * a reload comes back to it paused.
     */
    stopPage() {
      if (this.phase !== "paused" && this.phase !== "intro") return;
      const from = this.phase;
      this.logEvent("stop_page", "web");
      show(h("main", { class: "card center" },
        warnIcon(),
        h("h1", { text: T("finish.not_finished") }),
        h("p", { class: "lead", text: T("finish.progress", this.rows.length) }),
        h("p", { text: T("finish.please_continue") }),
        h("div", { class: "row stack" },
          button(T("finish.continue"), (e) => {
            this.logEvent("stop_cancelled", "web");
            if (from === "intro") this.enterIntro(this.trial);
            else { this.enterPaused(); this.resume(e); }
          }, "btn primary"),
          button(T("finish.send"), () => this.stop(true), "btn"),
          button(T("study.close"), () => { this.stop(false); stepOpen(); }, "btn"))));
    },

    stop(thenSubmit) {
      if (this.phase === "off" || this.phase === "finished") return;
      this.logEvent(thenSubmit ? "stop_submit" : "stop", "web");
      this.finish("stopped");
      if (thenSubmit) stepYourTests("finish", [this.participant]);
    },

    finish(status) {
      this.clearTimers();
      this.alertToken += 1;
      Voice.stop();
      this.phase = "finished";
      this.info.status = status;
      this.info.end_time = nowString();
      Outbox.push({ action: "finish", participant: this.participant, status, info: Object.assign({}, this.info,
        { events: this.events, n_trials: this.rows.length, audio: Voice.info() }) });
      this.saveLocal();
      Active.clear();
      window.removeEventListener("beforeunload", beforeUnload);
      if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) { /* */ }
      stepFinished(this);
    },
  };

  function beforeUnload(e) {
    e.preventDefault();
    e.returnValue = "";
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { Voice.stale = true; Study.leftScreen(); }
    else if (Study.phase !== "off" && Study.phase !== "finished") keepScreenOn();
  });
  window.addEventListener("pagehide", () => { Voice.stale = true; Study.leftScreen(); });

  // ------------------------------------------------------------------------------------------------ icons

  function svgIcon(paths, color, size) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    for (const [d, fill, stroke] of paths) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", fill || "none");
      if (stroke) { p.setAttribute("stroke", stroke); p.setAttribute("stroke-width", "9"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); }
      svg.appendChild(p);
    }
    svg.style.color = color;
    return svg;
  }
  function green() { return state.theme === "light" ? "rgb(31, 122, 51)" : "rgb(48, 209, 89)"; }
  function shieldIcon() {
    return svgIcon([["M50 6 L86 20 L86 48 Q86 78 50 95 Q14 78 14 48 L14 20 Z", "currentColor"],
                    ["M32 50 L45 63 L69 37", null, state.theme === "light" ? "#fff" : "#000"]], green(), 96);
  }
  function checkIcon() {
    return svgIcon([["M50 6 A44 44 0 1 1 49.9 6 Z", "currentColor"],
                    ["M29 51 L44 66 L72 36", null, state.theme === "light" ? "#fff" : "#000"]], green(), 80);
  }
  function warnIcon() {        // not finished (web 1.12): amber, as the pause icon
    return svgIcon([["M50 6 A44 44 0 1 1 49.9 6 Z", "currentColor"],
                    ["M50 26 L50 56 M50 73 L50 74", null, state.theme === "light" ? "#fff" : "#000"]],
                   state.theme === "light" ? "rgb(140, 98, 0)" : "rgb(255, 214, 10)", 80);
  }
  function mailIcon() {        // all 55 answered, results not submitted yet (web 1.12): no tick before submitting
    const ink = state.theme === "light" ? "#fff" : "#000";
    return svgIcon([["M50 6 A44 44 0 1 1 49.9 6 Z", "currentColor"],
                    ["M27 34 L73 34 L73 66 L27 66 Z", null, ink], ["M27 36 L50 53 L73 36", null, ink]], green(), 80);
  }
  function pauseIcon() {
    return svgIcon([["M50 6 A44 44 0 1 1 49.9 6 Z", "currentColor"],
                    ["M40 32 L40 68 M60 32 L60 68", null, state.theme === "light" ? "#fff" : "#000"]],
                   state.theme === "light" ? "rgb(179, 128, 0)" : "rgb(255, 214, 10)", 80);
  }

  // ------------------------------------------------------------------------------------------------ step 9: finished

  /**
   * Finished: the ID, then "saved" only once the database has confirmed every request of this test (with no
   * database set, it says the results are kept in this browser, never that they were sent). Send results by email
   * opens Your tests.
   */
  function stepFinished(study) {
    const status = h("p", { class: "msg" });
    const extra = h("div", null);
    let gaveUpTimer = null;
    let offered = false;
    const offerEmail = () => {
      if (offered) return;
      offered = true;
      extra.append(h("p", { text: T("web.download_text") }));
    };
    const update = () => {
      const left = Outbox.pending(study.participant);
      if (!CFG.endpoint) {
        status.textContent = T("web.kept_here");        // no database set (trying the page out): nothing was sent
      } else if (left === 0) {
        status.textContent = T("web.saved");
        clearTimeout(gaveUpTimer);
      } else {
        status.textContent = Outbox.failures > 0 ? T("web.not_sent") : T("web.sending");
        if (Outbox.failures >= 3) offerEmail();
      }
    };
    Outbox.listeners = [update];
    // the email is pointed to when sending has failed three times, or after 45 s without success
    if (CFG.endpoint) gaveUpTimer = setTimeout(() => { if (Outbox.pending(study.participant)) offerEmail(); }, 45000);
    // web 1.12: no tick and no "Thank you" before the results are submitted (the tick comes on stepSentThanks)
    const stopped = study.info.status === "stopped";
    show(h("main", { class: "card center" },
      stopped ? warnIcon() : mailIcon(),
      h("h1", { text: T(stopped ? "finish.not_finished" : "finish.last_step") }),
      h("p", { class: "lead", text: stopped ? T("finish.progress", study.rows.length) : T("finish.all_answered") }),
      h("p", { class: "muted", text: T("finish.your_code") }),
      h("p", { class: "pid", text: study.participant }),
      h("p", { text: T(stopped ? "finish.send_prompt" : "finish.complete_note") }),
      status, extra,
      button(T("finish.send"), () => { clearTimeout(gaveUpTimer); stepYourTests("finish", [study.participant]); },
             "btn primary"),                       // web 1.12: the last step, so the main button
      h("p", { class: "muted contact" }, withMailLinks(T("finish.contact")))));
    update();
    Outbox.flush();
  }

  // ------------------------------------------------------------------------------------------------ your tests

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  /** A .zip of [path, bytes] entries, stored (no compression), UTF-8 names; a path's folders come from its name. */
  function makeZip(entries, date) {
    const enc = new TextEncoder();
    const time = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)) & 0xffff;
    const day = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
    const parts = [];
    const central = [];
    let offset = 0;
    for (const [path, data] of entries) {
      const name = enc.encode(path);
      const crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x0800, true);                  // UTF-8 names
      local.setUint16(10, time, true);
      local.setUint16(12, day, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, data.length, true);
      local.setUint32(22, data.length, true);
      local.setUint16(26, name.length, true);
      parts.push(new Uint8Array(local.buffer), name, data);
      const head = new DataView(new ArrayBuffer(46));
      head.setUint32(0, 0x02014b50, true);
      head.setUint16(4, 20, true);
      head.setUint16(6, 20, true);
      head.setUint16(8, 0x0800, true);
      head.setUint16(12, time, true);
      head.setUint16(14, day, true);
      head.setUint32(16, crc, true);
      head.setUint32(20, data.length, true);
      head.setUint32(24, data.length, true);
      head.setUint16(28, name.length, true);
      head.setUint32(42, offset, true);
      central.push(new Uint8Array(head.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const size = central.reduce((n, x) => n + x.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((n, x) => n + x.length, 0));
    let at = 0;
    for (const x of all) { out.set(x, at); at += x.length; }
    return out;
  }

  function base64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  /** JSON with the keys sorted at every level and 2-space indents (as tools/export_to_input.py writes study_info). */
  function sortedJSON(value) {
    const sort = (v) => (Array.isArray(v) ? v.map(sort)
      : v && typeof v === "object" ? Object.keys(v).sort().reduce((o, k) => { o[k] = sort(v[k]); return o; }, {}) : v);
    return JSON.stringify(sort(value), null, 2);
  }

  /**
   * One test as the session folder of the iPhone apps: session_<stamp>/response_log_<stamp>.csv (StudyLog.header's
   * columns, one row per trial in the order shown) and study_info_<stamp>.json, the same files
   * tools/export_to_input.py writes; <stamp> is the test's start time (yyyyMMdd_HHmmss).
   */
  function sessionFolder(rec) {
    const info0 = rec.info || {};
    const p = rec.participant;
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(info0.start_time || "");
    const m2 = /^(\d{8})-(\d{4})/.exec(p || "");
    const stamp = m ? `${m[1]}${m[2]}${m[3]}_${m[4]}${m[5]}${m[6]}` : m2 ? `${m2[1]}_${m2[2]}00` : "00000000_000000";
    const col = (name) => LOG_HEADER.indexOf(name);
    const seen = new Set();
    const rows = [];
    for (const r of rec.rows || []) {
      const key = [r[col("block")], r[col("practice")], r[col("trial")]].join("|");
      if (!seen.has(key)) { seen.add(key); rows.push(r.map((x) => (x == null ? "" : String(x)))); }
    }
    const at = col("alert_time"), bl = col("block");
    rows.sort((a, b) => (a[at] < b[at] ? -1 : a[at] > b[at] ? 1 : (parseInt(a[bl], 10) || 0) - (parseInt(b[bl], 10) || 0)));
    const cell = (x) => (/[",\r\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x);
    const csv = [LOG_HEADER, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";
    const info = Object.assign({}, info0, { participant: p, platform: "web_app", status: rec.status, n_trials: rows.length,
      server_started: "", server_updated: "" });
    const enc = new TextEncoder();
    // UTF-8 with a byte order mark, as the apps write it since Dec 2, 2026, so Excel shows every language right
    return { stamp, files: [[`session_${stamp}/response_log_${stamp}.csv`, enc.encode("\ufeff" + csv)],
                            [`session_${stamp}/study_info_${stamp}.json`, enc.encode(sortedJSON(info))]] };
  }

  /**
   * One test's results as <ID>.zip with its session folder (as the iPhone app's email), for the email; text is the
   * same data as one JSON, which the server checks before it sends the zip.
   */
  function resultsFile(rec) {
    const data = {
      file: "SoundGuard Alert Test web app: the results of one test",
      participant: rec.participant,
      study_info: Object.assign({}, rec.info, { status: rec.status, n_trials: (rec.rows || []).length }),
      response_log_columns: LOG_HEADER,
      response_log: rec.rows || [],
    };
    const text = JSON.stringify(data, null, 1);
    const zip = makeZip(sessionFolder(rec).files, new Date());
    return { name: `${rec.participant}.zip`, participant: rec.participant, text, zip,
             blob: new Blob([zip], { type: "application/zip" }) };
  }

  /** Complete, Stopped after n of 55 alerts, or (the page was closed during the test) Not finished: n of 55. */
  function testStatus(rec) {
    if (rec.status === "complete") return T("tests.complete");
    return T(rec.status === "stopped" ? "tests.stopped" : "tests.unfinished", rec.alerts_done || 0);
  }

  /**
   * Your tests: the tests done in this browser, newest first, each with a tick box and Sent by email or Not sent yet.
   * Send by email asks the study's server to email the ticked tests' results files to the study address (when it
   * cannot: the participant's own email app, stepEmailFallback); Delete removes the ticked tests here and marks them
   * deleted in the database; Take the test again starts at the Language and appearance step. From the Open page it
   * uses the last test's language.
   */
  function stepYourTests(from, preselect, message) {
    Outbox.listeners = [];
    const tests = Sessions.list().sort((a, b) => String(b.started).localeCompare(String(a.started)));
    if (from === "open" && tests.length && tests[0].lang) {
      state.lang = tests[0].lang;
      document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
    }
    const ticked = new Set((preselect || []).filter((id) => tests.some((t) => t.participant === id)));
    const status = h("p", { class: "msg", "aria-live": "polite", text: message || "" });
    const send = button(T("tests.send", ticked.size), () => sendByEmail(), "btn primary");
    // web 1.12: one unfinished test ticked that was not submitted can be continued (Continue the unfinished test)
    const continuable = () => {
      if (ticked.size !== 1) return null;
      const t = tests.find((x) => ticked.has(x.participant));
      return t && t.status !== "complete" && !t.emailed && (t.alerts_done || 0) < (t.alerts_total || 55) && t.info
        ? t : null;
    };
    const goOn = button(T("tests.continue"), () => {
      const t = continuable();
      if (t) { Outbox.listeners = []; Study.continueTest(t); }
    }, "btn primary continue");
    const goOnNote = h("p", { class: "muted", text: T("tests.continue_note") });
    const del = button(T("tests.delete", ticked.size), () => confirmDelete(), "btn danger");
    const boxes = [];
    // Select all ticks every test (to send or delete them together); Deselect all when all are ticked
    const allTicked = () => tests.length > 0 && tests.every((t) => ticked.has(t.participant));
    const selectAll = button(T("tests.select_all"), () => {
      const all = !allTicked();
      ticked.clear();
      if (all) tests.forEach((t) => ticked.add(t.participant));
      boxes.forEach((b) => { b.checked = ticked.has(b.dataset.id); });
      refresh();
    }, "btn link select-all");
    const refresh = () => {
      send.disabled = del.disabled = ticked.size === 0;
      goOn.style.display = goOnNote.style.display = continuable() ? "" : "none";   // .btn sets display: block
      send.textContent = T("tests.send", ticked.size);
      del.textContent = T("tests.delete", ticked.size);
      selectAll.textContent = T(allTicked() ? "tests.deselect_all" : "tests.select_all");
    };
    const rows = tests.map((t) => {
      const box = h("input", { type: "checkbox", "data-id": t.participant, "aria-label": t.participant });
      boxes.push(box);
      box.checked = ticked.has(t.participant);
      box.addEventListener("change", () => {
        if (box.checked) ticked.add(t.participant); else ticked.delete(t.participant);
        refresh();
      });
      return h("label", { class: "test-row" }, box,
        h("span", { class: "test-text" },
          h("span", { class: "test-id", text: t.participant }),
          h("span", { class: "muted", text: String(t.started || "").slice(0, 16) }),
          h("span", { text: testStatus(t) }),
          t.emailed ? h("span", { class: "test-sent", text: T("tests.sent") })
                    : h("span", { class: "test-not-sent", text: T("tests.not_sent") })));
    });
    refresh();

    const sendByEmail = async () => {
      const chosen = tests.filter((t) => ticked.has(t.participant));
      if (!chosen.length || send.disabled) return;
      const files = chosen.map(resultsFile);
      if (!CFG.endpoint) return stepEmailFallback(files, from);
      send.disabled = del.disabled = true;
      status.textContent = T("web.email_sending");
      // the study's server emails the files to the study address (one email for this tap); marked sent only on its ok
      const ok = await sendEmailViaServer(files);
      if (ok) {
        files.forEach((f) => Sessions.update(f.participant, { emailed: nowString(), emailed_by: "server" }));
        stepSentThanks(from);
      } else {
        stepEmailFallback(files, from);
      }
    };

    const confirmDelete = () => {
      const ids = [...ticked];
      if (!ids.length) return;
      const box = h("div", { class: "pmodal-back" },
        h("div", { class: "pmodal", role: "dialog", "aria-modal": "true" },
          h("p", { text: T("web.tests_delete_confirm") }),
          button(T("tests.delete_yes"), () => {
            box.remove();
            Sessions.remove(ids);
            for (const id of ids) {
              Outbox.dropFor(id);
              // the database keeps the rows and marks the test deleted (it does not count)
              if (CFG.endpoint) Outbox.push({ action: "delete", participant: id });
            }
            stepYourTests(from, []);
          }, "btn danger-fill"),
          button(T("study.cancel"), () => box.remove(), "btn")));
      app.appendChild(box);
    };

    const back = () => {
      if (from === "finish" && Study.phase === "finished" && Sessions.get(Study.participant)) stepFinished(Study);
      else stepOpen();
    };

    show(h("main", { class: "card" },
      h("h1", { text: T("home.your_tests") }),
      h("p", { class: "lead", text: T("tests.intro", STUDY_EMAIL) }),
      tests.length ? h("div", { class: "tests-head" }, h("span", { text: T("tests.list") }), selectAll) : null,
      tests.length ? h("div", { class: "tests" }, rows) : h("p", { text: T("web.tests_empty") }),
      status,
      tests.length ? h("div", { class: "stack" }, goOnNote, goOn) : null,
      tests.length ? h("div", { class: "row" }, send, del) : null,
      h("div", { class: "stack" },
        button(T("tests.again"), () => takeTestAgain(), "btn primary"),
        button(T("nav.back"), back, "btn"))));
  }

  /** POST the results files to the study's server, which emails them to the study address. True when it answered ok. */
  async function sendEmailViaServer(files) {
    try {
      const r = await post({ action: "email", uid: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        participants: files.map((f) => f.participant),
        files: files.map((f) => ({ participant: f.participant, name: f.name, text: f.text, zip: base64(f.zip) })) }, 60000);
      return !!(r && r.ok);
    } catch (e) {
      return false;
    }
  }

  /**
   * When the server cannot send (or no server is set): the participant sends the email. Numbered steps, then one
   * button that saves the file(s) and opens an email to the study address; then finish.attach_send with the steps
   * again. Never "Sent" here, and the tests stay Not sent yet (the page cannot see whether that email was sent).
   */
  function stepEmailFallback(files, from) {
    const names = files.map((f) => f.name).join(", ");
    const go = button(T("web.fallback_go"), () => {
      files.forEach((f) => Links.save(f.name, f.blob));
      const codes = files.map((f) => f.participant).join(", ");
      Links.open(`mailto:${STUDY_EMAIL}?subject=${encodeURIComponent(codes)}&body=${encodeURIComponent(T("tests.email_body", codes))}`);
      stepAttachSend(names, from);
    }, "btn primary");
    // the forward button beside Back in the pinned bottom row, as on the other pages
    show(h("main", { class: "card" },
      h("h1", { text: T("finish.send") }),
      h("p", { text: T(CFG.endpoint ? "web.fallback_intro" : "web.fallback_intro_no_server") }),
      emailSteps(names),
      h("div", { class: "row" }, button(T("nav.back"), () => stepYourTests(from, files.map((f) => f.participant)), "btn"), go)));
  }

  /** After the participant's email app was opened: attach the saved file and tap Send (the steps again). */
  function stepAttachSend(names, from) {
    Outbox.listeners = [];
    show(h("main", { class: "card attach-send" },
      h("h1", { text: T("finish.send") }),
      h("p", { class: "lead", text: T("finish.attach_send") }),
      emailSteps(names),
      button(T("home.your_tests"), () => stepYourTests(from, []), "btn")));
  }

  /** The three steps of sending the results file from the participant's own email app. */
  function emailSteps(names) {
    return h("ol", { class: "email-steps" },
      h("li", { text: T("web.fallback_step1", names) }),
      h("li", { text: T("web.fallback_step2", STUDY_EMAIL) }),
      h("li", { text: T("web.fallback_step3") }));
  }

  /** "Sent. Thank you! You can close this page.", only after the server answered ok. */
  function stepSentThanks(from) {
    Outbox.listeners = [];
    show(h("main", { class: "card center thanks" },
      checkIcon(),
      h("h1", { text: T("finish.emailed_page") })));     // submitted: nothing left to do (no Your tests here)
  }

  /** Take the test again: from the Language and appearance step, with a new ID (and so a new schedule) at Start. */
  function takeTestAgain() {
    Outbox.listeners = [];
    Study.phase = "off";
    state.background = {};
    state.qIndex = 0;
    state.soundOK = false;
    state.fine = FINE.default;
    state.model = SHOWN_MODEL;
    state.watchChoice = "none";
    state.size = null;
    state.preview = { opened: 0, views: 0, voice_plays: 0 };
    state.previewAt = null;
    state.theme = DEFAULT_THEME;
    applyTheme();
    stepLanguage();
  }

  // ------------------------------------------------------------------------------------------------ start

  Outbox.load();
  Outbox.flush();         // anything left from an earlier visit
  window.__alertTest = { state, T, Study, Outbox, Voice, Sessions, Active, Links, resultsFile, sessionFolder, base64, steps: { stepOpen, stepLanguage,
    stepConsent, stepBackground, stepAlertSize, stepSound, stepHowItWorks, stepFinished, stepClosed,
    stepYourTests } };
  applyTheme();
  const activeTest = Active.get() && Sessions.get(Active.get());
  if (activeTest && activeTest.info && activeTest.status === "started" && (activeTest.rows || []).length < activeTest.alerts_total) {
    Study.restore(activeTest);
  } else {
    Active.clear();
    const su = Setup.get();
    if (su) restoreSetup(su); else stepOpen();
  }

  /** web 1.11: back to the page before the test where the participant was when the page reloaded (Setup). */
  function restoreSetup(su) {
    state.lang = SPEC.languages.includes(su.lang) ? su.lang : "en";
    document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
    state.theme = su.theme === "dark" ? "dark" : DEFAULT_THEME;
    state.background = su.background || {};
    state.qIndex = su.qIndex || 0;
    state.watchChoice = su.watchChoice || "none";
    state.model = WM.list.find((m) => m.raw === su.model) || SHOWN_MODEL;
    state.fine = typeof su.fine === "number" ? su.fine : FINE.default;
    state.size = null;
    if (su.preview) state.preview = su.preview;
    state.previewAt = su.previewAt || null;
    applyTheme();
    const steps = { language: () => stepLanguage(state.lang), consent: stepConsent, background: stepBackground,
      alert_size: stepAlertSize, preview: stepPreview, sound: stepSound, how: stepHowItWorks };
    try { (steps[su.step] || stepOpen)(); } catch (e) { stepOpen(); }
  }
})();
