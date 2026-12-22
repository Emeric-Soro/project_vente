import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Materiaux, beliere, construireBreloque, largeurDe } from "./breloques3d";
import type { PieceScene } from "./types";

/** Une breloque posée sur la pièce, avec ce qu'il faut pour la viser avec la caméra. */
export type BreloquePlacee = {
  /** Index de la breloque dans PieceScene.breloques. */
  index: number;
  groupe: THREE.Group;
  echelle: number;
  /** Centre du corps et direction de la face, dans le repère de la pièce. */
  centre: THREE.Vector3;
  normale: THREE.Vector3;
  /** Hauteur approximative (unités de la scène), pour cadrer. */
  taille: number;
  /** Largeur approximative vue de face, inclinaison comprise : la plaque SOCKA est bien plus large que haute. */
  largeur: number;
};

export type PieceConstruite = {
  racine: THREE.Group;
  breloques: BreloquePlacee[];
  largeur: number;
  hauteur: number;
  liberer(): void;
};

type Ordre = { b: PieceScene["breloques"][number]; index: number };

/**
 * Tour de la pièce, posé à plat face à nous comme sur les photos : s va de 0 (en haut, au fermoir)
 * à 1 dans le sens des aiguilles d'une montre. Le collier s'élargit en haut et forme un léger V en bas.
 */
function courbeTour(demiLargeur: number, demiHauteur: number, evasement: number, creux: number) {
  const points: THREE.Vector3[] = [];
  const n = 96;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const ecart = t - Math.PI;
    points.push(
      new THREE.Vector3(
        Math.sin(t) * demiLargeur * (1 + evasement * Math.cos(t)),
        Math.cos(t) * demiHauteur - creux * Math.exp(-((ecart / 0.34) ** 2)),
        -0.06 * (1 + Math.cos(t)),
      ),
    );
  }
  return new THREE.CatmullRomCurve3(points, true, "centripetal");
}

/** Périmètre d'une ellipse (formule de Ramanujan). */
function perimetreEllipse(a: number, b: number) {
  return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
}

/** Angle d'une direction, ramené entre -90° et 90° (une breloque reste à l'endroit). */
function angleDebout(direction: THREE.Vector3) {
  let a = Math.atan2(direction.y, direction.x);
  if (a > Math.PI / 2) a -= Math.PI;
  if (a < -Math.PI / 2) a += Math.PI;
  return a;
}

const SUIVI = 0.35;

/**
 * Construit le modèle provisoire d'une pièce : les breloques sont les maillons de la chaîne,
 * reliées par de courts maillons et des intercalaires sertis. Sur le collier, la pièce centrale pend sous le V ;
 * sur le bracelet, elle est dans le tour, en bas.
 */
