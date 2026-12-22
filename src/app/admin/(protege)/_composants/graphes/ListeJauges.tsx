export type Jauge = {
  nom: string;
  valeur: number;
  total: number;
  /** Texte à droite à la place de « valeur / total ». */
  texte?: string;
  /** Ligne d'aide sous le nom. */
  aide?: string;
};

/**
 * Liste de jauges : un nom, une barre, un chiffre par ligne, barres alignées.
 * La piste est un cran plus clair du même doré, pour lire « ce qui reste » d'un coup d'œil.
 */
export function ListeJauges({ jauges }: { jauges: Jauge[] }) {
  return (
    <ul className="grid grid-cols-[1fr_auto] gap-4 sm:grid-cols-[minmax(9rem,14rem)_1fr_auto]">
      {jauges.map((j) => {
        const part = j.total > 0 ? Math.min(1, j.valeur / j.total) : 0;
        const chiffre = j.texte ?? `${j.valeur} / ${j.total}`;
        return (
          <li key={j.nom} className="col-span-2 grid grid-cols-subgrid items-center gap-y-1.5 sm:col-span-3">
            <span className="col-span-2 flex flex-col sm:col-span-1">
              <span className="text-petit text-encre">{j.nom}</span>
              {j.aide && <span className="text-[0.75rem] text-encre-legere">{j.aide}</span>}
            </span>
            <span
              tabIndex={0}
              role="img"
              aria-label={`${j.nom} : ${chiffre}`}
              data-info-titre={j.nom}
              data-info-valeur={chiffre}
              data-info-detail={j.aide}
              className="group/jauge flex h-6 items-center rounded-sm outline-offset-2"
            >
              <span className="h-2.5 w-full overflow-hidden rounded-full bg-graphe-piste">
                <span
                  className="block h-full rounded-full bg-graphe transition-[filter] group-hover/jauge:brightness-110"
                  style={{ width: `${(part * 100).toFixed(2)}%` }}
                />
              </span>
            </span>
            <span className="text-petit font-semibold whitespace-nowrap text-encre tabular-nums text-right">{chiffre}</span>
          </li>
        );
      })}
    </ul>
  );
}
