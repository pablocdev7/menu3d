# Decisiones sobre el diseño del panel (7-dic-2026, actualizado 8-dic)

Ajustes a `claude/DISENO-PANEL.md` acordados en la conversación de desarrollo. Donde este documento y el diseño no coinciden, vale este. Hay que llevarlos al lienzo de diseño.

## Roles (máximo 3)
Reemplazan a "Dueño / Encargado / Supervisor del grupo". El Supervisor desaparece: el dueño de varios locales ya ve todo.

| Acción | Dueño | Encargado | Colaborador |
|---|---|---|---|
| Ver Inicio y Carta | Sí | Sí | Sí |
| Ver Equipo | Sí | Sí | Sí (solo "Tu cuenta", para cerrar sesión) |
| Marcar sin stock y publicar | Sí | Sí | Sí |
| Cambiar precios | Sí | Sí | No |
| Pedir platos nuevos y correcciones, revisar videos | Sí | Sí | No |
| Ver Datos | Sí (todos sus locales) | Sí (su local) | No |
| Invitar y quitar encargados | Sí | No | No |
| Invitar y quitar colaboradores | Sí | Sí | No |
| Multilocal (`/locales`) | Si tiene más de un local | No | No |

- El caso de uso es una cadena: el dueño tiene 4 o 5 locales y los mira a todos. La operación diaria la hacen los encargados de cada local.
- En un local chico, el dueño hace todo él mismo, y por eso también puede operar.
- Los roles son por local (usuario × local × rol). El límite por rol sale del plan (provisorio: 3).
- El colaborador ve Inicio, Carta y Equipo. En Carta solo cambia el stock; en Equipo solo ve su cuenta.

## Sin stock: las dos opciones, por local
- `modoSinStock`: `mostrar` (el plato queda en la carta en gris, con "Sin stock") u `ocultar` (no aparece).
- Lo elegimos nosotros al dar de alta el local; después irá en el backoffice propio. El texto del panel se adapta al modo.

## Formatos y medidas
- El plato puede venderse en varias medidas, cada una con su precio. Por ejemplo: Medida / Botella, Copa / Botella, Vaso / Jarra, Simple / Doble, x6 / x12 / x24, Unidad / Media docena / Docena, Chico / Mediano / Grande.
- En "Pedir un plato nuevo": "¿Se vende en distintas medidas?" Si la respuesta es sí, se elige una plantilla o se escriben las medidas a mano, con un precio por cada una.
- En Carta, si el plato tiene un solo precio, se edita directo. Si tiene varios, la píldora muestra "N precios" y abre una hoja con un campo por medida. **Falta diseñar esa hoja.**

## Alérgenos
- Chips comunes: Gluten, Lácteos, Huevo, Frutos secos, Crustáceos y Ninguno, más "Ver todos" con los 14 del contrato.
- "Mariscos" se reemplaza por "Crustáceos", para que cada chip sea un alérgeno legal exacto. Moluscos está en "Ver todos".

## Otros
- Límites de texto: nombre de 60 caracteres y descripción de 200 (contrato y panel).
- Local de ejemplo: el grupo ficticio "Brasa & Copa", con los locales Palermo y Belgrano, para mostrar el multilocal. Más adelante, un local real.
- Después del panel viene el **backoffice propio**: alta de locales, plan, modo sin stock y roles.

## Pendientes de diseño
- Código de 6 dígitos.
- Revisar video.
- Hoja de varios precios.
- Chip y color del rol Colaborador (se puede usar el azul "info" que tenía el Supervisor).
- Aviso de video listo: ¿email, push o las dos?