export function construirePiece(piece: PieceScene, m: Materiaux): PieceConstruite {
  const estCollier = piece.type === "collier";
  const triees: Ordre[] = piece.breloques.map((b, index) => ({ b, index })).sort((a, z) => a.b.position - z.b.position);
  let iCentre = triees.findIndex((x) => x.b.estCentral);
  if (iCentre < 0 && triees.length > 0) iCentre = Math.floor(triees.length / 2);
  const pendentif = estCollier && iCentre >= 0 ? triees[iCentre] : null;
  const tour = pendentif ? triees.filter((x) => x !== pendentif) : triees;

  const hauteurBreloque = estCollier ? 0.3 : piece.type === "chaine_cheville" ? 0.22 : 0.27;
  const ecart = estCollier ? 0.07 : 0.055;
  const hauteurs = tour.map((x) => hauteurBreloque * (!estCollier && x.b.estCentral ? 1.3 : 1));
  const largeurs = tour.map((x, j) => largeurDe(x.b.slug) * hauteurs[j]);

  // Taille du tour : juste assez de place pour les breloques et leurs attaches.
  const rapport = estCollier ? 1.2 : 0.96;
  let etendues = largeurs.slice();
  let courbe = courbeTour(1, rapport, 0, 0);
  let positions: number[] = [];
  for (let passe = 0; passe < 3; passe++) {
    const necessaire = etendues.reduce((a, e) => a + e + ecart, 0);
    const a = necessaire / perimetreEllipse(1, rapport);
    courbe = courbeTour(a, a * rapport, estCollier ? 0.1 : 0.02, estCollier ? 0.1 * a : 0);
    const longueur = courbe.getLength();
    let cumul = 0;
    positions = etendues.map((e) => {
      const centre = (cumul + (e + ecart) / 2) / necessaire;
      cumul += e + ecart;
      return centre;
    });
    // Recale le tour : le fermoir (ou la première breloque) en haut, ou la pièce centrale du bracelet en bas.
    const iBas = tour.findIndex((x) => x.b.estCentral);
    let decalage = -positions[0];
    if (pendentif) {
      const jAvant = tour.findLastIndex((x) => x.b.position < pendentif.b.position);
      if (jAvant >= 0 && jAvant < tour.length - 1) decalage = 0.5 - (positions[jAvant] + positions[jAvant + 1]) / 2;
    } else if (iBas >= 0) decalage = 0.5 - positions[iBas];
    positions = positions.map((s) => (((s + decalage) % 1) + 1) % 1);
    // Étendue réelle le long de la chaîne : une breloque debout sur un côté occupe sa hauteur, pas sa largeur.
    const tangente = new THREE.Vector3();
    etendues = tour.map((_, j) => {
      courbe.getTangentAt(positions[j], tangente);
      const alpha = angleDebout(tangente) * (1 - SUIVI);
      return Math.abs(Math.cos(alpha)) * largeurs[j] + Math.abs(Math.sin(alpha)) * hauteurs[j];
    });
    void longueur;
  }
  const longueur = courbe.getLength();

  const contenu = new THREE.Group();
  const breloques: BreloquePlacee[] = [];
  const point = new THREE.Vector3();
  const tangente = new THREE.Vector3();

  tour.forEach(({ b, index }, j) => {
    courbe.getPointAt(positions[j], point);
    courbe.getTangentAt(positions[j], tangente);
    const groupe = new THREE.Group();
    const corps = construireBreloque(b.slug, b.couleur, m);
    groupe.add(corps);
    const echelle = hauteurs[j];
    groupe.scale.setScalar(echelle);
    groupe.position.copy(point);
    groupe.rotation.z = angleDebout(tangente) * SUIVI;
    groupe.userData.breloque = index;
    contenu.add(groupe);
    const alpha = groupe.rotation.z;
    breloques.push({
      index,
      groupe,
      echelle,
      centre: groupe.position.clone(),
      normale: new THREE.Vector3(0, 0, 1),
      taille: echelle * 1.1,
      largeur: (Math.abs(Math.cos(alpha)) * largeurs[j] + Math.abs(Math.sin(alpha)) * hauteurs[j]) * 1.1,
    });
  });

  // Maillons et intercalaires sertis entre deux breloques.
  const pas = estCollier ? 0.04 : 0.036;
  const epaisseur = estCollier ? 0.011 : 0.01;
  const maillons: THREE.Matrix4[] = [];
  const intercalaires: THREE.Matrix4[] = [];
  const reperes = courbe.computeFrenetFrames(400, true);
  const repere = (s: number) => {
    const i = Math.round((((s % 1) + 1) % 1) * 400) % 400;
    return { t: reperes.tangents[i], n: reperes.normals[i], b: reperes.binormals[i] };
  };
  const etirement = new THREE.Vector3(1.5, 1, 1);
  tour.forEach((_, j) => {
    const k = (j + 1) % tour.length;
    let debut = positions[j] + etendues[j] / 2 / longueur;
    let fin = positions[k] - etendues[k] / 2 / longueur;
    if (fin < debut) fin += 1;
    const n = Math.max(1, Math.round(((fin - debut) * longueur) / pas));
    for (let i = 0; i <= n; i++) {
      const s = debut + ((fin - debut) * i) / n;
      courbe.getPointAt(((s % 1) + 1) % 1, point);
      const { t, n: nrm, b } = repere(s);
      const mat = new THREE.Matrix4();
      if (i % 2 === 0) mat.makeBasis(t, nrm, b);
      else mat.makeBasis(t, b, nrm.clone().negate());
      mat.scale(etirement).setPosition(point);
      maillons.push(mat);
    }
    const milieu = (debut + fin) / 2;
    courbe.getPointAt(((milieu % 1) + 1) % 1, point);
    const { t, n: nrm, b } = repere(milieu);
    intercalaires.push(new THREE.Matrix4().makeBasis(t, nrm, b).setPosition(point));
    debut = fin;
  });
  const rayon = pas * 0.62 - epaisseur;
  const chaine = new THREE.InstancedMesh(new THREE.TorusGeometry(rayon, epaisseur, 8, 20), m.or, maillons.length);
  maillons.forEach((mat, i) => chaine.setMatrixAt(i, mat));
  const sertis = new THREE.InstancedMesh(new RoundedBoxGeometry(pas * 1.2, pas * 1.7, pas * 1.7, 2, pas * 0.35), m.diamant, intercalaires.length);
  intercalaires.forEach((mat, i) => sertis.setMatrixAt(i, mat));
  contenu.add(chaine, sertis);

  // Pièce centrale du collier, suspendue par sa bélière au creux du V.
  if (pendentif) {
    courbe.getPointAt(0.5, point);
    const hauteurPendentif = 0.68;
    const groupe = new THREE.Group();
    const attache = beliere(m);
    attache.scale.setScalar(hauteurPendentif * 0.42);
    const corps = construireBreloque(pendentif.b.slug, pendentif.b.couleur, m);
    corps.scale.setScalar(hauteurPendentif);
    corps.position.y = -hauteurPendentif * 0.42 * 0.5 - hauteurPendentif * 0.52;
    groupe.add(attache, corps);
    groupe.position.copy(point);
    groupe.userData.breloque = pendentif.index;
    contenu.add(groupe);
    breloques.push({
      index: pendentif.index,
      groupe,
      echelle: 1,
      centre: point.clone().add(new THREE.Vector3(0, corps.position.y, 0)),
      normale: new THREE.Vector3(0, 0, 1),
      taille: hauteurPendentif * 1.05,
      largeur: largeurDe(pendentif.b.slug) * hauteurPendentif * 1.05,
    });
  }

  // Légère inclinaison (le haut part vers l'arrière), puis centrage de la pièce sur l'origine.
  const racine = new THREE.Group();
  racine.add(contenu);
  contenu.rotation.x = -0.14;
  racine.updateMatrixWorld(true);
  const boite = new THREE.Box3().setFromObject(racine);
  const milieu = boite.getCenter(new THREE.Vector3());
  const dimensions = boite.getSize(new THREE.Vector3());
  contenu.position.sub(milieu);
  racine.updateMatrixWorld(true);
  for (const b of breloques) {
    b.centre.applyMatrix4(contenu.matrix);
    b.normale.applyQuaternion(contenu.quaternion);
  }

  // Dans l'ordre de la chaîne (celui de PieceScene.breloques) : c'est l'ordre de la visite.
  breloques.sort((x, y) => x.index - y.index);

  return {
    racine,
    breloques,
    largeur: dimensions.x,
    hauteur: dimensions.y,
    liberer() {
      racine.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
    },
  };
}

