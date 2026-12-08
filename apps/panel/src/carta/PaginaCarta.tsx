import { contarCambios, puede } from "@menu3d/shared";
import { useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { Boton } from "../componentes/Boton.js";
import { Buscador } from "../componentes/Buscador.js";
import { ControlSegmentado } from "../componentes/ControlSegmentado.js";
import { ListaAgrupada } from "../componentes/ListaAgrupada.js";
import { TituloPagina } from "../componentes/TituloPagina.js";
import { useEsCelular } from "../hooks/useEsCelular.js";
import {
  agruparPlatos,
  leerFiltro,
  OPCIONES_FILTRO,
  textoPendientes,
  textoSinResultados,
  type Filtro,
} from "../logica/carta.js";
import { useSesionActual } from "../sesion/contexto.js";
import { FilaPlato } from "./FilaPlato.js";
import estilos from "./PaginaCarta.module.css";
import {
  TEXTOS_CARTA,
  useCambiarCarta,
  useCarta,
  usePublicar,
} from "./useCarta.js";

export function PaginaCarta() {
  const { localActual, rol, locales } = useSesionActual();
  const slug = localActual.slug;
  const ctx = { cantidadLocales: locales.length };

  const consulta = useCarta(slug);
  const cambiar = useCambiarCarta(slug);
  const publicar = usePublicar(slug);
  const esCelular = useEsCelular();

  const [parametros, setParametros] = useSearchParams();
  const filtro = leerFiltro(parametros.get("filtro"));
  const [busqueda, setBusqueda] = useState("");

  const elegirFiltro = (valor: Filtro) => {
    const nuevos = new URLSearchParams(parametros);
    if (valor === "todo") nuevos.delete("filtro");
    else nuevos.set("filtro", valor);
    setParametros(nuevos, { replace: true });
  };

  const titulo = (accion?: ReactNode) => (
    <TituloPagina
      titulo="Carta"
      subtitulo="Cambiá precios y stock. Nada se ve en la carta hasta que publicás."
      subtituloEnCelular={false}
      accion={accion}
    />
  );

  if (consulta.isPending) {
    return (
      <>
        {titulo()}
        <p className={estilos.estado} role="status">
          {TEXTOS_CARTA.cargando}
        </p>
      </>
    );
  }

  if (consulta.isError) {
    return (
      <>
        {titulo()}
        <div className={estilos.estado} role="alert">
          <p className={estilos.estadoTitulo}>{TEXTOS_CARTA.errorTitulo}</p>
          <p>{TEXTOS_CARTA.errorDetalle}</p>
          <Boton variante="secundario" onClick={() => void consulta.refetch()}>
            {TEXTOS_CARTA.reintentar}
          </Boton>
        </div>
      </>
    );
  }

  const { publicada, borrador } = consulta.data;
  const pendientes = contarCambios(borrador);
  const puedePublicar = puede(rol, "marcar_sin_stock_y_publicar", ctx);
  const puedeCambiarPrecios = puede(rol, "cambiar_precios", ctx);
  const grupos = agruparPlatos(publicada, borrador, { busqueda, filtro });
  const alPublicar = () => publicar.mutate();

  return (
    <div
      className={`${estilos.pagina} ${pendientes > 0 ? estilos.conBarra : ""}`}
    >
      {titulo(
        puedePublicar && (
          <div className={estilos.publicar}>
            {pendientes > 0 && (
              <span className={estilos.pendientes}>
                {textoPendientes(pendientes)}
              </span>
            )}
            <Boton
              onClick={alPublicar}
              disabled={pendientes === 0 || publicar.isPending}
            >
              Publicar cambios
            </Boton>
          </div>
        ),
      )}

      <div className={estilos.herramientas}>
        <Buscador
          valor={busqueda}
          alCambiar={setBusqueda}
          etiqueta="Buscar plato"
          placeholder={esCelular ? "Buscar" : "Buscar plato o trago"}
        />
        <ControlSegmentado
          etiqueta="Mostrar"
          opciones={OPCIONES_FILTRO}
          valor={filtro}
          alCambiar={elegirFiltro}
          // En celular el diseño no lo muestra; aparece solo si hay un filtro
          // puesto (por ejemplo, desde un enlace de Inicio), para poder sacarlo.
          className={filtro === "todo" ? estilos.soloEscritorio : undefined}
        />
      </div>

      {grupos.length === 0 ? (
        <p className={estilos.estado} role="status">
          {textoSinResultados(busqueda, filtro)}
        </p>
      ) : (
        grupos.map(({ categoria, platos }) => (
          <ListaAgrupada key={categoria.id} titulo={categoria.nombre}>
            {platos.map((plato) => (
              <FilaPlato
                key={plato.id}
                carta={publicada}
                plato={plato}
                borrador={borrador}
                puedeCambiarPrecios={puedeCambiarPrecios}
                alCambiar={(cambio) => cambiar(plato.id, cambio)}
              />
            ))}
          </ListaAgrupada>
        ))
      )}

      {puedePublicar && pendientes > 0 && (
        <div className={estilos.barraFlotante}>
          <span className={estilos.barraTexto}>
            {textoPendientes(pendientes)}
          </span>
          <button
            type="button"
            className={estilos.barraBoton}
            onClick={alPublicar}
            disabled={publicar.isPending}
          >
            Publicar
          </button>
        </div>
      )}
    </div>
  );
}
