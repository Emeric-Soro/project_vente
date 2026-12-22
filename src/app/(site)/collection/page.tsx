import type { Metadata } from "next";
import Link from "next/link";
import { TitrePage } from "@/components/site/TitrePage";
import { VisuelBijou } from "@/components/site/VisuelBijou";
import { CarteBijou } from "@/components/ui/CarteBijou";
import { TEXTES } from "@/contenus/site";
import { listerBijoux } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Collection",
  description: TEXTES.collection.chapo,
};

export default async function Collection() {
  const bijoux = await listerBijoux();

  return (
    <main id="contenu" className="conteneur flex flex-col gap-14 pb-20">
      <TitrePage surtitre={`${bijoux.length} pièce${bijoux.length > 1 ? "s" : ""}`} titre="La collection" chapo={TEXTES.collection.chapo} />

      <ul className="grille-decalee grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {bijoux.map((b, i) => (
          <li key={b.id} className="au-defilement">
            <CarteBijou
              href={`/bijoux/${b.slug}`}
              nom={b.nom}
              accroche={b.accroche}
              prixXof={b.statut === "publie" ? b.prix_xof : null}
              disponibilite={b.disponibilite}
              numero={i + 1}
              visuel={<VisuelBijou media={b.visuel} nom={b.nom} />}
            />
          </li>
        ))}
        {bijoux.length > 1 && (
          <li className="au-defilement">
            <Link
              href="/parure"
              className="group flex h-full min-h-72 flex-col justify-between gap-8 rounded-[2rem] bg-titre p-7 text-fond transition-transform duration-(--duree-moyenne) ease-ecrin hover:-rotate-1"
            >
              <span className="self-start rounded-full border-2 border-fond px-3 py-1 text-surtitre font-semibold uppercase">
                Ensemble
              </span>
              <span className="flex flex-col gap-3">
                <span className="font-display text-titre-1 text-fond">La parure</span>
                <span className="text-petit opacity-80">Les {bijoux.length} pièces, pensées pour se porter ensemble.</span>
                <span aria-hidden className="text-titre-2 transition-transform duration-(--duree-courte) group-hover:translate-x-2">
                  →
                </span>
              </span>
            </Link>
          </li>
        )}
      </ul>
    </main>
  );
}
