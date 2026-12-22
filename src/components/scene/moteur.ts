import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Materiaux } from "./breloques3d";
import {
  PART_TRAJET,
  avanceeVisite,
  avantVisite,
  lisse,
  partFin,
  partOrbite,
  partRetour,
  partTour,
  partVisite,
  position,
  type Choregraphie,
} from "./choregraphie";
import { chargerModele, construirePiece, type BreloquePlacee, type PieceConstruite } from "./piece3d";
import type { PieceScene } from "./types";

/**
 * Moteur 3D de l'accueil (three.js). Il est chargé à part, seulement sur l'accueil,
 * et ne tourne que lorsque la scène est à l'écran.
 */

/** État partagé avec la page : la page l'écrit, le moteur le lit à chaque image. */
export type EtatPartage = {
  /** Progression visée par le défilement (0 à 1). */
  cible: number;
  /** Pièce demandée (index dans la liste des pièces). */
  piece: number;
  /** Pointeur sur la scène (de -1 à 1), ou null s'il n'y est pas. */
  pointeur: { x: number; y: number } | null;
  /** Le visiteur demande moins d'animations. */
  reduit: boolean;
  /** Mise en page large (ordinateur) : même règle que la page, pour que texte et bijou ne se chevauchent pas. */
  large: boolean;
  /**
   * Vol vers une breloque touchée : la page saute à la position de défilement visée (arrivee, de 0 à 1)
   * et le moteur fait glisser la caméra d'une traite jusqu'à la breloque, sans s'arrêter sur celles d'entre deux.
   * Le moteur remet ce champ à null à l'arrivée ; la page aussi, si le visiteur reprend la main pendant le vol.
   */
  vol: { arrivee: number; duree: number } | null;
  /** La fiche d'une breloque couvre la scène : inutile de redessiner. */
  fige: boolean;
};

export type RappelsMoteur = {
  /**
   * Appelé à chaque image avec la progression amortie, la pièce affichée
   * et le nombre de breloques où la caméra s'arrête (0 pour un modèle .glb sans repères).
   */
  image(p: number, piece: number, arrets: number): void;
  /** La breloque sous le pointeur a changé. */
  survol(index: number | null): void;
};

export type Moteur = {
  /** Breloque visible sous ce point (coordonnées de -1 à 1), sinon null. */
  viser(x: number, y: number): number | null;
  /** Met la scène en pause quand elle sort de l'écran. */
  actif(oui: boolean): void;
  detruire(): void;
};

type Pose = { cible: THREE.Vector3; azimut: number; elevation: number; distance: number };
/** Vitesse de la caméra (variation de chaque élément de la pose par seconde). */
type Vitesse = Pose;

const TOUR = Math.PI * 2;
/** Durée du raccord quand le visiteur interrompt un vol (ms). */
const DUREE_RACCORD = 450;

