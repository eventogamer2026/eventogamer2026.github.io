// Marcador general: suma, por equipo, los puntos de "Adiviná la cifra" y de "Las apariencias engañan".
// Equipo 0 = Team Lucía (integrantes evento.a) · Equipo 1 = Team Jason (integrantes evento.b)
import { normalizarAdivina, totalEquipo } from "./adivina.js?v=5";
import { normalizar as normalizarApariencias, totales as totalesApariencias } from "./apariencias-logica.js?v=18";
import { EQUIPOS, normalizarEvento } from "./evento.js?v=1";

export const JUEGOS_MARCADOR = ["Adiviná la cifra", "Las apariencias engañan"];

// Devuelve [{ nombre, integrantes, juegos: [ptsAdivina, ptsApariencias], total }, …]
export function marcador(evento, adivina, apariencias){
  const ev = normalizarEvento(evento), ad = normalizarAdivina(adivina), ap = normalizarApariencias(apariencias);
  const tAp = totalesApariencias(ap);
  return EQUIPOS.map((eq, t) => {
    const integrantes = t === 0 ? ev.a : ev.b;
    const juegos = [totalEquipo(ad, integrantes), tAp[t] || 0];
    return { nombre: eq.nombre, integrantes, juegos, total: juegos[0] + juegos[1] };
  });
}

// Índice del equipo ganador, o null si empatan
export const ganador = m => m[0].total === m[1].total ? null : (m[0].total > m[1].total ? 0 : 1);
