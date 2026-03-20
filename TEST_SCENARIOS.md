# SPOG Dashboard — Complete Test Scenarios
**Version:** 2.0 | **Date:** March 2026

---

## Pre-Test Setup

### Start the System
```bash
docker-compose up --build -d
```
Wait ~60 seconds for all containers to be healthy.

### Verify Services
| Service | URL | Expected |
|---|---|---|
| Frontend | http://localhost:3000 | Dashboard loads |
| Backend API | http://localhost:8000/docs | Swagger UI loads |
| MongoDB | localhost:27017 | Connected (via backend logs) |

### Generate & Upload Sample Data
```bash
python sample_data/generate_all_sample_data.py
```
Then upload in order via http://localhost:3000/upload

---

## MODULE 1 — Data Upload Screen (`/upload`)

### TC-U01: Navigate to Upload Page
**Steps:**
1. Open http://localhost:3000
2. Click "Upload Data" in the top navigation bar

**Expected:** Upload page loads with 4 upload cards (Hierarchy Mapping, Incidents, Global Alerts, Process Metrics)

---

### TC-U02: Upload Mapping File (Happy Path)
**Steps:**
1. Go to `/upload`
2. Click the info (ℹ) icon on "Hierarchy Mapping" card — verify required/optional columns shown
3. Click "Choose Excel File" on Hierarchy Mapping card
4. Select `sample_data/mapping.xlsx`

**Expected:**
- Upload spinner shows while processing
- Green success message: "Hierarchy imported successfully"
- Details show: `directorates_created: 7`, `departments_created: 14`, `business_processes_created: 20`

---

### TC-U03: Upload Incidents File (Happy Path)
**Steps:**
1. Upload `sample_data/incidents.xlsx` on Incidents card

**Expected:**
- Green success: "Incidents imported successfully"
- `incidents_created: ~176`, `incidents_skipped: 0`

---

### TC-U04: Upload Alerts File (Happy Path)
**Steps:**
1. Upload `sample_data/alerts.xlsx` on Global Alerts card

**Expected:**
- Green success: "Alerts imported successfully"
- `alerts_created: 12`

---

### TC-U05: Upload Process Metrics File (Happy Path)
**Steps:**
1. Upload `sample_data/process_metrics.xlsx` on Process Metrics card

**Expected:**
- Green success: "Process metrics imported successfully"
- `records_created: 20`, `records_updated: 0`

---

### TC-U06: Upload Wrong File Type (Negative)
**Steps:**
1. Create a file named `test.csv` with any content
2. Try to upload it on any card

**Expected:** Red error message: "File must be an Excel file (.xlsx or .xls)"

---

### TC-U07: Upload Incidents Before Mapping (Negative)
**Steps:**
1. On a fresh database (or use a non-existent application name in incidents)
2. Create an incidents file with `Application = "NonExistentApp"`
3. Upload it

**Expected:**
- Upload succeeds but shows `incidents_skipped: 1` (or more)
- Warning in backend logs: "Application 'NonExistentApp' not found, skipping"

---

### TC-U08: Re-upload Same File (Idempotency)
**Steps:**
1. Upload `mapping.xlsx` a second time

**Expected:**
- Success message with `directorates_created: 7` but NO duplicate records in DB
- Verify by checking dashboard still shows 7 directorates (not 14)

---

### TC-U09: Upload File with Invalid Priority Value (Negative)
**Steps:**
1. Create incidents.xlsx with Priority = "P5" (invalid)
2. Upload it

**Expected:**
- Upload completes, `incidents_skipped` count increases for invalid rows
- Valid rows still imported

---

## MODULE 2 — Main Dashboard (`/`)

### TC-D01: Dashboard Loads with Directorates
**Steps:**
1. After uploading data, navigate to http://localhost:3000

**Expected:**
- 7 directorate cards displayed in a grid
- Each card shows: name, status badge (HEALTHY/WARNING/CRITICAL), department count
- "Add Directorate" dashed card visible at end of grid

---

### TC-D02: RAG Colour Coding on Directorate Cards
**Steps:**
1. View the dashboard after uploading incidents

**Expected:**
- Cards with CRITICAL status have RED left border and faint red background
- Cards with WARNING status have AMBER left border and faint amber background
- Cards with HEALTHY status have GREEN left border and faint green background

---

### TC-D03: Global Alerts Panel
**Steps:**
1. Scroll to bottom of dashboard

**Expected:**
- "System Alerts" section visible
- Table shows: Number | Severity | Description | Source
- Severity has coloured dot (red=Critical, orange=Major, blue=Minor)
- Active alerts shown (not resolved ones)
- Alert count badge shown in panel header

