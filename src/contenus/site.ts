/*
 * Réglages et textes du site public.
 *
 * Les textes ci-dessous sont PROVISOIRES (J4) : ils décrivent ce qui est déjà décidé
 * (achat direct en précommande, paiement intégral en ligne) sans rien inventer sur la marque,
 * les matériaux ou la livraison. Les vrais textes remplaceront ceux-ci avant la mise en ligne (J14).
 * Les blocs « À venir » des pages signalent les informations que le client doit encore fournir.
 */

export const SITE = {
  nom: "SOCKA",
  /**
   * Numéro WhatsApp Business du client, format international sans espaces ni « + »
   * (ex. « 2250700000000 »). Tant qu'il est vide, aucun bouton WhatsApp n'est affiché.
   */
  whatsapp: "",
  /** Compte Instagram du client, sans « @ ». Vide : pas de lien. */
  instagram: "",
  /**
   * Bandeau « version de test » en haut des pages publiques.
   * À passer à false le jour de la mise en ligne publique (J15).
   */
  versionDeTest: true,
};

/** Menu principal, dans l'ordre d'affichage. */
export const NAVIGATION = [
  { href: "/collection", libelle: "Collection" },
  { href: "/parure", libelle: "La parure" },
  { href: "/atelier", libelle: "L’atelier" },
  { href: "/acquerir", libelle: "Acquérir" },
  { href: "/contact", libelle: "Contact" },
] as const;

/** Moyens de paiement prévus via CinetPay (décision du 21/12). */
export const MOYENS_PAIEMENT = ["Wave", "Orange Money", "MTN MoMo", "Moov Money", "Visa", "Mastercard"] as const;

/** Libellés des types de bijou, au singulier. */
export const LIBELLES_TYPE = {
  collier: "Collier",
  bracelet: "Bracelet",
  chaine_cheville: "Chaîne de cheville",
} as const;

export const TEXTES = {
  accueil: {
    surtitre: "Parure de trois pièces",
    accroche: "Trois bijoux, une même histoire.",
    chapo: "Un collier, un bracelet et une chaîne de cheville à breloques. Chaque motif a son histoire, à découvrir pièce par pièce.",
    breloquesTitre: "Chaque breloque raconte quelque chose",
    breloquesTexte:
      "Crânes pavés, plaque SOCKA, cadenas léopard, tête Afro… En haut de la page, la caméra s’arrête sur chaque breloque du bijou en 3D. Touchez-en une pour vous en approcher et lire sa fiche.",
  },
  /** Scène 3D de l'accueil (bijou qui tourne au défilement, puis visite des breloques). */
  scene: {
    indice: "Faites défiler",
    /** Grandes lignes qui défilent derrière le bijou (le nombre de breloques est ajouté devant la première). */
    lignes: ["breloques", "Chacune son histoire"],
    /** Tant que le client n'a pas écrit l'histoire d'une breloque (back-office, fiche du motif). */
    histoireAVenir: "Son histoire arrive bientôt.",
    lireFiche: "Lire sa fiche",
    choixPiece: "Choisir la pièce à voir en 3D",
    miniCarte: "Toutes les breloques",
    bientot: "Bientôt",
    finSurtitre: "La pièce complète",
    voirPiece: "Voir la pièce",
    toutesLesPieces: "Toute la collection",
    /** Annonce lue par les lecteurs d'écran quand la caméra arrive sur une breloque touchée. */
    arrivee: (nom: string, numero: number, total: number) => `${nom}, breloque ${numero} sur ${total}`,
  },
  collection: {
    chapo: "Les pièces SOCKA, à porter seules ou ensemble. D’autres bijoux rejoindront la collection.",
  },
  parure: {
    chapo: "Le collier, le bracelet et la chaîne de cheville sont pensés pour se porter ensemble : mêmes breloques, même esprit.",
    prix: "Le prix de la parure complète sera annoncé à l’ouverture des précommandes.",
  },
  produit: {
    descriptionParDefaut:
      "La description détaillée de ce bijou arrive bientôt : matériaux, dimensions et histoire de chaque breloque.",
    precommandeFermee: "Les précommandes en ligne ouvrent bientôt.",
    bientot: "Ce bijou sera dévoilé bientôt. Écrivez-nous pour être prévenu de sa sortie.",
    sansMotifs: "Les breloques de ce bijou seront dévoilées bientôt.",
  },
  /**
   * Atelier : page encore provisoire. L'histoire de la marque, la fabrication et les matériaux
   * doivent venir du client (premier jet de l'histoire SOCKA attendu) : chaque affiche du mur porte le tampon « À venir ».
   */
  atelier: {
    surtitre: "La maison",
    chapo: "Qui crée les bijoux SOCKA, comment ils sont fabriqués et avec quels matériaux : cette page racontera la maison.",
    /** Signature en tag (décorative). */
    signature: "Socka",
    stickerRond: "SOCKA ✦ PIÈCE PAR PIÈCE ✦ ",
    stickers: ["Pièce par pièce", "Streetwear"],
    ruban: ["SOCKA", "L’atelier", "Pièce par pièce", "Streetwear"],
    murTitre: "Bientôt sur ce mur",
    murTexte: "Chaque affiche attend son texte : voici ce que l’atelier racontera, dès que l’histoire de SOCKA sera écrite.",
    chapitres: [
      {
        titre: "Qui est SOCKA",
        aVenir: "L’histoire de la marque : qui crée les bijoux, d’où vient le nom, ce qui inspire les motifs.",
      },
      { titre: "La fabrication", aVenir: "Comment chaque pièce est dessinée puis réalisée, et par qui." },
      { titre: "Les matériaux", aVenir: "Métal, pierres, finitions, dimensions et poids de chaque bijou." },
      { titre: "Certificats et garantie", aVenir: "Les documents remis avec chaque bijou et ce que couvre la garantie." },
      { titre: "En images", aVenir: "Photos et vidéos de l’atelier, des esquisses aux pièces finies." },
    ],
    aSuivre: "À suivre",
    piecesTitre: "Les pièces",
    piecesTexte: "Collier, bracelet, chaîne de cheville : touchez une photo pour voir la pièce de près.",
  },
  acquerir: {
    chapo: "Les bijoux SOCKA s’achètent en précommande, directement sur le site. Voici comment ça se passe.",
  },
  contact: {
    chapo: "Une question sur un bijou, une précommande ou une collaboration ? Écrivez-nous, nous vous répondons.",
  },
} as const;
