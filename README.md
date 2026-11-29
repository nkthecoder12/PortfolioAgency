# Soluveta Technologies
Bilingual agency website, interactive business tools and a private enquiry workspace. Soluveta builds custom SaaS products, websites, automations, AI agents and API integrations. The project lives independently of the portfolio applications it describes.

## Run locally
Use Node 24 or newer. From this directory run `npm ci` and `npm run dev`. Open the address printed by the server (default http://127.0.0.1:4188/en). The server builds once at startup. Restart after edits. Use `PORT` to choose a different port. Migrations run automatically against `.local/agency.sqlite`. Set `CRM_LOCAL_DB=:memory:` for a disposable database. To load local secrets copy `.env.example` to `.env.local` and run `node --env-file=.env.local scripts/dev.mjs`. Never add that file to source control.

## What is implemented
- English and Arabic server-rendered navigation, full RTL layouts, persistent language and theme preferences, industry and service menus, workflow diagram and interactive service previews.
- Six service pages, thirteen industry pages, two studio project showcases, eleven markets and a dedicated Kuwait HVAC page. Illustrative interfaces identify sample data. Portfolio evidence and unpublished material are distinguished on the project pages.
- Five offline demo workflows, a deterministic solution finder with printable and downloadable recommendations, and an ROI calculator with eleven denominations. Currency changes the unit of account. No exchange-rate service is used.
- Validated enquiry capture, saved references, duplicate protection, role-based team access, sales stages, follow-ups, internal notes, business records, grouped analytics and CSV export.
- APIs for optional signed webhooks, transactional email, WhatsApp notifications and delivery receipts. Local demo workflows never call providers.

## Customize
Edit `src/config.mjs` for brand identity and agency contact destinations, `src/catalog.mjs` for English and Arabic case studies and markets, and `public/site.css` for visual styling. The catalog is the editorial source for portfolio availability. Supply approved founder details, professional photos, social accounts, project videos, verified FlowForge features, live demo URLs and brochures before advertising them. Founder profiles and third-party destinations start empty. Arabic text needs native-speaker review before commercial launch.

## Verify
Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Type checking uses TypeScript over the public rendering modules and their dependencies. Tests exercise localized route links, recommendation and ROI logic, all demo workflows, lead persistence, concurrency safeguards, permissions and delivery retries using SQLite.

Run `npm run test:browser` after building. The layout and experience tests run the built Worker in Chromium with request interception. The CRM test starts a local HTTP server with its own in-memory database and generated staff credentials. Use installed Chrome/Edge on Windows or install Playwright Chromium with `npx playwright install chromium`. Set `QA_BROWSER_PATH` and `CHROME_BIN` for a custom browser executable. Layout screenshots are written to `.local/layout`.

## Production deployment
Run `npm ci`, run the checks, then `npm run build`. The output `dist/server/index.js` is a single Worker ES module with its public assets embedded. This project uses a Worker and D1 in place of the preferred Next.js/PostgreSQL stack. The Sites manifest binds D1 as `DB`. The Sites packaging helper copies the versioned migrations from `drizzle/` and deploys them with the Worker. For a separate Worker host, bind a D1 database as `DB`, apply the SQL migrations in filename order, and configure the Worker entry and runtime secrets. Keep the test fixture `migrations/seed.sql` in disposable development databases.

Configure `CRM_USERS` before opening the private dashboard. Register a periodic scheduled trigger if unattended delivery retries are needed. Enquiry intake works independently of notification credentials. See [CRM and integration setup](docs/CRM.md) for individual variables, roles, simulation, retries and key rotation. See [architecture](docs/ARCHITECTURE.md) for boundaries and operational limitations.

## Owner launch inputs
Provide agency contact details, staff access, approved case-study media and consent/retention wording. Configure and test each desired external provider with real credentials. Staff manage portfolio copy in the versioned catalog. The dashboard manages enquiries and sales operations. Scores measured on localhost describe the audited build and device profile only.
