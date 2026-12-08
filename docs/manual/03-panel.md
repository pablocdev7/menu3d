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
| `src/paginas/`              | Páginas que todavía son solo su `TituloPagina`                          |
| `src/carta/`                | Pantalla Carta: página, fila de plato, hoja de precios y sus hooks      |
| `src/rutas/RutaProtegida`   | Guard: sin permiso, vuelve a `/`                                        |
| `src/componentes/`          | Base: `Boton`, `Tarjeta`, `TituloPagina`, `Icono`, `Interruptor`, etc.  |
| `src/datos/`                | Puerto (`puertos.ts`), adaptadores (`demo/`) y elección (`index.ts`)    |
| `src/sesion/`               | `useSesion` (TanStack Query) y `useSesionActual` (para las páginas)     |
| `src/logica/`               | Lógica pura con tests: navegación, textos, plegado, filtros de Carta    |
| `src/estilos/tokens.css`    | Copia exacta de `docs/diseno/panel/tokens/tokens.css`                   |
| `src/estilos/base.css`      | Base global mínima: reset, fuente y fondo                               |
| `packages/shared/src/panel` | Roles, planes, permisos, sesión y borrador, compartidos con la API      |

Cada componente tiene su CSS Module (`Boton.module.css`, etc.): las clases quedan
con un nombre único y no se pisan entre componentes. Nunca se escribe un color o
un radio suelto: siempre `var(--...)` de `tokens.css`.

## Puerto y adaptadores, para alguien de Spring

`ApiPanel` (en `src/datos/puertos.ts`) es una **interfaz**: dice qué necesita el
panel (por ejemplo, `sesion.obtener()`) sin decir de dónde sale. Es como un
`interface SesionService` en Spring.

Los **adaptadores** la implementan:

- `demo/`: datos de ejemplo con 300 ms de latencia simulada. Es el grupo
  "Brasa & Copa" con Palermo y Belgrano, y Laura G. como dueña de los dos. La
  carta y el borrador de cada local se guardan en `localStorage`; si no se puede,
  quedan en memoria hasta recargar. `restablecer()` vuelve a los datos de ejemplo
  (es del demo, no del puerto: lo usa el chip "Demo").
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

Así se sumó la Carta; para Pedidos, Datos o Equipo es igual.

1. En `packages/shared`, el schema de lo que viaja (si no existe), con tests.
2. En `puertos.ts`, sumá el área, por ejemplo
   `pedidos: { listar(slug: string): Promise<Pedido[]> }`.
3. TypeScript marca en rojo cada adaptador que no la implementa. Implementala en
   `demo/adaptador.ts`, con latencia y `Schema.parse` como `sesion`.
4. En `contrato.test.ts`, sumá un `it` que verifique el schema.
5. Hacé un hook en el estilo de `useCarta` (`useQuery` con su `queryKey`) y, si
   escribe, una `useMutation`.

## Carta y borrador

La Carta trabaja con un **borrador**. Pensalo como un pizarrón y un papel: el papel
es la carta publicada, la que ven los comensales. El pizarrón es el borrador: ahí
anotás "el bife pasa a $ 28.000" o "no hay pinchos", y podés borrar y volver a
escribir todas las veces que quieras. Nadie de afuera ve el pizarrón. Cuando tocás
"Publicar cambios", pasás lo del pizarrón al papel y borrás el pizarrón.

En el pizarrón se anotan **solo las diferencias**. Si volvés un precio al valor
publicado, esa anotación se borra sola, y el contador baja.

La lógica está en `packages/shared/src/panel/borrador.ts`, porque la API la va a
reusar al publicar:

| Función                                             | Qué hace                                                    |
| --------------------------------------------------- | ----------------------------------------------------------- |
| `registrarCambio(carta, borrador, platoId, cambio)` | Devuelve un borrador nuevo (no toca el anterior)            |
| `contarCambios(borrador)`                           | Cuántos platos tienen cambios ("N cambios sin publicar")    |
| `aplicarBorrador(carta, borrador)`                  | La carta como queda al publicar: versión + 1, validada      |
| `estadoPlato(plato, borrador, modo)`                | En la carta, precio cambiado o sin stock (oculto o en gris) |
| `parsearPrecioPesos(texto)`                         | "$ 31.000" → 3.100.000 centavos, o un error en español      |
| `cambioGrande(antes, despues)`                      | Más del doble o menos de la mitad: pide confirmación        |

