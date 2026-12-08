import type { Borrador, Carta, Sesion } from "@menu3d/shared";

export interface CartaConBorrador {
  // Lo que ven hoy los comensales.
  publicada: Carta;
  // Las diferencias guardadas que todavía no se publicaron.
  borrador: Borrador;
}

// Puerto: lo que el panel necesita de los datos, sin saber de dónde vienen.
// Cada área nueva (pedidos, datos, equipo) se suma acá en su tarea,
// y todos los adaptadores la tienen que implementar.
export interface ApiPanel {
  sesion: {
    obtener(): Promise<Sesion>;
  };
  carta: {
    obtener(localSlug: string): Promise<CartaConBorrador>;
    // Reemplaza el borrador guardado del local.
    guardarBorrador(localSlug: string, borrador: Borrador): Promise<void>;
    // Aplica el borrador, valida, guarda como publicada y vacía el borrador.
    // Si la validación falla, no publica y el borrador queda como estaba.
    publicar(localSlug: string): Promise<Carta>;
  };
}
