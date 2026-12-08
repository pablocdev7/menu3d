# Panel del restaurante (Menú 3D): especificación de diseño v2

Documento de pase de **diseño → desarrollo**. Describe qué se ve, cómo se comporta y qué datos necesita cada pantalla del panel del cliente.

No decide arquitectura: eso sigue siendo lo cerrado en el proyecto (React + TypeScript, PWA estática en Cloudflare Pages, API en Workers con Hono, D1, R2, Tinybird, Better Auth).

- **Lienzo de diseño (fuente de verdad visual):** https://claude.ai/artifact/LhpRvJYhefmQGk38PD3bCS (página "Versión 2")
- **Fecha:** 7 de diciembre de 2026
- **Datos de ejemplo:** local ficticio "Bar Ámbar". Ningún número es real.

---

## 1. Qué contiene este paquete

| Carpeta / archivo | Para qué sirve |
|---|---|
| `DISENO-PANEL.md` | Este documento: reglas, pantallas, componentes, datos y comportamiento |
| `PROMPT-DESARROLLO.md` | Mensaje listo para pegar en la conversación de desarrollo |
| `tokens/tokens.css` | Colores, tipografía, radios, espacios y sombras como variables CSS, listos para importar |
| `tokens/tokens.ts` | Los mismos valores en TypeScript (gráficos, lógica de colores) |
| `iconos/*.svg` | Los 18 íconos de la interfaz (trazo 1.8, `currentColor`) |
| `capturas/escritorio/*.png` | 12 capturas: cada pantalla y sus estados |
| `capturas/celular/*.png` | 9 capturas del celular |
| `referencia-html/*.dc.html` | El HTML del mockup. **Es solo referencia de medidas y estilos**: usa un motor de plantillas del lienzo (`{{...}}`, `<sc-for>`, `<dc-import>`), no se copia tal cual a producción. |

---

## 2. Principios visuales

1. **Lenguaje de Apple.** Fondo gris claro `#F2F2F7`, tarjetas blancas sin borde ni sombra, títulos grandes en negrita, listas agrupadas tipo Ajustes del iPhone, íconos dentro de cuadraditos de color, interruptores verdes, control segmentado gris.
2. **Un solo color de marca: bordó vino `#8E2A3B`.** Se usa para la acción principal, el ítem de navegación activo, los links y lo destacado en gráficos. Los demás colores (naranja, azul, verde, violeta) son de estado o de ícono, nunca decorativos.
3. **Tipografía del sistema.** En Apple se ve San Francisco; en Windows, Segoe UI. No se carga ninguna fuente web: costo cero y carga instantánea.
4. **Frases antes que números.** Los datos se cuentan en oraciones ("186 personas la abrieron, 12% más que el lunes pasado"). Hay un gráfico por vista como máximo.
5. **Las métricas viven solo en Datos.** Inicio muestra un único aviso corto con el enlace "Ver datos".
6. **Escritorio y celular tienen las mismas 5 secciones**, en el mismo orden: Inicio · Carta · Nuevo plato · Datos · Equipo.
7. **Lo que no se usa en este diseño:** etiquetas en MAYÚSCULAS, fondos con degradé, sombras en las tarjetas, emojis, separadores con "·" en textos, flechas "→" en botones.

---

## 3. Tokens

Los valores completos están en `tokens/tokens.css`. Resumen:

### Colores

| Rol | Hex | Uso |
|---|---|---|
| Fondo | `#F2F2F7` | Fondo de toda la app |
| Superficie | `#FFFFFF` | Tarjetas, listas, formularios |
| Barra lateral | `#E9E9EE` | Sidebar de escritorio |
| Control | `#E3E3E8` | Buscador y control segmentado |
| Texto | `#1C1C1E` | Texto principal |
| Texto 2 | `#3A3A3C` | Párrafos dentro de tarjetas |
| Texto secundario | `#6E6E73` | Ayudas, fechas, subtítulos |
| Separador | `#E5E5EA` | Líneas entre filas |
| Borde | `#D1D1D6` | Inputs y chips |
| **Marca** | `#8E2A3B` | Botón principal, ítem activo, links |
| Marca hover | `#6E1F2D` | Hover de links y botones |
| Marca suave | `#F7EEF0` | Precio cambiado, chip "Dueña" |
| Éxito | `#34C759` / texto `#248A3D` | Interruptor encendido, "Publicado", subas |
| Peligro | `#C4372B` | Sin stock, Quitar acceso, Cerrar sesión, bajas |
| Aviso | `#FF9500` / texto `#8A4B00` / fondo `#FFF4E5` | Alertas (plato sin stock muy mirado) |
| Info | `#007AFF` / texto `#0056B3` / fondo `#EAF3FF` | Ícono de precios, chip Supervisor |
| Pro | `#AF52DE` / texto `#7A2E9E` / fondo `#F3E8FA` | Todo lo del plan Datos Pro |

