// Estado compartido de "Las apariencias engañan" (documento juegos/apariencias).
// Se juega de a pares: en cada par hay una foto de cada categoría y el equipo
// dice cuál de las dos (izquierda o derecha) es la de la categoría A.
// fase: "sobres" → "consigna" → "imagen" → (elegida) → "revelado" → … → "resumen" → "sobres"
import { CONSIGNAS, PUNTOS_POR_ACIERTO, EQUIPOS_INICIALES } from "./apariencias.js";

export const PARES = 5;
const vacia = () => Array(PARES).fill(null);

export const estadoInicial = () => ({
  fase: "sobres",
  equipos: [...EQUIPOS_INICIALES],
  turno: 0,
  sobre: null,
  pares: null,      // [[índice izquierda, índice derecha], …] dentro de las imágenes del sobre
  img: 0,           // par actual
  elegida: null,    // "izq" o "der": la que el equipo dice que es la categoría A
  ronda: vacia(),   // true / false por par
  usados: {},
  ajustes: EQUIPOS_INICIALES.map(() => 0),
});

export function normalizar(s){
  const base = estadoInicial();
  if (!s) return base;
  const e = { ...base, ...s };
  if (!Array.isArray(e.equipos) || !e.equipos.length) e.equipos = base.equipos;
  if (!Array.isArray(e.ronda) || e.ronda.length !== PARES) e.ronda = vacia();
  if (!e.usados || typeof e.usados !== "object") e.usados = {};
  if (!Array.isArray(e.ajustes)) e.ajustes = [];
  e.ajustes = e.equipos.map((_, i) => Number(e.ajustes[i]) || 0);
  // Firestore no guarda listas dentro de listas: los pares viajan como "i-j"
  if (Array.isArray(e.pares)) e.pares = e.pares.map(p => typeof p === "string" ? p.split("-").map(Number) : p);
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

const mezclar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Arma 5 pares al azar (una A y una B en cada uno, del lado que toque). Se guarda como "i-j".
export function sortear(sobre){
  const im = CONSIGNAS[sobre].imagenes;
  const A = mezclar(im.map((x, i) => x.es === "a" ? i : -1).filter(i => i >= 0));
  const B = mezclar(im.map((x, i) => x.es === "b" ? i : -1).filter(i => i >= 0));
  return A.slice(0, PARES).map((a, k) => (Math.random() < .5 ? [a, B[k]] : [B[k], a]).join("-"));
}

// Los pares de la ronda como objetos { izq, der, ladoA }
export function paresRonda(e){
  const c = consigna(e); if (!c || !Array.isArray(e.pares)) return [];
  return e.pares.map(([i, j]) => {
    const izq = c.imagenes[i], der = c.imagenes[j];
    if (!izq || !der) return null;
    return { izq, der, ladoA: izq.es === "a" ? "izq" : "der" };
  }).filter(Boolean);
}
export const parActual = e => paresRonda(e)[e.img] || null;
