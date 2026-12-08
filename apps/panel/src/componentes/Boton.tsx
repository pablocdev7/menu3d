import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";
import estilos from "./Boton.module.css";

export type VarianteBoton = "principal" | "secundario" | "peligro" | "texto";

interface Comunes {
  variante?: VarianteBoton;
  children: ReactNode;
}

// Con "a", es un enlace real (navega); sin "a", es un <button>.
type PropsBoton =
  | (Comunes & { a: string })
  | (Comunes & { a?: undefined } & Omit<
        ButtonHTMLAttributes<HTMLButtonElement>,
        "className"
      >);

export function Boton({
  variante = "principal",
  children,
  a,
  ...resto
}: PropsBoton) {
  const clase = `${estilos.boton} ${estilos[variante]}`;

  if (a !== undefined) {
    return (
      <Link to={a} className={clase}>
        {children}
      </Link>
    );
  }

  // type="button" por defecto, para que no envíe formularios sin querer.
  return (
    <button type="button" {...resto} className={clase}>
      {children}
    </button>
  );
}
