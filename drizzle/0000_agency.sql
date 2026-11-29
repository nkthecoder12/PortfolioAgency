CREATE TABLE leads (
 ref TEXT PRIMARY KEY, fingerprint TEXT UNIQUE NOT NULL, request_key TEXT UNIQUE NOT NULL,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, full_name TEXT NOT NULL, company TEXT NOT NULL,
 email TEXT NOT NULL, phone TEXT NOT NULL, country TEXT NOT NULL, industry TEXT NOT NULL,
 size TEXT NOT NULL, service TEXT NOT NULL, problem TEXT NOT NULL, budget TEXT NOT NULL,
 preference TEXT NOT NULL, timeline TEXT NOT NULL, additional TEXT NOT NULL, detail TEXT NOT NULL,
 consent_at TEXT NOT NULL, locale TEXT NOT NULL, zone TEXT NOT NULL,
 stage TEXT NOT NULL DEFAULT 'New', assignee TEXT NOT NULL DEFAULT '', follow_up TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE INDEX leads_created ON leads(created_at DESC);
--> statement-breakpoint
CREATE TABLE activities (id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL REFERENCES leads(ref), actor TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX activities_lead ON activities(ref,id);
--> statement-breakpoint
CREATE TABLE records (id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL REFERENCES leads(ref), kind TEXT NOT NULL, title TEXT NOT NULL, status TEXT NOT NULL, value TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE rate_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE deliveries (id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL REFERENCES leads(ref), kind TEXT NOT NULL, state TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, next_run INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, UNIQUE(ref,kind));
--> statement-breakpoint
CREATE INDEX deliveries_due ON deliveries(state,next_run);
--> statement-breakpoint
CREATE TABLE webhook_receipts (event_id TEXT PRIMARY KEY, received_at TEXT NOT NULL);
