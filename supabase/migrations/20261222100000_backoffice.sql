-- =============================================================
-- J3 : back-office
-- Équipe et rôles, droits d'écriture du catalogue, fonctions de
-- réorganisation des motifs, stockage des médias.
--
-- Principe de sécurité : un membre de l'équipe n'a de droits qu'une
-- fois passé par la double authentification (jeton « aal2 »).
-- Les droits sont vérifiés par la base elle-même (RLS), pas seulement
-- par le site : même avec la clé publique, rien n'est modifiable
-- sans un compte autorisé et un code de l'application d'authentification.
-- =============================================================

-- Équipe et rôles ----------------------------------------------

-- proprietaire : tout, dont la gestion de l'équipe.
-- redacteur    : bijoux, motifs, histoires, médias.
-- vendeur      : demandes, clients, messages (écrans à venir au J9).
create type public.role_equipe as enum ('proprietaire', 'redacteur', 'vendeur');

create table public.equipe (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  email           text not null,
  nom             text check (char_length(nom) <= 120),
  role            public.role_equipe not null,
  cree_le         timestamptz not null default now(),
  mis_a_jour_le   timestamptz not null default now()
);

comment on table public.equipe is 'Comptes du back-office et leur rôle.';

create trigger equipe_maj before update on public.equipe
  for each row execute function public.maj_horodatage();

-- Rôle de la personne connectée, uniquement après double authentification.
-- security definer : lit la table equipe sans dépendre de ses propres règles RLS.
create function public.role_actuel()
returns public.role_equipe
language sql
stable
security definer
set search_path = ''
as $$
  select e.role
  from public.equipe e
  where e.user_id = auth.uid()
    and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

create function public.peut_editer_catalogue()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(public.role_actuel() in ('proprietaire', 'redacteur'), false)
$$;

revoke execute on function public.role_actuel() from public, anon;
revoke execute on function public.peut_editer_catalogue() from public, anon;
grant execute on function public.role_actuel() to authenticated;
grant execute on function public.peut_editer_catalogue() to authenticated;

-- Il reste toujours au moins un propriétaire.
create function public.garder_un_proprietaire()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.role = 'proprietaire'
     and (tg_op = 'DELETE' or new.role <> 'proprietaire')
     and not exists (
       select 1 from public.equipe
       where role = 'proprietaire' and user_id <> old.user_id
     )
  then
    raise exception 'Il doit rester au moins un propriétaire.' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger equipe_garder_proprietaire
  before update or delete on public.equipe
  for each row execute function public.garder_un_proprietaire();

alter table public.equipe enable row level security;
revoke all on public.equipe from anon, authenticated;
grant select, insert, update, delete on public.equipe to authenticated;

-- Chacun voit sa propre fiche (pour savoir son rôle) ; le propriétaire voit tout.
create policy "Lecture de sa fiche ou par le propriétaire"
  on public.equipe for select to authenticated
  using (user_id = (select auth.uid()) or (select public.role_actuel()) = 'proprietaire');

create policy "Le propriétaire ajoute"
  on public.equipe for insert to authenticated
  with check ((select public.role_actuel()) = 'proprietaire');

create policy "Le propriétaire modifie"
  on public.equipe for update to authenticated
  using ((select public.role_actuel()) = 'proprietaire')
  with check ((select public.role_actuel()) = 'proprietaire');

create policy "Le propriétaire retire"
  on public.equipe for delete to authenticated
  using ((select public.role_actuel()) = 'proprietaire');

-- Catalogue : lecture complète pour l'équipe, écriture pour la rédaction ----

