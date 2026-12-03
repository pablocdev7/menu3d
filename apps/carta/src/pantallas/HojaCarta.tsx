import type { Plato } from "@menu3d/shared";
import { Fila, Grupo as GrupoLista } from "../componentes/Lista.js";
import { Miniatura } from "../componentes/Miniatura.js";
import { estaAgotado, textoPrecio, type Grupo } from "../logica/carta.js";

// Contenido de la hoja "Ver toda la carta": lista por categoría con miniaturas y la
// reseña al final. El título ("Carta") lo pone la Hoja en su encabezado fijo.
export function HojaCarta(props: {
  grupos: Grupo[];
  linkResenasGoogle: string | undefined;
  alElegirPlato: (plato: Plato) => void;
}) {
  return (
    <>
      {props.grupos.map(({ categoria, platos }) => (
        <GrupoLista key={categoria.id} titulo={categoria.nombre}>
          {platos.map((plato) => (
            <Fila key={plato.id} secundaria={estaAgotado(plato)}>
              <button
                type="button"
                className="fila-boton fila-plato"
                onClick={() => props.alElegirPlato(plato)}
              >
                <Miniatura plato={plato} />
                <span className="fila-textos">
                  <span className="fila-nombre">{plato.nombre}</span>
                  {plato.descripcion && (
                    <span className="fila-descripcion">
                      {plato.descripcion}
                    </span>
                  )}
                </span>
                <span className="precio">{textoPrecio(plato)}</span>
              </button>
            </Fila>
          ))}
        </GrupoLista>
      ))}

      {props.linkResenasGoogle && (
        <a
          className="boton-relleno"
          href={props.linkResenasGoogle}
          target="_blank"
          rel="noopener"
        >
          Dejá tu reseña en Google
        </a>
      )}
    </>
  );
}
