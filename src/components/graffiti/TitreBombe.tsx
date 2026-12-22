import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { coulures } from "./formes";

type TitreBombeProps = {
  as?: "h1" | "h2" | "h3";
  texte: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  /** « chargement » : peint à l'ouverture de la page ; « defilement » : quand le titre arrive à l'écran. */
  declenchement?: "chargement" | "defilement";
  /** Attente avant le coup de bombe, en ms. */
  retard?: number;
  /** Longueur de la plus longue coulure, en em. */
  longueurMax?: number;
  maxCoulures?: number;
};

/** Durée du coup de bombe de gauche à droite (voir .titre-bombe dans globals.css). */
const BALAYAGE = 1000;

/**
 * Titre peint à la bombe : la peinture apparaît de gauche à droite avec un nuage doré,
 * puis coule sous quelques lettres. Bords irréguliers et grain grâce au filtre graffiti-bombe
 * (FiltresGraffiti doit être dans la page). Le texte reste un vrai titre, lisible par tous.
 */
export function TitreBombe({
  as: Balise = "h2",
  texte,
  id,
  className,
  style,
  declenchement = "defilement",
  retard = 0,
  longueurMax = 0.85,
  maxCoulures = 4,
}: TitreBombeProps) {
  const liste = coulures(texte, texte, { max: maxCoulures, longueurMax, balayage: BALAYAGE });
  const morceaux: ReactNode[] = [];
  let tampon = "";
  Array.from(texte).forEach((lettre, i) => {
    const c = liste[i];
    if (!c) {
      tampon += lettre;
      return;
    }
    if (tampon) morceaux.push(<Fragment key={`t${i}`}>{tampon}</Fragment>);
    tampon = "";
    morceaux.push(
      <span key={i} className="titre-bombe-pied">
        {lettre}
        <span
          aria-hidden
          className="coulure"
          style={
            {
              "--x": `${c.x}%`,
              "--l": `${c.longueur}em`,
              "--w": `${c.largeur}em`,
              "--duree": `${c.duree}ms`,
              "--attente": `${c.attente}ms`,
            } as CSSProperties
          }
        />
      </span>,
    );
  });
  if (tampon) morceaux.push(<Fragment key="fin">{tampon}</Fragment>);

  return (
    <Balise
      id={id}
      className={cn("titre-bombe font-display", className)}
      data-anim={declenchement}
      data-graffiti={declenchement === "defilement" ? "" : undefined}
      style={{ ...style, "--retard": `${retard}ms` } as CSSProperties}
    >
      <span aria-hidden className="titre-bombe-brume">
        {texte}
      </span>
      <span className="titre-bombe-masque">
        <span className="titre-bombe-encre">{morceaux}</span>
      </span>
    </Balise>
  );
}
