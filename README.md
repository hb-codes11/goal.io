# ⚽ Goal.io — Premium Soccer Match Center Dashboard

Goal.io is a modern, responsive, and feature-rich soccer match center dashboard. It provides live match updates, detailed head-to-head stats, league standings, and top scorer statistics wrapped in a sleek, ultra-dark visual aesthetic.

---

## 🌟 Key Features

- **Live Match Center**: Live tracking of current fixtures, with simulating updates (match minutes, goal scorers, cards) when mock data mode is active or when real-time updates progress.
- **Fixture Stages**: Seamless filtering of fixtures by status (Live, Scheduled, Finished).
- **Relational Match & Team Details**: Detailed head-to-head (H2H) match history, match stages, teams, player squad listings, and statistics.
- **Standings & Top Scorers**: Real-time league table standings and top scorers boards.
- **Rate-Limited Serverless API Proxy**: Secures upstream soccer data providers from client-side credential exposure and protects against abusive request rates.
- **Premium User Experience**: Designed with an ultra-dark theme, electric blue gradients, modern typography, glassmorphism elements, and smooth micro-animations.

---

## 🏗️ Architecture

Goal.io uses a hybrid architecture optimized for security, performance, and host compatibility:

```mermaid
graph TD
    Client[React Frontend / Vite]
    Serverless[Vercel Serverless Functions]
    Upstream[api.football-data.org]

    Client -- HTTP Requests --> Serverless
    Serverless -- Injects FOOTBALL_API_KEY & Proxies --> Upstream
    Upstream -- Return Data --> Serverless
    Serverless -- Cache Headers & JSON Response --> Client
```

### 1. Frontend Client
- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
- **Styling**: Vanilla CSS with full responsive design and CSS variables configuration.
- **Data Fetching**: Built-in caching layer (`cache` Map in `App.jsx`) with dynamic TTL configuration to minimize external requests.

### 2. Secure Serverless Proxy (`/api`)
To prevent exposing the API token (`FOOTBALL_API_KEY`) to client-side browsers and to bypass CORS restrictions:
- All external API requests are proxied via Vercel Serverless Functions in the `api/` directory.
- **Cache-Control Headers**: Serverless responses are configured with `s-maxage=30, stale-while-revalidate=60` to cache responses at Vercel's edge CDN.
- **Rate Limiting**: Built-in in-memory rate limiting (max 30 requests per minute per IP) to prevent overuse or brute force on the upstream API.
- **CORS Protection**: Whitelists only approved origins (e.g., local development and the production `goal-io.vercel.app` domain).

---

## ⚙️ Environment Variables

A `.env` file should be configured in your Vercel project settings (or locally via Vercel CLI) with the following environment variables:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `FOOTBALL_API_KEY` | Upstream auth token from `football-data.org` | `your_auth_token_here` |

> [!NOTE]
> Local development credentials are kept inside git-ignored files like `src/.env.local`. Ensure never to commit actual API keys to GitHub.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (version 18 or higher recommended)
- npm (version 9 or higher)

### Setup & Run

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Run the local development server (Vite):**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` to view the frontend with mock simulation data.

3. **Run with local Serverless functions:**
   To run both the serverless backend functions and frontend client simultaneously, use the Vercel CLI:
   ```bash
   vercel dev
   ```

4. **Lint checking:**
   Perform Oxlint checks across the codebase to ensure code quality:
   ```bash
   npm run lint
   ```

5. **Build for production:**
   Generate the optimized static assets under the `dist/` directory:
   ```bash
   npm run build
   ```

---

## 🔒 Security Measures

- **Content Security Policy (CSP)**: Standardized in `vercel.json` to prevent malicious cross-site scripting and unauthorized iframe embeds.
- **HTTP Header Enhancements**: Configured with `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and custom Referrer Policies.
- **No Hardcoded Keys**: The application contains no hardcoded client keys; all secret properties are loaded via environments.
