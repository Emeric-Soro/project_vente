import type { ReactNode } from "react";
import { BasculeTheme } from "@/components/theme/BasculeTheme";
import { Surtitre } from "@/components/ui/Surtitre";

/**
 * Taille du titre selon son mot le plus long : le titre remplit la carte sans jamais en déborder.
 * Archivo élargie en capitales : environ 1,2 fois la taille du texte par lettre.
 */
function tailleTitre(titre: string) {
  const motLePlusLong = Math.max(...titre.split(/\s+/).map((mot) => mot.length));
  return `min(2rem, ${(100 / (motLePlusLong * 1.2)).toFixed(2)}cqi)`;
}

/** Mise en page des écrans de connexion : carte centrée. */
export function CadreAuth({
  titre,
  intro,
  children,
}: {
  titre: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="relative flex flex-1 items-center justify-center px-5 py-16">
      <BasculeTheme className="absolute top-5 right-5" />
      <div className="flex w-full max-w-xl flex-col gap-8 rounded-[1.5rem] border border-trait bg-surface p-6 shadow-ecrin sm:p-10">
        <header className="@container flex flex-col gap-3">
          <Surtitre>Back-office SOCKA</Surtitre>
          <h1 className="font-display leading-[1.05] text-balance" style={{ fontSize: tailleTitre(titre) }}>
            {titre}
          </h1>
          {intro && <div className="text-corps text-encre-douce">{intro}</div>}
        </header>
        {children}
      </div>
    </main>
  );
}

/** Message d'erreur ou de confirmation sous un formulaire. */
export function Message({ ton, children }: { ton: "erreur" | "ok"; children: ReactNode }) {
  return (
    <p
      role={ton === "erreur" ? "alert" : "status"}
      className={
        ton === "erreur"
          ? "rounded-ecrin border border-alerte/40 bg-alerte/5 px-4 py-3 text-petit text-alerte"
          : "rounded-ecrin border border-succes/40 bg-succes/5 px-4 py-3 text-petit text-succes"
      }
    >
      {children}
    </p>
  );
}
