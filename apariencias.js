// ─────────────────────────────────────────────────────────────
//  "Las apariencias engañan": consignas e imágenes.
//  Se muestra una imagen por vez y el equipo dice a qué categoría
//  pertenece. Cada sobre lleva 10 imágenes (mezcla libre de "a" y "b";
//  si hay más de 10, se sortean 10). Salen en orden al azar.
//  En cada imagen: foto (archivo en la carpeta apariencias/),
//  es: "a" o "b" (la respuesta correcta) y, si querés, quién es
//  y un dato que se muestra al revelar.
// ─────────────────────────────────────────────────────────────
// Lugar reservado mientras no estén las fotos reales de un sobre
const cinco = sobre => ["a", "b"].flatMap(k => [1, 2, 3, 4, 5].map(n => ({ foto: `apariencias/s${sobre}-${k}${n}.jpg`, es: k, nombre: "", dato: "" })));

export const CONSIGNAS = [
  { a: "Futbolista del ascenso", b: "Cantante de cumbia", imagenes: [
    { foto: "apariencias/s1-mauri_cachi.jpg", es: "a", nombre: "Mauri Cachi", dato: "" },
    { foto: "apariencias/s1-matias_garcia.jpg", es: "a", nombre: "Matías García", dato: "" },
    { foto: "apariencias/s1-martin_pino.jpg", es: "a", nombre: "Martín Pino", dato: "" },
    { foto: "apariencias/s1-pablo_chavarria.jpg", es: "a", nombre: "Pablo Chavarría", dato: "" },
    { foto: "apariencias/s1-sanchez_sotelo.jpg", es: "a", nombre: "Juan Sánchez Sotelo", dato: "" },
    { foto: "apariencias/s1-agustin_lavezzi.jpg", es: "a", nombre: "Agustín Lavezzi", dato: "" },
    { foto: "apariencias/s1-cantante1.jpg", es: "b", nombre: "Rocco Gang", dato: "Rocco Canataro" },
    { foto: "apariencias/s1-cantante2.jpg", es: "b", nombre: "Treze YT", dato: "Ezequiel Gutiérrez" },
    { foto: "apariencias/s1-cantante3.jpg", es: "b", nombre: "Peipper", dato: "" },
    { foto: "apariencias/s1-cantante4.jpg", es: "b", nombre: "Facundo García", dato: "Grupo Migrantes" }
  ] },
  { a: "Político", b: "Estafador", imagenes: [
    // a = político
    { foto: "apariencias/s2-fernando_cotillo.jpg", es: "a", nombre: "Fernando Cotillo", dato: "" },
    { foto: "apariencias/s2-marcelo_orrego.jpg", es: "a", nombre: "Marcelo Orrego", dato: "" },
    { foto: "apariencias/s2-pablo_grasso.jpg", es: "a", nombre: "Pablo Grasso", dato: "" },
    { foto: "apariencias/s2-sergio_ziliotto.jpg", es: "a", nombre: "Sergio Ziliotto", dato: "" },
    { foto: "apariencias/s2-walter_cortes.jpg", es: "a", nombre: "Walter Cortés", dato: "" },
    { foto: "apariencias/s2-carlos_saloniti.jpg", es: "a", nombre: "Carlos Saloniti", dato: "" },
    // b = estafador
    { foto: "apariencias/s2-edgar_bacchiani.jpg", es: "b", nombre: "Edgar Bacchiani", dato: "" },
    { foto: "apariencias/s2-enrique_blaskey.jpg", es: "b", nombre: "Enrique Blaskey", dato: "" },
    { foto: "apariencias/s2-eugenio_curatola.jpg", es: "b", nombre: "Eugenio Curatola", dato: "" },
    { foto: "apariencias/s2-mauro_esqueff.jpg", es: "b", nombre: "Mauro Esqueff", dato: "" }
  ] },
  { a: "Actriz porno", b: "CEO", imagenes: [
    // a = actriz porno
    { foto: "apariencias/s3-alexandra_ianculescu.jpg", es: "a", nombre: "Alexandra Ianculescu", dato: "" },
    { foto: "apariencias/s3-maitland_ward.jpg", es: "a", nombre: "Maitland Ward", dato: "" },
    { foto: "apariencias/s3-tana_mongeau.jpg", es: "a", nombre: "Tana Mongeau", dato: "" },
    { foto: "apariencias/s3-killer_katrin.jpg", es: "a", nombre: "Killer Katrin", dato: "" },
    { foto: "apariencias/s3-ariella_ferrera.jpg", es: "a", nombre: "Ariella Ferrera", dato: "" },
    { foto: "apariencias/s3-sophie_dee.jpg", es: "a", nombre: "Sophie Dee", dato: "" },
    // b = directora de una empresa (CEO)
    { foto: "apariencias/s3-hilary_rowland.jpg", es: "b", nombre: "Hilary Rowland", dato: "" },
    { foto: "apariencias/s3-marissa_mayer.jpg", es: "b", nombre: "Marissa Mayer", dato: "" },
    { foto: "apariencias/s3-melanie_perkins.jpg", es: "b", nombre: "Melanie Perkins", dato: "" },
    { foto: "apariencias/s3-sophia_amoruso.jpg", es: "b", nombre: "Sophia Amoruso", dato: "" }
  ] },
  { a: "Premio Nobel", b: "Influencer", imagenes: [
    { foto: "apariencias/s4-demis_hassabis.jpg", es: "a", nombre: "Demis Hassabis", dato: "Nobel de Química 2024" },
    { foto: "apariencias/s4-john_jumper.jpg", es: "a", nombre: "John Jumper", dato: "Nobel de Química 2024" },
    { foto: "apariencias/s4-han_kang.jpg", es: "a", nombre: "Han Kang", dato: "Nobel de Literatura 2024" },
    { foto: "apariencias/s4-emmanuelle_charpentier.jpg", es: "a", nombre: "Emmanuelle Charpentier", dato: "Nobel de Química 2020" },
    { foto: "apariencias/s4-doctor_mike.jpg", es: "b", nombre: "Doctor Mike", dato: "Médico influencer · YouTube e Instagram" },
    { foto: "apariencias/s4-babs_costello.jpg", es: "b", nombre: "Babs Costello", dato: "\"Brunch with Babs\" · TikTok e Instagram" },
    { foto: "apariencias/s4-ali_abdaal.jpg", es: "b", nombre: "Ali Abdaal", dato: "Youtuber de productividad" },
    { foto: "apariencias/s4-matt_davella.jpg", es: "b", nombre: "Matt D'Avella", dato: "Youtuber de minimalismo" },
    { foto: "apariencias/s4-mark_rober.jpg", es: "b", nombre: "Mark Rober", dato: "Youtuber de ciencia · ex-NASA" },
    { foto: "apariencias/s4-hank_green.jpg", es: "b", nombre: "Hank Green", dato: "Divulgador en YouTube y TikTok" }
  ] },
];

export const PUNTOS_POR_ACIERTO = 10;
export const EQUIPOS_INICIALES = ["Equipo A", "Equipo B"];
