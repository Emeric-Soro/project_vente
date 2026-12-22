"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { entier, messageErreurBase, texte, type EtatFormulaire } from "@/lib/admin/formulaire";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { SEAU_MEDIAS } from "@/lib/medias";
import { versSlug } from "@/lib/slug";

const nombre = (min: number) =>
  z
    .number()
    .int()
    .min(min)
    .nullable()
    .refine((n) => n === null || Number.isFinite(n), "Nombre invalide.");

const schemaBijou = z.object({
  nom: z.string().min(1, "Le nom est obligatoire.").max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets uniquement.")
    .max(80),
  type: z.enum(["collier", "bracelet", "chaine_cheville"]),
  accroche: z.string().max(280, "280 caractères maximum.").nullable(),
  description: z.string().max(5000).nullable(),
  prix_xof: nombre(1),
  exemplaires: nombre(0),
  plafond_precommandes: nombre(1),
  statut: z.enum(["brouillon", "bientot", "publie", "archive"]),
  disponibilite: z.enum(["en_stock", "precommande", "epuise"]),
  expedition_prevue: z.iso.date("Date invalide.").nullable(),
  ordre: z.number().int().min(0).max(999),
});

function lireBijou(formData: FormData) {
  const nom = texte(formData, "nom") ?? "";
  return schemaBijou.safeParse({
    nom,
    slug: texte(formData, "slug") ?? versSlug(nom),
    type: texte(formData, "type"),
    accroche: texte(formData, "accroche"),
    description: texte(formData, "description"),
    prix_xof: entier(formData, "prix_xof"),
    exemplaires: entier(formData, "exemplaires"),
    plafond_precommandes: entier(formData, "plafond_precommandes"),
    statut: texte(formData, "statut"),
    disponibilite: texte(formData, "disponibilite"),
    expedition_prevue: texte(formData, "expedition_prevue"),
    ordre: entier(formData, "ordre") ?? 0,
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

export async function creerBijou(_: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const lu = lireBijou(formData);
  if (!lu.success) return erreursChamps(lu.error);

  const { data, error } = await supabase.from("bijoux").insert(lu.data).select("id").single();
  if (error) {
    return error.code === "23505"
      ? { ok: false, message: "Cette adresse est déjà prise.", erreurs: { slug: "Déjà utilisée par un autre bijou." } }
      : { ok: false, message: messageErreurBase(error) };
  }
  revalidatePath("/admin/bijoux");
  redirect(`/admin/bijoux/${data.id}`);
}

export async function modifierBijou(id: string, _: EtatFormulaire, formData: FormData): Promise<EtatFormulaire> {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const lu = lireBijou(formData);
  if (!lu.success) return erreursChamps(lu.error);

  const { error } = await supabase.from("bijoux").update(lu.data).eq("id", id);
  if (error) {
    return error.code === "23505"
      ? { ok: false, message: "Cette adresse est déjà prise.", erreurs: { slug: "Déjà utilisée par un autre bijou." } }
      : { ok: false, message: messageErreurBase(error) };
  }
  revalidatePath("/admin/bijoux");
  revalidatePath(`/admin/bijoux/${id}`);
  return { ok: true, message: "Modifications enregistrées." };
}

export async function supprimerBijou(id: string) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const { data: medias } = await supabase.from("medias").select("chemin").eq("bijou_id", id);
  const { error } = await supabase.from("bijoux").delete().eq("id", id);
  if (error) throw new Error(messageErreurBase(error));
  if (medias?.length) {
    await supabase.storage.from(SEAU_MEDIAS).remove(medias.map((m) => m.chemin));
  }
  revalidatePath("/admin/bijoux");
  redirect("/admin/bijoux");
}

// Motifs placés sur la chaîne ------------------------------------

async function rpc(appel: PromiseLike<{ error: { code?: string; message: string } | null }>, bijouId: string) {
  const { error } = await appel;
  if (error) throw new Error(messageErreurBase(error));
  revalidatePath(`/admin/bijoux/${bijouId}`);
}

export async function ajouterMotif(bijouId: string, formData: FormData) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const motifId = z.uuid().safeParse(formData.get("motif"));
  if (!motifId.success) return;
  await rpc(supabase.rpc("ajouter_motif_place", { p_bijou: bijouId, p_motif: motifId.data }), bijouId);
}

export async function deplacerMotif(bijouId: string, placeId: string, sens: -1 | 1) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  await rpc(supabase.rpc("deplacer_motif_place", { p_id: placeId, p_sens: sens }), bijouId);
}

export async function retirerMotif(bijouId: string, placeId: string) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  await rpc(supabase.rpc("retirer_motif_place", { p_id: placeId }), bijouId);
}

export async function definirCentral(bijouId: string, placeId: string, central: boolean) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  await rpc(supabase.rpc("definir_motif_central", { p_id: placeId, p_central: central }), bijouId);
}
