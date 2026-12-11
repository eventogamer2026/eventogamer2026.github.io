// ─────────────────────────────────────────────────────────────
//  Votación por podio (1° = 3 puntos, 2° = 2, 3° = 1), en vivo.
//  La usan disfraz.html y sticker.html: cada página llama a
//  iniciarVotacion("id-de-la-votacion", LISTA_DE_CANDIDATOS).
// ─────────────────────────────────────────────────────────────
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, setDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { firebaseConfig } from "./config.js";

const PUNTOS = [3, 2, 1];
const LUGAR = ["1°", "2°", "3°"];
const $ = id => document.getElementById(id);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HUES = ["#ff7a1a","#9b5de5","#43d9ad","#f15bb5","#ffd23f","#4cc9f0","#ff595e"];
const ghost = i => `<svg viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="120" height="160" fill="#24142f"/><circle cx="92" cy="30" r="16" fill="${HUES[i % 7]}" opacity=".35"/>
  <ellipse cx="60" cy="140" rx="34" ry="6" fill="#0006"/>
  <path d="M30 132V70a30 30 0 0 1 60 0v62l-10-8-10 8-10-8-10 8-10-8z" fill="#f3ead8"/>
  <ellipse cx="50" cy="76" rx="5" ry="7" fill="#170d22"/><ellipse cx="70" cy="76" rx="5" ry="7" fill="#170d22"/>
  <text x="60" y="112" text-anchor="middle" font-family="Sora,sans-serif" font-weight="800" font-size="20" fill="${HUES[i % 7]}">${i+1}</text></svg>`;
const LUPA = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;

