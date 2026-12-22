-- Remet les breloques du collier et du bracelet dans l'ordre des photos du 21/12 :
-- dans le sens des aiguilles d'une montre, en partant du fermoir en haut.
-- La scène 3D de l'accueil place les breloques dans cet ordre.
--
-- À coller dans l'éditeur SQL de Supabase (SQL Editor > New query), puis « Run ».
-- Ne touche qu'à l'ordre des breloques de ces deux bijoux. On peut relancer le script sans risque.

begin;

delete from public.bijou_motifs
where bijou_id in (select id from public.bijoux where slug in ('collier-socka', 'bracelet-socka'));

insert into public.bijou_motifs (bijou_id, motif_id, position, est_central)
select b.id, m.id, o.position, o.central
from (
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
) as o (bijou, motif, position, central)
join public.bijoux b on b.slug = o.bijou
join public.motifs m on m.slug = o.motif;

commit;
