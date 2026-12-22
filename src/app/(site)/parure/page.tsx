import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { BlocAVenir } from "@/components/site/BlocAVenir";
import { Pastille } from "@/components/site/Pastille";
import { TitrePage } from "@/components/site/TitrePage";
import { VisuelBijou } from "@/components/site/VisuelBijou";
import { LienBouton } from "@/components/ui/Bouton";
import { CadreImage } from "@/components/ui/CadreImage";
import { Surtitre } from "@/components/ui/Surtitre";
import { LIBELLES_TYPE, TEXTES } from "@/contenus/site";
import { listerBijouxDetailles, type BijouDetaille, type Motif } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "La parure",
  description: TEXTES.parure.chapo,
};

type MotifCompte = { motif: Motif; nombre: number };

/** Motifs d'un bijou, regroupés (ex. « Fleur ×2 »), dans l'ordre de la chaîne. */
function regrouper(bijou: BijouDetaille): MotifCompte[] {
  const parId = new Map<string, MotifCompte>();
  for (const { motif } of bijou.motifs) {
    const deja = parId.get(motif.id);
    if (deja) deja.nombre += 1;
    else parId.set(motif.id, { motif, nombre: 1 });
  }
  return [...parId.values()];
}

export default async function Parure() {
  const bijoux = await listerBijouxDetailles();
  const avecMotifs = bijoux.filter((b) => b.motifs.length > 0);

  // Breloques présentes sur toutes les pièces dont les motifs sont connus.
  const groupes = avecMotifs.map(regrouper);
  const communs =
    groupes.length >= 2
      ? groupes[0].filter(({ motif }) => groupes.every((g) => g.some((x) => x.motif.id === motif.id)))
      : [];
  const idsCommuns = new Set(communs.map((c) => c.motif.id));

  return (
    <main id="contenu" className="conteneur flex flex-col gap-20 pb-20">
      <TitrePage surtitre="Ensemble" titre="La parure" chapo={TEXTES.parure.chapo} />

      {/* Les pièces, côte à côte */}
      <ul className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-4">
        {bijoux.map((b, i) => (
          <Fragment key={b.id}>
            {i > 0 && (
              <li aria-hidden className="font-display text-titre-1 text-or md:self-center">
                +
              </li>
            )}
            <li className="au-defilement w-full max-w-xs md:max-w-none md:flex-1">
              <Link href={`/bijoux/${b.slug}`} className="group flex flex-col gap-4">
                <CadreImage survol format="aspect-square">
                  <VisuelBijou media={b.medias.find((m) => m.type === "photo") ?? null} nom={b.nom} />
                </CadreImage>
                <span className="flex flex-col gap-1">
                  <span className="text-surtitre font-semibold text-or-texte uppercase">{LIBELLES_TYPE[b.type]}</span>
                  <span className="font-display text-titre-3">{b.nom}</span>
                </span>
              </Link>
            </li>
          </Fragment>
        ))}
      </ul>

      {/* Ce qu'elles partagent */}
      {communs.length > 0 && (
        <section className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16" aria-labelledby="titre-communs">
          <div className="au-defilement flex flex-col gap-4">
            <p className="flex items-baseline gap-3">
              <span className="font-display text-[clamp(5rem,4rem+6vw,9rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_var(--or)]">
                {communs.length}
              </span>
              <span className="text-surtitre font-semibold text-or-texte uppercase">breloques en commun</span>
            </p>
            <h2 id="titre-communs" className="font-display text-titre-2">
              Ce qu’elles partagent
            </h2>
            <p className="text-encre-douce">
              Ces breloques se retrouvent sur {new Intl.ListFormat("fr", { type: "conjunction" }).format(avecMotifs.map((b) => b.nom))}.
            </p>
          </div>
          <div className="au-defilement flex flex-col gap-8">
            <ul className="flex flex-wrap gap-2.5">
              {communs.map(({ motif }) => (
                <li
                  key={motif.id}
                  className="inline-flex items-center gap-2.5 rounded-full border border-trait bg-surface py-2 pr-4 pl-3 text-petit font-semibold"
                >
                  <Pastille couleur={motif.couleur} />
                  {motif.nom}
                </li>
              ))}
            </ul>
            <div className="grid gap-4 sm:grid-cols-2">
              {bijoux.map((b) => {
                const propres = regrouper(b).filter((c) => !idsCommuns.has(c.motif.id));
                return (
                  <div key={b.id} className="flex flex-col gap-3 rounded-[1.25rem] bg-surface-2 p-5">
                    <Surtitre>Seulement sur {b.nom}</Surtitre>
                    {b.motifs.length === 0 ? (
                      <p className="text-petit text-encre-legere">Breloques bientôt dévoilées.</p>
                    ) : propres.length === 0 ? (
                      <p className="text-petit text-encre-legere">Aucune : toutes ses breloques sont communes.</p>
                    ) : (
                      <ul className="flex flex-wrap gap-2">
                        {propres.map(({ motif, nombre }) => (
                          <li key={motif.id} className="inline-flex items-center gap-2 text-petit font-semibold">
                            <Pastille couleur={motif.couleur} className="size-3.5" />
                            {motif.nom}
                            {nombre > 1 && <span className="text-encre-legere">×{nombre}</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Prix de la parure */}
      <section className="au-defilement grid items-center gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <BlocAVenir titre="Prix de la parure complète">{TEXTES.parure.prix}</BlocAVenir>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <LienBouton href="/collection" taille="grand">
            Voir chaque pièce
          </LienBouton>
          <LienBouton href="/contact" variante="secondaire" taille="grand">
            Poser une question
          </LienBouton>
        </div>
      </section>
    </main>
  );
}