export function iniciarVotacion(VOTACION, ITEMS, OPC = {}){
  // OPC.unico: una vez enviado el podio no se puede cambiar; OPC.simple: sin textos de ayuda en el envío
  const UNICO = !!OPC.unico, SIMPLE = !!OPC.simple;
  const grid = $("grid"), msg = $("msg");
  let points = ITEMS.map(() => 0), voters = 0, saved = null, draft = [], myId = null, abierta = true, revelados = 0, busy = false, cur = 0;
  // Dentro de la tele (tv.html) la página se muestra siempre en modo pantalla
  const enTV = window.self !== window.top;
  if (enTV) document.body.classList.add("tv");
  const isScreen = () => enTV || location.hash === "#pantalla";
  const nombre = i => ITEMS[i].nombre;

  grid.innerHTML = ITEMS.map((p, i) => `<div class="c" data-i="${i}">
    <button class="sel" aria-pressed="false"><span class="ph">${ghost(i)}<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy" onerror="this.remove()"></span></button>
    <div class="info"><div class="row"><span class="name">${esc(p.nombre)}</span><button class="zoom" aria-label="Ver ${esc(p.nombre)} en grande">${LUPA}</button></div>
    <div class="row"><span class="bar"><i></i></span><span class="n pts">0<small>pts</small></span></div></div></div>`).join("");

  const url = location.origin + location.pathname;
  try { new QRCode($("qr"), { text: url, width: 512, height: 512, colorDark: "#170d22", colorLight: "#f3ead8", correctLevel: QRCode.CorrectLevel.M }); } catch (e) {}

  function ranks(){
    const sorted = [...new Set(points.filter(p => p > 0))].sort((a, b) => b - a);
    return points.map(p => p > 0 ? sorted.indexOf(p) : -1);
  }

  function status(){
    if (!myId) return;
    if (isScreen()){ msg.className = "msg"; msg.textContent = abierta ? "" : "Votación cerrada. Estos son los resultados finales."; return; }
    if (!abierta){ msg.className = "msg"; msg.textContent = saved ? `La votación cerró. Tu podio: ${saved.map(nombre).join(", ")}.` : "La votación está cerrada."; return; }
    msg.className = saved ? "msg ok" : "msg";
    msg.textContent = saved ? `Tu podio: 1° ${nombre(saved[0])}, 2° ${nombre(saved[1])}, 3° ${nombre(saved[2])}.${UNICO ? "" : " Podés cambiarlo y volver a enviar."}` : "Todavía no votaste.";
  }

  function render(){
    const screen = isScreen();
    document.body.classList.toggle("screen", screen);
    // Mientras la votación está abierta no se muestran puntos; al cerrarla, la tele muestra solo el podio
    document.body.classList.toggle("abierta", abierta);
    document.body.classList.toggle("res", screen && !abierta);
    const podio = [...points.keys()].filter(i => points[i] > 0).sort((a, b) => points[b] - points[a] || a - b).slice(0, 3);
    if ($("mode")){ $("mode").textContent = screen ? "Modo votar" : "Modo pantalla"; $("mode").href = screen ? "#votar" : "#pantalla"; }
    const yaVoto = UNICO && !!saved;
    document.body.classList.toggle("votado", yaVoto);
    $("sub").textContent = screen ? $("sub").dataset.screen : $("sub").dataset.vote;
    $("estado").textContent = abierta ? "Votación abierta" : "Votación cerrada";
    $("estado").classList.toggle("cerrada", !abierta);
    $("total").textContent = voters === 1 ? "1 votante" : voters + " votantes";
    const max = Math.max(...points), rk = ranks(), canVote = !screen && !!myId && abierta && !yaVoto;
    grid.querySelectorAll(".c").forEach(el => {
      const i = +el.dataset.i, n = points[i], pos = draft.indexOf(i), sel = el.querySelector(".sel");
      el.querySelector(".pts").firstChild.textContent = n;
      el.querySelector(".bar i").style.width = (max ? n / max * 100 : 0) + "%";
      el.classList.toggle("mine", !screen && pos >= 0);
      el.classList.toggle("lead", rk[i] === 0);
      el.classList.toggle("off", !canVote);
      sel.disabled = !canVote;
      sel.setAttribute("aria-pressed", pos >= 0);
      sel.setAttribute("aria-label", `${nombre(i)}: ${n} puntos${pos >= 0 ? ", tu " + LUGAR[pos] + " puesto" : ""}`);
      el.querySelectorAll(".pick,.medal").forEach(t => t.remove());
      const ph = el.querySelector(".ph");
      if (!screen && pos >= 0) ph.insertAdjacentHTML("beforeend", `<span class="pick p${pos}">${LUGAR[pos]}</span>`);
      const k = podio.indexOf(i);
      if (screen && !abierta){
        // Podio en la tele: orden olímpico (2° · 1° · 3°), se revela de a uno desde el panel (3°, 2°, 1°)
        if (k >= 0) ph.insertAdjacentHTML("beforeend", `<span class="medal m${k}">${LUGAR[k]} lugar</span>`);
        el.classList.toggle("out", k < 0);
        const tapada = el.classList.contains("oculto");
        el.classList.toggle("oculto", k >= 0 && revelados < 3 - k);
        if (tapada && !el.classList.contains("oculto")){ el.classList.remove("revela"); void el.offsetWidth; el.classList.add("revela"); }
        el.dataset.lugar = k >= 0 ? `${LUGAR[k]} lugar` : "";
        el.style.order = k < 0 ? "" : [1, 0, 2][k];
      } else {
        if (!abierta && rk[i] >= 0 && rk[i] < 3) ph.insertAdjacentHTML("beforeend", `<span class="medal m${rk[i]}">${LUGAR[rk[i]]} lugar</span>`);
        el.classList.remove("out", "oculto");
        el.style.order = "";
      }
    });
    encajar();
    const same = saved && draft.length === 3 && draft.every((v, k) => v === saved[k]);
    $("go").disabled = draft.length < 3 || busy || !abierta || same;
    $("go").textContent = saved ? "Cambiar mi podio" : "Enviar mi podio";
    $("sendTxt").textContent = !abierta ? "La votación está cerrada."
      : draft.length < 3 ? `Elegí tu ${LUGAR[draft.length]} puesto.`
      : SIMPLE ? "" : same ? "Este es el podio que enviaste." : "Listo. Revisalo y envialo.";
    if ($("lb").classList.contains("on")) showBig();
    status();
  }

  // En la tele: elige cuántas columnas usar para que todas las tarjetas entren sin scrollear
  function encajar(){
    if (!isScreen()){ grid.style.gridTemplateColumns = ""; return; }
    const res = document.body.classList.contains("res");
    const vis = [...grid.querySelectorAll(".c")].filter(c => !(res && c.classList.contains("out")));
    const n = vis.length; if (!n) return;
    grid.style.gridTemplateColumns = "";
    const W = grid.clientWidth, H = grid.clientHeight, cs = getComputedStyle(grid);
    const gx = parseFloat(cs.columnGap) || 16, gy = parseFloat(cs.rowGap) || 16;
    const ph = vis[0].querySelector(".ph"), asp = parseFloat(getComputedStyle(ph).aspectRatio.split("/").reduce((a, b) => a / b)) || .75;
    const extra = vis[0].querySelector(".info").scrollHeight + 8;
    if (res){
      // Podio: 3° = base, 2° un 5% más grande, 1° otro 5% más grande; columnas en orden 2° · 1° · 3°
      const f = [1.1025, 1.05, 1];
      const porAncho = (W - gx * (n - 1)) / f.slice(0, n).reduce((a, b) => a + b, 0);
      const porAlto = (H - extra) * asp / f[0];
      const w = Math.max(80, Math.floor(Math.min(porAncho, porAlto, 560)));
      const orden = n === 3 ? [1, 0, 2] : n === 2 ? [1, 0] : [0];
      grid.style.gridTemplateColumns = orden.map(k => `${Math.floor(w * f[k])}px`).join(" ");
      return;
    }
    let best = 0, cols = 1;
    for (let c = 1; c <= n; c++){
      const r = Math.ceil(n / c);
      const w = Math.min((W - gx * (c - 1)) / c, ((H - gy * (r - 1)) / r - extra) * asp, document.body.classList.contains("res") ? 520 : 9999);
      if (w > best){ best = w; cols = c; }
    }
    grid.style.gridTemplateColumns = `repeat(${cols}, ${Math.max(80, Math.floor(best))}px)`;
  }
  addEventListener("resize", () => encajar());
  addEventListener("load", () => encajar());

  function toggle(i){
    if (UNICO && saved) return;
    const pos = draft.indexOf(i);
    if (pos >= 0) draft.splice(pos, 1);
    else if (draft.length < 3) draft.push(i);
    else draft[2] = i;
    render();
  }

  // Vista en grande
  function showBig(){
    const pos = draft.indexOf(cur), canVote = !isScreen() && !!myId && abierta && !(UNICO && saved);
    $("lbi").src = ITEMS[cur].foto; $("lbi").alt = nombre(cur);
    $("lbc").textContent = nombre(cur);
    $("lbpick").hidden = !canVote;
    $("lbpick").textContent = pos >= 0 ? `Quitar de mi podio (${LUGAR[pos]})` : draft.length < 3 ? `Elegir como ${LUGAR[draft.length]}` : "Poner como 3°";
  }
  const openBig = i => { cur = i; showBig(); $("lb").classList.add("on"); $("lbx").focus(); };
  const closeBig = () => $("lb").classList.remove("on");
  const move = s => { cur = (cur + s + ITEMS.length) % ITEMS.length; showBig(); };
  $("lbx").addEventListener("click", closeBig);
  $("lbp").addEventListener("click", () => move(-1));
  $("lbn").addEventListener("click", () => move(1));
  $("lbpick").addEventListener("click", () => toggle(cur));
  $("lb").addEventListener("click", e => { if (e.target === $("lb")) closeBig(); });
  document.addEventListener("keydown", e => {
    if (!$("lb").classList.contains("on")) return;
    if (e.key === "Escape") closeBig(); else if (e.key === "ArrowLeft") move(-1); else if (e.key === "ArrowRight") move(1);
  });

  grid.addEventListener("click", e => {
    const el = e.target.closest(".c");
    if (!el) return;
    const i = +el.dataset.i;
    if (e.target.closest(".zoom")) { openBig(i); return; }
    if (el.classList.contains("off")) { if (isScreen()) openBig(i); return; }
    toggle(i);
  });
  $("clear").addEventListener("click", () => { draft = []; render(); });
  addEventListener("hashchange", render);
  render();

  if (String(firebaseConfig.apiKey).includes("PEGAR")){
    msg.textContent = "Falta conectar la base de datos: completá config.js con los datos de Firebase.";
    return;
  }
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app), auth = getAuth(app);
  const votos = collection(db, "votaciones", VOTACION, "votos");
  const votacion = doc(db, "votaciones", VOTACION);
  let started = false;

  onAuthStateChanged(auth, u => {
    if (!u){ signInAnonymously(auth).catch(() => { msg.textContent = "No se pudo conectar. Revisá que el acceso anónimo esté activado en Firebase."; }); return; }
    myId = u.uid;
    if (!started){
      started = true;
      onSnapshot(votacion, s => { abierta = !s.exists() || s.data().abierta !== false; revelados = s.exists() ? (s.data().revelados | 0) : 0; render(); });
      onSnapshot(votos, snap => {
        points = ITEMS.map(() => 0); voters = 0;
        let mine = null;
        snap.forEach(d => {
          const p = d.data().p;
          if (!Array.isArray(p) || p.length !== 3 || new Set(p).size !== 3) return;
          if (!p.every(c => Number.isInteger(c) && c >= 0 && c < ITEMS.length)) return;
          voters++;
          p.forEach((c, k) => points[c] += PUNTOS[k]);
          if (d.id === myId) mine = p;
        });
        const hadDraft = draft.length > 0 && !(saved && draft.every((v, k) => v === saved[k]));
        saved = mine;
        if (!hadDraft) draft = saved ? [...saved] : [];
        render();
      }, () => { msg.textContent = "No se pudieron leer los votos. Revisá las reglas de Firestore."; });
    }
    render();
  });

  $("go").addEventListener("click", async () => {
    if (!myId || busy || draft.length < 3 || !abierta || (UNICO && saved)) return;
    busy = true; render(); msg.className = "msg"; msg.textContent = "Guardando tu podio…";
    try { await setDoc(doc(votos, myId), { p: [...draft], hora: serverTimestamp() }); }
    catch (err){ msg.textContent = "No se pudo guardar el voto. Probá de nuevo."; }
    busy = false; render();
  });

}
