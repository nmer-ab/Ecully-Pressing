-- Réservations de dépôt du pressing.
-- Accès : uniquement côté serveur avec la clé service_role (RLS activé, aucune policy).

create table if not exists public.reservations (
  id bigint generated always as identity primary key,
  numero text unique,
  date_depot date not null,
  heure text not null check (heure ~ '^[0-2][0-9]:[0-5][0-9]$'),
  articles jsonb not null, -- [{cle, nom, prix, quantite}]
  total numeric(8, 2) not null,
  nom text not null,
  telephone text not null,
  email text not null,
  notif_sms boolean not null,
  notif_email boolean not null,
  statut text not null default 'confirmee',
  created_at timestamptz default now()
);

create index if not exists reservations_creneau_idx
  on public.reservations (date_depot, heure);

alter table public.reservations enable row level security;
-- Aucune policy : anon et authenticated n'ont aucun accès aux lignes.

-- Crée une réservation si le créneau n'est pas complet, et renvoie son numéro ("EP-0001"…).
-- Le verrou consultatif sérialise les demandes concurrentes sur un même créneau.
create or replace function public.creer_reservation(
  p_date_depot date,
  p_heure text,
  p_articles jsonb,
  p_total numeric,
  p_nom text,
  p_telephone text,
  p_email text,
  p_notif_sms boolean,
  p_notif_email boolean,
  p_capacite integer
) returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id bigint;
  v_numero text;
begin
  perform pg_advisory_xact_lock(hashtext(p_date_depot::text), hashtext(p_heure));

  if (
    select count(*)
    from public.reservations
    where date_depot = p_date_depot
      and heure = p_heure
      and statut = 'confirmee'
  ) >= p_capacite then
    raise exception 'CRENEAU_COMPLET';
  end if;

  insert into public.reservations (
    date_depot, heure, articles, total, nom, telephone, email, notif_sms, notif_email
  ) values (
    p_date_depot, p_heure, p_articles, p_total, p_nom, p_telephone, p_email, p_notif_sms, p_notif_email
  )
  returning id into v_id;

  -- 4 chiffres minimum, sans jamais tronquer au-delà de 9999.
  v_numero := 'EP-' || lpad(v_id::text, greatest(4, length(v_id::text)), '0');
  update public.reservations set numero = v_numero where id = v_id;

  return v_numero;
end;
$$;

-- La fonction est exposée par l'API REST de Supabase : seul service_role peut l'appeler.
revoke execute on function public.creer_reservation(date, text, jsonb, numeric, text, text, text, boolean, boolean, integer)
  from public, anon, authenticated;
grant execute on function public.creer_reservation(date, text, jsonb, numeric, text, text, text, boolean, boolean, integer)
  to service_role;
