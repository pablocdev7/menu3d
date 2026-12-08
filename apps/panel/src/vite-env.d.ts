/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Qué adaptador de datos usa el panel. Por ahora solo "demo".
  readonly VITE_ADAPTADOR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
