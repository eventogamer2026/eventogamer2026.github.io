// Los amigos de la noche, la llegada y el sorteo de equipos (documento control/evento)
// fase: "llegada" → "sorteo" (la tele muestra el sorteo animado) → "equipos" (inicio con los equipos)

export const AMIGOS = ["Cris", "Joaco", "Lean", "Martín", "Mati", "Mauri", "Nico", "Pato", "Tom"]
  .sort((a, b) => a.localeCompare(b, "es"));
export const ARBITRO = "Nico";
// Equipos con nombres de GTA VI: los dos protagonistas
export const EQUIPOS = [
  { nombre: "Team Lucía", lema: "Leonida" },
  { nombre: "Team Jason", lema: "Vice City" },
];

export const eventoInicial = () => ({ fase: "llegada", presentes: [], a: [], b: [], arbitro: null, sorteo: 0 });

export function normalizarEvento(s){
  const e = { ...eventoInicial(), ...(s || {}) };
  const lista = x => Array.isArray(x) ? x.filter(n => AMIGOS.includes(n)) : [];
  e.presentes = lista(e.presentes); e.a = lista(e.a); e.b = lista(e.b);
  if (!["llegada", "sorteo", "equipos"].includes(e.fase)) e.fase = "llegada";
  if (e.fase !== "llegada" && !e.a.length && !e.b.length) e.fase = "llegada";
  if (e.arbitro !== ARBITRO) e.arbitro = null;
  return e;
}

const mezclar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Reparte a los presentes (menos el árbitro) en dos equipos; si son impares, el de más sale al azar
export function sortearEquipos(presentes){
  const arbitro = presentes.includes(ARBITRO) ? ARBITRO : null;
  const jugadores = mezclar(presentes.filter(n => n !== ARBITRO));
  const mitad = jugadores.length % 2 && Math.random() < .5 ? Math.ceil(jugadores.length / 2) : Math.floor(jugadores.length / 2);
  const ordenar = l => l.sort((x, y) => x.localeCompare(y, "es"));
  return { arbitro, a: ordenar(jugadores.slice(0, mitad)), b: ordenar(jugadores.slice(mitad)) };
}
