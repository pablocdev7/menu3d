// Plantillas de formatos que el panel ofrece para cargar precios rápido.
// Son solo una ayuda: el dueño también puede escribir formatos a mano, así que
// FormatoSchema no restringe los nombres a estas listas.

export interface PlantillaFormato {
  readonly id: string;
  readonly nombre: string;
  readonly formatos: readonly string[];
}

// Congela la plantilla y su lista para que nadie la modifique en tiempo de ejecución.
const congelar = (p: PlantillaFormato): PlantillaFormato =>
  Object.freeze({ ...p, formatos: Object.freeze([...p.formatos]) });

export const PLANTILLAS_FORMATO: readonly PlantillaFormato[] = Object.freeze(
  [
    { id: "unidad", nombre: "Unidad", formatos: ["Unidad"] },
    {
      id: "medida-botella",
      nombre: "Medida / Botella",
      formatos: ["Medida", "Botella"],
    },
    {
      id: "copa-botella",
      nombre: "Copa / Botella",
      formatos: ["Copa", "Botella"],
    },
    { id: "vaso-jarra", nombre: "Vaso / Jarra", formatos: ["Vaso", "Jarra"] },
    {
      id: "simple-doble",
      nombre: "Simple / Doble",
      formatos: ["Simple", "Doble"],
    },
    {
      id: "x6-x12-x24",
      nombre: "x6 / x12 / x24",
      formatos: ["x6", "x12", "x24"],
    },
    {
      id: "unidad-media-docena-docena",
      nombre: "Unidad / Media docena / Docena",
      formatos: ["Unidad", "Media docena", "Docena"],
    },
    {
      id: "chico-mediano-grande",
      nombre: "Chico / Mediano / Grande",
      formatos: ["Chico", "Mediano", "Grande"],
    },
  ].map(congelar),
);

// La que se preselecciona: un solo formato.
export const PLANTILLA_FORMATO_POR_DEFECTO = "unidad";
