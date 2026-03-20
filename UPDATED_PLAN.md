# SPOG — Updated Development Plan
**Last Updated:** March 2026  
**Phase 1 Status:** ✅ COMPLETE (backend models, RAG engine, data ingestion, basic UI)

---

## What Phase 1 Delivered (Already Done)

| Area | Status |
|---|---|
| FastAPI backend with all routes | ✅ Done |
| MongoDB models: Directorate, Department, Application, Incident | ✅ Done |
| Extended models: BusinessProcess, Alert, RAGRule, ProcessMetrics | ✅ Done |
| RAG engine (80 seeded rules from colour coding table) | ✅ Done |
| Status rollup (Application → Department → Directorate) | ✅ Done |
| Excel upload: mapping + incidents + alerts | ✅ Done |
| Basic frontend: directorate grid, drilldown page, incident table | ✅ Done |
| Docker Compose with persistent MongoDB volume | ✅ Done |
| PyMongo/Motor/Pydantic v2 compatibility fixes | ✅ Done |

---

## What the New Requirements Add

### 1. Main Dashboard (Screen 1) — Changes Required

**Current state:** Grid of DirectorateCards + 3 MetricsCards (uptime, incidents, CSAT)

**Required changes:**
- Replace the 3 MetricsCards section with a proper **Global Alerts Panel** at the bottom of the page (independent of any directorate — shows all active alerts across the system)
- Alerts panel columns: Number | Severity (coloured dot) | Description | Source
- The "Add Directorate" dashed card stays — it should open a modal/form to add a new directorate
- Directorate cards must use **RAG colour coding**: GREEN border/bg = HEALTHY, AMBER = WARNING, RED = CRITICAL
- The 9 valid directorates to pre-seed/display (from Directorates.png, excluding crossed-out ones):
  1. HR, Legal & Co. Secretary (Andrew Pace)
  2. Asset Management (Barry Hatton / Kieran Coughlan)
  3. Connections & Sustainability (Mark Adolphus)
  4. Network Operations (Patrick Clarke)
  5. Finance (Paul Kerr)
  6. Capital Programme & Procurement (Roger Waring)
  7. Customer Service & Tech S&R&S (Suleman Alli)
  8. Distribution System Operator (Sotiri Georgiopoulos — **EXCLUDED**, crossed out)
  9. UKPN Services (David Mitchell — **EXCLUDED**, crossed out)
  10. Sandy Janjua — **EXCLUDED** (Personal Assistant, not a directorate)
  11. Tony Cohen (HS TechTraining & Facilities — **EXCLUDED**, crossed out)

  **Valid 8 directorates:**
  - HR, Legal & Co. Secretary
  - Asset Management
  - Connections & Sustainability
  - Network Operations
  - Finance
  - Capital Programme & Procurement
  - Customer Service & Tech S&R&S

---

### 2. Directorate Drilldown (Screen 2) — Major Rework

**Current state:** Departments grid + Applications grid + IncidentTable + SeverityChart + ServiceVolumeChart

**Required new layout (based on Directorate Drill Down details.png):**

**Section A — System & Process Availability (top)**
- Title: `[Directorate Name] Process Availability — [Month]`
- Horizontal flow bar showing Business Processes in order (like: SAP CRM → SAP ECC → MSBI → CORDYS → SAP Mobile)
- Each process box shows: name + availability % below it, coloured by KPI status (GREEN=Above KPI, AMBER=Meets KPI, RED=Below KPI)
- Right side: large availability % number + sparkline trend chart (last 5 months)
- KPI legend: Above KPI (green) | Meets KPI (amber) | Below KPI (red)

**Section B — Incidents (middle)**
- Service Desk Statistics (text block): calls to helpdesk, users called more than once, resolved at first call, passed to level 2, yet to be resolved
- CSAT Score (large % number in green box)
- Monthly Statistics: Authorised Users, Users logged in, User Transactions, New connections
- Process Owner: Director name + Business owner name

