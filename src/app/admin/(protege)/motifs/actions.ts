"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { messageErreurBase, texte, type EtatFormulaire } from "@/lib/admin/formulaire";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { SEAU_MEDIAS } from "@/lib/medias";
import { versSlug } from "@/lib/slug";

const schemaMotif = z.object({
  nom: z.string().min(1, "Le nom est obligatoire.").max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets uniquement.")
    .max(80),
  accroche: z.string().max(280, "280 caractères maximum.").nullable(),
  histoire: z.string().max(10000).nullable(),
  materiaux: z.string().max(300).nullable(),
  couleur: z
    .string()
    .regex(/^#[0-9a-f]{6}$/, "Couleur au format #rrggbb.")
    .nullable(),
  statut: z.enum(["brouillon", "bientot", "publie", "archive"]),
});

function lireMotif(formData: FormData) {
  const nom = texte(formData, "nom") ?? "";
  return schemaMotif.safeParse({
    nom,
    slug: texte(formData, "slug") ?? versSlug(nom),
    accroche: texte(formData, "accroche"),
    histoire: texte(formData, "histoire"),
    materiaux: texte(formData, "materiaux"),
    couleur: texte(formData, "couleur")?.toLowerCase() ?? null,
    statut: texte(formData, "statut"),
  });
}

function erreursChamps(erreur: z.ZodError): EtatFormulaire {
  const erreurs: Record<string, string> = {};
  for (const i of erreur.issues) {
    const cle = String(i.path[0] ?? "");
    erreurs[cle] ??= i.code === "invalid_type" ? "Valeur invalide." : i.message;
  }
  return { ok: false, message: "Corrigez les champs signalés.", erreurs };
}

const slugPris: EtatFormulaire = {
  ok: false,
  message: "Cette adresse est déjà prise.",
  erreurs: { slug: "Déjà utilisée par un autre motif." },
};

export async function creerMotif(_: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const lu = lireMotif(formData);
  if (!lu.success) return erreursChamps(lu.error);

  const { data, error } = await supabase.from("motifs").insert(lu.data).select("id").single();
  if (error) return error.code === "23505" ? slugPris : { ok: false, message: messageErreurBase(error) };
  revalidatePath("/admin/motifs");
  redirect(`/admin/motifs/${data.id}`);
}

export async function modifierMotif(id: string, _: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const lu = lireMotif(formData);
  if (!lu.success) return erreursChamps(lu.error);

  const { error } = await supabase.from("motifs").update(lu.data).eq("id", id);
  if (error) return error.code === "23505" ? slugPris : { ok: false, message: messageErreurBase(error) };
  revalidatePath("/admin/motifs");
  revalidatePath(`/admin/motifs/${id}`);
  return { ok: true, message: "Modifications enregistrées." };
}

export async function supprimerMotif(id: string) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const { count } = await supabase.from("bijou_motifs").select("id", { count: "exact", head: true }).eq("motif_id", id);
  if (count) {
    throw new Error("Ce motif est encore placé sur un bijou. Retirez-le de la chaîne avant de le supprimer.");
  }
  const { data: medias } = await supabase.from("medias").select("chemin").eq("motif_id", id);
  const { error } = await supabase.from("motifs").delete().eq("id", id);
  if (error) throw new Error(messageErreurBase(error));
  if (medias?.length) {
    await supabase.storage.from(SEAU_MEDIAS).remove(medias.map((m) => m.chemin));
  }
  revalidatePath("/admin/motifs");
  redirect("/admin/motifs");
}
