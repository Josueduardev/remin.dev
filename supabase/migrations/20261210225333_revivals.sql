-- Análisis de repos (revive). Lecturas públicas solo de filas 'public';
-- filas 'private' solo para su propietario autenticado. Escritura solo con service_role.

create table public.revivals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  gh_user text not null check (gh_user ~ '^[A-Za-z0-9](-?[A-Za-z0-9]){0,38}$'),
  repo text not null check (repo ~ '^[A-Za-z0-9._-]{1,100}$'),
  days_dead integer check (days_dead >= 0),
  deploy_url text check (deploy_url is null or deploy_url ~ '^https?://'),
  deploy_status text not null default 'sin_verificar'
    check (deploy_status in ('en_linea', 'caido', 'sin_verificar')),
  result jsonb not null,
  epitaph text,
  created_at timestamptz not null default now(),
  -- Las filas públicas son anónimas (caché compartida); las privadas siempre tienen dueño.
  constraint revivals_owner_matches_visibility check (
    (visibility = 'public' and user_id is null)
    or (visibility = 'private' and user_id is not null)
  )
);

create index revivals_public_cache_idx
  on public.revivals (lower(gh_user), lower(repo), created_at desc)
  where visibility = 'public';
create index revivals_owner_idx on public.revivals (user_id, created_at desc)
  where user_id is not null;

alter table public.revivals enable row level security;

create policy "revivals_public_read" on public.revivals
  for select to anon, authenticated
  using (visibility = 'public');

create policy "revivals_owner_read_private" on public.revivals
  for select to authenticated
  using (visibility = 'private' and user_id = (select auth.uid()));

revoke insert, update, delete, truncate on public.revivals from anon, authenticated;

-- Límite de uso de la función pública. Solo la función (service_role) la toca.
create table public.revive_requests (
  id bigint generated always as identity primary key,
  client_key text not null,
  created_at timestamptz not null default now()
);

create index revive_requests_client_idx on public.revive_requests (client_key, created_at desc);
create index revive_requests_created_idx on public.revive_requests (created_at desc);

alter table public.revive_requests enable row level security;
revoke all on public.revive_requests from anon, authenticated;