Contraste verificado: todo texto ≥ 4.5:1 sobre su fondo.

### Tipografía

| Estilo | Tamaño / peso | Dónde |
|---|---|---|
| Título grande | 34px / 700, tracking −0.02em (celular 30px) | h1 de cada pantalla |
| Título de página | 28px / 700 | Ingreso, cifra principal de Datos |
| Título de sección | 20px / 700 | "Tus pedidos de platos" |
| Título de tarjeta | 17px / 700 | Títulos de tarjetas |
| Cuerpo fuerte | 15px / 600 | Nombres de platos, botones |
| Cuerpo | 15px / 400 | Texto general |
| Cuerpo chico | 14px / 400 | Descripciones en tarjetas |
| Secundario | 13px / 400 | Ayudas, subtítulos |
| Etiqueta | 13px / 600 | Labels de formulario |
| Mini | 12px | Chips de rol, notas al pie |
| Pestaña | 10px / 600 | Barra de pestañas del celular |

Los inputs del celular van a **16px como mínimo**: con menos, iOS hace zoom automático al tocarlos.

### Radios (jerarquía: a mayor contenedor, mayor radio)

7 (opción segmentada) · 8 (ítem de sidebar, ícono celular) · 10 (inputs) · 12 (listas celular) · 14 (listas escritorio, zona de fotos) · 16 (tarjetas celular) · 18 (accesos rápidos) · 20 (tarjetas escritorio) · píldora (botones de escritorio, chips, interruptor).

### Espaciado, sombras y medidas

- **Espaciado** en base 4: 4, 8, 12, 16, 20, 24, 28. El contenido de escritorio lleva padding de 44px arriba y 48px a los costados, con ancho máximo de 1100px. En celular, 16px de margen lateral.
- **Sombras** (solo tres):
  - la opción elegida del control segmentado;
  - la perilla del interruptor;
  - la barra flotante "Publicar" del celular.
- **Medidas:**
  - sidebar de 232px, o 68px plegada;
  - barra de pestañas de 84px;
  - todo lo que se toca mide al menos 44px;
  - interruptor de 51×31.

---

## 4. Navegación y diseño adaptable

```
< 768px   → CELULAR: barra de pestañas fija abajo (5 ítems), una columna, títulos de 30px
≥ 768px   → barra lateral a la izquierda (plegable), contenido con padding 44/48
≥ 1024px  → dos columnas en Inicio, Nuevo plato, Datos y Equipo (≈ 3/5 + 2/5)
```

**Rutas sugeridas** (las define desarrollo):

| Ruta | Pantalla | Quién la ve |
|---|---|---|
| `/ingreso` | Ingreso | Público |
| `/` | Inicio | Dueño, Encargado |
| `/carta` | Carta (precios y stock) | Dueño, Encargado |
| `/nuevo-plato` | Pedir plato nuevo / corrección | Dueño, Encargado |
| `/datos?vista=resumen\|platos\|matriz` | Datos | Dueño, Encargado, Supervisor |
| `/equipo` | Equipo | Todos (las acciones dependen del rol) |
| `/locales` | Multilocal | Usuarios con más de un local o Supervisor |

**Barra lateral (escritorio):**
- arriba, el botón para plegarla;
- debajo, el local actual (cuadradito bordó con la inicial, nombre y barrio), que lleva a `/locales`;
- después, los 5 ítems;
- abajo de todo, el usuario (avatar, nombre y rol).

