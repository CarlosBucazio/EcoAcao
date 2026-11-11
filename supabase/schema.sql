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
  type text not null check (type in ('welcome', 'new_event', 'new_follower', 'event_registration', 'new_participant', 'event_created', 'profile_view')),
  event_id uuid references public.events(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check
  check (type in ('welcome', 'new_event', 'new_follower', 'event_registration', 'new_participant', 'event_created', 'profile_view'));

create table if not exists public.quiz_rewards (
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  awarded_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.events add column if not exists event_end_at timestamptz not null default (now() + interval '1 day');
alter table public.profiles add column if not exists street text not null default '';
alter table public.profiles add column if not exists neighborhood text not null default '';
alter table public.profiles add column if not exists city text not null default '';
alter table public.profiles add column if not exists instagram text not null default '';
alter table public.participations add column if not exists checkin_code text;

create index if not exists events_end_at_date_idx on public.events (event_end_at, date);
create index if not exists events_created_by_idx on public.events (created_by);
create index if not exists participations_event_id_idx on public.participations (event_id);
create index if not exists participations_user_created_at_idx on public.participations (user_id, created_at desc);
create index if not exists follows_following_follower_idx on public.follows (following_id, follower_id);
create index if not exists notifications_recipient_created_at_idx on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_actor_id_idx on public.notifications (actor_id);
create index if not exists notifications_event_id_idx on public.notifications (event_id);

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
security definer set search_path = ''
as $$
  delete from public.participations as participation
  where participation.event_id in (
    select event_record.id
    from public.events as event_record
    where event_record.event_end_at <= now()
  );
$$;

revoke all on function public.cleanup_expired_participations() from public, anon, authenticated;

create or replace function public.award_weekly_quiz_reward(p_answers integer[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_week date := date_trunc('week', now() at time zone 'UTC')::date;
  correct_answers integer;
  updated_points integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  if coalesce(array_length(p_answers, 1), 0) <> 3 then
    return jsonb_build_object('awarded', false, 'reason', 'invalid_answers');
  end if;

  correct_answers :=
    (case when p_answers[1] = 1 then 1 else 0 end)
    + (case when p_answers[2] = 2 then 1 else 0 end)
    + (case when p_answers[3] = 0 then 1 else 0 end);

  if correct_answers = 0 then
    return jsonb_build_object('awarded', false, 'reason', 'no_correct_answers');
  end if;

  insert into public.quiz_rewards (user_id, week_start)
  values (current_user_id, current_week)
  on conflict (user_id, week_start) do nothing;

  if not found then
    select profile.total_points
    into updated_points
    from public.profiles as profile
    where profile.id = current_user_id;

    return jsonb_build_object('awarded', false, 'reason', 'already_awarded', 'total_points', updated_points);
  end if;

  update public.profiles as profile
  set total_points = profile.total_points + 10,
      updated_at = now()
  where profile.id = current_user_id
  returning profile.total_points into updated_points;

  if updated_points is null then
    raise exception 'Profile not found';
  end if;

  return jsonb_build_object('awarded', true, 'total_points', updated_points);
end;
$$;

revoke all on function public.award_weekly_quiz_reward(integer[]) from public, anon;
grant execute on function public.award_weekly_quiz_reward(integer[]) to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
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
alter table public.quiz_rewards enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);

create or replace function public.get_creator_profile(p_creator_id uuid)
returns table(name text)
language sql
stable
security definer set search_path = ''
as $$
  select profile.name
  from public.profiles as profile
  where profile.id = p_creator_id
    and auth.uid() is not null
    and auth.uid() <> profile.id;
$$;

revoke all on function public.get_creator_profile(uuid) from public, anon;
grant execute on function public.get_creator_profile(uuid) to authenticated;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

revoke update on public.profiles from anon, authenticated;
grant update (name, birth_date, cep, street, neighborhood, city, bio, instagram, avatar_url, updated_at)
  on public.profiles to authenticated;

revoke all on public.quiz_rewards from public, anon, authenticated;

drop policy if exists "events_read_authenticated" on public.events;
create policy "events_read_authenticated" on public.events for select to authenticated using (true);
drop policy if exists "events_create_own" on public.events;
create policy "events_create_own" on public.events for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "events_delete_own" on public.events;
create policy "events_delete_own" on public.events for delete to authenticated using (auth.uid() = created_by);

revoke insert on public.events from anon, authenticated;
grant insert (created_by, title, description, date, event_end_at, category, image_url, location, latitude, longitude, hours)
  on public.events to authenticated;

drop policy if exists "participations_read_own" on public.participations;
create policy "participations_read_own" on public.participations for select using (auth.uid() = user_id);
drop policy if exists "participations_create_own" on public.participations;
create policy "participations_create_own" on public.participations for insert with check (auth.uid() = user_id);
drop policy if exists "participations_update_own" on public.participations;

revoke insert on public.participations from anon, authenticated;
grant insert (user_id, event_id) on public.participations to authenticated;
revoke update on public.participations from anon, authenticated;

drop policy if exists "follows_read_related" on public.follows;
create policy "follows_read_related" on public.follows for select using (auth.uid() = follower_id or auth.uid() = following_id);
drop policy if exists "follows_create_own" on public.follows;
create policy "follows_create_own" on public.follows for insert with check (auth.uid() = follower_id and follower_id <> following_id);
drop policy if exists "follows_delete_own" on public.follows;
create policy "follows_delete_own" on public.follows for delete using (auth.uid() = follower_id);

revoke insert on public.follows from anon, authenticated;
grant insert (follower_id, following_id) on public.follows to authenticated;

drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own" on public.notifications for select using (auth.uid() = recipient_id);
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications for update using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);

revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

create or replace function public.notify_new_event()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, event_id)
  values (new.created_by, new.created_by, 'event_created', new.id);

  insert into public.notifications (recipient_id, actor_id, type, event_id)
  select profile.id, new.created_by, 'new_event', new.id
  from public.profiles as profile
  where profile.id <> new.created_by;
  return new;
end;
$$;

drop trigger if exists on_event_created_notify on public.events;
create trigger on_event_created_notify after insert on public.events for each row execute procedure public.notify_new_event();

create or replace function public.notify_new_follower()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type)
  values (new.following_id, new.follower_id, 'new_follower');
  return new;
