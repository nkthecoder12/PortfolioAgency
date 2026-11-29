# Enquiry and agency workspace

## Data and operation

The public form posts JSON to `POST /api/leads`. The Worker checks the origin, type, size, consent, business fields and international telephone number. The honeypot rejects automated submissions that fill hidden fields. A server-side limit allows twelve submissions per ten-minute window per connecting IP. Cloudflare provides the trusted connecting-IP header. A local or alternative proxy must strip any client-supplied value before setting this header. If absent, a shared limit applies.

A transaction writes the lead, initial pipeline event, next-day follow-up and integration jobs. The confirmation displays only after persistence. A unique request ID protects against a repeated submission and a fingerprint coalesces matching submissions for the UTC calendar day. The confirmation reference can be quoted to the team. It does not grant access to enquiry data. Free text should contain business requirements only.

The schema is in `drizzle/0000_agency.sql`. Bind D1 as `DB` and apply the migration before handling requests. Use a separate database for local development. If sample workspace data is useful, apply `migrations/seed.sql` only to that local database. It inserts an explicitly marked fixture using a reserved email domain.

## Provision team access

Store configuration in the host secret manager or an ignored local environment file. Start with the names in `.env.example`. For local development ensure the dev server loads that file as documented by the project. Keep the admin route on HTTPS in deployment. Localhost supports secure cookies in modern browsers.

Generate a unique access key for each staff member using a cryptographically secure generator. Run this on a private machine in a private terminal:

```sh
node -e "const c=require('node:crypto'),key=c.randomBytes(32).toString('base64url');console.log('Team key:',key,'Key hash:',c.createHash('sha256').update(key).digest('hex'))"
```

Give the team key to that person through an approved password manager. Put only the hash in the `CRM_USERS` JSON object. User IDs accept letters, digits, underscores, periods, hyphens and @. All users get independent keys. Example structure:

```json
{"operations":{"role":"admin","keyHash":"<64 lowercase hex characters>"}}
```

Open `/admin` and sign in using the user ID and team key. The team workspace uses opaque random eight-hour sessions. Only session hashes are stored. Cookies are secure, HttpOnly, host-only and SameSite Strict. Mutations check the same-origin Origin header. Credentials and database values are excluded from API error responses.

- Viewers can inspect leads, the pipeline, follow-ups, records and analytics.
- Managers can additionally assign leads, change stages, record conversations, manage related business records and process due deliveries.
- Administrators can also download the full lead CSV.

Removing a member from `CRM_USERS` revokes their access on subsequent requests. To rotate a key, replace the hash and delete that user's existing rows in `sessions` using a parameterized administration command. Expired sessions and rate buckets are pruned during incoming requests. Determine an appropriate enquiry retention policy, define backup access and establish a deletion process with the owner before collecting live client information.

## Internal workflow

Staff can search by company, person, country, email, reference or service and filter by stage. Open a reference to review the original brief, full contact preferences, UTC follow-up, assignee and interaction history. Add related clients, proposals, projects and payments from this view, then update their state from the relevant module. The Payments module tracks manually entered amounts and currency descriptions. The overview and pipeline use actual enquiry counts. Analytics group records by country and service. The Settings view shows configured integrations. Changing integration credentials and team roles requires deployment environment access.

## External integrations

Initial collection, reference generation, CRM records and follow-up scheduling work with all providers disabled. Unconfigured jobs appear as such in Automation logs. Setting `CRM_SIMULATE=on` records simulated delivery states locally without external calls. The Demo Lab always runs locally in the browser and does not use these adapters.

- **n8n / custom webhooks / analytics**. Set an HTTPS `CRM_WEBHOOK_URL` and a strong random `CRM_WEBHOOK_SECRET`. The Worker sends an `agency.enquiry.created` event with a stable event ID. The consumer should use this ID for deduplication. Verify the hex HMAC-SHA256 of `timestamp + "." + rawBody` with the shared secret and a maximum clock skew of five minutes. Read the timestamp and signature from `X-Agency-Timestamp` and `X-Agency-Signature`. A workflow may post a signed JSON acknowledgement such as `{"id":"<event-id>"}` to `/api/integrations/receipt`. Repeated receipt IDs are stored once. Configure approved analytics or calendar actions in n8n as needed. Map only aggregate or nonpersonal event attributes into analytics.
- **Transactional email**. Configure a verified sender through Resend, then set `RESEND_API_KEY`, `CRM_EMAIL_FROM` and `CRM_TEAM_EMAIL` for internal alerts. Set `CRM_ACKNOWLEDGEMENTS=on` to enable client emails. The two jobs run independently. Outbound job IDs are stable across retries.
- **WhatsApp click-to-chat**. Set the public agency number in centralized branding or `CRM_WHATSAPP_NUMBER`, with international digits and no plus sign. Confirmation offers an explicit link. The visitor chooses whether to send a message.
- **WhatsApp Cloud API**. Optional team alerts require an approved one-variable body template for the enquiry reference, a provisioned phone ID, a valid Graph version, access token, recipient agency number and template language. Configure the `WHATSAPP_*` variables and `CRM_TEAM_WHATSAPP`. Provider outages after accepting a request can produce duplicate WhatsApp notifications on retry. Do not route these team alerts to customer numbers.
- **Discovery meetings**. Set an HTTPS scheduling page in central branding or `CRM_MEETING_URL`. A Google Calendar appointment scheduling link or another booking provider can be used. The provider manages availability and booking consent.

Delivery jobs are claimed atomically and processed after enquiries. Failures back off between attempts, ending in a failed state after five attempts. The dashboard **Process due deliveries** action also drains the queue. For unattended retries during quiet periods, wire the exported `dispatchCRM(env)` function to the deployment's scheduled handler. A provider's acceptance is recorded as delivered. Actual inbox delivery, read receipts and completion of a downstream n8n workflow require provider monitoring.

## Verification and owner inputs

Run `node --test tests/crm.test.mjs` with Node 24 or newer. Tests use an isolated in-memory SQLite database behind a D1-compatible interface and mock outbound network responses. They exercise persistence, validation, replay, rate limiting, roles, session logout, CRM records, pipeline, filters, CSV reports, webhook verification and retry handling. Verify on a staging D1 binding with real owner-provided credentials before enabling external sends. Supply final contact destinations, intake and retention language, team membership and native-speaker review of Arabic copy.
