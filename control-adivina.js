// Tarjeta del panel para "Adiviná la cifra" (documento juegos/adivina)
import { doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { SOBRES_CIFRA, adivinaInicial, normalizarAdivina, totalEquipo } from "./adivina.js?v=5";
import { EQUIPOS, normalizarEvento } from "./evento.js?v=1";

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function montarAdivina(db, box, say){
  const ref = doc(db, "juegos", "adivina");
  let e = normalizarAdivina(null), ev = normalizarEvento(null), pide = false;
  const guardar = async nuevo => {
    try { await setDoc(ref, nuevo); say(""); }
    catch (err){ say("No se pudo actualizar el juego. ¿Entraste con la cuenta de quien organiza?"); }
  };
  const equipo = t => t === null ? "—" : EQUIPOS[t].nombre;
  const miembros = t => t === 0 ? ev.a : ev.b;

  function tablaPuntos(){
    if (!ev.a.length && !ev.b.length) return `<p class="msg">Los puntajes aparecen cuando sortees los equipos (tarjeta "Llegada y equipos").</p>`;
    const impar = ev.a.length !== ev.b.length;
    return `<div class="pts">${[0, 1].map(t => {
      const ms = miembros(t);
      return `<div class="pteq"><div class="pthead"><b>${esc(EQUIPOS[t].nombre)}</b><span class="tot" data-tot="${t}">${totalEquipo(e, ms)}</span></div>
        ${ms.map(n => {
          const fuera = e.excluidos.includes(n);
          return `<div class="ptrow${fuera ? " fuera" : ""}"><span class="nm">${esc(n)}</span>
            <input class="inp ptin" type="number" inputmode="numeric" min="0" max="50" step="10" placeholder="—" aria-label="Puntos de ${esc(n)}" data-n="${esc(n)}" value="${e.puntos[n] ?? ""}">
            <button class="btn sm ptx" data-ad="excluir" data-n="${esc(n)}" aria-pressed="${fuera}" aria-label="${fuera ? "Devolver" : "Quitar"} el puntaje de ${esc(n)}">${fuera ? "Quitado" : "Quitar"}</button></div>`;
        }).join("")}</div>`;
    }).join("")}</div>
    ${impar ? `<p class="msg">Los equipos son impares: en el equipo más grande tocá "Quitar" en quien salga sorteado y su puntaje no se cuenta. Si te equivocás, tocá "Quitado" para devolverlo.</p>` : ""}`;
  }

  function pintar(){
    box.innerHTML = `<p class="msg">Juega: <b>${equipo(e.turno)}</b>${e.abierto !== null ? ` · en la tele: sobre ${e.abierto + 1} abierto (${SOBRES_CIFRA[e.abierto].categoria}).` : "."}</p>
      <div class="secs">${SOBRES_CIFRA.map((s, i) => `<button class="sec${e.abierto === i ? " on" : ""}" data-ad="abrir" data-i="${i}"${e.turno === null ? " disabled" : ""}><span>Sobre ${i + 1}</span><small>${e.abierto === i ? "Abierto" : e.usados[i] ? `Usado · ${s.categoria}` : s.categoria}</small></button>`).join("")}</div>
      <div class="row" style="margin-top:12px">
        <button class="btn${e.turno === null ? " pri" : ""}" data-ad="sortear">${e.turno === null ? "Sortear qué equipo juega" : "Volver a sortear el equipo"}</button>
        ${e.abierto !== null ? `<button class="btn pri" data-ad="cerrar">Volver a los sobres (pasa el turno)</button>` : ""}
      </div>
      <h3 class="pth">Puntajes</h3>
      ${tablaPuntos()}
      <div class="row" style="margin-top:12px"><button class="btn warn" data-ad="reinicio">Reiniciar juego</button></div>
      ${pide ? `<div class="ask" style="margin-top:10px"><span>¿Reiniciar "Adiviná la cifra"? Los sobres vuelven a estar cerrados y se borran los puntajes.</span><div class="row"><button class="btn warn" data-ad="si">Sí, reiniciar</button><button class="btn" data-ad="no">Cancelar</button></div></div>` : ""}`;
  }
  // Si estás escribiendo un puntaje, no se redibuja todo: solo los totales
  function refrescar(){
    const foco = document.activeElement;
    if (foco && box.contains(foco) && foco.classList.contains("ptin")){
      [0, 1].forEach(t => { const x = box.querySelector(`[data-tot="${t}"]`); if (x) x.textContent = totalEquipo(e, miembros(t)); });
    } else pintar();
  }

  box.addEventListener("click", evt => {
    const b = evt.target.closest("[data-ad]"); if (!b) return;
    const a = b.dataset.ad;
    if (a === "sortear") guardar({ ...e, turno: Math.random() < .5 ? 0 : 1, sorteo: Date.now() });
    else if (a === "abrir") guardar({ ...e, abierto: +b.dataset.i });
    else if (a === "cerrar"){ const u = [...e.usados]; u[e.abierto] = true; guardar({ ...e, abierto: null, usados: u, turno: e.turno === null ? null : 1 - e.turno }); }
    else if (a === "excluir"){ const n = b.dataset.n; guardar({ ...e, excluidos: e.excluidos.includes(n) ? e.excluidos.filter(x => x !== n) : [...e.excluidos, n] }); }
    else if (a === "reinicio"){ pide = true; pintar(); }
    else if (a === "no"){ pide = false; pintar(); }
    else if (a === "si"){ pide = false; guardar(adivinaInicial()); }
  });
  box.addEventListener("input", evt => {
    const i = evt.target.closest(".ptin"); if (!i) return;
    const v = i.value === "" ? null : Number(i.value);
    const p = { ...e.puntos };
    if (v === null || !Number.isFinite(v)) delete p[i.dataset.n]; else p[i.dataset.n] = v;
    e = { ...e, puntos: p };
    refrescar();
  });
  box.addEventListener("change", evt => { if (evt.target.closest(".ptin")) guardar(e); });

  pintar();
  onSnapshot(ref, s => { e = normalizarAdivina(s.exists() ? s.data() : null); refrescar(); }, () => say("Sin conexión con el juego Adiviná la cifra."));
  onSnapshot(doc(db, "control", "evento"), s => { ev = normalizarEvento(s.exists() ? s.data() : null); refrescar(); }, () => {});
}
