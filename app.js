// FR IV Prep — game layer + practice engine
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const KEY = "fr4-prep-v1";
const ACCENTS = ["é", "è", "ê", "à", "â", "ç", "î", "ï", "ô", "û", "ù", "ë", "œ", "’", "-"];
const DAILY_GOAL = 30;
const BLITZ_TIME = 60;

const DEFAULTS = { stats: {}, best: 0, missed: [], xp: 0, days: {}, dayStreak: 0, lastGoalDay: null, badges: {}, blitzBest: 0, examBest: 0, sound: true, fixed: 0, correct: 0 };
let store = load();
function load() {
  try { return Object.assign(structuredClone(DEFAULTS), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { return structuredClone(DEFAULTS); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(store)); }

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const catById = (id) => CATEGORIES.find((c) => c.id === id);
const buildCat = (c) => c.build().map((it) => ({ ...it, cat: c.id }));
const dayKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };
const todayCount = () => store.days[dayKey()] || 0;
const liveDayStreak = () => (store.lastGoalDay === dayKey() || store.lastGoalDay === yesterday() ? store.dayStreak : 0);

/* ---------- levels ---------- */
const TITLES = [[1, "Débutant"], [3, "Curieux"], [5, "Apprenti"], [8, "Bon élève"], [11, "Élève modèle"], [15, "Grammairien"], [20, "Prof"], [25, "Académicien"], [32, "Victor Hugo"], [40, "Molière"]];
const need = (n) => 60 + 40 * n;
function levelInfo(xp = store.xp) {
  let n = 1, x = xp;
  while (x >= need(n)) { x -= need(n); n++; }
  const title = TITLES.filter(([l]) => n >= l).pop()[1];
  return { n, into: x, need: need(n), title };
}
const mult = (streak) => 1 + Math.min(4, Math.floor(streak / 5)) * 0.5;

/* ---------- mastery ---------- */
function stars(id) {
  const s = store.stats[id] || { r: 0, t: 0 }, acc = s.t ? s.r / s.t : 0;
  if (s.r >= 150 && acc >= 0.85) return 3;
  if (s.r >= 60 && acc >= 0.75) return 2;
  if (s.r >= 20) return 1;
  return 0;
}
const starHtml = (n) => `<span class="stars">${[0, 1, 2].map((i) => `<i class="${i < n ? "on" : ""}">★</i>`).join("")}</span>`;

/* ---------- badges ---------- */
const BADGES = [
  ["first", "🌱", "Premier pas", "Get your first answer right"],
  ["s10", "🔥", "En feu", "10 in a row"],
  ["s25", "☄️", "Inarrêtable", "25 in a row"],
  ["s50", "🤖", "Machine", "50 in a row"],
  ["c100", "💯", "Centurion", "100 correct answers"],
  ["c500", "🏛️", "Bâtisseur", "500 correct answers"],
  ["c1000", "👑", "Mille", "1,000 correct answers"],
  ["goal", "🎯", "Objectif", "Hit the daily goal"],
  ["d3", "📅", "Régulier", "3-day streak"],
  ["d7", "🗓️", "Semaine parfaite", "7-day streak"],
  ["b15", "⚡", "Éclair", "15 in Blitz"],
  ["b25", "🌩️", "Foudre", "25 in Blitz"],
  ["e90", "🎓", "Prêt", "90%+ on the exam simulator"],
  ["e100", "💎", "Parfait", "100% on the exam simulator"],
  ["all", "🧭", "Explorateur", "Answer in every category"],
  ["star3", "🏆", "Maître", "3 stars in a category"],
  ["fix10", "🩹", "Correcteur", "Clear 10 old mistakes"],
  ["l10", "🚀", "Niveau 10", "Reach level 10"],
  ["l20", "🌟", "Niveau 20", "Reach level 20"],
  ["night", "🦉", "Hibou", "Practice after 10 pm"],
];
function unlock(id) {
  if (store.badges[id]) return;
  store.badges[id] = Date.now();
  const b = BADGES.find((x) => x[0] === id);
  toast(`<span class="tbig">${b[1]}</span><div><b>Badge : ${b[2]}</b><small>${b[3]}</small></div>`);
  sfx.badge(); confetti(60);
}
function checkBadges() {
  if (store.correct >= 1) unlock("first");
  if (store.best >= 10) unlock("s10");
  if (store.best >= 25) unlock("s25");
  if (store.best >= 50) unlock("s50");
  if (store.correct >= 100) unlock("c100");
  if (store.correct >= 500) unlock("c500");
  if (store.correct >= 1000) unlock("c1000");
  if (store.dayStreak >= 3) unlock("d3");
  if (store.dayStreak >= 7) unlock("d7");
  if (store.blitzBest >= 15) unlock("b15");
  if (store.blitzBest >= 25) unlock("b25");
  if (CATEGORIES.every((c) => store.stats[c.id]?.t)) unlock("all");
  if (CATEGORIES.some((c) => stars(c.id) === 3)) unlock("star3");
  if (store.fixed >= 10) unlock("fix10");
  const L = levelInfo().n;
  if (L >= 10) unlock("l10");
  if (L >= 20) unlock("l20");
  const h = new Date().getHours();
  if (h >= 22 || h < 4) unlock("night");
}

/* ---------- sound ---------- */
let AC = null;
function tone(f, d = 0.12, type = "sine", vol = 0.12, when = 0) {
  if (!store.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  } catch {}
}
const semis = (base, n) => base * Math.pow(2, n / 12);
const sfx = {
  ok(streak) { const b = semis(523, Math.min(streak, 14)); tone(b, 0.12, "triangle", 0.13); tone(b * 1.5, 0.18, "triangle", 0.11, 0.07); },
  no() { tone(180, 0.22, "sawtooth", 0.06); tone(140, 0.3, "sawtooth", 0.05, 0.08); },
  level() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, "triangle", 0.12, i * 0.08)); },
  badge() { [880, 1175, 1568].forEach((f, i) => tone(f, 0.25, "sine", 0.1, i * 0.06)); },
  tick() { tone(1200, 0.04, "square", 0.03); },
  combo() { [784, 988, 1175].forEach((f, i) => tone(f, 0.12, "square", 0.05, i * 0.05)); },
};

