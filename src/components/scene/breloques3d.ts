import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { texturePave, textureLeopard, textureLettres, textureMonogramme, textureBoucles } from "./textures";

/**
 * Breloques du modèle provisoire, construites en code d'après les photos du collier et du bracelet.
 * Sur les bijoux SOCKA, les breloques sont les maillons de la chaîne : chacune est dessinée centrée sur l'origine,
 * debout (+y), face vers +z, sur environ 1 unité de haut. La pièce centrale reçoit en plus une bélière.
 * Ce modèle sera remplacé par le fichier 3D du fabricant.
 */

export type FormeBreloque =
  | "crane"
  | "plaque"
  | "cadenas"
  | "medaillon"
  | "masque"
  | "coffre"
  | "visage"
  | "fermoir"
  | "tete"
  | "fleur"
  | "grillz";

/** Devine la forme d'une breloque d'après le nom court (slug) de son motif. */
export function formeDe(slug: string): FormeBreloque {
  const s = slug.toLowerCase();
  if (s.includes("fermoir")) return "fermoir";
  if (s.includes("crane")) return "crane";
  if (s.includes("plaque")) return "plaque";
  if (s.includes("cadenas")) return "cadenas";
  if (s.includes("masque")) return "masque";
  if (s.includes("coffre")) return "coffre";
  if (s.includes("dread") || s.includes("visage")) return "visage";
  if (s.includes("afro") || s.includes("tete")) return "tete";
  if (s.includes("fleur")) return "fleur";
  if (s.includes("grillz")) return "grillz";
  return "medaillon";
}

/** Largeur relative de chaque forme (la hauteur vaut environ 1). */
export function largeurDe(slug: string) {
  switch (formeDe(slug)) {
    case "plaque":
      return 1.75;
    case "fermoir":
      return 1.05;
    case "grillz":
      return 1.25;
    case "fleur":
      return 1.05;
    default:
      return 0.95;
  }
}

/** Couleurs vues sur les photos, quand le motif n'en a pas de plus précise. */
const TEINTES = {
  orange: "#e0581c",
  coeurFleur: "#f0a51c",
  peauSombre: "#3a2214",
  magenta: "#c4165c",
  rouge: "#b3122e",
  cuir: "#f1ebdd",
};

/** Matières partagées par toutes les breloques d'une pièce. */
export class Materiaux {
  readonly or: THREE.MeshPhysicalMaterial;
  readonly orMat: THREE.MeshPhysicalMaterial;
  readonly noir: THREE.MeshPhysicalMaterial;
  readonly blanc: THREE.MeshPhysicalMaterial;
  readonly diamant: THREE.MeshPhysicalMaterial;
  readonly boucles: THREE.MeshPhysicalMaterial;
  private readonly pave: THREE.Texture;
  private readonly caches = new Map<string, THREE.Material>();
  private readonly aLiberer: (THREE.Material | THREE.Texture)[] = [];

  constructor(private readonly famille: string) {
    this.pave = this.garder(texturePave());
    this.or = this.garder(
      new THREE.MeshPhysicalMaterial({ color: "#e6b450", metalness: 1, roughness: 0.18, clearcoat: 0.4, clearcoatRoughness: 0.08 }),
    );
    this.orMat = this.garder(new THREE.MeshPhysicalMaterial({ color: "#d9a845", metalness: 1, roughness: 0.38 }));
    this.noir = this.garder(new THREE.MeshPhysicalMaterial({ color: "#100b07", metalness: 0.1, roughness: 0.5, clearcoat: 0.5 }));
    this.blanc = this.garder(new THREE.MeshPhysicalMaterial({ color: "#fbf8f1", metalness: 0, roughness: 0.2, clearcoat: 1 }));
    const paveDiamant = this.garder(this.pave.clone());
    paveDiamant.repeat.set(3, 3);
    this.diamant = this.garder(
      new THREE.MeshPhysicalMaterial({ color: "#f6f4ee", metalness: 0.9, roughness: 0.05, bumpMap: paveDiamant, bumpScale: 3, clearcoat: 1 }),
    );
    const boucles = this.garder(textureBoucles());
    boucles.repeat.set(2.5, 2.5);
    this.boucles = this.garder(
      new THREE.MeshPhysicalMaterial({ color: "#e2ad45", metalness: 1, roughness: 0.3, bumpMap: boucles, bumpScale: 4 }),
    );
  }