/** Matière grise ou blanche sans texture : typique d'un fichier de fabrication, on la remplace par l'or. */
function matiereNeutre(materiau: THREE.Material) {
  if (!(materiau instanceof THREE.MeshStandardMaterial) || materiau.map) return false;
  const hsl = { h: 0, s: 0, l: 0 };
  materiau.color.getHSL(hsl);
  return hsl.s < 0.12;
}

/**
 * Charge un modèle 3D (.glb) envoyé depuis le back-office : généré par IA aujourd'hui, fichier du fabricant ensuite.
 * Il est recentré et mis à l'échelle de la scène. Sans repères de breloques, la visite fait le tour du bijou.
 */
export async function chargerModele(url: string, m: Materiaux): Promise<PieceConstruite> {
  const [{ GLTFLoader }, { DRACOLoader, DRACO_GLTF_CONFIG }, { MeshoptDecoder }] = await Promise.all([
    import("three/addons/loaders/GLTFLoader.js"),
    import("three/addons/loaders/DRACOLoader.js"),
    import("three/addons/libs/meshopt_decoder.module.js"),
  ]);
  const chargeur = new GLTFLoader();
  // Modèles compressés (Draco) : le décodeur est fourni par three.js et publié avec le site au moment du build.
  // Il n'est téléchargé que si le fichier .glb en a besoin.
  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_GLTF_CONFIG);
  chargeur.setDRACOLoader(draco);
  chargeur.setMeshoptDecoder(MeshoptDecoder);
  try {
    const gltf = await chargeur.loadAsync(url);
    const objet = gltf.scene;
    const propres = new Set<THREE.Material>();
    objet.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const liste = Array.isArray(o.material) ? o.material : [o.material];
      const remplaces = liste.map((mat) => (matiereNeutre(mat) ? m.or : mat));
      for (const mat of liste) if (!remplaces.includes(mat)) mat.dispose();
      for (const mat of remplaces) if (mat !== m.or) propres.add(mat);
      o.material = Array.isArray(o.material) ? remplaces : remplaces[0];
    });

    const boite = new THREE.Box3().setFromObject(objet);
    const dimensions = boite.getSize(new THREE.Vector3());
    const echelle = 2.2 / Math.max(dimensions.x, dimensions.y, dimensions.z, 1e-6);
    objet.position.sub(boite.getCenter(new THREE.Vector3()));
    const racine = new THREE.Group();
    const contenu = new THREE.Group();
    contenu.scale.setScalar(echelle);
    contenu.add(objet);
    racine.add(contenu);
    return {
      racine,
      breloques: [],
      largeur: dimensions.x * echelle,
      hauteur: dimensions.y * echelle,
      liberer() {
        racine.traverse((o) => {
          if (o instanceof THREE.Mesh) o.geometry.dispose();
        });
        for (const mat of propres) {
          for (const valeur of Object.values(mat)) if (valeur instanceof THREE.Texture) valeur.dispose();
          mat.dispose();
        }
      },
    };
  } finally {
    draco.dispose();
  }
}
