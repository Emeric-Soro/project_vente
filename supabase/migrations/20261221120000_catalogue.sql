-- =============================================================
-- J1 : structure du catalogue Parure SOCKA
-- Bijoux (collier, bracelet, chaîne de cheville), motifs (breloques)
-- partagés entre bijoux, position de chaque motif sur la chaîne,
-- et médias (photos, 360°, vidéos, modèles 3D).
--
-- Sécurité : RLS activée partout. Le public (rôles anon et
-- authenticated) ne lit que ce qui est publié. Aucune écriture
-- publique : le back-office (J3) écrira via des rôles dédiés.
-- =============================================================

-- Types --------------------------------------------------------

create type public.type_bijou as enum ('collier', 'bracelet', 'chaine_cheville');

-- brouillon : invisible ; bientot : page « Bientôt » + liste d'attente ;
-- publie : en vente ; archive : retiré.
create type public.statut_publication as enum ('brouillon', 'bientot', 'publie', 'archive');

create type public.type_media as enum ('photo', 'photo_360', 'macro', 'video', 'modele_3d');

-- Mise à jour automatique de mis_a_jour_le ------------------------

create function public.maj_horodatage()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.mis_a_jour_le := now();
  return new;
end;
$$;

-- Bijoux --------------------------------------------------------

create table public.bijoux (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type            public.type_bijou not null,
  nom             text not null check (char_length(nom) between 1 and 120),
  accroche        text check (char_length(accroche) <= 280),
  description     text,
  -- Prix en francs CFA (XOF), entier. Nul tant que le client n'a pas fixé le prix.
  prix_xof        bigint check (prix_xof is null or prix_xof > 0),
  -- Pourcentage d'acompte demandé à la commande (plan : acompte puis solde).
  acompte_pct     smallint check (acompte_pct is null or acompte_pct between 1 and 100),
  -- Nombre d'exemplaires (édition limitée). Nul = non limité.
  exemplaires     integer check (exemplaires is null or exemplaires >= 0),
  statut          public.statut_publication not null default 'brouillon',
  ordre           smallint not null default 0,
  cree_le         timestamptz not null default now(),
  mis_a_jour_le   timestamptz not null default now()
);

comment on table public.bijoux is 'Pièces de la parure SOCKA vendues sur le site.';

create trigger bijoux_maj before update on public.bijoux
  for each row execute function public.maj_horodatage();

-- Motifs (breloques) -------------------------------------------

create table public.motifs (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nom             text not null check (char_length(nom) between 1 and 120),
  -- Texte court affiché dans la fiche de « Le fil ».
  accroche        text check (char_length(accroche) <= 280),
  -- Histoire complète du motif (textes livrés au J8).
  histoire        text,
  materiaux       text,
  -- Couleur dominante (#rrggbb) pour le voile de couleur dans « Le fil ».
  couleur         text check (couleur is null or couleur ~ '^#[0-9a-f]{6}$'),
  statut          public.statut_publication not null default 'brouillon',
  cree_le         timestamptz not null default now(),
  mis_a_jour_le   timestamptz not null default now()
);

comment on table public.motifs is 'Breloques. Un même motif peut apparaître sur plusieurs bijoux.';

create trigger motifs_maj before update on public.motifs
  for each row execute function public.maj_horodatage();

-- Motifs placés sur un bijou, dans l'ordre de la chaîne ------------

create table public.bijou_motifs (
  id              uuid primary key default gen_random_uuid(),
  bijou_id        uuid not null references public.bijoux (id) on delete cascade,
  motif_id        uuid not null references public.motifs (id) on delete restrict,
  -- Ordre le long de la chaîne, de 1 à n. Sert au parcours de « Le fil ».
  position        smallint not null check (position > 0),
  -- Pièce maîtresse du bijou (pendentif du collier, centre du bracelet).
  est_central     boolean not null default false,
  -- Réglages 3D de ce motif sur ce bijou (point d'ancrage, caméra). Rempli au J6-J8.
  reglages_3d     jsonb not null default '{}'::jsonb,
  unique (bijou_id, position)
);

create index bijou_motifs_motif_idx on public.bijou_motifs (motif_id);

-- Médias ---------------------------------------------------------

create table public.medias (
  id              uuid primary key default gen_random_uuid(),
  -- Un média appartient soit à un bijou, soit à un motif.
  bijou_id        uuid references public.bijoux (id) on delete cascade,
  motif_id        uuid references public.motifs (id) on delete cascade,
  type            public.type_media not null,
  -- Chemin dans le stockage (R2 ou Supabase Storage), jamais une URL externe arbitraire.
  chemin          text not null check (chemin !~ '^[a-z]+://'),
  texte_alt       text not null default '',
  largeur         integer check (largeur is null or largeur > 0),
  hauteur         integer check (hauteur is null or hauteur > 0),
  ordre           smallint not null default 0,
  cree_le         timestamptz not null default now(),
  constraint medias_un_proprietaire check (num_nonnulls(bijou_id, motif_id) = 1)
);

create index medias_bijou_idx on public.medias (bijou_id);
create index medias_motif_idx on public.medias (motif_id);

-- Sécurité : RLS -------------------------------------------------

alter table public.bijoux       enable row level security;
alter table public.motifs       enable row level security;
alter table public.bijou_motifs enable row level security;
alter table public.medias       enable row level security;

-- Pas d'écriture publique : on retire tout, puis on rend la lecture seule.
revoke all on public.bijoux, public.motifs, public.bijou_motifs, public.medias from anon, authenticated;
grant select on public.bijoux, public.motifs, public.bijou_motifs, public.medias to anon, authenticated;

create policy "Lecture publique des bijoux visibles"
  on public.bijoux for select to anon, authenticated
  using (statut in ('publie', 'bientot'));

create policy "Lecture publique des motifs publiés"
  on public.motifs for select to anon, authenticated
  using (statut = 'publie');

create policy "Lecture publique des motifs placés sur un bijou visible"
  on public.bijou_motifs for select to anon, authenticated
  using (
    exists (
      select 1 from public.bijoux b
      where b.id = bijou_id and b.statut in ('publie', 'bientot')
    )
    and exists (
      select 1 from public.motifs m
      where m.id = motif_id and m.statut = 'publie'
    )
  );

create policy "Lecture publique des médias d'un bijou ou motif visible"
  on public.medias for select to anon, authenticated
  using (
    (bijou_id is not null and exists (
      select 1 from public.bijoux b
      where b.id = bijou_id and b.statut in ('publie', 'bientot')
    ))
    or
    (motif_id is not null and exists (
      select 1 from public.motifs m
      where m.id = motif_id and m.statut = 'publie'
    ))
  );
