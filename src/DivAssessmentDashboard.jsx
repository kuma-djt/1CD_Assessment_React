/**
 * ============================================================================
 * DIVISION ASSESSMENT DASHBOARD
 * 1st Cavalry Division — ODT
 * Version: 0.1.0 (MVP)
 * ============================================================================
 *
 * OVERVIEW:
 *   React-based division assessment dashboard for the Chief of Staff.
 *   Displays running estimate data from Foundry ontology objects via OSDK.
 *   Four tabs: CoS Assessment, WfF Detail, Sync Matrix, Subordinate Units.
 *
 * FOUNDRY DEPLOYMENT:
 *   This file is designed for Palantir Foundry Code Workspace deployment.
 *   It uses MOCK_DATA by default for development/demo. To connect to live
 *   ontology data, replace MOCK_DATA references with OSDK hooks (see
 *   Section: OSDK INTEGRATION POINTS below).
 *
 * ONTOLOGY OBJECT TYPES (div-assessment- namespace):
 *   - div-assessment-overall-assessment  → OverallAssessment
 *   - div-assessment-risk                → Risk
 *   - div-assessment-opportunity         → Opportunity
 *   - div-assessment-recommendation      → RecommendationToP6
 *   - div-assessment-transition-criterion → PhaseTransitionCriterion
 *   - div-assessment-unit-status         → SubordinateUnitStatus
 *   - div-assessment-wff-estimate        → WfFRunningEstimate
 *   - div-assessment-sync-entry          → SyncMatrixEntry
 *   - div-assessment-narrative           → AIGeneratedNarrative
 *
 * FONTS (SIPR NOTE):
 *   Google Fonts are loaded via CDN. On air-gapped SIPR networks, you must
 *   either (a) host font files locally in the Code Workspace static assets,
 *   or (b) remove the Google Fonts <link> and fall back to system fonts.
 *   See FONT_FALLBACK_MODE constant below.
 *
 * FILE STRUCTURE:
 *   1. Configuration & Constants
 *   2. Mock Data (replace with OSDK in production)
 *   3. Shared UI Components
 *   4. Tab Components
 *   5. Main Dashboard Component (default export)
 *
 * SCHEMA REFERENCE:
 *   See div-assessment-schema-reference.docx for full ontology schemas.
 * ============================================================================
 */

import { useState } from "react";

/**
 * ============================================================================
 * SECTION 1: CONFIGURATION & CONSTANTS
 * ============================================================================
 */

/**
 * FONT_FALLBACK_MODE
 * Set to `true` on SIPR/air-gapped networks where Google Fonts CDN
 * is unreachable. Dashboard will use system fonts instead.
 * Set to `false` on NIPR or networks with CDN access.
 */
const FONT_FALLBACK_MODE = false;

/**
 * OSDK_ENABLED
 * Set to `true` once OSDK client is configured and ontology types are
 * generated. When false, dashboard uses MOCK_DATA.
 * See Section 2 for OSDK integration instructions.
 */
const OSDK_ENABLED = false;

/**
 * REFRESH_INTERVAL_MS
 * How often to re-fetch data from ontology when OSDK is enabled.
 * Default: 30000 (30 seconds). Adjust based on AIP Logic trigger
 * frequency and network performance.
 */
const REFRESH_INTERVAL_MS = 30000;

/**
 * STATUS_COLORS
 * G/A/R color scheme used throughout the dashboard for conditional
 * formatting. Each status has four color variants:
 *   bg     - card/badge background
 *   border - card/badge border
 *   text   - text color for status labels
 *   dot    - filled circle indicator color
 */
const STATUS_COLORS = {
  green: { bg: "#0a3d0a", border: "#1a8c1a", text: "#4ade80", dot: "#22c55e" },
  amber: { bg: "#3d2e0a", border: "#8c6e1a", text: "#fbbf24", dot: "#f59e0b" },
  red:   { bg: "#3d0a0a", border: "#8c1a1a", text: "#f87171", dot: "#ef4444" },
};

/**
 * WFF_LABELS
 * Human-readable labels for warfighting function enum values.
 * Keys match the wff_tag / source_wff enum in the ontology.
 */
const WFF_LABELS = {
  intel:       "Intelligence",
  fires:       "Fires",
  maneuver:    "Maneuver",
  c2:          "Command & Control",
  sustainment: "Sustainment",
  rearArea:    "Rear Area",
};

/**
 * Font family strings. When FONT_FALLBACK_MODE is true, these resolve
 * to system fonts available on standard DoD workstations.
 */
const FONTS = {
  heading:  FONT_FALLBACK_MODE ? "'Segoe UI', Arial, sans-serif" : "'Rajdhani', sans-serif",
  mono:     FONT_FALLBACK_MODE ? "'Consolas', 'Courier New', monospace" : "'Share Tech Mono', monospace",
  body:     FONT_FALLBACK_MODE ? "'Segoe UI', Arial, sans-serif" : "'IBM Plex Sans', sans-serif",
};