  private garder<T extends THREE.Material | THREE.Texture>(objet: T): T {
    this.aLiberer.push(objet);
    return objet;
  }

  private memo<T extends THREE.Material>(cle: string, creer: () => T): T {
    const deja = this.caches.get(cle);
    if (deja) return deja as T;
    const m = this.garder(creer());
    this.caches.set(cle, m);
    return m;
  }

  /** Émail coloré, lisse et brillant. */
  email(couleur: string) {
    return this.memo(`email-${couleur}`, () =>
      new THREE.MeshPhysicalMaterial({ color: couleur, metalness: 0.05, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }),
    );
  }

  /** Pierres serties (pavé) de la couleur du motif. */
  pierres(couleur: string, repetition = 2.2) {
    return this.memo(`pave-${couleur}-${repetition}`, () => {
      const t = this.garder(this.pave.clone());
      t.repeat.set(repetition, repetition);
      return new THREE.MeshPhysicalMaterial({
        color: couleur,
        metalness: 0.35,
        roughness: 0.16,
        bumpMap: t,
        bumpScale: 3,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      });
    });
  }

  /** Lettres du mot (couche avant : pierres magenta ; couche de contour : or). */
  lettres(texte: string, contour: boolean) {
    return this.memo(`lettres-${texte}-${contour}`, () => {
      const t = this.garder(textureLettres(texte, this.famille, contour));
      if (contour) {
        return new THREE.MeshPhysicalMaterial({ color: "#e6b450", metalness: 1, roughness: 0.2, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide });
      }
      const pave = this.garder(this.pave.clone());
      pave.repeat.set(9, 4);
      return new THREE.MeshPhysicalMaterial({
        color: TEINTES.magenta,
        alphaMap: t,
        alphaTest: 0.5,
        bumpMap: pave,
        bumpScale: 3,
        metalness: 0.35,
        roughness: 0.16,
        clearcoat: 1,
        side: THREE.DoubleSide,
      });
    });
  }

  /** Face du médaillon : pierres rouges et monogramme en or. */
  monogramme(lettre: string) {
    return this.memo(`mono-${lettre}`, () => {
      const { couleur, metal } = textureMonogramme(lettre, this.famille, TEINTES.rouge);
      this.garder(couleur);
      this.garder(metal);
      return new THREE.MeshPhysicalMaterial({
        map: couleur,
        metalnessMap: metal,
        metalness: 1,
        roughnessMap: metal,
        roughness: 0.5,
        bumpMap: metal,
        bumpScale: 3,
        clearcoat: 1,
      });
    });
  }

