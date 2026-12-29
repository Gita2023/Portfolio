begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('ormita-private-files','ormita-private-files',false,5242880,array['text/csv','text/plain','application/json','application/pdf']);
create policy ormita_files_insert on storage.objects for insert to authenticated
with check(bucket_id='ormita-private-files' and (storage.foldername(name))[1]=(select auth.uid()::text) and array_length(storage.foldername(name),1)=1 and owner_id=(select auth.uid()::text) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy ormita_files_read on storage.objects for select to authenticated
using(bucket_id='ormita-private-files' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text));
create policy ormita_files_delete on storage.objects for delete to authenticated
using(bucket_id='ormita-private-files' and (storage.foldername(name))[1]=(select auth.uid()::text) and owner_id=(select auth.uid()::text));

create schema ormita_private;
revoke all on schema ormita_private from public,anon,authenticated;
grant usage on schema ormita_private to authenticated;
create table ormita_private.admin_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table ormita_private.admin_members enable row level security;
revoke all on ormita_private.admin_members from public,anon,authenticated;
create function ormita_private.admin_summary() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from ormita_private.admin_members where user_id=auth.uid()) then return null; end if;
 return jsonb_build_object(
 'users',(select count(*) from auth.users),
 'profiles',(select count(*) from public.ormita_profiles),
 'projects',(select count(*) from public.ormita_projects),
 'active_paid_entitlements',(select count(*) from public.ormita_entitlements where access_level='paid' and (expires_at is null or expires_at>now())),
 'files',(select count(*) from storage.objects where bucket_id='ormita-private-files')
 );
end $$;
revoke all on function ormita_private.admin_summary() from public,anon,authenticated;
grant execute on function ormita_private.admin_summary() to authenticated;
create function public.ormita_admin_summary() returns jsonb
language sql stable security invoker set search_path='' as $$ select ormita_private.admin_summary(); $$;
revoke all on function public.ormita_admin_summary() from public,anon,authenticated;
grant execute on function public.ormita_admin_summary() to authenticated;
commit;
