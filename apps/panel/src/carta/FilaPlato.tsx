import type { Borrador, CambioPlato, Carta, Plato } from "@menu3d/shared";
import { useState } from "react";
import { BotonPrecios, CampoPrecio } from "../componentes/CampoPrecio.js";
import { Interruptor } from "../componentes/Interruptor.js";
import { FilaLista } from "../componentes/ListaAgrupada.js";
import {
  disponibleEnBorrador,
  estadoEnCarta,
  precioEfectivo,
  textoEstado,
} from "../logica/carta.js";
import { DialogoPrecios } from "./DialogoPrecios.js";
import estilos from "./FilaPlato.module.css";
import { Miniatura } from "./Miniatura.js";

interface PropsFilaPlato {
  carta: Carta;
  plato: Plato;
  borrador: Borrador;
  puedeCambiarPrecios: boolean;
  alCambiar: (cambio: CambioPlato) => void;
}

const CLASE_TONO = {
  normal: estilos.normal,
  cambio: estilos.cambio,
  peligro: estilos.peligro,
};

export function FilaPlato({
  carta,
  plato,
  borrador,
  puedeCambiarPrecios,
  alCambiar,
}: PropsFilaPlato) {
  const [preciosAbiertos, setPreciosAbiertos] = useState(false);
  const estado = estadoEnCarta(carta, plato, borrador);
  const { texto, tono } = textoEstado(estado, plato.formatos.length);
  const sinStock = !disponibleEnBorrador(plato, borrador);
  const preciosCambiados = borrador.cambios[plato.id]?.precios !== undefined;
  const [unico] = plato.formatos;

  return (
    <FilaLista>
      <div className={`${estilos.fila} ${sinStock ? estilos.sinStock : ""}`}>
        <span className={estilos.atenuable}>
          <Miniatura plato={plato} />
        </span>
        <span className={estilos.textos}>
          <span className={`${estilos.nombre} ${estilos.atenuable}`}>
            {plato.nombre}
          </span>
          <span className={`${estilos.estado} ${CLASE_TONO[tono]}`}>
            {texto}
          </span>
        </span>

        {plato.formatos.length === 1 && unico ? (
          <CampoPrecio
            valor={precioEfectivo(plato, borrador, unico.nombre)}
            cambiado={preciosCambiados}
            nombrePlato={plato.nombre}
            editable={puedeCambiarPrecios}
            alCambiar={(centavos) =>
              alCambiar({ precios: { [unico.nombre]: centavos } })
            }
          />
        ) : (
          <BotonPrecios
            cantidad={plato.formatos.length}
            cambiado={preciosCambiados}
            nombrePlato={plato.nombre}
            alAbrir={() => setPreciosAbiertos(true)}
          />
        )}

        <Interruptor
          encendido={!sinStock}
          etiqueta={`Hay stock de ${plato.nombre}`}
          alCambiar={(disponible) => alCambiar({ disponible })}
        />
      </div>

      <DialogoPrecios
        abierto={preciosAbiertos}
        plato={plato}
        borrador={borrador}
        editable={puedeCambiarPrecios}
        alCerrar={() => setPreciosAbiertos(false)}
        alGuardar={(precios) => {
          alCambiar({ precios });
          setPreciosAbiertos(false);
        }}
      />
    </FilaLista>
  );
}
