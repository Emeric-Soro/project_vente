"use client";

import { useState } from "react";
import { Bouton } from "@/components/ui/Bouton";

const durees = [
  { nom: "micro", variable: "--duree-micro", usage: "Survol, appui" },
  { nom: "courte", variable: "--duree-courte", usage: "Bascule, petit élément" },
  { nom: "moyenne", variable: "--duree-moyenne", usage: "Fiche, changement de section" },
  { nom: "longue", variable: "--duree-longue", usage: "Titres, révélation au défilement" },
  { nom: "scène", variable: "--duree-scene", usage: "Caméra 3D" },
];

/** Barres qui traversent la piste, chacune à sa durée, pour comparer les rythmes. */
export function DemoDurees() {
  const [lance, setLance] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {durees.map((d) => (
          <li key={d.nom} className="grid grid-cols-[6rem_1fr] items-center gap-4">
            <div>
              <p className="text-petit font-medium">{d.nom}</p>
              <p className="text-[0.7rem] text-encre-legere">{d.usage}</p>
            </div>
            <div className="relative h-2 rounded-full bg-surface-2">
              <span
                className="absolute top-1/2 left-0 size-4 -translate-y-1/2 rounded-full bg-or transition-[left] ease-ecrin"
                style={{
                  transitionDuration: `var(${d.variable})`,
                  left: lance ? "calc(100% - 1rem)" : "0",
                }}
              />
            </div>
          </li>
        ))}
      </ul>
      <Bouton variante="secondaire" onClick={() => setLance((v) => !v)} className="self-start">
        Rejouer
      </Bouton>
    </div>
  );
}

/** Entrée d'un titre comme sur les vraies pages : révélation, surligné tracé, chapô. */
export function DemoEntree() {
  const [tour, setTour] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <div key={tour} className="flex min-h-40 flex-col justify-center gap-3 overflow-hidden rounded-[1.25rem] bg-surface-2 p-6">
        <p className="animate-revele font-display text-titre-1">
          La <span className="surligne animate-trace [animation-delay:calc(var(--duree-longue)*0.7)]">tête Afro</span>
        </p>
        <p className="animate-apparition text-chapo text-encre-douce [animation-delay:calc(var(--cadence)*3)]">
          Le pendentif au centre de la parure.
        </p>
      </div>
      <Bouton variante="secondaire" onClick={() => setTour((t) => t + 1)} className="self-start">
        Rejouer l’entrée
      </Bouton>
    </div>
  );
}
