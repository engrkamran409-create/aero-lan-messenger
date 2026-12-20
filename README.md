# Aero LAN Messenger — Official Website (`aerolanmessenger.com`)

Commercial landing page, setup guide, legal policies, and live Paddle Billing checkout for **Aero LAN Messenger**.

## Licensing & Pricing Tiers (Live Paddle)
- **Free Trial ($0):** Up to 5 concurrent LAN stations
- **Starter Pack ($49/year):** Up to 25 users
- **Business Tier ($150/year):** Up to 100 users + 5-tab Master Control Panel
- **Professional Tier ($400/year):** Up to 500 users + multi-subnet CIDR routing
- **Corporate Tier ($600/year, or $1,000 one-time Lifetime):** Up to 1,000 users

## Architecture
- **Static Site (`website/`):** Hosted on GitHub Pages behind Cloudflare CDN (`aerolanmessenger.com`).
  - `index.html`, `script.js`: Interactive ROI calculator, Paddle.js v2 MAC-bound checkout modal, and contact/feedback form.
  - `guide.html`, `eula.html`, `privacy-policy.html`, `refund-policy.html`: Setup guide and compliance policies.
- **Fulfillment Worker (`cloudflare-worker/worker.js`):**
  - `POST /paddle-webhook`: Dynamic `https://api.paddle.com/ips` allowlist + HMAC signature verification, KV state mirroring, Ed25519 MAC-bound `AERO-LIC-...` generation, and automated Resend license/invoice emails.
  - `POST /api/feedback` & `GET /api/feedback-doc`: Rate-limited feedback submission (90-day KV retention + Resend email) and session-cookie-protected admin document/CSV viewer.

## Local Preview
```powershell
cd website
python -m http.server 8000
```
Then open `http://localhost:8000`.
