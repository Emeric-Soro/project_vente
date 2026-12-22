"use client";

import { CLE_THEME } from "./script-theme";
import { cn } from "@/lib/cn";

type Theme = "ecrin" | "nuit";

function themeActuel(): Theme {
  const choisi = document.documentElement.getAttribute("data-theme");
  if (choisi === "ecrin" || choisi === "nuit") return choisi;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "nuit" : "ecrin";
}

/**
 * Bouton Écrin / Nuit. L'icône est choisie en CSS (classes si-ecrin / si-nuit),
 * donc rien ne change entre le rendu serveur et le navigateur.
 */
export function BasculeTheme({ className }: { className?: string }) {
  function basculer() {
    const suivant: Theme = themeActuel() === "nuit" ? "ecrin" : "nuit";
    document.documentElement.setAttribute("data-theme", suivant);
    try {
      localStorage.setItem(CLE_THEME, suivant);
    } catch {
      // Navigation privée : le choix vaut pour cette page seulement.
    }
  }

  return (
    <button
      type="button"
      onClick={basculer}
      aria-label="Changer d'ambiance : Écrin ou Nuit"
      title="Écrin / Nuit"
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full border border-trait text-encre",
        "transition-[background-color,border-color,transform] duration-(--duree-micro) ease-ecrin",
        "hover:border-or hover:bg-surface-2 active:scale-95",
        className,
      )}
    >
      {/* Lune : on passe en Nuit */}
      <svg className="si-ecrin size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      {/* Soleil : on passe en Écrin */}
      <svg className="si-nuit size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
