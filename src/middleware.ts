import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Back-office uniquement : rafraîchit la session Supabase avant chaque page
 * (sans quoi les composants serveur ne peuvent pas réécrire les cookies),
 * et interdit la mise en cache et l'affichage dans un cadre.
 *
 * On garde l'ancien nom « middleware » (runtime Edge) plutôt que « proxy »
 * (Node.js) : sur Cloudflare, OpenNext ne prend en charge « proxy » qu'à titre expérimental.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([cle, valeur]) => response.headers.set(cle, valeur));
        },
      },
    },
  );

  // Vérifie le jeton et le renouvelle s'il a expiré.
  await supabase.auth.getClaims();

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
