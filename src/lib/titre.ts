/**
 * Taille d'un titre en Archivo élargie (capitales) pour que son mot le plus long tienne sur une ligne,
 * au lieu d'être coupé en plein mot (« MONOGRAM / ME »).
 * Une lettre fait au plus environ 1,05 fois la taille du texte (mesuré sur « MONOGRAMME ») ; on garde une marge.
 * À utiliser dans un conteneur de requête (classe « @container ») : 100cqi est sa largeur.
 *
 * @param max taille normale du titre (elle ne grandit jamais au-delà)
 * @param retrait place prise à côté du titre dans le conteneur (pastille, marge…)
 */
export function tailleAjustee(texte: string, max: string, retrait = "0px") {
  // On peut passer à la ligne après un trait d'union : « COFFRE- » et « FORT » comptent séparément.
  const lettres = Math.max(1, ...texte.split(/\s+|(?<=-)/).map((mot) => mot.length));
  return `min(${max}, calc((100cqi - ${retrait}) / ${(lettres * 1.08).toFixed(2)}))`;
}
