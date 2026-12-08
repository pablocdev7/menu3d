// Guarda si la barra lateral quedó plegada. localStorage puede fallar
// (modo privado, cuota llena, bloqueado por el navegador): en ese caso
// se ignora y la barra arranca abierta.

export const CLAVE_PLEGADO = "menu3d.panel.barraPlegada";

type Almacen = Pick<Storage, "getItem" | "setItem">;

export function leerPlegado(almacen: Almacen | undefined): boolean {
  try {
    return almacen?.getItem(CLAVE_PLEGADO) === "1";
  } catch {
    return false;
  }
}

export function guardarPlegado(
  almacen: Almacen | undefined,
  plegada: boolean,
): void {
  try {
    almacen?.setItem(CLAVE_PLEGADO, plegada ? "1" : "0");
  } catch {
    // Sin almacenamiento, el estado vale solo para esta visita.
  }
}

// En algunos navegadores, solo leer window.localStorage ya tira error.
export function almacenDelNavegador(): Almacen | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}