El ítem activo va con fondo blanco y texto bordó. Plegada muestra solo íconos (68px), con `title` en cada uno. **Guardar en `localStorage` si quedó plegada.**

**Barra de pestañas (celular):** 5 ítems. El activo va en bordó y los demás en `#8A8A8E`, con fondo `#F9F9FB` y borde superior. Respetar `env(safe-area-inset-bottom)` en el iPhone.

---

## 5. Pantallas

En cada pantalla: qué se ve, qué se puede hacer, qué datos necesita y qué estados faltan diseñar en código.

### 5.1 Ingreso (`capturas/*/01-ingreso.png`)
- Cuadradito bordó con la "M", título "Entrá a tu panel" y el subtítulo "Usá el email que habilitamos para tu local."
- Campo de email, botón principal **"Recibir código por email"**, separador "o" y botón **"Continuar con Google"**.
- Nota al pie: "Solo entran los emails invitados. Con Google tiene que ser la misma cuenta que ese email."
- En escritorio, la tarjeta va centrada con un ancho máximo de 400px. En celular, ocupa todo el ancho.
- **Regla de negocio:** solo entran emails invitados previamente. Google vale únicamente si su email coincide con el invitado.
- **Pantalla que falta diseñar:** ingreso del código de 6 dígitos (6 casillas, reenviar código, vence en 10 minutos). Usar el mismo estilo.
- **Errores** (texto en `--color-peligro`, debajo del campo):
  - "Ese email no tiene acceso. Pedile al dueño del local que te invite."
  - "El código venció. Te mandamos uno nuevo."
  - "Demasiados intentos. Probá de nuevo en 15 minutos."
- El botón de Google usa el logo oficial de Google, siguiendo sus pautas de marca (no está en `iconos/`).

### 5.2 Inicio (`02-inicio.png`)
- **Saludo:** fecha y "Buenas noches, Laura". El saludo cambia según la hora: días, tardes o noches. En celular, el nombre del local y "Buenas noches", con el avatar a la derecha que lleva a Equipo.
- **Botón principal** (solo escritorio, arriba a la derecha): "Pedir un plato nuevo".
- **4 accesos rápidos** (grilla de 4 en escritorio, 2×2 en celular). Cada uno es un cuadradito de color con ícono blanco, un título y un subtítulo (el subtítulo solo en escritorio):

  | Acceso | Color | Ícono | Subtítulo | Lleva a |
  |---|---|---|---|---|
  | Plato o trago nuevo | bordó | cámara | "Subí fotos y armamos el video" | Nuevo plato |
  | Corregir un plato | naranja | lápiz | "Foto, video o descripción" | Nuevo plato, en modo corrección |
  | Cambiar precios | azul | etiqueta | "Se actualizan al instante" | Carta |
  | Marcar sin stock | verde | sin-stock | "Se oculta de la carta" | Carta, con el filtro "Sin stock" |
- **"Tus pedidos de platos"** (componente estrella). Cada fila tiene:
  - miniatura de 52px con ícono de play;
  - nombre del plato y tipo (Plato nuevo / Trago nuevo / Corrección de foto);
  - **barra de 4 segmentos**: Recibido → Creando el video → Tu revisión → Publicado. Los pasos hechos van en bordó y los pendientes en gris; los 4 en verde cuando está publicado;
  - texto de estado. Si el estado es "para revisar", el texto va en bordó y aparece el botón **"Revisar"**.
- **Columna derecha** (debajo en celular):
  - tarjeta "Hoy en tu carta", con una oración y el enlace "Ver datos";
  - tarjeta de aviso, que aparece solo si hay un plato sin stock con muchas aperturas.
- **Datos:** usuario (nombre), local, pedidos activos y publicados en los últimos 7 días (con estado), aperturas de hoy contra el mismo día de la semana anterior, plato más mirado de hoy y platos sin stock con sus aperturas.
- **Estados:**
  - sin pedidos: "Todavía no pediste platos. Cuando subas fotos, vas a ver acá cómo avanza el video.";
  - sin datos de hoy: ocultar la tarjeta "Hoy en tu carta".

