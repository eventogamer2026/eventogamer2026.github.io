// ─────────────────────────────────────────────────────────────
//  "Las apariencias engañan": consignas e imágenes.
//  Se juega de a pares: en cada uno se muestran dos fotos, una de cada
//  categoría, y el equipo dice cuál es cuál. Cada sobre necesita
//  5 imágenes con es: "a" y 5 con es: "b" (si hay más, se sortean).
//  En cada imagen: foto (archivo en la carpeta apariencias/),
//  es: "a" o "b" (la respuesta correcta) y, si querés, quién es
//  y un dato que se muestra al revelar.
// ─────────────────────────────────────────────────────────────
// Lugar reservado mientras no estén las fotos reales de un sobre
const cinco = sobre => ["a", "b"].flatMap(k => [1, 2, 3, 4, 5].map(n => ({ foto: `apariencias/s${sobre}-${k}${n}.jpg`, es: k, nombre: "", dato: "" })));

export const CONSIGNAS = [
  { a: "Delincuente", b: "Jugador del ascenso",     imagenes: cinco(1) },
  { a: "Político",    b: "Artista",                 imagenes: cinco(2) },
  { a: "Actriz porno", b: "Directora de una empresa", imagenes: [
    // a = actriz porno
    { foto: "apariencias/s3-alexandra_ianculescu.jpg", es: "a", nombre: "Alexandra Ianculescu", dato: "" },
    { foto: "apariencias/s3-lottie_moss.jpg", es: "a", nombre: "Lottie Moss", dato: "" },
    { foto: "apariencias/s3-maitland_ward.jpg", es: "a", nombre: "Maitland Ward", dato: "" },
    { foto: "apariencias/s3-tana_mongeau.jpg", es: "a", nombre: "Tana Mongeau", dato: "" },
    { foto: "apariencias/s3-killer_katrin.jpg", es: "a", nombre: "Killer Katrin", dato: "" },
    // b = directora de una empresa (CEO)
    { foto: "apariencias/s3-hilary_rowland.jpg", es: "b", nombre: "Hilary Rowland", dato: "" },
    { foto: "apariencias/s3-jennifer_hyman.jpg", es: "b", nombre: "Jennifer Hyman", dato: "" },
    { foto: "apariencias/s3-marissa_mayer.jpg", es: "b", nombre: "Marissa Mayer", dato: "" },
    { foto: "apariencias/s3-melanie_perkins.jpg", es: "b", nombre: "Melanie Perkins", dato: "" },
    { foto: "apariencias/s3-sophia_amoruso.jpg", es: "b", nombre: "Sophia Amoruso", dato: "" }
  ] },
  { a: "Escritor",    b: "Participante de Gran Hermano", imagenes: cinco(4) },
];

export const PUNTOS_POR_ACIERTO = 10;
export const EQUIPOS_INICIALES = ["Equipo A", "Equipo B"];
