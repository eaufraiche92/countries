/* Small "Are you sure?" dialog, used before giving up or leaving a game in progress. */
const askConfirm = (() => {
  let box = null, done = null;
  function build(){
    const st = document.createElement("style");
    st.textContent = `.cf-ov{position:fixed;inset:0;z-index:40;background:rgba(8,14,20,.55);display:grid;place-items:center;padding:16px}
.cf-ov[hidden]{display:none}
.cf-dlg{width:min(420px,100%);background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:16px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:cfin .15s ease-out}
.cf-dlg h2{margin:0;font-size:22px;line-height:1.15;font-weight:850;font-stretch:112%}
.cf-dlg p{margin:8px 0 0;color:var(--soft,#555)}
.cf-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:20px;flex-wrap:wrap}
.cf-btns button{min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--line,#ccc);background:var(--panel,#eee);font:600 16px Archivo,system-ui,sans-serif;color:inherit;cursor:pointer}
.cf-btns .cf-ok{background:var(--miss,#e5383b);border-color:var(--miss,#e5383b);color:#fff}
@keyframes cfin{from{transform:scale(.96);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.cf-dlg{animation:none}}`;
    document.head.appendChild(st);
    box = document.createElement("div");
    box.className = "cf-ov"; box.hidden = true;
    box.innerHTML = `<div class="cf-dlg" role="alertdialog" aria-modal="true" aria-labelledby="cf-t" aria-describedby="cf-p"><h2 id="cf-t"></h2><p id="cf-p"></p><div class="cf-btns"><button type="button" class="cf-no">Keep playing</button><button type="button" class="cf-ok"></button></div></div>`;
    document.body.appendChild(box);
    const close = v => { box.hidden = true; const d = done; done = null; if (d) d(v); };
    box.querySelector(".cf-no").addEventListener("click", () => close(false));
    box.querySelector(".cf-ok").addEventListener("click", () => close(true));
    box.addEventListener("click", e => { if (e.target === box) close(false); });
    document.addEventListener("keydown", e => { if (!box.hidden && e.key === "Escape"){ e.stopPropagation(); close(false); } }, true);
  }
  return (title, text, ok) => new Promise(res => {
    if (!box) build();
    if (done) done(false);
    done = res;
    box.querySelector("#cf-t").textContent = title;
    box.querySelector("#cf-p").textContent = text;
    box.querySelector(".cf-ok").textContent = ok;
    box.hidden = false;
    box.querySelector(".cf-no").focus();
  });
})();
