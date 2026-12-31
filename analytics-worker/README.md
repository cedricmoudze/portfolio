# Anonymous visit counter

The site sends a small beacon to a Cloudflare Worker. The Worker adds coarse location and network data
that Cloudflare already attaches to each request (country, region, city, time zone, network or company
name) and appends one line to `visits/YYYY-MM.csv` in a **private** GitHub repository.
No IP address, cookie or identifier is stored. Bots are ignored, and each browser session counts once.

CSV columns: `utc_time, local_time, country, region, city, timezone, asn, network_or_company, device, os, browser, screen_width, language, referrer, page`

## One-time setup (about 10 minutes)

1. **Private log repository.** On GitHub, create a new repository named `portfolio-visits` and set it to **Private**.
2. **Token.** GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Repository access: *Only select repositories* → `portfolio-visits`
   - Permissions → Repository permissions → **Contents: Read and write** (nothing else)
   - Expiration: 1 year (renew it when GitHub emails you)
3. **Worker.** Create a free Cloudflare account → Workers & Pages → Create → Worker → name it `portfolio-visits` → Deploy → Edit code → replace everything with `worker.js` from this folder → Deploy.
4. **Settings of the Worker** → Variables and Secrets:
   - `LOG_REPO` = `cedricmoudze/portfolio-visits` (text)
   - `ALLOWED_ORIGIN` = `https://cedricmoudze.github.io,https://cedric.namsoft.africa` (text, comma-separated)
   - `GITHUB_TOKEN` = the token from step 2 (**Secret**)
5. The Worker URL is set in `const EP` at the bottom of `index.html`. The Worker is deployed by uploading `worker.js` directly (Cloudflare cannot clone this repository, which uses SHA-256 commit IDs).

The token lives only in Cloudflare as an encrypted secret; it never appears in this public repository or in the page.

## Region-specific details and CV

- `GET /geo` returns extra contact details only to visitors from the continents in `GEO_CONTINENTS`
  (`NA` includes Central America and the Caribbean, `SA`, `EU`) or the countries in `GEO_COUNTRIES`.
  The texts live in Worker variables, never in this repository.
- `GET /cv` serves the regional CV from the private repository (`CV_REGIONAL_PATH`) to those visitors,
  and redirects everyone else to the public CV. Every download is logged in the visits file.
