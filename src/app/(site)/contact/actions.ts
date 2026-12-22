"use server";

import { texte } from "@/lib/admin/formulaire";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type Sujet = Database["public"]["Enums"]["sujet_message"];

export type ChampsContact = {
  nom?: string;
  email?: string;
  telephone?: string;
  sujet?: string;
  bijou?: string;
  message?: string;
};

export type EtatContact = {
  envoye?: boolean;
  message?: string;
  erreurs?: Partial<Record<keyof ChampsContact, string>>;
  /** Valeurs saisies, renvoyées pour ne rien perdre en cas d'erreur. */
  valeurs?: ChampsContact;
};

const SUJETS: Sujet[] = ["bijou", "precommande", "collaboration", "autre"];
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const TELEPHONE = /^\+?[0-9 ().-]{6,25}$/;
const SLUG = /^[a-z0-9-]{1,80}$/;

const MERCI = "Merci, votre message est bien arrivé. Nous vous répondrons dès que possible.";

/**
 * Enregistre un message de la page Contact.
 * Les mêmes règles sont vérifiées par la base (contraintes et RLS) : le site ne fait que prévenir plus tôt.
 */
export async function envoyerMessage(_avant: EtatContact, formData: FormData): Promise<EtatContact> {
  // Piège à robots : ce champ est invisible pour les humains.
  if (texte(formData, "site_web")) return { envoye: true, message: MERCI };

  const valeurs: ChampsContact = {
    nom: texte(formData, "nom") ?? undefined,
    email: texte(formData, "email") ?? undefined,
    telephone: texte(formData, "telephone") ?? undefined,
    sujet: texte(formData, "sujet") ?? undefined,
    bijou: texte(formData, "bijou") ?? undefined,
    message: texte(formData, "message") ?? undefined,
  };
  const erreurs: EtatContact["erreurs"] = {};

  if (!valeurs.nom) erreurs.nom = "Indiquez votre nom.";
  else if (valeurs.nom.length > 120) erreurs.nom = "120 caractères au maximum.";

  if (valeurs.email && (valeurs.email.length > 254 || !EMAIL.test(valeurs.email)))
    erreurs.email = "Cette adresse e-mail ne semble pas valide.";
  if (valeurs.telephone && !TELEPHONE.test(valeurs.telephone))
    erreurs.telephone = "Ce numéro ne semble pas valide (chiffres, espaces et + seulement).";
  if (!valeurs.email && !valeurs.telephone)
    erreurs.email = "Laissez une adresse e-mail ou un numéro de téléphone pour qu’on puisse vous répondre.";

  const sujet = SUJETS.find((s) => s === valeurs.sujet);
  if (!sujet) erreurs.sujet = "Choisissez un sujet.";

  if (!valeurs.message || valeurs.message.length < 10) erreurs.message = "Votre message est un peu court (10 caractères minimum).";
  else if (valeurs.message.length > 4000) erreurs.message = "4 000 caractères au maximum.";

  if (Object.keys(erreurs).length > 0 || !sujet) {
    return { erreurs, valeurs, message: "Vérifiez les champs signalés." };
  }

  const supabase = await createClient();

  // Bijou concerné : seulement un bijou visible, retrouvé par son adresse.
  let bijouId: string | null = null;
  if (valeurs.bijou && SLUG.test(valeurs.bijou)) {
    const { data } = await supabase.from("bijoux").select("id").eq("slug", valeurs.bijou).maybeSingle();
    bijouId = data?.id ?? null;
  }

  const { error } = await supabase.from("messages").insert({
    nom: valeurs.nom!,
    email: valeurs.email ?? null,
    telephone: valeurs.telephone ?? null,
    sujet,
    bijou_id: bijouId,
    message: valeurs.message!,
  });

  if (error) {
    console.error("Message de contact non enregistré :", error.code, error.message);
    return {
      valeurs,
      message: "L’envoi n’a pas abouti. Réessayez dans un instant.",
    };
  }

  return { envoye: true, message: MERCI };
}
