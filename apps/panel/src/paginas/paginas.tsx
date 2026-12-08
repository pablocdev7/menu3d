import { puede } from "@menu3d/shared";
import { Boton } from "../componentes/Boton.js";
import { Icono } from "../componentes/iconos/Icono.js";
import { TituloPagina } from "../componentes/TituloPagina.js";
import { useSesionActual } from "../sesion/contexto.js";

// Por ahora cada página tiene solo su título. El contenido llega en cada tarea.

export function PaginaInicio() {
  const { usuario, localActual, rol, locales } = useSesionActual();
  const primerNombre = usuario.nombre.split(" ")[0] ?? usuario.nombre;
  const puedePedir = puede(rol, "pedir_platos", {
    cantidadLocales: locales.length,
  });

  return (
    <TituloPagina
      titulo={`Hola, ${primerNombre}`}
      subtituloEnCelular={false}
      subtitulo={`${localActual.nombre}, ${localActual.barrio}`}
      accion={
        puedePedir && (
          <Boton a="/nuevo-plato">
            <Icono nombre="mas" tamano={16} grosor={2.4} />
            Pedir un plato nuevo
          </Boton>
        )
      }
    />
  );
}

export function PaginaCarta() {
  return (
    <TituloPagina
      titulo="Carta"
      subtituloEnCelular={false}
      subtitulo="Cambiá precios y stock. Nada se ve en la carta hasta que publicás."
    />
  );
}

export function PaginaNuevoPlato() {
  return (
    <TituloPagina
      titulo="Pedir un plato nuevo"
      subtituloEnCelular={false}
      subtitulo="Con tus fotos creamos el video del plato. Seguís el avance desde Inicio."
    />
  );
}

export function PaginaDatos() {
  return (
    <TituloPagina
      titulo="Datos"
      subtituloEnCelular={false}
      subtitulo="Cómo usan tu carta los clientes. Todo en un solo lugar."
    />
  );
}

export function PaginaEquipo() {
  const { localActual } = useSesionActual();
  return (
    <TituloPagina
      titulo="Equipo"
      subtitulo={`Quién puede entrar al panel de ${localActual.nombre}, ${localActual.barrio}.`}
    />
  );
}

export function PaginaLocales() {
  return <TituloPagina titulo="Tus locales" />;
}
