-- After verified one-time upload, permanently close the staging API.
revoke execute on function public.lw_stage_private_art(text,jsonb) from public,anon,authenticated;
drop function public.lw_stage_private_art(text,jsonb);
revoke execute on function lw_art_internal.stage_upload(text,jsonb) from public,anon,authenticated;
drop function lw_art_internal.stage_upload(text,jsonb);
revoke usage on schema lw_art_internal from anon;
