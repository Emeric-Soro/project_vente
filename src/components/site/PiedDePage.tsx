import Link from "next/link";
import { NAVIGATION, SITE, TEXTES } from "@/contenus/site";
import { Surtitre } from "@/components/ui/Surtitre";

const classeLien = "text-petit text-encre-douce hover:text-encre underline-offset-4 hover:underline";

/** Pied de page : liens, contact, grand logo en contour. */
export function PiedDePage() {
  const annee = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t-2 border-titre">
      <div className="conteneur grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <p className="font-display text-titre-2">SOCKA</p>
          <p className="max-w-xs text-petit text-encre-douce">{TEXTES.accueil.accroche}</p>
        </div>
        <nav aria-label="Pied de page" className="flex flex-col gap-3">
          <Surtitre>Explorer</Surtitre>
          <ul className="flex flex-col gap-2">
            <li>
              <Link href="/" className={classeLien}>
                Accueil
              </Link>
            </li>
            {NAVIGATION.map((lien) => (
              <li key={lien.href}>
                <Link href={lien.href} className={classeLien}>
                  {lien.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-3">
          <Surtitre>Nous écrire</Surtitre>
          <ul className="flex flex-col gap-2">
            <li>
              <Link href="/contact" className={classeLien}>
                Formulaire de contact
              </Link>
            </li>
            {SITE.whatsapp && (
              <li>
                <a href={`https://wa.me/${SITE.whatsapp}`} className={classeLien} rel="noopener noreferrer" target="_blank">
                  WhatsApp
                </a>
              </li>
            )}
            {SITE.instagram && (
              <li>
                <a
                  href={`https://www.instagram.com/${SITE.instagram}/`}
                  className={classeLien}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Grand logo en contour, coupé par le bas : signature street. Sa taille suit la largeur du conteneur. */}
      <div aria-hidden className="conteneur overflow-hidden">
        <div className="@container">
          <p className="-mb-[0.17em] font-display text-[19.5cqi] leading-[0.8] whitespace-nowrap text-transparent [-webkit-text-stroke:1.5px_var(--titre)] select-none">
            SOCKA
          </p>
        </div>
      </div>

      <div className="border-t border-trait">
        <div className="conteneur flex flex-wrap justify-between gap-x-6 gap-y-2 py-5 text-[0.75rem] text-encre-legere">
          <p>© {annee} SOCKA</p>
          <p>Mentions légales, conditions de vente et confidentialité : bientôt</p>
        </div>
      </div>
    </footer>
  );
}
