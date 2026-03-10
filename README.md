# Division Assessment Dashboard

**1st Cavalry Division — ODT**
**Version:** 0.1.0 (MVP)

React-based division assessment dashboard for the Chief of Staff. Displays running estimate data from Foundry ontology objects via OSDK. Designed for deployment in Palantir Foundry Code Workspace with FDE tooling.

---

## Quick Start

### Option A: Local Development (NIPR / unclass workstation)

```bash
# 1. Clone the repo
git clone <repo-url>
cd div-assessment-dashboard

# 2. Install dependencies
npm install

# 3. Copy environment config
cp .env.example .env.local
# Edit .env.local with your Foundry instance details (see Environment Variables below)

# 4. Start dev server
npm start
# Dashboard runs at http://localhost:3000 with MOCK_DATA
```

### Option B: Foundry Code Workspace (SIPR / target deployment)

```bash
# 1. Create a new Code Workspace in your Foundry project:
#    /Division Assessment/Applications/div-assessment-dashboard

# 2. Upload or pull this codebase into the workspace

# 3. Install dependencies
npm install

# 4. Configure environment variables in the Code Workspace settings
#    (see Environment Variables below)

# 5. Set FONT_FALLBACK_MODE = true in DivAssessmentDashboard.jsx
#    (Google Fonts CDN is unreachable on SIPR)

# 6. Build and deploy
npm run build
# Deploy via Foundry's application hosting
```

---

## File Structure

```
div-assessment-dashboard/
├── README.md                          # This file
├── .env.example                       # Environment variable template
├── package.json                       # Dependencies and scripts
├── src/
│   └── DivAssessmentDashboard.jsx     # Main dashboard component (documented)
└── docs/
    └── (place schema reference docx here for team reference)
```

---

## Environment Variables

Copy `.env.example` to `.env.local` (local dev) or configure in Foundry Code Workspace settings.

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_FOUNDRY_URL` | Base URL of your Foundry instance | `https://your-instance.palantirfoundry.com` |
| `REACT_APP_FOUNDRY_CLIENT_ID` | OAuth client ID for OSDK auth | `a1b2c3d4-e5f6-...` |
| `REACT_APP_FOUNDRY_REDIRECT_URL` | OAuth redirect URL | `http://localhost:3000/auth/callback` |
| `REACT_APP_ONTOLOGY_RID` | RID of the ontology containing div-assessment- object types | `ri.ontology.main.ontology.xxx` |
| `REACT_APP_OSDK_ENABLED` | Enable live OSDK queries (set `false` for mock data mode) | `false` |

**SIPR Note:** On air-gapped networks, the Foundry URL will be the SIPR-side Foundry instance. OAuth client registration must be done within that enclave's Foundry admin console.

---

## Ontology Object Types

The dashboard reads from 9 Foundry Object Types, all prefixed with `div-assessment-` to namespace within the MSS ontology. Full schemas are in `div-assessment-schema-reference.docx`.

| Object Type | Dashboard Usage |
|-------------|----------------|
| `div-assessment-overall-assessment` | Tab 1: On Plan/Time G/A/R + narratives |
| `div-assessment-risk` | Tab 1: Top Risks panel |
| `div-assessment-opportunity` | Tab 1: Opportunities panel |
| `div-assessment-recommendation` | Tab 1: Recommendations to P6 panel |
| `div-assessment-transition-criterion` | Tab 1: Phase Transition Criteria checklist |
| `div-assessment-unit-status` | Tab 1: Unit strip + Tab 4: Detailed unit cards |
| `div-assessment-wff-estimate` | Tab 1: WfF Status + Tab 2: WfF Detail cards |
| `div-assessment-sync-entry` | Tab 3: Sync Matrix table |
| `div-assessment-narrative` | Tab 2: AI-Generated Narrative block |

---

## OSDK Integration

The dashboard ships with `OSDK_ENABLED = false` (mock data mode). To connect to live ontology data:

### Step 1: Install OSDK packages

```bash
npm install @osdk/client @osdk/foundry
```

### Step 2: Generate ontology types

```bash
npx @osdk/cli generate --ontology $REACT_APP_ONTOLOGY_RID
```

This creates TypeScript interfaces for each `div-assessment-` object type. Import these in the dashboard component.

### Step 3: Initialize client

In `DivAssessmentDashboard.jsx`, uncomment and configure the OSDK client initialization block in Section 2 (lines ~110-125). The client uses the environment variables above for auth.

### Step 4: Enable OSDK

Set `OSDK_ENABLED = true` in the component (or read from `process.env.REACT_APP_OSDK_ENABLED`).

### Step 5: Implement data transform

Write the `transformOsdkToMockShape()` function to map OSDK property names (snake_case from Foundry ontology) to the camelCase keys used in `MOCK_DATA`. This is a one-time mapping function. Once written, all UI components work unchanged because they consume the same data shape.

**Property name mapping reference:**

```
Foundry (snake_case)          →  Dashboard (camelCase)
──────────────────────────────────────────────────────
on_plan_status                →  onPlan
on_time_status                →  onTime
plan_narrative                →  planNarrative
time_narrative                →  timeNarrative
risk_text                     →  text
wff_tag                       →  wff
opportunity_text              →  text
rec_text                      →  text
criterion_text                →  criterion
is_met                        →  met
combat_power_pct              →  combatPower
status_note                   →  note
key_findings                  →  keyFindings
updated_products              →  updatedProducts
```

---

## Fonts (SIPR / Air-Gapped Networks)