### 5.3 Carta (`03-carta.png`)
- Título, subtítulo "Cambiá precios y stock. Nada se ve en la carta hasta que publicás." y, a la derecha, el contador **"N cambios sin publicar"** con el botón **"Publicar cambios"**.
- Buscador y control segmentado: **Todo / Sin stock / Con cambios**.
- **Listas agrupadas por sección** (Cócteles, Para compartir, Principales…). Cada fila tiene:
  - miniatura de 40px (un fotograma del video);
  - nombre y línea de estado;
  - **campo de precio** editable, 120px en escritorio. En celular es una píldora gris que se toca para editar;
  - **interruptor de stock**.
- **Líneas de estado posibles:**
  - "Visible en la carta" (gris);
  - "Antes $ 9.200" / "Precio cambiado" (bordó, con el campo de precio en fondo marca suave y borde bordó);
  - "Video nuevo esperando tu revisión" (texto aviso);
  - "Sin stock, no se muestra" (rojo, fila al 45% de opacidad).
- **Modelo de publicación:** los cambios se acumulan como borrador y se publican todos juntos con "Publicar cambios". Al publicar, vuelve a Inicio y muestra el aviso "Cambios publicados". En celular, la barra "N cambios sin publicar + Publicar" flota sobre la barra de pestañas.
- **Validaciones:**
  - el precio es un entero mayor que 0, en pesos;
  - se escribe con separador de miles (`$ 31.000`);
  - si el precio nuevo es más del doble del anterior o menos de la mitad, pedir confirmación ("¿Seguro? El precio cambia mucho").
- **Datos:** secciones, platos (id, nombre, sección, precio actual, precio en borrador, stock, estado del video, miniatura).
- **Estados:** sin resultados de búsqueda: "No hay platos con ese nombre."

### 5.4 Pedir un plato nuevo (`04-nuevo-plato.png`, `04b-nuevo-plato-correccion.png`)
- **Control segmentado:** Plato nuevo / Trago nuevo / Corregir un plato.
- **Modo corrección:** aparecen arriba dos selectores:
  - "Plato a corregir" (lista de platos de la carta);
  - "Qué hay que cambiar" (La foto o el video / El nombre / La descripción).
- **Campos:**

  | Campo | Detalle |
  |---|---|
  | **Fotos del plato** | Zona punteada "Elegir fotos" (o arrastrar), entre 2 y 5 fotos, sirven las del celular. Miniaturas de 132px con el nombre del archivo. En celular, la cámara abre directo (`accept="image/*"`). |
  | **Nombre en la carta** | Obligatorio, máximo 60 caracteres. |
  | **Sección** | Obligatoria; select con las secciones de la carta. |
  | **Precio** | Obligatorio. |
  | **Descripción para el cliente** | Opcional, máximo 200 caracteres. |
  | **Alérgenos** | Chips que se marcan: Gluten, Lácteos, Huevo, Frutos secos, Mariscos, Ninguno. Ayuda: "Los marcás vos. Nosotros nunca los completamos por nuestra cuenta." |
  | **Algo que tengamos que saber para el video** | Opcional. |

- **Botones:** "Guardar borrador" (secundario) y **"Enviar pedido"** (principal).
- **Columna derecha** (solo escritorio):
  - "Qué pasa después", con 4 pasos numerados (es una secuencia real);
  - "Para que salga bien", con 3 consejos de foto.
- **Celular:** se abre como hoja, con "Cancelar" y "Enviar" en la barra superior.
- **Reglas:**
  - "Ninguno" en alérgenos desmarca los demás, y marcar otro desmarca "Ninguno";
  - no se puede enviar sin al menos 2 fotos ni sin alérgenos marcados;
  - al enviar, vuelve a Inicio con el pedido en el paso 1.
- **Errores:**
  - "Subí al menos 2 fotos.";
  - "Esta foto pesa más de 10 MB.";
  - "Marcá los alérgenos o elegí Ninguno."
- **Datos que se envían:** tipo, plato a corregir (si aplica), qué cambiar, fotos (a R2), nombre, sección, precio, descripción, alérgenos y notas.