**Section C — Planned System Changes (bottom)**
- Performance Improvements (text)
- New Change Requests (text)
- Innovations to Consider (text)

All of Section B and C data comes from `ProcessMetrics` model which is already in the backend.

---

### 3. Incidents Screen (Screen 3) — New Screen

**This is a new dedicated page/view** accessible from the directorate drilldown.

**Layout (based on Incident Details for the directorate.png):**

**Left Panel — Impacted Applications list**
- Lists ALL applications/systems in the organisation (not just one directorate)
- Each row is colour coded by RAG status:
  - RED = High impact
  - AMBER = Medium impact  
  - GREEN = No impact
- Clicking an application row filters the right panel
- Below the list: small bar chart showing incident count by status (In Progress, etc.)

**Right Panel — Incident Detail**
- Shows incident details when an application is selected:
  - Incident Number
  - Severity (P1/P2/P3/P4)
  - Description
  - Impacted Business Process (comma-separated list)
  - Impacted Application
  - Impacted Directorate (comma-separated list)
  - Incident Raised On (datetime)
  - Status
  - Assigned To (support group)
  - Work Log

- Top of right panel: scrollable table of incidents for the selected application with columns: Incident | Severity | Resolution Time | Description | Application

---

### 4. Data Upload Screen — New Dedicated Page

**Current state:** Upload is only available via Swagger UI at /docs

**Required:** A proper frontend upload page at `/upload` or accessible from a nav button

**Sections on this page:**
- Upload Mapping (directorates/departments/business processes/applications) — Excel template download + file upload
- Upload Incidents — Excel template download + file upload  
- Upload Alerts — Excel template download + file upload
- Upload Process Metrics — Excel template download + file upload (for CSAT, service desk stats, etc.)
- Status: show last upload timestamp + record counts

---

### 5. Colour Coding Rules (from Colour_coding_rules.png)

The RAG engine is already seeded with these rules. The frontend must display colours accordingly:

| RAG Status | Colour | Hex |
|---|---|---|
| RED | Red | `#DC2626` |
| AMBER | Amber/Orange | `#F59E0B` |
| GREEN | Green | `#16A34A` |

Applied to:
- Directorate cards (border + subtle background)
- Application rows in incident screen left panel
- Incident severity badges
- Process availability boxes in drilldown

---

## Updated Architecture — What Changes

### Backend (Minimal Changes Needed)

The backend models are already comprehensive. Small additions needed:

| Change | File | Detail |
|---|---|---|
| Add `GET /api/v1/incidents/by-directorate/{id}` | `routes/incidents.py` | Returns incidents for all apps under a directorate |
| Add `GET /api/v1/dashboard` | New route | Returns directorates + global alerts in one call |
| Add `GET /api/v1/applications/all-with-rag` | `routes/applications.py` | Returns all apps with their current RAG status for incident screen left panel |
| Upload endpoint for process metrics | `routes/upload.py` | Already has `/upload/alerts`, add `/upload/process-metrics` |

### Frontend (Major Changes)

| Screen | Change Type | Priority |
|---|---|---|
| `app/page.tsx` | Rework — add Alerts panel, fix RAG colours on cards | HIGH |
| `app/directorate/[id]/page.tsx` | Major rework — new 3-section layout | HIGH |
| `app/incidents/page.tsx` | New page — split panel incident viewer | HIGH |
| `app/upload/page.tsx` | New page — data upload management | HIGH |
| `components/AlertsPanel.tsx` | New component | HIGH |
| `components/ProcessFlowBar.tsx` | New component | HIGH |
| `components/ProcessMetricsWidgets.tsx` | New component | HIGH |
| `components/IncidentSplitView.tsx` | New component | HIGH |
| `app/layout.tsx` | Add nav links for Upload + Incidents | MEDIUM |

---

## Phase 2 — Development Plan

### Sprint 1: Main Dashboard Fixes
- [ ] Fix DirectorateCard RAG colour coding (GREEN/AMBER/RED borders)
- [ ] Replace MetricsCards section with GlobalAlertsPanel component
- [ ] Wire "Add Directorate" button to a modal form
- [ ] Pre-seed the 8 valid directorates in sample data

