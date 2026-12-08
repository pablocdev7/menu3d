import { useId, type ReactNode } from "react";
import estilos from "./ListaAgrupada.module.css";

interface PropsListaAgrupada {
  titulo?: string;
  children: ReactNode;
}

export function ListaAgrupada({ titulo, children }: PropsListaAgrupada) {
  const id = useId();
  return (
    <section
      className={estilos.seccion}
      aria-labelledby={titulo ? id : undefined}
    >
      {titulo && (
        <h2 id={id} className={estilos.titulo}>
          {titulo}
        </h2>
      )}
      <ul className={estilos.lista}>{children}</ul>
    </section>
  );
}

export function FilaLista({ children }: { children: ReactNode }) {
  return <li className={estilos.fila}>{children}</li>;
}
