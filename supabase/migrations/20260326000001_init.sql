-- Campus Connect initial schema

create extension if not exists "pgcrypto";

create table public.colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  email_domain text not null unique,
  created_at timestamptz not null default now()
);

create type public.user_role as enum ('student', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  college_id uuid not null references public.colleges (id),
  email text not null,
  display_name text not null,
  department text,
  academic_year text,
  bio text,
  avatar_url text,
  is_discoverable boolean not null default true,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_matches_college check (
    lower(split_part(email, '@', 2)) = (
      select c.email_domain from public.colleges c where c.id = college_id
    )
  )
);

create table public.interests (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  category text,
  created_at timestamptz not null default now()
);

create table public.profile_interests (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  interest_id uuid not null references public.interests (id) on delete cascade,
  primary key (profile_id, interest_id)
);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_no_self check (blocker_id <> blocked_id)
);

create table public.call_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null unique,
  college_id uuid not null references public.colleges (id),
  user_a uuid not null references public.profiles (id),
  user_b uuid not null references public.profiles (id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  end_reason text
);

create index profiles_college_id_idx on public.profiles (college_id);
create index profile_interests_interest_id_idx on public.profile_interests (interest_id);
create index blocks_blocked_id_idx on public.blocks (blocked_id);
create index call_sessions_college_id_idx on public.call_sessions (college_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-create profile from auth metadata on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  domain text;
  college uuid;
  meta jsonb;
begin
  domain := lower(split_part(new.email, '@', 2));
  select id into college from public.colleges where email_domain = domain;
  if college is null then
    raise exception 'Email domain % is not a supported college', domain;
  end if;

  meta := coalesce(new.raw_user_meta_data, '{}'::jsonb);

  insert into public.profiles (
    id,
    college_id,
    email,
    display_name,
    department,
    academic_year,
    bio
  ) values (
    new.id,
    college,
    lower(new.email),
    coalesce(meta->>'display_name', split_part(new.email, '@', 1)),
    meta->>'department',
    meta->>'academic_year',
    meta->>'bio'
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
