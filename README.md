# CivicPulse — Multi-Country Constituency & Public Affairs Intelligence

A modular React + TypeScript + Vite web application exploring electoral constituencies, sitting representatives, electoral history, public hospitals, schools, and composite **Public Affairs Scores** across **India (all 543 Lok Sabha seats + nested Vidhan Sabha segments)** and the **United States (all 435 House congressional districts + 100 U.S. Senate seats)**.

Each country lives in its own isolated portal (`src/portals/india` and `src/portals/usa`) with zero cross-country database coupling, making it effortless to plug in additional countries (e.g., UK 650 constituencies, Canada 338 ridings).

---

## Project Structure

```text
civicpulse/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── public/.nojekyll               # Prevents Jekyll processing on GitHub Pages
├── src/
│   ├── core/
│   │   ├── components/
│   │   │   ├── CoreUI.tsx         # Score badges & Open-Data Schema modal
│   │   │   └── CountryPortalEngine.tsx # Interactive Geo Map, Cartogram & Inspector
│   │   └── types/
│   │       └── portal.ts          # Shared TypeScript interfaces
│   ├── portals/
│   │   ├── india/                 # Isolated 543-seat India Lok Sabha Portal
│   │   └── usa/                   # Isolated 435-House + 100-Senate USA Portal
│   ├── App.tsx                    # Country Portal Switcher
│   └── main.tsx
├── vite.config.ts                 # Configured with `base: './'` for GitHub Pages
└── package.json
```

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

---

## Deploy to GitHub Pages (2 Minutes)

1. **Unzip** `civicpulse.zip` and create a new GitHub repository (e.g., `civicpulse`).
2. **Push the unzipped files** to your `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial CivicPulse India + USA portals"
   git branch -M main
   git remote add origin https://github.com/<your-username>/civicpulse.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. The included workflow (`.github/workflows/deploy.yml`) will automatically run `npm install && npm run build` and publish `dist/` to `https://<your-username>.github.io/civicpulse/` (or your custom domain if you add a `public/CNAME` file).

---

## Analytics & Full Event Tracking (Google Analytics 4)

CivicPulse includes built-in GA4 telemetry (`src/core/analytics/tracker.ts`) that automatically activates when `VITE_GA_MEASUREMENT_ID` is provided:

1. Create a **Google Analytics 4** property and a **Web Data Stream** to obtain your Measurement ID (`G-XXXXXXXXXX`).
2. For local testing, copy `.env.example` to `.env` and paste your ID.
3. For GitHub Pages, go to **Settings → Secrets and variables → Actions → New repository secret**, add `VITE_GA_MEASUREMENT_ID` with your `G-XXXXXXXXXX` value, and push to `main`.
4. *(Optional)* In GA4 **Admin → Custom definitions**, register event-scoped custom dimensions for `country`, `seat_code`, `seat_name`, `region_name`, `party`, `selection_source`, `layer`, `tab`, and `search_term` to break down reports by constituency and party.
