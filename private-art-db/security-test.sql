-- Only synthetic keys, synthetic images, and arbitrary UUIDs inside a rolled-back
-- transaction. No reads of auth.users; never run with real tokens/pack.
begin;
do $$
begin
 if pg_catalog.has_column_privilege('anon','public.lw_private_art','pack','select')
    or pg_catalog.has_table_privilege('anon','lw_art_internal.pending','select')
    or pg_catalog.has_table_privilege('authenticated','lw_art_internal.pending','select')
    or pg_catalog.has_column_privilege('authenticated','public.lw_private_art','pack','update')
    or pg_catalog.has_table_privilege('authenticated','public.lw_private_art','insert')
    or pg_catalog.has_table_privilege('authenticated','public.lw_private_art','delete')
    or pg_catalog.has_function_privilege('anon','public.lw_claim_private_art(text)','execute')
    or not pg_catalog.has_function_privilege('authenticated','public.lw_claim_private_art(text)','execute')
    or not pg_catalog.has_function_privilege('anon','public.lw_stage_private_art(text,jsonb)','execute')
    or pg_catalog.has_function_privilege('authenticated','public.lw_stage_private_art(text,jsonb)','execute')
    or pg_catalog.has_function_privilege('anon','lw_art_internal.valid_pack(jsonb)','execute')
    then raise exception 'unexpected access grants'; end if;
end $$;

-- Distinct, synthetic, obviously non-secret tokens.
insert into lw_art_internal.pending(claim_hash,upload_hash,upload_expires_at,claim_expires_at)
select pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.repeat(c,43),'UTF8')),
       pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.repeat(u,43),'UTF8')),
       pg_catalog.now()+upload_age,pg_catalog.now()+claim_age
from (values ('A','X',interval '10 minutes',interval '1 day'),
             ('B','Y',interval '10 minutes',interval '1 day'),
             ('C','Z',interval '-1 minute',interval '1 day'),
             ('D','W',interval '10 minutes',interval '-1 minute')) as t(c,u,upload_age,claim_age);

set local role anon;
do $$
declare packet jsonb; assets jsonb; image text:='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jM7YAAAAASUVORK5CYII=';
begin
 select jsonb_object_agg(k,image) into assets from unnest(array['outfit-0','outfit-1','outfit-2','outfit-3','outfit-4','outfit-5','companion-0','companion-1','companion-2','companion-3','companion-4']) k;
 packet:=jsonb_build_object('schema','learning-world-art-pack','version',2,'assets',assets,'poses',jsonb_build_object('office-work-0',image,'office-think-0',image));
 if public.lw_stage_private_art(repeat('Q',43),packet) then raise exception 'unknown token accepted'; end if;
 if public.lw_stage_private_art(repeat('Z',43),packet) then raise exception 'expired upload accepted'; end if;
 if public.lw_stage_private_art(repeat('W',43),packet) then raise exception 'expired claim accepted'; end if;
 if public.lw_stage_private_art(repeat('X',43),packet||jsonb_build_object('extra',true)) then raise exception 'extra root key accepted'; end if;
 if public.lw_stage_private_art(repeat('X',43),packet-'poses') then raise exception 'missing poses accepted'; end if;
 if public.lw_stage_private_art(repeat('X',43),jsonb_set(packet,'{poses,office-work-0}','"https://other.invalid/private"'::jsonb)) then raise exception 'remote URL accepted'; end if;
 if public.lw_stage_private_art(repeat('X',43),jsonb_set(packet,'{poses,office-work-0}',to_jsonb('data:image/png;base64,'||repeat('A',700000)))) then raise exception 'oversize pose accepted'; end if;
 if public.lw_stage_private_art(repeat('X',43),jsonb_set(packet,'{assets,outfit-0}',to_jsonb('data:image/png;base64,'||repeat('A',3800000)))) then raise exception 'oversize bundle accepted'; end if;
 if not public.lw_stage_private_art(repeat('X',43),packet) then raise exception 'valid stage failed'; end if;
 if public.lw_stage_private_art(repeat('X',43),packet) then raise exception 'replayed upload accepted'; end if;
 if not public.lw_stage_private_art(repeat('Y',43),packet) then raise exception 'second synthetic stage failed'; end if;
end $$;
reset role;

-- Real authenticated role + synthetic JWT A, not an actual account.
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","is_anonymous":false}',true);
do $$
begin
 if exists(select revision from public.lw_private_art) then raise exception 'unclaimed art visible'; end if;
 if public.lw_claim_private_art(repeat('Q',43)) then raise exception 'unknown claim accepted'; end if;
 if public.lw_claim_private_art(repeat('D',43)) then raise exception 'expired claim accepted'; end if;
 if not public.lw_claim_private_art(repeat('A',43)) then raise exception 'owner claim failed'; end if;
 if (select count(revision) from public.lw_private_art)<>1 then raise exception 'owner did not see own row'; end if;
 if (select pack->>'schema' from public.lw_private_art)<>'learning-world-art-pack' then raise exception 'owner pack unavailable'; end if;
 if public.lw_claim_private_art(repeat('A',43)) then raise exception 'replayed claim accepted'; end if;
 if public.lw_claim_private_art(repeat('B',43)) then raise exception 'owner overwrite permitted'; end if;
end $$;

-- A signed-in anonymous account cannot read even if sub matches A.
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","is_anonymous":true}',true);
do $$
begin
 if exists(select revision from public.lw_private_art) then raise exception 'anonymous JWT read owner art'; end if;
 if public.lw_claim_private_art(repeat('B',43)) then raise exception 'anonymous JWT claimed'; end if;
end $$;

-- B sees nothing until its own separate claim, cannot replay A.
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated","is_anonymous":false}',true);
do $$
begin
 if exists(select revision from public.lw_private_art) then raise exception 'UID B saw UID A'; end if;
 if public.lw_claim_private_art(repeat('A',43)) then raise exception 'UID B replayed A'; end if;
 if not public.lw_claim_private_art(repeat('B',43)) then raise exception 'UID B own claim failed'; end if;
 if (select count(revision) from public.lw_private_art)<>1 then raise exception 'UID B isolation failed'; end if;
end $$;
reset role;
do $$
begin
 if (select count(*) from public.lw_private_art where owner_id in ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002'))<>2
 then raise exception 'synthetic owner rows missing'; end if;
 if exists(select 1 from lw_art_internal.pending where claim_hash in (pg_catalog.sha256(pg_catalog.convert_to(repeat('A',43),'UTF8')),pg_catalog.sha256(pg_catalog.convert_to(repeat('B',43),'UTF8'))))
 then raise exception 'consumed staging retained'; end if;
end $$;
rollback;
select 'PASS synthetic grants, upload/expiry/replay/size, claim/UID A/B isolation, anonymous JWT, rollback' as result;
