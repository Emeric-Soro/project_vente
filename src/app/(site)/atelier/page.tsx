import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Affiche } from "@/components/graffiti/Affiche";
import { Eclaboussure } from "@/components/graffiti/Eclaboussure";
import { FiltresGraffiti } from "@/components/graffiti/FiltresGraffiti";
import { ObservateurGraffiti } from "@/components/graffiti/ObservateurGraffiti";
import { policeTag } from "@/components/graffiti/police";
import { RubanCroise } from "@/components/graffiti/RubanCroise";
import { Scotch } from "@/components/graffiti/Scotch";
import { StickerBonjour, StickerPilule, StickerRond } from "@/components/graffiti/Stickers";
import { Tag } from "@/components/graffiti/Tag";
import { TitreBombe } from "@/components/graffiti/TitreBombe";
import { TraitMarqueur } from "@/components/graffiti/TraitMarqueur";
import { VisuelBijou } from "@/components/site/VisuelBijou";
import { LienBouton } from "@/components/ui/Bouton";
import { Surtitre } from "@/components/ui/Surtitre";
import { LIBELLES_TYPE, TEXTES } from "@/contenus/site";
import { listerBijoux } from "@/lib/catalogue";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "L’atelier",
  description: TEXTES.atelier.chapo,
};

/** Papier et inclinaison de chaque affiche du mur : variés, mais toujours dans le même rythme. */
const PAPIERS = ["creme", "kraft", "blanc", "creme", "kraft"] as const;
const ROTATIONS = [-2.2, 1.6, -1.1, 2, -1.6];
const ROTATIONS_PHOTOS = [-3, 2.5, -1.5];
const TAILLE_TITRE_SECTION = "clamp(2.25rem, 1.2rem + 4.6vw, 5.5rem)";

/*
 * Page Atelier en style street graffiti (Eméric, 22/12) : mur d'entrée tagué, rubans croisés,
 * mur sombre couvert d'affiches, photos des pièces scotchées. Les textes restent provisoires
 * (src/contenus/site.ts) tant que le client n'a pas écrit l'histoire de SOCKA.
 */
