// ─────────────────────────────────────────────────────────────
//  "Las apariencias engañan": consignas e imágenes.
//  Cada sobre tiene dos categorías (a y b) y 5 imágenes.
//  En cada imagen: foto (archivo en la carpeta apariencias/),
//  es: "a" o "b" (la respuesta correcta) y, si querés, quién es
//  y un dato que se muestra al revelar.
// ─────────────────────────────────────────────────────────────
const cinco = sobre => [1, 2, 3, 4, 5].map(n => ({ foto: `apariencias/${sobre}-${n}.jpg`, es: "a", nombre: "", dato: "" }));

export const CONSIGNAS = [
  { a: "Delincuente", b: "Jugador del ascenso",     imagenes: cinco(1) },
  { a: "Político",    b: "Artista",                 imagenes: cinco(2) },
  { a: "Actriz porno", b: "Directora de una empresa", imagenes: cinco(3) },
  { a: "Escritor",    b: "Participante de Gran Hermano", imagenes: cinco(4) },
];

export const PUNTOS_POR_ACIERTO = 10;
export const EQUIPOS_INICIALES = ["Equipo A", "Equipo B"];
