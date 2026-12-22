/** Clé du choix de thème dans le navigateur. */
export const CLE_THEME = "socka-theme";

/**
 * Exécuté dans <head> avant le premier affichage : applique le thème choisi
 * par le visiteur pour éviter un éclair de la mauvaise couleur.
 * Sans choix enregistré, la page suit le réglage du téléphone.
 */
export const SCRIPT_THEME = `(function(){try{var t=localStorage.getItem("${CLE_THEME}");if(t==="ecrin"||t==="nuit")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
