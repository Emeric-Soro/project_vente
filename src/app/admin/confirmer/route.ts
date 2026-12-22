import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TYPES_ACCEPTES: EmailOtpType[] = ["invite", "recovery"];

/** Lien reçu par e-mail (invitation ou mot de passe oublié) : ouvre la session puis fait choisir un mot de passe. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && type && TYPES_ACCEPTES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      return NextResponse.redirect(new URL("/admin/mot-de-passe", request.url));
    }
  }

  return NextResponse.redirect(new URL("/admin/connexion?erreur=lien", request.url));
}
