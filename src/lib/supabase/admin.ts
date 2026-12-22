import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Client Supabase avec la clé secrète : contourne les règles RLS.
 * Réservé aux actions serveur qui ont déjà vérifié le rôle (ex. inviter un membre).
 * Ne jamais l'importer dans un composant client.
 */
export function createAdminClient() {
  const cle = process.env.SUPABASE_SECRET_KEY;
  if (!cle) {
    throw new Error("Clé secrète Supabase manquante (SUPABASE_SECRET_KEY).");
  }
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, cle, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
