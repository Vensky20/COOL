-- =====================================================================
-- COOL — Schéma de base de données (Phases 2 et 3)
-- À coller dans Supabase : SQL Editor → New query → Run
-- Sans danger à relancer (les tables existantes ne sont pas écrasées).
-- =====================================================================

-- ---------- PROFILS ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 50),
  bio          text not null default '' check (char_length(bio) <= 300),
  avatar_url   text,
  cover_url    text,
  skills       text[] not null default '{}' check (cardinality(skills) <= 15),
  interests    text[] not null default '{}' check (cardinality(interests) <= 15),
  created_at   timestamptz not null default now()
);

-- Crée automatiquement le profil quand quelqu'un s'inscrit.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  -- Pseudo de secours si le compte est créé sans pseudo (ex. depuis le tableau de bord Supabase).
  uname text := coalesce(nullif(lower(new.raw_user_meta_data->>'username'), ''), 'user_' || substr(replace(new.id::text, '-', ''), 1, 12));
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, uname, left(coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), uname), 50));
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rattrape les comptes créés avant l'installation de ce schéma (ils n'ont pas de profil).
insert into public.profiles (id, username, display_name)
select u.id, 'user_' || substr(replace(u.id::text, '-', ''), 1, 12), 'Utilisateur'
from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;

