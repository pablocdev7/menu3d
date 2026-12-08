import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { PaginaCarta } from "./carta/PaginaCarta.js";
import { ProveedorAvisos } from "./componentes/Aviso.js";
import { Marco } from "./marco/Marco.js";
import { PaginaIngreso } from "./paginas/PaginaIngreso.js";
import {
  PaginaDatos,
  PaginaEquipo,
  PaginaInicio,
  PaginaLocales,
  PaginaNuevoPlato,
} from "./paginas/paginas.js";
import { RutaProtegida } from "./rutas/RutaProtegida.js";

const clienteQuery = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={clienteQuery}>
      <ProveedorAvisos>
        <BrowserRouter>
          <Routes>
            <Route path="/ingreso" element={<PaginaIngreso />} />
            <Route element={<Marco />}>
              <Route
                index
                element={
                  <RutaProtegida accion="ver_inicio_y_carta">
                    <PaginaInicio />
                  </RutaProtegida>
                }
              />
              <Route
                path="carta"
                element={
                  <RutaProtegida accion="ver_inicio_y_carta">
                    <PaginaCarta />
                  </RutaProtegida>
                }
              />
              <Route
                path="nuevo-plato"
                element={
                  <RutaProtegida accion="pedir_platos">
                    <PaginaNuevoPlato />
                  </RutaProtegida>
                }
              />
              <Route
                path="datos"
                element={
                  <RutaProtegida accion="ver_datos">
                    <PaginaDatos />
                  </RutaProtegida>
                }
              />
              <Route
                path="equipo"
                element={
                  <RutaProtegida accion="ver_equipo">
                    <PaginaEquipo />
                  </RutaProtegida>
                }
              />
              <Route
                path="locales"
                element={
                  <RutaProtegida accion="ver_multilocal">
                    <PaginaLocales />
                  </RutaProtegida>
                }
              />
            </Route>
            {/* Ruta desconocida: a Inicio. */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ProveedorAvisos>
    </QueryClientProvider>
  );
}
