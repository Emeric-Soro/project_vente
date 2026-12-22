/** Réponse d'une action de formulaire du back-office. */
export type EtatFormulaire = {
  ok?: boolean;
  message?: string;
  erreurs?: Record<string, string>;
};

export const ETAT_INITIAL: EtatFormulaire = {};

/** Texte d'un champ, sans espaces autour ; null s'il est vide. */
export function texte(formData: FormData, nom: string): string | null {
  const v = formData.get(nom);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

/** Nombre entier saisi librement (« 185 000 » → 185000) ; null si vide, NaN si invalide. */
export function entier(formData: FormData, nom: string): number | null {
  const t = texte(formData, nom);
  if (t === null) return null;
  const chiffres = t.replace(/[\s\u00a0\u202f.]/g, "");
  return /^\d+$/.test(chiffres) ? Number(chiffres) : Number.NaN;
}

/** Message lisible pour une erreur PostgreSQL / Supabase. */
export function messageErreurBase(erreur: { code?: string; message: string }): string {
  switch (erreur.code) {
    case "23505":
      return "Cette valeur existe déjà (adresse ou position en double).";
    case "23503":
      return "Impossible : cet élément est encore utilisé ailleurs.";
    case "23514":
      return "Une valeur ne respecte pas les règles (vérifiez les nombres et les dates).";
    case "42501":
      return "Vous n'avez pas les droits pour cette action.";
    case "P0001":
      return erreur.message;
    default:
      return "L'enregistrement a échoué. Réessayez, et si ça continue, prévenez l'administrateur.";
  }
}
