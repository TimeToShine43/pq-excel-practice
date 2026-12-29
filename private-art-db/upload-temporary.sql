-- Temporary ONLY while supplying a single pre-seeded staging row.
-- No read/overwrite capability; secret is hashed, expires and consumed on success.
create function lw_art_internal.stage_upload(upload_token text, packet jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare updated integer;
begin
  if upload_token is null or upload_token !~ '^[A-Za-z0-9_-]{43}$' then return false; end if;
  if not exists (
    select 1 from lw_art_internal.pending where upload_hash=pg_catalog.sha256(pg_catalog.convert_to(upload_token,'UTF8'))
    and pack is null and upload_expires_at>pg_catalog.now() and claim_expires_at>pg_catalog.now()
  ) then return false; end if;
  if not lw_art_internal.valid_pack(packet) then return false; end if;
  update lw_art_internal.pending set pack=packet,upload_hash=null
    where upload_hash=pg_catalog.sha256(pg_catalog.convert_to(upload_token,'UTF8'))
    and pack is null and upload_expires_at>pg_catalog.now() and claim_expires_at>pg_catalog.now();
  get diagnostics updated=row_count;
  return updated=1;
end;
$$;
revoke all on function lw_art_internal.stage_upload(text,jsonb) from public, anon, authenticated;
grant usage on schema lw_art_internal to anon;
grant execute on function lw_art_internal.stage_upload(text,jsonb) to anon;

create function public.lw_stage_private_art(upload_token text, packet jsonb)
returns boolean language sql security invoker set search_path = '' as $$
  select lw_art_internal.stage_upload(upload_token,packet);
$$;
revoke all on function public.lw_stage_private_art(text,jsonb) from public, anon, authenticated;
grant execute on function public.lw_stage_private_art(text,jsonb) to anon;
