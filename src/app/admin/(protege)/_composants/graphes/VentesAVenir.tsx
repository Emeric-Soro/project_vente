const formatJour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Africa/Abidjan" });

/**
 * Cadre du graphique des ventes des 30 derniers jours, encore vide :
 * l'axe des dates est réel, aucune barre n'est inventée.
 */
export function VentesAVenir({ message }: { message: string }) {
  const aujourdhui = new Date();
  const repere = (joursAvant: number) => formatJour.format(new Date(aujourdhui.getTime() - joursAvant * 86_400_000));
  const reperes = [29, 22, 15, 8, 0];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative flex h-40 items-center justify-center border-b border-trait-fort">
        {/* Lignes de repère discrètes */}
        <div aria-hidden className="absolute inset-x-0 top-0 border-t border-trait" />
        <div aria-hidden className="absolute inset-x-0 top-1/2 border-t border-trait" />
        <p className="relative max-w-sm bg-surface px-4 text-center text-petit text-encre-douce">{message}</p>
      </div>
      <div className="flex justify-between text-[0.75rem] text-encre-legere tabular-nums">
        {reperes.map((j) => (
          <span key={j}>{j === 0 ? "Aujourd’hui" : repere(j)}</span>
        ))}
      </div>
    </div>
  );
}
