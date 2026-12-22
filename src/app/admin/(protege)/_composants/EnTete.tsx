import Link from "next/link";
import type { ReactNode } from "react";

/** Titre de page du back-office, avec fil d'Ariane et actions à droite. */
export function EnTete({
  titre,
  retour,
  actions,
}: {
  titre: string;
  retour?: { href: string; libelle: string };
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        {retour && (
          <Link href={retour.href} className="text-petit text-encre-legere hover:text-or-texte">
            ← {retour.libelle}
          </Link>
        )}
        <h1 className="font-display text-titre-2">{titre}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

/** Bloc de contenu encadré. */
export function Bloc({ titre, description, children }: { titre: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-[1.25rem] border border-trait bg-surface p-5 sm:p-7">
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-titre-3">{titre}</h2>
        {description && <p className="text-petit text-encre-legere">{description}</p>}
      </header>
      {children}
    </section>
  );
}
