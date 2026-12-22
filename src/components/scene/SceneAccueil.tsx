"use client";

/* eslint-disable @next/next/no-img-element -- photo de secours servie telle quelle depuis le stockage Supabase. */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as EvenementPointeur,
} from "react";
import { LienBouton, Bouton } from "@/components/ui/Bouton";
import { Surtitre } from "@/components/ui/Surtitre";
import { LIBELLES_TYPE, TEXTES } from "@/contenus/site";
import { cn } from "@/lib/cn";
import { tailleAjustee } from "@/lib/titre";
import {
  ARRET_DEBUT,
  ARRET_FIN,
  ARRET_MILIEU,
  avanceeVisite,
  avantVisite,
  borne,
  creerChoregraphie,
  glisseCouches,
  partSombre,
  partTour,
  partVisite,
  position,
  positionVisite,
  presenceCarte,
  presenceCouches,
  presenceEtape,
  presenceFin,
  presenceIndice,
  presenceOuverture,
} from "./choregraphie";
import { FicheBreloque } from "./FicheBreloque";
import type { EtatPartage, Moteur } from "./moteur";
import type { PieceScene } from "./types";

const REQUETE_REDUIT = "(prefers-reduced-motion: reduce)";
/** Mise en page large : la même règle sert à la page (textes) et au moteur (cadrage du bijou). */
const REQUETE_LARGE = "(min-width: 64rem) and (min-aspect-ratio: 21/20)";

function abonner(requete: string) {
  return (rappel: () => void) => {
    const m = window.matchMedia(requete);
    m.addEventListener("change", rappel);
    return () => m.removeEventListener("change", rappel);
  };
}
const abonnerReduit = abonner(REQUETE_REDUIT);
const abonnerLarge = abonner(REQUETE_LARGE);
const lireMouvement = () => (window.matchMedia(REQUETE_REDUIT).matches ? "reduit" : "normal");
const lireLarge = () => window.matchMedia(REQUETE_LARGE).matches;

/**
 * Mouvement piloté par la scène : vol de la caméra vers une breloque touchée,
 * ou arrêt doux de la page sur la breloque la plus proche.
 */
type Glissement = {
  raf: number;
  /** Breloque visée par un vol (null pour un arrêt doux). */
  cible: number | null;
  /** Vol lancé au clavier : le bouton de la fiche reçoit le focus à l'arrivée. */
  clavier: boolean;
  /** Fin du mouvement (0 tant qu'il dure). */
  fin: number;
};

/** Délai sans défilement avant l'arrêt doux sur une breloque. */
const ATTENTE_AIMANT = 200;
/** Après un vol, les autres étiquettes restent cachées le temps que la caméra se pose. */
const ATTERRISSAGE = 450;
/** Touches qui font défiler la page : elles interrompent un glissement en cours. */
const TOUCHES_DEFILEMENT = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

function sortie(t: number) {
  return 1 - (1 - t) ** 3;
}

type SceneAccueilProps = {
  /** Pièces visibles en 3D (avec leurs breloques ou un modèle .glb). */
  pieces: PieceScene[];
  /** Pièces annoncées sans 3D pour l'instant (affichées « Bientôt » dans le choix de la pièce). */
  aVenir: { slug: string; nom: string; type: PieceScene["type"] }[];
  /** Photo montrée si la 3D ne peut pas s'afficher (navigateur sans WebGL ou sans JavaScript). */
  photo: { url: string; texteAlt: string } | null;
};

/**
 * Ouverture de l'accueil, inspirée des sites « produit en 3D » :
 * le bijou en 3D devant le mot SOCKA géant, qui tourne et se rapproche au défilement,
 * puis la scène passe au sombre et la caméra s'arrête sur chaque breloque, dans l'ordre de la chaîne.
 * Toucher une breloque (sur le bijou ou dans la mini-carte) fait voler la caméra jusqu'à elle ;
 * la toucher à nouveau, ou « Lire sa fiche », ouvre sa fiche.
 *
 * Si le visiteur demande moins d'animations, la scène reste fixe (pas de défilement piloté),
 * le bijou est affiché de face et les fiches restent accessibles par la mini-carte.
 */