/* ---------- confetti ---------- */
const cv = document.createElement("canvas"); cv.id = "fx"; document.body.appendChild(cv);
const cx = cv.getContext("2d"); let parts = [], raf = 0;
function sizeCv() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
addEventListener("resize", sizeCv); sizeCv();
const COLS = ["#3d6bff", "#ffffff", "#ff4d5e", "#ffd23f", "#2fd07a", "#b38cff"];
function confetti(n = 120, x = innerWidth / 2, y = innerHeight / 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 5, c: COLS[i % COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, life: 120 + Math.random() * 60 });
  }
  if (!raf) loop();
}
function loop() {
  const d = devicePixelRatio; cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.life-- > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    cx.save(); cx.translate(p.x * d, p.y * d); cx.rotate(p.rot); cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 40);
    cx.fillRect(-p.r * d / 2, -p.r * d / 4, p.r * d, p.r * d / 2); cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(loop) : 0;
  if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
}

/* ---------- toasts & floaters ---------- */
const toasts = document.createElement("div"); toasts.id = "toasts"; document.body.appendChild(toasts);
function toast(html, ms = 2800) {
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; toasts.appendChild(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, ms);
}
function floater(text, el, cls = "") {
  const r = el.getBoundingClientRect(), f = document.createElement("div");
  f.className = "floater " + cls; f.textContent = text;
  f.style.left = r.left + r.width / 2 + "px"; f.style.top = r.top + "px";
  document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}
function bigPop(text) {
  const d = document.createElement("div"); d.className = "streakpop"; d.textContent = text;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1200);
}

