# ORMITA account foundation — development only

Status: schema proposed and committed; not deployed, no live Supabase connection or credentials, no payment enabled.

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
