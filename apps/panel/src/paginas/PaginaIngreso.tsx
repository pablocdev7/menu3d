import { TituloPagina } from "../componentes/TituloPagina.js";
import estilos from "./PaginaIngreso.module.css";

// Fuera del Marco: todavía no hay sesión. El formulario llega con la autenticación.
export function PaginaIngreso() {
  return (
    <main className={estilos.ingreso}>
      <TituloPagina
        titulo="Entrá a tu panel"
        subtitulo="Usá el email que habilitamos para tu local."
      />
    </main>
  );
}
