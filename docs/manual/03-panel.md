# 03 · Panel del restaurante

La app que usan el dueño y su equipo para cambiar precios y stock, pedir platos
nuevos y ver datos. Vive en `apps/panel` (React + Vite + TypeScript strict, sin
librerías de UI ni de CSS). El diseño está en `docs/diseno/panel/`.
`DECISIONES-PANEL.md` manda sobre `DISENO-PANEL.md` donde no coinciden.

## Cómo está organizado

| Carpeta / archivo           | Qué hace                                                                |
| --------------------------- | ----------------------------------------------------------------------- |
| `src/App.tsx`               | Rutas (React Router en modo librería) y cliente de TanStack Query       |
| `src/marco/`                | `Marco` (estructura), `BarraLateral` (≥ 768px), `BarraPestanas` (< 768) |
| `src/paginas/`              | Una página por ruta. Por ahora, solo con su `TituloPagina`              |
| `src/rutas/RutaProtegida`   | Guard: sin permiso, vuelve a `/`                                        |
| `src/componentes/`          | `Boton`, `Tarjeta`, `TituloPagina` y `iconos/Icono`                     |
| `src/datos/`                | Puerto (`puertos.ts`), adaptadores (`demo/`) y elección (`index.ts`)    |
| `src/sesion/`               | `useSesion` (TanStack Query) y `useSesionActual` (para las páginas)     |
| `src/logica/`               | Lógica pura con tests: navegación, iniciales, plegado de la barra       |
| `src/estilos/tokens.css`    | Copia exacta de `docs/diseno/panel/tokens/tokens.css`                   |
| `src/estilos/base.css`      | Base global mínima: reset, fuente y fondo                               |
| `packages/shared/src/panel` | Roles, planes, permisos y sesión, compartidos con la futura API         |

Cada componente tiene su CSS Module (`Boton.module.css`, etc.): las clases quedan
con un nombre único y no se pisan entre componentes. Nunca se escribe un color o
un radio suelto: siempre `var(--...)` de `tokens.css`.

## Puerto y adaptadores, para alguien de Spring

`ApiPanel` (en `src/datos/puertos.ts`) es una **interfaz**: dice qué necesita el
panel (por ejemplo, `sesion.obtener()`) sin decir de dónde sale. Es como un
`interface SesionService` en Spring.

Los **adaptadores** la implementan:

- `demo/`: datos fijos en memoria, con 300 ms de latencia simulada. Es el grupo
  "Brasa & Copa" con Palermo y Belgrano, y Laura G. como dueña de los dos.
- `http` (llega con la API): va a pedir lo mismo al Worker.

`src/datos/index.ts` elige uno según `VITE_ADAPTADOR`, igual que un
`@Profile("demo")` y un `@Profile("prod")` sobre dos `@Service` que implementan la
misma interfaz. El resto del panel solo importa `api`, igual que un `@Autowired`
de la interfaz.

Cada adaptador valida con Zod lo que devuelve (`SesionSchema.parse`). Así, si el
demo o la API se desvían del contrato, falla enseguida y con un mensaje claro.

`src/datos/contrato.test.ts` corre las mismas pruebas sobre todos los adaptadores
(`describe.each`). Cuando llegue el http, se suma a esa lista y tiene que pasar lo
mismo que el demo.

## Cómo sumar un área nueva al puerto

Ejemplo: la Carta.

1. En `packages/shared`, el schema de lo que viaja (si no existe), con tests.
2. En `puertos.ts`, sumá el área:
   `carta: { obtener(slug: string): Promise<Carta> }`.
3. TypeScript marca en rojo cada adaptador que no la implementa. Implementala en
   `demo/adaptador.ts`, con latencia y `Schema.parse` como `sesion`.
4. En `contrato.test.ts`, sumá un `it` que verifique el schema.
5. Hacé un hook en el estilo de `useSesion` (`useQuery` con su `queryKey`).

