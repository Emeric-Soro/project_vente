"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { exigerEquipe } from "@/lib/admin/session";

const schema = z.object({ id: z.uuid(), traite: z.enum(["oui", "non"]) });

/** Marque un message comme traité, ou le remet « à traiter ». Tous les rôles de l'équipe. */
export async function marquerMessage(formData: FormData) {
  const { supabase } = await exigerEquipe();
  const lu = schema.safeParse({ id: formData.get("id"), traite: formData.get("traite") });
  if (!lu.success) return;

  const traite = lu.data.traite === "oui";
  const { error } = await supabase
    .from("messages")
    .update({ traite, traite_le: traite ? new Date().toISOString() : null })
    .eq("id", lu.data.id);
  if (error) throw new Error("Le message n’a pas pu être mis à jour.");

  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
