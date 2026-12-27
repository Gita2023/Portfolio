# ORMITA — PayPal-only payment setup
Production has invoice request links only; no automatic real charges or activation. No other new checkout providers. BI Studio legacy Gumroad license **verification only** is retained for existing customers; no product purchase links or new Gumroad charges in the website. Existing recurring contracts require a reviewed migration in the merchant platform; this deployment does not cancel them.
## Sandbox
In Netlify Functions-scoped environment variables, add PAYPAL_SANDBOX_ENABLED=true, PAYPAL_SANDBOX_CLIENT_ID, PAYPAL_SANDBOX_CLIENT_SECRET, PAYPAL_SANDBOX_STATE_SECRET (random 32+ characters). Never commit secrets; use Sandbox credentials only. Create six active USD recurring PayPal plans (one regular cycle, no setup fee or trial) and configure their P- IDs:
- PAYPAL_SANDBOX_BASIC_MONTHLY: $13 / month
- PAYPAL_SANDBOX_BASIC_YEARLY: $130 / year
- PAYPAL_SANDBOX_PRO_MONTHLY: $26 / month
- PAYPAL_SANDBOX_PRO_YEARLY: $260 / year
- PAYPAL_SANDBOX_BUSINESS_MONTHLY: $66 / month
- PAYPAL_SANDBOX_BUSINESS_YEARLY: $660 / year
Redeploy after setting the variables. In payments.html select a configured BI plan; a sandbox test button will appear. Test with PayPal sandbox buyer account. The sandbox API validates configured price and interval against its server-side catalog, only redirects to sandbox, verifies the returned session via a signed cookie, and never grants real access or uses live credentials.
## Before going live
1. Confirm PayPal Business eligibility and invoice capability; verify scope, final price, delivery and applicable taxes per product.
2. Establish server-side authenticated customer accounts and a persistent database. Current BI Studio account and entitlements are local to the browser, not a secure remote authorization system.
3. Implement live order/subscription creation with immutable server-side catalog, webhook signature verification, idempotent event processing, ownership, reconciliation, cancellation/refunds and server-enforced entitlements. Test success, cancellation, failure, duplicate events, nonpayment, refunds, and cross-device access.
4. Migrate old customers with consent; confirm remaining paid periods and avoid duplicate charges.
5. Never enable live checkout until delivery and access controls are verified. The sandbox endpoint intentionally cannot charge live funds.