function entreeSortie(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function copier(pose: Pose): Pose {
  return { ...pose, cible: pose.cible.clone() };
}

/** Élan de la caméra au début d'un mouvement (borné, pour qu'un saut de pose ne la projette pas trop loin). */
function elan(v: Vitesse): Vitesse {
  const cible = v.cible.clone();
  if (cible.length() > 4) cible.setLength(4);
  const b = (x: number, max: number) => Math.max(-max, Math.min(max, x));
  return { cible, azimut: b(v.azimut, 3), elevation: b(v.elevation, 2), distance: b(v.distance, 4) };
}

/**
 * Garde l'élan de la caméra au début d'un mouvement (terme d'Hermite) : elle part dans la direction
 * où elle allait au lieu de s'arrêter net, puis l'élan s'éteint avant l'arrivée.
 */
function ajouterElan(pose: Pose, v: Vitesse, u: number, dureeSecondes: number) {
  const k = (u * u * u - 2 * u * u + u) * dureeSecondes;
  pose.cible.addScaledVector(v.cible, k);
  pose.azimut += v.azimut * k;
  pose.elevation += v.elevation * k;
  pose.distance += v.distance * k;
}

function sortieRebond(t: number) {
  const c = 1.4;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
}

function melanger(a: Pose, b: Pose, t: number): Pose {
  let ecart = (b.azimut - a.azimut) % TOUR;
  if (ecart > Math.PI) ecart -= TOUR;
  if (ecart < -Math.PI) ecart += TOUR;
  return {
    cible: a.cible.clone().lerp(b.cible, t),
    azimut: a.azimut + ecart * t,
    elevation: a.elevation + (b.elevation - a.elevation) * t,
    distance: Math.exp(Math.log(a.distance) + (Math.log(b.distance) - Math.log(a.distance)) * t),
  };
}

export async function demarrerMoteur(
  canvas: HTMLCanvasElement,
  pieces: PieceScene[],
  choregraphie: Choregraphie,
  etat: EtatPartage,
  rappels: RappelsMoteur,
  famille: string,
): Promise<Moteur> {
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  rendu.setClearColor(0x000000, 0);
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(rendu);
  const salle = new RoomEnvironment();
  const environnement = pmrem.fromScene(salle, 0.035).texture;
  scene.environment = environnement;
  salle.dispose();
  pmrem.dispose();

  const cle = new THREE.DirectionalLight("#fff1d6", 2.4);
  cle.position.set(2.5, 3, 4);
  const contre = new THREE.DirectionalLight("#ffffff", 1.1);
  contre.position.set(-3, 1.5, -3);
  scene.add(cle, contre);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 60);
  const support = new THREE.Group();
  scene.add(support);

  const materiaux = new Materiaux(famille);
  const construites: (PieceConstruite | null)[] = pieces.map(() => null);
  const enCours = new Map<number, Promise<PieceConstruite | null>>();

  function obtenir(i: number) {
    const deja = construites[i];
    if (deja) return Promise.resolve(deja);
    let promesse = enCours.get(i);
    if (!promesse) {
      const piece = pieces[i];
      promesse = (async () => {
        try {
          const construite = piece.modele
            ? await chargerModele(piece.modele, materiaux).catch(() => construirePiece(piece, materiaux))
            : construirePiece(piece, materiaux);
          construites[i] = construite;
          return construite;
        } catch {
          return null;
        }
      })();
      enCours.set(i, promesse);
    }
    return promesse;
  }

  // La première pièce doit être prête avant la première image.
  let affichee = Math.max(0, Math.min(pieces.length - 1, etat.piece));
  const premiere = await obtenir(affichee);
  if (!premiere) throw new Error("Pièce 3D impossible à construire");
  support.add(premiere.racine);

  // Changement de pièce : la pièce affichée rétrécit, puis la nouvelle apparaît.
  let demandee = affichee;
  // La première pièce entre aussi avec un petit rebond (sauf si le visiteur demande moins d'animations).
  let apparition = etat.reduit ? 1 : 0;
  let sortie = 0;

  const raycaster = new THREE.Raycaster();
  let survolee: number | null = null;
  let dernierPointeur = "";

  let progression = etat.cible;
  let temps = 0;
  let tourneFin = 0;
  let depart: number | null = null;
  const pointeurLisse = new THREE.Vector2();
  const taille = new THREE.Vector2();
  let anim = 0;
  let enMarche = false;
  let derniereImage = "";
  let precedent = performance.now();
  // Vol en cours vers une breloque touchée, et raccord en douceur si le visiteur l'interrompt.
  let vol: { demande: NonNullable<EtatPartage["vol"]>; debut: number; depart: number; poseDepart: Pose | null; elan: Vitesse } | null =
    null;
  let raccord: { pose: Pose; debut: number; elan: Vitesse } | null = null;
  let dernierePose: Pose | null = null;
  const vitesse: Vitesse = { cible: new THREE.Vector3(), azimut: 0, elevation: 0, distance: 0 };

  function poseBreloque(b: BreloquePlacee, large: boolean, tanV: number, tanH: number): Pose {
    const centre = b.centre.clone().applyMatrix4(support.matrixWorld);
    const normale = b.normale.clone().applyQuaternion(support.quaternion);
    const azimut = Math.atan2(normale.x, normale.z);
    const distance = Math.max(
      b.taille / (large ? 0.5 : 0.4) / (2 * tanV),
      (b.largeur * 0.9) / (large ? 0.32 : 0.6) / (2 * tanH),
    );
    // Décale le cadrage pour laisser la place au texte : à droite sur ordinateur, en haut sur téléphone.
    if (large) centre.addScaledVector(new THREE.Vector3(Math.cos(azimut), 0, -Math.sin(azimut)), -0.15 * 2 * distance * tanH);
    else centre.y -= 0.15 * 2 * distance * tanV;
    return { cible: centre, azimut, elevation: 0.14, distance };
  }

  function image(maintenant: number) {
    if (!enMarche) return;
    anim = requestAnimationFrame(image);
    const ecoule = maintenant - precedent;
    const dt = Math.min(0.05, ecoule / 1000);
    precedent = maintenant;
    // Fiche ouverte par-dessus la scène : on garde la dernière image (le flou de la fiche reste léger),
    // et un vol en cours reprendra là où il en était.
    if (etat.fige) {
      if (vol) vol.debut += ecoule;
      if (raccord) raccord.debut += ecoule;
      return;
    }
    temps += dt;

    // Taille du dessin (suit la fenêtre).
    const largeurCss = canvas.clientWidth;
    const hauteurCss = canvas.clientHeight;
    if (largeurCss === 0 || hauteurCss === 0) return;
    const large = etat.large;
    const ratio = Math.min(window.devicePixelRatio || 1, large ? 1.75 : 1.5);
    rendu.getSize(taille);
    if (taille.x !== largeurCss || taille.y !== hauteurCss || rendu.getPixelRatio() !== ratio) {
      rendu.setPixelRatio(ratio);
      rendu.setSize(largeurCss, hauteurCss, false);
      camera.aspect = largeurCss / hauteurCss;
      camera.updateProjectionMatrix();
    }

    // Vol demandé par la page (breloque touchée), ou interrompu par le visiteur.
    // Un mouvement qui commence compte depuis l'image précédente : la caméra ne marque pas d'arrêt.
    if (etat.vol && etat.vol !== vol?.demande) {
      vol = {
        demande: etat.vol,
        debut: maintenant - ecoule,
        depart: progression,
        poseDepart: dernierePose ? copier(dernierePose) : null,
        elan: elan(vitesse),
      };
      raccord = null;
    } else if (vol && !etat.vol) {
      if (dernierePose) raccord = { pose: copier(dernierePose), debut: maintenant - ecoule, elan: elan(vitesse) };
      progression = etat.cible;
      vol = null;
    }
    let avanceeVol = 1;
    if (vol) {
      // Pendant le vol, la progression (textes, fond, rotation du bijou) suit la même courbe que la caméra.
      avanceeVol = Math.min(1, (maintenant - vol.debut) / vol.demande.duree);
      progression = vol.depart + (vol.demande.arrivee - vol.depart) * entreeSortie(avanceeVol);
    } else {
      // Progression amortie : la caméra glisse au lieu de sauter.
      progression = etat.reduit ? etat.cible : progression + (etat.cible - progression) * (1 - Math.exp(-dt * 5));
    }
    const p = progression;
    const s = position(choregraphie, p);

    // Changement de pièce demandé.
    if (etat.piece !== demandee && etat.piece >= 0 && etat.piece < pieces.length) {
      demandee = etat.piece;
      void obtenir(demandee);
    }
    if (demandee !== affichee) {
      sortie = etat.reduit ? 1 : Math.min(1, sortie + dt / 0.32);
      const suivante = construites[demandee];
      if (sortie >= 1 && suivante) {
        const actuelle = construites[affichee];
        if (actuelle) support.remove(actuelle.racine);
        support.add(suivante.racine);
        affichee = demandee;
        sortie = 0;
        apparition = 0;
        survolee = null;
        rappels.survol(null);
      }
    }
    apparition = etat.reduit ? 1 : Math.min(1, apparition + dt / 0.65);
    const piece = construites[affichee];
    if (!piece) return;
    const enveloppe = demandee !== affichee ? 1 - entreeSortie(sortie) : sortieRebond(apparition);
    support.scale.setScalar(Math.max(0.001, enveloppe));

    // Rotation du bijou : il oscille doucement à l'ouverture, fait un tour complet au défilement, puis se pose de face.
    const tourne = partTour(s);
    const oscillation = etat.reduit ? -0.2 : -0.12 + 0.42 * Math.sin(temps * 0.5);
    if (tourne <= 0.0001) depart = null;
    else if (depart === null) depart = oscillation;
    const debut = depart ?? oscillation;
    let rotation = debut + (TOUR - debut) * entreeSortie(tourne);

    const fin = partFin(choregraphie, s);
    if (fin >= 0.999 && !etat.reduit) tourneFin = (tourneFin + dt * 0.3) % TOUR;
    else if (fin <= 0.001) tourneFin = 0;
    rotation += fin * tourneFin;

    const visite = partVisite(choregraphie, s);
    if (!etat.reduit) rotation += visite * 0.05 * Math.sin(temps * 0.6);

    // Le bijou suit légèrement le pointeur (ouverture et fin seulement).
    const visePointeur = etat.pointeur && !etat.reduit ? etat.pointeur : { x: 0, y: 0 };
    pointeurLisse.lerp(new THREE.Vector2(visePointeur.x, visePointeur.y), 1 - Math.exp(-dt * 3));
    support.rotation.set(-pointeurLisse.y * 0.14 * (1 - visite), rotation + pointeurLisse.x * 0.22 * (1 - visite), 0);
    support.position.y = etat.reduit ? 0 : (1 - visite) * 0.03 * Math.sin(temps * 0.9);
    support.updateMatrixWorld(true);

    // Cadrage.
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanH = tanV * camera.aspect;
    const distanceOuverture = Math.max(
      (piece.hauteur * 0.5 * (large ? 1.4 : 1.45)) / tanV,
      (piece.largeur * 0.5 * (large ? 1.3 : 1.2)) / tanH,
    );
    // Sur téléphone, le bijou remonte pour laisser le bas de l'écran au texte et aux boutons.
    const remonte = (d: number) => (large ? 0 : -0.13 * 2 * d * tanV);
    const ouverture: Pose = { cible: new THREE.Vector3(0, remonte(distanceOuverture), 0), azimut: 0, elevation: 0.06, distance: distanceOuverture };
    const approche: Pose = { cible: new THREE.Vector3(), azimut: 0, elevation: 0.12, distance: distanceOuverture * 0.74 };
    const finale: Pose = { cible: new THREE.Vector3(0, remonte(distanceOuverture * 1.04), 0), azimut: 0, elevation: 0.05, distance: distanceOuverture * 1.04 };

    // Visite : la caméra s'arrête sur chaque breloque, dans l'ordre de la chaîne.
    const liste = piece.breloques;
    const n = liste.length;
    const poseEn = (sx: number): Pose => {
      if (avantVisite(sx)) return melanger(ouverture, approche, entreeSortie(partTour(sx)));
      if (n === 0) {
        // Modèle sans repères de breloques : la caméra fait le tour du bijou.
        const orbite: Pose = { ...approche, azimut: partOrbite(choregraphie, sx) * TOUR };
        return melanger(orbite, finale, entreeSortie(partRetour(choregraphie, sx)));
      }
      if (sx <= choregraphie.visiteFin) {
        const u = avanceeVisite(choregraphie, sx, n);
        const k = Math.min(n - 1, Math.floor(u));
        const avant = k === 0 ? approche : poseBreloque(liste[k - 1], large, tanV, tanH);
        return melanger(avant, poseBreloque(liste[k], large, tanV, tanH), entreeSortie(lisse(0, PART_TRAJET, u - k)));
      }
      return melanger(poseBreloque(liste[n - 1], large, tanV, tanH), finale, entreeSortie(partRetour(choregraphie, sx)));
    };
    let pose: Pose;
    if (vol && vol.poseDepart) {
      // Vol : d'une traite, de la position de départ jusqu'à la breloque visée, sans s'arrêter en route.
      const arrivee = poseEn(position(choregraphie, vol.demande.arrivee));
      const t = avanceeVol;
      pose = melanger(vol.poseDepart, arrivee, entreeSortie(t));
      const ecart = vol.poseDepart.cible.distanceTo(arrivee.cible) / Math.max(0.05, Math.min(vol.poseDepart.distance, arrivee.distance));
      // Vers une breloque éloignée, la caméra prend du recul (on revoit le bijou) avant de plonger sur elle.
      const recul = Math.min(2.2, ecart * 0.7);
      // sin² : le recul commence et finit sans à-coup (vitesse nulle au départ et à l'arrivée).
      const arc = Math.sin(Math.PI * t) ** 2;
      pose.distance *= 1 + recul * arc;
      pose.elevation += 0.1 * Math.min(1, recul * 2) * arc;
      ajouterElan(pose, vol.elan, t, vol.demande.duree / 1000);
    } else {
      pose = poseEn(s);
      if (raccord) {
        // Vol interrompu : la caméra rejoint sa place en gardant son élan.
        const u = Math.min(1, (maintenant - raccord.debut) / DUREE_RACCORD);
        pose = melanger(raccord.pose, pose, u * u * (3 - 2 * u));
        ajouterElan(pose, raccord.elan, u, DUREE_RACCORD / 1000);
        if (u >= 1) raccord = null;
      }
    }
    if (vol && avanceeVol >= 1) {
      // Arrivée : la page le voit (vol remis à null) et la progression rejoint le défilement.
      progression = vol.demande.arrivee;
      vol = null;
      etat.vol = null;
    }
    if (dernierePose && dt > 0) {
      vitesse.cible.subVectors(pose.cible, dernierePose.cible).divideScalar(dt);
      let ecartAzimut = (pose.azimut - dernierePose.azimut) % TOUR;
      if (ecartAzimut > Math.PI) ecartAzimut -= TOUR;
      if (ecartAzimut < -Math.PI) ecartAzimut += TOUR;
      vitesse.azimut = ecartAzimut / dt;
      vitesse.elevation = (pose.elevation - dernierePose.elevation) / dt;
      vitesse.distance = (pose.distance - dernierePose.distance) / dt;
    }
    dernierePose = pose;
    const c = Math.cos(pose.elevation);
    camera.position.set(
      pose.cible.x + pose.distance * Math.sin(pose.azimut) * c,
      pose.cible.y + pose.distance * Math.sin(pose.elevation),
      pose.cible.z + pose.distance * Math.cos(pose.azimut) * c,
    );
    camera.lookAt(pose.cible);
    camera.near = Math.max(0.01, pose.distance * 0.05);
    camera.updateProjectionMatrix();

    // Survol des breloques au pointeur (pas pendant un vol : la breloque visée est déjà choisie).
    if (etat.pointeur && !vol) {
      const cleSurvol = `${etat.pointeur.x.toFixed(3)}:${etat.pointeur.y.toFixed(3)}:${p.toFixed(3)}`;
      if (cleSurvol !== dernierPointeur) {
        dernierPointeur = cleSurvol;
        const vise = viser(etat.pointeur.x, etat.pointeur.y);
        if (vise !== survolee) {
          survolee = vise;
          rappels.survol(vise);
        }
      }
    } else if (survolee !== null) {
      survolee = null;
      dernierPointeur = "";
      rappels.survol(null);
    }
    let enMouvement = false;
    for (const b of piece.breloques) {
      const visee = b.echelle * (b.index === survolee ? 1.18 : 1);
      const ecart = visee - b.groupe.scale.x;
      if (Math.abs(ecart) > 0.0005) enMouvement = true;
      b.groupe.scale.setScalar(etat.reduit ? visee : b.groupe.scale.x + ecart * (1 - Math.exp(-dt * 12)));
    }

    // Sans animation demandée, on ne redessine que si quelque chose a changé (économise la batterie).
    if (etat.reduit) {
      const cle = [p.toFixed(4), affichee, survolee, largeurCss, hauteurCss, ratio, apparition < 1, sortie > 0, enMouvement].join("|");
      if (cle === derniereImage) return;
      derniereImage = cle;
    } else derniereImage = "";

    rendu.render(scene, camera);
    rappels.image(p, affichee, n);
  }

  function viser(x: number, y: number): number | null {
    const piece = construites[affichee];
    if (!piece || piece.breloques.length === 0) return null;
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
    // Seulement les breloques : la chaîne (des centaines de maillons) coûterait cher à chaque mouvement de souris.
    const touches = raycaster.intersectObjects(
      piece.breloques.map((b) => b.groupe),
      true,
    );
    for (const touche of touches) {
      let o: THREE.Object3D | null = touche.object;
      while (o && o.userData.breloque === undefined) o = o.parent;
      if (o) return o.userData.breloque as number;
    }
    return null;
  }

  function actif(oui: boolean) {
    if (oui === enMarche) return;
    enMarche = oui;
    if (oui) {
      precedent = performance.now();
      anim = requestAnimationFrame(image);
    } else cancelAnimationFrame(anim);
  }

  actif(true);

  return {
    viser,
    actif,
    detruire() {
      actif(false);
      for (const c of construites) c?.liberer();
      materiaux.liberer();
      environnement.dispose();
      rendu.dispose();
    },
  };
}