### 5.5 Datos (`05-datos-*.png`)
- Título "Datos", subtítulo "Cómo usan tu carta los clientes. Todo en un solo lugar."
- **Pestañas:** Resumen / Platos / Matriz de menú. En escritorio son pestañas con subrayado bordó; en celular, control segmentado.
- **Período:** Semana / Mes. Solo en Resumen y Platos.
- **Resumen:**
  - rango de fechas, la oración principal en 28px ("1.204 personas abrieron tu carta"), la variación en verde o rojo, y un **gráfico de barras**: 7 días o 4 semanas, con la barra mayor en bordó y las demás en `#D9C2C6`;
  - tarjeta "Para pensar", con 3 ideas. Cada idea lleva un punto de color, título y texto.
- **Platos:**
  - "Los que más miran": segundos de atención promedio por plato, con barras horizontales;
  - "En qué idioma la leen": barra apilada ES / EN / PT;
  - "Cuántos se van rápido": una oración sobre el abandono en menos de 20 s.
- **Matriz de menú** (chip "Plan Datos Pro" en violeta):
  - 4 cuadrantes. Cada uno lleva nombre, explicación, chips con los platos y una acción sugerida:

    | Cuadrante | Explicación | Acción sugerida | Colores |
    |---|---|---|---|
    | Enigmas | Dejan plata, pocos los piden | Mejor video o lugar | azul |
    | Estrellas | Se piden mucho y dejan plata | Destacarlos | bordó |
    | Perros | Se piden poco y dejan poco | Rehacer o sacar | gris |
    | Caballos | Se piden mucho, dejan poco | Subir precio o bajar costo | naranja |
  - debajo, la leyenda de ejes ("Arriba: te dejan más plata", "Derecha: se piden más");
  - tarjeta "Qué necesitamos": "Cargar costos" y "Subir ventas de la semana".
- **Acceso según el plan:**
  - con el plan **Carta** (sin datos), Datos muestra una invitación a pasarse de plan en lugar de las métricas;
  - sin **Datos Pro**, la pestaña Matriz muestra la explicación y el botón para pasarse de plan.
- **Datos (Tinybird):**
  - aperturas por día y por semana;
  - variación contra el período anterior;
  - segundos de atención por plato;
  - porcentaje por idioma;
  - porcentaje de sesiones de menos de 20 s;
  - las ideas de "Para pensar" (reglas simples, calculadas);
  - la matriz: popularidad × margen, que requiere costos y ventas.

### 5.6 Equipo (`06-equipo.png`, `06b-equipo-invitar.png`)
- Título, subtítulo "Quién puede entrar al panel de {local}." y botón **"Invitar encargado"**, que despliega un formulario en línea: email, Cancelar, Enviar invitación y la ayuda "Le llega un email para entrar. Solo podrá usar esa dirección."
- **Lista de personas:** cada una con avatar de iniciales, nombre, chip de rol y email o estado. Acciones por fila:
  - **Encargado activo:** "Quitar acceso" (rojo).
  - **Invitación pendiente:** "Reenviar".
  - **Supervisor del grupo:** sin acciones ("Lo agrega el grupo. Solo mira datos.").
- Nota: "Tu plan incluye hasta 3 encargados." (**número provisorio**, ver Pendientes.)
- **"Qué puede hacer cada uno"** (tabla de permisos, sección 6).
- **"Tu cuenta":** email y "Cerrar sesión".
- **Decidido:** no hay lista de sesiones ni de dispositivos. El dueño gestiona a sus encargados solo; nosotros fijamos el límite por plan.
- El **Encargado** ve esta pantalla sin el botón de invitar y sin las acciones por fila.

### 5.7 Multilocal (`07-multilocal.png`)
- Para el **Supervisor del grupo** o para quien tenga más de un local. Se entra tocando el local en la barra lateral, o desde Equipo → Local en el celular.
- Grupo, título "Tus locales" y una oración resumen ("Hoy 489 personas abrieron las cartas del grupo.").
- **Tarjetas por local** (2 columnas en escritorio, lista en celular), con:
  - inicial, nombre, dueño y cantidad de encargados;
  - aperturas de hoy y variación;
  - una línea de estado (sin stock / video para revisar / todo en orden).

  El local actual lleva borde bordó y el chip "Abierto ahora". Tocar un local cambia el contexto y lleva a Inicio.
