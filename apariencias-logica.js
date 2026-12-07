// Estado compartido de "Las apariencias engañan" (documento juegos/apariencias).
// fase: "sobres" → "consigna" → "imagen" → (elegida) → "revelado" → … → "resumen" → "sobres"
import { CONSIGNAS, PUNTOS_POR_ACIERTO, EQUIPOS_INICIALES } from "./apariencias.js";

export const estadoInicial = () => ({
  fase: "sobres",
  equipos: [...EQUIPOS_INICIALES],
  turno: 0,
  sobre: null,
  img: 0,
  elegida: null,
  ronda: [null, null, null, null, null],
  usados: {},
  ajustes: EQUIPOS_INICIALES.map(() => 0),
});

// Completa un estado leído de la base con los valores por defecto
export function normalizar(s){
  const base = estadoInicial();
  if (!s) return base;
  const e = { ...base, ...s };
  if (!Array.isArray(e.equipos) || !e.equipos.length) e.equipos = base.equipos;
  if (!Array.isArray(e.ronda) || e.ronda.length !== 5) e.ronda = base.ronda;
  if (!e.usados || typeof e.usados !== "object") e.usados = {};
  if (!Array.isArray(e.ajustes)) e.ajustes = [];
  e.ajustes = e.equipos.map((_, i) => Number(e.ajustes[i]) || 0);
  return e;
}

export const aciertos = ronda => ronda.filter(x => x === true).length;

export function totales(e){
  const t = e.equipos.map((_, i) => e.ajustes[i] || 0);
  Object.values(e.usados).forEach(u => { if (t[u.equipo] !== undefined) t[u.equipo] += (u.aciertos || 0) * PUNTOS_POR_ACIERTO; });
  if (e.sobre !== null && e.usados[e.sobre] === undefined) t[e.turno] += aciertos(e.ronda) * PUNTOS_POR_ACIERTO;
  return t;
}

export const consigna = e => e.sobre === null ? null : CONSIGNAS[e.sobre];
export const imagenActual = e => consigna(e)?.imagenes[e.img] || null;
