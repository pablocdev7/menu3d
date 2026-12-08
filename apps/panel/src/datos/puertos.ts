import type { Sesion } from "@menu3d/shared";

// Puerto: lo que el panel necesita de los datos, sin saber de dónde vienen.
// Cada área nueva (carta, pedidos, datos, equipo) se suma acá en su tarea,
// y todos los adaptadores la tienen que implementar.
export interface ApiPanel {
  sesion: {
    obtener(): Promise<Sesion>;
  };
}
