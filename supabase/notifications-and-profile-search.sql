-- Execute once in the Supabase SQL Editor for projects that already ran schema.sql.
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check
  check (type in ('welcome', 'new_event', 'new_follower', 'event_registration', 'new_participant', 'event_created', 'profile_view'));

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
create trigger on_event_created_notify
after insert on public.events
for each row execute procedure public.notify_new_event();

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
