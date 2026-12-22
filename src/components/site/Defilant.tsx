/**
 * Bande penchée (à placer dans un bloc overflow-hidden) qui fait défiler des mots en boucle (noms des breloques), façon ruban d'affiche.
 * Décorative : les lecteurs d'écran l'ignorent. Immobile si le visiteur demande moins d'animations.
 */
export function Defilant({ mots }: { mots: string[] }) {
  if (mots.length === 0) return null;
  const serie = (cle: string) => (
    <ul key={cle} className="flex shrink-0 items-center">
      {mots.map((mot, i) => (
        <li key={`${cle}-${i}`} className="flex items-center">
          <span className="px-5 font-display text-titre-3 whitespace-nowrap text-fond sm:px-7 sm:text-titre-2">{mot}</span>
          <span className="text-or text-[1.25rem]">✦</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div aria-hidden className="relative left-1/2 w-[120vw] -translate-x-1/2 -rotate-2 overflow-hidden bg-titre py-3 sm:py-4">
      <div className="flex w-max animate-[defile_40s_linear_infinite] hover:[animation-play-state:paused]">
        {serie("a")}
        {serie("b")}
      </div>
    </div>
  );
}
