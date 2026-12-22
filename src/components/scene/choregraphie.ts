/**
 * Chorégraphie de la scène d'accueil : ce qui se passe à chaque moment du défilement.
 * Partagée par le moteur 3D (caméra, bijou) et par la page (textes, fond, étiquettes) pour que tout bouge ensemble.
 *
 * Les moments sont des longueurs de défilement en centièmes de hauteur d'écran (100 = un écran) :
 * l'ouverture et le tour du bijou gardent la même longueur, la visite s'allonge avec le nombre de breloques.
 */

/** Le bijou commence son tour complet et la caméra s'approche. */
const TOURNE_DEBUT = 30;
/** Le texte d'ouverture s'efface. */
const OUVERTURE_FIN = 60;
/** Grandes lignes de texte qui défilent derrière le bijou. */
const COUCHES_DEBUT = 54;
/** Passage d'Écrin à Nuit (le noir s'ouvre en cercle). */
const SOMBRE_DEBUT = 144;
const SOMBRE_PLEIN = 216;
/** Début de la visite des breloques (fin du tour). */
const VISITE_DEBUT = 240;
/** Défilement consacré à chaque breloque pendant la visite. */
const PAR_ARRET = 48;
/** Longueur de la visite quand il n'y a pas de breloques à viser (modèle .glb : la caméra fait le tour). */
const VISITE_SANS_ARRET = 240;
/** Retour à la pièce entière, après la dernière breloque. */
const FIN = 72;

export type Choregraphie = {
  /** Défilement total de la scène (centièmes d'écran). */
  course: number;
  /** Longueur de la visite. */
  visite: number;
  /** Fin de la visite. */
  visiteFin: number;
};

/** La visite dure PAR_ARRET par breloque : avec 14 breloques, une dizaine d'écrans de défilement en tout. */
export function creerChoregraphie(arrets: number): Choregraphie {
  const visite = arrets > 0 ? arrets * PAR_ARRET : VISITE_SANS_ARRET;
  const visiteFin = VISITE_DEBUT + visite;
  return { course: visiteFin + FIN, visite, visiteFin };
}

export function borne(x: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, x));
}

/** Transition douce de 0 (avant a) à 1 (après b). */
export function lisse(a: number, b: number, x: number) {
  const t = borne((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Position dans la scène (centièmes d'écran) pour une progression p de 0 à 1. */
export function position(c: Choregraphie, p: number) {
  return p * c.course;
}

export function partSombre(s: number) {
  return lisse(SOMBRE_DEBUT, SOMBRE_PLEIN, s);
}

/** Tour complet du bijou et approche de la caméra. */
export function partTour(s: number) {
  return lisse(TOURNE_DEBUT, VISITE_DEBUT, s);
}

/** Après la dernière breloque : le bijou se remet à tourner doucement. */
export function partFin(c: Choregraphie, s: number) {
  return lisse(c.visiteFin, c.visiteFin + 42, s);
}

/** Après la dernière breloque : la caméra recule jusqu'à la pièce entière. */
export function partRetour(c: Choregraphie, s: number) {
  return lisse(c.visiteFin, c.visiteFin + 36, s);
}

/** Pendant la visite (0 à 1) : le titre s'efface, le voile sombre apparaît sous les étiquettes. */
export function partVisite(c: Choregraphie, s: number) {
  return lisse(VISITE_DEBUT - 24, VISITE_DEBUT + 12, s) * (1 - partFin(c, s));
}

/** Avant la visite (pour savoir quelle pose de caméra calculer). */
export function avantVisite(s: number) {
  return s < VISITE_DEBUT;
}

/** Tour de caméra autour d'un modèle sans repères de breloques. */
export function partOrbite(c: Choregraphie, s: number) {
  return lisse(VISITE_DEBUT, c.visiteFin, s);
}

/** Avancée dans la visite : 0 au début, n à la fin (n arrêts). */
export function avanceeVisite(c: Choregraphie, s: number, n: number) {
  return borne((s - VISITE_DEBUT) / c.visite) * n;
}

/** Position dans la scène où l'avancée de la visite vaut u (inverse d'avanceeVisite). */
export function positionVisite(c: Choregraphie, u: number, n: number) {
  return VISITE_DEBUT + (n > 0 ? (u / n) * c.visite : 0);
}

/** Part de chaque arrêt où la caméra va d'une breloque à la suivante (le reste du temps, elle s'arrête). */
export const PART_TRAJET = 0.32;

/** Partie de chaque arrêt où la caméra est posée sur la breloque et son étiquette entièrement visible. */
export const ARRET_DEBUT = 0.4;
export const ARRET_FIN = 0.84;
/** Là où la caméra se pose quand on touche une breloque : au milieu de son arrêt. */
export const ARRET_MILIEU = 0.62;

/** Présence (0 à 1) de l'étiquette de l'arrêt k. */
export function presenceEtape(u: number, k: number) {
  return lisse(k + PART_TRAJET * 0.7, k + PART_TRAJET + 0.06, u) * (1 - lisse(k + 0.86, k + 0.98, u));
}

export function presenceOuverture(s: number) {
  return 1 - lisse(7, OUVERTURE_FIN, s);
}

export function presenceIndice(s: number) {
  return 1 - lisse(0, 15, s);
}

export function presenceCouches(s: number) {
  return lisse(COUCHES_DEBUT, COUCHES_DEBUT + 30, s) * (1 - lisse(VISITE_DEBUT - 30, VISITE_DEBUT, s));
}

/** Glissement des grandes lignes de texte (0 à 1). */
export function glisseCouches(s: number) {
  return lisse(COUCHES_DEBUT, VISITE_DEBUT, s);
}

/** Mini-carte : apparaît juste avant la visite. */
export function presenceCarte(s: number) {
  return lisse(VISITE_DEBUT - 18, VISITE_DEBUT, s);
}

export function presenceFin(c: Choregraphie, s: number) {
  return lisse(c.visiteFin + 7, c.visiteFin + 42, s);
}
