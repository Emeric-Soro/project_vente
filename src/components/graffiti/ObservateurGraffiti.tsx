"use client";

import { useEffect } from "react";

/**
 * Lance les animations graffiti (affiches collées, titres peints, stickers…) quand l'élément
 * marqué data-graffiti arrive à l'écran, une seule fois. Sans JavaScript, tout est simplement visible.
 */
export function ObservateurGraffiti() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-graffiti]:not([data-vu])");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((e) => (e.dataset.vu = ""));
      return;
    }
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          (entree.target as HTMLElement).dataset.vu = "";
          observateur.unobserve(entree.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    elements.forEach((e) => observateur.observe(e));
    return () => observateur.disconnect();
  }, []);
  return null;
}
