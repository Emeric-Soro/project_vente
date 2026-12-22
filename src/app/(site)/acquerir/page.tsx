import type { Metadata } from "next";
import { BlocAVenir } from "@/components/site/BlocAVenir";
import { TitrePage } from "@/components/site/TitrePage";
import { LienBouton } from "@/components/ui/Bouton";
import { Surtitre } from "@/components/ui/Surtitre";
import { MOYENS_PAIEMENT, TEXTES } from "@/contenus/site";

export const metadata: Metadata = {
  title: "Acquérir",
  description: TEXTES.acquerir.chapo,
};

/** Parcours de précommande décidé le 21/12 (plan du site, « Parcours d'achat »). */
const ETAPES = [
  {
    titre: "Choisissez votre pièce",
    texte: "Sur la page du bijou, vous voyez son prix et sa date d’expédition prévue. Cliquez sur « Précommander ».",
  },
  {
    titre: "Vérifiez votre panier",
    texte:
      "Récapitulatif, prix en francs CFA, frais de livraison et date d’expédition estimée. Vous acceptez les conditions de la précommande.",
  },
  {
    titre: "Payez en ligne",
    texte: "Le paiement est intégral, à la commande, via CinetPay.",
  },
  {
    titre: "Recevez votre confirmation",
    texte: "Un numéro de précommande vous est envoyé et votre place est réservée.",
  },
  {
    titre: "Votre bijou est préparé",
    texte: "Il vous est livré à la date annoncée.",
  },
  {
    titre: "Si la date change",
    texte: "Vous êtes prévenu et vous choisissez : attendre, ou être remboursé.",
  },
];

const A_VENIR = [
  { titre: "Livraison", texte: "Zones desservies, délais et frais de livraison." },
  { titre: "Retours et échanges", texte: "Ce qui est possible pour une pièce précommandée, précisé dans les conditions de vente." },
  { titre: "Garantie", texte: "Ce que couvre la garantie et pendant combien de temps." },
  { titre: "Entretien", texte: "Comment nettoyer et ranger votre bijou." },
];

export default function Acquerir() {
  return (
    <main id="contenu" className="conteneur flex flex-col gap-20 pb-20">
      <TitrePage surtitre="Acquérir" titre="Précommander" chapo={TEXTES.acquerir.chapo} />

      <section className="flex flex-col gap-8" aria-labelledby="titre-etapes">
        <h2 id="titre-etapes" className="au-defilement font-display text-titre-2">
          Étape par étape
        </h2>
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="au-defilement flex flex-col gap-3 border-t-2 border-titre pt-4">
              <span
                aria-hidden
                className="font-display text-[2.5rem] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--titre)]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-titre-3">{e.titre}</h3>
              <p className="text-petit text-encre-douce">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="au-defilement grid gap-8 rounded-[2rem] bg-surface-2 p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:p-14"
        aria-labelledby="titre-paiement"
      >
        <div className="flex flex-col gap-4">
          <Surtitre>Paiement</Surtitre>
          <h2 id="titre-paiement" className="font-display text-titre-2">
            Payer en ligne
          </h2>
          <p className="text-encre-douce">
            Paiement intégral à la précommande, via CinetPay. Les portefeuilles mobiles ont des plafonds de paiement :
            pour un montant élevé, la carte bancaire peut être plus simple.
          </p>
        </div>
        <ul className="flex flex-wrap content-start gap-3">
          {MOYENS_PAIEMENT.map((m) => (
            <li
              key={m}
              className="rounded-full border-2 border-titre bg-fond px-5 py-2.5 text-petit font-semibold tracking-[0.04em] uppercase"
            >
              {m}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-8" aria-labelledby="titre-pratique">
        <h2 id="titre-pratique" className="au-defilement font-display text-titre-2">
          En pratique
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {A_VENIR.map((b) => (
            <BlocAVenir key={b.titre} titre={b.titre} className="au-defilement">
              {b.texte}
            </BlocAVenir>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <LienBouton href="/collection" taille="grand">
          Choisir un bijou
        </LienBouton>
        <LienBouton href="/contact" variante="secondaire" taille="grand">
          Poser une question
        </LienBouton>
      </div>
    </main>
  );
}
