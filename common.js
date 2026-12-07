/* Shared helpers for the mini-games. Needs countries.js (and facts.js where used) loaded first. */
const $ = id => document.getElementById(id);
const CONT = [["AF","Africa"],["EU","Europe"],["AS","Asia"],["NA","North America"],["SA","South America"],["OC","Oceania"]];
const CONT_NAME = Object.fromEntries(CONT);
const REGIONS = [["W","World"], ...CONT];

const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/&/g," and ")
  .replace(/\bst\.?\s/g,"saint ").replace(/^\s*the\s+/,"").replace(/[^a-z]/g,"");
const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s/60); return `${m}:${String(s%60).padStart(2,"0")}`; };
const LS = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const NAME = i => COUNTRIES[i][0];
const CONT_OF = i => COUNTRIES[i][1];
const flagSrc = i => `flags/${CODES[NAME(i)]}.svg`;
const flagImg = (i, w) => `<img class="flag" src="${flagSrc(i)}" alt="" width="${w||24}" height="${Math.round((w||24)*.75)}">`;
const fact = i => (typeof FACTS !== "undefined" ? FACTS[NAME(i)] : null);

/* accepted names for each country */
const COUNTRY_KEYS = new Map();
COUNTRIES.forEach((c,i) => [c[0], ...c.slice(3)].forEach(a => COUNTRY_KEYS.set(norm(a), i)));

/* edit distance with swaps, stops early above max */
function editDist(a, b, max){
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let pp = null, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++){
    const c = [i]; let lo = i;
    for (let j = 1; j <= b.length; j++){
      let v = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
      if (pp && i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) v = Math.min(v, pp[j-2] + 1);
      c[j] = v; lo = Math.min(lo, v);
    }
    if (lo > max) return max + 1;
    pp = p; p = c;
  }
  return p[b.length];
}
/* closest known name to a misspelling, or null */
function closest(v, keys, open){
  if (v.length < 4 || keys.has(v)) return null;
  for (const [k,id] of keys) if (k.startsWith(v) && open(id)) return null; // still typing a real name
  const max = v.length <= 5 ? 1 : v.length <= 8 ? 2 : 3;
  let best = null, bd = max + 1;
  for (const [k,id] of keys){ if (!open(id)) continue; const d = editDist(v, k, max); if (d < bd){ bd = d; best = id; } }
  return best;
}
/* the "Did you mean" chip inside an input */
function makeSuggester(o){
  let cur = null;
  const hide = () => { cur = null; o.chip.hidden = true; o.wrap.classList.remove("has"); };
  const show = id => {
    cur = id; o.chip.innerHTML = "<b></b><kbd>Tab</kbd>";
    o.chip.querySelector("b").textContent = o.label(id) + "?";
    o.chip.setAttribute("aria-label", `Did you mean ${o.label(id)}? Press Tab or tap to accept`);
    o.chip.hidden = false; o.wrap.classList.add("has");
  };
  o.chip.addEventListener("mousedown", e => e.preventDefault());
  o.chip.addEventListener("click", () => { if (cur != null){ const c = cur; hide(); o.onPick(c); } o.input.focus(); });
  return { hide, show, get current(){ return cur; } };
}

function shuffle(a, rnd = Math.random){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function seeded(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fmtPop = n => n >= 1e9 ? (n/1e9).toFixed(2).replace(/\.?0+$/,"") + " billion" : n >= 1e6 ? (n/1e6 >= 100 ? Math.round(n/1e6) : (n/1e6).toFixed(1).replace(/\.0$/,"")) + " million" : n >= 1e3 ? Math.round(n/1e3) + " thousand" : String(n);
const fmtArea = n => Math.round(n).toLocaleString("en-US") + " km²";

/* dark mode button + nav highlight */
(() => {
  const root = document.documentElement;
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const sync = () => isDark() ? root.setAttribute("data-dark","") : root.removeAttribute("data-dark");
  const saved = LS.get("nec-theme"); if (saved) root.dataset.theme = saved;
  sync();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", sync);
  const t = $("theme");
  if (t) t.addEventListener("click", () => { const v = isDark() ? "light" : "dark"; root.dataset.theme = v; LS.set("nec-theme", v); sync(); });
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site nav a").forEach(a => { if (a.getAttribute("href") === page || (page === "index.html" && a.getAttribute("href") === "./")) a.setAttribute("aria-current","page"); });
})();

/* visitor stats (GoatCounter) */
const GC_CODE = "eaufraiche92";
if (GC_CODE && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
  const g = document.createElement("script"); g.async = true; g.src = "https://gc.zgo.at/count.js";
  g.dataset.goatcounter = `https://${GC_CODE}.goatcounter.com/count`; document.head.appendChild(g);
}
const gcEvent = (path, title) => { try { window.goatcounter?.count?.({ path, title: title || path, event: true }); } catch(e){} };
