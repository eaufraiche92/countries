/* Engine for the one-at-a-time typing quizzes (Flag Quiz, Capitals). The page defines QUIZ before loading this file. */
{
const Q = QUIZ;
let variant = Q.variants ? Q.variants[0][0] : "", region = "W", mode = "timed", status = "idle";
let pool = [], queue = [], cur = null, done = [], N = 0, startAt = 0, elapsed = 0, tick = null, skips = 0, wrong = 0, corr = new Map();
let missedMC = [], streakNow = 0, streakBest = 0, locked = false;

$("app").innerHTML = `
<section class="ctl">
  ${Q.variants ? `<div class="modes" id="variants" role="group" aria-label="Quiz type">${Q.variants.map(([k,n]) => `<button type="button" data-v="${k}" aria-pressed="false">${n}</button>`).join("")}</div>` : ""}
  <div class="pills" id="regions" role="group" aria-label="Region">${REGIONS.map(([k,n]) => `<button type="button" data-r="${k}" class="${k==="W"?"w":""}" style="--k:var(--${k==="W"?"ink":k})" aria-pressed="false">${n}</button>`).join("")}</div>
</section>
<section class="play">
  <div class="card" id="card"><div class="prompt" id="prompt"></div><span class="left" id="left"></span></div>
  <div class="side">
    <div class="stats">
      <div class="stat"><b id="score">0/196</b><span>correct</span></div>
      <div class="stat"><b id="clock">0:00</b><span id="clockLbl">time left</span></div>
    </div>
    <div class="modes" role="group" aria-label="Timer"><button type="button" id="m-timed" aria-pressed="true"></button><button type="button" id="m-free" aria-pressed="false">Unlimited</button></div>
    <div class="aw" id="aw"><input class="field" id="answer" type="text" placeholder="${Q.placeholder}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${Q.placeholder}"><button class="sug" id="sug" type="button" hidden></button></div>
    <div class="choices" id="choices" role="group" aria-label="Choices" hidden></div>
    <div class="acts"><button class="btn" id="skip" type="button">Skip</button><button class="btn red" id="giveup" type="button" disabled>Give up</button><button class="btn" id="restart" type="button">Restart</button></div>
    <p class="msg" id="msg"></p>
    <p class="best" id="best"></p>
  </div>
</section>
<section class="answered"><div class="gh"><h2>Answered</h2><span id="count"></span></div><div class="grid" id="grid"></div></section>
<div class="ov" id="ov" hidden><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="st-h">
  <div class="dlg-top"><div class="ttl"><h2 id="st-h">Game over</h2><span class="badge" id="st-badge" hidden>&#10003; Perfect spelling</span></div>
    <button class="icon" id="st-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <p class="dlg-sub" id="st-sub"></p>
  <div class="kpis" id="st-k"></div>
  <div id="st-mw"><h3 id="st-mh">Missed</h3><div class="grid small" id="st-m"></div></div>
  <div class="dlg-btns"><button class="btn" id="st-close" type="button">See answers</button><button class="btn pri" id="st-again" type="button">Play again</button></div>
</div></div>`;

const keys = () => Q.answerKeys(variant);
const label = i => Q.label(i, variant);
const isOpen = i => pool.includes(i) && !done.includes(i);
const limit = () => Q.limits[region];
const rname = () => REGIONS.find(r => r[0] === region)[1];
const isMC = () => !!(Q.isChoice && Q.isChoice(variant));
const keyVar = () => variant && variant !== Q.defaultVariant ? "-" + variant : ""; // the default variant keeps the older record keys
const bestKey = () => `nec-${Q.id}${keyVar()}-${region}-${mode}`;
const sug = makeSuggester({ input: $("answer"), chip: $("sug"), wrap: $("aw"), label, onPick: i => pick(i) });

function drawClock(){ $("clock").textContent = mode === "timed" ? fmt(limit() - elapsed) : fmt(elapsed); $("clockLbl").textContent = mode === "timed" ? "time left" : "time"; }
function showBest(){ const b = LS.get(bestKey()); $("best").textContent = b ? `Best (${rname()}, ${mode === "timed" ? limit()/60 + " min" : "unlimited"}): ${b.n}/${N} in ${fmt(b.t)}` : `No best score yet for ${rname()}`; }
function showPrompt(){
  $("prompt").innerHTML = cur == null ? "" : Q.prompt(cur, variant);
  $("left").textContent = status === "over" ? "" : `${queue.length} left`;
  if (!isMC()) return;
  if (cur == null || status === "over"){ $("choices").innerHTML = ""; return; }
  const near = COUNTRIES.map((c,i) => i).filter(i => i !== cur && CONT_OF(i) === CONT_OF(cur));
  const opts = shuffle([cur, ...shuffle(near).slice(0, 3)]);
  $("choices").innerHTML = opts.map((i, k) => `<button type="button" class="ch" data-i="${i}"><kbd>${k+1}</kbd><span>${esc(Q.choiceLabel(i))}</span></button>`).join("");
}
function choose(btn){
  if (locked || !btn) return;
  if (status === "idle") start();
  if (status !== "playing") return;
  locked = true;
  const i = +btn.dataset.i, right = i === cur;
  $("choices").querySelectorAll(".ch").forEach(b => { b.disabled = true; if (+b.dataset.i === cur) b.classList.add("good"); });
  if (right){ done.push(cur); streakNow++; streakBest = Math.max(streakBest, streakNow); $("msg").textContent = `✓ ${Q.after(cur, variant)}`; $("msg").className = "msg good"; flash("ok"); }
  else { btn.classList.add("bad"); wrong++; missedMC.push(cur); streakNow = 0; $("msg").textContent = `✗ It was ${Q.choiceLabel(cur)}`; $("msg").className = "msg bad"; flash("shake"); }
  queue.shift(); paintGrid();
  setTimeout(() => {
    locked = false;
    if (status !== "playing") return;
    if (!queue.length) return finish(missedMC.length ? "end" : "all");
    cur = queue[0]; showPrompt();
  }, right ? 450 : 1200);
}
function tile(i, miss){ return `<div class="tile${miss ? " x" : ""}">${flagImg(i, 32)}<span>${Q.tile(i, variant)}</span></div>`; }
function paintGrid(){
  const missed = status === "over" ? pool.filter(i => !done.includes(i)) : isMC() ? missedMC : [];
  $("grid").innerHTML = done.slice().reverse().map(i => tile(i)).join("") + missed.map(i => tile(i, true)).join("");
  $("count").textContent = `${done.length}/${N}`;
  $("score").textContent = `${done.length}/${N}`;
}

function reset(){
  clearInterval(tick); sug.hide();
  status = "idle"; pool = COUNTRIES.map((c,i) => i).filter(i => region === "W" || CONT_OF(i) === region);
  N = pool.length; queue = shuffle(pool); cur = queue[0]; done = []; elapsed = 0; skips = 0; wrong = 0; corr = new Map();
  const a = $("answer"); a.disabled = false; a.value = "";
  $("giveup").disabled = true; $("skip").disabled = false; $("ov").hidden = true;
  missedMC = []; streakNow = 0; streakBest = 0; locked = false;
  $("aw").hidden = isMC(); $("skip").hidden = isMC(); $("choices").hidden = !isMC();
  $("msg").textContent = isMC() ? "Pick the right country to begin. Keys 1 to 4 work too." : "Start typing to begin. Press Enter on an empty box to skip."; $("msg").className = "msg";
  $("m-timed").textContent = `${limit()/60} minutes`;
  showPrompt(); paintGrid(); drawClock(); showBest();
}
function start(){ status = "playing"; startAt = Date.now() - elapsed * 1000; $("giveup").disabled = false; $("msg").textContent = ""; tick = setInterval(step, 250); }
function step(){ elapsed = (Date.now() - startAt) / 1000; if (mode === "timed" && elapsed >= limit()){ elapsed = limit(); drawClock(); return finish("time"); } drawClock(); }
function flash(cls){ const c = $("card"); c.classList.remove("ok","shake"); void c.offsetWidth; c.classList.add(cls); }
function correct(fixed){
  const typed = $("answer").value.trim();
  done.push(cur); if (fixed) corr.set(cur, typed);
  queue.shift(); $("answer").value = ""; sug.hide();
  $("msg").textContent = `✓ ${Q.after(cur, variant)}`; $("msg").className = "msg good";
  flash("ok"); paintGrid();
  if (!queue.length) return finish("all");
  cur = queue[0]; showPrompt();
}
function wrongAns(i){ wrong++; flash("shake"); $("msg").textContent = `Not ${label(i)}. Try again or skip.`; $("msg").className = "msg bad"; }
function pick(i){ if (status === "idle") start(); if (status !== "playing") return; sug.hide(); if (i === cur) correct(true); else wrongAns(i); }
function skip(){
  if (status === "idle") start(); if (status !== "playing") return;
  if (queue.length > 1){ queue.push(queue.shift()); cur = queue[0]; skips++; }
  $("answer").value = ""; sug.hide(); $("msg").textContent = ""; showPrompt(); $("answer").focus();
}
function finish(why){
  if (status !== "playing") return;
  elapsed = Math.min((Date.now() - startAt) / 1000, mode === "timed" ? limit() : Infinity);
  status = "over"; clearInterval(tick); sug.hide();
  $("answer").disabled = true; $("giveup").disabled = true; $("skip").disabled = true;
  cur = null; drawClock(); showPrompt(); paintGrid();
  const n = done.length, t = Math.max(1, Math.round(elapsed)), b = LS.get(bestKey());
  const rec = n > 0 && (!b || n > b.n || (n === b.n && t < b.t)); if (rec) LS.set(bestKey(), { n, t });
  gcEvent(`${Q.id}${variant ? "-" + variant : ""}-${region}-${mode}`, `${Q.name}${variant ? " (" + Q.variants.find(v => v[0] === variant)[1] + ")" : ""}: ${rname()}, ${mode === "timed" ? limit()/60 + " min" : "unlimited"}`);
  $("msg").textContent = why === "all" ? `All ${N} in ${fmt(t)}. Perfect!` : why === "time" ? `Time's up! You got ${n} of ${N}.` : `You got ${n} of ${N} in ${fmt(t)}.`;
  $("msg").className = "msg good"; showBest();
  /* stats */
  $("st-h").textContent = why === "all" ? "Perfect game!" : why === "time" ? "Time's up!" : "Game over";
  $("st-sub").textContent = `${Q.name}${variant ? " · " + Q.variants.find(v => v[0] === variant)[1] : ""} · ${rname()} · ${mode === "timed" ? limit()/60 + " minutes" : "Unlimited"}` + (rec ? " · New best score!" : b ? ` · Your best: ${b.n}/${N} in ${fmt(b.t)}` : "");
  $("st-badge").hidden = isMC() || !(corr.size === 0 && n >= Math.max(3, Math.ceil(N/4)));
  const k = isMC() ? [[`${n}/${N}`, `correct (${Math.round(100*n/N)}%)`], [fmt(t), mode === "timed" ? `used, ${fmt(limit() - t)} left` : "total time"],
    [n ? (n/(t/60)).toFixed(1) : "0", "per minute"], [String(wrong), wrong === 1 ? "wrong answer" : "wrong answers"],
    [n + wrong ? Math.round(100 * n / (n + wrong)) + "%" : "–", "accuracy"], [String(streakBest), "best run in a row"]] : [[`${n}/${N}`, `correct (${Math.round(100*n/N)}%)`], [fmt(t), mode === "timed" ? `used, ${fmt(limit() - t)} left` : "total time"],
    [n ? (n/(t/60)).toFixed(1) : "0", "per minute"], [String(skips), skips === 1 ? "skip" : "skips"],
    [String(wrong), wrong === 1 ? "wrong answer" : "wrong answers"], [String(corr.size), corr.size === 1 ? "spelling correction" : "spelling corrections"]];
  $("st-k").innerHTML = k.map(([a,b]) => `<div class="kpi"><b>${a}</b><span>${b}</span></div>`).join("");
  const missed = pool.filter(i => !done.includes(i));
  $("st-mw").hidden = !missed.length; $("st-mh").textContent = `Missed (${missed.length})`;
  $("st-m").innerHTML = missed.map(i => tile(i, true)).join("");
  $("ov").hidden = false; $("ov").scrollTop = 0; $("st-x").focus({ preventScroll: true });
}

$("answer").addEventListener("input", e => {
  const v = norm(e.target.value); sug.hide();
  if (!v) return;
  if (status === "idle") start();
  if (status !== "playing") return;
  if (keys().get(v) === cur) return correct(false);
  const s = closest(v, keys(), isOpen); if (s != null) sug.show(s);
});
$("answer").addEventListener("keydown", e => {
  if (e.key === "Tab" && sug.current != null){ e.preventDefault(); pick(sug.current); return; }
  if (e.key === "Escape" && sug.current != null){ sug.hide(); return; }
  if (e.key !== "Enter") return;
  e.preventDefault();
  const v = norm(e.target.value);
  if (!v) return skip();
  const i = keys().get(v);
  if (i === cur) return correct(false);
  if (sug.current != null) return pick(sug.current);
  if (i != null) return wrongAns(i);
  flash("shake");
});
$("skip").addEventListener("click", skip);
$("choices").addEventListener("click", e => choose(e.target.closest(".ch")));
document.addEventListener("keydown", e => {
  if (!isMC() || !$("ov").hidden || e.target.closest("input,textarea")) return;
  if (/^[1-4]$/.test(e.key)) choose($("choices").querySelectorAll(".ch")[+e.key - 1]);
});
/* ask before ending a game in progress */
const ASK = {giveup:["Give up?","The game ends now and the ones you missed are shown in red.","Give up"],
  restart:["Restart?","Your current game will be lost.","Restart"],
  change:["Start a new game?","Changing this starts a new game. Your current game will be lost.","New game"]};
const sure = kind => status === "playing" ? askConfirm(...ASK[kind]) : Promise.resolve(true);
$("giveup").addEventListener("click", async () => { if (await sure("giveup")) finish("gaveup"); });
$("restart").addEventListener("click", async () => { if (!await sure("restart")) return; reset(); $("answer").focus(); });
$("m-timed").addEventListener("click", async () => { if (mode === "timed" || !await sure("change")) return; mode = "timed"; $("m-timed").setAttribute("aria-pressed", true); $("m-free").setAttribute("aria-pressed", false); reset(); $("answer").focus(); });
$("m-free").addEventListener("click", async () => { if (mode === "free" || !await sure("change")) return; mode = "free"; $("m-timed").setAttribute("aria-pressed", false); $("m-free").setAttribute("aria-pressed", true); reset(); $("answer").focus(); });
$("regions").addEventListener("click", async e => { const b = e.target.closest("[data-r]"); if (!b || b.dataset.r === region || !await sure("change")) return; region = b.dataset.r; syncPills(); reset(); $("answer").focus(); });
if (Q.variants) $("variants").addEventListener("click", async e => { const b = e.target.closest("[data-v]"); if (!b || b.dataset.v === variant || !await sure("change")) return; variant = b.dataset.v; syncPills(); reset(); $("answer").focus(); });
function syncPills(){
  document.querySelectorAll("#regions [data-r]").forEach(b => b.setAttribute("aria-pressed", b.dataset.r === region));
  document.querySelectorAll("#variants [data-v]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === variant));
}
const closeStats = () => { $("ov").hidden = true; };
$("st-x").addEventListener("click", closeStats);
$("st-close").addEventListener("click", closeStats);
$("st-again").addEventListener("click", () => { reset(); $("answer").focus(); });
$("ov").addEventListener("click", e => { if (e.target.id === "ov") closeStats(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("ov").hidden) closeStats(); });
syncPills(); reset();
}
