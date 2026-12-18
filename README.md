# elixir.dev — access-gated site (Cloudflare Pages)

This is a minimal, working site: every page is blocked by a login screen
until the visitor enters a valid access code. No design, just function.

## What's here
- `public/index.html` — the protected homepage
- `public/login.html` — the access-code login screen
- `functions/_middleware.js` — runs on every request, redirects to login if not authenticated
- `functions/api/verify.js` — checks the submitted code, sets the session cookie
- `functions/logout.js` — clears the session

## Deploy to Cloudflare Pages (first time)

1. Install Wrangler (Cloudflare's CLI), if you don't have it:
   ```
   npm install -g wrangler
   ```

2. Log in to your Cloudflare account:
   ```
   wrangler login
   ```

3. From inside this folder, create the Pages project and deploy:
   ```
   wrangler pages deploy public --project-name=elixir-dev
   ```
   (Wrangler auto-detects the `functions/` folder next to `public/` and deploys it too.)

4. Set your secrets (these are NOT in any file — set them directly in Cloudflare so they stay private):
   ```
   wrangler pages secret put ACCESS_CODES --project-name=elixir-dev
   ```
   When prompted, enter a comma-separated list of valid codes, e.g.:
   ```
   friend-code-1,friend-code-2,friend-code-3
   ```

   ```
   wrangler pages secret put SESSION_SECRET --project-name=elixir-dev
   ```
   When prompted, enter any long random string (this is just used internally to mark a valid session — it is never shown to visitors). Example of generating one:
   ```
   openssl rand -hex 32
   ```

5. Point your domain at it:
   - In the Cloudflare dashboard, go to your Pages project > **Custom domains** > **Set up a custom domain**.
   - Enter `elixir.dev` (or `www.elixir.dev`).
   - If elixir.dev's DNS is already on Cloudflare, it'll add the CNAME/record automatically.
   - If elixir.dev is registered elsewhere, point its nameservers to the two Cloudflare nameservers shown in your Cloudflare dashboard's DNS tab for this zone, then redo the custom domain step.

## How it works
- Every request hits `functions/_middleware.js` first.
- If there's no valid `elixir_session` cookie, it redirects to `/login.html`.
- The login page posts the entered code to `/api/verify`.
- If the code matches one in `ACCESS_CODES`, a session cookie is set and the visitor can now reach the real site.
- `/logout` clears the cookie.

## Managing who has access
Right now, access = "knows one of the codes in `ACCESS_CODES`." To change who's let in:
```
wrangler pages secret put ACCESS_CODES --project-name=elixir-dev
```
and re-enter the full updated list (there's no "add one code" — you replace the whole list each time).

This is step 1 of what you asked for (the Discord-bot-based registration, and the Roblox group admin panel, are separate batches — this batch is just "working site on Cloudflare with access control").
