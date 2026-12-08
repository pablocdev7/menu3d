import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import estilos from "./Aviso.module.css";

export type TipoAviso = "exito" | "error";

interface AvisoActual {
  id: number;
  mensaje: string;
  tipo: TipoAviso;
}

export const DURACION_AVISO_MS = 4000;

const ContextoAvisos = createContext<
  (mensaje: string, tipo?: TipoAviso) => void
>(() => {});

// Muestra un aviso por vez desde cualquier pantalla: mostrarAviso("Cambios publicados").
export function useMostrarAviso() {
  return useContext(ContextoAvisos);
}

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<AvisoActual | null>(null);

  const mostrar = useCallback((mensaje: string, tipo: TipoAviso = "exito") => {
    setAviso({ id: Date.now(), mensaje, tipo });
  }, []);

  const valor = useMemo(() => mostrar, [mostrar]);
  // Estable, para que el temporizador no se reinicie si el proveedor se redibuja.
  const cerrar = useCallback(() => setAviso(null), []);

  return (
    <ContextoAvisos.Provider value={valor}>
      {children}
      {/* La zona existe siempre, así los lectores de pantalla anuncian el texto nuevo. */}
      <div
        className={estilos.zona}
        role={aviso?.tipo === "error" ? "alert" : "status"}
      >
        {aviso && <Aviso key={aviso.id} {...aviso} alTerminar={cerrar} />}
      </div>
    </ContextoAvisos.Provider>
  );
}

function Aviso({
  mensaje,
  tipo,
  alTerminar,
}: AvisoActual & { alTerminar: () => void }) {
  useEffect(() => {
    const temporizador = setTimeout(alTerminar, DURACION_AVISO_MS);
    return () => clearTimeout(temporizador);
  }, [alTerminar]);

  return (
    <div
      className={`${estilos.aviso} ${tipo === "error" ? estilos.error : ""}`}
    >
      <span className={estilos.punto} aria-hidden="true" />
      {mensaje}
    </div>
  );
}
