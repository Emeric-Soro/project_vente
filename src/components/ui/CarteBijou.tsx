import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeDisponibilite } from "./Badge";
import { CadreImage } from "./CadreImage";
import type { Database } from "@/types/database";

type Disponibilite = Database["public"]["Enums"]["disponibilite"];

const formatPrix = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

/**
 * Prix en francs CFA, ex. « 250 000 F CFA ».
 * Les espaces fines insécables du format français deviennent des espaces insécables
 * normales : plus lisibles en gras, et le prix ne se coupe jamais en fin de ligne.
 */
export function prixFcfa(montant: number) {
  return formatPrix.format(montant).replace(/\u202f/g, "\u00a0");
}

type CarteBijouProps = {
  href: string;
  nom: string;
  accroche?: string | null;
  prixXof?: number | null;
  disponibilite: Disponibilite;
  visuel: ReactNode;
  /** Numéro affiché en grand à côté du nom (1 → « 01 »). */
  numero?: number;
};

/**
 * Carte d’un bijou dans la collection : visuel en forme libre avec bloc décalé,
 * autocollant de disponibilité, grand numéro en contour, nom, prix doré.
 */
export function CarteBijou({ href, nom, accroche, prixXof, disponibilite, visuel, numero }: CarteBijouProps) {
  return (
    <Link href={href} className="group flex flex-col gap-5 focus-visible:outline-offset-8">
      <CadreImage
        survol
        surImage={
          <div className="absolute -top-2 -left-2">
            <BadgeDisponibilite disponibilite={disponibilite} autocollant />
          </div>
        }
      >
        {visuel}
      </CadreImage>
      <div className="flex gap-4 border-t-2 border-titre pt-4">
        {numero != null && (
          <span
            aria-hidden
            className="font-display text-[2.75rem] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_var(--titre)]"
          >
            {String(numero).padStart(2, "0")}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="font-display text-titre-3">{nom}</h3>
          {prixXof != null && (
            <p className="prix font-display text-[clamp(1.125rem,1rem+0.5vw,1.375rem)] leading-none text-prix">
              {prixFcfa(prixXof)}
            </p>
          )}
          {accroche && <p className="text-petit text-encre-legere">{accroche}</p>}
        </div>
      </div>
    </Link>
  );
}
