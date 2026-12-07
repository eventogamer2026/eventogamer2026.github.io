// Panel del control remoto para "Las apariencias engañan".
import { doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { CONSIGNAS, PUNTOS_POR_ACIERTO } from "./apariencias.js";
import { estadoInicial, normalizar, totales, consigna, imagenActual, aciertos } from "./apariencias-logica.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function montarApariencias(db, box, say){
  const ref = doc(db, "juegos", "apariencias");
  let e = normalizar(null), pidiendoReinicio = false;

  const guardar = async nuevo => {
    try { await setDoc(ref, nuevo); say(""); }
    catch (err){ say("No se pudo actualizar el juego."); }
  };
  const con = cambios => guardar({ ...e, ...cambios });

  function render(){
    const t = totales(e), c = consigna(e), im = imagenActual(e), eq = esc(e.equipos[e.turno]);
    let paso = "";
    if (e.fase === "sobres" || !c){
      paso = `<p class="msg">Turno de <b>${eq}</b>. Abrí el sobre que elija el equipo:</p>
        <div class="secs">${CONSIGNAS.map((k, i) => {
          const u = e.usados[i];
          return `<button class="sec" data-act="sobre" data-i="${i}"${u ? " disabled" : ""}><span>Sobre ${i + 1}</span><small>${u ? `${esc(e.equipos[u.equipo])} · ${u.aciertos}/5` : `${esc(k.a)} / ${esc(k.b)}`}</small></button>`;
        }).join("")}</div>`;
    } else if (e.fase === "consigna"){
      paso = `<p class="msg">Sobre ${e.sobre + 1}: <b>¿${esc(c.a)} o ${esc(c.b)}?</b></p>
        <div class="row"><button class="btn pri" data-act="imagen">Mostrar imagen 1</button><button class="btn" data-act="cancelar">Volver a los sobres</button></div>`;
    } else if (e.fase === "imagen"){
      const k = im.es === "b" ? "b" : "a";
      paso = `<p class="msg">Imagen ${e.img + 1} de 5 · solo vos ves esto: la correcta es <b>${k.toUpperCase()} (${esc(c[k])})</b>${im.nombre ? ` · ${esc(im.nombre)}` : ""}</p>
        <p class="msg">¿Qué eligió ${eq}?</p>
        <div class="secs"><button class="sec${e.elegida === "a" ? " on" : ""}" data-act="elige" data-k="a"><span>A · ${esc(c.a)}</span><small>${e.elegida === "a" ? "Elegida" : ""}</small></button>
        <button class="sec${e.elegida === "b" ? " on" : ""}" data-act="elige" data-k="b"><span>B · ${esc(c.b)}</span><small>${e.elegida === "b" ? "Elegida" : ""}</small></button></div>
        <div class="row"><button class="btn pri" data-act="revelar"${e.elegida ? "" : " disabled"}>Revelar</button>${e.elegida ? `<button class="btn" data-act="corregir">Corregir</button>` : ""}</div>`;
    } else if (e.fase === "revelado"){
      const ok = e.ronda[e.img] === true, ultima = e.img >= 4;
      paso = `<p class="msg">Imagen ${e.img + 1}: <b>${ok ? `acierto, +${PUNTOS_POR_ACIERTO}` : "error, 0"}</b></p>
        <div class="row"><button class="btn pri" data-act="${ultima ? "resumen" : "siguiente"}">${ultima ? "Ver resumen de la ronda" : `Mostrar imagen ${e.img + 2}`}</button></div>`;
    } else if (e.fase === "resumen"){
      paso = `<p class="msg">${eq} hizo <b>${aciertos(e.ronda)} de 5</b> (${aciertos(e.ronda) * PUNTOS_POR_ACIERTO} puntos).</p>
        <div class="row"><button class="btn pri" data-act="cerrar">Terminar ronda y volver a los sobres</button></div>`;
    }
    box.innerHTML = `
      <div class="vt">${paso}</div>
      <div class="vt"><b>Equipos y puntos</b>
        ${e.equipos.map((n, i) => `<div class="row"><input class="inp" data-eq="${i}" value="${esc(n)}" aria-label="Nombre del equipo ${i + 1}">
          <span class="st"><b>${t[i]}</b> pts</span>
          <button class="btn sm" data-act="ajuste" data-i="${i}" data-d="-${PUNTOS_POR_ACIERTO}" aria-label="Restar ${PUNTOS_POR_ACIERTO} a ${esc(n)}">−${PUNTOS_POR_ACIERTO}</button>
          <button class="btn sm" data-act="ajuste" data-i="${i}" data-d="${PUNTOS_POR_ACIERTO}" aria-label="Sumar ${PUNTOS_POR_ACIERTO} a ${esc(n)}">+${PUNTOS_POR_ACIERTO}</button>
          ${i === e.turno ? `<span class="st"><span class="a">Juega</span></span>` : `<button class="btn sm" data-act="turno" data-i="${i}"${e.fase === "sobres" ? "" : " disabled"}>Darle el turno</button>`}</div>`).join("")}
      </div>
      <div class="vt">${pidiendoReinicio
        ? `<div class="ask"><span>¿Reiniciar el juego? Se borran los puntos y vuelven a cerrarse los 4 sobres.</span><div class="row"><button class="btn warn" data-act="reinicio-si">Sí, reiniciar</button><button class="btn" data-act="reinicio-no">Cancelar</button></div></div>`
        : `<div class="row"><button class="btn warn" data-act="reinicio">Reiniciar juego</button></div>`}</div>`;
  }

  box.addEventListener("click", ev => {
    const b = ev.target.closest("[data-act]"); if (!b || b.disabled) return;
    const a = b.dataset.act;
    if (a === "sobre") con({ fase: "consigna", sobre: +b.dataset.i, img: 0, elegida: null, ronda: [null, null, null, null, null] });
    else if (a === "cancelar") con({ fase: "sobres", sobre: null, img: 0, elegida: null, ronda: [null, null, null, null, null] });
    else if (a === "imagen") con({ fase: "imagen", img: 0, elegida: null });
    else if (a === "elige") con({ elegida: b.dataset.k });
    else if (a === "corregir") con({ elegida: null });
    else if (a === "revelar"){
      const r = [...e.ronda]; r[e.img] = e.elegida === (imagenActual(e).es === "b" ? "b" : "a");
      con({ fase: "revelado", ronda: r });
    }
    else if (a === "siguiente") con({ fase: "imagen", img: e.img + 1, elegida: null });
    else if (a === "resumen") con({ fase: "resumen" });
    else if (a === "cerrar"){
      const usados = { ...e.usados, [e.sobre]: { equipo: e.turno, aciertos: aciertos(e.ronda) } };
      con({ fase: "sobres", usados, sobre: null, img: 0, elegida: null, ronda: [null, null, null, null, null], turno: (e.turno + 1) % e.equipos.length });
    }
    else if (a === "turno") con({ turno: +b.dataset.i });
    else if (a === "ajuste"){ const aj = [...e.ajustes]; aj[+b.dataset.i] += +b.dataset.d; con({ ajustes: aj }); }
    else if (a === "reinicio"){ pidiendoReinicio = true; render(); }
    else if (a === "reinicio-no"){ pidiendoReinicio = false; render(); }
    else if (a === "reinicio-si"){ pidiendoReinicio = false; guardar({ ...estadoInicial(), equipos: [...e.equipos] }); }
  });
  box.addEventListener("change", ev => {
    const inp = ev.target.closest("[data-eq]"); if (!inp) return;
    const eqs = [...e.equipos]; eqs[+inp.dataset.eq] = inp.value.trim().slice(0, 30) || `Equipo ${+inp.dataset.eq + 1}`;
    con({ equipos: eqs });
  });

  render();
  onSnapshot(ref, s => { e = normalizar(s.exists() ? s.data() : null); render(); });
}