end;
$$;

drop trigger if exists on_follow_created_notify on public.follows;
create trigger on_follow_created_notify after insert on public.follows for each row execute procedure public.notify_new_follower();

create or replace function public.notify_profile_created()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, type)
  values (new.id, 'welcome');
  return new;
end;
$$;

drop trigger if exists on_profile_created_notify on public.profiles;
create trigger on_profile_created_notify
after insert on public.profiles
for each row execute procedure public.notify_profile_created();

create or replace function public.notify_participation_created()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  event_creator_id uuid;
begin
  select event_record.created_by
  into event_creator_id
  from public.events as event_record
  where event_record.id = new.event_id;

  insert into public.notifications (recipient_id, actor_id, type, event_id)
  values (new.user_id, new.user_id, 'event_registration', new.event_id);

  if event_creator_id is not null and event_creator_id <> new.user_id then
    insert into public.notifications (recipient_id, actor_id, type, event_id)
    values (event_creator_id, new.user_id, 'new_participant', new.event_id);
  end if;
  return new;
end;
$$;

drop trigger if exists on_participation_created_notify on public.participations;
create trigger on_participation_created_notify
after insert on public.participations
for each row execute procedure public.notify_participation_created();

create or replace function public.search_profiles(p_query text)
returns table(id uuid, name text, bio text, total_points integer, instagram text, avatar_url text)
language sql
stable
security definer set search_path = ''
as $$
  select profile.id, profile.name, profile.bio, profile.total_points, profile.instagram, profile.avatar_url
  from public.profiles as profile
  where auth.uid() is not null
    and auth.uid() <> profile.id
    and length(trim(coalesce(p_query, ''))) >= 2
    and profile.name ilike '%' || trim(p_query) || '%'
  order by profile.name
  limit 20;
$$;

revoke all on function public.search_profiles(text) from public, anon;
grant execute on function public.search_profiles(text) to authenticated;

create or replace function public.get_notifications()
returns table(
  id uuid,
  type text,
  read_at timestamptz,
  created_at timestamptz,
  actor_name text,
  event_title text
)
language sql
stable
security definer set search_path = ''
as $$
  select notification.id,
    notification.type,
    notification.read_at,
    notification.created_at,
    actor.name,
    event_record.title
  from public.notifications as notification
  left join public.profiles as actor on actor.id = notification.actor_id
  left join public.events as event_record on event_record.id = notification.event_id
  where notification.recipient_id = auth.uid()
  order by notification.created_at desc
  limit 50;
$$;

revoke all on function public.get_notifications() from public, anon;
grant execute on function public.get_notifications() to authenticated;

create or replace function public.record_profile_view(p_profile_id uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  viewer_id uuid := auth.uid();
begin
  if viewer_id is null then
    raise exception 'Authentication required';
  end if;
  if p_profile_id is null or p_profile_id = viewer_id then
    return;
  end if;
  if not exists (select 1 from public.profiles where id = p_profile_id) then
    raise exception 'Profile not found';
  end if;

  insert into public.notifications (recipient_id, actor_id, type)
  values (p_profile_id, viewer_id, 'profile_view');
end;
$$;

revoke all on function public.record_profile_view(uuid) from public, anon;
grant execute on function public.record_profile_view(uuid) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'notifications'
    ) then
    execute 'alter publication supabase_realtime add table public.notifications';
  end if;
end
$$;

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
