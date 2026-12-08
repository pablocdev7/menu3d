import { puede, type Accion } from "@menu3d/shared";
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useSesionActual } from "../sesion/contexto.js";

// Si el rol no tiene permiso para la acción de la ruta, vuelve a Inicio.
export function RutaProtegida({
  accion,
  children,
}: {
  accion: Accion;
  children: ReactNode;
}) {
  const { rol, locales } = useSesionActual();
  if (!puede(rol, accion, { cantidadLocales: locales.length })) {
    return <Navigate to="/" replace />;
  }
  return children;
}
