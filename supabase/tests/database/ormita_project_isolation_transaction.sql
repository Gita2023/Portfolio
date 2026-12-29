-- DEVELOPMENT PROJECT ONLY. Rolls back all test data.
begin;
insert into auth.users(id,email,aud,role) values ('ebc9a8b1-5458-40d2-9b63-2e963aaa9410','ormita-a@example.invalid','authenticated','authenticated'),('ebc9a8b1-5458-40d2-9b63-2e963aaa9411','ormita-b@example.invalid','authenticated','authenticated');
insert into public.ormita_projects(owner_id,product,title,settings) values ('ebc9a8b1-5458-40d2-9b63-2e963aaa9411','analytics','RLS B','{"notes":"private"}');
insert into public.ormita_entitlements(user_id,product,access_level) values ('ebc9a8b1-5458-40d2-9b63-2e963aaa9411','analytics','paid');
set local role authenticated;
select set_config('request.jwt.claim.sub','ebc9a8b1-5458-40d2-9b63-2e963aaa9410',true);
do $$ declare n integer; begin
 insert into public.ormita_projects(product,title,settings) values ('bi-studio','RLS A','{"brief":"test"}');
 select count(*) into n from public.ormita_projects; if n<>1 then raise exception 'cross-user select';end if;
 update public.ormita_projects set settings='{"brief":"updated"}' where title='RLS A';get diagnostics n=row_count;if n<>1 then raise exception 'own update failed';end if;
 update public.ormita_projects set settings='{"brief":"forged"}' where title='RLS B';get diagnostics n=row_count;if n<>0 then raise exception 'cross-user update';end if;
 delete from public.ormita_projects where title='RLS B';get diagnostics n=row_count;if n<>0 then raise exception 'cross-user delete';end if;
 if exists(select 1 from public.ormita_entitlements) then raise exception 'other user entitlement visible';end if;
 begin update public.ormita_entitlements set access_level='paid';raise exception 'entitlement mutation allowed'; exception when insufficient_privilege then null;end;
 if public.ormita_admin_summary() is not null then raise exception 'admin info visible';end if;
 end $$;
reset role;
select 'PASS: own create/update, other-user select/update/delete isolation, entitlement isolation/write denial, admin denial' as result;
rollback;
