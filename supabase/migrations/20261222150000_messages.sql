-- =============================================================
-- J4 : messages du formulaire de contact
--
-- Les visiteurs peuvent seulement ENVOYER un message (aucune lecture).
-- L'équipe, passée par la double authentification, les lit et les
-- marque comme traités. Les règles de longueur et de format sont
-- vérifiées par la base elle-même, pas seulement par le site.
-- =============================================================

create type public.sujet_message as enum ('bijou', 'precommande', 'collaboration', 'autre');

create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  cree_le     timestamptz not null default now(),
  nom         text not null check (char_length(nom) between 1 and 120),
  email       text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  telephone   text check (telephone is null or telephone ~ '^\+?[0-9 ().-]{6,25}$'),
  sujet       public.sujet_message not null,
  bijou_id    uuid references public.bijoux (id) on delete set null,
  message     text not null check (char_length(message) between 10 and 4000),
  traite      boolean not null default false,
  traite_le   timestamptz,
  -- Il faut au moins un moyen de répondre.
  constraint messages_moyen_de_reponse check (email is not null or telephone is not null)
);

comment on table public.messages is 'Messages envoyés depuis la page Contact.';

create index messages_a_traiter on public.messages (cree_le desc) where not traite;

alter table public.messages enable row level security;

-- Droits par colonne : un visiteur ne choisit ni la date, ni l'état « traité ».
revoke all on public.messages from anon, authenticated;
grant insert (nom, email, telephone, sujet, bijou_id, message) on public.messages to anon, authenticated;
grant select on public.messages to authenticated;
grant update (traite, traite_le) on public.messages to authenticated;

create policy "Tout le monde peut envoyer un message"
  on public.messages for insert to anon, authenticated
  with check (true);

create policy "L'équipe lit les messages"
  on public.messages for select to authenticated
  using ((select public.role_actuel()) is not null);

create policy "L'équipe marque les messages traités"
  on public.messages for update to authenticated
  using ((select public.role_actuel()) is not null)
  with check ((select public.role_actuel()) is not null);
