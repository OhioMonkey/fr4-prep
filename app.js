// FR IV practice app
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const KEY = "fr4-prep-v1";
const ACCENTS = ["é", "è", "ê", "à", "â", "ç", "î", "ï", "ô", "û", "ù", "ë", "œ", "’", "-"];

let store = load();
function load() {
  try { return Object.assign({ stats: {}, best: 0, missed: [] }, JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { return { stats: {}, best: 0, missed: [] }; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(store)); }

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const catById = (id) => CATEGORIES.find((c) => c.id === id);
function buildCat(c) { return c.build().map((it) => ({ ...it, cat: c.id })); }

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

/* ---------- home ---------- */
function home() {
  location.hash = "";
  const tot = Object.values(store.stats).reduce((a, s) => ({ r: a.r + s.r, t: a.t + s.t }), { r: 0, t: 0 });
  const acc = tot.t ? Math.round((tot.r / tot.t) * 100) + "%" : "–";
  const pools = CATEGORIES.map((c) => [c, c.build().length]);
  const total = pools.reduce((a, [, n]) => a + n, 0);
  app.innerHTML = `
  <div class="top">
    <div class="brand"><div class="flag"><i></i><i></i><i></i></div>FR IV Prep</div>
    <div class="pill">Examen · S1 2026</div>
  </div>
  <section class="hero">
    <div>
      <h1>Write it <span>right</span>.<br>Conjugue sans fautes.</h1>
      <p>${total}+ problems on everything the exam tests in writing: spelling-change verbs, the big four irregulars, questions, reflexives, adjectives and adverbs. Type every answer, accents included.</p>
    </div>
    <div class="stats">
      <div class="stat"><b>${tot.t}</b><span>Answered</span></div>
      <div class="stat"><b>${acc}</b><span>Accuracy</span></div>
      <div class="stat"><b>🔥 ${store.best}</b><span>Best streak</span></div>
    </div>
  </section>
  <section class="modes">
    <button class="mode m1" data-mode="exam"><span class="big">📝</span><h3>Exam simulator</h3><p>25 mixed questions, scored at the end</p></button>
    <button class="mode m2" data-mode="missed" ${store.missed.length ? "" : "disabled"}><span class="big">🎯</span><h3>Fix my mistakes</h3><p>${store.missed.length ? store.missed.length + " problem" + (store.missed.length > 1 ? "s" : "") + " to redo" : "Nothing missed yet"}</p></button>
    <button class="mode m3" data-mode="all"><span class="big">🔀</span><h3>Endless mix</h3><p>Every category, shuffled</p></button>
  </section>
  <div class="sec"><h2>Categories</h2><span>Pick a topic to drill</span></div>
  <section class="grid">
    ${pools.map(([c, n]) => {
      const s = store.stats[c.id] || { r: 0, t: 0 }, p = s.t ? Math.round((s.r / s.t) * 100) : 0;
      return `<button class="cat" data-cat="${c.id}" style="--c:${c.color}">
        <span class="tagx">${c.exam}</span>
        <div class="ic">${c.icon}</div><h3>${c.name}</h3><div class="sub">${c.sub}</div>
        <div class="meta"><span>${n} problems</span><span>${s.t ? p + "% · " + s.t + " done" : "not started"}</span></div>
        <div class="bar"><i style="width:${p}%"></i></div></button>`;
    }).join("")}
  </section>
  <footer>Progress is saved in this browser. <button id="reset">Reset progress</button></footer>`;
  app.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => start({ type: "cat", cat: b.dataset.cat })));
  app.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => start({ type: b.dataset.mode })));
  $("#reset").onclick = () => { if (confirm("Reset all progress?")) { store = { stats: {}, best: 0, missed: [] }; save(); home(); } };
}

