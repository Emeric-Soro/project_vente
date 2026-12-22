import type { Database } from "@/types/database";

type Enums = Database["public"]["Enums"];

export const TYPES_BIJOU: { valeur: Enums["type_bijou"]; libelle: string }[] = [
  { valeur: "collier", libelle: "Collier" },
  { valeur: "bracelet", libelle: "Bracelet" },
  { valeur: "chaine_cheville", libelle: "Chaîne de cheville" },
];

export const STATUTS: { valeur: Enums["statut_publication"]; libelle: string }[] = [
  { valeur: "brouillon", libelle: "Brouillon (invisible)" },
  { valeur: "bientot", libelle: "Bientôt (page d'attente)" },
  { valeur: "publie", libelle: "Publié" },
  { valeur: "archive", libelle: "Archivé (retiré)" },
];

export const DISPONIBILITES: { valeur: Enums["disponibilite"]; libelle: string }[] = [
  { valeur: "precommande", libelle: "Précommande" },
  { valeur: "en_stock", libelle: "En stock" },
  { valeur: "epuise", libelle: "Épuisé" },
];

export const libelle = <T extends string>(liste: { valeur: T; libelle: string }[], valeur: T) =>
  liste.find((x) => x.valeur === valeur)?.libelle.replace(/ \(.*\)$/, "") ?? valeur;
