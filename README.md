# elixir.dev — access-gated site (Cloudflare Workers)

Access-code login gate. Every page is blocked until the visitor enters a
valid code.

## Structure
- `public/index.html` — the protected homepage
- `public/login.html` — the access-code login screen
- `src/index.js` — the Worker: checks the session cookie, handles
  `/api/verify` and `/logout`, and serves everything else from `public/`
  via the `ASSETS` binding
- `wrangler.toml` — declares this as a Worker with a `public` assets
  folder

## Secrets
In the Cloudflare dashboard, this Worker's **Settings → Variables and
secrets**:
- `ACCESS_CODES` (Secret) — comma-separated valid codes, e.g.
  `code1,code2,code3`
- `SESSION_SECRET` (Secret) — any long random string

## Custom domain
Worker → **Settings** → **Domains & Routes** → **Add** → `elixir.dev`.

<!-- trigger rebuild 20261218T052916Z -->
