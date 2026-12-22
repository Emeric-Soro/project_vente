import Link from "next/link";
import { BasculeTheme } from "@/components/theme/BasculeTheme";
import { LienBouton } from "@/components/ui/Bouton";
import { MenuMobile } from "./MenuMobile";
import { NavPrincipale } from "./NavPrincipale";

/** En-tête collant des pages publiques. */
export function EnTeteSite() {
  return (
    // data-entete : l'accueil fait passer l'en-tête en Nuit quand la scène 3D sombre est dessous.
    <header
      data-entete
      className="sticky top-0 z-30 border-b border-trait bg-(--voile) backdrop-blur-md transition-colors duration-(--duree-moyenne)"
    >
      <div className="conteneur flex h-16 items-center gap-6 lg:h-20">
        <Link href="/" className="font-display text-[1.375rem] leading-none lg:text-[1.625rem]" aria-label="SOCKA, accueil">
          SOCKA
        </Link>
        <NavPrincipale className="hidden lg:block" />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <BasculeTheme />
          {/* cn() ne fusionne pas les classes : on masque le bouton par son conteneur. */}
          <span className="hidden sm:contents">
            <LienBouton href="/collection">Précommander</LienBouton>
          </span>
          <MenuMobile className="lg:hidden" />
        </div>
      </div>
    </header>
  );
}
