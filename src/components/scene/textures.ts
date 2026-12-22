import * as THREE from "three";

/**
 * Textures dessinées dans le navigateur (aucun fichier à télécharger) :
 * pavé de pierres, pelage léopard, gravures, boucles de cheveux.
 */

/** Tirage pseudo-aléatoire stable : les mêmes taches et les mêmes pierres à chaque visite. */
export function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toile(largeur: number, hauteur = largeur) {
  const c = document.createElement("canvas");
  c.width = largeur;
  c.height = hauteur;
  const g = c.getContext("2d");
  if (!g) throw new Error("Dessin 2D indisponible");
  return { c, g };
}

function versTexture(c: HTMLCanvasElement, enCouleur: boolean, repeter = true) {
  const t = new THREE.CanvasTexture(c);
  if (enCouleur) t.colorSpace = THREE.SRGBColorSpace;
  if (repeter) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Dessine une forme à sa place et sur les bords opposés, pour que la texture se répète sans couture. */
function partout(largeur: number, hauteur: number, x: number, y: number, marge: number, dessiner: (x: number, y: number) => void) {
  for (const dx of [-largeur, 0, largeur]) {
    for (const dy of [-hauteur, 0, hauteur]) {
      const px = x + dx;
      const py = y + dy;
      if (px > -marge && px < largeur + marge && py > -marge && py < hauteur + marge) dessiner(px, py);
    }
  }
}

/** Pavé de petites pierres serrées (relief), pour les crânes pavés et les centres de fleurs. */
export function texturePave() {
  const pas = 16;
  const lignes = 16;
  const largeur = 256;
  const hauteur = Math.round(lignes * pas * 0.866);
  const { c, g } = toile(largeur, hauteur);
  g.fillStyle = "#000";
  g.fillRect(0, 0, largeur, hauteur);
  for (let r = 0; r < lignes; r++) {
    const y = r * pas * 0.866;
    for (let x = r % 2 ? pas / 2 : 0; x < largeur; x += pas) {
      partout(largeur, hauteur, x, y, pas, (px, py) => {
        const d = g.createRadialGradient(px - pas * 0.14, py - pas * 0.16, 0.5, px, py, pas * 0.5);
        d.addColorStop(0, "#ffffff");
        d.addColorStop(0.55, "#c8c8c8");
        d.addColorStop(0.9, "#3a3a3a");
        d.addColorStop(1, "#000000");
        g.fillStyle = d;
        g.beginPath();
        g.arc(px, py, pas * 0.47, 0, Math.PI * 2);
        g.fill();
      });
    }
  }
  return versTexture(c, false);
}

/** Émail crème tacheté de noir (cadenas « léopard » des photos). */
export function textureLeopard(fond: string) {
  const taille = 256;
  const { c, g } = toile(taille);
  g.fillStyle = fond;
  g.fillRect(0, 0, taille, taille);
  const tirer = hasard(7);
  for (let i = 0; i < 30; i++) {
    const x = tirer() * taille;
    const y = tirer() * taille;
    const r = 10 + tirer() * 10;
    const morceaux = 3 + Math.floor(tirer() * 3);
    const angles = Array.from({ length: morceaux }, (_, k) => (k / morceaux) * Math.PI * 2 + tirer() * 0.6);
    const plein = tirer() < 0.35;
    partout(taille, taille, x, y, r * 2, (px, py) => {
      g.fillStyle = "#14100c";
      if (plein) {
        g.beginPath();
        g.ellipse(px, py, r * 0.55, r * 0.45, 0.4, 0, Math.PI * 2);
        g.fill();
        return;
      }
      for (const a of angles) {
        g.beginPath();
        g.ellipse(px + Math.cos(a) * r * 0.8, py + Math.sin(a) * r * 0.7, r * 0.32, r * 0.18, a + Math.PI / 2, 0, Math.PI * 2);
        g.fill();
      }
    });
  }
  return versTexture(c, true);
}

function regler(g: CanvasRenderingContext2D, famille: string, taille: number) {
  g.font = `italic 900 ${taille}px ${famille}`;
  if ("fontStretch" in g) (g as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "expanded";
}

/**
 * Lettres graffiti (masque de transparence) : blanc = matière, noir = vide.
 * Avec contour, les lettres sont épaissies : la couche en or dépasse autour des pierres.
 */
export function textureLettres(texte: string, famille: string, contour: boolean, largeur = 1024, hauteur = 512) {
  const { c, g } = toile(largeur, hauteur);
  g.fillStyle = "#000";
  g.fillRect(0, 0, largeur, hauteur);
  let taille = hauteur * 0.8;
  regler(g, famille, taille);
  const largeurTexte = (t: string) => g.measureText(t).width;
  const total = largeurTexte(texte) * 0.94;
  if (total > largeur * 0.86) {
    taille *= (largeur * 0.86) / total;
    regler(g, famille, taille);
  }
  // Lettres posées une à une, un peu de travers, comme un tag.
  const lettres = [...texte];
  const pas = lettres.map((l) => largeurTexte(l) * 0.94);
  let x = (largeur - pas.reduce((a, b) => a + b, 0)) / 2;
  g.textBaseline = "middle";
  g.lineJoin = "round";
  lettres.forEach((l, i) => {
    g.save();
    g.translate(x + pas[i] / 2, hauteur / 2 + (i % 2 ? -1 : 1) * taille * 0.06);
    g.rotate((i % 2 ? 1 : -1) * 0.06);
    g.textAlign = "center";
    if (contour) {
      g.strokeStyle = "#fff";
      g.lineWidth = taille * 0.16;
      g.strokeText(l, 0, 0);
    }
    g.fillStyle = "#fff";
    g.fillText(l, 0, 0);
    g.restore();
    x += pas[i];
  });
  return versTexture(c, false, false);
}

/** Face du médaillon : pierres d'une couleur et monogramme en or (texture de couleur + carte du métal). */
export function textureMonogramme(lettre: string, famille: string, fond: string) {
  const taille = 512;
  const couleur = toile(taille);
  const metal = toile(taille);
  couleur.g.fillStyle = fond;
  couleur.g.fillRect(0, 0, taille, taille);
  metal.g.fillStyle = "#1a1a1a";
  metal.g.fillRect(0, 0, taille, taille);
  // Pierres : petits ronds plus clairs.
  const pas = 22;
  for (let y = pas / 2; y < taille; y += pas * 0.866) {
    const decale = Math.round(y / (pas * 0.866)) % 2 ? pas / 2 : 0;
    for (let x = decale; x < taille; x += pas) {
      const d = couleur.g.createRadialGradient(x - 3, y - 3, 1, x, y, pas * 0.5);
      d.addColorStop(0, "rgba(255,255,255,0.55)");
      d.addColorStop(0.5, "rgba(255,255,255,0)");
      d.addColorStop(1, "rgba(0,0,0,0.45)");
      couleur.g.fillStyle = d;
      couleur.g.beginPath();
      couleur.g.arc(x, y, pas * 0.48, 0, Math.PI * 2);
      couleur.g.fill();
    }
  }
  for (const { g, encre } of [
    { g: couleur.g, encre: "#e6b450" },
    { g: metal.g, encre: "#ffffff" },
  ]) {
    g.strokeStyle = encre;
    g.lineWidth = 26;
    g.beginPath();
    g.arc(taille / 2, taille / 2, taille * 0.46, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = encre;
    g.textAlign = "center";
    g.textBaseline = "middle";
    regler(g, famille, taille * 0.56);
    g.fillText(lettre, taille / 2, taille / 2 + taille * 0.02);
  }
  return { couleur: versTexture(couleur.c, true, false), metal: versTexture(metal.c, false, false) };
}

/** Boucles serrées (relief), pour la coiffure afro. */
export function textureBoucles() {
  const taille = 256;
  const { c, g } = toile(taille);
  g.fillStyle = "#000";
  g.fillRect(0, 0, taille, taille);
  const tirer = hasard(21);
  for (let i = 0; i < 900; i++) {
    const x = tirer() * taille;
    const y = tirer() * taille;
    const r = 3 + tirer() * 4;
    partout(taille, taille, x, y, r * 2, (px, py) => {
      const d = g.createRadialGradient(px - r * 0.3, py - r * 0.3, 0.3, px, py, r);
      d.addColorStop(0, "#ffffff");
      d.addColorStop(0.6, "#9a9a9a");
      d.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = d;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    });
  }
  return versTexture(c, false);
}