  /** Émail crème tacheté de noir (cadenas). */
  leopard() {
    return this.memo("leopard", () => {
      const t = this.garder(textureLeopard(TEINTES.cuir));
      t.repeat.set(1.4, 1.4);
      return new THREE.MeshPhysicalMaterial({ map: t, metalness: 0.05, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
    });
  }

  liberer() {
    for (const o of this.aLiberer) o.dispose();
    this.aLiberer.length = 0;
    this.caches.clear();
  }
}

function maille(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function cylindreFace(rayon: number, epaisseur: number, mat: THREE.Material, x: number, y: number, z: number, segments = 32) {
  const c = maille(new THREE.CylinderGeometry(rayon, rayon, epaisseur, segments), mat, x, y, z);
  c.rotation.x = Math.PI / 2;
  return c;
}

/** Crâne serti de pierres de couleur : orbites cerclées d'or, dents en or. */
function crane(couleur: string, m: Materiaux) {
  const g = new THREE.Group();
  const pierres = m.pierres(couleur);
  const tete = maille(new THREE.SphereGeometry(0.5, 40, 30), pierres, 0, 0.08, 0);
  tete.scale.set(0.92, 0.95, 0.84);
  const bas = maille(new THREE.SphereGeometry(0.36, 32, 24), pierres, 0, -0.24, 0.06);
  bas.scale.set(1, 0.72, 0.86);
  g.add(tete, bas);
  const orbite = new THREE.SphereGeometry(0.14, 20, 14);
  const cercle = new THREE.TorusGeometry(0.145, 0.026, 10, 28);
  for (const s of [-1, 1]) {
    const o = maille(orbite, m.noir, 0.17 * s, -0.02, 0.33);
    o.scale.set(1, 1.08, 0.55);
    g.add(o, maille(cercle, m.or, 0.17 * s, -0.02, 0.38));
  }
  const nez = maille(new THREE.ConeGeometry(0.06, 0.12, 3), m.noir, 0, -0.18, 0.4);
  nez.rotation.z = Math.PI;
  g.add(nez);
  const dent = new RoundedBoxGeometry(0.06, 0.1, 0.05, 2, 0.015);
  for (let i = -2; i <= 2; i++) g.add(maille(dent, m.or, i * 0.068, -0.36, 0.3 - Math.abs(i) * 0.02));
  return g;
}

/** Fermoir boîte : cadre en or, dessus pavé de diamants. */
function fermoir(m: Materiaux) {
  const g = new THREE.Group();
  g.add(maille(new RoundedBoxGeometry(1, 0.72, 0.32, 4, 0.08), m.or));
  g.add(maille(new RoundedBoxGeometry(0.8, 0.52, 0.06, 3, 0.04), m.diamant, 0, 0, 0.16));
  g.add(cylindreFace(0.12, 0.08, m.or, 0, 0, 0.2, 24));
  for (const s of [-1, 1]) g.add(maille(new THREE.BoxGeometry(0.06, 0.5, 0.06), m.or, 0.46 * s, 0, 0.17));
  return g;
}

/** Cadenas : corps crème tacheté de noir, anse en or. */
function cadenas(m: Materiaux) {
  const g = new THREE.Group();
  g.add(maille(new THREE.TorusGeometry(0.24, 0.065, 14, 36, Math.PI), m.or, 0, 0.12, 0));
  for (const s of [-1, 1]) g.add(maille(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 14), m.or, 0.24 * s, 0.07, 0));
  g.add(maille(new RoundedBoxGeometry(0.86, 0.66, 0.44, 5, 0.18), m.leopard(), 0, -0.2, 0));
  const bord = maille(new THREE.TorusGeometry(0.4, 0.03, 10, 48), m.or, 0, -0.2, 0);
  bord.scale.set(1, 0.72, 1);
  bord.rotation.y = Math.PI / 2;
  g.add(bord);
  g.add(cylindreFace(0.06, 0.04, m.or, 0, -0.22, 0.22, 16));
  return g;
}

/** Médaillon : cerclage en or, face en pierres rouges avec monogramme. */
function medaillon(couleur: string | null, m: Materiaux) {
  const g = new THREE.Group();
  g.add(cylindreFace(0.48, 0.12, m.or, 0, 0, 0, 56));
  g.add(maille(new THREE.TorusGeometry(0.48, 0.05, 12, 64), m.or));
  const face = maille(new THREE.CircleGeometry(0.43, 56), couleur ? m.pierres(couleur) : m.monogramme("S"), 0, 0, 0.061);
  g.add(face);
  return g;
}

/** Masque doré, chevelure orange sertie. */
function masque(m: Materiaux) {
  const g = new THREE.Group();
  const cheveux = maille(new THREE.SphereGeometry(0.46, 36, 24), m.pierres(TEINTES.orange), 0, 0.2, -0.1);
  cheveux.scale.set(1, 0.68, 0.62);
  const visage = maille(new THREE.SphereGeometry(0.4, 40, 30), m.or, 0, -0.06, 0.06);
  visage.scale.set(0.82, 1.05, 0.72);
  g.add(cheveux, visage);
  for (const s of [-1, 1]) {
    const oeil = maille(new THREE.SphereGeometry(0.075, 16, 10), m.noir, 0.13 * s, -0.02, 0.36);
    oeil.scale.set(1.3, 0.45, 0.5);
    oeil.rotation.z = -0.2 * s;
    g.add(oeil);
  }
  const bouche = maille(new THREE.SphereGeometry(0.06, 16, 10), m.noir, 0, -0.3, 0.34);
  bouche.scale.set(1.5, 0.35, 0.5);
  g.add(bouche);
  return g;
}

/** Fleur : pétales de pierres orange, cœur doré. */
function fleur(m: Materiaux) {
  const g = new THREE.Group();
  const petale = new THREE.SphereGeometry(0.2, 22, 14);
  const pierres = m.pierres(TEINTES.orange, 1.4);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    const p = maille(petale, pierres, Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0);
    p.scale.set(0.5, 1, 0.32);
    p.rotation.z = -a;
    g.add(p);
  }
  const coeur = maille(new THREE.SphereGeometry(0.2, 28, 18), m.pierres(TEINTES.coeurFleur, 1.2), 0, 0, 0.05);
  coeur.scale.set(1, 1, 0.6);
  g.add(coeur, maille(new THREE.TorusGeometry(0.2, 0.025, 10, 36), m.or, 0, 0, 0.05));
  return g;
}

/** Coffre-fort : caisse en or, porte pavée de diamants, cadran et poignée. */
function coffre(m: Materiaux) {
  const g = new THREE.Group();
  g.add(maille(new RoundedBoxGeometry(0.88, 0.92, 0.5, 4, 0.07), m.or));
  g.add(maille(new RoundedBoxGeometry(0.7, 0.74, 0.05, 3, 0.04), m.diamant, 0, 0, 0.25));
  g.add(cylindreFace(0.17, 0.06, m.or, -0.06, 0.02, 0.29, 32));
  g.add(cylindreFace(0.07, 0.08, m.diamant, -0.06, 0.02, 0.31, 20));
  g.add(maille(new THREE.BoxGeometry(0.05, 0.3, 0.06), m.or, 0.22, 0.02, 0.31));
  for (const s of [-1, 1]) g.add(maille(new THREE.BoxGeometry(0.08, 0.1, 0.1), m.or, -0.44, 0.26 * s, 0.1));
  return g;
}

/** Visage aux dreadlocks : peau sombre, mèches et sourire en or. */
function visage(couleur: string, m: Materiaux) {
  const g = new THREE.Group();
  const tete = maille(new THREE.SphereGeometry(0.38, 36, 26), m.email(couleur === "#8a6a3a" ? TEINTES.peauSombre : couleur), 0, -0.02, 0.08);
  tete.scale.set(0.82, 1, 0.78);
  g.add(tete);
  const meche = new THREE.CapsuleGeometry(0.06, 0.6, 6, 12);
  for (let i = 0; i < 13; i++) {
    const a = -2.3 + (i / 12) * 4.6;
    const d = maille(meche, m.or, Math.sin(a) * 0.36, -0.08 + Math.max(0, Math.cos(a)) * 0.04, Math.cos(a) * 0.2 - 0.12);
    d.rotation.z = Math.sin(a) * 0.18;
    g.add(d);
  }
  const frange = maille(new THREE.SphereGeometry(0.3, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2.4), m.or, 0, 0.17, 0.02);
  frange.scale.set(1.05, 0.9, 1);
  g.add(frange);
  const sourire = maille(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 20, 1, false, -1.1, 2.2), m.or, 0, -0.2, 0.29);
  sourire.rotation.x = Math.PI / 2;
  sourire.rotation.y = Math.PI;
  g.add(sourire);
  for (const s of [-1, 1]) g.add(maille(new THREE.SphereGeometry(0.04, 12, 10), m.blanc, 0.12 * s, 0.04, 0.36));
  return g;
}

