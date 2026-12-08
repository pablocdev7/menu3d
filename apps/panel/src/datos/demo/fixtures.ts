import {
  CartaSchema,
  type Carta,
  type LocalResumen,
  type Sesion,
} from "@menu3d/shared";
import datosCarta from "../../../../../demo/carta.json";

// Grupo ficticio "Brasa & Copa" con dos locales. La carta es la de demo/carta.json.
const carta: Carta = CartaSchema.parse(datosCarta);

const palermo: LocalResumen = {
  slug: `${carta.local.slug}-palermo`,
  nombre: carta.local.nombre,
  barrio: "Palermo",
};

const belgrano: LocalResumen = {
  slug: `${carta.local.slug}-belgrano`,
  nombre: carta.local.nombre,
  barrio: "Belgrano",
};

// Por ahora los dos locales comparten la carta. Se usa cuando se sume el área Carta.
export const cartasDemo: Readonly<Record<string, Carta>> = {
  [palermo.slug]: carta,
  [belgrano.slug]: carta,
};

// Laura G., dueña de los dos locales, con el plan Carta + Datos.
export const sesionDemo: Sesion = {
  usuario: {
    id: "usuario-laura",
    nombre: "Laura G.",
    email: "laura@example.com",
  },
  localActual: palermo,
  rol: "dueno",
  locales: [palermo, belgrano],
  plan: "carta_datos",
};
