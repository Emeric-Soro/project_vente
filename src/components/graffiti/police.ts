import { Sedgwick_Ave_Display } from "next/font/google";

/**
 * Police « tag » (écriture de graffeur), réservée aux mots courts et décoratifs :
 * signatures, légendes de photos. Jamais pour un texte à lire en entier.
 */
export const policeTag = Sedgwick_Ave_Display({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  fallback: ["cursive"],
});
