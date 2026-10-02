-- Execute este arquivo no SQL Editor do projeto Supabase.
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  birth_date date,
  cep text,
  street text not null default '',
  neighborhood text not null default '',
  city text not null default '',
  bio text not null default '',
  instagram text not null default '',
  avatar_url text,
  total_points integer not null default 0 check (total_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  date date not null,
  event_end_at timestamptz not null default (now() + interval '1 day'),
  category text not null,
  image_url text,
  location text not null,
  latitude double precision not null,
  longitude double precision not null,
  points integer not null default 0 check (points >= 0),
  hours numeric(5,2) not null default 0 check (hours >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.participations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  proof_url text,
  checkin_code text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, event_id)
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('new_event', 'new_follower')),
  event_id uuid references public.events(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.events add column if not exists event_end_at timestamptz not null default (now() + interval '1 day');
alter table public.profiles add column if not exists street text not null default '';
alter table public.profiles add column if not exists neighborhood text not null default '';
alter table public.profiles add column if not exists city text not null default '';
alter table public.profiles add column if not exists instagram text not null default '';
alter table public.participations add column if not exists checkin_code text;

-- Gera um código curto (ex: A1B2C9) que a pessoa mostra na entrada do evento.
create or replace function public.generate_checkin_code()
returns text
language sql
as $$
  select upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
$$;

alter table public.participations alter column checkin_code set default public.generate_checkin_code();
update public.participations set checkin_code = public.generate_checkin_code() where checkin_code is null;

create or replace function public.cleanup_expired_participations()
returns void
language sql
security definer set search_path = public
as $$
  delete from public.participations
  where event_id in (select id from public.events where event_end_at <= now());
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, birth_date, cep, street, neighborhood, city, instagram)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data ->> 'birth_date' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (new.raw_user_meta_data ->> 'birth_date')::date
      when new.raw_user_meta_data ->> 'birth_date' ~ '^[0-9]{8}$' then to_date(new.raw_user_meta_data ->> 'birth_date', 'DDMMYYYY')
      else null
    end,
    nullif(new.raw_user_meta_data ->> 'cep', ''),
    coalesce(new.raw_user_meta_data ->> 'street', ''),
    coalesce(new.raw_user_meta_data ->> 'neighborhood', ''),
    coalesce(new.raw_user_meta_data ->> 'city', ''),
    coalesce(new.raw_user_meta_data ->> 'instagram', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.participations enable row level security;
alter table public.follows enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "events_read_authenticated" on public.events;
create policy "events_read_authenticated" on public.events for select to authenticated using (true);
drop policy if exists "events_create_own" on public.events;
create policy "events_create_own" on public.events for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "events_delete_own" on public.events;
create policy "events_delete_own" on public.events for delete to authenticated using (auth.uid() = created_by);

drop policy if exists "participations_read_own" on public.participations;
create policy "participations_read_own" on public.participations for select using (auth.uid() = user_id);
drop policy if exists "participations_create_own" on public.participations;
create policy "participations_create_own" on public.participations for insert with check (auth.uid() = user_id);
drop policy if exists "participations_update_own" on public.participations;
create policy "participations_update_own" on public.participations for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "follows_read_related" on public.follows;
create policy "follows_read_related" on public.follows for select using (auth.uid() = follower_id or auth.uid() = following_id);
drop policy if exists "follows_create_own" on public.follows;
create policy "follows_create_own" on public.follows for insert with check (auth.uid() = follower_id and follower_id <> following_id);
drop policy if exists "follows_delete_own" on public.follows;
create policy "follows_delete_own" on public.follows for delete using (auth.uid() = follower_id);

drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own" on public.notifications for select using (auth.uid() = recipient_id);
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications for update using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

create or replace function public.notify_new_event()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, event_id)
  select id, new.created_by, 'new_event', new.id from public.profiles where id <> new.created_by;
  return new;
end;
$$;

drop trigger if exists on_event_created_notify on public.events;
create trigger on_event_created_notify after insert on public.events for each row execute procedure public.notify_new_event();

create or replace function public.notify_new_follower()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type)
  values (new.following_id, new.follower_id, 'new_follower');
  return new;
end;
$$;

drop trigger if exists on_follow_created_notify on public.follows;
create trigger on_follow_created_notify after insert on public.follows for each row execute procedure public.notify_new_follower();

grant execute on function public.cleanup_expired_participations() to authenticated;

-- Limpa os check-ins expirados mesmo quando nenhum usuário abre o aplicativo.
create extension if not exists pg_cron with schema extensions;
do $$
begin
  if not exists (select 1 from cron.job where jobname = 'cleanup-expired-participations') then
    perform cron.schedule(
      'cleanup-expired-participations',
      '*/15 * * * *',
      'select public.cleanup_expired_participations()'
    );
  end if;
end
$$;

insert into storage.buckets (id, name, public)
values ('event-images', 'event-images', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true)
on conflict (id) do update set public = true;

drop policy if exists "event_images_read" on storage.objects;
create policy "event_images_read" on storage.objects for select using (bucket_id = 'event-images');
drop policy if exists "event_images_insert_own" on storage.objects;
create policy "event_images_insert_own" on storage.objects for insert to authenticated
with check (bucket_id = 'event-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "profile_images_read" on storage.objects;
create policy "profile_images_read" on storage.objects for select using (bucket_id = 'profile-images');
drop policy if exists "profile_images_insert_own" on storage.objects;
create policy "profile_images_insert_own" on storage.objects for insert to authenticated
with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "profile_images_update_own" on storage.objects;
create policy "profile_images_update_own" on storage.objects for update to authenticated
using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "profile_images_delete_own" on storage.objects;
create policy "profile_images_delete_own" on storage.objects for delete to authenticated
using (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
