// ─────────────────────────────────────────────────────────────
//  Desafío final (tipo Kahoot) para el equipo ganador.
//  Estado: juegos/desafio · Jugadores: desafio_jug/{nombre} · Respuestas: desafio_resp/{idx_nombre}
//  Puntos: si acierta, de 1000 (al instante) a 500 (justo al final del tiempo).
// ─────────────────────────────────────────────────────────────
export const TIEMPO = 20; // segundos por pregunta

export const PREGUNTAS = [
  { emoji: "villano", texto: "¿Cuál de estos villanos NO es de Marvel?",
    opciones: ["Mysterio", "Ultrón", "Cráneo Rojo", "Darkseid"], correcta: 3 },
  { emoji: "billete", texto: "¿Qué prócer aparece en el billete de 20.000 pesos argentinos?",
    opciones: ["Domingo Faustino Sarmiento", "Juan Bautista Alberdi", "Manuel Belgrano", "Martín Miguel de Güemes"], correcta: 1 },
  { bonus: true, emoji: "anillo", texto: "¿Cuál es la fecha exacta del gran casamiento gamer 2027?",
    respuesta: "19/03/2027", nota: "También se hubiese aceptado 05/09/27 como respuesta correcta" },
  { emoji: "pelota", texto: "¿Cuál fue el resultado, tras el tiempo suplementario, de la final del Mundial 2006 entre Italia y Francia?",
    opciones: ["0-0", "1-1", "2-1 Italia", "1-0 Italia"], correcta: 1 },
  { emoji: "camara", texto: "¿Cuál es el total de publicaciones de Instagram de los 9 miembros de Polémica en el Bar combinados?",
    opciones: ["734", "1.388", "1.041", "1.927"], correcta: 2 },
];

// Número visible de cada pregunta ("Pregunta 3 de 4"); la bonus no cuenta
export const TOTAL_NORMALES = PREGUNTAS.filter(p => !p.bonus).length;
export const numero = idx => PREGUNTAS.slice(0, idx + 1).filter(p => !p.bonus).length;

// Íconos negros de cada categoría (dibujados, para que se vean igual en cualquier tele)
const T = `fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
export const ICONOS = {
  villano: `<svg viewBox="0 0 48 48"><path ${T} d="M4 20c6-6 14-6 20-2 6-4 14-4 20 2-1 9-6 14-12 14-4 0-6-3-8-6-2 3-4 6-8 6-6 0-11-5-12-14z"/><path fill="#111" d="M11 22c3-2 6-2 8 1-3 2-6 2-8-1zM37 22c-3-2-6-2-8 1 3 2 6 2 8-1z"/></svg>`,
  billete: `<svg viewBox="0 0 48 48"><rect ${T} x="3" y="12" width="42" height="24" rx="3"/><circle ${T} cx="24" cy="24" r="6.5"/><path ${T} d="M9 18v0M39 30v0"/></svg>`,
  anillo: `<svg viewBox="0 0 48 48"><circle ${T} cx="24" cy="30" r="13"/><path ${T} d="M17 9h14l-7 8z"/></svg>`,
  pelota: `<svg viewBox="0 0 48 48"><circle ${T} cx="24" cy="24" r="20"/><path fill="#111" d="M24 15l7 5-2.7 8h-8.6L17 20z"/><path ${T} d="M24 15V5M31 20l9-4M28.3 28l5 8M19.7 28l-5 8M17 20l-9-4"/></svg>`,
  camara: `<svg viewBox="0 0 48 48"><path ${T} d="M5 16h9l3-5h14l3 5h9v22H5z"/><circle ${T} cx="24" cy="26" r="7.5"/></svg>`,
};

// Colores y formas al estilo Kahoot
export const COLORES = ["#e21b3c", "#1368ce", "#d89e00", "#26890c"];
export const FORMAS = [
  `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4 30 28H2z" fill="#fff"/></svg>`,
  `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 30 16 16 30 2 16z" fill="#fff"/></svg>`,
  `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#fff"/></svg>`,
  `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="2" fill="#fff"/></svg>`,
];

// Milisegundos de un Timestamp de Firestore (o un número)
export const ms = x => x == null ? null : typeof x === "number" ? x : typeof x.toMillis === "function" ? x.toMillis() : x.seconds != null ? x.seconds * 1000 : null;

// nota: si ya se mostró la otra respuesta aceptada de la pregunta bonus
export const desafioInicial = () => ({ fase: "espera", equipo: null, jugadores: [], idx: 0, inicio: null, inicios: {}, nota: false });
export function normalizarDesafio(s){
  const e = { ...desafioInicial(), ...(s || {}) };
  if (!["espera", "entrada", "pregunta", "revelado", "podio"].includes(e.fase)) e.fase = "espera";
  if (!Array.isArray(e.jugadores)) e.jugadores = [];
  if (!PREGUNTAS[e.idx]) e.idx = 0;
  if (!e.inicios || typeof e.inicios !== "object") e.inicios = {};
  e.nota = e.nota === true;
  return e;
}

// Puntos de una respuesta
export function puntosDe(e, r){
  const p = PREGUNTAS[r.idx];
  if (!p || p.bonus || r.opcion !== p.correcta) return 0;
  const t0 = ms(e.inicios[r.idx]), t1 = ms(r.hora);
  if (t0 == null || t1 == null) return 0;
  const f = Math.max(0, (t1 - t0) / (TIEMPO * 1000));
  if (f > 1.1) return 0; // fuera de tiempo
  return Math.round(1000 * (1 - Math.min(f, 1) / 2));
}

// Tabla: [{ nombre, total, por: { idx: { opcion, pts } } }] ordenada por total.
// "hasta": solo cuenta preguntas ya reveladas (idx < hasta).
export function tabla(e, respuestas, hasta = Infinity){
  const filas = e.jugadores.map(n => ({ nombre: n, total: 0, por: {} }));
  const de = Object.fromEntries(filas.map(f => [f.nombre, f]));
  respuestas.forEach(r => {
    const f = de[r.nombre]; if (!f || !PREGUNTAS[r.idx]) return;
    const pts = puntosDe(e, r);
    f.por[r.idx] = { opcion: r.opcion, pts };
    if (r.idx < hasta) f.total += pts;
  });
  return filas.sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, "es"));
}
// Hasta qué pregunta se puede mostrar el puntaje según la fase
export const reveladasHasta = e => e.fase === "revelado" || e.fase === "podio" ? e.idx + 1 : e.idx;
