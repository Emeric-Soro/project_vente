import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BasculeTheme } from "@/components/theme/BasculeTheme";
import { Badge, BadgeDisponibilite } from "@/components/ui/Badge";
import { Bouton, LienBouton } from "@/components/ui/Bouton";
import { CarteBijou, prixFcfa } from "@/components/ui/CarteBijou";
import { Champ } from "@/components/ui/Champ";
import { Surtitre } from "@/components/ui/Surtitre";
import { DemoDurees, DemoEntree } from "./DemoDurees";

export const metadata: Metadata = {
  title: "Système de design",
  robots: { index: false, follow: false },
};

const couleurs = [
  { nom: "Fond", classe: "bg-fond" },
  { nom: "Surface 2", classe: "bg-surface-2" },
  { nom: "Titres", classe: "bg-titre" },
  { nom: "Texte", classe: "bg-encre" },
  { nom: "Gris", classe: "bg-encre-douce" },
  { nom: "Gris clair", classe: "bg-encre-legere" },
  { nom: "Trait", classe: "bg-trait" },
  { nom: "Doré (prix)", classe: "bg-prix" },
  { nom: "Or texte", classe: "bg-or-texte" },
  { nom: "Succès", classe: "bg-succes" },
  { nom: "Alerte", classe: "bg-alerte" },
  { nom: "Info", classe: "bg-info" },
];

const pierres = [
  { nom: "Vert", classe: "bg-pierre-vert" },
  { nom: "Rouge", classe: "bg-pierre-rouge" },
  { nom: "Bleu", classe: "bg-pierre-bleu" },
  { nom: "Orange", classe: "bg-pierre-orange" },
];

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t-2 border-titre pt-8">
      <h2 className="text-surtitre uppercase text-encre-douce">{titre}</h2>
      {children}
    </section>
  );
}

/** Visuel provisoire d'un bijou, en attendant les photos. */
function VisuelProvisoire() {
  return (
    <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,var(--or-reflet),var(--surface-2)_70%)]">
      <div className="flex gap-2">
        {["bg-pierre-vert", "bg-or", "bg-pierre-rouge", "bg-or", "bg-pierre-bleu"].map((c, i) => (
          <span key={i} className={`size-5 rounded-full ${c} shadow-ecrin`} />
        ))}
      </div>
    </div>
  );
}

