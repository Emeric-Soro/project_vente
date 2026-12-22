/** Données que le serveur transmet à la scène 3D de l'accueil : seulement ce qui s'affiche. */

export type BreloqueScene = {
  /** Clé unique sur la pièce (un même motif peut revenir deux fois, comme les fleurs). */
  cle: string;
  position: number;
  estCentral: boolean;
  slug: string;
  nom: string;
  /** Couleur vérifiée (#rrggbb). */
  couleur: string;
  accroche: string | null;
  histoire: string | null;
  materiaux: string | null;
};

export type TypePiece = "collier" | "bracelet" | "chaine_cheville";

export type PieceScene = {
  slug: string;
  nom: string;
  type: TypePiece;
  accroche: string | null;
  bientot: boolean;
  /**
   * Adresse d'un modèle 3D (.glb) envoyé depuis le back-office (généré par IA ou fourni par le fabricant).
   * Sans modèle, la scène affiche le modèle provisoire construit en code.
   */
  modele: string | null;
  breloques: BreloqueScene[];
};

const COULEUR = /^#[0-9a-f]{6}$/i;

/** Couleur d'un motif, ou le doré SOCKA si elle est absente ou mal saisie. */
export function couleurSure(couleur: string | null | undefined) {
  return couleur && COULEUR.test(couleur) ? couleur.toLowerCase() : "#d0a00f";
}
