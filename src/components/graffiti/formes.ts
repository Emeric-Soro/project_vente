/**
 * Formes « faites main » des effets graffiti : bords de papier déchirés, coulures de peinture, éclaboussures.
 * Le hasard est reproductible : une même graine donne la même forme côté serveur et côté navigateur.
 */

/** Suite de nombres entre 0 et 1, toujours la même pour une même graine. */
export function alea(graine: string) {
  let a = 2166136261;
  for (const c of graine) {
    a ^= c.codePointAt(0) ?? 0;
    a = Math.imul(a, 16777619);
  }
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bord de papier déchiré en haut et en bas, pour clip-path. */
export function bordDechire(graine: string, profondeur = 7, pas = 28) {
  const h = alea(graine);
  const points: string[] = [];
  for (let i = 0; i <= pas; i++) points.push(`${((i / pas) * 100).toFixed(2)}% ${(h() * profondeur).toFixed(1)}px`);
  for (let i = pas; i >= 0; i--) {
    points.push(`${((i / pas) * 100).toFixed(2)}% calc(100% - ${(h() * profondeur).toFixed(1)}px)`);
  }
  return `polygon(${points.join(", ")})`;
}

/**
 * Où la peinture peut couler sous chaque capitale : position du pied de la lettre,
 * en fraction de sa largeur (0 = bord gauche). Les lettres sans pied net (apostrophe, tiret) ne coulent pas.
 */
const PIEDS: Record<string, number[]> = {
  A: [0.13, 0.87], B: [0.3, 0.62], C: [0.55], D: [0.3, 0.6], E: [0.32, 0.7], F: [0.17], G: [0.55],
  H: [0.16, 0.84], I: [0.5], J: [0.42], K: [0.17, 0.86], L: [0.3, 0.68], M: [0.12, 0.88], N: [0.15, 0.85],
  O: [0.5], P: [0.18], Q: [0.5], R: [0.18, 0.84], S: [0.5], T: [0.5], U: [0.5], V: [0.5], W: [0.3, 0.7],
  X: [0.15, 0.85], Y: [0.5], Z: [0.5],
};

export type Coulure = {
  /** Position du filet sous la lettre, en % de sa largeur. */
  x: number;
  /** Longueur et épaisseur, en em (relatives à la taille du titre). */
  longueur: number;
  largeur: number;
  /** Durée de la coulée et attente après le début du coup de bombe, en ms. */
  duree: number;
  attente: number;
};

/**
 * Coulures d'un titre peint à la bombe : un tableau aligné sur les lettres (null = pas de coulure).
 * Sur un titre de plusieurs mots, seule la fin coule (dernier mot), pour ne pas couler sur la ligne du dessous.
 */
export function coulures(texte: string, graine: string, { max = 4, longueurMax = 0.85, balayage = 1000 } = {}) {
  const h = alea(graine);
  const lettres = Array.from(texte);
  const debutDernierMot = texte.includes(" ") ? Array.from(texte.slice(0, texte.lastIndexOf(" ") + 1)).length : 0;
  const candidates: { i: number; x: number }[] = [];
  lettres.forEach((l, i) => {
    if (i < debutDernierMot) return;
    const base = l.normalize("NFD").replace(/\p{Diacritic}/gu, "").toUpperCase();
    const pieds = PIEDS[base] ?? (/[0-9]/.test(base) ? [0.5] : null);
    if (pieds) candidates.push({ i, x: pieds[Math.floor(h() * pieds.length)] });
  });
  // Mélange reproductible, puis on écarte les lettres voisines d'une coulure déjà choisie.
  for (let k = candidates.length - 1; k > 0; k--) {
    const j = Math.floor(h() * (k + 1));
    [candidates[k], candidates[j]] = [candidates[j], candidates[k]];
  }
  const nombre = Math.max(1, Math.min(max, Math.round(candidates.length / 2.2)));
  const choisies: { i: number; x: number }[] = [];
  for (const c of candidates) {
    if (choisies.length >= nombre) break;
    if (choisies.some((d) => Math.abs(d.i - c.i) < 2)) continue;
    choisies.push(c);
  }
  const resultat: (Coulure | null)[] = lettres.map(() => null);
  choisies.forEach((c, rang) => {
    // Une coulure longue (la plus spectaculaire), les autres plus courtes.
    const longueur = rang === 0 ? longueurMax * (0.8 + h() * 0.2) : longueurMax * (0.3 + h() * 0.45);
    resultat[c.i] = {
      x: Math.round(c.x * 100),
      longueur: Number(longueur.toFixed(3)),
      largeur: Number((0.06 + h() * 0.035).toFixed(3)),
      duree: Math.round(900 + h() * 700),
      // La peinture coule juste après le passage de la bombe sur la lettre.
      attente: Math.round((c.i / Math.max(1, lettres.length - 1)) * balayage * 0.85 + 120 + h() * 260),
    };
  });
  return resultat;
}

export type Goutte = { x: number; y: number; r: number };

/** Éclaboussure de bombe : une tache et des gouttes projetées autour (repère 0 à 100). */
export function eclaboussure(graine: string, gouttes = 26): Goutte[] {
  const h = alea(graine);
  const points: Goutte[] = [{ x: 50, y: 50, r: 8 + h() * 4 }];
  for (let k = 0; k < 5; k++) {
    const angle = h() * Math.PI * 2;
    points.push({ x: 50 + Math.cos(angle) * 6, y: 50 + Math.sin(angle) * 6, r: 4 + h() * 3 });
  }
  for (let k = 0; k < gouttes; k++) {
    const angle = h() * Math.PI * 2;
    const distance = 13 + Math.pow(h(), 0.75) * 34;
    const r = Math.max(0.5, (1 - distance / 52) * (0.8 + h() * 3.4));
    points.push({ x: 50 + Math.cos(angle) * distance, y: 50 + Math.sin(angle) * distance, r });
  }
  return points.map((p) => ({ x: Number(p.x.toFixed(2)), y: Number(p.y.toFixed(2)), r: Number(p.r.toFixed(2)) }));
}