- Nota: "Cada local tiene su dueño y sus encargados. Como supervisor ves los datos de todos; los precios los cambia cada local."

---

## 6. Roles y permisos

| Acción | Dueño | Encargado | Supervisor del grupo |
|---|---|---|---|
| Cambiar precios y stock, publicar | Sí | Sí | No |
| Pedir platos nuevos y correcciones, revisar videos | Sí | Sí | No |
| Ver Datos | Sí | Sí | Sí (todos los locales del grupo) |
| Invitar y quitar encargados | Sí | No | No |
| Ver Multilocal | Si tiene más de un local | No | Sí |

---

## 7. Componentes a construir

| Componente | Variantes / props | Notas |
|---|---|---|
| `BarraLateral` | `activo`, `plegada` | 232/68px; guarda el estado plegado |
| `BarraPestanas` | `activo` | 5 ítems; safe-area del iPhone |
| `TituloPagina` | `titulo`, `subtitulo?`, `accion?` | 34/30px |
| `Tarjeta` | `padding` | Blanca, radio 20 (escritorio) / 16 (celular), sin sombra |
| `ListaAgrupada` + `FilaLista` | `titulo?` | Separadores de 1px que empiezan después del margen izquierdo |
| `AccesoRapido` | `icono`, `color`, `titulo`, `subtitulo?`, `href` | Cuadradito de 36/30px |
| `IconoTile` | `icono`, `color` | Cuadrado redondeado con ícono blanco |
| `Boton` | `principal` / `secundario` / `peligro` / `texto` | Píldora de 44px en escritorio, radio 14 y 50px en celular |
| `ControlSegmentado` | `opciones`, `valor` | Fondo `#E3E3E8`, opción elegida blanca con sombra |
| `Pestanas` | `opciones`, `valor` | Subrayado bordó de 2px |
| `Interruptor` | `encendido`, `etiqueta` | `role="switch"`, 51×31, verde / gris `#E5E5EA` |
| `CampoPrecio` | `valor`, `cambiado` | Prefijo "$", estado cambiado en bordó |
| `Chip` | `seleccionado` | Para alérgenos: píldora de 34px |
| `ChipRol` | `dueno` / `encargado` / `supervisor` | Colores de la sección 3 |
| `BarraPasos` | `paso` (0–4), `publicado` | 4 segmentos de 5px |
| `GraficoBarras` | `datos`, `destacar` | Sin librería: alcanza con divs/flex |
| `BarraHorizontal` | `valor`, `max` | Ranking |
| `SubirFotos` | `min=2`, `max=5` | Arrastrar, elegir y abrir la cámara |
| `Aviso` | `tipo` | Tarjeta con ícono naranja |
| `Avatar` | `iniciales`, `color` | Círculo de 32 a 40px |

**Gráficos:** con barras simples de CSS alcanza, y así no se agrega ninguna librería de gráficos. Recién si en el nivel 2 o 3 de datos se necesitan ejes o tooltips, evaluar una.

---

## 8. Textos: vocabulario fijo

Usar siempre las mismas palabras para lo mismo:

| Concepto | Palabra en la interfaz | No usar |
|---|---|---|
| Solicitud de plato a nosotros | **Pedido de plato** / "Pedir un plato nuevo" | solicitud, ticket |
| Sin stock | **Sin stock** | agotado, no disponible |
| Hacer visibles los cambios | **Publicar cambios** → aviso "Cambios publicados" | guardar, subir |
| Personas que abren la carta | **personas que abrieron tu carta** | escaneos, sesiones, usuarios |
| Rol de cadena | **Supervisor del grupo** | master, admin |

Tono: voseo rioplatense, oraciones cortas y sin signos de exclamación. Los errores dicen qué pasó y cómo seguir, sin pedir disculpas.

---

## 9. Accesibilidad (mínimos)

