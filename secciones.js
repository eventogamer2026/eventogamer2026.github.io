// Secciones que se pueden mostrar en la tele, en orden.
// "pagina" es lo que abre la tele; si no tiene, muestra un cartel de "Próximamente".
export const SECCIONES = [
  { id: "inicio",          nombre: "Inicio",                     pagina: "index.html#tv" },
  { id: "disfraz",         nombre: "1. Mejor disfraz",           pagina: "disfraz.html#pantalla", votacion: "disfraz" },
  { id: "sticker",         nombre: "2. Sticker del año",         pagina: "sticker.html#pantalla", votacion: "sticker" },
  { id: "reconocimientos", nombre: "3. Reconocimientos" },
  { id: "ab",              nombre: "4. A o B" },
  { id: "final",           nombre: "5. Juego final" },
];