/* ---------- session ---------- */
let S = null;
function start(opts) {
  let queue, title, sub, color, total = null;
  if (opts.type === "cat") {
    const c = catById(opts.cat);
    queue = shuffle(buildCat(c)); title = c.name; sub = c.sub; color = c.color;
  } else if (opts.type === "exam") {
    const all = shuffle(CATEGORIES.flatMap((c) => shuffle(buildCat(c)).slice(0, 5)));
    queue = all.slice(0, 25); total = 25; title = "Exam simulator"; sub = "25 questions · no hints until the end"; color = "#7c5cff";
  } else if (opts.type === "missed") {
    queue = shuffle(store.missed.map((m) => ({ ...m }))); total = queue.length; title = "Fix my mistakes"; sub = "Get each one right to clear it"; color = "#ff5c6c";
  } else {
    queue = shuffle(CATEGORIES.flatMap(buildCat)); title = "Endless mix"; sub = "All categories"; color = "#22c3a6";
  }
  S = { opts, queue, title, sub, color, total, idx: 0, right: 0, done: 0, streak: 0, results: [], state: "ask" };
  location.hash = "practice";
  renderPractice();
}

function renderPractice() {
  const it = S.queue[S.idx];
  if (!it) return finish();
  const c = catById(it.cat);
  const color = S.opts.type === "cat" ? S.color : c.color;
  const prog = S.total ? (S.done / S.total) * 100 : Math.min(100, (S.done % 20) * 5);
  const qHtml = esc(it.q).replace("___", '<span class="blank"></span>');
  app.innerHTML = `
  <div class="ptop" style="--c:${color}">
    <button class="back" id="back" title="Back">←</button>
    <div class="ptitle"><h2>${esc(S.title)}</h2><span>${esc(S.sub)}</span></div>
    ${S.opts.type === "exam" ? "" : `<button class="chip btn" id="rules">📖 Rules</button>`}
    <div class="chip">🔥 ${S.streak}</div>
    <div class="chip">✅ ${S.right}/${S.done}${S.total ? " · " + (S.done + 1) + " of " + S.total : ""}</div>
  </div>
  <div class="progress"><i style="width:${prog}%"></i></div>
  <div class="card" id="card" style="--c:${color}">
    <div><span class="ctag">${c.icon} ${esc(it.tag)}</span>${it.note ? `<span class="note">(${esc(it.note)})</span>` : ""}</div>
    <div class="q">${qHtml}</div>
    <div class="inrow">
      <input id="answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${it.long ? "Write the whole question…" : "Type your answer…"}">
      <button class="go" id="go">Check</button>
    </div>
    <div class="accents">${ACCENTS.map((a) => `<button data-k="${a}" tabindex="-1">${a}</button>`).join("")}</div>
    <div class="fb" id="fb"></div>
    <div class="below"><span><kbd>Enter</kbd> to check · <kbd>Enter</kbd> again for next</span><button id="skip">I don't know</button></div>
  </div>`;
  const input = $("#answer");
  input.focus();
  S.state = "ask";
  $("#back").onclick = () => (S.opts.type === "exam" && S.done ? finish() : home());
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
  const ok = res === "ok", exam = S.opts.type === "exam";
  S.done++;
  const st = (store.stats[it.cat] = store.stats[it.cat] || { r: 0, t: 0 });
  st.t++;
  const sig = it.cat + "|" + it.q + "|" + (it.note || "") + "|" + it.tag;
  if (ok) {
    S.right++; st.r++; S.streak++;
    if (S.streak > store.best) store.best = S.streak;
    if (S.opts.type === "missed") store.missed = store.missed.filter((m) => m.sig !== sig);
    if (S.streak > 0 && S.streak % 10 === 0) popStreak(S.streak);
  } else {
    S.streak = 0;
    if (!store.missed.some((m) => m.sig === sig)) {
      const { cat, q, tag, note, answers, full, rule, prefixes, cap, long } = it;
      store.missed.unshift({ sig, cat, q, tag, note, answers, full, rule, prefixes, cap, long });
      store.missed = store.missed.slice(0, 200);
    }
    // see it again soon in drill modes
    if (!exam && S.opts.type !== "missed") S.queue.splice(S.idx + 4, 0, { ...it });
  }
  save();
  S.results.push({ it, val, ok });
  input.disabled = true;
  const card = $("#card");
  card.classList.add(ok ? "ok" : "no");
  $("#go").textContent = S.total && S.done >= S.total ? "Results →" : "Next →";
  $("#skip").textContent = "Next";
  const fb = $("#fb");
  if (exam) {
    fb.className = "fb show " + (ok ? "ok" : "no");
    fb.innerHTML = `<h4>${ok ? "✓ Saved" : "✗ Saved"}</h4><div class="rule">Corrections at the end.</div>`;
  } else {
    const a = it.answers[0];
    const full = esc(it.full).replace(esc(a), `<mark>${esc(a)}</mark>`);
    fb.className = "fb show " + (ok ? "ok" : res === "accent" ? "acc" : "no");
    fb.innerHTML = ok
      ? `<h4>${pick(["Parfait !", "Bravo !", "Exactement !", "Nickel !", "Super !", "Impeccable !"])}</h4><div class="full">${full}</div>${it.answers.length > 1 ? `<div class="rule">Also accepted: ${it.answers.slice(1).map(esc).join(", ")}</div>` : ""}`
      : `<h4>${res === "accent" ? "Check your accents!" : skipped ? "Here's the answer" : "Pas tout à fait"}</h4>
         ${skipped ? "" : `<div class="you">You wrote: <s>${esc(val)}</s></div>`}
         <div class="full">${full}</div><div class="rule">💡 ${esc(it.rule)}</div>`;
  }
  // update top chips
  const chips = app.querySelectorAll(".ptop .chip:not(.btn)");
  chips[0].textContent = "🔥 " + S.streak;
  chips[1].textContent = "✅ " + S.right + "/" + S.done + (S.total ? " · " + Math.min(S.done + (S.done < S.total ? 1 : 0), S.total) + " of " + S.total : "");
  $("#go").focus();
  $("#go").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); next(); } };
}