---

### TC-D04: No Alerts State
**Steps:**
1. Before uploading alerts, check dashboard

**Expected:** Alerts panel shows "No active alerts" message with icon

---

### TC-D05: Metrics Summary Row
**Steps:**
1. View the 3 metric cards at top of dashboard

**Expected:**
- "Average Uptime" shows a percentage
- "Active Incidents" shows a number
- "Global CSAT" shows a percentage
- Trend text below each metric

---

### TC-D06: Add Directorate Modal (Happy Path)
**Steps:**
1. Click the "Add Directorate" dashed card
2. Modal opens
3. Enter Name: "Test Directorate"
4. Select Icon: "Building"
5. Enter Contact Centre: "Test House"
6. Click "Create Directorate"

**Expected:**
- Modal closes
- New directorate card appears in grid with HEALTHY status
- Department count shows 0

---

### TC-D07: Add Directorate — Empty Name (Negative)
**Steps:**
1. Open Add Directorate modal
2. Leave name blank
3. Click "Create Directorate"

**Expected:** Red error message: "Directorate name is required" — modal stays open

---

### TC-D08: Auto-refresh
**Steps:**
1. Open dashboard
2. Wait 60 seconds (or trigger a status change via API)

**Expected:** Dashboard data refreshes automatically without page reload

---

## MODULE 3 — Directorate Drilldown (`/directorate/[id]`)

### TC-DR01: Navigate to Directorate
**Steps:**
1. Click any directorate card on dashboard

**Expected:**
- Directorate detail page loads
- Header shows directorate name + status badge
- "View Incidents" button visible in header
- Back arrow navigates to dashboard

---

### TC-DR02: Section A — Process Flow Bar
**Steps:**
1. Navigate to "Connections & Sustainability" directorate

**Expected:**
- "System & Process Availability" section visible
- Process boxes shown in flow order with arrows between them: SAP CRM → SAP ECC → MSBI → CORDYS → SAP Mobile
- Each box shows: name, availability %, KPI status badge (colour-coded)
- KPI legend at bottom: Above KPI (green), Meets KPI (amber), Below KPI (red)

---

### TC-DR03: Expand Process for Metrics
**Steps:**
1. Click on any process row (e.g. "Connections Process")

**Expected:**
- Row expands showing:
  - Availability trend sparkline chart with KPI reference line
  - Large availability % number with KPI status badge
  - Service Desk Statistics widget
  - CSAT Score circle (green/amber/red based on score)
  - Monthly Statistics widget
  - Process Owner widget
  - Performance Improvements text
  - New Change Requests text
  - Innovations to Consider text
  - Planned System Changes (if present)

---

### TC-DR04: Section B — Departments Grid
**Steps:**
1. View "Business Areas / Departments" section

**Expected:**
- Department cards shown with RAG left border
- Each shows: name, status badge, availability %

---

### TC-DR05: Section B — Applications Grid
**Steps:**
1. View "Applications" section

**Expected:**
- Application cards with RAG left border
- Each shows: name, availability %, active incident count (if any)

---

### TC-DR06: Section C — Incident Table
**Steps:**
1. View "Incidents & Analytics" section

**Expected:**
- Table shows up to 6 active incidents for this directorate
- Columns: Incident ID (clickable), Priority badge, Application name, Status, Raised date
- RAG dot visible next to incident ID
- "VIEW ALL →" link navigates to `/incidents?directorate=[id]`

---

### TC-DR07: View Incidents Button
**Steps:**
1. Click "View Incidents" button in header

**Expected:** Navigates to `/incidents?directorate=[id]`

---

### TC-DR08: No Business Processes State
**Steps:**
1. Navigate to a freshly added directorate (no data uploaded)

**Expected:** "No business processes found. Upload mapping data to populate this section." message

---

## MODULE 4 — Incidents Screen (`/incidents`)

### TC-I01: Navigate to Incidents Page
**Steps:**
1. Click "Incidents" in top navigation

**Expected:**
- Split panel layout loads
- Left panel: "Impacted Applications" list
- Right panel: empty or shows first application's incidents

---

### TC-I02: Application List with RAG Colours
**Steps:**
1. View left panel

**Expected:**
- Applications sorted: RED first, then AMBER, then GREEN
- Each row has coloured left border and dot
- RED = "High Impact", AMBER = "Medium Impact", GREEN = "No Impact"
- Open incident count badge shown for apps with active incidents

---

### TC-I03: Select Application — View Incidents
**Steps:**
1. Click on any RED application in left panel