/** Tête Afro : coiffure en or bouclé, visage sombre, yeux dorés et crocs. */
function tete(m: Materiaux) {
  const g = new THREE.Group();
  const cheveux = maille(new THREE.SphereGeometry(0.55, 48, 36), m.boucles, 0, 0.1, -0.16);
  cheveux.scale.set(1, 0.92, 0.6);
  const visageMaille = maille(new THREE.SphereGeometry(0.4, 40, 30), m.pierres(TEINTES.peauSombre, 1.8), 0, -0.1, 0.1);
  visageMaille.scale.set(0.86, 0.96, 0.7);
  g.add(cheveux, visageMaille);
  // Silhouette de la coiffure : des touffes tout autour, sauf en bas où se trouve le visage.
  const touffe = new THREE.SphereGeometry(0.17, 20, 14);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    if (Math.cos(a) < -0.45) continue;
    const t = maille(touffe, m.boucles, Math.sin(a) * 0.5, 0.1 + Math.cos(a) * 0.46, -0.14);
    t.scale.set(1, 1, 0.7);
    g.add(t);
  }
  for (const s of [-1, 1]) {
    const oeil = maille(new THREE.SphereGeometry(0.075, 18, 12), m.or, 0.14 * s, -0.02, 0.34);
    oeil.scale.set(1.4, 0.8, 0.5);
    g.add(oeil);
  }
  const bouche = maille(new THREE.SphereGeometry(0.15, 24, 14), m.noir, 0, -0.27, 0.32);
  bouche.scale.set(1.3, 0.55, 0.45);
  g.add(bouche);
  const croc = new THREE.ConeGeometry(0.03, 0.09, 10);
  for (const [x, y, haut] of [
    [-0.1, -0.24, true],
    [0.1, -0.24, true],
    [-0.06, -0.31, false],
    [0.06, -0.31, false],
  ] as const) {
    const c = maille(croc, m.blanc, x, y, 0.37);
    if (haut) c.rotation.z = Math.PI;
    g.add(c);
  }
  return g;
}