function next() {
  S.idx++;
  if (S.total && S.done >= S.total) return finish();
  if (!S.total && S.idx >= S.queue.length) {
    // refill endless pools
    const more = S.opts.type === "cat" ? buildCat(catById(S.opts.cat)) : CATEGORIES.flatMap(buildCat);
    S.queue.push(...shuffle(more));
  }
  renderPractice();
}

function popStreak(n) {
  const d = document.createElement("div");
  d.className = "streakpop"; d.textContent = "🔥 " + n + " d'affilée !";
  document.body.appendChild(d); setTimeout(() => d.remove(), 1200);
}

function finish() {
  if (!S.done) return home();
  const p = Math.round((S.right / S.done) * 100);
  const misses = S.results.filter((r) => !r.ok);
  const msg = p >= 90 ? "Excellent ! Tu es prêt." : p >= 75 ? "Très bien, presque parfait." : p >= 60 ? "Pas mal. Review the misses below." : "Keep drilling. You've got this.";
  app.innerHTML = `
  <div class="res">
    <div class="ring" style="--p:${p}"><div>${p}%</div></div>
    <h2>${msg}</h2>
    <p>${S.right} correct out of ${S.done}${S.opts.type === "exam" ? ` · about ${Math.round((p / 100) * 39)}/39 on the written-grammar parts` : ""}</p>
    <div class="rowbtn">
      <button class="cta" id="again">Go again</button>
      ${store.missed.length ? `<button class="cta alt" id="fix">🎯 Fix my mistakes (${store.missed.length})</button>` : ""}
      <button class="cta alt" id="home">Home</button>
    </div>
    ${misses.length ? `<div class="misslist">${misses.map((r) => `<div class="miss"><div>${esc(r.it.q)} <span style="color:var(--muted)">(${esc(r.it.tag)})</span></div>
      <div>${r.val ? `<span class="y">✗ ${esc(r.val)}</span> → ` : ""}<span class="a">${esc(r.it.full)}</span></div>
      <div style="color:var(--muted);font-size:13px;margin-top:4px">💡 ${esc(r.it.rule)}</div></div>`).join("")}</div>` : ""}
  </div>`;
  $("#again").onclick = () => start(S.opts);
  $("#home").onclick = home;
  if ($("#fix")) $("#fix").onclick = () => start({ type: "missed" });
}

function showRules(c) {
  $("#mbox").innerHTML = `<h3><span>${c.icon} ${c.name}</span><button id="mclose">✕</button></h3>${c.sheet}`;
  $("#modal").classList.add("show");
  $("#mclose").onclick = closeModal;
}
function closeModal() { $("#modal").classList.remove("show"); $("#answer")?.focus(); }
$("#modal").onclick = (e) => { if (e.target.id === "modal") closeModal(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
window.addEventListener("hashchange", () => { if (location.hash === "" && S) { S = null; home(); } });

home();
