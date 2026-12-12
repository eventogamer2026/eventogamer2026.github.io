// Pregunta de desempate (documento juegos/desempate)
export const DESEMPATE = {
  pregunta: "¿Qué día salió Super Mario Bros.?",
  aclaracion: "Se lanzó para la Family Computer (Famicom) en Japón, el día…",
  respuesta: "13 de septiembre de 1985",
};
// fase: "sobre" (sobre cerrado) → "pregunta" (sobre abierto) → "respuesta" (se muestra la fecha)
export const normalizarDesempate = s => ({ fase: ["sobre", "pregunta", "respuesta"].includes(s && s.fase) ? s.fase : "sobre" });
