import { LienBouton } from "@/components/ui/Bouton";

/** Page introuvable (adresse inconnue ou bijou non publié). */
export default function Introuvable() {
  return (
    <main id="contenu" className="conteneur flex flex-1 flex-col items-start justify-center gap-6 py-24">
      <p
        aria-hidden
        className="font-display text-[clamp(6rem,4rem+12vw,14rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_var(--or)]"
      >
        404
      </p>
      <h1 className="font-display text-titre-1">Page introuvable</h1>
      <p className="max-w-lg text-chapo text-encre-douce">Cette page n’existe pas, ou ce bijou n’est plus présenté.</p>
      <div className="flex flex-wrap gap-3">
        <LienBouton href="/collection" taille="grand">
          Voir la collection
        </LienBouton>
        <LienBouton href="/" variante="secondaire" taille="grand">
          Accueil
        </LienBouton>
      </div>
    </main>
  );
}
