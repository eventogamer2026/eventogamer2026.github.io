// "Adivina la cifra": dos sobres, cada uno con su categoría, puntuación y cifras posibles
const escala = (paso, unidad) => [
  ["Acierto exacto", 50],
  [`Error por ${paso[0]} ${unidad[0]}`, 40],
  [`Error por ${paso[1]} ${unidad[1]}`, 30],
  [`Error por ${paso[2]} ${unidad[1]}`, 20],
  [`Error por ${paso[3]} ${unidad[1]}`, 10],
  [`Error por ${paso[4]} o más ${unidad[1]}`, 0],
];

export const COMO_SE_JUEGA = [
  "Un equipo elige un sobre para definir su categoría.",
  "El otro equipo escribe las cifras, para que los jugadores se las peguen en la frente, sin mirarlas.",
  "En cada ronda, un jugador hace una pregunta sobre su número. El resto del equipo responde «sí» o «no». No vale hacer preguntas que mencionen cifras explícitamente.",
  "Tras 5 rondas, los jugadores arriesgan su número y suman puntos si aciertan o se equivocan por poco.",
];

export const SOBRES_CIFRA = [
  {
    categoria: "Edades",
    pregunta: "¿Qué edad tengo?",
    explicacion: "Es un número entero del 1 al 100 inclusive.",
    puntos: escala(["1", "2", "3", "4", "5"], ["número", "números"]),
    cifras: Array.from({ length: 100 }, (_, i) => String(i + 1)),
  },
  {
    categoria: "Dinero",
    pregunta: "¿Cuánta plata tengo?",
    explicacion: "Es un número entero entre 1.000 y 1.000.000, en pesos argentinos (redondeado a 1.000 entre 1.000 y 10.000, y a 10.000 entre 10.000 y 1.000.000).",
    puntos: escala(["1", "2", "3", "4", "5"], ["número", "números"]),
    cifras: [...Array.from({ length: 10 }, (_, i) => (i + 1) * 1000), ...Array.from({ length: 99 }, (_, i) => (i + 2) * 10000)].map(n => (n / 1000).toLocaleString("es-AR")),
    cifrasNota: "en miles de pesos",
  },
];

// Estado en el documento juegos/adivina
// puntos: { nombre: número }  ·  excluidos: nombres cuyo puntaje no suma (equipos impares)
export const adivinaInicial = () => ({ turno: 0, sorteo: 0, abierto: null, usados: SOBRES_CIFRA.map(() => false), puntos: {}, excluidos: [] });
export function normalizarAdivina(s){
  const e = { ...adivinaInicial(), ...(s || {}) };
  if (e.turno !== 0 && e.turno !== 1) e.turno = 0; // empieza Team Lucía
  if (!SOBRES_CIFRA[e.abierto]) e.abierto = null;
  e.usados = SOBRES_CIFRA.map((_, i) => Array.isArray(e.usados) && e.usados[i] === true);
  const p = {};
  if (e.puntos && typeof e.puntos === "object") for (const [k, v] of Object.entries(e.puntos)) if (Number.isFinite(v)) p[k] = v;
  e.puntos = p;
  e.excluidos = Array.isArray(e.excluidos) ? e.excluidos.filter(x => typeof x === "string") : [];
  return e;
}

// Total de un equipo: suma los puntajes de sus integrantes, salvo los excluidos
export function totalEquipo(e, integrantes){
  return integrantes.reduce((t, n) => t + (e.excluidos.includes(n) ? 0 : (e.puntos[n] || 0)), 0);
}
