-- Row Level Security

alter table public.colleges enable row level security;
alter table public.profiles enable row level security;
alter table public.interests enable row level security;
alter table public.profile_interests enable row level security;
alter table public.blocks enable row level security;
alter table public.call_sessions enable row level security;

-- Colleges: readable by authenticated users
create policy colleges_select_authenticated
on public.colleges for select
to authenticated
using (true);

-- Interests: readable by authenticated users
create policy interests_select_authenticated
on public.interests for select
to authenticated
using (true);

-- Profiles: own row full access
create policy profiles_select_own
on public.profiles for select
to authenticated
using (auth.uid() = id);

create policy profiles_update_own
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (
  auth.uid() = id
  and role = (select p.role from public.profiles p where p.id = auth.uid())
);

-- Public discoverable profiles within same college (no email column via view preferred;
-- clients should select only public columns)
create policy profiles_select_same_college_discoverable
on public.profiles for select
to authenticated
using (
  is_discoverable = true
  and college_id = (select p.college_id from public.profiles p where p.id = auth.uid())
);

-- Profile interests
create policy profile_interests_select_visible
on public.profile_interests for select
to authenticated
using (
  profile_id = auth.uid()
  or exists (
    select 1 from public.profiles p
    where p.id = profile_interests.profile_id
      and p.is_discoverable = true
      and p.college_id = (select me.college_id from public.profiles me where me.id = auth.uid())
  )
);

create policy profile_interests_manage_own
on public.profile_interests for all
to authenticated
using (profile_id = auth.uid())
with check (profile_id = auth.uid());

-- Blocks
create policy blocks_select_own
on public.blocks for select
to authenticated
using (blocker_id = auth.uid() or blocked_id = auth.uid());

create policy blocks_insert_own
on public.blocks for insert
to authenticated
with check (blocker_id = auth.uid());

create policy blocks_delete_own
on public.blocks for delete
to authenticated
using (blocker_id = auth.uid());

-- Call sessions: participants only
create policy call_sessions_select_participants
on public.call_sessions for select
to authenticated
using (user_a = auth.uid() or user_b = auth.uid());

-- Storage policies for avatars bucket (bucket must be created in dashboard)
-- Note: storage.objects policies
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy avatars_public_read
on storage.objects for select
to public
using (bucket_id = 'avatars');

create policy avatars_insert_own
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy avatars_update_own
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy avatars_delete_own
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Helper view that never exposes email
create or replace view public.public_profiles
with (security_invoker = true)
as
select
  p.id,
  p.college_id,
  p.display_name,
  p.department,
  p.academic_year,
  p.bio,
  p.avatar_url,
  p.is_discoverable
from public.profiles p
where p.is_discoverable = true;
