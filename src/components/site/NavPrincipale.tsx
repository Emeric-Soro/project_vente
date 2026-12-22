"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVIGATION } from "@/contenus/site";
import { cn } from "@/lib/cn";

/** Liens du menu principal (ordinateur). La page en cours est soulignée d'un trait doré. */
export function NavPrincipale({ className }: { className?: string }) {
  const chemin = usePathname();
  return (
    <nav aria-label="Menu principal" className={className}>
      <ul className="flex items-center gap-1">
        {NAVIGATION.map((lien) => {
          const actif = chemin === lien.href || chemin.startsWith(`${lien.href}/`);
          return (
            <li key={lien.href}>
              <Link
                href={lien.href}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center px-3 text-petit font-semibold tracking-[0.08em] uppercase",
                  "after:absolute after:inset-x-3 after:bottom-2 after:h-[3px] after:origin-left after:rounded-full after:bg-or",
                  "after:transition-transform after:duration-(--duree-courte) after:ease-ecrin",
                  actif ? "text-encre after:scale-x-100" : "text-encre-douce after:scale-x-0 hover:text-encre hover:after:scale-x-100",
                )}
              >
                {lien.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
