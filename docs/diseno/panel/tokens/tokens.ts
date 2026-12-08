// Panel del restaurante (Menú 3D) — tokens de diseño v2.
// Los mismos valores que tokens.css, para usarlos desde TypeScript
// (por ejemplo, colores de gráficos). En estilos, preferir var(--...) de tokens.css.

export const colores = {
  fondo: "#F2F2F7",
  superficie: "#FFFFFF",
  barraLateral: "#E9E9EE",
  barraPestanas: "#F9F9FB",
  control: "#E3E3E8",
  controlSuave: "#EEEEF0",

  texto: "#1C1C1E",
  texto2: "#3A3A3C",
  textoSecundario: "#6E6E73",
  textoInactivo: "#8A8A8E",
  textoDeshabilitado: "#AEAEB2",

  separador: "#E5E5EA",
  borde: "#D1D1D6",
  bordeFuerte: "#C7C7CC",
  bordeBarra: "#D8D8DD",

  marca: "#8E2A3B",
  marcaHover: "#6E1F2D",
  marcaSuave: "#F7EEF0",
  marcaSuave2: "#F2E6E8",
  marcaGrafico: "#D9C2C6",
  marcaRanking: "#C9A7AD",
  sobreMarca: "#FFFFFF",

  exito: "#34C759",
  exitoTexto: "#248A3D",
  exitoTexto2: "#1E7A36",
  exitoFondo: "#E8F6EC",
  peligro: "#C4372B",
  aviso: "#FF9500",
  avisoTexto: "#8A4B00",
  avisoFondo: "#FFF4E5",
  info: "#007AFF",
  infoTexto: "#0056B3",
  infoFondo: "#EAF3FF",
  pro: "#AF52DE",
  proTexto: "#7A2E9E",
  proFondo: "#F3E8FA",
} as const;

// Colores de los cuadraditos de ícono (estilo Ajustes de iPhone), por acción
export const iconoTile = {
  nuevoPlato: colores.marca,
  corregirPlato: colores.aviso,
  cambiarPrecios: colores.info,
  marcarSinStock: colores.exito,
  matriz: colores.pro,
} as const;

// Colores de idiomas en Datos
export const idiomas = { es: colores.marca, en: colores.info, pt: colores.aviso } as const;

// Cuadrantes de la matriz de menú: fondo y texto
export const matriz = {
  estrellas: { fondo: colores.marcaSuave, texto: colores.marca },
  caballos: { fondo: colores.avisoFondo, texto: colores.avisoTexto },
  enigmas: { fondo: colores.infoFondo, texto: colores.infoTexto },
  perros: { fondo: colores.fondo, texto: "#48484A" },
} as const;

// Pasos del pedido de un plato (barra de 4 segmentos)
export const pasosPedido = ["Recibido", "Creando el video", "Tu revisión", "Publicado"] as const;
export const colorPaso = { hecho: colores.marca, pendiente: colores.separador, publicado: colores.exito } as const;

export const radios = { xs: 7, sm: 8, md: 10, lg: 12, xl: 14, x2l: 16, x3l: 18, x4l: 20, pildora: 999 } as const;
export const espacios = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28 } as const;

export const medidas = {
  sidebarAncho: 232,
  sidebarAnchoPlegado: 68,
  pestanasAlto: 84,
  toqueMinimo: 44,
  anchoMaximoContenido: 1100,
} as const;

// Cortes de pantalla recomendados
export const cortes = {
  movil: 0,        // < 768: barra de pestañas abajo, una columna
  tableta: 768,    // >= 768: barra lateral
  escritorio: 1024 // >= 1024: dos columnas en Inicio, Nuevo plato, Datos y Equipo
} as const;