/* ---------- answer checking ---------- */
function norm(s) {
  return s.normalize("NFC").toLowerCase()
    .replace(/[’‘`´]/g, "'").replace(/'\s+/g, "'")
    .replace(/\s*-\s*/g, "-").replace(/\s+/g, " ")
    .replace(/\s*[?!.]+\s*$/, "").trim();
}
const bare = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe");
function check(input, item) {
  const u = norm(input);
  if (!u) return "empty";
  const cands = item.answers.flatMap((a) => [a, ...(item.prefixes || []).map((p) => p + a)]).map(norm);
  if (cands.includes(u)) return "ok";
  if (cands.some((c) => bare(c) === bare(u))) return "accent";
  return "no";
}

/* ---------- header widgets ---------- */
function hud() {
  const L = levelInfo(), t = todayCount(), p = Math.min(100, (t / DAILY_GOAL) * 100), ds = liveDayStreak();
  return `<div class="hud">
    <div class="lvl" title="${L.into}/${L.need} XP"><b>${L.n}</b><div><span>${L.title}</span><div class="xpbar"><i style="width:${(L.into / L.need) * 100}%"></i></div></div></div>
    <div class="goal" title="Daily goal: ${DAILY_GOAL} correct"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="g0"/><circle cx="18" cy="18" r="15" class="g1" style="stroke-dasharray:${p * 0.942} 94.2"/></svg><span>${t >= DAILY_GOAL ? "✓" : t}</span></div>
    <div class="days ${ds ? "lit" : ""}" title="Days in a row with the daily goal">🔥 ${ds}</div>
    <button class="snd" id="snd" title="Sound">${store.sound ? "🔊" : "🔇"}</button>
  </div>`;
}
function bindHud() {
  const b = $("#snd"); if (b) b.onclick = () => { store.sound = !store.sound; save(); b.textContent = store.sound ? "🔊" : "🔇"; };
}

/* ---------- home ---------- */
function home() {
  if (S?.timer) clearInterval(S.timer);
  S = null;
  if (location.hash) history.replaceState(null, "", location.pathname);
  const tot = Object.values(store.stats).reduce((a, s) => ({ r: a.r + s.r, t: a.t + s.t }), { r: 0, t: 0 });
  const acc = tot.t ? Math.round((tot.r / tot.t) * 100) + "%" : "–";
  const pools = CATEGORIES.map((c) => [c, c.build().length]);
  const total = pools.reduce((a, [, n]) => a + n, 0);
  const got = Object.keys(store.badges).length;
  const t = todayCount();
  app.innerHTML = `
  <div class="top">
    <div class="brand"><div class="flag"><i></i><i></i><i></i></div>FR IV Prep</div>
    ${hud()}
  </div>
  <section class="hero">
    <div>
      <h1>Write it <span>right</span>.<br>Conjugue sans fautes.</h1>
      <p>${total.toLocaleString()} problems. Combos, levels, badges. ${t >= DAILY_GOAL ? "Daily goal done. Keep the streak going tomorrow 🔥" : `<b>${DAILY_GOAL - t}</b> more correct today to hit your goal.`}</p>
    </div>
    <div class="stats">
      <div class="stat"><b>${store.correct}</b><span>Correct</span></div>
      <div class="stat"><b>${acc}</b><span>Accuracy</span></div>
      <div class="stat"><b>🔥 ${store.best}</b><span>Best combo</span></div>
    </div>
  </section>
  <section class="modes">
    <button class="mode m4" data-mode="blitz"><span class="big">⚡</span><h3>Blitz</h3><p>${BLITZ_TIME} seconds. Best: <b>${store.blitzBest}</b></p></button>
    <button class="mode m1" data-mode="exam"><span class="big">📝</span><h3>Exam simulator</h3><p>25 mixed. Best: <b>${store.examBest}%</b></p></button>
    <button class="mode m2" data-mode="missed" ${store.missed.length ? "" : "disabled"}><span class="big">🎯</span><h3>Fix my mistakes</h3><p>${store.missed.length ? store.missed.length + " to redo · 2× XP" : "Nothing missed yet"}</p></button>
    <button class="mode m3" data-mode="all"><span class="big">🔀</span><h3>Endless mix</h3><p>Everything, shuffled</p></button>
  </section>
  <div class="sec"><h2>Categories</h2><span>★ mastery: 20 · 60 · 150 correct</span></div>
  <section class="grid">
    ${pools.map(([c, n]) => {
      const s = store.stats[c.id] || { r: 0, t: 0 }, p = s.t ? Math.round((s.r / s.t) * 100) : 0, st = stars(c.id);
      return `<button class="cat ${st === 3 ? "gold" : ""}" data-cat="${c.id}" style="--c:${c.color}">
        <span class="tagx">${c.exam}</span>
        <div class="ic">${c.icon}</div><h3>${c.name}</h3><div class="sub">${c.sub}</div>
        <div class="meta"><span>${n} problems</span>${starHtml(st)}</div>
        <div class="bar"><i style="width:${Math.min(100, (s.r / 150) * 100)}%"></i></div>
        <div class="meta2">${s.t ? `${s.r} correct · ${p}%` : "not started"}</div></button>`;
    }).join("")}
  </section>
  <div class="sec" style="margin-top:34px"><h2>Badges</h2><span>${got} / ${BADGES.length}</span></div>
  <section class="badges">
    ${BADGES.map(([id, ic, name, how]) => `<div class="badge ${store.badges[id] ? "got" : ""}" title="${esc(how)}"><span>${ic}</span><b>${name}</b><small>${how}</small></div>`).join("")}
  </section>
  <footer>Progress is saved in this browser. <button id="reset">Reset progress</button></footer>`;
  bindHud();
  app.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => start({ type: "cat", cat: b.dataset.cat })));
  app.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => start({ type: b.dataset.mode })));
  $("#reset").onclick = () => { if (confirm("Reset all progress, XP and badges?")) { store = structuredClone(DEFAULTS); save(); home(); } };
}

/* ---------- session ---------- */
let S = null, autoT = 0;
function start(opts) {
  let queue, title, sub, color, total = null;
  if (opts.type === "cat") {
    const c = catById(opts.cat);
    queue = shuffle(buildCat(c)); title = c.name; sub = c.sub; color = c.color;
  } else if (opts.type === "exam") {
    const all = shuffle(CATEGORIES.flatMap((c) => shuffle(buildCat(c)).slice(0, 4)));
    queue = all.slice(0, 25); total = 25; title = "Exam simulator"; sub = "Corrections at the end"; color = "#7c5cff";
  } else if (opts.type === "missed") {
    queue = shuffle(store.missed.map((m) => ({ ...m }))); total = queue.length; title = "Fix my mistakes"; sub = "2× XP · get it right to clear it"; color = "#ff5c6c";
  } else if (opts.type === "blitz") {
    queue = shuffle(CATEGORIES.flatMap(buildCat).filter((i) => !i.long)); title = "Blitz"; sub = "Go go go"; color = "#ffd23f";
  } else {
    queue = shuffle(CATEGORIES.flatMap(buildCat)); title = "Endless mix"; sub = "All categories"; color = "#22c3a6";
  }
  S = { opts, queue, title, sub, color, total, idx: 0, right: 0, done: 0, streak: 0, xp: 0, results: [], state: "ask", t0: Date.now() };
  if (opts.type === "blitz") { S.left = BLITZ_TIME; S.timer = setInterval(blitzTick, 1000); }
  history.pushState(null, "", "#play");
  renderPractice();
}
function blitzTick() {
  if (!S) return;
  S.left--;
  const el = $("#clock");
  if (el) { el.textContent = "⏱ " + S.left; el.classList.toggle("hot", S.left <= 10); }
  if (S.left <= 5 && S.left > 0) sfx.tick();
  if (S.left <= 0) { clearInterval(S.timer); S.timer = 0; finish(); }
}

function renderPractice() {
  clearTimeout(autoT);
  const it = S.queue[S.idx];
  if (!it) return finish();
  const c = catById(it.cat);
  const color = S.opts.type === "cat" ? S.color : c.color;
  const prog = S.total ? (S.done / S.total) * 100 : S.opts.type === "blitz" ? (S.left / BLITZ_TIME) * 100 : Math.min(100, (todayCount() / DAILY_GOAL) * 100);
  const m = mult(S.streak);
  app.innerHTML = `
  <div class="ptop" style="--c:${color}">
    <button class="back" id="back" title="Back">←</button>
    <div class="ptitle"><h2>${esc(S.title)}</h2><span>${esc(S.sub)}</span></div>
    ${S.opts.type === "blitz" ? `<div class="chip clock" id="clock">⏱ ${S.left}</div>` : ""}
    ${S.opts.type === "exam" || S.opts.type === "blitz" ? "" : `<button class="chip btn" id="rules">📖 Rules</button>`}
    <div class="chip combo ${m > 1 ? "hot" : ""}" id="combo">🔥 ${S.streak}${m > 1 ? ` <em>×${m}</em>` : ""}</div>
    <div class="chip" id="score">${S.opts.type === "blitz" ? "⚡ " + S.right : "✨ " + S.xp + " XP"}</div>
  </div>
  <div class="progress ${S.opts.type === "blitz" ? "blitz" : ""}"><i id="pbar" style="width:${prog}%"></i></div>
  <div class="card" id="card" style="--c:${color}">
    <div><span class="ctag">${c.icon} ${esc(it.tag)}</span>${it.note ? `<span class="note">(${esc(it.note)})</span>` : ""}${S.total ? `<span class="count">${S.done + 1} / ${S.total}</span>` : ""}</div>
    <div class="q">${esc(it.q).replace("___", '<span class="blank"></span>')}</div>
    <div class="inrow">
      <input id="answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${it.long ? "Write the whole question…" : "Type your answer…"}">
      <button class="go" id="go">Check</button>
    </div>
    <div class="accents">${ACCENTS.map((a) => `<button data-k="${a}" tabindex="-1">${a}</button>`).join("")}</div>
    <div class="fb" id="fb"></div>
    <div class="below"><span><kbd>Enter</kbd> check · <kbd>Enter</kbd> next</span><button id="skip">${S.opts.type === "blitz" ? "Skip" : "I don't know"}</button></div>
  </div>`;
  const input = $("#answer");
  input.focus();
  S.state = "ask";
  $("#back").onclick = () => (S.done && (S.opts.type === "exam" || S.opts.type === "blitz") ? finish() : home());
  if ($("#rules")) $("#rules").onclick = () => showRules(c);
  $("#go").onclick = submit;
  $("#skip").onclick = () => (S.state === "ask" ? grade(true) : next());
  input.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } };
  app.querySelectorAll("[data-k]").forEach((b) => {
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => {
      const k = b.dataset.k === "’" ? "'" : b.dataset.k, s = input.selectionStart, e = input.selectionEnd;
      input.value = input.value.slice(0, s) + k + input.value.slice(e);
      input.setSelectionRange(s + k.length, s + k.length); input.focus();
    };
  });
}

function submit() { S.state === "ask" ? grade(false) : next(); }

function grade(skipped) {
  const it = S.queue[S.idx], input = $("#answer"), val = input.value;
  const res = skipped ? "no" : check(val, it);
  if (res === "empty") { input.focus(); return; }
  S.state = "shown";
  const ok = res === "ok", mode = S.opts.type, exam = mode === "exam", blitz = mode === "blitz";
  S.done++;
  const st = (store.stats[it.cat] = store.stats[it.cat] || { r: 0, t: 0 });
  st.t++;
  const sig = it.cat + "|" + it.q + "|" + (it.note || "") + "|" + it.tag;
  const lvlBefore = levelInfo().n, starsBefore = stars(it.cat);
  let gained = 0;
  if (ok) {
    S.right++; st.r++; S.streak++; store.correct++;
    const m = mult(S.streak);
    gained = Math.round(10 * m * (mode === "missed" ? 2 : 1));
    S.xp += gained; store.xp += gained;
    if (S.streak > store.best) store.best = S.streak;
    if (mode === "missed") { store.missed = store.missed.filter((x) => x.sig !== sig); store.fixed++; }
    // daily goal
    const k = dayKey(); store.days[k] = (store.days[k] || 0) + 1;
    if (store.days[k] === DAILY_GOAL) {
      store.dayStreak = store.lastGoalDay === yesterday() ? store.dayStreak + 1 : store.lastGoalDay === k ? store.dayStreak : 1;
      store.lastGoalDay = k;
      setTimeout(() => { toast(`<span class="tbig">🎯</span><div><b>Daily goal done!</b><small>🔥 ${store.dayStreak} day${store.dayStreak > 1 ? "s" : ""} in a row</small></div>`); confetti(140); sfx.level(); unlock("goal"); }, 300);
    }
    sfx.ok(S.streak);
    if (S.streak % 10 === 0) { setTimeout(sfx.combo, 120); bigPop("🔥 " + S.streak + " d'affilée ! ×" + m); confetti(50); }
    else if (S.streak % 5 === 0 && m > 1) { setTimeout(sfx.combo, 120); bigPop("COMBO ×" + m); }
  } else {
    if (S.streak >= 5) toast(`<span class="tbig">💔</span><div><b>Combo lost</b><small>${S.streak} in a row</small></div>`, 1600);
    S.streak = 0;
    sfx.no();
    if (!store.missed.some((m) => m.sig === sig)) {
      const { cat, q, tag, note, answers, full, rule, prefixes, cap, long } = it;
      store.missed.unshift({ sig, cat, q, tag, note, answers, full, rule, prefixes, cap, long });
      store.missed = store.missed.slice(0, 300);
    }
    if (!exam && !blitz && mode !== "missed") S.queue.splice(S.idx + 4, 0, { ...it });
  }
  S.results.push({ it, val, ok });
  save();
  input.disabled = true;
  $("#card").classList.add(ok ? "ok" : "no");
  if (ok) floater("+" + gained + " XP", $("#go"), "xp");
  $("#go").textContent = S.total && S.done >= S.total ? "Results →" : "Next →";
  $("#skip").textContent = "Next";
  const fb = $("#fb");
  const a = it.answers[0];
  const full = esc(it.full).replace(esc(a), `<mark>${esc(a)}</mark>`);
  if (exam) {
    fb.className = "fb show " + (ok ? "ok" : "no");
    fb.innerHTML = `<h4>${ok ? "✓" : "✗"}</h4>`;
  } else {
    fb.className = "fb show " + (ok ? "ok" : res === "accent" ? "acc" : "no");
    fb.innerHTML = ok
      ? `<h4>${pick(["Parfait !", "Bravo !", "Exactement !", "Nickel !", "Super !", "Impeccable !", "Trop fort !", "Chapeau !"])}</h4><div class="full">${full}</div>`
      : `<h4>${res === "accent" ? "Les accents !" : skipped ? "Réponse" : "Pas tout à fait"}</h4>
         ${skipped || blitz ? "" : `<div class="you"><s>${esc(val)}</s></div>`}
         <div class="full">${full}</div>${blitz ? "" : `<div class="rule">💡 ${esc(it.rule)}</div>`}`;
  }
  // HUD chips
  const m = mult(S.streak), cb = $("#combo");
  cb.innerHTML = `🔥 ${S.streak}${m > 1 ? ` <em>×${m}</em>` : ""}`; cb.classList.toggle("hot", m > 1);
  cb.classList.remove("bump"); void cb.offsetWidth; if (ok) cb.classList.add("bump");
  $("#score").textContent = blitz ? "⚡ " + S.right : "✨ " + S.xp + " XP";
  if (S.total) $("#pbar").style.width = (S.done / S.total) * 100 + "%";
  else if (!blitz) $("#pbar").style.width = Math.min(100, (todayCount() / DAILY_GOAL) * 100) + "%";
  // level up / mastery
  const L = levelInfo();
  if (L.n > lvlBefore) setTimeout(() => levelUp(L), 350);
  const sa = stars(it.cat);
  if (sa > starsBefore) setTimeout(() => { toast(`<span class="tbig">${"★".repeat(sa)}</span><div><b>${catById(it.cat).name}</b><small>Mastery ${sa}/3</small></div>`); sfx.badge(); }, 500);
  checkBadges(); save();
  $("#go").focus();
  $("#go").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); next(); } };
  // flow: auto-advance
  const delay = blitz ? (ok ? 350 : 1400) : ok && !exam ? 1100 : exam ? 500 : 0;
  if (delay) autoT = setTimeout(() => { if (S && S.state === "shown") next(); }, delay);
}

function levelUp(L) {
  sfx.level(); confetti(160);
  const d = document.createElement("div"); d.className = "lvlup";
  d.innerHTML = `<div><small>NIVEAU</small><b>${L.n}</b><span>${L.title}</span></div>`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2000);
}

function next() {
  if (!S) return;
  clearTimeout(autoT);
  S.idx++;
  if (S.total && S.done >= S.total) return finish();
  if (!S.total && S.idx >= S.queue.length) {
    const more = S.opts.type === "cat" ? buildCat(catById(S.opts.cat)) : CATEGORIES.flatMap(buildCat);
    S.queue.push(...shuffle(more));
  }
  renderPractice();
}

function finish() {
  clearTimeout(autoT);
  if (S.timer) { clearInterval(S.timer); S.timer = 0; }
  if (!S.done) return home();
  const p = Math.round((S.right / S.done) * 100);
  const misses = S.results.filter((r) => !r.ok);
  const blitz = S.opts.type === "blitz", exam = S.opts.type === "exam";
  let record = false;
  if (blitz && S.right > store.blitzBest) { store.blitzBest = S.right; record = true; }
  if (exam && p > store.examBest) { store.examBest = p; record = true; }
  if (exam && p >= 90) unlock("e90");
  if (exam && p === 100) unlock("e100");
  checkBadges(); save();
  if (record || p >= 90) { confetti(200); sfx.level(); }
  const head = blitz ? `<div class="ring blitz" style="--p:100"><div>${S.right}</div></div><h2>${record ? "Nouveau record ! ⚡" : "Temps écoulé !"}</h2><p>${S.right} correct in ${BLITZ_TIME} s · best ${store.blitzBest} · +${S.xp} XP</p>`
    : `<div class="ring" style="--p:${p}"><div>${p}%</div></div>
    <h2>${record && exam ? "Nouveau record ! " : ""}${p >= 90 ? "Excellent ! Tu es prêt." : p >= 75 ? "Très bien, presque parfait." : p >= 60 ? "Pas mal." : "On continue !"}</h2>
    <p>${S.right} / ${S.done} correct · +${S.xp} XP</p>`;
  app.innerHTML = `
  <div class="top"><div class="brand"><div class="flag"><i></i><i></i><i></i></div>FR IV Prep</div>${hud()}</div>
  <div class="res">
    ${head}
    <div class="rowbtn">
      <button class="cta" id="again">${blitz ? "⚡ Rejouer" : "Go again"}</button>
      ${store.missed.length ? `<button class="cta alt" id="fix">🎯 Fix my mistakes (${store.missed.length})</button>` : ""}
      <button class="cta alt" id="home">Home</button>
    </div>
    ${misses.length ? `<div class="misslist">${misses.map((r) => `<div class="miss"><div>${esc(r.it.q)} <span style="color:var(--muted)">(${esc(r.it.tag)})</span></div>
      <div>${r.val ? `<span class="y">✗ ${esc(r.val)}</span> → ` : ""}<span class="a">${esc(r.it.full)}</span></div>
      <div style="color:var(--muted);font-size:13px;margin-top:4px">💡 ${esc(r.it.rule)}</div></div>`).join("")}</div>` : ""}
  </div>`;
  bindHud();
  const again = S.opts;
  $("#again").onclick = () => start(again);
  $("#home").onclick = home;
  if ($("#fix")) $("#fix").onclick = () => start({ type: "missed" });
  $("#again").focus();
}

function showRules(c) {
  $("#mbox").innerHTML = `<h3><span>${c.icon} ${c.name}</span><button id="mclose">✕</button></h3>${c.sheet}`;
  $("#modal").classList.add("show");
  $("#mclose").onclick = closeModal;
}
function closeModal() { $("#modal").classList.remove("show"); $("#answer")?.focus(); }
$("#modal").onclick = (e) => { if (e.target.id === "modal") closeModal(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
addEventListener("popstate", () => { if (S) home(); });

home();
checkBadges(); save();
