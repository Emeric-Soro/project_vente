"use client";

import { Bouton, LienBouton } from "@/components/ui/Bouton";

/** Erreur inattendue (ex. base de données injoignable). */
export default function ErreurSite({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="contenu" className="conteneur flex flex-1 flex-col items-start justify-center gap-6 py-24">
      <h1 className="font-display text-titre-1">Un souci de notre côté</h1>
      <p className="max-w-lg text-chapo text-encre-douce">La page n’a pas pu s’afficher. Réessayez dans un instant.</p>
      <div className="flex flex-wrap gap-3">
        <Bouton onClick={reset} taille="grand">
          Réessayer
        </Bouton>
        <LienBouton href="/" variante="secondaire" taille="grand">
          Accueil
        </LienBouton>
      </div>
    </main>
  );
}