### Sprint 2: Directorate Drilldown Rework
- [ ] Build ProcessFlowBar component (horizontal scrollable process chain with availability %)
- [ ] Build ProcessAvailabilityChart (sparkline trend)
- [ ] Build ProcessMetricsWidgets (CSAT, Service Desk Stats, Monthly Stats, Process Owner)
- [ ] Build PlannedChangesSection (Performance, Change Requests, Innovations)
- [ ] Wire all to ProcessMetrics API

### Sprint 3: Incidents Screen
- [ ] Create `/app/incidents/page.tsx` with split-panel layout
- [ ] Left panel: all applications list with RAG colour rows + mini bar chart
- [ ] Right panel: incident detail view with all fields from schema
- [ ] Add navigation from directorate drilldown to incidents screen

### Sprint 4: Data Upload Screen
- [ ] Create `/app/upload/page.tsx`
- [ ] Upload cards for each data type with drag-and-drop
- [ ] Template download links
- [ ] Upload status/history display
- [ ] Add navigation link in header

### Sprint 5: Polish & Integration Prep
- [ ] Consistent RAG colour system across all components
- [ ] Auto-refresh (already 60s via React Query)
- [ ] Error handling and loading states
- [ ] Prepare ServiceNow integration hooks (API abstraction layer)

---

## Phase 3 — ServiceNow Integration (Future)

When ready, the data ingestion layer (`services/data_ingestion.py`) will be extended to pull from ServiceNow REST API instead of Excel. The frontend and backend APIs will not change — only the data source changes. This is why the abstraction layer matters.

```
ServiceNow REST API
        ↓
services/servicenow_connector.py  (new)
        ↓
Same MongoDB models (no change)
        ↓
Same FastAPI routes (no change)
        ↓
Same Frontend (no change)
```

---

## Data Model Summary (Current — No Changes Needed)

```
Directorate
  └── Department
        └── BusinessProcess (flow_order, availability, KPI status)
              └── Application (configuration_item_type, in_spog, rag_status)
                    └── Incident (priority, status, support_group, work_log,
                                  impacted_directorates[], impacted_business_processes[],
                                  rag_status, impact, awaiting_user_reason)

Alert (global, independent)
RAGRule (configurable lookup table — 80 rules seeded)
ProcessMetrics (per BusinessProcess — CSAT, service desk stats, monthly stats, etc.)
```

---

## Excel Upload Templates Required

### 1. mapping.xlsx
Columns: `Directorate | Department | Business Process | Application | Flow Order | Icon | Contact Center`

### 2. incidents.xlsx
Columns: `Incident ID | Application | Priority | Severity | Status | Raised Date | Description | Support Group | Work Log | Awaiting User Reason | Impacted Directorates | Impacted Business Processes | Resolution Time Hours`

### 3. alerts.xlsx
Columns: `Alert Number | Severity | Description | Source`

### 4. process_metrics.xlsx
Columns: `Business Process | Report Month | Availability Jan | Availability Feb | ... | CSAT Score | Calls to Helpdesk | Users Called More Than Once | Resolved at First Call | Passed to Level 2 | Yet to Resolve | Authorised Users | Users Logged In | User Transactions | New Connections | Process Owner Name | Business Owner | Performance Improvements | Change Requests | Innovations | Planned System Changes`

---

## Key Design Decisions

1. **Don't imitate the ServiceNow UI** — keep the current modern card-based design language, just add the right data and structure
2. **RAG colours are the source of truth** — every status display derives from the RAG engine, not hardcoded logic
3. **Configurable everything** — RAG rules, directorates, processes are all DB-driven, not hardcoded
4. **Upload-first for POC** — all data comes from Excel uploads; ServiceNow integration is a later phase
5. **Process Metrics are per Business Process** — not per directorate. A directorate has multiple business processes, each with their own metrics