**Expected:**
- Right panel top table shows all incidents for that application
- Columns: Incident ID, Priority badge, Resolution Time, Description, Status
- Selected application row highlighted in left panel

---

### TC-I04: Select Incident — View Detail
**Steps:**
1. Click on any incident row in the right panel top table

**Expected:**
- Incident Detail section appears below showing:
  - Incident Number
  - Severity
  - Description
  - Impacted Business Process (if set)
  - Impacted Application
  - Impacted Directorate (if set)
  - Incident Raised On (formatted datetime)
  - Status (colour-coded)
  - Assigned To (support group)
  - Awaiting User Reason (if applicable)
  - Resolution Time
  - RAG Status with impact description
  - Work Log

---

### TC-I05: Search Applications
**Steps:**
1. Type "SAP" in the search box in left panel

**Expected:** List filters to show only applications with "SAP" in name

---

### TC-I06: Mini Bar Chart
**Steps:**
1. Select an application that has multiple incidents with different statuses

**Expected:**
- Bottom of left panel shows "Incidents by Status" bar chart
- Bars proportional to count per status

---

### TC-I07: Navigate from Directorate Drilldown
**Steps:**
1. Go to any directorate
2. Click "VIEW ALL →" in incident table

**Expected:** Navigates to `/incidents?directorate=[id]` — same incidents screen

---

### TC-I08: Deep Link to Specific Incident
**Steps:**
1. Navigate to `/incidents?incident=[some_incident_id]`

**Expected:** Page loads with that incident pre-selected in detail panel

---

### TC-I09: No Incidents for Application
**Steps:**
1. Select a GREEN application with 0 open incidents

**Expected:** Right panel shows "No incidents for this application"

---

## MODULE 5 — Status & RAG Engine

### TC-S01: RAG Status Calculation
**Steps:**
1. Upload incidents with P1 "In Progress" status for an application
2. Wait up to 60 seconds for scheduler to run (or check immediately after upload)

**Expected:**
- That application's status = CRITICAL
- Parent department status = CRITICAL (or WARNING if other apps are healthy)
- Parent directorate status = CRITICAL

---

### TC-S02: P2 Incident → WARNING
**Steps:**
1. Upload an incident with Priority=P2, Status=In Progress for an application

**Expected:**
- Application status = WARNING
- RAG status on incident = AMBER

---

### TC-S03: Resolved Incident → HEALTHY
**Steps:**
1. Upload an incident with Priority=P1, Status=Resolved

**Expected:**
- Application status remains HEALTHY (no active P1 incidents)
- RAG status on incident = GREEN

---

### TC-S04: Awaiting User Feedback — Resolution Confirmation Required → AMBER
**Steps:**
1. Upload incident: Priority=P1, Status=Awaiting User Feedback, Awaiting User Reason=Resolution confirmation required

**Expected:**
- RAG status = AMBER (not RED) — per colour coding rules table

---

## MODULE 6 — Navigation & UX

### TC-N01: Back Navigation
**Steps:**
1. Go to directorate page
2. Click back arrow

**Expected:** Returns to dashboard

---

### TC-N02: Back from Incidents (from directorate context)
**Steps:**
1. Navigate to incidents from a directorate page
2. Click back arrow

**Expected:** Returns to that directorate's page

---

### TC-N03: Back from Incidents (direct navigation)
**Steps:**
1. Navigate directly to `/incidents`
2. Click back arrow

**Expected:** Returns to dashboard

---

### TC-N04: Header Navigation Links
**Steps:**
1. Click "Dashboard" in header → should go to `/`
2. Click "Incidents" in header → should go to `/incidents`
3. Click "Upload Data" in header → should go to `/upload`

---

### TC-N05: IT OPS CENTER Logo Click
**Steps:**
1. Click the "IT OPS CENTER" logo/text in header from any page

**Expected:** Navigates to dashboard `/`

---

## MODULE 7 — API Verification (via Swagger at /docs)

### TC-API01: GET /api/v1/metrics/dashboard
**Expected response:**
```json
{
  "directorates": [...],
  "alerts": [...]
}
```

---

### TC-API02: GET /api/v1/metrics/directorate/{id}
**Expected response includes:**
```json
{
  "business_processes": [
    {
      "id": "...",
      "name": "Connections Process",
      "availability_percent": 99.2,
      "kpi_status": "Above KPI",
      "metrics": { "csat_score": 95.0, ... }
    }
  ]
}
```

---

### TC-API03: GET /api/v1/incidents/by-directorate/{id}
**Expected:** List of incidents for all applications under that directorate

---

