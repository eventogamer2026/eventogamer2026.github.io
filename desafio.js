// ─────────────────────────────────────────────────────────────
//  Trivia final (tipo Kahoot) para el equipo ganador.
//  Estado: juegos/desafio · Jugadores: desafio_jug/{nombre} · Respuestas: desafio_resp/{idx_nombre}
//  Puntos: si acierta, de 1000 (al instante) a 500 (justo al final del tiempo).
// ─────────────────────────────────────────────────────────────
export const TIEMPO = 30; // segundos por pregunta

export const PREGUNTAS = [
  { emoji: "villano", texto: "¿Cuál de estos villanos NO es de Marvel?",
    opciones: ["Baron Zemo", "Black Manta", "Taskmaster", "Crossbones"], correcta: 1 },
  { emoji: "billete", texto: "¿Qué prócer aparece en el billete de 20.000 pesos argentinos?",
    opciones: ["Juan Bautista Alberdi", "Domingo Faustino Sarmiento", "Manuel Belgrano", "Martín Miguel de Güemes"], correcta: 0 },
  { emoji: "cartas", texto: "Según el reglamento oficial del UNO, si al empezar se da vuelta un +4, ¿qué pasa?",
    opciones: ["El primer jugador roba 4", "Se elige color y se sigue", "Se devuelve al mazo, se mezcla y se da vuelta otra", "El que reparte roba 4"], correcta: 2 },
  { bonus: true, emoji: "anillo", texto: "¿Cuál es la fecha exacta del gran casamiento gamer 2027?",
    respuesta: "19/03/2027", nota: "También se hubiese aceptado 05/09/27 como respuesta correcta" },
  { emoji: "europa", texto: "¿Cuál de estos países forma parte de la Unión Europea?",
    opciones: ["Suiza", "Noruega", "Islandia", "Chipre"], correcta: 3 },
  { emoji: "pelota", texto: "¿Cuál fue el resultado, tras el tiempo suplementario, de la final del Mundial 2006 entre Italia y Francia?",
    opciones: ["0-0", "1-1", "2-1 Italia", "1-0 Italia"], correcta: 1 },
  { emoji: "camara", texto: "¿Cuál es el total de publicaciones de Instagram de los 9 miembros de Polémica en el Bar combinados?",
    opciones: ["734", "1.388", "1.041", "1.927"], correcta: 2 },
];

// Número visible de cada pregunta ("Pregunta 3 de 4"); la bonus no cuenta
export const TOTAL_NORMALES = PREGUNTAS.filter(p => !p.bonus).length;
export const numero = idx => PREGUNTAS.slice(0, idx + 1).filter(p => !p.bonus).length;

// Íconos negros de cada categoría (imágenes en la carpeta iconos/)
export const ICONOS = {
  villano: "iconos/pochoclos.png",
  billete: "iconos/dinero.png",
  pelota: "iconos/pelota.png",
  camara: "iconos/instagram.png",
  cartas: "iconos/cartas.png",
  europa: "iconos/europa.png",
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
export const desafioInicial = () => ({ fase: "espera", equipo: null, jugadores: [], idx: 0, inicio: null, inicios: {}, nota: false, pq: false });
export function normalizarDesafio(s){
  const e = { ...desafioInicial(), ...(s || {}) };
  if (!["espera", "entrada", "pregunta", "revelado", "podio"].includes(e.fase)) e.fase = "espera";
  if (!Array.isArray(e.jugadores)) e.jugadores = [];
  if (!PREGUNTAS[e.idx]) e.idx = 0;
  if (!e.inicios || typeof e.inicios !== "object") e.inicios = {};
  e.nota = e.nota === true;
  e.pq = e.pq === true; // bonus: si ya se mostró el texto de la pregunta (antes solo el título)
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
