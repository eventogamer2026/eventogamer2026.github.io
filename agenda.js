// Agenda de la noche: lo que se muestra en la portada, a izquierda y derecha del título.
// El organizador marca cada actividad como hecha desde su panel (documento control/agenda).
export const AGENDA = [
  { id: "rec1", lado: "izq", texto: "Reconocimiento #1", real: "Host 2026", icono: "iconos/casa.png" },
  { id: "rec2", lado: "izq", texto: "Reconocimiento #2", real: "Concurso de inflación", icono: "iconos/inflacion.png" },
  { id: "vot1", lado: "izq", texto: "Votación #1", real: "Sticker del año", icono: "iconos/meme.png" },
  { id: "vot2", lado: "izq", texto: "Votación #2", real: "Mejor disfraz", icono: "iconos/halloween.png" },
  { id: "des1", lado: "der", texto: "Desafío grupal #1", real: "Adiviná la cifra", icono: "iconos/equipo.png" },
  { id: "des2", lado: "der", texto: "Desafío grupal #2", real: "Las apariencias engañan", icono: "iconos/equipo.png" },
  { id: "fin",  lado: "der", texto: "Desafío final", real: "Trivia final", icono: "iconos/podio.png" },
];
export const hechosDe = d => (d && d.hechos && typeof d.hechos === "object") ? d.hechos : {};