/**
 * ============================================================================
 * SECTION 2: DATA LAYER
 * ============================================================================
 *
 * OSDK INTEGRATION:
 * This file uses MOCK_DATA for rendering. When deploying to Foundry with
 * live ontology data via OSDK, see README.md "OSDK Integration" section
 * for full setup instructions including:
 *   - OSDK client initialization
 *   - Ontology type generation
 *   - fetchDashboardData() query patterns
 *   - useDashboardData() React hook
 *   - Property name mapping (snake_case ontology to camelCase dashboard)
 *
 * To migrate: replace `const d = MOCK_DATA` in the main component with
 * a useEffect hook that queries the ontology via OSDK client. All UI
 * components consume the same data shape regardless of source.
 */

/**
 * MOCK_DATA
 * Notional scenario data for development and demo. Matches the ontology
 * schema shapes defined in div-assessment-schema-reference.docx.
 *
 * Each top-level key corresponds to one or more ontology object types.
 * Comments indicate the Foundry object type that backs each section.
 *
 * REPLACE: When OSDK is enabled, this entire block becomes unused.
 * The useDashboardData hook + transformOsdkToMockShape function
 * produce the same shape from live ontology queries.
 */
const MOCK_DATA = {
  // --- From operational context (not a single object type) ---
  phase: "Phase II - Shape",
  dtg: "100600ZMAR26",
  opord: "OPORD 25-03 IRON THUNDER",

  // --- div-assessment-overall-assessment ---
  overallStatus: {
    onPlan: "amber",    // on_plan_status enum: GREEN | AMBER | RED
    onTime: "green",    // on_time_status enum: GREEN | AMBER | RED
    planNarrative: "2BCT delayed crossing LD by +4hrs due to OPFOR indirect fires on MSR GOLD. Adjusted TF sequencing mitigates.",
    timeNarrative: "All other BCTs tracking to phase transition criteria. Anticipate on-time transition to Phase III NLT D+3 1800Z.",
  },

  // --- div-assessment-risk (array of objects) ---
  risks: [
    { id: 1, text: "CL V expenditure rate 20% above planned; critical Hellfire shortage projected D+2", severity: "red", wff: "Sustainment" },
    { id: 2, text: "2BCT combat power degraded to 78% — 3x M1A2 NMC awaiting parts (CL IX)", severity: "amber", wff: "Maneuver" },
    { id: 3, text: "OPFOR UAS ISR penetrating SHORAD coverage gap in EA WOLF", severity: "red", wff: "Fires" },
  ],

  // --- div-assessment-opportunity (array of objects) ---
  opportunities: [
    { id: 1, text: "Enemy 2nd echelon uncommitted; window to shape with deep fires before D+2 1200Z", wff: "Fires" },
    { id: 2, text: "SIGINT indicates enemy C2 node relocation — targetable with ATACMS if approved NLT 0900Z", wff: "Intel" },
    { id: 3, text: "3BCT reserve uncommitted — option to exploit penetration in EA TIGER", wff: "Maneuver" },
  ],

  // --- div-assessment-recommendation (array of objects) ---
  recommendations: [
    { id: 1, text: "Request CL V emergency resupply priority to 1BCT for Hellfire/Spike systems", priority: "immediate" },
    { id: 2, text: "Approve ATACMS strike on identified enemy C2 node VIC grid NK 1234 5678", priority: "immediate" },
    { id: 3, text: "Reposition SHORAD plt to close coverage gap EA WOLF NLT 1200Z", priority: "urgent" },
  ],

  // --- div-assessment-transition-criterion (array of objects) ---
  transitionCriteria: [
    { criterion: "Enemy 1st echelon fixed in EA", met: true },
    { criterion: "2BCT crosses PL BLUE", met: false },
    { criterion: "FSCL adjusted forward to PL RED", met: true },
    { criterion: "CL V resupply complete to 85%", met: false },
    { criterion: "3BCT reserve postured VIC OBJ HAWK", met: true },
  ],

  // --- div-assessment-wff-estimate (one per WfF) ---
  // Note: MVP uses base WfFRunningEstimate schema. WfF-specific
  // extensions (IntelEstimate, FiresEstimate, etc.) are enhanced version.
  wffAssessments: {
    intel: {
      status: "amber",
      headline: "Enemy 1st echelon conducting delay; 2nd echelon posture unclear",
      keyFindings: [
        "OPFOR MRB conducting retrograde along AXIS IRON — 2x BTG identified",
        "Collection gap: No ISR coverage on OBJ RAVEN since D+1 0300Z",
        "Weather: 60% cloud cover degrading FMV through D+2",
      ],
      updatedProducts: ["PIR 2 (answered)", "ECOA 3 (updated)", "Collection Plan v4"],
    },
    fires: {
      status: "amber",
      headline: "HPTL engagement tracking; ADA gap in EA WOLF needs immediate action",
      keyFindings: [
        "HPT 3/7 engaged — 2x enemy arty btry destroyed, 1x C2 node degraded",
        "ADA: SHORAD coverage gap allowing enemy UAS penetration in EA WOLF",
        "CAS sorties: 4/6 allocated expended; requesting additional allocation",
      ],
      updatedProducts: ["HPTL v3", "PPL (updated)", "PoF shift recommendation"],
    },
    maneuver: {
      status: "amber",
      headline: "1BCT on plan; 2BCT delayed +4hrs; 3BCT reserve postured",
      keyFindings: [
        "1BCT: Attacking through EA TIGER, on plan/on time",
        "2BCT: Delayed at LD due to indirect fire; combat power at 78%",
        "ATK AVN: 2x AH-64 sections available; recommend commit to 2BCT support",
        "Future ops: WGX for Phase III transition planned D+2 2000Z",
      ],
      updatedProducts: ["COA update", "SoM v3", "DSM v2", "Task Org change (pending)"],
    },
    c2: {
      status: "green",
      headline: "All CPs operational; PACE primary/alternate functional",
      keyFindings: [
        "TAC CP displaced to planned position; comms established",
        "PACE: Primary (MSE) and Alternate (SATCOM) functional",
        "Anticipate degraded comms during 2BCT river crossing",
      ],
      updatedProducts: [],
    },
    sustainment: {
      status: "red",
      headline: "CL V critical shortfall; CL IX backlog impacting 2BCT readiness",
      keyFindings: [
        "CL V: Hellfire/Spike stocks at 40% — emergency resupply requested",
        "CL III: Adequate through D+3 at current consumption rate",
        "CL IX: 3x M1A2 parts on order; ETA D+2 — impacts 2BCT combat power",
        "Medical: 2x FST positioned correctly; no reposition needed",
      ],
      updatedProducts: [],
    },
    rearArea: {
      status: "green",
      headline: "Rear area secure; MFB-DS conducting route clearance on MSR GOLD",
      keyFindings: [
        "MFB-DS: Route clearance ops on MSR GOLD; 1x IED found/cleared",
        "Threat: Low — no indicators of enemy SOF in rear area",
        "Key assets protected: DIVARTY, DFSB, DMAIN",
      ],
      updatedProducts: [],
    },
  },

  // --- div-assessment-unit-status (one per subordinate unit) ---
  subordinateUnits: [
    { unit: "1BCT", onPlan: "green", onTime: "green", combatPower: 92, note: "Attacking in EA TIGER" },
    { unit: "2BCT", onPlan: "amber", onTime: "red", combatPower: 78, note: "Delayed +4hrs at LD" },
    { unit: "3BCT", onPlan: "green", onTime: "green", combatPower: 95, note: "Reserve — postured at OBJ HAWK" },
    { unit: "DIVARTY", onPlan: "green", onTime: "green", combatPower: 88, note: "Fires continuous" },
    { unit: "CAB", onPlan: "green", onTime: "green", combatPower: 85, note: "2x AH-64 sections available" },
    { unit: "DFSB", onPlan: "amber", onTime: "green", combatPower: 90, note: "CL V resupply critical" },
  ],

  // --- div-assessment-sync-entry (array, time-indexed) ---
  syncMatrix: [
    { time: "D+1 0600Z", intel: "Update PIR 3", fires: "CAS window opens", maneuver: "2BCT crosses LD", sustainment: "CL V push to 1BCT", c2: "TAC CP displaces" },
    { time: "D+1 1200Z", intel: "ISR shift to OBJ RAVEN", fires: "ATACMS decision point", maneuver: "1BCT reaches PL BLUE", sustainment: "MEDEVAC rotation", c2: "—" },
    { time: "D+2 0600Z", intel: "Confirm 2nd echelon posture", fires: "FSCL adjustment", maneuver: "Phase III transition decision", sustainment: "CL IX delivery (ETA)", c2: "Comms check for river crossing" },
    { time: "D+2 1800Z", intel: "—", fires: "PoF shift to 3BCT", maneuver: "Phase III execution (if conditions met)", sustainment: "CL V status check", c2: "—" },
  ],
};


