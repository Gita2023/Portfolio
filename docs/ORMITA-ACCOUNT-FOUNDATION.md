# ORMITA account foundation — development only

Status: schema applied to the isolated `ormita-dev` Supabase project on 2026-12-28. Production website and PayPal remain unchanged.

## Development deployment
- Project: `ormita-dev` (Frankfurt, eu-central-1), provisioned at quoted $0/month.
- Remote migration: `20261228094630 ormita_accounts`. The GitHub SQL file has the original local version `20261227000100`; reconcile migration history before linking a CLI and pushing migrations. Do not blindly reapply the CREATE TABLE statements.
- Verified 3 tables, 8 RLS policies, 10 transactional isolation checks (SQL role simulation, not end-to-end Auth/API). The test transaction rolled back and all four user/project/entitlement counts returned zero.
- Security advisor returned no lints. Performance advisor reported a new unused owner index; retained because project listings filter by owner.
- Live registration, email confirmation, recovery, client integration and file storage remain untested or unimplemented. No keys or credentials are committed.

## Scope
- One Supabase Auth identity across Analytics, BI Studio, Villa, Container and Tools.
- User-owned project metadata and settings. This is not file storage; do not put uploaded datasets, personal details or secrets into settings.
- RLS protects ownership; column grants prevent changes to ownership or product. Entitlements can be written by trusted server code only. Do not use the service-role key in browsers.
- Paid tools must enforce authorization on the server when implemented. An entitlement row alone is not a working payment or checkout system.

## Development validation
1. Use a separate Supabase project or disposable local instance; do not connect production data. Install Supabase CLI and Docker, initialize local configuration if absent (`supabase init` at the repository root).
2. Run `supabase start`, `supabase db reset`, then `supabase test db`. Never reset a linked or production database.
3. Verify two separate real test accounts with confirmed emails; attempt cross-account reads, writes, deletes, and entitlement escalation through the same API as the browser. Verify session expiry, logout, account deletion, password recovery, and email confirmation.
4. Implement account UI with validated access tokens, safe recovery redirects, rate limits and no secret keys in source. Configure exact preview and production origins and CSP.
5. Create private file storage with owner-based policies, upload limits, retention/deletion, and malware/content validation before enabling uploads. Do not migrate browser-local data without consent.
6. Integrate Netlify server-side entitlement checks, then restore payment only after PayPal Saudi account verification and full sandbox checks. Do not grant paid access from client input.
7. Review deployment publish directory so development files and SQL are not published as site assets. Deploy only tested application assets.
8. Document backups, privacy disclosures and incident response before opening registration.

## References
https://supabase.com/docs/guides/database/postgres/row-level-security
https://supabase.com/docs/guides/database/testing


## Production foundation — 2026-12-29 (not released)
- Created isolated project ormita-prod in ORMITA, Frankfurt, quoted $0/month. Project ACTIVE_HEALTHY. No development identity, customer data, file, admin membership or entitlement copied.
- Remote migrations (apply_migration generated versions): 20261229141951 ormita_accounts and 20261229180833 ormita_private_storage_admin. They correspond to the two original local files. Keep this mapping; reconcile migration history before any CLI push; never blindly reapply.
- Verified 3 public tables and 1 private admin membership table with RLS enabled, 8 owner-specific public table policies, private 5 MiB bucket with 3 owner policies and CSV/TXT/JSON/PDF allowlist. Direct privilege checks deny anonymous project SELECT, authenticated owner reassignment, entitlement writes, direct admin membership reads and anonymous admin RPC. All six counts (users/profiles/projects/entitlements/admins/files) are zero. These are schema and permission checks, not a live two-account file test.
- On the production Auth dashboard, public signup disabled and saved; manual linking and anonymous sign-ins remain disabled, email confirmation and secure email change remain enabled. Secure password change enabled, 12-character minimum saved. Site URL and sole exact redirect configured to https://ormita.netlify.app/account-portal/. No wildcard or localhost redirect.
- Current advisor result: INFO on private admin membership table with no policies (intentional; no direct access). Leaked-password protection is a Pro-only setting shown unavailable on Free; no upgrade authorized. The portal stays closed until the risk is mitigated and controls verified.
- Production CAPTCHA site configuration, custom SMTP with verified owned domain/sender, production-only client build configuration and real two-account file/API test are pending. Do not use development credentials or CAPTCHA sitekey in production. Do not enable public signup or merge the PR now. No PayPal activation.
