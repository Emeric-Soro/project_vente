import { SceneAccueil } from "@/components/scene/SceneAccueil";
import { couleurSure, type PieceScene } from "@/components/scene/types";
import { Defilant } from "@/components/site/Defilant";
import { HabillageSite } from "@/components/site/HabillageSite";
import { Pastille } from "@/components/site/Pastille";
import { VisuelBijou } from "@/components/site/VisuelBijou";
import { LienBouton } from "@/components/ui/Bouton";
import { CarteBijou } from "@/components/ui/CarteBijou";
import { Surtitre } from "@/components/ui/Surtitre";
import { TEXTES } from "@/contenus/site";
import { listerBijouxDetailles, listerMotifs, type BijouDetaille } from "@/lib/catalogue";

const ETAPES = [
  {
    titre: "Choisissez",
    texte:
      "Le collier, le bracelet, la chaîne de cheville, ou la parure complète.",
  },
  {
    titre: "Payez en ligne",
    texte:
      "Paiement intégral via CinetPay : Wave, mobile money ou carte bancaire.",
  },
  {
    titre: "Recevez",
    texte: "Votre bijou arrive à la date de livraison annoncée sur sa page.",
  },
];

/** Ce que la scène 3D reçoit d'un bijou : ses breloques dans l'ordre de la chaîne et son modèle 3D s'il y en a un. */
function versPieceScene(b: BijouDetaille): PieceScene {
  return {
    slug: b.slug,
    nom: b.nom,
    type: b.type,
    accroche: b.accroche,
    bientot: b.statut === "bientot",
    modele: b.medias.find((m) => m.type === "modele_3d")?.url ?? null,
    breloques: [...b.motifs]
      .sort((x, y) => x.position - y.position)
      .map((mp) => ({
        cle: `${mp.position}-${mp.motif.slug}`,
        position: mp.position,
        estCentral: mp.estCentral,
        slug: mp.motif.slug,
        nom: mp.motif.nom,
        couleur: couleurSure(mp.motif.couleur),
        accroche: mp.motif.accroche,
        histoire: mp.motif.histoire,
        materiaux: mp.motif.materiaux,
      })),
  };
}

/*
 * L'accueil reste à la racine de app/ (et non dans (site)/) : il pose lui-même l'habillage
 * des pages publiques avec HabillageSite.
 */
export default async function Accueil() {
  const [bijoux, motifs] = await Promise.all([listerBijouxDetailles(), listerMotifs()]);
  const cartes = bijoux.map((b) => ({ ...b, visuel: b.medias.find((m) => m.type === "photo") ?? null }));
  const vedette = cartes.find((b) => b.visuel);

  const pieces = bijoux.map(versPieceScene);
  const enTroisD = pieces.filter((p) => p.breloques.length > 0 || p.modele);
  const aVenir = pieces
    .filter((p) => !enTroisD.includes(p))
    .map((p) => ({ slug: p.slug, nom: p.nom, type: p.type }));

  return (
    <HabillageSite>
      <main id="contenu" className="flex flex-col">
        <SceneAccueil
          pieces={enTroisD}
          aVenir={aVenir}
          photo={
            vedette?.visuel
              ? { url: vedette.visuel.url, texteAlt: vedette.visuel.texteAlt || vedette.nom }
              : null
          }
        />

        {/* Ruban des breloques */}
        <div className="overflow-hidden py-10 sm:py-14">
          <Defilant mots={motifs.map((m) => m.nom)} />
        </div>

        {/* Les pièces */}
        <section
          className="conteneur flex flex-col gap-10 py-12 sm:py-16"
          aria-labelledby="titre-pieces"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="titre-pieces"
              className="au-defilement font-display text-titre-1"
            >
              Les pièces
            </h2>
            <LienBouton href="/collection" variante="discret">
              Toute la collection
            </LienBouton>
          </div>
          <ul className="grille-decalee grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {cartes.map((b, i) => (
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
          </ul>
        </section>

        {/* Les breloques */}
        {motifs.length > 0 && (
          <section className="conteneur grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="au-defilement flex flex-col gap-4">
              <p className="flex items-baseline gap-3">
                <span className="font-display text-[clamp(5rem,4rem+6vw,9rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_var(--or)]">
                  {motifs.length}
                </span>
                <span className="text-surtitre font-semibold text-or-texte uppercase">
                  breloques
                </span>
              </p>
              <h2 className="font-display text-titre-2">
                {TEXTES.accueil.breloquesTitre}
              </h2>
              <p className="max-w-xl text-chapo text-encre-douce">
                {TEXTES.accueil.breloquesTexte}
              </p>
            </div>
            <ul className="au-defilement flex flex-wrap gap-2.5 lg:pt-6">
              {motifs.map((m) => (
                <li
                  key={m.id}
                  className="inline-flex items-center gap-2.5 rounded-full border border-trait bg-surface py-2 pr-4 pl-3 text-petit font-semibold"
                >
                  <Pastille couleur={m.couleur} />
                  {m.nom}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Précommande */}
        <section className="conteneur py-12 sm:py-16">
          <div className="au-defilement flex flex-col gap-10 rounded-[2rem] bg-surface-2 p-6 sm:p-10 lg:p-14">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-4">
                <Surtitre>Acquérir</Surtitre>
                <h2 className="font-display text-titre-1">En précommande</h2>
                <p className="text-encre-douce">
                  Chaque pièce se réserve en ligne et se paie à la commande.
                </p>
              </div>
              <LienBouton href="/acquerir" variante="secondaire">
                Tout savoir
              </LienBouton>
            </div>
            <ol className="grid gap-8 md:grid-cols-3">
              {ETAPES.map((e, i) => (
                <li
                  key={e.titre}
                  className="flex flex-col gap-3 border-t-2 border-titre pt-4"
                >
                  <span className="font-display text-[2.5rem] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--titre)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-titre-3">{e.titre}</span>
                  <span className="text-petit text-encre-douce">{e.texte}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </HabillageSite>
  );
}
