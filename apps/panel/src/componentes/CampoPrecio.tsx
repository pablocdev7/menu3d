import {
  cambioGrande,
  formatearPrecio,
  parsearPrecioPesos,
} from "@menu3d/shared";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { pesosSinSigno } from "../logica/carta.js";
import estilos from "./CampoPrecio.module.css";
import { Confirmar } from "./Dialogo.js";

interface PropsCampoPrecio {
  // Precio actual (con el borrador aplicado), en centavos.
  valor: number;
  // Distinto del publicado: se marca en bordó.
  cambiado: boolean;
  nombrePlato: string;
  // Sin permiso para cambiar precios, se muestra pero no se edita.
  editable: boolean;
  alCambiar: (centavos: number) => void;
}

const pesos = (centavos: number) =>
  formatearPrecio({ centavos, moneda: "ARS" });

export function CampoPrecio({
  valor,
  cambiado,
  nombrePlato,
  editable,
  alCambiar,
}: PropsCampoPrecio) {
  const [texto, setTexto] = useState(() => pesosSinSigno(valor));
  const [error, setError] = useState<string | null>(null);
  const [aConfirmar, setAConfirmar] = useState<number | null>(null);
  const idError = useId();

  // Si el precio cambia desde afuera (por ejemplo, al publicar), se actualiza.
  useEffect(() => {
    setTexto(pesosSinSigno(valor));
    setError(null);
  }, [valor]);

  const clase = `${estilos.campo} ${cambiado ? estilos.cambiado : ""} ${
    error ? estilos.invalido : ""
  }`;

  if (!editable) {
    return <span className={clase}>{pesos(valor)}</span>;
  }

  const restaurar = () => {
    setTexto(pesosSinSigno(valor));
    setError(null);
  };

  const confirmarSalida = () => {
    const resultado = parsearPrecioPesos(texto);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setError(null);
    setTexto(pesosSinSigno(resultado.centavos));
    if (resultado.centavos === valor) return;
    if (cambioGrande(valor, resultado.centavos)) {
      setAConfirmar(resultado.centavos);
      return;
    }
    alCambiar(resultado.centavos);
  };

  const alTeclear = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") e.currentTarget.blur();
    if (e.key === "Escape") {
      restaurar();
      e.currentTarget.blur();
    }
  };

  return (
    <div className={estilos.contenedor}>
      <label className={clase}>
        <span aria-hidden="true">$</span>
        <input
          className={estilos.entrada}
          type="text"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={`Precio de ${nombrePlato}`}
          aria-invalid={error !== null}
          aria-describedby={error ? idError : undefined}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={confirmarSalida}
          onKeyDown={alTeclear}
        />
      </label>
      {error && (
        <p id={idError} className={estilos.error}>
          {error}
        </p>
      )}
      <Confirmar
        abierto={aConfirmar !== null}
        titulo="¿Seguro? El precio cambia mucho"
        texto={
          aConfirmar === null
            ? ""
            : `${nombrePlato}: de ${pesos(valor)} a ${pesos(aConfirmar)}.`
        }
        confirmar="Sí, cambiar"
        cancelar="Revisar"
        alConfirmar={() => {
          if (aConfirmar !== null) alCambiar(aConfirmar);
          setAConfirmar(null);
        }}
        alCancelar={() => {
          setAConfirmar(null);
          restaurar();
        }}
      />
    </div>
  );
}

interface PropsBotonPrecios {
  cantidad: number;
  cambiado: boolean;
  nombrePlato: string;
  alAbrir: () => void;
}

// Plato con varias medidas: la píldora dice "N precios" y abre la hoja.
export function BotonPrecios({
  cantidad,
  cambiado,
  nombrePlato,
  alAbrir,
}: PropsBotonPrecios) {
  return (
    <button
      type="button"
      className={`${estilos.campo} ${estilos.boton} ${cambiado ? estilos.cambiado : ""}`}
      aria-haspopup="dialog"
      aria-label={`Precios de ${nombrePlato}: ${cantidad} medidas`}
      onClick={alAbrir}
    >
      {cantidad} precios
    </button>
  );
}
