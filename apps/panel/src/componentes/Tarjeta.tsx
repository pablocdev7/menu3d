import type { ReactNode } from "react";
import estilos from "./Tarjeta.module.css";

interface PropsTarjeta {
  // "ninguno" para listas que llevan su propio padding por fila.
  padding?: "normal" | "ninguno";
  children: ReactNode;
}

export function Tarjeta({ padding = "normal", children }: PropsTarjeta) {
  return (
    <div className={`${estilos.tarjeta} ${estilos[padding]}`}>{children}</div>
  );
}