The dashboard uses three Google Fonts: Rajdhani, Share Tech Mono, IBM Plex Sans. These load from the Google Fonts CDN, which is **not accessible on SIPR**.

**Two options:**

### Option A: Font Fallback Mode (easiest)
Set `FONT_FALLBACK_MODE = true` in `DivAssessmentDashboard.jsx`. The dashboard falls back to system fonts available on standard DoD workstations (Segoe UI, Consolas, Arial). Looks slightly different but fully functional.

### Option B: Self-Hosted Fonts (best visual fidelity)
1. Download font files from Google Fonts on a NIPR workstation
2. Transfer `.woff2` files to the SIPR Code Workspace via approved media
3. Place in `src/fonts/` directory
4. Add `@font-face` declarations in a CSS file or `<style>` block
5. Keep `FONT_FALLBACK_MODE = false`

```css
/* Example @font-face for self-hosted fonts */
@font-face {
  font-family: 'Rajdhani';
  src: url('./fonts/Rajdhani-Bold.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
}
@font-face {
  font-family: 'Share Tech Mono';
  src: url('./fonts/ShareTechMono-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
}
@font-face {
  font-family: 'IBM Plex Sans';
  src: url('./fonts/IBMPlexSans-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
}
```

---

## Deployment Path (NIPR → SIPR)

```
NIPR                              SIPR
─────                             ─────
1. Dev/test in local              5. Pull into Foundry Code Workspace
   or NIPR Foundry                   (or upload via approved transfer)
           │
2. Push to GitHub (NIPR)          6. npm install (from local registry
           │                         or vendored node_modules)
3. Code review / approval
           │                      7. Set FONT_FALLBACK_MODE = true
4. Transfer via approved          8. Configure .env with SIPR Foundry
   cross-domain solution             instance details
   (CD, USB, FDE bridge,
    or org-specific process)      9. Build: npm run build

                                  10. Deploy as Foundry application

                                  11. Connect to ontology via OSDK
                                      (set OSDK_ENABLED = true)

                                  12. Configure FDE to attach
                                      dashboard to ontology views
```

**Important:** If `npm install` can't reach the npm registry on SIPR, vendor your `node_modules` directory:
```bash
# On NIPR, after npm install:
tar czf node_modules.tar.gz node_modules/
# Transfer node_modules.tar.gz to SIPR alongside the codebase
# On SIPR:
tar xzf node_modules.tar.gz
```

---

## Refresh Behavior

| Mode | Behavior |
|------|----------|
| Mock Data (`OSDK_ENABLED = false`) | Static data. Refresh by reloading the page. |
| OSDK Live (`OSDK_ENABLED = true`) | Auto-refreshes every 30 seconds (configurable via `REFRESH_INTERVAL_MS`). |

When OSDK is enabled, the `useDashboardData()` hook polls the ontology at the configured interval. If a fetch fails, the dashboard keeps displaying stale data rather than going blank — this is intentional for operational continuity.

---

## AIP Logic / Agent Integration

The dashboard is designed to consume data generated by:

- **Clawswitz (Lead Agent):** Generates `div-assessment-overall-assessment` and `div-assessment-narrative` objects by reading all WfF running estimates. Write access: overall-assessment, narrative, risk, opportunity, recommendation.
- **WfF Section Agents:** Each staff section publishes `div-assessment-wff-estimate` and `div-assessment-unit-status` objects via Foundry Actions.
- **AIP Logic Functions:** Deterministic rules that auto-derive G/A/R roll-ups, assess transition criteria, and populate sync matrix entries.

The dashboard does not call AIP Logic functions directly — it reads the ontology objects that AIP Logic writes to. This decouples the display layer from the compute layer.

---

## Known Limitations (MVP)

1. **Hardcoded narrative text:** The AI narrative on Tab 2 is hardcoded in mock mode. In production, it reads from `div-assessment-narrative` objects.
2. **No Workshop plugin slots:** The opskid, EXSUM, and double-asterisk products (HPTL, COA, PIR, etc.) are not yet embedded as Workshop plugin modules. These will be added as staff sections build their own Workshop modules.
3. **No DSM visualization:** The Sync Matrix (Tab 3) is a table, not a dynamic decision support matrix graphic. DSM integration is an enhanced version feature.
4. **Static subordinate unit narratives:** The Enemy/Friendly Now/Friendly Next/So What blocks on Tab 4 use conditional logic on mock data. In production, these read from `unit_status.enemy_assessment`, `friendly_now`, `friendly_next`, `so_what` properties.
5. **No cross-WfF synthesis view:** Questions like "what enemy systems are we affecting" require reading across Intel and Fires estimates. This is a Vantage module for the enhanced version.

---

## Team

| Role | Name | Responsibility |
|------|------|---------------|
| Deputy ODT / CDO | MAJ Turnbow | Architecture, ontology design, AIP agent integration |
| Developer | 1LT Baldyga | Foundry build, AIP Logic, Workshop/FDE deployment |
| MSS Engineer | (TBD) | Code Workspace setup, OSDK config, SIPR deployment |
| ODT Chief | Gage Thackston | Requirements, stakeholder coordination |

---

## Version History

| Version | Date | Notes |
|---------|------|-------|
| 0.1.0 | Mar 2026 | MVP — mock data, 4 tabs, documented for Foundry deployment |
| 0.2.0 | (planned) | OSDK live, AIP narrative, Foundry Actions integrated |
| 0.3.0 | (planned) | Workshop plugin modules, DSM, Vantage modules |
