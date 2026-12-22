"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAVIGATION } from "@/contenus/site";
import { BasculeTheme } from "@/components/theme/BasculeTheme";
import { LienBouton } from "@/components/ui/Bouton";
import { cn } from "@/lib/cn";

/**
 * Menu plein écran du téléphone, dans une fenêtre <dialog> :
 * le navigateur garde le focus dedans et la touche Échap la ferme.
 */
export function MenuMobile({ className }: { className?: string }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const chemin = usePathname();

  // Fermer quand on change de page.
  useEffect(() => {
    fenetre.current?.close();
  }, [chemin]);

  useEffect(() => {
    const d = fenetre.current;
    if (!d) return;
    const liberer = () => document.documentElement.classList.remove("overflow-hidden");
    d.addEventListener("close", liberer);
    return () => {
      d.removeEventListener("close", liberer);
      liberer();
    };
  }, []);

  function ouvrir() {
    fenetre.current?.showModal();
    document.documentElement.classList.add("overflow-hidden");
  }

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        aria-haspopup="dialog"
        className={cn(
          "inline-flex min-h-11 items-center gap-2.5 rounded-full border-2 border-encre px-4 text-petit font-semibold tracking-[0.08em] uppercase",
          className,
        )}
      >
        <span aria-hidden className="flex w-4 flex-col gap-1">
          <span className="h-0.5 rounded-full bg-current" />
          <span className="h-0.5 w-2.5 rounded-full bg-current" />
        </span>
        Menu
      </button>

      <dialog
        ref={fenetre}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-fond text-encre backdrop:bg-transparent open:flex"
      >
        <div className="conteneur flex flex-1 flex-col">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="font-display text-[1.375rem]">
              SOCKA
            </Link>
            <button
              type="button"
              onClick={() => fenetre.current?.close()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-encre px-4 text-petit font-semibold tracking-[0.08em] uppercase"
            >
              <span aria-hidden className="text-[1.25rem] leading-none">×</span>
              Fermer
            </button>
          </div>

          <nav aria-label="Menu principal" className="flex flex-1 flex-col justify-center py-8">
            <ul className="flex flex-col gap-2">
              {NAVIGATION.map((lien, i) => {
                const actif = chemin === lien.href || chemin.startsWith(`${lien.href}/`);
                return (
                  <li
                    key={lien.href}
                    className="animate-apparition"
                    style={{ animationDelay: `calc(var(--cadence) * ${i + 1})` }}
                  >
                    <Link
                      href={lien.href}
                      aria-current={actif ? "page" : undefined}
                      onClick={() => fenetre.current?.close()}
                      className="group flex items-baseline gap-4 py-2"
                    >
                      <span className="w-8 text-petit font-semibold text-or-texte tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={cn("font-display text-titre-1", actif && "surligne")}>{lien.libelle}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center justify-between gap-4 border-t border-trait py-5">
            <LienBouton href="/collection" onClick={() => fenetre.current?.close()}>
              Précommander
            </LienBouton>
            <BasculeTheme />
          </div>
        </div>
      </dialog>
    </>
  );
}
