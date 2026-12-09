// Estado compartido de "Las apariencias engañan" (documento juegos/apariencias).
// Se muestra una imagen por vez y el equipo dice a cuál de las dos categorías pertenece.
// fase: "sobres" → "consigna" → "imagen" → (elegida) → "revelado" → … → "resumen" → "sobres"
import { CONSIGNAS, PUNTOS_POR_ACIERTO, EQUIPOS_INICIALES } from "./apariencias.js?v=7";

export const IMAGENES = 10;
const vacia = () => Array(IMAGENES).fill(null);

export const estadoInicial = () => ({
  fase: "sobres",
  equipos: [...EQUIPOS_INICIALES],
  turno: 0,
  sobre: null,
  orden: null,      // índices de las imágenes del sobre, en el orden en que salen
  img: 0,           // posición actual dentro de orden
  elegida: null,    // "a" o "b": lo que dijo el equipo
  volteada: false,  // true: la foto está dada vuelta mostrando la evidencia
  ronda: vacia(),   // true / false por imagen
  usados: {},
  ajustes: EQUIPOS_INICIALES.map(() => 0),
});

export function normalizar(s){
  const base = estadoInicial();
  if (!s) return base;
  const e = { ...base, ...s };
  delete e.pares; // formato viejo (de a pares)
  if (!Array.isArray(e.equipos) || !e.equipos.length) e.equipos = base.equipos;
  if (!Array.isArray(e.ronda) || e.ronda.length !== IMAGENES) e.ronda = vacia();
  if (!e.usados || typeof e.usados !== "object") e.usados = {};
  if (!Array.isArray(e.ajustes)) e.ajustes = [];
  e.ajustes = e.equipos.map((_, i) => Number(e.ajustes[i]) || 0);
  if (!Array.isArray(e.orden)) e.orden = null;
  if (e.elegida !== "a" && e.elegida !== "b") e.elegida = null;
  e.volteada = e.volteada === true && !!e.elegida;
  // Una ronda a medias sin orden válido (por ejemplo, del formato viejo) vuelve a los sobres
  if (e.fase !== "sobres" && (e.sobre === null || !CONSIGNAS[e.sobre] || !e.orden)){
    Object.assign(e, { fase: "sobres", sobre: null, orden: null, img: 0, elegida: null, ronda: vacia() });
  }
  return e;
}

export const aciertos = ronda => ronda.filter(x => x === true).length;
export const jugadas = e => (e.orden ? e.orden.length : IMAGENES);

export function totales(e){
  const t = e.equipos.map((_, i) => e.ajustes[i] || 0);
  Object.values(e.usados).forEach(u => { if (t[u.equipo] !== undefined) t[u.equipo] += (u.aciertos || 0) * PUNTOS_POR_ACIERTO; });
  if (e.sobre !== null && e.usados[e.sobre] === undefined) t[e.turno] += aciertos(e.ronda) * PUNTOS_POR_ACIERTO;
  return t;
}

export const consigna = e => e.sobre === null ? null : CONSIGNAS[e.sobre];

const mezclar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Hasta 10 imágenes del sobre, en orden al azar
// (una imagen con primero: true sale siempre primera; sirve para probar)
export const sortear = sobre => {
  const im = CONSIGNAS[sobre].imagenes, orden = mezclar(im.map((_, i) => i)).slice(0, IMAGENES);
  const p = im.findIndex(x => x.primero);
  return p < 0 ? orden : [p, ...orden.filter(i => i !== p)].slice(0, IMAGENES);
};

export const imagenesRonda = e => {
  const c = consigna(e); if (!c || !e.orden) return [];
  return e.orden.map(i => c.imagenes[i]).filter(Boolean);
};
export const imagenActual = e => imagenesRonda(e)[e.img] || null;
// Foto de "evidencia" (la persona en su lugar de trabajo): la indicada o, si no, foto + "-ev"
export const evidencia = im => im.evidencia || String(im.foto).replace(/(\.\w+)$/, "-ev$1");

// Transiciones (las usan el control remoto y, si estás logueado, la pantalla)
const limpia = () => ({ sobre: null, orden: null, img: 0, elegida: null, volteada: false, ronda: vacia() });
export const accion = {
  sobre: (e, i) => ({ ...e, fase: "consigna", sobre: i, orden: sortear(i), img: 0, elegida: null, volteada: false, ronda: vacia() }),
  cancelar: e => ({ ...e, fase: "sobres", ...limpia() }),
  empezar: e => ({ ...e, fase: "imagen", img: 0, elegida: null, volteada: false }),
  elegir: (e, k) => e.fase === "imagen" ? { ...e, elegida: k } : e,
  corregir: e => e.fase === "imagen" ? { ...e, elegida: null, volteada: false } : e,
  voltear: e => e.elegida && (e.fase === "imagen" || e.fase === "revelado") ? { ...e, volteada: !e.volteada } : e,
  revelar: e => {
    const im = imagenActual(e); if (!im || !e.elegida || e.fase !== "imagen") return e;
    const r = [...e.ronda]; r[e.img] = e.elegida === im.es;
    return { ...e, fase: "revelado", ronda: r };
  },
  siguiente: e => e.img + 1 >= jugadas(e) ? { ...e, fase: "resumen" } : { ...e, fase: "imagen", img: e.img + 1, elegida: null, volteada: false },
  cerrar: e => ({ ...e, fase: "sobres", usados: { ...e.usados, [e.sobre]: { equipo: e.turno, aciertos: aciertos(e.ronda), total: jugadas(e) } }, ...limpia(), turno: (e.turno + 1) % e.equipos.length }),
};