function Planche({ theme, nom }: { theme: "ecrin" | "nuit"; nom: string }) {
  return (
    <div data-theme={theme} className="flex flex-col gap-12 rounded-[1.5rem] border border-trait p-6 sm:p-10">
      <header className="flex flex-col gap-2">
        <Surtitre>Ambiance</Surtitre>
        <p className="font-display text-titre-1">{nom}</p>
      </header>

      <Section titre="Couleurs">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {couleurs.map((c) => (
            <div key={c.nom} className="flex flex-col gap-2">
              <div className={`aspect-square rounded-ecrin border border-trait ${c.classe}`} />
              <p className="text-[0.7rem] text-encre-legere">{c.nom}</p>
            </div>
          ))}
        </div>
        <p className="text-petit text-encre-legere">Pierres (voile de couleur de « Le fil »)</p>
        <div className="flex gap-3">
          {pierres.map((p) => (
            <div key={p.nom} className="flex flex-col items-center gap-2">
              <div className={`size-10 rounded-full ${p.classe}`} />
              <p className="text-[0.7rem] text-encre-legere">{p.nom}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section titre="Typographie">
        <div className="flex flex-col gap-5">
          <p className="font-display text-display">SOCKA</p>
          <p className="font-display text-titre-1">Le fil, charm par charm</p>
          <p className="font-display text-titre-2">
            La tête Afro, <span className="surligne">pièce maîtresse</span>
          </p>
          <p className="font-display text-titre-3">Crâne vert</p>
          <Surtitre>Surtitre · Collection</Surtitre>
          <p className="text-chapo text-encre-douce">
            Chapô : quatorze breloques dorées, chacune avec son histoire.
          </p>
          <p className="max-w-prose text-corps">
            Corps de texte. Chaque breloque de la parure a sa fiche : son nom, sa matière et
            son histoire, que le visiteur découvre en suivant la chaîne.
          </p>
          <p className="text-petit text-encre-legere">Petit texte : mentions, légendes, aides.</p>
          <p className="prix font-display text-titre-2 text-prix">{prixFcfa(185000)}</p>
        </div>
      </Section>

      <Section titre="Boutons (cliquez : étincelles dorées)">
        <div className="flex flex-wrap items-center gap-3">
          <Bouton>Acheter</Bouton>
          <Bouton variante="secondaire">Voir le fil</Bouton>
          <Bouton variante="discret">En savoir plus</Bouton>
          <Bouton disabled>Épuisé</Bouton>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Bouton taille="grand">Précommander</Bouton>
          <LienBouton href="/" variante="secondaire" taille="grand">
            Retour à l’accueil
          </LienBouton>
        </div>
      </Section>

      <Section titre="Badges">
        <div className="flex flex-wrap gap-2">
          <BadgeDisponibilite disponibilite="en_stock" />
          <BadgeDisponibilite disponibilite="precommande" />
          <BadgeDisponibilite disponibilite="epuise" />
          <Badge ton="info">Nouveau</Badge>
          <Badge ton="alerte">Plus que 3</Badge>
        </div>
      </Section>

      <Section titre="Champs">
        <div className="numeroter grid gap-5 sm:grid-cols-2">
          <Champ libelle="Nom complet" placeholder="Aya Koné" autoComplete="name" />
          <Champ
            libelle="Téléphone"
            type="tel"
            placeholder="+225 07 00 00 00 00"
            aide="Pour le suivi de livraison."
            autoComplete="tel"
          />
          <Champ libelle="E-mail" type="email" defaultValue="aya@" erreur="Cette adresse e-mail est incomplète." />
        </div>
      </Section>

      <Section titre="Carte bijou">
        <div className="grille-decalee grid gap-x-8 gap-y-12 sm:grid-cols-2">
          <CarteBijou
            numero={1}
            href="/style"
            nom="Bracelet SOCKA"
            accroche="La tête Afro au centre."
            prixXof={185000}
            disponibilite="precommande"
            visuel={<VisuelProvisoire />}
          />
          <CarteBijou
            numero={2}
            href="/style"
            nom="Collier SOCKA"
            accroche="Le grand pendentif."
            prixXof={320000}
            disponibilite="en_stock"
            visuel={<VisuelProvisoire />}
          />
        </div>
      </Section>

      <Section titre="Animations">
        <DemoEntree />
        <DemoDurees />
      </Section>
    </div>
  );
}

export default function PageStyle() {
  return (
    <main className="conteneur flex flex-col gap-10 py-10">
      <header className="flex items-start justify-between gap-6">
        <div className="flex flex-col gap-3">
          <Surtitre>Parure SOCKA · Jour 2</Surtitre>
          <h1 className="animate-revele font-display text-titre-1">
            Système de <span className="surligne animate-trace [animation-delay:calc(var(--duree-longue)*0.7)]">design</span>
          </h1>
          <p className="max-w-xl text-chapo text-encre-douce">
            Les deux ambiances côte à côte. La bascule en haut à droite change celle du site entier.
          </p>
        </div>
        <BasculeTheme />
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-surtitre uppercase text-encre-douce">Grille : 4, 8 puis 12 colonnes</h2>
        <div className="grille">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={`h-12 rounded-md bg-or/20 ${i >= 4 ? "hidden md:block" : ""} ${i >= 8 ? "md:hidden lg:block" : ""}`}
            />
          ))}
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <Planche theme="ecrin" nom="Écrin" />
        <Planche theme="nuit" nom="Nuit" />
      </div>
    </main>
  );
}
