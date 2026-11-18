import { estaVigente } from "../utils/fecha";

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
export const promos: Promo[] = [];

export const promosVigentes = () =>
  promos.filter((promo) => estaVigente(promo.desde, promo.hasta));