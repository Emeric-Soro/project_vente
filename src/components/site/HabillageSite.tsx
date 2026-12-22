import type { ReactNode } from "react";
import { BandeauTest } from "./BandeauTest";
import { EnTeteSite } from "./EnTeteSite";
import { PiedDePage } from "./PiedDePage";

/** Habillage commun des pages publiques : lien d'évitement, bandeau de test, en-tête, pied de page. */
export function HabillageSite({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sur-accent"
      >
        Aller au contenu
      </a>
      <BandeauTest />
      <EnTeteSite />
      {children}
      <PiedDePage />
    </>
  );
}