/**
 * ============================================================================
 * SECTION 3: SHARED UI COMPONENTS
 * ============================================================================
 * Reusable components used across multiple tabs. These are pure
 * presentational — they accept data props and render. No data
 * fetching or business logic here.
 */

/**
 * StatusDot — Circular G/A/R indicator
 * @param {string} status - "green" | "amber" | "red"
 * @param {number} size - Diameter in pixels (default: 10)
 */
function StatusDot({ status, size = 10 }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: STATUS_COLORS[status]?.dot || "#666",
        boxShadow: `0 0 6px ${STATUS_COLORS[status]?.dot || "#666"}40`,
      }}
    />
  );
}

/**
 * StatusBadge — Labeled G/A/R badge with dot + text
 * Used in header bar (Plan: ON/OFF, Time: ON/OFF) and unit cards.
 * @param {string} status - "green" | "amber" | "red"
 * @param {string} label - Display text (e.g., "Plan: ON")
 */
function StatusBadge({ status, label }) {
  const c = STATUS_COLORS[status];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 14px",
        borderRadius: 4,
        backgroundColor: c.bg,
        border: `1px solid ${c.border}`,
        fontFamily: FONTS.mono,
        fontSize: 13,
        color: c.text,
        fontWeight: 600,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
      }}
    >
      <StatusDot status={status} />
      {label}
    </div>
  );
}

