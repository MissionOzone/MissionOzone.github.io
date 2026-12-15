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

-- Seule façon d'écrire : submit_score. Elle refuse les pseudos interdits et garde le meilleur score de chaque joueur.
-- Filtre de pseudos (même liste que js/moderation.js).
create or replace function public.pseudo_ok(p text) returns boolean
language plpgsql immutable set search_path = public as $$
declare
  strong text[] := array['bastard','batard','bitch','bougnoule','conard','conase','encule','enculer','fuck','gouine','hitler','merde','nibard','niga','pedophile','porn','putain','salaud','salopard','salope','shit','tapete','youpin'];
  toks text[] := array['atarde','bite','chate','cock','con','cone','cones','cons','couile','couiles','cul','debile','dick','fdp','gogol','mongol','nazi','nazis','negro','nichon','nichons','nique','niquer','ntm','pd','pede','pedo','penis','pusy','pute','putes','rape','retard','retarde','sex','sexe','slut','suicide','teub','triso','vagin','viol','violer','whore','zob'];
  b text; v text; c text; t text; w text;
begin
  b := translate(lower(p), 'àâäçéèêëîïôöùûüÿñ', 'aaaceeeeiioouuuyn');
  if b ~ '@|https?|www|\.(com|fr|net|org)' or regexp_replace(b, '[\s.\-_]', '', 'g') ~ '[0-9]{6,}' then return false; end if;
  foreach v in array array[b, translate(b, '013457@$', 'oieastas')] loop
    c := regexp_replace(regexp_replace(v, '[^a-z]', '', 'g'), '(.)\1+', '\1', 'g');
    foreach w in array strong loop
      if position(w in c) > 0 then return false; end if;
    end loop;
    foreach t in array regexp_split_to_array(v, '[^a-z]+') loop
      if t <> '' and regexp_replace(t, '(.)\1+', '\1', 'g') = any(toks) then return false; end if;
    end loop;
  end loop;
  return true;
end $$;

create or replace function public.submit_score(p_id uuid, p_pseudo text, p_avatar int, p_score int, p_badges int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.pseudo_ok(p_pseudo) then raise exception 'pseudo refuse'; end if;
  insert into scores (id, pseudo, avatar, score, badges)
  values (p_id, p_pseudo, p_avatar, p_score, p_badges)
  on conflict (id) do update set
    score = greatest(scores.score, excluded.score),
    badges = greatest(scores.badges, excluded.badges),
    updated_at = now();
end $$;
revoke all on function public.submit_score(uuid, text, int, int, int) from public;
grant execute on function public.submit_score(uuid, text, int, int, int) to anon;
