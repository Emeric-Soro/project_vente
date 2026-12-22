import { cn } from "@/lib/cn";

function Bande({ mots, className, inverse = false }: { mots: readonly string[]; className: string; inverse?: boolean }) {
  // Liste répétée pour toujours couvrir l'écran, puis doublée pour une boucle sans à-coup.
  const repetee = [...mots, ...mots, ...mots];
  const serie = (cle: string) => (
    <ul key={cle} className="flex shrink-0 items-center">
      {repetee.map((mot, i) => (
        <li key={`${cle}-${i}`} className="flex items-center">
          <span className="ruban-mot font-display">{mot}</span>
          <span className="ruban-etoile">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("ruban-bande", className)}>
      <div className={cn("ruban-piste", inverse && "ruban-piste-inverse")}>
        {serie("a")}
        {serie("b")}
      </div>
    </div>
  );
}

/**
 * Deux rubans qui se croisent et défilent en sens contraires, comme du ruban de chantier
 * collé en travers d'un mur. Décoratifs ; immobiles si le visiteur demande moins d'animations.
 */
export function RubanCroise({ motsA, motsB }: { motsA: readonly string[]; motsB: readonly string[] }) {
  return (
    <div aria-hidden className="ruban-croise">
      <Bande mots={motsB} className="ruban-b" inverse />
      <Bande mots={motsA} className="ruban-a" />
    </div>
  );
}
