# Aero LAN Messenger — Official Website & Commercial Landing Page

This folder contains the complete, modern, high-converting commercial landing page for **Aero LAN Messenger**.

## 🚀 Key Features of the Landing Page
- **Hero & Interactive Client Mockup**: Demonstrates the real Aero LAN Messenger UI, active stations, AES-256 encrypted chat, and gigabit file transfer.
- **Two-Tier Monetization Ready**:
  - **Pro / Starter Pack ($15 / Lifetime — Limited Time Offer)**: Supports up to 10 workstations (only $1.50/station lifetime!).
  - **Corporate Tier ($149 Lifetime — Up to 200 Stations)**: Offer valid till 31st December 2026 — After that $500. Supports up to 200 workstations under a single master Organization ID with offline persistence.
  - **Free Evaluation Edition**: Up to 2 workstations permanently free for 1-on-1 testing.
- **Interactive ROI / Cost Savings Calculator**: Lets potential corporate clients drag a slider to see how much they save versus Slack/Teams per year (e.g. saving $10,400+/year for 100 users).
- **Head-to-Head Comparison Table**: Clear comparison highlighting air-gapped security, zero monthly fees, and speed.
- **FAQ & Trust Badges**: Answers common questions on air-gapped networks and licensing.

---

## 💻 How to View & Preview
You can open `index.html` directly in your web browser:
1. Double-click `index.html` in Windows File Explorer.
2. OR run a local server:
   ```powershell
   python -m http.server 8000
   ```
   and visit `http://localhost:8000`.

---

## 💳 How to Connect Your Payment Processor

### Option A: Lemon Squeezy / Gumroad (Recommended — 10-Minute Setup)
1. Sign up on [LemonSqueezy.com](https://lemonsqueezy.com) or [Gumroad.com](https://gumroad.com).
2. Create a Product: **Aero LAN Messenger**.
3. Create two pricing variants:
   - Variant 1: **Pro / Starter Pack (Up to 10 Stations)** ($15 — Limited Time Offer)
   - Variant 2: **Corporate Tier (Up to 200 Stations)** ($149 Lifetime — Offer Valid till 31st Dec 2026, then $500)
4. Enable **License Keys** on the product settings so the platform automatically generates and emails a license key to the buyer.
5. Copy your Checkout URLs and replace the placeholder links in `index.html`:
   - Replace `href="#checkout-personal"` with your Personal checkout URL.
   - Replace `href="#checkout-corporate"` with your Corporate checkout URL.

### Option B: Stripe Checkout
1. Create payment links in your Stripe Dashboard.
2. Link the Stripe checkout URLs to the buttons.

---

## 🌐 Free 1-Click Hosting Options
- **Cloudflare Pages**: Connect your GitHub repository or drag and drop the `website` folder to Cloudflare Pages for free global CDN hosting.
- **Vercel / Netlify**: Drag and drop the `website` folder for instant deployment with custom domain support.
- **GitHub Pages**: Push this directory to GitHub and turn on GitHub Pages in repository settings.
