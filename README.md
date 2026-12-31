# Burnham Club Board

Minimal, invite-only Hacker News-style forum and member directory, built for **GitHub + Cloudflare Workers + Cloudflare D1**.

## Domains & Pages

- `burnhamclub.org` (and `www.burnhamclub.org` → `burnhamclub.org`) — Minimal landing page linking to `news.burnhamclub.org` (previewable locally at `/landing`).
- `news.burnhamclub.org` — Invite-only forum and member directory (legacy `board.burnham-club.workers.dev` permanently redirects here):
  - `/login` — Password login (`username / email` + `password`), `Forgot your password?` reset link, and `Create Account` (`email`, `username`, `password`, `club invite code`).
  - `/profile` — Single profile page with `Public` / `Private` visibility, role type, optional copy/paste AI fill helper, and `skip`. Mandatory fields are required before posting, commenting, or reaching out. Usernames are permanent once created.
  - `/` — Single-row top bar (`top | new | [category ▾] | people | submit`), live upvotes, and category filtering across 6 tags (`Building`, `News`, `Question`, `Job`, `Capital`, `Event`).
  - `/submit` — Dedicated post submission page.
  - `/guidelines` — Burnham Club Forum Guidelines.
  - `/post/[id]` — Post thread and nested comments.
  - `/people` — Public member directory (`Member (N)`).
  - `/u/[handle]` — Profile view/editor, plus `/submissions`, `/comments`, and `/password`.
  - `/reset-password` — Password reset form reached from an emailed link.

## Admins

Members with `is_admin = 1` can delete any post or comment and pin one post at a time to the top of the board. Grant or revoke admin directly in D1:

```sql
UPDATE members SET is_admin = 1 WHERE handle = 'username';
```

## Analytics

- **Workers Observability:** Enabled in [`wrangler.jsonc`](wrangler.jsonc) (`observability.enabled: true` with invocation logs).
- **Cloudflare Web Analytics:** Enable automatic injection for `burnhamclub.org` in **Cloudflare Dashboard → Analytics & Logs → Web Analytics** (covers both `burnhamclub.org` and `news.burnhamclub.org`), or set `CF_WEB_ANALYTICS_TOKEN` in [`wrangler.jsonc`](wrangler.jsonc) to render the beacon explicitly.

## Local Development

```bash
npm install
npm run d1:migrate:local
npm run d1:seed:local   # optional: loads fictional Chicago sample posts
npm run dev
```

Open `http://localhost:3000` and create an account using the local default invite code `burnham-local`.

## Checks & Tests

```bash
npm run typecheck
npm test
npm run cf:build
```

## Deploy on GitHub + Cloudflare

1. **Create the D1 database:**
   ```bash
   npx wrangler d1 create burnham-club-db
   ```
   Paste the returned `database_id` into [`wrangler.jsonc`](wrangler.jsonc) and set `vars.APP_URL` and `vars.EMAIL_FROM`.
2. **Apply production D1 migrations:**
   ```bash
   npm run d1:migrate:remote
   ```
3. **Set required Worker secrets:**
   ```bash
   npx wrangler secret put SESSION_SECRET      # 32+ random chars
   npx wrangler secret put CLUB_INVITE_CODE    # shared club invite code
   ```
4. **Outbound email (pick one — required in production for password resets):**
   - **Resend:** Verify your domain in Resend (free tier includes 3,000 emails/mo) and run `npx wrangler secret put RESEND_API_KEY`.
   - **Cloudflare Email Sending:** In beta on Workers Free and Paid (Free is limited to verified destination addresses; Paid sends to any external address with 3,000 included/mo). Onboard your domain in Cloudflare Email Service and uncomment the `send_email` block in [`wrangler.jsonc`](wrangler.jsonc).
   - *Note on Worker plan:* `scrypt` password hashing takes ~70 ms of CPU per login/signup; Workers Paid is recommended in production if you hit Free-tier CPU limits.
5. **Connect GitHub to Cloudflare Workers Builds:**
   - Build command: `npm run cf:build`
   - Deploy command: `npm run d1:migrate:remote && npx wrangler deploy`
6. **Required — Cloudflare WAF rate limiting:** Next.js Server Actions accept `POST` requests on any route, so configure a Cloudflare WAF rate-limiting rule covering **all `POST` requests** on your board hostname (for example, 30 `POST` requests per 10 minutes per IP) to cap password and invite-code guessing.
