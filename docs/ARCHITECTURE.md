# Architecture
The modular monolith serves localized HTML, browser modules and backend endpoints from one origin. Build-time asset embedding keeps the Worker self-contained. Private credentials and database queries remain server-side.

| Layer | Source | Responsibility |
| --- | --- | --- |
| Request routing | src/worker.mjs | Locale selection, assets, metadata, public pages, private endpoints and scheduled delivery |
| Public views | src/pages.mjs, src/catalog.mjs, src/diagram.mjs | Escaped HTML, localized service, industry and market content and illustrative diagrams |
| Interactive tools | public/experiences.js, public/experience-data.js | Local deterministic tools, accessible controls, recommendation handoff |
| CRM | src/crm.mjs, src/crm-fields.mjs, src/crm-admin.mjs | Validation, persistence, reference generation, staff sessions, views and role checks |
| Integrations | src/crm-integrations.mjs | Signed events, claim/retry logic, provider settings and optional notifications |
| Persistence | drizzle/0000_agency.sql | Enquiries, activities, pipeline records, deliveries, receipts, throttling and hashed sessions |
| Local adapter | scripts/dev.mjs | Node HTTP and SQLite with a D1-compatible statement interface |

A submitted enquiry passes server validation, throttling and idempotency checks. A single database batch persists the lead, initial follow-up activity and delivery jobs. The API returns confirmation after persistence. Configured providers run after the transaction. Signed callbacks deduplicate acknowledgements. A staff session is required for all private reads and changes. The public demo simulations have no access to this pipeline.

ROI equals (annual recovered-time value after recurring costs minus initial investment) divided by initial investment. Payback uses monthly recovered-time value after recurring costs. A zero denominator produces an explanatory result. Recommendations match the selected industry and problems to structured, bilingual rules. Visitors decide whether to share the generated brief.

Production operations require a retention policy, database backups, verified contact destinations, access-key management and provider monitoring. Secret values are never shipped in browser modules. Owner-private Sites access and application-level CRM roles are separate controls. Decide the public marketing audience independently of staff access before commercial launch.
