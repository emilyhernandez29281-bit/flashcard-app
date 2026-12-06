-- Relational flashcard schema. Run this once in the Supabase SQL Editor.
-- The app will copy each user's existing flashcard_data JSON into these tables
-- the next time that user signs in. The legacy table remains as a backup.

create extension if not exists pgcrypto;

create table if not exists public.languages (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    name text not null check (length(btrim(name)) > 0),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint languages_id_user_unique unique (id, user_id),
    constraint languages_user_name_unique unique (user_id, name)
);

create table if not exists public.card_sets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    language_id uuid not null,
    name text not null check (length(btrim(name)) > 0),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint card_sets_id_user_unique unique (id, user_id),
    constraint card_sets_language_name_unique unique (language_id, name),
    constraint card_sets_language_owner_fk
        foreign key (language_id, user_id)
        references public.languages(id, user_id)
        on delete cascade
);

create table if not exists public.cards (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    set_id uuid not null,
    word text not null,
    definition text not null,
    pronunciation text not null default '',
    category text not null default 'other',
    status text not null default 'new'
        check (status in ('new', 'mastered')),
    hidden boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint cards_set_owner_fk
        foreign key (set_id, user_id)
        references public.card_sets(id, user_id)
        on delete cascade
);

create table if not exists public.user_settings (
    user_id uuid primary key default auth.uid()
        references auth.users(id) on delete cascade,
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

create index if not exists languages_user_id_idx
    on public.languages(user_id);
create index if not exists card_sets_user_id_idx
    on public.card_sets(user_id);
create index if not exists card_sets_language_id_idx
    on public.card_sets(language_id);
create index if not exists cards_user_id_idx
    on public.cards(user_id);
create index if not exists cards_set_id_idx
    on public.cards(set_id);

alter table public.languages enable row level security;
alter table public.card_sets enable row level security;
alter table public.cards enable row level security;
alter table public.user_settings enable row level security;

revoke all on table public.languages from anon, authenticated;
revoke all on table public.card_sets from anon, authenticated;
revoke all on table public.cards from anon, authenticated;
revoke all on table public.user_settings from anon, authenticated;

grant select, insert, update, delete on table public.languages to authenticated;
grant select, insert, update, delete on table public.card_sets to authenticated;
grant select, insert, update, delete on table public.cards to authenticated;
grant select, insert, update on table public.user_settings to authenticated;

drop policy if exists "Users can read their languages" on public.languages;
drop policy if exists "Users can create their languages" on public.languages;
drop policy if exists "Users can update their languages" on public.languages;
drop policy if exists "Users can delete their languages" on public.languages;

create policy "Users can read their languages"
on public.languages for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their languages"
on public.languages for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their languages"
on public.languages for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their languages"
on public.languages for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their sets" on public.card_sets;
drop policy if exists "Users can create their sets" on public.card_sets;
drop policy if exists "Users can update their sets" on public.card_sets;
drop policy if exists "Users can delete their sets" on public.card_sets;

create policy "Users can read their sets"
on public.card_sets for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their sets"
on public.card_sets for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their sets"
on public.card_sets for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their sets"
on public.card_sets for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their cards" on public.cards;
drop policy if exists "Users can create their cards" on public.cards;
drop policy if exists "Users can update their cards" on public.cards;
drop policy if exists "Users can delete their cards" on public.cards;

create policy "Users can read their cards"
on public.cards for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their cards"
on public.cards for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their cards"
on public.cards for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their cards"
on public.cards for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their settings" on public.user_settings;
drop policy if exists "Users can create their settings" on public.user_settings;
drop policy if exists "Users can update their settings" on public.user_settings;

create policy "Users can read their settings"
on public.user_settings for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their settings"
on public.user_settings for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their settings"
on public.user_settings for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
