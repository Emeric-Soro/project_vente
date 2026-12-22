import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { policeTag } from "./police";

type Commun = {
  /** Inclinaison du sticker collé, en degrés. */
  rotation?: number;
  /** Attente avant que le sticker se colle, en ms. */
  retard?: number;
  /** « chargement » : se colle à l'ouverture de la page ; « defilement » : quand il arrive à l'écran. */
  declenchement?: "chargement" | "defilement";
  className?: string;
};

function attributs({ rotation = 0, retard = 0, declenchement = "chargement" }: Commun) {
  return {
    "data-anim": declenchement,
    "data-graffiti": declenchement === "defilement" ? "" : undefined,
    style: { "--rotation": `${rotation}deg`, "--retard": `${retard}ms` } as CSSProperties,
  };
}

/** Sticker rond : texte qui tourne autour d'un grand « S ». Décoratif. */
export function StickerRond({ texte, id, rotation = -8, className, ...reste }: Commun & { texte: string; id: string }) {
  return (
    <span aria-hidden className={cn("sticker sticker-rond", className)} {...attributs({ rotation, ...reste })}>
      <svg viewBox="0 0 120 120" className="size-full overflow-visible">
        <defs>
          <path id={id} d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
        </defs>
        <circle cx="60" cy="60" r="59" fill="#ffffff" />
        <circle cx="60" cy="60" r="55" fill="#3f2c0e" />
        <circle cx="60" cy="60" r="31" fill="none" stroke="#d0a00f" strokeWidth="1.5" strokeDasharray="2 4" />
        <g className="sticker-rond-anneau">
          <text fill="#d0a00f" className="sticker-rond-texte">
            <textPath href={`#${id}`} textLength="262" lengthAdjust="spacing">
              {texte}
            </textPath>
          </text>
        </g>
        <text x="60" y="73" textAnchor="middle" fill="#d0a00f" className="sticker-rond-lettre">
          S
        </text>
      </svg>
    </span>
  );
}

/** Sticker en pilule, brun ou doré (en Nuit, le doré devient un contour : jamais de bloc doré plein sur fond sombre). */
export function StickerPilule({
  texte,
  teinte = "brun",
  rotation = 5,
  className,
  ...reste
}: Commun & { texte: string; teinte?: "brun" | "or" | "blanc" }) {
  return (
    <span aria-hidden className={cn("sticker sticker-pilule", `sticker-${teinte}`, className)} {...attributs({ rotation, ...reste })}>
      {texte}
    </span>
  );
}

/** Étiquette « Bonjour, je m'appelle… » signée au marqueur, comme celles que les graffeurs collent partout. */
export function StickerBonjour({ nom, rotation = -5, className, ...reste }: Commun & { nom: string }) {
  return (
    <span aria-hidden className={cn("sticker sticker-bonjour", className)} {...attributs({ rotation, ...reste })}>
      <span className="sticker-bonjour-haut">
        <span className="sticker-bonjour-titre">Bonjour</span>
        <span className="sticker-bonjour-sous">je m’appelle</span>
      </span>
      <span className={cn(policeTag.className, "sticker-bonjour-nom")}>{nom}</span>
    </span>
  );
}
