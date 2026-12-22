"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Bulle d'information au survol et au clavier pour toutes les marques [data-info-titre]
 * contenues dans ce bloc. Le texte est posé avec textContent (les noms viennent de la base).
 * La bulle ne fait que confirmer : chaque chiffre est déjà écrit à côté de sa barre.
 */
export function InfoBulles({ children }: { children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const bulle = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const racine = zone.current;
    const b = bulle.current;
    if (!racine || !b) return;
    const [valeur, titre, detail] = Array.from(b.children) as HTMLElement[];

    function montrer(cible: HTMLElement, x: number, y: number) {
      valeur.textContent = cible.dataset.infoValeur ?? "";
      titre.textContent = cible.dataset.infoTitre ?? "";
      detail.textContent = cible.dataset.infoDetail ?? "";
      detail.hidden = !cible.dataset.infoDetail;
      b!.hidden = false;
      const r = racine!.getBoundingClientRect();
      const largeur = b!.offsetWidth;
      const gauche = Math.min(Math.max(x - r.left + 12, 0), r.width - largeur);
      b!.style.transform = `translate(${gauche}px, ${y - r.top + 16}px)`;
    }
    function cacher() {
      b!.hidden = true;
    }
    function survol(e: PointerEvent) {
      const cible = (e.target as Element).closest<HTMLElement>("[data-info-titre]");
      if (cible && racine!.contains(cible)) montrer(cible, e.clientX, e.clientY);
      else cacher();
    }
    function focus(e: FocusEvent) {
      const cible = (e.target as Element).closest<HTMLElement>("[data-info-titre]");
      if (!cible) return;
      const r = cible.getBoundingClientRect();
      montrer(cible, r.left + r.width / 2, r.bottom);
    }

    racine.addEventListener("pointermove", survol);
    racine.addEventListener("pointerleave", cacher);
    racine.addEventListener("focusin", focus);
    racine.addEventListener("focusout", cacher);
    return () => {
      racine.removeEventListener("pointermove", survol);
      racine.removeEventListener("pointerleave", cacher);
      racine.removeEventListener("focusin", focus);
      racine.removeEventListener("focusout", cacher);
    };
  }, []);

  return (
    <div ref={zone} className="relative">
      {children}
      <div
        ref={bulle}
        hidden
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 flex max-w-64 flex-col gap-0.5 rounded-ecrin border border-trait bg-surface px-3 py-2 shadow-ecrin"
      >
        <span className="text-corps font-semibold text-encre" />
        <span className="text-petit text-encre-douce" />
        <span className="text-[0.75rem] text-encre-legere" />
      </div>
    </div>
  );
}