grant insert, update, delete on public.bijoux, public.motifs, public.bijou_motifs, public.medias to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['bijoux', 'motifs', 'bijou_motifs', 'medias'] loop
    execute format(
      'create policy "L''équipe lit tout" on public.%I for select to authenticated
         using ((select public.role_actuel()) is not null)', t);
    execute format(
      'create policy "La rédaction ajoute" on public.%I for insert to authenticated
         with check ((select public.peut_editer_catalogue()))', t);
    execute format(
      'create policy "La rédaction modifie" on public.%I for update to authenticated
         using ((select public.peut_editer_catalogue()))
         with check ((select public.peut_editer_catalogue()))', t);
    execute format(
      'create policy "La rédaction supprime" on public.%I for delete to authenticated
         using ((select public.peut_editer_catalogue()))', t);
  end loop;
end;
$$;

-- Ordre des motifs sur la chaîne -------------------------------

-- Contrainte vérifiée en fin de transaction, pour pouvoir échanger deux positions.
alter table public.bijou_motifs drop constraint bijou_motifs_bijou_id_position_key;
alter table public.bijou_motifs
  add constraint bijou_motifs_bijou_id_position_key
  unique (bijou_id, position) deferrable initially deferred;

-- Une seule pièce centrale par bijou.
create unique index bijou_motifs_un_central on public.bijou_motifs (bijou_id) where est_central;

-- Ajoute un motif en fin de chaîne.
create function public.ajouter_motif_place(p_bijou uuid, p_motif uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.peut_editer_catalogue() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  perform 1 from public.bijoux where id = p_bijou for update;
  insert into public.bijou_motifs (bijou_id, motif_id, position)
  select p_bijou, p_motif, coalesce(max(position), 0) + 1
  from public.bijou_motifs where bijou_id = p_bijou
  returning id into v_id;
  return v_id;
end;
$$;

-- Avance (-1) ou recule (+1) un motif d'une place.
create function public.deplacer_motif_place(p_id uuid, p_sens integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_bijou uuid;
  v_pos smallint;
  v_voisin uuid;
  v_pos_voisin smallint;
begin
  if not public.peut_editer_catalogue() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  select bijou_id, position into v_bijou, v_pos
  from public.bijou_motifs where id = p_id for update;
  if not found then
    raise exception 'Motif introuvable' using errcode = 'P0002';
  end if;

  select id, position into v_voisin, v_pos_voisin
  from public.bijou_motifs
  where bijou_id = v_bijou
    and case when p_sens < 0 then position < v_pos else position > v_pos end
  order by case when p_sens < 0 then -position else position end
  limit 1
  for update;

  if v_voisin is null then
    return;
  end if;
  update public.bijou_motifs set position = v_pos_voisin where id = p_id;
  update public.bijou_motifs set position = v_pos where id = v_voisin;
end;
$$;

-- Retire un motif et resserre la numérotation.
create function public.retirer_motif_place(p_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_bijou uuid;
  v_pos smallint;
begin
  if not public.peut_editer_catalogue() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  delete from public.bijou_motifs where id = p_id
  returning bijou_id, position into v_bijou, v_pos;
  if v_bijou is null then
    return;
  end if;
  update public.bijou_motifs set position = position - 1
  where bijou_id = v_bijou and position > v_pos;
end;
$$;

-- Désigne la pièce centrale (ou l'enlève si p_central = false).
create function public.definir_motif_central(p_id uuid, p_central boolean)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_bijou uuid;
begin
  if not public.peut_editer_catalogue() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  select bijou_id into v_bijou from public.bijou_motifs where id = p_id;
  if v_bijou is null then
    raise exception 'Motif introuvable' using errcode = 'P0002';
  end if;
  update public.bijou_motifs set est_central = false where bijou_id = v_bijou and est_central;
  if p_central then
    update public.bijou_motifs set est_central = true where id = p_id;
  end if;
end;
$$;

revoke execute on function public.ajouter_motif_place(uuid, uuid) from public, anon;
revoke execute on function public.deplacer_motif_place(uuid, integer) from public, anon;
revoke execute on function public.retirer_motif_place(uuid) from public, anon;
revoke execute on function public.definir_motif_central(uuid, boolean) from public, anon;
grant execute on function public.ajouter_motif_place(uuid, uuid) to authenticated;
grant execute on function public.deplacer_motif_place(uuid, integer) to authenticated;
grant execute on function public.retirer_motif_place(uuid) to authenticated;
grant execute on function public.definir_motif_central(uuid, boolean) to authenticated;

-- Médias : chemins rangés par propriétaire --------------------------

alter table public.medias
  add constraint medias_chemin_range check (
    (bijou_id is not null and chemin like 'bijoux/' || bijou_id::text || '/%')
    or (motif_id is not null and chemin like 'motifs/' || motif_id::text || '/%')
  );

-- Stockage des fichiers ------------------------------------------

-- Seau public en lecture (les photos s'affichent sur le site), 50 Mo par fichier.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'medias', 'medias', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'model/gltf-binary']
)
on conflict (id) do nothing;

create policy "La rédaction envoie des médias"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'medias' and (select public.peut_editer_catalogue()));

create policy "La rédaction remplace des médias"
  on storage.objects for update to authenticated
  using (bucket_id = 'medias' and (select public.peut_editer_catalogue()))
  with check (bucket_id = 'medias' and (select public.peut_editer_catalogue()));

create policy "La rédaction supprime des médias"
  on storage.objects for delete to authenticated
  using (bucket_id = 'medias' and (select public.peut_editer_catalogue()));
