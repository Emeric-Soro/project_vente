-- =============================================================
-- Décision du 21/12/2026 : achat direct, avec précommande possible.
-- Chaque bijou indique s'il est en stock, en précommande ou épuisé.
-- Les commandes elles-mêmes (et leur type) arrivent au J9-J10.
-- =============================================================

create type public.disponibilite as enum ('en_stock', 'precommande', 'epuise');

alter table public.bijoux
  add column disponibilite public.disponibilite not null default 'precommande',
  -- Date d'expédition annoncée aux clients en précommande (à saisir avant l'ouverture).
  add column expedition_prevue date,
  -- Nombre maximal de précommandes acceptées. Nul = pas de plafond.
  add column plafond_precommandes integer check (plafond_precommandes is null or plafond_precommandes > 0);

comment on column public.bijoux.acompte_pct is
  'Acompte demandé pour une précommande, en %. Nul = paiement intégral à la commande.';
