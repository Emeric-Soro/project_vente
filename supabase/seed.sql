-- =============================================================
-- Données de départ (développement local et première mise en ligne).
-- Textes et prix provisoires : à remplacer depuis le back-office.
-- =============================================================

insert into public.bijoux (slug, type, nom, accroche, statut, ordre) values
  ('collier-socka',         'collier',         'Collier SOCKA',          'Le grand pendentif tête Afro et ses breloques.', 'publie',  1),
  ('bracelet-socka',        'bracelet',        'Bracelet SOCKA',         'La tête Afro au centre, entourée de ses breloques.', 'publie',  2),
  ('chaine-cheville-socka', 'chaine_cheville', 'Chaîne de cheville SOCKA', 'Bientôt disponible.', 'bientot', 3);

insert into public.motifs (slug, nom, couleur, statut) values
  ('crane-vert',          'Crâne vert',           '#2f7d4a', 'publie'),
  ('crane-rouge',         'Crâne rouge',          '#b3262e', 'publie'),
  ('crane-bleu',          'Crâne bleu',           '#2a5aa8', 'publie'),
  ('crane-sombre',        'Crâne sombre',         '#2b2622', 'publie'),
  ('plaque-socka',        'Plaque SOCKA',         '#c9a24a', 'publie'),
  ('cadenas-leopard',     'Cadenas léopard',      '#b8863b', 'publie'),
  ('medaillon-monogramme','Médaillon monogramme', '#c9a24a', 'publie'),
  ('masque-dore-orange',  'Masque doré orange',   '#d9822b', 'publie'),
  ('coffre-fort',         'Coffre-fort',          '#a88b4a', 'publie'),
  ('visage-dreadlocks',   'Visage dreadlocks',    '#8a6a3a', 'publie'),
  ('fermoir-coffret',     'Fermoir coffret',      '#c9a24a', 'publie'),
  ('tete-afro',           'Tête Afro',            '#c9a24a', 'publie'),
  ('fleur',               'Fleur',                '#d4af5a', 'publie'),
  ('grillz',              'Grillz',               '#d4af5a', 'publie');

-- Ordre le long de la chaîne, d'après les photos du 21/12 : dans le sens des aiguilles d'une montre,
-- en partant du fermoir en haut. Modifiable ensuite dans le back-office (fiche du bijou).
with ordre (bijou, motif, position, central) as (
  values
    -- Collier : 11 motifs communs + 2 fleurs + tête Afro en pendentif.
    ('collier-socka', 'fermoir-coffret',       1, false),
    ('collier-socka', 'crane-vert',            2, false),
    ('collier-socka', 'cadenas-leopard',       3, false),
    ('collier-socka', 'medaillon-monogramme',  4, false),
    ('collier-socka', 'masque-dore-orange',    5, false),
    ('collier-socka', 'fleur',                 6, false),
    ('collier-socka', 'crane-bleu',            7, false),
    ('collier-socka', 'tete-afro',             8, true),
    ('collier-socka', 'crane-rouge',           9, false),
    ('collier-socka', 'fleur',                10, false),
    ('collier-socka', 'coffre-fort',          11, false),
    ('collier-socka', 'visage-dreadlocks',    12, false),
    ('collier-socka', 'crane-sombre',         13, false),
    ('collier-socka', 'plaque-socka',         14, false),
    -- Bracelet : 11 motifs communs + 2 grillz + tête Afro au centre.
    ('bracelet-socka', 'fermoir-coffret',       1, false),
    ('bracelet-socka', 'crane-vert',            2, false),
    ('bracelet-socka', 'cadenas-leopard',       3, false),
    ('bracelet-socka', 'medaillon-monogramme',  4, false),
    ('bracelet-socka', 'masque-dore-orange',    5, false),
    ('bracelet-socka', 'grillz',                6, false),
    ('bracelet-socka', 'crane-bleu',            7, false),
    ('bracelet-socka', 'tete-afro',             8, true),
    ('bracelet-socka', 'crane-rouge',           9, false),
    ('bracelet-socka', 'grillz',               10, false),
    ('bracelet-socka', 'visage-dreadlocks',    11, false),
    ('bracelet-socka', 'coffre-fort',          12, false),
    ('bracelet-socka', 'crane-sombre',         13, false),
    ('bracelet-socka', 'plaque-socka',         14, false)
)
insert into public.bijou_motifs (bijou_id, motif_id, position, est_central)
select b.id, m.id, o.position, o.central
from ordre o
join public.bijoux b on b.slug = o.bijou
join public.motifs m on m.slug = o.motif;
