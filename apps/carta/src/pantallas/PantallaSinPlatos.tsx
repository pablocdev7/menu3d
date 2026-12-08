import {
  MENSAJE_SIN_PLATOS,
  MENSAJE_SIN_PLATOS_DETALLE,
} from "../logica/carta.js";

// Se muestra cuando la carta es válida pero no queda ningún plato visible
// (por ejemplo, todo sin stock con modoSinStock "ocultar"). Mismo estilo que PantallaError.
export function PantallaSinPlatos() {
  return (
    <main className="error">
      <div>
        <p>{MENSAJE_SIN_PLATOS}</p>
        <p>{MENSAJE_SIN_PLATOS_DETALLE}</p>
      </div>
    </main>
  );
}
