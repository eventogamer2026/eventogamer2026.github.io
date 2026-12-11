// ─────────────────────────────────────────────────────────────
//  "Las apariencias engañan": consignas e imágenes.
//  Se muestra una imagen por vez y el equipo dice a qué categoría
//  pertenece. Cada sobre lleva 6 imágenes (mezcla libre de "a" y "b";
//  si hay más de 6, se sortean 6). Salen en orden al azar.
//  En cada imagen: foto (archivo en la carpeta apariencias/),
//  es: "a" o "b" (la respuesta correcta) y, si querés, quién es
//  y un dato que se muestra al revelar.
// ─────────────────────────────────────────────────────────────
// Lugar reservado mientras no estén las fotos reales de un sobre
const cinco = sobre => ["a", "b"].flatMap(k => [1, 2, 3, 4, 5].map(n => ({ foto: `apariencias/s${sobre}-${k}${n}.jpg`, es: k, nombre: "", dato: "" })));

export const CONSIGNAS = [
  { a: "Futbolista del ascenso", b: "Cantante de cumbia", imagenes: [
    { foto: "apariencias/s1-mauri_cachi.jpg", es: "a", nombre: "Mauro Cachi", dato: "Gimnasia de Jujuy" },
    { foto: "apariencias/s1-matias_garcia.jpg", es: "a", nombre: "Matías García", dato: "San Martín de Tucumán" },
    { foto: "apariencias/s1-martin_pino.jpg", es: "a", nombre: "Martín Pino", dato: "Godoy Cruz" },
    { foto: "apariencias/s1-agustin_lavezzi.jpg", es: "a", nombre: "Agustín Lavezzi", dato: "Quilmes" },
    { foto: "apariencias/s1-cantante1.jpg", es: "b", nombre: "Rocco Gang", dato: "Rocco Canataro · dúo ROZE" },
    { foto: "apariencias/s1-cantante4.jpg", es: "b", nombre: "Facundo García", dato: "Cantante de Migrantes" }
  ] },
  { a: "Político", b: "Estafador", imagenes: [
    // a = político
    { foto: "apariencias/s2-marcelo_orrego.jpg", es: "a", nombre: "Marcelo Orrego", dato: "Gobernador de San Juan (desde 2023)" },
    { foto: "apariencias/s2-sergio_ziliotto.jpg", es: "a", nombre: "Sergio Ziliotto", dato: "Gobernador de La Pampa (desde 2019)" },
    { foto: "apariencias/s2-carlos_saloniti.jpg", es: "a", nombre: "Carlos Saloniti", dato: "Intendente de San Martín de los Andes, Neuquén (desde 2019)" },
    // b = estafador
    { foto: "apariencias/s2-edgar_bacchiani.jpg", es: "b", nombre: "Edgar Bacchiani", dato: "Financista de Adhemar Capital (estafas con cripto)" },
    { foto: "apariencias/s2-enrique_blaskey.jpg", es: "b", nombre: "Enrique Blaksley", dato: "Hope Funds (esquema Ponzi)" },
    { foto: "apariencias/s2-eugenio_curatola.jpg", es: "b", nombre: "Eugenio Curatola", dato: "Estafas con falsas inversiones en Forex" }
  ] },
  { a: "Actriz porno", b: "CEO", imagenes: [
    // a = actriz porno
    { foto: "apariencias/s3-maitland_ward.jpg", es: "a", nombre: "Maitland Ward", dato: "Ex actriz de \"Boy Meets World\", hoy en cine para adultos" },
    { foto: "apariencias/s3-ariella_ferrera.jpg", es: "a", nombre: "Ariella Ferrera", dato: "Actriz colombiana de cine para adultos" },
    // b = directora de una empresa (CEO)
    { foto: "apariencias/s3-hilary_rowland.jpg", es: "b", nombre: "Hilary Rowland", dato: "Cofundadora de United Fitness Brands (Londres)" },
    { foto: "apariencias/s3-marissa_mayer.jpg", es: "b", nombre: "Marissa Mayer", dato: "Ex CEO de Yahoo" },
    { foto: "apariencias/s3-melanie_perkins.jpg", es: "b", nombre: "Melanie Perkins", dato: "CEO y cofundadora de Canva" },
    { foto: "apariencias/s3-sophia_amoruso.jpg", es: "b", nombre: "Sophia Amoruso", dato: "Fundadora y ex CEO de Nasty Gal" }
  ] },
  { a: "Premio Nobel", b: "Influencer", imagenes: [
    { foto: "apariencias/s4-john_jumper.jpg", es: "a", nombre: "John Jumper", dato: "Nobel de Química 2024" },
    { foto: "apariencias/s4-emmanuelle_charpentier.jpg", es: "a", nombre: "Emmanuelle Charpentier", dato: "Nobel de Química 2020" },
    { foto: "apariencias/s4-babs_costello.jpg", es: "b", nombre: "Babs Costello", dato: "Abuela de recetas y consejos en TikTok e Instagram" },
    { foto: "apariencias/s4-ali_abdaal.jpg", es: "b", nombre: "Ali Abdaal", dato: "Youtuber de productividad" },
    { foto: "apariencias/s4-matt_davella.jpg", es: "b", nombre: "Matt D'Avella", dato: "Youtuber de minimalismo y hábitos" },
    { foto: "apariencias/s4-hank_green.jpg", es: "b", nombre: "Hank Green", dato: "Divulgador de ciencia en YouTube y TikTok" }
  ] }
];

export const PUNTOS_POR_ACIERTO = 10;
export const EQUIPOS_INICIALES = ["Team Lucía", "Team Jason"];
