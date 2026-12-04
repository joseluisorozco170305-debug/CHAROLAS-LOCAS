import { estaVigente } from "../utils/fecha";
import bowlLoco from "../assets/promos/bowl-loco.svg";

export interface Promo {
  id: string;
  /** Etiqueta pequeña sobre el título. */
  etiqueta: string;
  titulo: string;
  descripcion: string;
  /** Puntos destacados (opcional). */
  puntos?: string[];
  /** Imagen de la promo (guárdala en src/assets/promos/). */
  imagen: string;
  /** Texto del botón. */
  boton: string;
  /** Categoría del menú a la que lleva el botón (opcional). */
  categoriaId?: string;
  /** Fechas (AAAA-MM-DD, inclusive). Fuera de este rango la promo se oculta sola. */
  desde?: string;
  hasta?: string;
}

/**
 * Para agregar una promo: copia la imagen a src/assets/promos/, impórtala
 * arriba y agrega un objeto a esta lista. Para quitarla, bórrala o deja que
 * venza sola con la fecha "hasta".
 */
export const promos: Promo[] = [
  {
    id: "bowl-loco",
    etiqueta: "Nuevo · Snacks calientes",
    titulo: "¡Llegó el Bowl Loco! 🥣🔥",
    descripcion:
      "Todo lo crujiente en un solo bowl: papas curly, papas gajo y tenders bañados en la salsa que tú elijas. Solo $115.",
    puntos: [
      "🍟 Papas curly en espiral",
      "🥔 Papas gajo doraditas",
      "🍗 Tenders jugosos",
      "🌶️ Tu salsa favorita",
    ],
    imagen: bowlLoco,
    boton: "Pedir mi Bowl Loco",
    categoriaId: "snacks-calientes",
  },
];

export const promosVigentes = () =>
  promos.filter((promo) => estaVigente(promo.desde, promo.hasta));