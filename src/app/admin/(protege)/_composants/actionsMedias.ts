"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { messageErreurBase } from "@/lib/admin/formulaire";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { MOTIF_CHEMIN, SEAU_MEDIAS } from "@/lib/medias";

const schemaMedia = z.object({
  proprietaire: z.object({ type: z.enum(["bijou", "motif"]), id: z.uuid() }),
  type: z.enum(["photo", "photo_360", "macro", "video", "modele_3d"]),
  chemin: z.string().regex(MOTIF_CHEMIN),
  texteAlt: z.string().max(300),
  largeur: z.number().int().positive().max(20000).nullable(),
  hauteur: z.number().int().positive().max(20000).nullable(),
});

function pageDe(type: "bijou" | "motif", id: string) {
  return type === "bijou" ? `/admin/bijoux/${id}` : `/admin/motifs/${id}`;
}

/** Enregistre en base un fichier déjà envoyé dans le stockage par le navigateur. */
export async function enregistrerMedia(entree: z.input<typeof schemaMedia>): Promise<{ erreur?: string }> {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const lu = schemaMedia.safeParse(entree);
  if (!lu.success) return { erreur: "Fichier invalide." };

  const { proprietaire, type, chemin, texteAlt, largeur, hauteur } = lu.data;
  // Le fichier doit être rangé dans le dossier de son bijou ou de son motif.
  const attendu = `${proprietaire.type === "bijou" ? "bijoux" : "motifs"}/${proprietaire.id}/`;
  if (!chemin.startsWith(attendu)) return { erreur: "Fichier rangé au mauvais endroit." };

  const { error } = await supabase.from("medias").insert({
    bijou_id: proprietaire.type === "bijou" ? proprietaire.id : null,
    motif_id: proprietaire.type === "motif" ? proprietaire.id : null,
    type,
    chemin,
    texte_alt: texteAlt,
    largeur,
    hauteur,
  });
  if (error) return { erreur: messageErreurBase(error) };

  revalidatePath(pageDe(proprietaire.type, proprietaire.id));
  return {};
}

export async function modifierTexteAlt(mediaId: string, formData: FormData) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const alt = z.string().max(300).safeParse(String(formData.get("texteAlt") ?? "").trim());
  if (!alt.success) throw new Error("Description trop longue (300 caractères maximum).");

  const { data, error } = await supabase
    .from("medias")
    .update({ texte_alt: alt.data })
    .eq("id", mediaId)
    .select("bijou_id, motif_id")
    .single();
  if (error) throw new Error(messageErreurBase(error));
  revalidatePath(data.bijou_id ? pageDe("bijou", data.bijou_id) : pageDe("motif", data.motif_id!));
}

export async function supprimerMedia(mediaId: string) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const { data, error } = await supabase
    .from("medias")
    .delete()
    .eq("id", mediaId)
    .select("chemin, bijou_id, motif_id")
    .single();
  if (error) throw new Error(messageErreurBase(error));
  await supabase.storage.from(SEAU_MEDIAS).remove([data.chemin]);
  revalidatePath(data.bijou_id ? pageDe("bijou", data.bijou_id) : pageDe("motif", data.motif_id!));
}

/** Supprime un fichier envoyé dont l'enregistrement a échoué. */
export async function annulerEnvoi(chemin: string) {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  if (!MOTIF_CHEMIN.test(chemin)) return;
  await supabase.storage.from(SEAU_MEDIAS).remove([chemin]);
}