/** Grillz : lèvres en or, dents serties de diamants. */
function grillz(m: Materiaux) {
  const g = new THREE.Group();
  const levres = maille(new THREE.TorusGeometry(0.42, 0.1, 16, 48), m.or);
  levres.scale.set(1.2, 0.62, 0.8);
  g.add(levres);
  const dent = new RoundedBoxGeometry(0.11, 0.16, 0.08, 2, 0.03);
  for (let i = 0; i < 6; i++) {
    const x = -0.33 + i * 0.132;
    g.add(maille(dent, m.diamant, x, 0.09, 0.04), maille(dent, m.diamant, x, -0.1, 0.04));
  }
  return g;
}

/** Plaque SOCKA en lettres graffiti : pierres magenta cernées d'or (couches empilées pour l'épaisseur). */
function plaque(m: Materiaux) {
  const g = new THREE.Group();
  const plan = new THREE.PlaneGeometry(1.8, 0.9);
  const contour = m.lettres("SOCKA", true);
  for (let i = 0; i < 7; i++) g.add(maille(plan, contour, 0, 0, -0.07 + i * 0.022));
  const face = m.lettres("SOCKA", false);
  g.add(maille(plan, face, 0, 0, 0.07));
  const dos = maille(plan, face, 0, 0, -0.072);
  dos.rotation.y = Math.PI;
  g.add(dos);
  g.rotation.z = 0.08;
  return g;
}

/** Bélière pavée de diamants, pour suspendre la pièce centrale du collier. */
export function beliere(m: Materiaux) {
  const g = new THREE.Group();
  const anneau = maille(new THREE.TorusGeometry(0.11, 0.035, 12, 28), m.or, 0, 0, 0);
  anneau.rotation.y = Math.PI / 2;
  g.add(anneau);
  g.add(maille(new RoundedBoxGeometry(0.2, 0.42, 0.14, 3, 0.06), m.diamant, 0, -0.3, 0));
  return g;
}

/** Construit une breloque à partir de son motif (centrée, debout, face vers +z). */
export function construireBreloque(slug: string, couleur: string, m: Materiaux): THREE.Group {
  switch (formeDe(slug)) {
    case "crane":
      return crane(couleur, m);
    case "plaque":
      return plaque(m);
    case "cadenas":
      return cadenas(m);
    case "masque":
      return masque(m);
    case "coffre":
      return coffre(m);
    case "fermoir":
      return fermoir(m);
    case "visage":
      return visage(couleur, m);
    case "tete":
      return tete(m);
    case "fleur":
      return fleur(m);
    case "grillz":
      return grillz(m);
    case "medaillon":
      return medaillon(slug.includes("medaillon") ? null : couleur, m);
  }
}
