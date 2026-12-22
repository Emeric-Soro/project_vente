"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { messageErreurBase, texte, type EtatFormulaire } from "@/lib/admin/formulaire";
import { exigerRole } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";

const roles = z.enum(["proprietaire", "redacteur", "vendeur"]);

const schemaInvitation = z.object({
  email: z.email("Adresse e-mail invalide.").max(254),
  nom: z.string().max(120).nullable(),
  role: roles,
});

export async function inviterMembre(_: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerRole(["proprietaire"]);
  const lu = schemaInvitation.safeParse({
    email: texte(formData, "email")?.toLowerCase(),
    nom: texte(formData, "nom"),
    role: texte(formData, "role"),
  });
  if (!lu.success) {
    return { ok: false, message: "Vérifiez l'adresse e-mail et le rôle.", erreurs: { email: lu.error.issues[0]?.message ?? "" } };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { ok: false, message: "La clé secrète Supabase n'est pas configurée sur le serveur." };
  }

  const { data, error } = await admin.auth.admin.inviteUserByEmail(lu.data.email, {
    data: { nom: lu.data.nom },
  });
  if (error || !data.user) {
    return {
      ok: false,
      message:
        error?.code === "email_exists"
          ? "Un compte existe déjà avec cette adresse."
          : error?.status === 429
            ? "Trop d'e-mails envoyés. Réessayez dans une heure."
            : "L'invitation n'a pas pu être envoyée.",
    };
  }

  // Ajout dans l'équipe avec la session du propriétaire : la base revérifie son rôle.
  const { error: erreurEquipe } = await supabase.from("equipe").insert({
    user_id: data.user.id,
    email: lu.data.email,
    nom: lu.data.nom,
    role: lu.data.role,
  });
  if (erreurEquipe) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, message: messageErreurBase(erreurEquipe) };
  }

  revalidatePath("/admin/equipe");
  return { ok: true, message: `Invitation envoyée à ${lu.data.email}.` };
}

/** Vérifie que la personne visée fait partie de l'équipe et n'est pas soi-même. */
async function membreVise(userId: string) {
  const equipe = await exigerRole(["proprietaire"]);
  if (!z.uuid().safeParse(userId).success) throw new Error("Membre introuvable.");
  if (userId === equipe.user.id) throw new Error("Cette action ne s'applique pas à votre propre compte.");
  const { data } = await equipe.supabase.from("equipe").select("user_id").eq("user_id", userId).maybeSingle();
  if (!data) throw new Error("Membre introuvable.");
  return equipe;
}

export async function changerRole(userId: string, formData: FormData) {
  const { supabase } = await membreVise(userId);
  const role = roles.safeParse(formData.get("role"));
  if (!role.success) throw new Error("Rôle invalide.");
  const { error } = await supabase.from("equipe").update({ role: role.data }).eq("user_id", userId);
  if (error) throw new Error(messageErreurBase(error));
  revalidatePath("/admin/equipe");
}

export async function retirerMembre(userId: string) {
  await membreVise(userId);
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) throw new Error("Le compte n'a pas pu être supprimé.");
  revalidatePath("/admin/equipe");
}

/** Téléphone perdu : supprime la double authentification ; la personne la réactivera à sa prochaine connexion. */
export async function reinitialiserDoubleAuth(userId: string) {
  await membreVise(userId);
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });
  if (error) throw new Error("Lecture de la double authentification impossible.");
  for (const facteur of data.factors) {
    await admin.auth.admin.mfa.deleteFactor({ userId, id: facteur.id });
  }
  revalidatePath("/admin/equipe");
}