export function SceneAccueil({ pieces, aVenir, photo }: SceneAccueilProps) {
  const mouvement = useSyncExternalStore(abonnerReduit, lireMouvement, () => "serveur" as const);
  const large = useSyncExternalStore(abonnerLarge, lireLarge, () => false);
  const [echec, setEchec] = useState(false);
  const [pret, setPret] = useState(false);
  const [choisie, setChoisie] = useState(0);
  const [affichee, setAffichee] = useState(0);
  const [etape, setEtape] = useState(-1);
  const [survol, setSurvol] = useState<number | null>(null);
  const [fiche, setFiche] = useState<number | null>(null);
  const [annonce, setAnnonce] = useState("");

  // La visite compte un arrêt par breloque. Un modèle .glb n'a pas de repères : la caméra en fait le tour.
  const choregraphie = useMemo(
    () => creerChoregraphie(Math.max(0, ...pieces.map((p) => (p.modele ? 0 : p.breloques.length)))),
    [pieces],
  );

  const avecTroisD = pieces.length > 0 && mouvement !== "serveur" && !echec;
  const defilement = avecTroisD && mouvement === "normal";

  const refSection = useRef<HTMLElement>(null);
  const refScene = useRef<HTMLDivElement>(null);
  const refCanvas = useRef<HTMLCanvasElement>(null);
  const refFondSombre = useRef<HTMLDivElement>(null);
  const refTitre = useRef<HTMLDivElement>(null);
  const refCalqueOr = useRef<HTMLDivElement>(null);
  const refTitreOr = useRef<HTMLDivElement>(null);
  const refVoile = useRef<HTMLDivElement>(null);
  const refLigne1 = useRef<HTMLParagraphElement>(null);
  const refLigne2 = useRef<HTMLParagraphElement>(null);
  const refOuverture = useRef<HTMLDivElement>(null);
  const refIndice = useRef<HTMLDivElement>(null);
  const refFin = useRef<HTMLDivElement>(null);
  const refCarte = useRef<HTMLDivElement>(null);
  const refChoix = useRef<HTMLDivElement>(null);
  const refBulle = useRef<HTMLDivElement>(null);
  const refsEtiquettes = useRef<(HTMLDivElement | null)[]>([]);
  const moteur = useRef<Moteur | null>(null);
  const appui = useRef<{ x: number; y: number; t: number } | null>(null);
  const etat = useRef<EtatPartage>({ cible: 0, piece: 0, pointeur: null, reduit: true, large: false, vol: null, fige: false });
  const config = useRef({ choregraphie, defilement, pieces });
  const memoire = useRef({ etape: -1, affichee: 0, arrets: 0, sombre: false, sousEntete: false });
  const glissement = useRef<Glissement | null>(null);

  useEffect(() => {
    config.current = { choregraphie, defilement, pieces };
  }, [choregraphie, defilement, pieces]);
  useEffect(() => {
    etat.current.reduit = mouvement !== "normal";
  }, [mouvement]);
  useEffect(() => {
    etat.current.large = large;
  }, [large]);
  useEffect(() => {
    etat.current.fige = fiche !== null;
  }, [fiche]);

  /** En-tête et choix de la pièce passent en Nuit quand la scène sombre est dessous. */
  const majTheme = useCallback(() => {
    const m = memoire.current;
    const entete = document.querySelector<HTMLElement>("[data-entete]");
    if (entete) {
      if (m.sombre && m.sousEntete) entete.dataset.theme = "nuit";
      else delete entete.dataset.theme;
    }
    const choix = refChoix.current;
    if (choix) {
      if (m.sombre) choix.dataset.theme = "nuit";
      else delete choix.dataset.theme;
    }
  }, []);

  /** Fin d'un vol : annonce pour les lecteurs d'écran, ou focus sur « Lire sa fiche » si le vol a été lancé au clavier. */
  const atterrir = useCallback((g: Glissement) => {
    g.fin = performance.now();
    if (glissement.current === g) glissement.current = null;
    if (g.cible === null) return;
    if (g.clavier) {
      refsEtiquettes.current[g.cible]?.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    const piece = config.current.pieces[memoire.current.affichee];
    const b = piece?.breloques[g.cible];
    if (piece && b) setAnnonce(TEXTES.scene.arrivee(b.nom, g.cible + 1, piece.breloques.length));
  }, []);

  /** Appelé par le moteur à chaque image : textes, fond et étiquettes suivent la même progression que la caméra. */
  const appliquer = useCallback(
    (p: number, pieceAffichee: number, arrets: number) => {
      const conf = config.current;
      const c = conf.choregraphie;
      const s = position(c, p);
      const n = arrets;
      const sombre = partSombre(s);
      const fin = presenceFin(c, s);
      const visite = partVisite(c, s);
      const regler = (el: HTMLElement | null, opacite: number, transform?: string) => {
        if (!el) return;
        el.style.opacity = opacite.toFixed(3);
        if (transform !== undefined) el.style.transform = transform;
      };
      const masquer = (el: HTMLElement | null, oui: boolean) => {
        if (el && el.inert !== oui) el.inert = oui;
      };

      // Le noir s'ouvre en cercle depuis le centre, derrière le bijou : pas de passage par le gris.
      const cercle = `circle(${(sombre * 76).toFixed(2)}vmax at 50% 50%)`;
      for (const el of [refFondSombre.current, refCalqueOr.current]) {
        if (el) el.style.clipPath = sombre <= 0 ? "circle(0 at 50% 50%)" : cercle;
      }
      const mouvementTitre = `translate3d(${(-p * 14).toFixed(2)}vw,0,0) scale(${(1 + 0.08 * partTour(s)).toFixed(4)})`;
      regler(refTitre.current, 1 - 0.8 * visite, mouvementTitre);
      regler(refTitreOr.current, 1 - 0.8 * visite, mouvementTitre);
      regler(refVoile.current, visite);

      const couches = presenceCouches(s);
      const glisse = glisseCouches(s);
      regler(refLigne1.current, couches, `translate3d(${((glisse - 0.5) * 36).toFixed(2)}vw,0,0)`);
      regler(refLigne2.current, couches, `translate3d(${((0.5 - glisse) * 36).toFixed(2)}vw,0,0)`);

      const ouverture = presenceOuverture(s);
      regler(refOuverture.current, ouverture, `translate3d(0,${((1 - ouverture) * -28).toFixed(1)}px,0)`);
      masquer(refOuverture.current, ouverture < 0.5);
      regler(refIndice.current, presenceIndice(s));

      // Pendant un vol vers une breloque, seule son étiquette apparaît (pas celles survolées en route).
      const u = avanceeVisite(c, s, n);
      const g = glissement.current;
      const visee = g?.cible ?? null;
      let courante = -1;
      refsEtiquettes.current.forEach((el, k) => {
        const presence = k < n && (visee === null || visee === k) ? presenceEtape(u, k) : 0;
        regler(el, presence, `translate3d(0,${((1 - presence) * 26).toFixed(1)}px,0)`);
        masquer(el, presence < 0.5);
        if (presence > 0.5) courante = k;
      });
      // Le moteur a posé la caméra sur la breloque visée (il remet le vol à null à l'arrivée).
      if (g && visee !== null && g.fin === 0 && etat.current.vol === null) atterrir(g);

      regler(refFin.current, fin, `translate3d(0,${((1 - fin) * 26).toFixed(1)}px,0)`);
      masquer(refFin.current, fin < 0.5);

      const carte = conf.defilement ? presenceCarte(s) : 1;
      if (refCarte.current) {
        refCarte.current.style.opacity = carte.toFixed(3);
        refCarte.current.style.pointerEvents = carte < 0.5 ? "none" : "auto";
      }

      // Changements discrets, transmis à React seulement quand ils changent.
      const m = memoire.current;
      m.arrets = n;
      if (courante !== m.etape) {
        m.etape = courante;
        setEtape(courante);
      }
      if (pieceAffichee !== m.affichee) {
        m.affichee = pieceAffichee;
        setAffichee(pieceAffichee);
        setSurvol(null);
      }
      const estSombre = sombre > 0.5;
      if (estSombre !== m.sombre) {
        m.sombre = estSombre;
        majTheme();
      }
    },
    [majTheme, atterrir],
  );

  /** Position de défilement de la page (px) où la scène atteint la position s. */
  const defilementPour = useCallback((s: number) => {
    const section = refSection.current;
    const scene = refScene.current;
    if (!section || !scene) return null;
    const r = section.getBoundingClientRect();
    const haut = Number.parseFloat(getComputedStyle(scene).top) || 0;
    const course = section.offsetHeight - scene.offsetHeight;
    return window.scrollY + r.top - haut + (s / config.current.choregraphie.course) * course;
  }, []);

  /** Arrête le mouvement en cours (le visiteur reprend la main) ; le moteur raccorde la caméra en douceur. */
  const arreterGlissement = useCallback(() => {
    const g = glissement.current;
    if (g) cancelAnimationFrame(g.raf);
    glissement.current = null;
    etat.current.vol = null;
  }, []);

  /** Arrêt doux : la page glisse jusqu'à y, et la scène suit comme si le visiteur avait fait défiler. */
  const glisser = useCallback(
    (y: number, duree: number) => {
      arreterGlissement();
      const g: Glissement = { raf: 0, cible: null, clavier: false, fin: 0 };
      glissement.current = g;
      const depart = window.scrollY;
      const arrivee = borne(Math.round(y), 0, document.documentElement.scrollHeight - window.innerHeight);
      const finir = () => {
        g.fin = performance.now();
        window.setTimeout(() => {
          if (glissement.current === g) glissement.current = null;
        }, ATTERRISSAGE);
      };
      if (Math.abs(arrivee - depart) < 2) {
        finir();
        return;
      }
      const debut = performance.now();
      const pas = (t: number) => {
        if (glissement.current !== g) return;
        const x = borne((t - debut) / duree);
        window.scrollTo({ top: depart + (arrivee - depart) * sortie(x), behavior: "instant" });
        if (x < 1) g.raf = requestAnimationFrame(pas);
        else finir();
      };
      g.raf = requestAnimationFrame(pas);
    },
    [arreterGlissement],
  );

  /**
   * Vol vers la breloque i : la page saute tout de suite à sa position de défilement (la scène est collante,
   * rien ne bouge à l'écran), puis le moteur fait glisser la caméra d'une traite jusqu'à elle.
   */
  const voler = useCallback(
    (i: number, clavier: boolean) => {
      const c = config.current.choregraphie;
      const sCible = positionVisite(c, i + ARRET_MILIEU, memoire.current.arrets);
      const y = defilementPour(sCible);
      if (y === null) return false;
      arreterGlissement();
      const distance = Math.abs(y - window.scrollY) / window.innerHeight;
      const duree = borne(680 + 260 * Math.sqrt(distance), 750, 1500);
      const g: Glissement = { raf: 0, cible: i, clavier, fin: 0 };
      glissement.current = g;
      etat.current.vol = { arrivee: sCible / c.course, duree };
      window.scrollTo({ top: borne(Math.round(y), 0, document.documentElement.scrollHeight - window.innerHeight), behavior: "instant" });
      // Filet de sécurité si la scène ne répond pas (moteur en pause).
      window.setTimeout(() => {
        if (glissement.current === g && g.fin === 0) {
          etat.current.vol = null;
          atterrir(g);
        }
      }, duree + 800);
      return true;
    },
    [arreterGlissement, defilementPour, atterrir],
  );

  // Progression du défilement (0 en haut de la scène, 1 à la fin), et arrêt doux sur chaque breloque.
  useEffect(() => {
    const section = refSection.current;
    const scene = refScene.current;
    if (!section || !scene) return;
    let attente = 0;
    let minuteur = 0;
    let dernierY = window.scrollY;
    let sens = 0;
    // Bouton de souris ou doigt posé : pas d'arrêt doux tant que le visiteur tient la page.
    let souris = false;
    let doigt = false;
    const mesurer = () => {
      attente = 0;
      const r = section.getBoundingClientRect();
      const haut = Number.parseFloat(getComputedStyle(scene).top) || 0;
      const course = section.offsetHeight - scene.offsetHeight;
      etat.current.cible = defilement && course > 0 ? borne((haut - r.top) / course) : 0;
      const sous = r.top <= haut + 1 && r.bottom > haut + 1;
      if (sous !== memoire.current.sousEntete) {
        memoire.current.sousEntete = sous;
        majTheme();
      }
    };
    /**
     * Quand le défilement s'arrête entre deux breloques, la page glisse jusqu'à la plus proche
     * dans le sens du défilement : on ne reste jamais entre deux breloques.
     */
    const aimanter = () => {
      minuteur = 0;
      const n = memoire.current.arrets;
      const c = config.current.choregraphie;
      if (!defilement || souris || doigt || glissement.current || n === 0) return;
      const s = position(c, etat.current.cible);
      if (avantVisite(s) || s > c.visiteFin) return;
      const u = avanceeVisite(c, s, n);
      const k = Math.min(n - 1, Math.floor(u));
      const f = u - k;
      if (f >= ARRET_DEBUT && f <= ARRET_FIN) return;
      let vise: number | null;
      if (f < ARRET_DEBUT) vise = sens >= 0 ? k + ARRET_DEBUT + 0.02 : k > 0 ? k - 1 + ARRET_FIN - 0.02 : null;
      else vise = sens >= 0 ? (k + 1 < n ? k + 1 + ARRET_DEBUT + 0.02 : null) : k + ARRET_FIN - 0.02;
      if (vise === null) return;
      const y = defilementPour(positionVisite(c, vise, n));
      if (y !== null) glisser(y, 480);
    };
    const planifier = () => {
      window.clearTimeout(minuteur);
      minuteur = defilement ? window.setTimeout(aimanter, ATTENTE_AIMANT) : 0;
    };
    const auDefilement = () => {
      const y = window.scrollY;
      if (!glissement.current && y !== dernierY) sens = Math.sign(y - dernierY);
      dernierY = y;
      if (!attente) attente = requestAnimationFrame(mesurer);
      planifier();
    };
    const auRedimensionnement = () => {
      if (!attente) attente = requestAnimationFrame(mesurer);
    };
    // Le visiteur reprend la main (molette, touches de défilement, clic, doigt) : le glissement en cours s'arrête.
    const reprendre = () => arreterGlissement();
    const auClavier = (e: KeyboardEvent) => {
      if (TOUCHES_DEFILEMENT.has(e.key)) arreterGlissement();
    };
    const appuiSouris = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      souris = true;
      arreterGlissement();
    };
    const relacheSouris = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      souris = false;
      planifier();
    };
    const appuiDoigt = () => {
      doigt = true;
      arreterGlissement();
    };
    const relacheDoigt = (e: TouchEvent) => {
      doigt = e.touches.length > 0;
      if (!doigt) planifier();
    };
    mesurer();
    window.addEventListener("scroll", auDefilement, { passive: true });
    window.addEventListener("resize", auRedimensionnement);
    window.addEventListener("wheel", reprendre, { passive: true });
    window.addEventListener("keydown", auClavier);
    window.addEventListener("pointerdown", appuiSouris, { passive: true });
    window.addEventListener("pointerup", relacheSouris, { passive: true });
    window.addEventListener("pointercancel", relacheSouris, { passive: true });
    window.addEventListener("touchstart", appuiDoigt, { passive: true });
    window.addEventListener("touchend", relacheDoigt, { passive: true });
    window.addEventListener("touchcancel", relacheDoigt, { passive: true });
    return () => {
      window.removeEventListener("scroll", auDefilement);
      window.removeEventListener("resize", auRedimensionnement);
      window.removeEventListener("wheel", reprendre);
      window.removeEventListener("keydown", auClavier);
      window.removeEventListener("pointerdown", appuiSouris);
      window.removeEventListener("pointerup", relacheSouris);
      window.removeEventListener("pointercancel", relacheSouris);
      window.removeEventListener("touchstart", appuiDoigt);
      window.removeEventListener("touchend", relacheDoigt);
      window.removeEventListener("touchcancel", relacheDoigt);
      cancelAnimationFrame(attente);
      window.clearTimeout(minuteur);
      arreterGlissement();
    };
  }, [defilement, majTheme, defilementPour, glisser, arreterGlissement]);

  // Démarrage du moteur 3D (chargé à part : three.js n'alourdit pas les autres pages).
  useEffect(() => {
    if (!avecTroisD) return;
    const canvas = refCanvas.current;
    if (!canvas) return;
    let annule = false;
    let instance: Moteur | null = null;
    void (async () => {
      try {
        await document.fonts.ready;
        const { demarrerMoteur } = await import("./moteur");
        if (annule) return;
        const famille = getComputedStyle(document.body).fontFamily;
        instance = await demarrerMoteur(canvas, pieces, choregraphie, etat.current, { image: appliquer, survol: setSurvol }, famille);
        if (annule) {
          instance.detruire();
          return;
        }
        moteur.current = instance;
        setPret(true);
      } catch (erreur) {
        if (annule) return;
        console.error("Scène 3D indisponible, photo affichée à la place.", erreur);
        setEchec(true);
      }
    })();
    return () => {
      annule = true;
      instance?.detruire();
      moteur.current = null;
    };
  }, [avecTroisD, pieces, choregraphie, appliquer]);

  // Pause quand la scène n'est plus à l'écran.
  useEffect(() => {
    const section = refSection.current;
    if (!section || !pret) return;
    const observateur = new IntersectionObserver(([entree]) => moteur.current?.actif(entree.isIntersecting), {
      rootMargin: "120px 0px",
    });
    observateur.observe(section);
    return () => observateur.disconnect();
  }, [pret]);

  // En quittant la page : l'en-tête reprend son thème.
  useEffect(
    () => () => {
      const entete = document.querySelector<HTMLElement>("[data-entete]");
      if (entete) delete entete.dataset.theme;
    },
    [],
  );

  const fermerFiche = useCallback(() => setFiche(null), []);

  function choisir(i: number) {
    setChoisie(i);
    etat.current.piece = i;
  }

  /**
   * Breloque touchée (sur le bijou ou dans la mini-carte) : la caméra vole jusqu'à elle.
   * Si elle y est déjà, ou sans défilement piloté, sa fiche s'ouvre.
   */
  function toucher(i: number, clavier: boolean) {
    const m = memoire.current;
    if (defilement && i < m.arrets && m.etape !== i && voler(i, clavier)) return;
    setFiche(i);
  }

  function coordonnees(e: EvenementPointeur<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: -((e.clientY - r.top) / r.height) * 2 + 1,
      gauche: e.clientX - r.left,
      haut: e.clientY - r.top,
    };
  }

  const piece = pieces[affichee] ?? pieces[0];
  const total = piece?.breloques.length ?? 0;
  const ficheOuverte = fiche !== null && piece ? (piece.breloques[fiche] ?? null) : null;
  const survolee = survol !== null && piece ? piece.breloques[survol] : undefined;
  const photoVisible = Boolean(photo) && (echec || pieces.length === 0);

  return (
    <section
      ref={refSection}
      aria-labelledby="titre-accueil"
      className="relative"
      style={defilement ? { height: `${choregraphie.course + 100}svh` } : undefined}
    >
      <div
        ref={refScene}
        className={cn(
          "relative isolate h-[calc(100dvh-4rem)] min-h-[34rem] overflow-hidden bg-fond lg:h-[calc(100dvh-5rem)]",
          defilement && "sticky top-16 lg:top-20",
        )}
      >
        {/* Mot géant derrière le bijou. */}
        <div ref={refTitre} className="absolute inset-0 flex items-center justify-center will-change-transform">
          <h1
            id="titre-accueil"
            className="font-display text-[19.5vw] leading-[0.8] tracking-[-0.02em] whitespace-nowrap"
          >
            <span className="sr-only">Parure </span>
            SOCKA
          </h1>
        </div>

        {/* Le noir s'ouvre en cercle pendant le tour du bijou ; dedans, le mot devient un contour doré. */}
        <div
          ref={refFondSombre}
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,#3a2a12_0%,#16100a_62%)] [clip-path:circle(0_at_50%_50%)]"
        />
        <div ref={refCalqueOr} aria-hidden className="absolute inset-0 [clip-path:circle(0_at_50%_50%)]">
          <div ref={refTitreOr} className="absolute inset-0 flex items-center justify-center will-change-transform">
            <span className="font-display text-[19.5vw] leading-[0.8] tracking-[-0.02em] whitespace-nowrap text-transparent [-webkit-text-stroke:2px_var(--or)]">
              SOCKA
            </span>
          </div>
        </div>

        {/* Grandes lignes qui glissent en sens opposés pendant le tour. */}
        <p
          ref={refLigne1}
          aria-hidden
          className="absolute inset-x-0 top-[11%] text-center font-display text-[8.5vw] leading-none whitespace-nowrap text-transparent opacity-0 [-webkit-text-stroke:1.5px_var(--or)]"
        >
          {total} {TEXTES.scene.lignes[0]}
        </p>
        <p
          ref={refLigne2}
          aria-hidden
          className="absolute inset-x-0 bottom-[11%] text-center font-display text-[8.5vw] leading-none whitespace-nowrap opacity-0 [color:var(--or)]"
        >
          {TEXTES.scene.lignes[1]}
        </p>

        {/* Photo de secours : sans JavaScript, ou si le navigateur ne sait pas afficher la 3D. */}
        {photo && (
          <noscript>
            <img
              src={photo.url}
              alt={photo.texteAlt}
              className="absolute inset-0 m-auto h-[62%] w-auto max-w-[78%] rounded-[2rem] object-contain"
            />
          </noscript>
        )}
        {photo && photoVisible && (
          <img
            src={photo.url}
            alt={photo.texteAlt}
            className="absolute inset-0 m-auto h-[62%] w-auto max-w-[78%] rounded-[2rem] object-contain"
          />
        )}

        {/* Le bijou en 3D. */}
        {avecTroisD && (
          <canvas
            ref={refCanvas}
            aria-hidden
            className={cn(
              "absolute inset-0 size-full touch-pan-y transition-opacity duration-(--duree-longue)",
              pret ? "opacity-100" : "opacity-0",
              survolee ? "cursor-pointer" : false,
            )}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const c = coordonnees(e);
              etat.current.pointeur = { x: c.x, y: c.y };
              if (refBulle.current) refBulle.current.style.transform = `translate3d(${c.gauche + 18}px,${c.haut + 14}px,0)`;
            }}
            onPointerLeave={() => {
              etat.current.pointeur = null;
            }}
            onPointerDown={(e) => {
              appui.current = { x: e.clientX, y: e.clientY, t: performance.now() };
            }}
            onPointerUp={(e) => {
              const a = appui.current;
              appui.current = null;
              if (!a || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 8 || performance.now() - a.t > 650) return;
              const c = coordonnees(e);
              const touchee = moteur.current?.viser(c.x, c.y);
              if (touchee !== null && touchee !== undefined) toucher(touchee, false);
            }}
          />
        )}

        {/* Voile sombre sous les étiquettes de la visite : le texte reste lisible devant les autres breloques. */}
        {defilement && (
          <div
            ref={refVoile}
            aria-hidden
            className={cn(
              "pointer-events-none absolute z-[5] opacity-0",
              large
                ? "inset-y-0 left-0 w-[62%] bg-[linear-gradient(90deg,#16100a_0%,rgb(22_16_10/0.92)_36%,rgb(22_16_10/0.55)_64%,transparent_100%)]"
                : "inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(0deg,#16100a_0%,rgb(22_16_10/0.82)_45%,transparent_100%)]",
            )}
          />
        )}

        {/* Nom de la breloque sous la souris. */}
        <div
          ref={refBulle}
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 left-0 rounded-full bg-accent px-3.5 py-1.5 text-petit font-semibold text-sur-accent transition-opacity duration-(--duree-micro)",
            survolee ? "opacity-100" : "opacity-0",
          )}
        >
          {survolee?.nom}
        </div>

        {/* Choix de la pièce. */}
        {pieces.length + aVenir.length > 1 && (
          <div
            ref={refChoix}
            role="group"
            aria-label={TEXTES.scene.choixPiece}
            className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center bg-transparent sm:top-6"
          >
            <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-trait bg-(--voile) p-1 transition-colors duration-(--duree-moyenne)">
              {pieces.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={choisie === i}
                  onClick={() => choisir(i)}
                  className={cn(
                    "min-h-10 rounded-full px-4 text-petit font-semibold tracking-[0.08em] uppercase transition-colors duration-(--duree-micro)",
                    choisie === i ? "bg-accent text-sur-accent" : "text-encre hover:bg-surface-2",
                  )}
                >
                  {LIBELLES_TYPE[p.type]}
                </button>
              ))}
              {aVenir.map((p) => (
                <span key={p.slug} className="hidden items-center gap-2 px-3 text-petit text-encre-legere sm:inline-flex">
                  {LIBELLES_TYPE[p.type]}
                  <span className="rounded-full border border-trait-fort px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase">
                    {TEXTES.scene.bientot}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Ouverture : accroche et boutons. */}
        <div ref={refOuverture} className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="conteneur flex flex-col items-start gap-5 pb-7 sm:pb-9">
            <div className="pointer-events-auto flex max-w-xl flex-col gap-2.5">
              <Surtitre>{TEXTES.accueil.surtitre}</Surtitre>
              <p className={cn("font-display", large ? "text-titre-2" : "text-titre-3")}>{TEXTES.accueil.accroche}</p>
            </div>
            <div className="pointer-events-auto flex flex-wrap gap-3">
              <LienBouton href="/collection" taille={large ? "grand" : "normal"}>
                Découvrir la collection
              </LienBouton>
              <span className="hidden sm:contents">
                <LienBouton href="/acquerir" variante="secondaire" taille={large ? "grand" : "normal"}>
                  Comment précommander
                </LienBouton>
              </span>
            </div>
          </div>
        </div>

        {/* Invitation à faire défiler. */}
        {defilement && large && (
          <div
            ref={refIndice}
            aria-hidden
            className="pointer-events-none absolute right-[max(var(--gouttiere),calc((100%-var(--largeur-max))/2+var(--gouttiere)))] bottom-9 flex flex-col items-center gap-2.5"
          >
            <span className="text-surtitre font-semibold text-encre-legere uppercase">{TEXTES.scene.indice}</span>
            <span className="indice-defilement h-10 w-0.5 rounded-full bg-or" />
          </div>
        )}

        {/* Étiquettes de la visite : une par breloque, dans l'ordre de la chaîne. */}
        {defilement &&
          piece &&
          piece.breloques.map((b, k) => {
            return (
              <div
                key={`${piece.slug}-${b.cle}`}
                ref={(el) => {
                  refsEtiquettes.current[k] = el;
                }}
                data-theme="nuit"
                inert
                className={cn(
                  "pointer-events-none absolute z-10 bg-transparent opacity-0",
                  large ? "inset-y-0 left-0 flex w-full items-center" : "inset-x-0 bottom-0",
                )}
              >
                <div className={cn("conteneur", large ? "" : "pb-8")}>
                  <div
                    className={cn("@container pointer-events-auto flex flex-col gap-3", large ? "max-w-[min(30rem,36vw)]" : "max-w-xl")}
                  >
                    <p className="flex items-baseline gap-3">
                      <span className="font-display text-[clamp(3.25rem,2.4rem+3vw,5.5rem)] leading-[0.85] text-transparent [-webkit-text-stroke:1.5px_var(--or)]">
                        {String(k + 1).padStart(2, "0")}
                      </span>
                      <span className="text-surtitre font-semibold text-or-texte uppercase">/ {total}</span>
                    </p>
                    <p className="font-display text-titre-1" style={{ fontSize: tailleAjustee(b.nom, "var(--text-titre-1)") }}>
                      {b.nom}
                    </p>
                    <p className="text-chapo text-encre-douce">{b.accroche ?? TEXTES.scene.histoireAVenir}</p>
                    <div className="pt-1">
                      <Bouton
                        variante="secondaire"
                        aria-label={`${TEXTES.scene.lireFiche} : ${b.nom}`}
                        onClick={() => setFiche(k)}
                      >
                        {TEXTES.scene.lireFiche}
                      </Bouton>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

        {/* Fin de la scène : la pièce entière, et la suite. */}
        {defilement && piece && (
          <div ref={refFin} data-theme="nuit" inert className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-transparent opacity-0">
            <div
              className={cn("conteneur flex gap-5 pb-8 sm:pb-10", large ? "items-end justify-between" : "flex-col items-start")}
            >
              <div className="pointer-events-auto flex flex-col gap-2">
                <Surtitre>{TEXTES.scene.finSurtitre}</Surtitre>
                <p className="font-display text-titre-1">{piece.nom}</p>
              </div>
              <div className="pointer-events-auto flex flex-wrap gap-3">
                <LienBouton href={`/bijoux/${piece.slug}`}>{TEXTES.scene.voirPiece}</LienBouton>
                <LienBouton href="/collection" variante="secondaire">
                  {TEXTES.scene.toutesLesPieces}
                </LienBouton>
              </div>
            </div>
          </div>
        )}

        {/* Mini-carte : un point par breloque. La caméra vole jusqu'à la breloque ; si elle y est déjà, sa fiche s'ouvre. */}
        {piece && total > 0 && (
          <div
            ref={refCarte}
            role="group"
            aria-label={`${TEXTES.scene.miniCarte} : ${piece.nom}`}
            data-theme={defilement ? "nuit" : undefined}
            className="mini-carte absolute top-1/2 right-1 z-10 -translate-y-1/2 bg-transparent sm:right-3 lg:right-5"
          >
            <ul className="flex flex-col items-center gap-1">
              {piece.breloques.map((b, i) => {
                const enAvant = etape === i;
                return (
                  <li key={b.cle}>
                    <button
                      type="button"
                      title={b.nom}
                      aria-label={`${b.nom}, breloque ${i + 1} sur ${total}`}
                      aria-current={enAvant ? "true" : undefined}
                      onClick={(e) => toucher(i, e.detail === 0)}
                      className="group flex size-6 items-center justify-center rounded-full"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-3 rounded-full ring-or ring-offset-fond transition-transform duration-(--duree-courte) group-hover:scale-125",
                          enAvant || survol === i ? "scale-125 ring-2 ring-offset-2" : "ring-1",
                        )}
                        style={{ background: `radial-gradient(circle at 32% 30%, #ffffffb3 0 14%, ${b.couleur} 46%)` }}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {annonce}
      </p>

      {piece && (
        <FicheBreloque
          breloque={ficheOuverte}
          numero={(fiche ?? 0) + 1}
          total={total}
          piece={{ nom: piece.nom, slug: piece.slug }}
          onFermer={fermerFiche}
        />
      )}
    </section>
  );
}
