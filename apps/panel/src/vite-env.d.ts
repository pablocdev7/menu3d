/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Qué adaptador de datos usa el panel. Por ahora solo "demo".
  readonly VITE_ADAPTADOR?: string;
  // Dónde está publicada la carta pública (de ahí salen los pósters de los videos).
  // Sin este valor, las miniaturas son bloques de color con la inicial.
  readonly VITE_URL_CARTA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
