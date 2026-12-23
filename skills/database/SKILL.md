---
name: database
description: Pick and set up a database for a project or its memory (files, SQLite, Cloudflare D1, Postgres), and change its schema safely.
disable-model-invocation: true
---

# Database

## 1. Is there one already?

Check `Database:` in `.zeus/memory/stack.md` first: an answer there, `none` included, means do not ask again.
Else look (T0): `prisma/`, `drizzle.config.*`, `migrations/`, `*.sqlite`, `d1_databases` or `bindings.d1`, `docker-compose*`,
and `pg`, `mysql`, `mongo`, `supabase`, `sqlalchemy` in manifests. Found: write it to `stack.md` and stop.

## 2. Ask

In a new project, ask with `zeus:ask`, together with the other set-up questions:

```
Add a database for this project's data and memory?
  A) Not yet: memory stays in files. Free, nothing to set up, in git. Example: a tool only you use.
  B) SQLite file: free, no account, one machine. Example: a desktop app or script.
  C) Cloudflare D1: SQLite online, free plan, shared by machines and projects. Example: a web app on Workers.
  D) Postgres (Supabase or Neon): for users, joins and growth. Example: a SaaS with logins.
```

Recommend by need: only notes, A. Data on one machine, B. Hosted on Cloudflare, or one memory for several projects, C.
Needs logins, or Postgres features, D: Supabase if it also needs sign-in and file storage, Neon if only the database.

Free plans, checked 2026-12-23. Re-check a row older than 90 days before quoting it.

| | Free plan | Then | Catch |
|-|-----------|------|-------|
| [D1](https://developers.cloudflare.com/workers/platform/pricing/) | 5 GB, 10 databases, 5M rows read and 100k written a day | Workers Paid, from $5 a month | Queries fail for the day once over the limit |
| [Supabase](https://supabase.com/pricing.md) | 500 MB, 2 active projects | From $25 a month | Paused after 1 week unused |
| [Neon](https://neon.com/docs/introduction/plans) | 1 GB and 100 CU-hours per project | Pay as you go, no minimum | |

Save the answer: `- Database: <choice>, <name or id>` in `stack.md`. Never save a password or token: name the env variable.

## 3. Set up

Creating an online database is done in the user's account: show the command, and run it only after a yes.

- **SQLite:** `sqlite3 .zeus/memory.db < <plugin-root>/templates/memory.sql`. Add `.zeus/memory.db` to `.gitignore`.
- **D1:** `npx cf d1 create --name <project>-memory`, then `npx cf d1 query <id> --sql "$(cat <plugin-root>/templates/memory.sql)"`.
  Project already uses Wrangler: `npx wrangler d1 create <name>`, then `npx wrangler d1 execute <name> --remote --file <file>`.
- **Supabase or Neon:** the user creates the project and puts `DATABASE_URL` in `.env` (git-ignored). Use the project's own migration tool.

## 4. Memory in the database

`templates/memory.sql` makes one table for short-term and long-term notes from any project, with text search.
Files stay the default for what every session needs. The database holds what is searched, not read. Text goes in with `'` doubled.

```sql
-- save long-term; short-term adds an end date
INSERT INTO notes (project, kind, text, source) VALUES ('shop', 'long', 'Prices include GST', 'user');
INSERT INTO notes (project, kind, text, expires) VALUES ('shop', 'short', 'Halfway through login', date('now', '+7 days'));
-- recall: never select everything
SELECT day, project, text FROM live_notes WHERE id IN (SELECT rowid FROM notes_fts WHERE notes_fts MATCH 'gst') LIMIT 10;
```

## 5. Change a schema

1. One numbered migration file per change, with the way back written in it. Never edit one that has run.
2. Add first, move the data, remove later: old and new code must both work in between.
3. Try it forward and back on a copy or local database (`--local`) and run the tests.
4. Look for: a new `NOT NULL` with no default, foreign keys with no index, a rename that running code still uses, a long table lock.
5. Production, or anything that drops data: say what is lost, take a backup, and wait for a yes.
