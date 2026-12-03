// Cómo se está usando la carta, para decidir si mostrar el anillo de foco cuando lo
// movemos por código (sin DOM, para poder probarlo).

export type Modalidad = "teclado" | "puntero";

// Qué modalidad indica un evento de entrada; null si el evento no dice nada.
export function modalidadDeEvento(tipo: string): Modalidad | null {
  if (tipo === "keydown") return "teclado";
  if (tipo === "pointerdown" || tipo === "mousedown" || tipo === "touchstart") {
    return "puntero";
  }
  return null;
}

// Al devolver el foco por código, el anillo solo se ve si se venía usando el teclado.
export function anilloAlDevolverFoco(modalidad: Modalidad | null): boolean {
  return modalidad === "teclado";
}