- Botones y enlaces reales (`<button>`, `<a>`), nunca `div` con onClick.
- Foco visible: contorno bordó de 2px (ya está en `tokens.css`).
- `aria-label` en los botones que solo tienen ícono (plegar menú, avatar).
- El interruptor lleva `role="switch"` y `aria-checked`. El control segmentado y las pestañas usan los roles `tablist`/`tab` y `radiogroup`/`radio`.
- Íconos decorativos con `aria-hidden="true"`.
- Contraste ≥ 4.5:1 (verificado en la paleta).
- Respetar `prefers-reduced-motion`.

---

## 10. PWA

- `theme_color`: `#F2F2F7`. `background_color`: `#F2F2F7`.
- Ícono de la app: cuadrado bordó `#8E2A3B` con la "M" blanca (provisorio hasta tener logo).
- `display: standalone`. En el iPhone, `apple-mobile-web-app-status-bar-style: default`.

---

## 11. Pendientes de decisión (no bloquean empezar)

1. **Límite de encargados:** ¿3 fijo o según el plan? (por ejemplo, 1 en Carta y 3 en Carta + Datos).
2. **Aviso de video listo para revisar:** ¿email, notificación push de la PWA o las dos?
3. **Pantalla "Revisar video"** (aprobar o pedir cambios): falta diseñarla.
4. **Pantalla del código de 6 dígitos:** falta diseñarla (seguir el estilo del ingreso).
5. **Miniaturas reales:** en el mockup son bloques de color. En producción se usa un fotograma del video (póster) guardado en R2.
6. **Nombre y logo definitivos** del producto ("Menú 3D" es provisorio).

---

## Anexo: variables CSS principales

Copia resumida de `tokens/tokens.css`, para leerla sin abrir el zip. El archivo completo tiene además los comentarios de uso, el foco visible y la reducción de movimiento.

```css
:root {
  --fuente: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "Segoe UI", Roboto, sans-serif;
  --color-fondo: #F2F2F7;  --color-superficie: #FFFFFF;  --color-barra-lateral: #E9E9EE;
  --color-barra-pestanas: #F9F9FB;  --color-control: #E3E3E8;  --color-control-suave: #EEEEF0;
  --color-texto: #1C1C1E;  --color-texto-2: #3A3A3C;  --color-texto-secundario: #6E6E73;
  --color-texto-inactivo: #8A8A8E;  --color-texto-deshabilitado: #AEAEB2;
  --color-separador: #E5E5EA;  --color-borde: #D1D1D6;  --color-borde-fuerte: #C7C7CC;  --color-borde-barra: #D8D8DD;
  --color-marca: #8E2A3B;  --color-marca-hover: #6E1F2D;  --color-marca-suave: #F7EEF0;  --color-marca-suave-2: #F2E6E8;
  --color-marca-grafico: #D9C2C6;  --color-marca-ranking: #C9A7AD;
  --color-exito: #34C759;  --color-exito-texto: #248A3D;  --color-exito-texto-2: #1E7A36;  --color-exito-fondo: #E8F6EC;
  --color-peligro: #C4372B;
  --color-aviso: #FF9500;  --color-aviso-texto: #8A4B00;  --color-aviso-fondo: #FFF4E5;
  --color-info: #007AFF;  --color-info-texto: #0056B3;  --color-info-fondo: #EAF3FF;
  --color-pro: #AF52DE;  --color-pro-texto: #7A2E9E;  --color-pro-fondo: #F3E8FA;
  --radio-xs: 7px; --radio-sm: 8px; --radio-md: 10px; --radio-lg: 12px; --radio-xl: 14px;
  --radio-2xl: 16px; --radio-3xl: 18px; --radio-4xl: 20px; --radio-pildora: 999px;
  --esp-1: 4px; --esp-2: 8px; --esp-3: 12px; --esp-4: 16px; --esp-5: 20px; --esp-6: 24px; --esp-7: 28px;
  --sombra-segmento: 0 1px 3px rgba(0,0,0,.12);  --sombra-perilla: 0 2px 4px rgba(0,0,0,.2);  --sombra-flotante: 0 4px 16px rgba(0,0,0,.08);
  --sidebar-ancho: 232px; --sidebar-ancho-plegado: 68px; --pestanas-alto: 84px; --toque-minimo: 44px;
}
```
