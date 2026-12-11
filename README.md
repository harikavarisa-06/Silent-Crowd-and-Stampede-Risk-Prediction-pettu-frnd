# SENTINEL AI

SENTINEL AI is a responsive crowd-safety command-center demonstration built with React, Vite, React Router, Recharts, and Lucide React. All people counts, alerts, camera states, venue information, and risk outputs are simulated locally.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Demo workflows

- The root URL opens a welcome page. The About page describes simulated sources and model limitations.
- Sign in and create-profile pages support a tab-local demo account with salted password verification. There is no authentication backend; the account and verifier exist only in memory and are discarded when the tab reloads or closes.
- Use the scenario selector on Overview or Risk Prediction to change simulated conditions. Metrics, charts, heatmap zones, recommendations, and demo alerts update together.
- Use **Demo tour** for a repeatable seven-step judge walkthrough. Reset returns the scenario, camera selection, heatmap, and alerts to their opening values.
- Choose camera tiles in Live Monitoring to inspect the selected illustrative feed status. No CCTV feeds are connected.
- Select zones in Crowd Intelligence to view their simulated density and movement status.
- Acknowledge and resolve alerts in Silent Alert Center. Search and filter the incident history, then export its visible sample records as CSV.
- Venue recommendations can be marked reviewed; they do not control physical gates or routes.
- Switch between dark and light themes in Settings. Preferences are kept in the current page session.

## Demo scoring rule

The risk page adds four equal-weight scenario inputs (density, movement slowdown, sway variance, and direction conflict), each capped at 25 points. The demo categories are LOW below 25, MODERATE from 25, HIGH from 50, and CRITICAL from 75. A score of 35 or higher generates one demo cue per scenario until that cue is resolved or the demo is reset. These thresholds and weights are illustrative, not calibrated or validated.

## Safety and integration notes

This is a user-interface demo, not an operational safety system. The risk score is an explainable scenario rule, not a validated AI model; displayed scenario confidence is simulated and uncalibrated. Density alone is not a reliable crowd-crush predictor; real deployments require validated multi-signal models, trained human review, venue-specific procedures, and independently verified sensor data.

The demo data is isolated in `src/data/demoData.js` so it can later be replaced by an API/WebSocket adapter without presenting simulated feeds as real monitoring.
