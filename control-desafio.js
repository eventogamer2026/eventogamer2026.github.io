// Tarjeta del panel: Trivia final (tipo Kahoot) para el equipo ganador
import { doc, collection, setDoc, deleteDoc, getDocs, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { PREGUNTAS, TIEMPO, numero, ms, desafioInicial, normalizarDesafio, tabla, reveladasHasta } from "./desafio.js?v=9";
import { marcador, ganador } from "./marcador.js?v=3";
import { EQUIPOS } from "./evento.js?v=1";

const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nombreP = i => PREGUNTAS[i].bonus ? "la pregunta bonus" : `la pregunta ${numero(i)}`;

export function montarDesafio(db, box, say){
  const ref = doc(db, "juegos", "desafio");
  const datos = { evento: null, adivina: null, apariencias: null };
  let e = normalizarDesafio(null), jug = {}, resp = [], pide = false, pideEq = null, clave = "";
  const tv = sec => setDoc(doc(db, "control", "tv"), { seccion: sec, hora: serverTimestamp() });
  const guardar = async (cambios, merge = true) => {
    try { await setDoc(ref, cambios, { merge }); say(""); }
    catch (err){ say("No se pudo actualizar la trivia final."); }
  };
  async function borrarTodo(){
    for (const c of ["desafio_resp", "desafio_jug"]){
      const s = await getDocs(collection(db, c));
      await Promise.all(s.docs.map(d => deleteDoc(d.ref)));
    }
  }
  async function elegirEquipo(t){
    try {
      const m = marcador(datos.evento, datos.adivina, datos.apariencias);
      await borrarTodo();
      await setDoc(ref, { ...desafioInicial(), fase: "entrada", equipo: t, jugadores: m[t].integrantes });
      await tv("final"); say("");
    } catch (err){ say("No se pudo preparar la trivia final."); }
  }

  function pintar(){
    const m = marcador(datos.evento, datos.adivina, datos.apariencias), g = ganador(m);
    const respIdx = resp.filter(r => r.idx === e.idx && e.jugadores.includes(r.nombre));
    const t = tabla(e, resp, reveladasHasta(e));
    const k = JSON.stringify([e, Object.keys(jug).sort(), resp.length, m.map(x => [x.total, x.integrantes]), pide, pideEq]);
    if (k === clave) return; clave = k;
    const p = PREGUNTAS[e.idx], ultima = e.idx >= PREGUNTAS.length - 1;
    let accion = "";
    if (e.fase === "entrada") accion = `<button class="btn pri" data-df="pregunta" data-i="0">Empezar: ${nombreP(0)}</button>`;
    else if (e.fase === "pregunta" && p.bonus && !e.pq) accion = `<button class="btn pri" data-df="pq">Mostrar la pregunta bonus</button>`;
    else if (e.fase === "pregunta") accion = `<button class="btn pri" data-df="revelar">${p.bonus ? "Revelar la fecha" : "Mostrar la respuesta"}</button>`;
    else if (e.fase === "revelado" && p.bonus && !e.nota) accion = `<button class="btn pri" data-df="nota">Mostrar la otra respuesta válida (05/09/27)</button>`;
    else if (e.fase === "revelado") accion = ultima ? `<button class="btn pri" data-df="podio">Ver el podio</button>`
      : `<button class="btn pri" data-df="pregunta" data-i="${e.idx + 1}">Siguiente: ${nombreP(e.idx + 1)}</button>`;
    box.innerHTML = `
      ${e.fase === "espera" ? `<p class="msg">Elegí qué equipo juega. Se arma con sus integrantes y la tele muestra el QR para entrar.</p>`
        : `<p class="msg">Juega <b>${esc(EQUIPOS[e.equipo].nombre)}</b>. Entraron: ${e.jugadores.map(n => jug[n] ? `<b>${esc(n)}</b>` : `<span style="opacity:.5">${esc(n)}</span>`).join(", ")}.</p>`}
      ${e.fase === "espera"
        ? `<div class="row">${[0, 1].map(i => `<button class="btn${g === i ? " pri" : ""}" data-df="equipo" data-i="${i}">Juega ${esc(EQUIPOS[i].nombre)}${g === i ? " (va ganando)" : ""}</button>`).join("")}</div>`
        : pideEq !== null ? `<div class="ask"><span>¿Cambiar a ${esc(EQUIPOS[pideEq].nombre)}? La trivia empieza de nuevo.</span><div class="row"><button class="btn warn" data-df="equipo" data-i="${pideEq}">Sí, cambiar</button><button class="btn" data-df="no">Cancelar</button></div></div>`
        : `<button class="btn sm" data-df="cambiar" data-i="${1 - e.equipo}">Cambiar a ${esc(EQUIPOS[1 - e.equipo].nombre)}</button>`}
      ${e.fase !== "espera" ? `
        <div class="dfest"><b>${e.fase === "entrada" ? "Esperando que entren" : e.fase === "podio" ? "Terminó: podio en la tele" : `${p.bonus ? "Pregunta bonus" : `Pregunta ${numero(e.idx)}`} · ${e.fase === "pregunta" ? (p.bonus ? "en pantalla" : `respondieron ${respIdx.length} de ${e.jugadores.length}`) : "revelada"}`}</b>
        ${e.fase === "pregunta" || e.fase === "revelado" ? `<span class="msg">${esc(p.texto)}${p.bonus ? ` · Respuesta: ${esc(p.respuesta)}` : ` · Correcta: ${esc(p.opciones[p.correcta])}`}</span>` : ""}</div>
        <div class="row">${accion}<button class="btn" data-df="tv">Mostrar la trivia en la tele</button></div>
        ${t.length ? `<table class="mc"><thead><tr><th>Jugador</th><th>Puntos</th></tr></thead><tbody>${t.map(f => `<tr><td>${esc(f.nombre)}</td><td>${f.total.toLocaleString("es-AR")}</td></tr>`).join("")}</tbody></table>` : ""}
        <div class="row"><button class="btn warn" data-df="reinicio">Reiniciar la trivia</button></div>
        ${pide ? `<div class="ask"><span>¿Reiniciar la trivia final? Se borran las respuestas y los jugadores tienen que volver a entrar.</span><div class="row"><button class="btn warn" data-df="si">Sí, reiniciar</button><button class="btn" data-df="no">Cancelar</button></div></div>` : ""}` : ""}`;
  }

  box.addEventListener("click", async evt => {
    const b = evt.target.closest("[data-df]"); if (!b) return;
    const a = b.dataset.df;
    if (a === "equipo"){ pideEq = null; return elegirEquipo(+b.dataset.i); }
    if (a === "cambiar"){ pideEq = +b.dataset.i; clave = ""; return pintar(); }
    if (a === "pregunta"){ const i = +b.dataset.i; return guardar({ fase: "pregunta", idx: i, nota: false, pq: false, inicio: serverTimestamp(), inicios: { [i]: serverTimestamp() } }); }
    if (a === "revelar") return guardar({ fase: "revelado" });
    if (a === "nota") return guardar({ nota: true });
    if (a === "pq") return guardar({ pq: true });
    if (a === "podio") return guardar({ fase: "podio" });
    if (a === "tv"){ try { await tv("final"); say(""); } catch (err){ say("No se pudo cambiar la tele."); } return; }
    if (a === "reinicio"){ pide = true; clave = ""; return pintar(); }
    if (a === "no"){ pide = false; pideEq = null; clave = ""; return pintar(); }
    if (a === "si"){ pide = false; try { await borrarTodo(); await setDoc(ref, desafioInicial()); say(""); } catch (err){ say("No se pudo reiniciar la trivia."); } }
  });

  pintar();
  onSnapshot(ref, s => { e = normalizarDesafio(s.exists() ? s.data() : null); pintar(); }, () => say("Sin conexión con la trivia final."));
  onSnapshot(collection(db, "desafio_jug"), s => { jug = {}; s.forEach(d => { jug[d.id] = d.data(); }); pintar(); }, () => {});
  onSnapshot(collection(db, "desafio_resp"), s => { resp = []; s.forEach(d => resp.push(d.data())); pintar(); }, () => {});
  onSnapshot(doc(db, "control", "evento"), s => { datos.evento = s.exists() ? s.data() : null; pintar(); }, () => {});
  onSnapshot(doc(db, "juegos", "adivina"), s => { datos.adivina = s.exists() ? s.data() : null; pintar(); }, () => {});
  onSnapshot(doc(db, "juegos", "apariencias"), s => { datos.apariencias = s.exists() ? s.data() : null; pintar(); }, () => {});
}
