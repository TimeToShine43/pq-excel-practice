-- Additive, isolated private cosmetic artwork. No existing app tables modified.
-- Apply once to the existing project. No credential, token or artwork in this file.
create schema lw_art_internal;
revoke all on schema lw_art_internal from public, anon, authenticated;
create table lw_art_internal.pending (
  claim_hash bytea primary key check (octet_length(claim_hash)=32),
  upload_hash bytea unique check (upload_hash is null or octet_length(upload_hash)=32),
  upload_expires_at timestamptz not null,
  claim_expires_at timestamptz not null,
  pack jsonb,
  check (pack is null or octet_length(pack::text)<=3800000)
);
alter table lw_art_internal.pending enable row level security;
revoke all on lw_art_internal.pending from public, anon, authenticated;

create table public.lw_private_art (
  owner_id uuid primary key,
  revision integer not null default 1 check (revision>0),
  pack jsonb not null check (octet_length(pack::text)<=3800000)
);
alter table public.lw_private_art enable row level security;
revoke all on public.lw_private_art from public, anon, authenticated;
grant select (revision,pack) on public.lw_private_art to authenticated;
create policy lw_private_art_owner_read on public.lw_private_art
  for select to authenticated
  using ((select auth.uid())=owner_id
    and coalesce((select auth.jwt())->>'is_anonymous','false')<>'true');

-- Internal helper has fixed search_path, explicit qualifications and no dynamic SQL.
-- Only validates a full approved v2 bundle. Browser validates decoded images too.
create function lw_art_internal.valid_pack(packet jsonb)
returns boolean language plpgsql immutable security invoker set search_path = '' as $$
declare k text; v text; cap integer; data_len integer;
begin
  if packet is null or pg_catalog.octet_length(packet::text)>3800000
     or pg_catalog.jsonb_typeof(packet) is distinct from 'object'
     or packet-'schema'-'version'-'assets'-'poses' <> '{}'::jsonb
     or packet->>'schema' is distinct from 'learning-world-art-pack'
     or packet->'version' is distinct from '2'::jsonb
     or pg_catalog.jsonb_typeof(packet->'assets') is distinct from 'object'
     or pg_catalog.jsonb_typeof(packet->'poses') is distinct from 'object'
     or not ((packet->'assets') ?& array['outfit-0','outfit-1','outfit-2','outfit-3','outfit-4','outfit-5','companion-0','companion-1','companion-2','companion-3','companion-4'])
     or (packet->'assets')-array['outfit-0','outfit-1','outfit-2','outfit-3','outfit-4','outfit-5','companion-0','companion-1','companion-2','companion-3','companion-4'] <> '{}'::jsonb
     or not ((packet->'poses') ?& array['office-work-0','office-think-0'])
     or (packet->'poses')-array['office-work-0','office-think-0'] <> '{}'::jsonb then
    return false;
  end if;
  for k,v in select e.key,e.value from pg_catalog.jsonb_each_text((packet->'assets')||(packet->'poses')) as e
  loop
    cap:=case when k like 'office-%' then 700000 else 350000 end;
    if v is null or pg_catalog.length(v)>cap or v !~ '^data:image/(png|webp);base64,[A-Za-z0-9+/]+={0,2}$' then return false; end if;
    data_len:=pg_catalog.length(pg_catalog.split_part(v,',',2));
    if data_len%4<>0 then return false; end if;
  end loop;
  return true;
end;
$$;
revoke all on function lw_art_internal.valid_pack(jsonb) from public, anon, authenticated;

-- Private implementation. Possession of an unguessable token is necessary, but
-- real non-anonymous authentication is also required. Delete and insert happen
-- inside one transaction; a duplicate owner raises/rolls back rather than replacing.
create function lw_art_internal.claim(claim_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid:=auth.uid(); packet jsonb; inserted integer;
begin
  if uid is null or coalesce(auth.jwt()->>'is_anonymous','false')='true'
     or claim_token is null or claim_token !~ '^[A-Za-z0-9_-]{43}$' then return false; end if;
  if exists(select 1 from public.lw_private_art where owner_id=uid) then return false; end if;
  delete from lw_art_internal.pending
    where claim_hash=pg_catalog.sha256(pg_catalog.convert_to(claim_token,'UTF8'))
    and pack is not null and claim_expires_at>pg_catalog.now()
    returning pack into packet;
  if not found then return false; end if;
  insert into public.lw_private_art(owner_id,revision,pack) values(uid,1,packet)
    on conflict(owner_id) do nothing;
  get diagnostics inserted=row_count;
  if inserted<>1 then raise exception 'Artwork account already activated'; end if;
  return true;
end;
$$;
revoke all on function lw_art_internal.claim(text) from public, anon, authenticated;
grant usage on schema lw_art_internal to authenticated;
grant execute on function lw_art_internal.claim(text) to authenticated;

create function public.lw_claim_private_art(claim_token text)
returns boolean language sql security invoker set search_path = '' as $$
  select lw_art_internal.claim(claim_token);
$$;
revoke all on function public.lw_claim_private_art(text) from public, anon, authenticated;
grant execute on function public.lw_claim_private_art(text) to authenticated;

-- Explicitly no guest/public reads or mutations, no authorization through email
-- lookup or user-provided UID, no signed URLs, no public artwork bucket.
