-- MISSION OZONE : classement partagé. À coller dans Supabase > SQL Editor, puis "Run".
create table if not exists public.scores (
  id uuid primary key,
  pseudo text not null check (char_length(pseudo) between 2 and 16),
  avatar int not null check (avatar between 0 and 5),
  score int not null check (score between 0 and 6000),
  badges int not null check (badges between 0 and 5),
  updated_at timestamptz not null default now()
);

alter table public.scores enable row level security;
create policy "lecture du classement" on public.scores for select to anon using (true);

-- Les visiteurs lisent le classement, mais pas les identifiants des joueurs.
revoke all on public.scores from anon, authenticated;
grant select (pseudo, avatar, score, badges, updated_at) on public.scores to anon;

-- Seule façon d'écrire : cette fonction. Elle garde le meilleur score de chaque joueur.
create or replace function public.submit_score(p_id uuid, p_pseudo text, p_avatar int, p_score int, p_badges int)
returns void language sql security definer set search_path = public as $$
  insert into scores (id, pseudo, avatar, score, badges)
  values (p_id, p_pseudo, p_avatar, p_score, p_badges)
  on conflict (id) do update set
    score = greatest(scores.score, excluded.score),
    badges = greatest(scores.badges, excluded.badges),
    updated_at = now();
$$;
revoke all on function public.submit_score(uuid, text, int, int, int) from public;
grant execute on function public.submit_score(uuid, text, int, int, int) to anon;
