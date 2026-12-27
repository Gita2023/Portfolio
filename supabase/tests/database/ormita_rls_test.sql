-- Run only against disposable local Supabase with pgTAP installed.
begin;
select plan(10);
insert into auth.users (id, email, aud, role) values
('a0000000-0000-4000-8000-000000000001','ormita-rls-a@example.invalid','authenticated','authenticated'),
('a0000000-0000-4000-8000-000000000002','ormita-rls-b@example.invalid','authenticated','authenticated');
insert into public.ormita_projects (owner_id,product,title) values
('a0000000-0000-4000-8000-000000000001','analytics','A'),
('a0000000-0000-4000-8000-000000000002','analytics','B');
insert into public.ormita_entitlements (user_id,product,access_level) values
('a0000000-0000-4000-8000-000000000001','analytics','free'),
('a0000000-0000-4000-8000-000000000002','analytics','paid');
set local role anon;
select throws_ok('select * from public.ormita_projects','42501',null,'anonymous cannot read projects');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.ormita_projects),1::bigint,'A sees only own project');
select lives_ok($$insert into public.ormita_profiles(display_name,locale) values ('A','ar')$$,'A creates own profile');
select is((select count(*) from public.ormita_profiles),1::bigint,'A sees own profile');
select lives_ok($$insert into public.ormita_projects(product,title) values ('bi-studio','A2')$$,'A creates own project');
select is((with changed as (update public.ormita_projects set title='changed' where title='B' returning id) select count(*) from changed),0::bigint,'A cannot update B project');
select is((with removed as (delete from public.ormita_projects where title='B' returning id) select count(*) from removed),0::bigint,'A cannot delete B project');
select throws_ok($$insert into public.ormita_projects(owner_id,product,title) values ('a0000000-0000-4000-8000-000000000002','analytics','forged')$$,'42501',null,'A cannot assign B ownership');
select is((select count(*) from public.ormita_entitlements),1::bigint,'A sees only own entitlement');
select throws_ok($$update public.ormita_entitlements set access_level='paid'$$,'42501',null,'A cannot self-upgrade');
reset role;
select * from finish();
rollback;
