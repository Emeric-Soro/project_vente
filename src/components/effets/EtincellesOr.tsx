"use client";

import { useEffect } from "react";

/*
 * Étincelles dorées au clic sur les boutons (data-etincelles).
 * Un seul écouteur pour toute la page : les boutons restent de simples éléments HTML.
 * Rien ne se passe pour les visiteurs qui ont demandé moins d'animations.
 */

const ORS = ["#d0a00f", "#f5e3a3", "#fff4cc", "#b8860b", "#e9c44a"];
const ETOILE = "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)";

function auHasard(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function lancer(x: number, y: number) {
  const scene = document.createElement("div");
  scene.setAttribute("aria-hidden", "true");
  scene.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden";
  document.body.appendChild(scene);

  const animations: Animation[] = [];

  // Paillettes : étoiles et points dorés projetés en éventail, qui retombent en scintillant.
  for (let i = 0; i < 24; i++) {
    const p = document.createElement("span");
    const taille = auHasard(5, 13);
    const etoile = i % 2 === 0;
    const couleur = ORS[i % ORS.length];
    p.style.cssText =
      // opacity:0 au repos : une paillette dont l'animation est finie ne réapparaît pas.
      `position:absolute;left:${x}px;top:${y}px;width:${taille}px;height:${taille}px;opacity:0;` +
      `margin:${-taille / 2}px 0 0 ${-taille / 2}px;background:${couleur};` +
      `box-shadow:0 0 ${taille}px ${couleur};` +
      (etoile ? `clip-path:${ETOILE};` : "border-radius:50%;");
    scene.appendChild(p);

    const angle = auHasard(0, Math.PI * 2);
    const distance = auHasard(40, 120);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const tour = auHasard(-220, 220);

    animations.push(
      p.animate(
        [
          { transform: "translate(0, 0) scale(0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${dx * 0.7}px, ${dy * 0.7}px) scale(1.15) rotate(${tour * 0.5}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.6) rotate(${tour * 0.8}deg)`, opacity: 0.35, offset: 0.65 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.9) rotate(${tour * 0.9}deg)`, opacity: 1, offset: 0.78 },
          { transform: `translate(${dx * 1.1}px, ${dy * 1.1 + 24}px) scale(0) rotate(${tour}deg)`, opacity: 0 },
        ],
        { duration: auHasard(720, 1000), easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "forwards" },
      ),
    );
  }

  Promise.all(animations.map((a) => a.finished))
    .catch(() => {})
    .finally(() => scene.remove());
}

function scintiller(bouton: HTMLElement) {
  bouton.classList.remove("scintille");
  void bouton.offsetWidth; // relance l'animation si on clique plusieurs fois
  bouton.classList.add("scintille");
  bouton.addEventListener("animationend", () => bouton.classList.remove("scintille"), { once: true });
}

export function EtincellesOr() {
  useEffect(() => {
    const moinsAnimations = window.matchMedia("(prefers-reduced-motion: reduce)");

    function auClic(e: MouseEvent) {
      if (moinsAnimations.matches) return;
      const bouton = (e.target as Element | null)?.closest<HTMLElement>("[data-etincelles]");
      if (!bouton || bouton.matches(":disabled, [aria-disabled='true']")) return;

      // Au clavier (Entrée, Espace), les étincelles partent du centre du bouton.
      let { clientX: x, clientY: y } = e;
      if (e.detail === 0) {
        const r = bouton.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      scintiller(bouton);
      lancer(x, y);
    }

    document.addEventListener("click", auClic, { capture: true, passive: true });
    return () => document.removeEventListener("click", auClic, { capture: true });
  }, []);

  return null;
}