/**
 * SectionHeader — Panel/card header with optional subtitle
 * Consistent styling across all dashboard modules.
 * @param {string} title - Section title (uppercase, tracked)
 * @param {string} subtitle - Optional context (e.g., phase name)
 */
function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          fontFamily: FONTS.heading,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "#94a3b8",
          borderBottom: "1px solid #1e293b",
          paddingBottom: 6,
        }}
      >
        {title}
        {subtitle && (
          <span style={{ fontWeight: 400, color: "#64748b", marginLeft: 8, fontSize: 11, letterSpacing: "0.05em" }}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * WfFCard — Warfighting function summary card
 * Displays on Tab 2 (WfF Detail). Shows status, headline, top 2
 * key findings, and product version tags.
 *
 * OSDK NOTE: In production, each card maps to one div-assessment-wff-estimate
 * object. The updatedProducts array maps to the updated_products StringSet.
 *
 * @param {string} name - Display name (e.g., "Intelligence")
 * @param {object} data - { status, headline, keyFindings[], updatedProducts[] }
 */
function WfFCard({ name, data }) {
  const c = STATUS_COLORS[data.status];
  return (
    <div
      style={{
        backgroundColor: "#0f172a",
        border: `1px solid ${c.border}40`,
        borderLeft: `3px solid ${c.dot}`,
        borderRadius: 4,
        padding: "10px 12px",
        marginBottom: 8,
      }}
    >
      {/* WfF name + status dot */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <StatusDot status={data.status} size={8} />
        <span
          style={{
            fontFamily: FONTS.heading,
            fontSize: 13,
            fontWeight: 700,
            color: "#e2e8f0",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {name}
        </span>
      </div>

      {/* Headline — maps to wff_estimate.headline */}
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: 11,
          color: c.text,
          marginBottom: 6,
          lineHeight: 1.4,
        }}
      >
        {data.headline}
      </div>

      {/* Key findings — maps to wff_estimate.key_findings (top 2 shown) */}
      <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: FONTS.body, lineHeight: 1.5 }}>
        {data.keyFindings.slice(0, 2).map((f, i) => (
          <div key={i} style={{ marginBottom: 2 }}>
            <span style={{ color: "#475569", marginRight: 4 }}>▸</span>
            {f}
          </div>
        ))}
        {data.keyFindings.length > 2 && (
          <div style={{ color: "#475569", fontStyle: "italic" }}>+{data.keyFindings.length - 2} more</div>
        )}
      </div>

      {/* Updated products — maps to wff_estimate.updated_products */}
      {data.updatedProducts.length > 0 && (
        <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
          {data.updatedProducts.map((p, i) => (
            <span
              key={i}
              style={{
                fontSize: 9,
                padding: "2px 6px",
                borderRadius: 3,
                backgroundColor: "#1e293b",
                color: "#64748b",
                fontFamily: FONTS.mono,
                border: "1px solid #334155",
              }}
            >
              {p}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}


/**
 * ============================================================================
 * SECTION 4: TAB COMPONENTS
 * ============================================================================
 * Each tab is a self-contained component receiving the full data object.
 * This makes it easy to test tabs in isolation and to replace data
 * sources without touching rendering logic.
 */

/**
 * TabOverview — "CoS Assessment" (Tab 1)
 * The money page. Answers: On plan? On time? Why? Risks? Opps? Recs to P6?
 *
 * Layout (3-column grid):
 *   Top row:    Overall Assessment | Phase Transition Criteria | WfF Status
 *   Middle row: Risks              | Opportunities             | Recommendations
 *   Bottom row: Subordinate Unit Status (6-column strip)
 *
 * @param {object} d - Full dashboard data object (MOCK_DATA shape)
 */
function TabOverview({ d }) {
  return (
    <div>
      {/* ── TOP ROW ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>

        {/* OVERALL ASSESSMENT — div-assessment-overall-assessment */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="Overall Assessment" />
          {/* On Plan indicator + narrative */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <StatusDot status={d.overallStatus.onPlan} size={12} />
              <span style={{ fontFamily: FONTS.heading, fontSize: 14, fontWeight: 700, color: STATUS_COLORS[d.overallStatus.onPlan].text }}>
                {d.overallStatus.onPlan === "green" ? "ON PLAN" : "OFF PLAN"}
              </span>
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5, fontFamily: FONTS.body }}>
              {d.overallStatus.planNarrative}
            </div>
          </div>
          {/* On Time indicator + narrative */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <StatusDot status={d.overallStatus.onTime} size={12} />
              <span style={{ fontFamily: FONTS.heading, fontSize: 14, fontWeight: 700, color: STATUS_COLORS[d.overallStatus.onTime].text }}>
                {d.overallStatus.onTime === "green" ? "ON TIME" : "OFF TIME"}
              </span>
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5, fontFamily: FONTS.body }}>
              {d.overallStatus.timeNarrative}
            </div>
          </div>
        </div>

        {/* PHASE TRANSITION CRITERIA — div-assessment-transition-criterion */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="Phase Transition Criteria" subtitle={d.phase} />
          {d.transitionCriteria.map((tc, i) => (
            <div
              key={i}
              style={{
                display: "flex", alignItems: "flex-start", gap: 8, padding: "6px 0",
                borderBottom: i < d.transitionCriteria.length - 1 ? "1px solid #1e293b" : "none",
              }}
            >
              <span style={{ fontSize: 14, color: tc.met ? "#22c55e" : "#ef4444", flexShrink: 0, marginTop: 1 }}>
                {tc.met ? "■" : "□"}
              </span>
              <span style={{ fontSize: 11, color: tc.met ? "#94a3b8" : "#e2e8f0", fontFamily: FONTS.body, lineHeight: 1.4 }}>
                {tc.criterion}
              </span>
            </div>
          ))}
          {/* Progress bar */}
          <div style={{ marginTop: 10, fontFamily: FONTS.mono, fontSize: 11, color: "#64748b" }}>
            {d.transitionCriteria.filter((t) => t.met).length}/{d.transitionCriteria.length} MET
            <div style={{ marginTop: 4, height: 4, backgroundColor: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
              <div
                style={{
                  width: `${(d.transitionCriteria.filter((t) => t.met).length / d.transitionCriteria.length) * 100}%`,
                  height: "100%",
                  backgroundColor: d.transitionCriteria.filter((t) => t.met).length === d.transitionCriteria.length ? "#22c55e" : "#f59e0b",
                  borderRadius: 2,
                  transition: "width 0.5s",
                }}
              />
            </div>
          </div>
        </div>

        {/* WfF STATUS ROLL-UP — derived from div-assessment-wff-estimate objects */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="WfF Status" />
          {Object.entries(d.wffAssessments).map(([key, val]) => (
            <div
              key={key}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "7px 0", borderBottom: "1px solid #1e293b",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <StatusDot status={val.status} size={8} />
                <span style={{ fontFamily: FONTS.heading, fontSize: 12, fontWeight: 600, color: "#e2e8f0", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {WFF_LABELS[key] || key}
                </span>
              </div>
              <span style={{ fontFamily: FONTS.mono, fontSize: 10, color: STATUS_COLORS[val.status].text }}>
                {val.status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── MIDDLE ROW: Risks / Opportunities / Recommendations ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>

        {/* RISKS — div-assessment-risk */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #3d0a0a", borderTop: "3px solid #ef4444", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="⚠ Top Risks" />
          {d.risks.map((r) => (
            <div key={r.id} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <StatusDot status={r.severity} size={8} />
              <div>
                <div style={{ fontSize: 11, color: "#e2e8f0", lineHeight: 1.4, fontFamily: FONTS.body }}>{r.text}</div>
                <div style={{ fontSize: 9, color: "#64748b", fontFamily: FONTS.mono, marginTop: 3 }}>WfF: {r.wff}</div>
              </div>
            </div>
          ))}
        </div>

        {/* OPPORTUNITIES — div-assessment-opportunity */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #0a3d0a", borderTop: "3px solid #22c55e", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="◆ Opportunities" />
          {d.opportunities.map((o) => (
            <div key={o.id} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{ color: "#22c55e", fontSize: 8, marginTop: 3, flexShrink: 0 }}>◆</span>
              <div>
                <div style={{ fontSize: 11, color: "#e2e8f0", lineHeight: 1.4, fontFamily: FONTS.body }}>{o.text}</div>
                <div style={{ fontSize: 9, color: "#64748b", fontFamily: FONTS.mono, marginTop: 3 }}>WfF: {o.wff}</div>
              </div>
            </div>
          ))}
        </div>

        {/* RECOMMENDATIONS TO P6 — div-assessment-recommendation */}
        <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e3a5f", borderTop: "3px solid #3b82f6", borderRadius: 6, padding: 14 }}>
          <SectionHeader title="★ Recommendations to P6" />
          {d.recommendations.map((r) => (
            <div key={r.id} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span
                style={{
                  fontSize: 8, padding: "2px 5px", borderRadius: 2,
                  backgroundColor: r.priority === "immediate" ? "#7f1d1d" : "#78350f",
                  color: r.priority === "immediate" ? "#fca5a5" : "#fde68a",
                  fontFamily: FONTS.mono, fontWeight: 600, flexShrink: 0, marginTop: 2, textTransform: "uppercase",
                }}
              >
                {r.priority === "immediate" ? "IMM" : "URG"}
              </span>
              <div style={{ fontSize: 11, color: "#e2e8f0", lineHeight: 1.4, fontFamily: FONTS.body }}>{r.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── BOTTOM ROW: Subordinate Unit Status Strip ── */}
      {/* div-assessment-unit-status — compact card per unit */}
      <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
        <SectionHeader title="Subordinate Unit Status" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
          {d.subordinateUnits.map((u) => (
            <div key={u.unit} style={{ backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: 4, padding: 10, textAlign: "center" }}>
              <div style={{ fontFamily: FONTS.heading, fontSize: 14, fontWeight: 700, color: "#f8fafc", letterSpacing: "0.05em", marginBottom: 8 }}>
                {u.unit}
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 8 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 8, color: "#64748b", fontFamily: FONTS.mono, marginBottom: 3 }}>PLAN</div>
                  <StatusDot status={u.onPlan} size={10} />
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 8, color: "#64748b", fontFamily: FONTS.mono, marginBottom: 3 }}>TIME</div>
                  <StatusDot status={u.onTime} size={10} />
                </div>
              </div>
              <div style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 9, color: "#64748b", fontFamily: FONTS.mono, marginBottom: 2 }}>CP: {u.combatPower}%</div>
                <div style={{ height: 3, backgroundColor: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{
                    width: `${u.combatPower}%`, height: "100%", borderRadius: 2,
                    backgroundColor: u.combatPower >= 90 ? "#22c55e" : u.combatPower >= 80 ? "#f59e0b" : "#ef4444",
                  }} />
                </div>
              </div>
              <div style={{ fontSize: 9, color: "#94a3b8", fontFamily: FONTS.body, lineHeight: 1.3 }}>{u.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


/**
 * TabWfFDetail — "WfF Detail" (Tab 2)
 * Per-WfF cards + AI-generated narrative block at the bottom.
 *
 * OSDK NOTE: The narrative block at the bottom reads from
 * div-assessment-narrative. If OSDK is connected and the Clawswitz
 * agent is generating narratives, this updates automatically.
 * If using manual fallback, the narrative is entered via Foundry Action.
 *
 * @param {object} d - Full dashboard data object
 */
function TabWfFDetail({ d }) {
  return (
    <div>
      {/* WfF Cards — one per warfighting function */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {Object.entries(d.wffAssessments).map(([key, val]) => (
          <WfFCard key={key} name={WFF_LABELS[key] || key} data={val} />
        ))}
      </div>

      {/* AI-Generated Narrative Block — div-assessment-narrative */}
      <div style={{ marginTop: 16, backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
        <SectionHeader title="AI-Generated Narrative" subtitle="Pulled from Running Estimate Ontology" />
        <div
          style={{
            fontFamily: FONTS.body, fontSize: 11, color: "#94a3b8", lineHeight: 1.7,
            backgroundColor: "#020617", padding: 12, borderRadius: 4, border: "1px solid #1e293b",
          }}
        >
          {/* Agent attribution header */}
          <span style={{ color: "#3b82f6", fontFamily: FONTS.mono, fontSize: 10 }}>
            [AGENT: Clawswitz // Source: WfF Running Estimates // Updated: {d.dtg}]
          </span>
          <br /><br />

          {/* Bottom line — maps to narrative.bottom_line */}
          <strong style={{ color: "#e2e8f0" }}>Bottom Line:</strong> Division is marginally off plan due to 2BCT's +4hr delay at LD,
          driven by OPFOR indirect fires on MSR GOLD. The delay is recoverable if 2BCT crosses NLT D+1 1000Z and CL V resupply
          fills the Hellfire/Spike shortfall before 1BCT's next engagement cycle. Sustainment is the critical vulnerability —
          CL V expenditure rate exceeds plan by 20%, and the CL IX backlog directly degrades 2BCT's combat power.
          <br /><br />

          {/* Key decision points — maps to narrative.key_decision_points */}
          <strong style={{ color: "#e2e8f0" }}>Key Decision Points:</strong> (1) ATACMS strike approval on enemy C2 node NLT 0900Z
          — intel confidence is high and the window closes as the node displaces. (2) SHORAD repositioning to close EA WOLF gap
          — enemy UAS penetration is the most immediate tactical risk. (3) Phase III transition decision at D+2 2000Z WGX —
          requires 2BCT at PL BLUE and CL V at 85%.
          <br /><br />

          {/* Source attribution */}
          <span style={{ color: "#64748b", fontStyle: "italic" }}>
            This narrative is auto-generated from ontologized running estimate objects published by each staff section.
            Last ontology sync: {d.dtg}. Next scheduled update: D+1 1200Z.
          </span>
        </div>
      </div>
    </div>
  );
}


/**
 * TabSyncMatrix — "Sync Matrix" (Tab 3)
 * Time-indexed table: rows = time buckets, columns = WfFs.
 * Shows planned actions, events, and decision points across 48hrs.
 *
 * OSDK NOTE: Each cell maps to a div-assessment-sync-entry object.
 * Query: filter by time_start within the next 48hrs, group by wff_tag,
 * sort by time_start ascending. Display highest-priority entry per cell.
 *
 * @param {object} d - Full dashboard data object
 */
function TabSyncMatrix({ d }) {
  return (
    <div style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14, overflowX: "auto" }}>
      <SectionHeader title="Sync Matrix" subtitle="Next 48 Hours" />
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: FONTS.body, fontSize: 11 }}>
        <thead>
          <tr>
            {["DTG", "Intel", "Fires", "Maneuver", "Sustainment", "C2"].map((h) => (
              <th key={h} style={{
                textAlign: "left", padding: "8px 10px", borderBottom: "2px solid #334155",
                fontFamily: FONTS.heading, fontSize: 11, fontWeight: 700, color: "#94a3b8",
                textTransform: "uppercase", letterSpacing: "0.08em",
              }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.syncMatrix.map((row, i) => (
            <tr key={i} style={{ backgroundColor: i % 2 === 0 ? "transparent" : "#0a0f1e" }}>
              <td style={{
                padding: "8px 10px", borderBottom: "1px solid #1e293b", fontFamily: FONTS.mono,
                fontSize: 10, color: "#3b82f6", fontWeight: 600, whiteSpace: "nowrap",
              }}>
                {row.time}
              </td>
              {[row.intel, row.fires, row.maneuver, row.sustainment, row.c2].map((cell, j) => (
                <td key={j} style={{
                  padding: "8px 10px", borderBottom: "1px solid #1e293b",
                  color: cell === "—" ? "#334155" : "#cbd5e1", fontSize: 11, lineHeight: 1.4,
                }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


/**
 * TabSubordinateUnits — "Subordinate Units" (Tab 4)
 * Detailed cards per unit with G/A/R, combat power, and the
 * Enemy / Friendly Now / Friendly Next / So What assessment format
 * from the CoS's BDE assessment handout (Image 3).
 *
 * OSDK NOTE: Each card maps to one div-assessment-unit-status object.
 * The 4-block narrative (enemy_assessment, friendly_now, friendly_next,
 * so_what) is either AI-generated per unit or manually entered via Action.
 *
 * @param {object} d - Full dashboard data object
 */
function TabSubordinateUnits({ d }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {d.subordinateUnits.map((u) => (
          <div key={u.unit} style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
            {/* Unit header with G/A/R badges */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontFamily: FONTS.heading, fontSize: 16, fontWeight: 700, color: "#f8fafc", letterSpacing: "0.05em" }}>
                {u.unit}
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <StatusBadge status={u.onPlan} label="Plan" />
                <StatusBadge status={u.onTime} label="Time" />
              </div>
            </div>

            {/* Combat power bar */}
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, color: "#64748b", fontFamily: FONTS.mono, marginBottom: 4 }}>COMBAT POWER</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 8, backgroundColor: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{
                      width: `${u.combatPower}%`, height: "100%", borderRadius: 4, transition: "width 0.5s",
                      backgroundColor: u.combatPower >= 90 ? "#22c55e" : u.combatPower >= 80 ? "#f59e0b" : "#ef4444",
                    }} />
                  </div>
                  <span style={{
                    fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600,
                    color: u.combatPower >= 90 ? "#4ade80" : u.combatPower >= 80 ? "#fbbf24" : "#f87171",
                  }}>
                    {u.combatPower}%
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 8, fontSize: 11, color: "#94a3b8", fontFamily: FONTS.body }}>{u.note}</div>

            {/* BDE Assessment Block — maps to unit_status.enemy_assessment,
                friendly_now, friendly_next, so_what properties */}
            <div style={{ marginTop: 10, backgroundColor: "#020617", border: "1px solid #1e293b", borderRadius: 4, padding: 10 }}>
              <div style={{ fontFamily: FONTS.mono, fontSize: 9, color: "#475569", marginBottom: 6 }}>
                BDE ASSESSMENT (AI-GENERATED FROM SUBORDINATE RUNNING ESTIMATE)
              </div>
              <div style={{ fontSize: 10, color: "#64748b", lineHeight: 1.5, fontFamily: FONTS.body }}>
                <span style={{ color: "#94a3b8" }}>Enemy:</span>{" "}
                {u.unit === "2BCT" ? "OPFOR indirect fires impacting movement along MSR GOLD. Enemy arty btry identified VIC NK 2345 6789." : "No significant enemy contact in AO."}
                <br />
                <span style={{ color: "#94a3b8" }}>Friendly (Now):</span>{" "}
                {u.note}. {u.combatPower < 85 ? "Degraded — requesting priority resupply." : "No significant shortfalls."}
                <br />
                <span style={{ color: "#94a3b8" }}>Friendly (Next):</span>{" "}
                {u.unit === "2BCT" ? "Require ATK AVN support and CL IX priority to restore combat power before PL BLUE." : "Postured for next phase."}
                <br />
                <span style={{ color: "#94a3b8" }}>So What:</span>{" "}
                {u.unit === "2BCT" ? "2BCT is the division's main effort risk — delay cascades to Phase III transition timeline." : "Tracking to plan. No P6 decisions required."}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


/**
 * ============================================================================
 * SECTION 5: MAIN DASHBOARD COMPONENT
 * ============================================================================
 * Root component. Manages tab state and renders the active tab.
 *
 * OSDK MIGRATION:
 *   When OSDK_ENABLED = true, replace `const d = MOCK_DATA;` with:
 *     const { data: d, loading, error, lastRefresh } = useDashboardData(client);
 *   Add loading/error states to the UI.
 *   Add a "Last refreshed: {lastRefresh}" indicator in the header.
 */
export default function DivAssessmentDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  /**
   * DATA SOURCE
   * -----------
   * MOCK MODE:  Uses MOCK_DATA constant above.
   * OSDK MODE:  Replace with useDashboardData() hook.
   *
   * The `d` variable is passed to all tab components. Its shape must
   * match the MOCK_DATA structure regardless of data source.
   */
  const d = MOCK_DATA;

  /**
   * TAB DEFINITIONS
   * Each tab has an id (used for state), a label (displayed in nav),
   * and maps to a tab component in the render switch below.
   */
  const TABS = [
    { id: "overview", label: "CoS Assessment" },
    { id: "wff",      label: "WfF Detail" },
    { id: "sync",     label: "Sync Matrix" },
    { id: "subs",     label: "Subordinate Units" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#020617",
        color: "#e2e8f0",
        fontFamily: FONTS.body,
        padding: 0,
      }}
    >
      {/* Google Fonts — REMOVE THIS BLOCK ON SIPR (set FONT_FALLBACK_MODE = true instead) */}
      {!FONT_FALLBACK_MODE && (
        <link
          href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&family=IBM+Plex+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      )}

      {/* ── HEADER BAR ── */}
      <div
        style={{
          backgroundColor: "#0f172a",
          borderBottom: "2px solid #1e293b",
          padding: "10px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ fontFamily: FONTS.heading, fontSize: 20, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#f8fafc" }}>
            1st Cavalry Division — Division Assessment
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#64748b", marginTop: 2 }}>
            {d.opord} &nbsp;|&nbsp; {d.phase} &nbsp;|&nbsp; DTG: {d.dtg}
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <StatusBadge status={d.overallStatus.onPlan} label={`Plan: ${d.overallStatus.onPlan === "green" ? "ON" : "OFF"}`} />
          <StatusBadge status={d.overallStatus.onTime} label={`Time: ${d.overallStatus.onTime === "green" ? "ON" : "OFF"}`} />
        </div>
      </div>

      {/* ── TAB NAVIGATION ── */}
      <div style={{ backgroundColor: "#0f172a", borderBottom: "1px solid #1e293b", padding: "0 20px", display: "flex", gap: 0 }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "10px 20px",
              fontFamily: FONTS.heading,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: activeTab === tab.id ? "#f8fafc" : "#64748b",
              backgroundColor: "transparent",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid #3b82f6" : "2px solid transparent",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── ACTIVE TAB CONTENT ── */}
      <div style={{ padding: 20 }}>
        {activeTab === "overview" && <TabOverview d={d} />}
        {activeTab === "wff" && <TabWfFDetail d={d} />}
        {activeTab === "sync" && <TabSyncMatrix d={d} />}
        {activeTab === "subs" && <TabSubordinateUnits d={d} />}
      </div>

      {/* ── FOOTER ── */}
      <div
        style={{
          backgroundColor: "#0f172a",
          borderTop: "1px solid #1e293b",
          padding: "8px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: FONTS.mono,
          fontSize: 9,
          color: "#475569",
        }}
      >
        <span>1CD ODT // DIVISION ASSESSMENT DASHBOARD // v0.1.0</span>
        <span>DATA SOURCE: RUNNING ESTIMATE ONTOLOGY VIA AIP // AGENT: CLAWSWITZ</span>
        <span>FOUNDRY / MSS COMPATIBLE</span>
      </div>
    </div>
  );
}
