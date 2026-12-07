// ─────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DEL SITIO — este es el único archivo que tenés que editar.
// ─────────────────────────────────────────────────────────────

// 1) Datos de Firebase: pegá acá el bloque "const firebaseConfig = { ... };" completo,
//    tal como lo copiás de Firebase (Configuración del proyecto → Tus apps → Config).
const firebaseConfig = {
  apiKey: "AIzaSyDUkSElnZZ5tqA0Szt4ItVs86UdKxGKuPk",
  authDomain: "eventogamer2026.firebaseapp.com",
  projectId: "eventogamer2026",
  storageBucket: "eventogamer2026.firebasestorage.app",
  messagingSenderId: "269836360725",
  appId: "1:269836360725:web:2a8e1bd54783340984021c"
};

// 2) Email de Google de quien organiza (puede abrir, cerrar y reiniciar la votación).
//    Tiene que ser el mismo que pongas en firestore.rules.
export const ORGANIZA = "nalvarez102@gmail.com";

// 3) Participantes del "Mejor disfraz". Las fotos van en la carpeta img/ con estos nombres.
//    Si una foto falta, se muestra un fantasmita con el número.
export const DISFRACES = [
  { nombre: "Shao Kahn", foto: "img/1.jpg" },
  { nombre: "Thor", foto: "img/2.jpg" },
  { nombre: "Bridgerton", foto: "img/3.jpg" },
  { nombre: "Pareja romana", foto: "img/4.jpg" },
  { nombre: "Gnomo", foto: "img/5.jpg" },
  { nombre: "Woody", foto: "img/6.jpg" },
  { nombre: "Billy (Saw)", foto: "img/7.jpg" },
  { nombre: "Jardinero", foto: "img/8.jpg" },
];

export { firebaseConfig };
