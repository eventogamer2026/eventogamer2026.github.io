// Tarjeta del panel: marcador general y botón para revelar al ganador en la tele (documento juegos/final)
import { doc, setDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { marcador, ganador, JUEGOS_MARCADOR } from "./marcador.js?v=3";
import { DESEMPATE, normalizarDesempate } from "./desempate.js?v=2";

const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function montarMarcador(db, box, say){
  const datos = { evento: null, adivina: null, apariencias: null };
  let fin = { revelado: false }, des = normalizarDesempate(null), desActivo = false;
  const refFin = doc(db, "juegos", "final");
  function pintar(){
    const m = marcador(datos.evento, datos.adivina, datos.apariencias), g = ganador(m);
    box.innerHTML = `<table class="mc"><thead><tr><th></th>${m.map(e => `<th>${esc(e.nombre)}</th>`).join("")}</tr></thead>
      <tbody>${JUEGOS_MARCADOR.map((j, k) => `<tr><td>${esc(j)}</td>${m.map(e => `<td>${e.juegos[k]}</td>`).join("")}</tr>`).join("")}</tbody>
      <tfoot><tr><td>Total</td>${m.map((e, t) => `<td class="${g === t ? "lead" : ""}">${e.total}</td>`).join("")}</tr></tfoot></table>
      <p class="msg">${g === null ? "Por ahora van empatados." : `Va ganando <b>${esc(m[g].nombre)}</b>.`} Se actualiza solo con los puntajes de los dos juegos.</p>
      <div class="row">${fin.revelado
        ? `<button class="btn" data-mc="ocultar">Volver a esconder el resultado</button>`
        : `<button class="btn pri" data-mc="revelar">Mostrar el ganador en la tele</button>`}</div>
      <div class="des${g === null ? " empate" : ""}">
        <b>Desempate</b>
        <p class="msg">${g === null ? "Hay empate: usá la pregunta de desempate." : "Solo hace falta si los equipos terminan empatados."} Pregunta: ${esc(DESEMPATE.pregunta)} (respuesta: ${esc(DESEMPATE.respuesta)}).</p>
        <div class="row">
          <button class="btn${g === null && !desActivo ? " pri" : ""}" data-mc="des-sobre">Desempate: mostrar el sobre</button>
          ${desActivo ? `<button class="btn${des.fase === "sobre" ? " pri" : ""}" data-mc="des-pregunta"${des.fase !== "sobre" ? " disabled" : ""}>Abrir el sobre</button>
          <button class="btn${des.fase === "pregunta" ? " pri" : ""}" data-mc="des-respuesta"${des.fase !== "pregunta" ? " disabled" : ""}>Mostrar la respuesta</button>` : ""}
        </div>
      </div>`;
  }
  box.addEventListener("click", async evt => {
    const b = evt.target.closest("[data-mc]"); if (!b) return;
    if (b.dataset.mc.startsWith("des-")){
      const fase = { "des-sobre": "sobre", "des-pregunta": "pregunta", "des-respuesta": "respuesta" }[b.dataset.mc];
      try {
        await setDoc(doc(db, "juegos", "desempate"), { fase, hora: Date.now() });
        if (fase === "sobre") await setDoc(doc(db, "control", "tv"), { seccion: "desempate", hora: serverTimestamp() });
        say("");
      } catch (err){ say("No se pudo actualizar el desempate."); }
      return;
    }
    const revelado = b.dataset.mc === "revelar";
    try {
      await setDoc(refFin, { revelado, hora: Date.now() });
      if (revelado) await setDoc(doc(db, "control", "tv"), { seccion: "ganador", hora: serverTimestamp() });
      say("");
    } catch (err){ say("No se pudo actualizar el resultado final."); }
  });
  pintar();
  onSnapshot(doc(db, "control", "evento"), s => { datos.evento = s.exists() ? s.data() : null; pintar(); }, () => {});
  onSnapshot(doc(db, "juegos", "adivina"), s => { datos.adivina = s.exists() ? s.data() : null; pintar(); }, () => {});
  onSnapshot(doc(db, "juegos", "apariencias"), s => { datos.apariencias = s.exists() ? s.data() : null; pintar(); }, () => {});
  onSnapshot(doc(db, "juegos", "desempate"), s => { des = normalizarDesempate(s.exists() ? s.data() : null); pintar(); }, () => {});
  onSnapshot(doc(db, "control", "tv"), s => { desActivo = !!(s.exists() && s.data().seccion === "desempate"); pintar(); }, () => {});
  onSnapshot(refFin, s => { fin = { revelado: !!(s.exists() && s.data().revelado) }; pintar(); }, () => {});
}