export default async function Atelier() {
  const t = TEXTES.atelier;
  const bijoux = await listerBijoux();

  return (
    <main id="contenu" className="flex flex-col">
      <FiltresGraffiti />

      {/* Mur d'entrée : titre peint à la bombe, signature, stickers. */}
      <section className="mur-clair relative isolate overflow-hidden">
        <Eclaboussure graine="atelier-haut" retard={650} opacite={0.55} className="absolute -top-20 right-[1%] -z-10 w-72 text-or sm:w-[26rem]" />
        <Eclaboussure graine="atelier-bas" retard={850} opacite={0.4} className="absolute -bottom-14 -left-16 -z-10 w-52 text-or sm:w-72" />

        <div className="conteneur relative flex flex-col gap-8 pt-10 pb-16 sm:pt-16 lg:pb-24">
          <Surtitre className="animate-apparition">{t.surtitre}</Surtitre>

          {/* « L’ATELIER » mesure 6,4 fois sa taille de police : on le fait tenir dans la largeur, signature comprise. */}
          <div className="@container">
            <div className="relative w-fit max-w-full">
              <TitreBombe
                as="h1"
                texte="L’atelier"
                declenchement="chargement"
                retard={150}
                className="leading-[0.95]"
                style={{ fontSize: "min(11rem, calc(100cqi / 7.1))" }}
              />
              <Tag retard={1050} className="absolute -top-[0.62em] -right-[0.1em] -rotate-[9deg] text-[clamp(2.2rem,1.2rem+4vw,5rem)]">
                {t.signature}
              </Tag>
            </div>
          </div>

          <div className="mt-[clamp(2rem,1rem+5vw,6rem)] grid items-center gap-12 lg:grid-cols-12">
            <p className="animate-apparition max-w-xl text-chapo text-encre-douce [animation-delay:1.1s] lg:col-span-6">{t.chapo}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-9 lg:col-span-6 lg:col-start-7 lg:justify-end">
              <StickerRond
                id="sticker-atelier"
                texte={t.stickerRond}
                rotation={-10}
                retard={1250}
                className="[--taille:6.5rem] sm:[--taille:8rem]"
              />
              <StickerBonjour nom={t.signature} rotation={6} retard={1400} />
              <div className="flex flex-col items-start gap-5">
                <StickerPilule texte={t.stickers[0]} teinte="or" rotation={-7} retard={1550} />
                <StickerPilule texte={t.stickers[1]} teinte="brun" rotation={4} retard={1650} />
              </div>
            </div>
          </div>
        </div>
        <TraitMarqueur
          forme="fleche"
          declenchement="chargement"
          retard={1800}
          className="absolute bottom-2 left-[44%] hidden h-32 w-26 lg:block"
        />
      </section>

      <RubanCroise motsA={t.ruban} motsB={Object.values(LIBELLES_TYPE)} />

      {/* Mur sombre couvert d'affiches : ce que la page racontera (textes à venir). */}
      <section data-theme="nuit" aria-labelledby="titre-mur" className="mur-sombre relative isolate overflow-hidden">
        <Tag
          declenchement="defilement"
          className="absolute -top-4 right-[-3%] -z-10 -rotate-12 text-[clamp(6rem,3rem+14vw,16rem)] opacity-[0.13]"
        >
          {t.signature}
        </Tag>
        <Tag
          declenchement="defilement"
          retard={250}
          className="absolute bottom-[3%] left-[-1%] -z-10 rotate-[4deg] text-[clamp(3rem,1.5rem+6vw,8rem)] text-encre opacity-[0.07]"
        >
          {t.stickers[0]}
        </Tag>
        <Eclaboussure graine="mur" declenchement="defilement" opacite={0.3} className="absolute top-[30%] left-[40%] -z-10 w-48 text-or" />

        <div className="conteneur flex flex-col gap-16 py-20 sm:py-24 lg:py-28">
          <header className="flex max-w-3xl flex-col gap-6">
            <TitreBombe
              as="h2"
              id="titre-mur"
              texte={t.murTitre}
              longueurMax={0.55}
              className="leading-none"
              style={{ fontSize: TAILLE_TITRE_SECTION }}
            />
            <p className="max-w-2xl text-chapo text-encre-douce">{t.murTexte}</p>
          </header>

          <ol className="grille-decalee grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
            {t.chapitres.map((c, i) => (
              <li key={c.titre}>
                <Affiche numero={i + 1} titre={c.titre} aVenir={c.aVenir} papier={PAPIERS[i]} rotation={ROTATIONS[i]} rang={i % 3} />
              </li>
            ))}
            <li aria-hidden className="flex min-h-40 items-center justify-center">
              <Tag declenchement="defilement" retard={400} className="-rotate-6 text-[clamp(3rem,2rem+4vw,5.5rem)]">
                {t.aSuivre}
              </Tag>
            </li>
          </ol>
        </div>
      </section>

      {/* Les pièces : photos scotchées, chacune mène à sa fiche. */}
      <section aria-labelledby="titre-pieces" className="mur-clair relative isolate overflow-hidden">
        <Eclaboussure graine="pieces" declenchement="defilement" opacite={0.5} className="absolute top-8 right-[6%] -z-10 w-44 text-or sm:w-60" />

        <div className="conteneur flex flex-col gap-14 py-20 sm:py-24">
          <header className="flex flex-col gap-5">
            <TitreBombe as="h2" id="titre-pieces" texte={t.piecesTitre} className="leading-none" style={{ fontSize: TAILLE_TITRE_SECTION }} />
            <p className="max-w-xl text-chapo text-encre-douce">{t.piecesTexte}</p>
          </header>

          <ul className="flex flex-wrap justify-center gap-x-12 gap-y-16 sm:justify-start lg:gap-x-16">
            {bijoux.map((b, i) => (
              <li
                key={b.id}
                data-graffiti=""
                className="polaroid w-[min(18rem,78vw)] sm:w-64 lg:w-72"
                style={{ "--rotation": `${ROTATIONS_PHOTOS[i % ROTATIONS_PHOTOS.length]}deg`, "--rang": i } as CSSProperties}
              >
                <Link href={`/bijoux/${b.slug}`} data-theme="ecrin" className="polaroid-carte">
                  <Scotch className="polaroid-scotch" />
                  <span className="polaroid-photo">
                    <VisuelBijou media={b.visuel} nom={b.nom} />
                  </span>
                  <span className={cn(policeTag.className, "polaroid-legende")}>{b.nom}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <span className="relative inline-flex">
              <LienBouton href="/collection" taille="grand">
                Voir la collection
              </LienBouton>
              <TraitMarqueur forme="cercle" retard={250} className="pointer-events-none absolute -top-4 -left-7 h-[calc(100%+2rem)] w-[calc(100%+3.5rem)]" />
            </span>
            <LienBouton href="/contact" variante="secondaire" taille="grand">
              Nous écrire
            </LienBouton>
          </div>
        </div>
      </section>

      <ObservateurGraffiti />
    </main>
  );
}
