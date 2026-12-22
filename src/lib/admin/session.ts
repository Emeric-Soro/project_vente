import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type RoleEquipe = Database["public"]["Enums"]["role_equipe"];

export const LIBELLES_ROLE: Record<RoleEquipe, string> = {
  proprietaire: "Propriétaire",
  redacteur: "Rédacteur",
  vendeur: "Vendeur",
};

/** Rôles qui peuvent modifier bijoux, motifs et médias. */
export const ROLES_CATALOGUE: RoleEquipe[] = ["proprietaire", "redacteur"];

/** Accepte seulement une adresse interne au back-office (évite les redirections vers un autre site). */
export function suiteSure(suite: unknown, defaut = "/admin") {
  return typeof suite === "string" && /^\/admin(\/[a-z0-9\-/]*)?$/.test(suite) ? suite : defaut;
}

/** Session de la requête : utilisateur vérifié auprès de Supabase et niveau d'authentification. */
export const lireSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: niveau } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return {
    supabase,
    user,
    // aal2 = mot de passe + code de l'application d'authentification.
    doubleAuthFaite: niveau?.currentLevel === "aal2",
    doubleAuthActivee: niveau?.nextLevel === "aal2",
  };
});

/** Exige un utilisateur connecté (mot de passe seul suffit). */
export async function exigerConnexion() {
  const session = await lireSession();
  if (!session) redirect("/admin/connexion");
  return session;
}

/** Exige un membre de l'équipe passé par la double authentification. */
export const exigerEquipe = cache(async () => {
  const session = await exigerConnexion();
  if (!session.doubleAuthFaite) {
    redirect(session.doubleAuthActivee ? "/admin/securite/verifier" : "/admin/securite/activer");
  }

  const { data: membre } = await session.supabase
    .from("equipe")
    .select("role, nom, email")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (!membre) redirect("/admin/acces-refuse");

  return { ...session, membre };
});

/** Exige l'un des rôles donnés ; sinon retour au tableau de bord. */
export async function exigerRole(roles: RoleEquipe[]) {
  const equipe = await exigerEquipe();
  if (!roles.includes(equipe.membre.role)) redirect("/admin");
  return equipe;
}