-- ---------- PUBLICATIONS ----------
create table if not exists public.posts (
  id                 uuid primary key default gen_random_uuid(),
  author_id          uuid not null references public.profiles(id) on delete cascade,
  title              text not null check (char_length(title) between 1 and 120),
  body               text not null default '' check (char_length(body) <= 2000),
  category           text not null default 'Autre'
                     check (category in ('Design','Code','Motion','Photo','Musique','Écriture','Autre')),
  is_collab_open     boolean not null default false,
  is_challenge_entry boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists posts_author_idx on public.posts (author_id);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

create table if not exists public.post_media (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  kind       text not null default 'image' check (kind in ('image','video')),
  path       text not null,
  url        text not null,
  created_at timestamptz not null default now()
);
create index if not exists post_media_post_idx on public.post_media (post_id);

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create table if not exists public.reactions (
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ---------- COMMUNAUTÉ ET MODÉRATION ----------
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  followed_id uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references public.profiles(id) on delete cascade,
  post_id          uuid references public.posts(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  reason           text not null check (reason in ('spam','harcelement','contenu_inapproprie','arnaque','autre')),
  details          text not null default '' check (char_length(details) <= 500),
  status           text not null default 'ouvert' check (status in ('ouvert','traite','rejete')),
  created_at       timestamptz not null default now(),
  check (post_id is not null or reported_user_id is not null)
);

-- =====================================================================
-- SÉCURITÉ : Row Level Security (qui a le droit de faire quoi)
-- =====================================================================
alter table public.profiles   enable row level security;
alter table public.posts      enable row level security;
alter table public.post_media enable row level security;
alter table public.comments   enable row level security;
alter table public.reactions  enable row level security;
alter table public.follows    enable row level security;
alter table public.blocks     enable row level security;
alter table public.reports    enable row level security;

-- Profils : lisibles par tous, modifiables uniquement par leur propriétaire.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select using (true);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Fonction sécurisée : dit si la personne connectée et "other" se sont bloquées (dans un sens ou l'autre).
-- Elle contourne la RLS de "blocks" mais ne renvoie qu'un oui/non sur les blocages de la personne connectée.
create or replace function public.is_blocked_with(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.blocks b
    where (b.blocker_id = (select auth.uid()) and b.blocked_id = other)
       or (b.blocker_id = other and b.blocked_id = (select auth.uid()))
  );
$$;
revoke all on function public.is_blocked_with(uuid) from public;
grant execute on function public.is_blocked_with(uuid) to anon, authenticated;

-- Publications : visibles par tous, sauf entre deux personnes qui se sont bloquées.
drop policy if exists "posts_select" on public.posts;
create policy "posts_select" on public.posts for select using (not public.is_blocked_with(author_id));
drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own" on public.posts for insert with check (author_id = (select auth.uid()));
drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own" on public.posts for update
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own" on public.posts for delete using (author_id = (select auth.uid()));

-- Médias : suivent la visibilité de la publication ; seul l'auteur ajoute/supprime.
drop policy if exists "media_select" on public.post_media;
create policy "media_select" on public.post_media for select
  using (exists (select 1 from public.posts p where p.id = post_media.post_id));
drop policy if exists "media_insert_own" on public.post_media;
create policy "media_insert_own" on public.post_media for insert
  with check (exists (select 1 from public.posts p where p.id = post_media.post_id and p.author_id = (select auth.uid())));
drop policy if exists "media_delete_own" on public.post_media;
create policy "media_delete_own" on public.post_media for delete
  using (exists (select 1 from public.posts p where p.id = post_media.post_id and p.author_id = (select auth.uid())));

-- Commentaires : l'auteur du commentaire OU de la publication peut supprimer.
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select
  using (not public.is_blocked_with(author_id) and exists (select 1 from public.posts p where p.id = comments.post_id));
drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own" on public.comments for insert with check (
  author_id = (select auth.uid())
  and exists (select 1 from public.posts p where p.id = comments.post_id)
);
drop policy if exists "comments_delete" on public.comments;
create policy "comments_delete" on public.comments for delete using (
  author_id = (select auth.uid())
  or exists (select 1 from public.posts p where p.id = comments.post_id and p.author_id = (select auth.uid()))
);

-- Réactions, abonnements : lisibles par tous, gérés par leur propriétaire.
drop policy if exists "reactions_select" on public.reactions;
create policy "reactions_select" on public.reactions for select using (true);
drop policy if exists "reactions_insert_own" on public.reactions;
create policy "reactions_insert_own" on public.reactions for insert with check (user_id = (select auth.uid()));
drop policy if exists "reactions_delete_own" on public.reactions;
create policy "reactions_delete_own" on public.reactions for delete using (user_id = (select auth.uid()));

drop policy if exists "follows_select" on public.follows;
create policy "follows_select" on public.follows for select using (true);
drop policy if exists "follows_insert_own" on public.follows;
create policy "follows_insert_own" on public.follows for insert
  with check (follower_id = (select auth.uid()) and not public.is_blocked_with(followed_id));
drop policy if exists "follows_delete_own" on public.follows;
create policy "follows_delete_own" on public.follows for delete using (follower_id = (select auth.uid()));

-- Blocages : privés (seul celui qui bloque les voit).
drop policy if exists "blocks_select_own" on public.blocks;
create policy "blocks_select_own" on public.blocks for select using (blocker_id = (select auth.uid()));
drop policy if exists "blocks_insert_own" on public.blocks;
create policy "blocks_insert_own" on public.blocks for insert with check (blocker_id = (select auth.uid()));
drop policy if exists "blocks_delete_own" on public.blocks;
create policy "blocks_delete_own" on public.blocks for delete using (blocker_id = (select auth.uid()));

-- Bloquer quelqu'un supprime les abonnements dans les DEUX sens.
create or replace function public.remove_follows_on_block() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and followed_id = new.blocked_id)
     or (follower_id = new.blocked_id and followed_id = new.blocker_id);
  return new;
end; $$;
drop trigger if exists blocks_remove_follows on public.blocks;
create trigger blocks_remove_follows after insert on public.blocks
  for each row execute function public.remove_follows_on_block();

-- Une seule fois le même signalement par personne et par publication.
delete from public.reports a using public.reports b
  where a.reporter_id = b.reporter_id and a.post_id = b.post_id and a.ctid > b.ctid;
create unique index if not exists reports_once_idx on public.reports (reporter_id, post_id);

-- Signalements : on peut en créer et voir les siens ; la modération se fait depuis le tableau de bord Supabase.
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports for insert with check (reporter_id = (select auth.uid()));
drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports for select using (reporter_id = (select auth.uid()));

-- =====================================================================
-- DROITS D'ACCÈS À L'API (obligatoire sur les projets Supabase récents)
-- Sans ces GRANT : "permission denied for table ...". La RLS ci-dessus reste appliquée.
-- =====================================================================
grant usage on schema public to anon, authenticated, service_role;
revoke all on public.profiles, public.posts, public.post_media, public.comments,
  public.reactions, public.follows, public.blocks, public.reports from anon, authenticated;

grant select on public.profiles, public.posts, public.post_media, public.comments,
  public.reactions, public.follows to anon, authenticated;
grant update (display_name, bio, avatar_url, cover_url, skills, interests) on public.profiles to authenticated;
grant insert, delete on public.posts, public.post_media, public.comments,
  public.reactions, public.follows, public.blocks to authenticated;
grant update (title, body) on public.posts to authenticated;
grant select on public.blocks, public.reports to authenticated;
grant insert (reporter_id, post_id, reason) on public.reports to authenticated;
grant all on public.profiles, public.posts, public.post_media, public.comments,
  public.reactions, public.follows, public.blocks, public.reports to service_role;

-- =====================================================================
-- STOCKAGE DES IMAGES (buckets publics en lecture, écriture limitée à son propre dossier)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars',    'avatars',    true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('covers',     'covers',     true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('post-media', 'post-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "cool_upload_own_folder" on storage.objects;
create policy "cool_upload_own_folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','covers','post-media') and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Nécessaire pour pouvoir supprimer un fichier (Supabase exige SELECT + DELETE).
drop policy if exists "cool_select_own_folder" on storage.objects;
create policy "cool_select_own_folder" on storage.objects for select to authenticated
  using (bucket_id in ('avatars','covers','post-media') and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "cool_update_own_folder" on storage.objects;
create policy "cool_update_own_folder" on storage.objects for update to authenticated
  using (bucket_id in ('avatars','covers','post-media') and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "cool_delete_own_folder" on storage.objects;
create policy "cool_delete_own_folder" on storage.objects for delete to authenticated
  using (bucket_id in ('avatars','covers','post-media') and (storage.foldername(name))[1] = (select auth.uid())::text);
