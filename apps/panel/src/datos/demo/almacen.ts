// Almacenamiento del demo. Usa localStorage si se puede; si no hay o falla
// (modo privado, cuota llena), sigue en memoria y los cambios duran hasta recargar.

export type Almacen = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function almacenEnMemoria(): Almacen {
  const datos = new Map<string, string>();
  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => void datos.set(clave, valor),
    removeItem: (clave) => void datos.delete(clave),
  };
}

export function almacenSeguro(principal: Almacen | undefined): Almacen {
  const memoria = almacenEnMemoria();
  let actual: Almacen = principal ?? memoria;

  // Ante el primer error, pasa a memoria (copiando lo que ya hay) y no vuelve.
  const usar = <T>(operacion: (a: Almacen) => T): T => {
    try {
      return operacion(actual);
    } catch {
      actual = memoria;
      return operacion(actual);
    }
  };

  return {
    getItem: (clave) => usar((a) => a.getItem(clave)),
    setItem: (clave, valor) => usar((a) => a.setItem(clave, valor)),
    removeItem: (clave) => usar((a) => a.removeItem(clave)),
  };
}
