// Secciones que se pueden mostrar en la tele, en orden.
// "pagina" es lo que abre la tele; si no tiene, muestra un cartel de "Próximamente".
export const SECCIONES = [
  { id: "inicio",          nombre: "Inicio",                     pagina: "index.html#tv" },
  { id: "disfraz",         nombre: "1. Mejor disfraz",           pagina: "disfraz.html#pantalla", votacion: "disfraz" },
  { id: "sticker",         nombre: "2. Sticker del año",         pagina: "sticker.html#pantalla", votacion: "sticker" },
  { id: "reconocimientos", nombre: "3. Reconocimientos" },
  { id: "adivina",         nombre: "Adiviná la cifra",           pagina: "adivina.html", juego: "adivina" },
  { id: "apariencias",     nombre: "4. Las apariencias engañan", pagina: "apariencias.html", juego: "apariencias" },
  { id: "desempate",       nombre: "Desempate",                  pagina: "desempate.html" },
  { id: "ganador",         nombre: "Resultado final",            pagina: "ganador.html" },
  { id: "final",           nombre: "Desafío final",              pagina: "final.html" },
];
