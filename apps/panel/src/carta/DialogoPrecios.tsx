import {
  cambioGrande,
  formatearPrecio,
  parsearPrecioPesos,
  type Borrador,
  type Plato,
} from "@menu3d/shared";
import { useState } from "react";
import { Boton } from "../componentes/Boton.js";
import campo from "../componentes/CampoPrecio.module.css";
import { Dialogo } from "../componentes/Dialogo.js";
import { pesosSinSigno, precioEfectivo } from "../logica/carta.js";
import estilos from "./DialogoPrecios.module.css";

interface PropsDialogoPrecios {
  abierto: boolean;
  plato: Plato;
  borrador: Borrador;
  editable: boolean;
  alCerrar: () => void;
  alGuardar: (precios: Record<string, number>) => void;
}

const pesos = (centavos: number) =>
  formatearPrecio({ centavos, moneda: "ARS" });

// Hoja con un campo por medida (Copa / Botella, Vaso / Jarra…).
// Todavía no está diseñada: usa los mismos campos y botones del panel.
export function DialogoPrecios(props: PropsDialogoPrecios) {
  // Se monta de nuevo cada vez que se abre, así arranca con los precios al día.
  return props.abierto ? <Contenido {...props} /> : null;
}

function Contenido({
  plato,
  borrador,
  editable,
  alCerrar,
  alGuardar,
}: PropsDialogoPrecios) {
  const actuales = Object.fromEntries(
    plato.formatos.map((f) => [
      f.nombre,
      precioEfectivo(plato, borrador, f.nombre),
    ]),
  );
  const [textos, setTextos] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(actuales).map(([formato, c]) => [
        formato,
        pesosSinSigno(c),
      ]),
    ),
  );
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [grandes, setGrandes] = useState<
    { formato: string; antes: number; despues: number }[] | null
  >(null);
  const [nuevos, setNuevos] = useState<Record<string, number>>({});

  const revisar = () => {
    const leidos: Record<string, number> = {};
    const encontrados: Record<string, string> = {};
    for (const f of plato.formatos) {
      const resultado = parsearPrecioPesos(textos[f.nombre] ?? "");
      if (resultado.ok) leidos[f.nombre] = resultado.centavos;
      else encontrados[f.nombre] = resultado.error;
    }
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const conCambioGrande = plato.formatos.flatMap((f) => {
      const antes = actuales[f.nombre] ?? 0;
      const despues = leidos[f.nombre] ?? antes;
      return despues !== antes && cambioGrande(antes, despues)
        ? [{ formato: f.nombre, antes, despues }]
        : [];
    });
    if (conCambioGrande.length > 0) {
      setNuevos(leidos);
      setGrandes(conCambioGrande);
      return;
    }
    alGuardar(leidos);
  };

  if (grandes) {
    return (
      <Dialogo
        abierto
        titulo="¿Seguro? El precio cambia mucho"
        alCerrar={() => setGrandes(null)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setGrandes(null)}>
              Revisar
            </Boton>
            <Boton onClick={() => alGuardar(nuevos)}>Sí, cambiar</Boton>
          </>
        }
      >
        <ul className={estilos.cambios}>
          {grandes.map((g) => (
            <li key={g.formato}>
              {g.formato}: de {pesos(g.antes)} a {pesos(g.despues)}.
            </li>
          ))}
        </ul>
      </Dialogo>
    );
  }

  return (
    <Dialogo
      abierto
      titulo={`Precios de ${plato.nombre}`}
      alCerrar={alCerrar}
      acciones={
        editable ? (
          <>
            <Boton variante="secundario" onClick={alCerrar}>
              Cancelar
            </Boton>
            <Boton onClick={revisar}>Cambiar precios</Boton>
          </>
        ) : (
          <Boton variante="secundario" onClick={alCerrar}>
            Cerrar
          </Boton>
        )
      }
    >
      <div className={estilos.campos}>
        {plato.formatos.map((f) => {
          const error = errores[f.nombre];
          const idError = `error-${plato.id}-${f.nombre}`;
          const cambiado = actuales[f.nombre] !== f.precio.centavos;
          return (
            <div key={f.nombre} className={estilos.fila}>
              <span
                className={estilos.formato}
                id={`formato-${plato.id}-${f.nombre}`}
              >
                {f.nombre}
              </span>
              <div className={campo.contenedor}>
                {editable ? (
                  <label
                    className={`${campo.campo} ${estilos.campo} ${
                      cambiado ? campo.cambiado : ""
                    } ${error ? campo.invalido : ""}`}
                  >
                    <span aria-hidden="true">$</span>
                    <input
                      className={campo.entrada}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-label={`Precio de ${f.nombre}`}
                      aria-invalid={error !== undefined}
                      aria-describedby={error ? idError : undefined}
                      value={textos[f.nombre] ?? ""}
                      onChange={(e) =>
                        setTextos({ ...textos, [f.nombre]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") revisar();
                      }}
                    />
                  </label>
                ) : (
                  <span className={`${campo.campo} ${estilos.campo}`}>
                    {pesos(actuales[f.nombre] ?? 0)}
                  </span>
                )}
                {error && (
                  <p id={idError} className={campo.error}>
                    {error}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Dialogo>
  );
}
