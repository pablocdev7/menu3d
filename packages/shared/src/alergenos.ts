import { z } from "zod";

// Los 14 alérgenos de declaración obligatoria.
export const AlergenoSchema = z.enum([
  "gluten",
  "crustaceos",
  "huevo",
  "pescado",
  "mani",
  "soja",
  "lacteos",
  "frutos_de_cascara",
  "apio",
  "mostaza",
  "sesamo",
  "sulfitos",
  "altramuces",
  "moluscos",
]);

export type Alergeno = z.infer<typeof AlergenoSchema>;

// Los que el panel ofrece primero porque aparecen en la mayoría de las cartas.
export const ALERGENOS_COMUNES: readonly Alergeno[] = Object.freeze([
  "gluten",
  "lacteos",
  "huevo",
  "frutos_de_cascara",
  "crustaceos",
]);

// Record<…> obliga a TypeScript a exigir una etiqueta por cada alérgeno del enum.
export const ETIQUETAS_ALERGENO: Readonly<Record<Alergeno, string>> =
  Object.freeze({
    gluten: "Gluten",
    crustaceos: "Crustáceos",
    huevo: "Huevo",
    pescado: "Pescado",
    mani: "Maní",
    soja: "Soja",
    lacteos: "Lácteos",
    frutos_de_cascara: "Frutos de cáscara",
    apio: "Apio",
    mostaza: "Mostaza",
    sesamo: "Sésamo",
    sulfitos: "Sulfitos",
    altramuces: "Altramuces",
    moluscos: "Moluscos",
  });