El puerto `carta` tiene tres operaciones:

- `obtener(slug)` devuelve `{ publicada, borrador }`;
- `guardarBorrador(slug, borrador)` reemplaza el borrador guardado;
- `publicar(slug)` aplica, valida, guarda como publicada y vacía el borrador. Si
  la validación falla, no cambia nada.

En la pantalla (`src/carta/useCarta.ts`), cada cambio se ve al instante: se
actualiza la caché de TanStack Query y se guarda con una `useMutation`. Todas las
mutaciones de un local van en fila (`scope`), así "Publicar" espera a que termine
el último guardado. Al publicar, vuelve a Inicio con el aviso "Cambios publicados".

El filtro se lee de la URL (`/carta?filtro=sin-stock` o `?filtro=con-cambios`),
así otra pantalla puede enlazar la Carta ya filtrada.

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

Con el adaptador demo aparece un chip "Demo" junto al usuario, en la barra
lateral. Tocándolo, "Restablecer datos de ejemplo" borra lo que cambiaste.

Las miniaturas de la Carta usan el póster del video, que sirve la carta pública.
Para verlas, indicá dónde corre la carta (sin esa variable, se ven bloques de
color con la inicial):

```bash
VITE_URL_CARTA=http://localhost:5174 pnpm --filter @menu3d/panel dev
```

## Dónde se cambia cada cosa

| Quiero cambiar…                                | Archivo                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Un color, radio, espacio o medida              | `src/estilos/tokens.css` (y en el diseño)                                       |
| Qué puede hacer cada rol                       | `packages/shared/src/panel/permisos.ts` (+ su test)                             |
| Límites de miembros o qué incluye un plan      | `packages/shared/src/panel/plan.ts`                                             |
| Los ítems de navegación o su orden             | `src/logica/navegacion.ts`                                                      |
| Qué permiso pide cada ruta                     | `src/App.tsx` (`RutaProtegida accion=...`)                                      |
| La barra lateral o la de pestañas              | `src/marco/BarraLateral.*`, `src/marco/BarraPestanas.*`                         |
| Los textos de carga y error de la sesión       | `src/sesion/useSesion.ts` (`TEXTOS_SESION`)                                     |
| Los textos de carga, error y aviso de Carta    | `src/carta/useCarta.ts` (`TEXTOS_CARTA`)                                        |
| Las líneas de estado de cada plato             | `src/logica/carta.ts` (`textoEstado`)                                           |
| Cómo se lee un precio y sus errores            | `packages/shared/src/panel/borrador.ts` (`parsearPrecioPesos`)                  |
| Cuándo un cambio de precio pide confirmación   | `packages/shared/src/panel/borrador.ts` (`cambioGrande`)                        |
| Qué se guarda en el borrador o cómo se publica | `packages/shared/src/panel/borrador.ts` y `src/datos/`                          |
| Los filtros de Carta (Todo, Sin stock…)        | `src/logica/carta.ts` (`OPCIONES_FILTRO`)                                       |
| La hoja de varios precios                      | `src/carta/DialogoPrecios.*`                                                    |
| De dónde salen las miniaturas                  | Variable `VITE_URL_CARTA` y `src/carta/Miniatura.tsx`                           |
| Los datos de ejemplo                           | `src/datos/demo/fixtures.ts` y `demo/carta.json`                                |
| Un ícono nuevo                                 | Soltá el SVG en `src/componentes/iconos/svg/` y sumá su nombre en `catalogo.ts` |
| El nombre del Worker o el dominio              | `wrangler.jsonc`                                                                |
| Qué adaptador se usa                           | Variable `VITE_ADAPTADOR` y `src/datos/index.ts`                                |