### TC-API04: GET /api/v1/applications/with-rag-status
**Expected:** All applications with `rag_status` field (RED/AMBER/GREEN) and `open_incidents` count

---

### TC-API05: GET /api/v1/rag-rules
**Expected:** 80 seeded rules returned

---

### TC-API06: Invalid ID Format (Negative)
**Steps:**
1. Call `GET /api/v1/directorates/invalid-id`

**Expected:** `400 Bad Request` with `"Invalid directorate ID"`

---

### TC-API07: Non-existent Resource (Negative)
**Steps:**
1. Call `GET /api/v1/directorates/507f1f77bcf86cd799439011` (valid format, non-existent)

**Expected:** `404 Not Found` with `"Directorate not found"`

---

## MODULE 8 — End-to-End Flow Tests

### TC-E2E01: Full Data Load and Dashboard Verification
**Steps:**
1. Start with empty database
2. Upload mapping.xlsx → verify 7 directorates appear on dashboard
3. Upload incidents.xlsx → verify active incident counts update
4. Upload alerts.xlsx → verify alerts panel shows alerts
5. Upload process_metrics.xlsx → verify drilldown shows CSAT and stats

**Expected:** All data visible across all screens

---

### TC-E2E02: Director Scenario — Finance Directorate
**Steps:**
1. Open dashboard
2. Find "Finance" directorate card — note its RAG status
3. Click Finance card
4. View departments: Accounts Payable, Financial Reporting, Income Management
5. Expand "Invoice Processing" business process
6. Note CSAT score and service desk stats
7. Click "View Incidents"
8. Select SAP FI application
9. Click on a P1 or P2 incident
10. Note: Incident Number, Description, Support Group, RAG Status

**Expected:** Complete drill-down journey works without errors

---

### TC-E2E03: Add New Directorate and Upload Data
**Steps:**
1. Click "Add Directorate" on dashboard
2. Create "Test Directorate" with icon "building"
3. Create a mapping.xlsx with "Test Directorate" as the directorate name
4. Upload it via /upload
5. Navigate to "Test Directorate" on dashboard

**Expected:** New directorate shows departments and applications from upload

---

### TC-E2E04: Container Restart Data Persistence
**Steps:**
1. Upload all sample data
2. Run: `docker-compose stop`
3. Run: `docker-compose up -d`
4. Navigate to dashboard

**Expected:** All data still present — MongoDB volume persists

---

## MODULE 9 — Negative & Edge Cases

### TC-NEG01: Empty Database State
**Steps:**
1. Start with no data uploaded
2. Navigate to dashboard

**Expected:**
- Dashboard shows empty grid with only "Add Directorate" card
- Metrics show 0 values
- Alerts panel shows "No active alerts"

---

### TC-NEG02: Navigate to Non-existent Directorate
**Steps:**
1. Navigate to `/directorate/507f1f77bcf86cd799439011`

**Expected:** Page shows loading then error state (or empty state gracefully)

---

### TC-NEG03: Upload Empty Excel File
**Steps:**
1. Create an Excel file with only headers, no data rows
2. Upload as mapping

**Expected:** Success message with `directorates_created: 0` — no crash

---

### TC-NEG04: Upload Excel with Missing Required Columns
**Steps:**
1. Create Excel with columns: "Name", "Type" (missing required columns)
2. Upload as mapping

**Expected:** Red error: "Excel must contain columns: ['Directorate', 'Department', 'Application']"

---

### TC-NEG05: Incidents Screen with No Data
**Steps:**
1. Navigate to `/incidents` with empty database

**Expected:** Left panel shows "No applications found", right panel shows instruction text

---

### TC-NEG06: Process Metrics Upload for Non-existent Business Process
**Steps:**
1. Create process_metrics.xlsx with "Business Process" = "NonExistentProcess"
2. Upload it

**Expected:** Success with `records_created: 0` — warning logged but no crash

---

## Checklist Summary

| Area | Tests | Pass |
|---|---|---|
| Upload Screen | TC-U01 to TC-U09 | ☐ |
| Dashboard | TC-D01 to TC-D08 | ☐ |
| Directorate Drilldown | TC-DR01 to TC-DR08 | ☐ |
| Incidents Screen | TC-I01 to TC-I09 | ☐ |
| Status/RAG Engine | TC-S01 to TC-S04 | ☐ |
| Navigation/UX | TC-N01 to TC-N05 | ☐ |
| API Verification | TC-API01 to TC-API07 | ☐ |
| End-to-End Flows | TC-E2E01 to TC-E2E04 | ☐ |
| Negative Cases | TC-NEG01 to TC-NEG06 | ☐ |

**Total: 56 test scenarios**
