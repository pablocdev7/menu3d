# Mensaje para pegar en la conversación de desarrollo

Copiá todo lo que está entre las dos líneas y pegalo en la conversación de desarrollo del proyecto VIDEO MENU. Adjuntá también las capturas de `capturas/` (o el zip completo).

---

Cerré el diseño del **panel del cliente** en otra conversación del proyecto. Te paso el pase de diseño a desarrollo para que lo integres al plan.

**Dónde está todo**
- Especificación completa en los documentos del proyecto: `claude/DISENO-PANEL.md` (pantallas, componentes, tokens, roles, textos, validaciones y pendientes). Leela entera antes de proponer nada.
- Adjunto el zip `panel-menu3d-diseno.zip` con:
  - capturas de escritorio y celular,
  - `tokens/tokens.css` y `tokens/tokens.ts` (colores, tipografía, radios, espacios y sombras, listos para usar),
  - `iconos/*.svg`,
  - el HTML del mockup en `referencia-html/`. Ese HTML es solo referencia de medidas: usa un motor de plantillas del lienzo y no se copia a producción.
- Lienzo de diseño (fuente de verdad visual): https://claude.ai/artifact/LhpRvJYhefmQGk38PD3bCS

**Qué cambia respecto de lo que teníamos**
1. Navegación de 5 secciones, igual en escritorio y celular: **Inicio · Carta · Nuevo plato · Datos · Equipo**. Las pantallas viejas "Hoy" y "Resumen semanal" se reemplazan: Hoy pasa a ser Inicio, y Resumen semanal queda adentro de Datos.
2. El panel se usa en escritorio (el encargado) y en celular (el dueño): barra lateral plegable desde 768px, barra de pestañas abajo en celular.
3. Hay una pantalla nueva, **Pedir un plato nuevo**. El cliente sube entre 2 y 5 fotos más los datos del plato, y el pedido se sigue en Inicio en 4 pasos: Recibido → Creando el video → Tu revisión → Publicado. Es la entrada al pipeline de IA.
4. **Carta** trabaja con borrador: los cambios de precio y stock se acumulan y se publican juntos con "Publicar cambios".
5. **Todas las métricas** viven en Datos (Resumen / Platos / Matriz de menú). La matriz es del plan Datos Pro.
6. **Equipo:** el dueño invita y quita encargados él mismo, con un límite por plan (provisorio: 3). No hay lista de sesiones.
7. Estilo visual tipo Apple: fuente del sistema (no se carga ninguna fuente web) y un solo color de marca, bordó `#8E2A3B`.

**Lo que te pido ahora (sin escribir código todavía)**
1. Decime qué de este diseño cambia el orden de pasos o alguna decisión cerrada, y por qué. Si nada cambia, decilo.
2. Ubicá el panel en el plan: es el paso 4, "panel con login". Partilo en tareas chicas y verificables, empezando por la base: tokens, layout con barra lateral y pestañas, y rutas.
3. Proponé cómo manejar los estilos (por ejemplo, CSS Modules + `tokens.css`, sin librerías de UI), con costo y qué pasa si el uso se multiplica por 10.
4. Para la primera tarea, armame el prompt para Claude Code siguiendo la metodología del proyecto.
5. Anotá como pendientes las pantallas que faltan diseñar: código de 6 dígitos y "Revisar video". Esas las diseño en la conversación de diseño, no acá.

---
