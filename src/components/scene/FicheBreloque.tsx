"use client";

import { useEffect, useRef } from "react";
import { Pastille } from "@/components/site/Pastille";
import { LienBouton } from "@/components/ui/Bouton";
import { TEXTES } from "@/contenus/site";
import { tailleAjustee } from "@/lib/titre";
import type { BreloqueScene } from "./types";

type FicheBreloqueProps = {
  /** Breloque à montrer, ou null quand la fiche est fermée. */
  breloque: BreloqueScene | null;
  numero: number;
  total: number;
  piece: { nom: string; slug: string };
  onFermer: () => void;
};

/**
 * Fiche d'une breloque : panneau qui glisse depuis la droite (ordinateur) ou le bas (téléphone).
 * C'est une fenêtre <dialog> : le navigateur garde le focus dedans, Échap et le fond la ferment.
 */
export function FicheBreloque({ breloque, numero, total, piece, onFermer }: FicheBreloqueProps) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const fermer = useRef(onFermer);

  useEffect(() => {
    fermer.current = onFermer;
  }, [onFermer]);

  useEffect(() => {
    const d = fenetre.current;
    if (!d) return;
    if (breloque && !d.open) {
      d.showModal();
      document.documentElement.classList.add("overflow-hidden");
    } else if (!breloque && d.open) d.close();
  }, [breloque]);

  useEffect(() => {
    const d = fenetre.current;
    if (!d) return;
    const surFermeture = () => {
      document.documentElement.classList.remove("overflow-hidden");
      fermer.current();
    };
    // Un clic sur le fond (hors du panneau) ferme la fiche.
    const surClic = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener("close", surFermeture);
    d.addEventListener("click", surClic);
    return () => {
      d.removeEventListener("close", surFermeture);
      d.removeEventListener("click", surClic);
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, []);

  return (
    <dialog
      ref={fenetre}
      aria-labelledby="fiche-breloque-titre"
      className="fiche-breloque fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-[2rem] bg-surface p-0 text-encre shadow-ecrin lg:inset-y-0 lg:right-0 lg:left-auto lg:h-dvh lg:max-h-none lg:max-w-[30rem] lg:rounded-t-none lg:rounded-l-[2rem]"
    >
      {breloque && (
        <div className="@container flex min-h-full flex-col gap-7 p-6 sm:p-8 lg:p-10">
          <div className="flex items-start justify-between gap-4">
            <p className="flex items-baseline gap-2.5">
              <span className="font-display text-[3.25rem] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--or)]">
                {String(numero).padStart(2, "0")}
              </span>
              <span className="text-petit text-encre-legere">
                / {total} · {piece.nom}
              </span>
            </p>
            <button
              type="button"
              onClick={() => fenetre.current?.close()}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-encre transition-colors duration-(--duree-micro) hover:bg-surface-2"
            >
              <span aria-hidden className="text-[1.5rem] leading-none">
                ×
              </span>
              <span className="sr-only">Fermer la fiche</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <Pastille couleur={breloque.couleur} className="size-7" />
            <h2
              id="fiche-breloque-titre"
              className="min-w-0 font-display text-titre-1"
              style={{ fontSize: tailleAjustee(breloque.nom, "var(--text-titre-1)", "2.75rem") }}
            >
              {breloque.nom}
            </h2>
          </div>

          {breloque.accroche && <p className="text-chapo text-encre-douce">{breloque.accroche}</p>}

          <div className="flex flex-col gap-2 border-t-2 border-titre pt-4">
            <p className="text-surtitre font-semibold text-or-texte uppercase">Son histoire</p>
            <p className={breloque.histoire ? "whitespace-pre-line" : "text-encre-douce"}>
              {breloque.histoire ?? TEXTES.scene.histoireAVenir}
            </p>
          </div>

          {breloque.materiaux && (
            <div className="flex flex-col gap-2 border-t-2 border-titre pt-4">
              <p className="text-surtitre font-semibold text-or-texte uppercase">Matériaux</p>
              <p className="whitespace-pre-line">{breloque.materiaux}</p>
            </div>
          )}

          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            <LienBouton href={`/bijoux/${piece.slug}`}>{TEXTES.scene.voirPiece}</LienBouton>
          </div>
        </div>
      )}
    </dialog>
  );
}