## Roles y permisos

Hay tres roles, que se asignan **por local**: `dueno`, `encargado` y
`colaborador`. La tabla de `DECISIONES-PANEL.md` vive en una sola función,
`puede(rol, accion, { cantidadLocales })`, en `packages/shared/src/panel/permisos.ts`.

| Acción (`AccionSchema`)       | Dueño               | Encargado | Colaborador |
| ----------------------------- | ------------------- | --------- | ----------- |
| `ver_inicio_y_carta`          | Sí                  | Sí        | Sí          |
| `marcar_sin_stock_y_publicar` | Sí                  | Sí        | Sí          |
| `cambiar_precios`             | Sí                  | Sí        | No          |
| `pedir_platos`                | Sí                  | Sí        | No          |
| `ver_datos`                   | Sí                  | Sí        | No          |
| `ver_equipo`                  | Sí                  | Sí        | Sí          |
| `gestionar_encargados`        | Sí                  | No        | No          |
| `gestionar_colaboradores`     | Sí                  | Sí        | No          |
| `ver_multilocal`              | Con más de un local | No        | No          |

En el panel, `puede()` decide tres cosas:

- qué ítems se ven (`logica/navegacion.ts`): el colaborador solo ve Inicio, Carta y
  Equipo;
- a qué rutas se puede entrar (`RutaProtegida`);
- si el local de la barra lateral lleva a `/locales`.

Equipo se habilita con `ver_equipo`, que tienen todos los roles. Invitar y quitar
gente son acciones aparte (`gestionar_encargados` y `gestionar_colaboradores`): el
colaborador entra a Equipo pero solo ve "Tu cuenta", para cerrar sesión.

Los planes están en `plan.ts`:

- `tieneDatos` es verdadero para `carta_datos` y `datos_pro`;
- `tieneMatriz`, solo para `datos_pro`;
- `limiteMiembros(plan, rol)` es provisorio: 3 encargados y 3 colaboradores en
  todos los planes.

El panel solo esconde lo que no se puede usar. La seguridad de verdad va a estar en
la API, que tiene que volver a chequear `puede()` en cada pedido.

## Cómo correrlo

```bash
pnpm --filter @menu3d/panel dev      # http://localhost:5173 con el adaptador demo
pnpm --filter @menu3d/panel test
pnpm --filter @menu3d/panel typecheck
pnpm --filter @menu3d/panel deploy   # build + wrangler deploy (menu3d-panel)
```

Con el adaptador demo aparece un chip "Demo" junto al usuario, en la barra lateral.

## Dónde se cambia cada cosa

| Quiero cambiar…                           | Archivo                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Un color, radio, espacio o medida         | `src/estilos/tokens.css` (y en el diseño)                                       |
| Qué puede hacer cada rol                  | `packages/shared/src/panel/permisos.ts` (+ su test)                             |
| Límites de miembros o qué incluye un plan | `packages/shared/src/panel/plan.ts`                                             |
| Los ítems de navegación o su orden        | `src/logica/navegacion.ts`                                                      |
| Qué permiso pide cada ruta                | `src/App.tsx` (`RutaProtegida accion=...`)                                      |
| La barra lateral o la de pestañas         | `src/marco/BarraLateral.*`, `src/marco/BarraPestanas.*`                         |
| Los textos de carga y error de la sesión  | `src/sesion/useSesion.ts` (`TEXTOS_SESION`)                                     |
| Los datos de ejemplo                      | `src/datos/demo/fixtures.ts` y `demo/carta.json`                                |
| Un ícono nuevo                            | Soltá el SVG en `src/componentes/iconos/svg/` y sumá su nombre en `catalogo.ts` |
| El nombre del Worker o el dominio         | `wrangler.jsonc`                                                                |
| Qué adaptador se usa                      | Variable `VITE_ADAPTADOR` y `src/datos/index.ts`                                |
