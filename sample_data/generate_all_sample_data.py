"""
SPOG Sample Data Generator — v2 (Realistic)
=============================================
Generates all 4 Excel upload files with realistic, business-aligned data for
Enzen Global's 7 directorates.

Design principles
-----------------
* Availability is NOT 100% everywhere — each directorate has a realistic
  health profile (some apps degraded, some critical).
* CSAT scores are weighted so the overall average lands between 95–97.
* Incidents are linked to the correct directorate / business process.
* Business process names, application names, and process owners reflect
  real-world utility / energy company operations.
* Availability trend shows a realistic 5-month curve (not flat).
* KPI status is derived from availability (≥99.5 = Above KPI, ≥98.0 = Meets KPI, else Below KPI).

Usage
-----
    python sample_data/generate_all_sample_data.py

Output files (in sample_data/):
    mapping.xlsx          — Hierarchy + per-app availability
    incidents.xlsx        — Incident records
    alerts.xlsx           — Global system alerts
    process_metrics.xlsx  — CSAT, service desk stats, monthly stats per business process
"""

import pandas as pd
import random
from datetime import datetime, timedelta
from pathlib import Path

random.seed(99)
OUTPUT_DIR = Path(__file__).parent

# ── Directorate / Department / Business Process / Application hierarchy ────────
# Each application carries a "base_avail" hint:
#   "high"   → 99.5–99.99   (Above KPI, green)
#   "medium" → 97.5–99.4    (Meets KPI, amber)
#   "low"    → 93.0–97.4    (Below KPI, red)
# A few apps per directorate are intentionally degraded so the directorate
# doesn't show 100% everywhere.

DIRECTORATES = [
    {"name": "HR, Legal & Co. Secretary",       "icon": "users",     "contact_center": "Newington House"},
    {"name": "Asset Management",                 "icon": "hammer",    "contact_center": "Fore Street"},
    {"name": "Connections & Sustainability",     "icon": "network",   "contact_center": "Newington House"},
    {"name": "Network Operations",               "icon": "cpu",       "contact_center": "Fore Street"},
    {"name": "Finance",                          "icon": "wallet",    "contact_center": "Newington House"},
    {"name": "Capital Programme & Procurement",  "icon": "briefcase", "contact_center": "Fore Street"},
    {"name": "Customer Service & Tech S&R&S",    "icon": "globe",     "contact_center": "Newington House"},
]

# fmt: off
HIERARCHY = {
    "HR, Legal & Co. Secretary": {
        "HR Operations": {
            "Talent Acquisition": [
                ("SAP SuccessFactors",   "high"),
                ("DocuSign eSignature",  "high"),
                ("LinkedIn Recruiter",   "medium"),
            ],
            "Payroll Management": [
                ("SAP HCM Payroll",      "high"),
                ("ADP Workforce Now",    "medium"),
            ],
            "Learning & Development": [
                ("Cornerstone LMS",      "high"),
                ("SAP Learning Hub",     "medium"),
            ],
        },
        "Legal & Compliance": {
            "Contract Management": [
                ("iManage Work",         "high"),
                ("DocuWare DMS",         "medium"),
            ],
            "Regulatory Reporting": [
                ("Wolters Kluwer CCH",   "medium"),
                ("SAP GRC",              "low"),      # degraded — drives incident
            ],
        },
    },

    "Asset Management": {
        "Asset Register": {
            "Asset Lifecycle Tracking": [
                ("IBM Maximo EAM",       "high"),
                ("Esri ArcGIS",          "high"),
                ("SAP Asset Module",     "medium"),
            ],
            "Maintenance Planning": [
                ("SAP PM",               "high"),
                ("Primavera P6",         "medium"),
            ],
        },
        "Fault & Emergency Services": {
            "Fault Management": [
                ("Outage Management System (OMS)", "medium"),
                ("Storm Telephony IVR",            "low"),   # degraded
            ],
            "Emergency Response": [
                ("Incident Command Platform",      "high"),
                ("Field Crew Mobile App",          "medium"),
            ],
        },
    },

    "Connections & Sustainability": {
        "Major Connections": {
            "Connections Process": [
                ("SAP CRM",              "high"),
                ("SAP ECC",              "low"),      # degraded — P1 incident
                ("CORDYS BPM",           "medium"),
                ("SAP Mobile Works",     "medium"),
            ],
        },
        "Distributed Capital Delivery": {
            "Capital Delivery": [
                ("SAP PS",               "high"),
                ("Primavera P6",         "medium"),
                ("SharePoint Online",    "high"),
            ],
        },
        "Inspection & Maintenance": {
            "Field Operations": [
                ("Mobile Workforce Mgmt","high"),
                ("SAP PM",               "medium"),
                ("Esri Field Maps",      "medium"),
            ],
        },
    },

    "Network Operations": {
        "Network Control": {
            "SCADA Operations": [
                ("SCADA / EMS Platform", "high"),
                ("OSIsoft PI Historian", "high"),
                ("Network Topology GIS", "medium"),
            ],
            "Outage Management": [
                ("OMS System",           "medium"),
                ("Storm Telephony IVR",  "low"),      # degraded
            ],
        },
        "Streetworks": {
            "Permit Management": [
                ("Confirm Streetworks",  "high"),
                ("Street Manager API",   "medium"),
            ],
            "Traffic Management": [
                ("UTMC Platform",        "high"),
                ("Works Order Portal",   "medium"),
            ],
        },
    },

    "Finance": {
        "Accounts Payable": {
            "Invoice Processing": [
                ("SAP FI / AP",          "high"),
                ("OpenText VIM",         "medium"),
                ("SAP Ariba Procurement","medium"),
            ],
        },
        "Financial Reporting": {
            "Reporting & Analytics": [
                ("SAP BW / BI",          "low"),      # degraded — batch job issue
                ("SAP BusinessObjects",  "medium"),
                ("Tableau Server",       "high"),
            ],
        },
        "Income Management": {
            "Revenue Management": [
                ("SAP SD / Billing",     "high"),
                ("CRM Billing Engine",   "medium"),
                ("SAP FSCM",             "medium"),
            ],
        },
    },

    "Capital Programme & Procurement": {
        "Procurement": {
            "Supplier Management": [
                ("SAP SRM",              "high"),
                ("SAP Ariba Sourcing",   "high"),
                ("Coupa Spend Mgmt",     "medium"),
            ],
        },
        "Project Management": {
            "Programme Delivery": [
                ("Primavera P6 Enterprise","high"),
                ("SAP PS",               "medium"),
                ("Microsoft Project Online","medium"),
            ],
            "Risk & Governance": [
                ("Riskonnect GRC",       "high"),
                ("SharePoint Online",    "medium"),
            ],
        },
    },

    "Customer Service & Tech S&R&S": {
        "Contact Centre": {
            "Customer Interactions": [
                ("Salesforce Service Cloud","high"),
                ("Avaya ACD",            "medium"),
                ("Verint Analytics",     "medium"),
            ],
        },
        "Digital Services": {
            "Online Customer Portal": [
                ("Customer Web Portal",  "low"),      # degraded — slow response
                ("MyAccount Mobile App", "medium"),
                ("API Gateway",          "high"),
            ],
            "Self-Service (ESS/MSS)": [
                ("SAP ESS",              "high"),
                ("SAP MSS",              "medium"),
                ("Employee Portal",      "medium"),
            ],
        },
    },
}
# fmt: on

# ── Enum values ───────────────────────────────────────────────────────────────

PRIORITIES  = ["P1", "P2", "P3", "P4"]
SEVERITIES  = ["CRITICAL", "MAJOR", "MINOR", "LOW"]
STATUSES    = [
    "Open", "In Progress", "Assigned", "Awaiting User Feedback",
    "Awaiting Change", "3rd Party", "Resolved", "Closed", "New",
]
ACTIVE_STATUSES = [
    "Open", "In Progress", "Assigned", "Awaiting User Feedback",
    "Awaiting Change", "3rd Party", "New",
]
AWAITING_REASONS = [
    "Screenshot required",
    "Further Information Required",
    "Resolution confirmation required",
    None, None, None,
]
SUPPORT_GROUPS = [
    "BASIS Team", "SAP Applications", "Network Infrastructure", "Service Desk",
    "Database Team", "Security Operations", "Cloud Platform", "Integration Team",
    "ERP Support", "Business Applications", "Digital Services Team",
]
ALERT_SOURCES = [
    "ServiceWatch", "Nagios", "Dynatrace", "SolarWinds", "Splunk", "Azure Monitor",
]

# ── Helpers ───────────────────────────────────────────────────────────────────

def random_date(days_back: int = 90) -> datetime:
    return datetime.now() - timedelta(
        days=random.randint(0, days_back),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59),
    )


def avail_range(tier: str) -> float:
    """Return a random availability value for the given tier."""
    if tier == "high":
        return round(random.uniform(99.50, 99.99), 2)
    elif tier == "medium":
        return round(random.uniform(97.50, 99.49), 2)
    else:  # low
        return round(random.uniform(93.00, 97.49), 2)


def kpi_status(avail: float) -> str:
    if avail >= 99.5:
        return "Above KPI"
    elif avail >= 98.0:
        return "Meets KPI"
    return "Below KPI"


# ── 1. MAPPING ────────────────────────────────────────────────────────────────

def generate_mapping() -> pd.DataFrame:
    rows = []
    for dir_info in DIRECTORATES:
        dir_name  = dir_info["name"]
        icon      = dir_info["icon"]
        contact   = dir_info["contact_center"]
        depts     = HIERARCHY.get(dir_name, {})

        for dept_name, processes in depts.items():
            for proc_name, apps in processes.items():
                for flow_idx, (app_name, tier) in enumerate(apps, start=1):
                    rows.append({
                        "Directorate":              dir_name,
                        "Department":               dept_name,
                        "Business Process":         proc_name,
                        "Application":              app_name,
                        "Flow Order":               flow_idx,
                        "Availability":             avail_range(tier),
                        "Icon":                     icon,
                        "Contact Center":           contact,
                        "Configuration Item Type":  "Applications",
                    })

    df = pd.DataFrame(rows)
    path = OUTPUT_DIR / "mapping.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] mapping.xlsx — {len(rows)} rows")
    return df


# ── 2. INCIDENTS ──────────────────────────────────────────────────────────────

# Intentionally create P1/P2 incidents for the "low" availability apps
# so the status engine will mark them CRITICAL/WARNING.
LOW_TIER_APPS = {
    "SAP GRC",
    "Storm Telephony IVR",
    "SAP ECC",
    "OMS System",          # Network Ops version
    "SAP BW / BI",
    "Customer Web Portal",
}

def generate_incidents(mapping_df: pd.DataFrame) -> pd.DataFrame:
    all_apps  = mapping_df["Application"].unique().tolist()
    all_dirs  = mapping_df["Directorate"].unique().tolist()
    all_bps   = mapping_df["Business Process"].unique().tolist()

    # Build a lookup: app_name → directorate, business_process
    app_to_dir = {}
    app_to_bp  = {}
    for _, row in mapping_df.iterrows():
        app_to_dir[row["Application"]] = row["Directorate"]
        app_to_bp[row["Application"]]  = row["Business Process"]

    rows    = []
    inc_num = 1000

    # Determine availability tier per app from mapping
    app_tier = {}
    for _, row in mapping_df.iterrows():
        avail = row.get("Availability", 100.0)
        if avail >= 99.5:
            app_tier[row["Application"]] = "high"
        elif avail >= 97.5:
            app_tier[row["Application"]] = "medium"
        else:
            app_tier[row["Application"]] = "low"

    for app in all_apps:
        tier   = app_tier.get(app, "medium")
        is_low = tier == "low"

        # Low-tier apps get more incidents, biased toward P1/P2 and active
        # High-tier apps get fewer incidents, mostly P3/P4 and resolved
        n = random.randint(3, 7) if is_low else (random.randint(2, 4) if tier == "medium" else random.randint(1, 3))

        for _ in range(n):
            inc_num += 1

            if is_low:
                # Degraded apps: mostly P1/P2
                priority = random.choices(PRIORITIES, weights=[30, 40, 20, 10])[0]
            elif tier == "medium":
                # Medium apps: mostly P3/P4, occasional P2
                priority = random.choices(PRIORITIES, weights=[2, 15, 45, 38])[0]
            else:
                # High-availability apps: almost never P1, mostly P3/P4
                priority = random.choices(PRIORITIES, weights=[1, 5, 40, 54])[0]

            severity_map = {"P1": "CRITICAL", "P2": "MAJOR", "P3": "MINOR", "P4": "LOW"}
            severity = severity_map[priority]

            # P1/P2 for low-tier apps → mostly active
            # P1/P2 for high-tier apps → mostly resolved (they were fixed quickly)
            if priority in ("P1", "P2") and is_low:
                status = random.choices(
                    ACTIVE_STATUSES + ["Resolved", "Closed"],
                    weights=[15, 20, 10, 8, 6, 6, 4, 4, 5],
                )[0]
            elif priority in ("P1", "P2") and tier == "medium":
                status = random.choices(
                    ACTIVE_STATUSES + ["Resolved", "Closed"],
                    weights=[5, 8, 6, 4, 3, 3, 10, 10, 3],
                )[0]
            elif priority in ("P1", "P2"):
                # High tier P1/P2 → mostly resolved
                status = random.choices(
                    ["Resolved", "Closed", "In Progress"],
                    weights=[50, 40, 10],
                )[0]
            else:
                status = random.choice(STATUSES)

            awaiting_reason = None
            if status == "Awaiting User Feedback":
                awaiting_reason = random.choice(AWAITING_REASONS[:3])

            # Realistic age: P1 recent (0–30 days), others up to 120 days
            max_age = 30 if priority == "P1" else 120
            raised  = random_date(max_age)

            resolved = None
            if status in ("Resolved", "Closed"):
                resolved = raised + timedelta(hours=random.randint(1, 72))

            resolution_time = None
            if resolved:
                resolution_time = round((resolved - raised).total_seconds() / 3600, 1)

            # Impacted directorate = own directorate + maybe 1 more
            own_dir = app_to_dir.get(app, all_dirs[0])
            extra   = [d for d in all_dirs if d != own_dir]
            imp_dirs = [own_dir]
            if random.random() < 0.3 and extra:
                imp_dirs.append(random.choice(extra))

            # Impacted business process = own BP + maybe 1 more
            own_bp  = app_to_bp.get(app, all_bps[0])
            extra_bp = [b for b in all_bps if b != own_bp]
            imp_bps  = [own_bp]
            if random.random() < 0.25 and extra_bp:
                imp_bps.append(random.choice(extra_bp))

            descriptions = [
                f"{app} system slow response — users reporting timeouts",
                f"{app} service unavailable — monitoring alert raised",
                f"Error processing transactions in {app}",
                f"{app} integration failure with downstream system",
                f"Performance degradation in {app} — response time >8s",
                f"Login issues reported for {app} — authentication errors",
                f"Data sync failure in {app} — records out of date",
                f"{app} batch job failed — overnight processing incomplete",
                f"Database connection pool exhausted in {app}",
                f"{app} API returning 503 errors intermittently",
            ]

            rows.append({
                "Incident ID":                f"INC{inc_num:07d}",
                "Application":                app,
                "Priority":                   priority,
                "Severity":                   severity,
                "Status":                     status,
                "Raised Date":                raised.strftime("%Y-%m-%d %H:%M:%S"),
                "Description":                random.choice(descriptions),
                "Support Group":              random.choice(SUPPORT_GROUPS),
                "Work Log":                   (
                    f"Incident raised by monitoring. Team investigating. "
                    f"Last update: {raised.strftime('%d %b %Y')}."
                ),
                "Awaiting User Reason":       awaiting_reason,
                "Impacted Directorates":      ", ".join(imp_dirs),
                "Impacted Business Processes": ", ".join(imp_bps),
                "Resolution Time Hours":      resolution_time,
            })

    df   = pd.DataFrame(rows)
    path = OUTPUT_DIR / "incidents.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] incidents.xlsx — {len(rows)} incidents across {len(all_apps)} applications")
    return df


# ── 3. ALERTS ────────────────────────────────────────────────────────────────

def generate_alerts() -> pd.DataFrame:
    # Alerts reference actual business processes from the hierarchy
    alert_templates = [
        ("Critical", "SAP ECC database tablespace 95% full — immediate action required",
         "Connections Process"),
        ("Critical", "SCADA / EMS Platform connectivity lost to substations 12, 15, 18",
         "SCADA Operations"),
        ("Critical", "SAP BW / BI batch job failure — financial reports delayed",
         "Reporting & Analytics"),
        ("Critical", "Customer Web Portal response time exceeding 15 seconds — SLA breached",
         "Online Customer Portal"),
        ("Major",    "Storm Telephony IVR failover triggered — primary node unavailable",
         "Fault Management"),
        ("Major",    "SAP GRC compliance report generation failing — regulatory deadline at risk",
         "Regulatory Reporting"),
        ("Major",    "Salesforce Service Cloud sync lag detected — 45-minute delay",
         "Customer Interactions"),
        ("Major",    "OMS System primary node degraded — failover active",
         "Outage Management"),
        ("Major",    "Primavera P6 Enterprise license server unreachable",
         "Programme Delivery"),
        ("Minor",    "SSL certificate expiring in 14 days for Customer Web Portal",
         "Online Customer Portal"),
        ("Minor",    "Backup job completed with warnings on SAP HCM Payroll",
         "Payroll Management"),
        ("Minor",    "Disk space warning on Primavera P6 server — 80% used",
         "Programme Delivery"),
        ("Minor",    "Non-critical patch available for SAP Mobile Works",
         "Connections Process"),
        ("Minor",    "API Gateway latency spike detected — 99th percentile >2s",
         "Online Customer Portal"),
    ]

    rows = []
    for i, (severity, description, bp) in enumerate(alert_templates, start=100):
        status = "Active" if i <= 109 else "Resolved"
        rows.append({
            "Alert Number": f"Alert{i:09d}",
            "Severity":     severity,
            "Description":  description,
            "Source":       random.choice(ALERT_SOURCES),
            "Business Process": bp,
            "Status":       status,
        })

    df   = pd.DataFrame(rows)
    path = OUTPUT_DIR / "alerts.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] alerts.xlsx — {len(rows)} alerts")
    return df


# ── 4. PROCESS METRICS ────────────────────────────────────────────────────────

# CSAT targets per process — ensures overall average ≥ 95
# Low-tier processes get slightly lower CSAT (still realistic)
CSAT_PROFILE = {
    # Connections & Sustainability
    "Connections Process":      (93, 97),
    "Capital Delivery":         (96, 99),
    "Field Operations":         (94, 97),
    # HR
    "Talent Acquisition":       (96, 99),
    "Payroll Management":       (97, 99),
    "Learning & Development":   (95, 98),
    "Contract Management":      (96, 99),
    "Regulatory Reporting":     (91, 95),   # lower — SAP GRC issues
    # Asset Management
    "Asset Lifecycle Tracking": (96, 99),
    "Maintenance Planning":     (95, 98),
    "Fault Management":         (91, 95),   # lower — Storm Telephony issues
    "Emergency Response":       (96, 99),
    # Network Ops
    "SCADA Operations":         (97, 99),
    "Outage Management":        (91, 95),   # lower — OMS issues
    "Permit Management":        (96, 99),
    "Traffic Management":       (95, 98),
    # Finance
    "Invoice Processing":       (96, 99),
    "Reporting & Analytics":    (91, 95),   # lower — SAP BW issues
    "Revenue Management":       (96, 99),
    # Capital Programme
    "Supplier Management":      (96, 99),
    "Programme Delivery":       (95, 98),
    "Risk & Governance":        (96, 99),
    # Customer Service
    "Customer Interactions":    (96, 99),
    "Online Customer Portal":   (90, 94),   # lower — portal degraded
    "Self-Service (ESS/MSS)":   (95, 98),
}

PROCESS_OWNERS = {
    "Connections Process":      ("Mark Adolphus",   "Steve Wood"),
    "Capital Delivery":         ("Mark Adolphus",   "Claire Simmons"),
    "Field Operations":         ("Mark Adolphus",   "Tom Briggs"),
    "Talent Acquisition":       ("Andrew Pace",     "Sarah Mitchell"),
    "Payroll Management":       ("Andrew Pace",     "John Davies"),
    "Learning & Development":   ("Andrew Pace",     "Helen Carter"),
    "Contract Management":      ("Andrew Pace",     "Fiona Walsh"),
    "Regulatory Reporting":     ("Andrew Pace",     "James Thornton"),
    "Asset Lifecycle Tracking": ("Barry Hatton",    "Kieran Coughlan"),
    "Maintenance Planning":     ("Barry Hatton",    "Neil Foster"),
    "Fault Management":         ("Barry Hatton",    "Diane Pearce"),
    "Emergency Response":       ("Barry Hatton",    "Chris Lawson"),
    "SCADA Operations":         ("Patrick Clarke",  "David Hughes"),
    "Outage Management":        ("Patrick Clarke",  "Lisa Hartley"),
    "Permit Management":        ("Patrick Clarke",  "Gary Moss"),
    "Traffic Management":       ("Patrick Clarke",  "Anita Rao"),
    "Invoice Processing":       ("Paul Kerr",       "Linda Chen"),
    "Reporting & Analytics":    ("Paul Kerr",       "James Wilson"),
    "Revenue Management":       ("Paul Kerr",       "Emma Thompson"),
    "Supplier Management":      ("Roger Waring",    "Michael Brown"),
    "Programme Delivery":       ("Roger Waring",    "Priya Nair"),
    "Risk & Governance":        ("Roger Waring",    "Stuart Finch"),
    "Customer Interactions":    ("Suleman Alli",    "Rachel Green"),
    "Online Customer Portal":   ("Suleman Alli",    "Ben Ashworth"),
    "Self-Service (ESS/MSS)":   ("Suleman Alli",    "Yemi Okafor"),
}

MONTHS       = ["Oct", "Nov", "Dec", "Jan", "Feb"]
REPORT_MONTH = "February 2026"


def avail_trend(base: float) -> list:
    """Generate a 5-month availability trend around a base value."""
    trend = []
    val = base
    for _ in MONTHS:
        # Small random walk, clamped to [85, 100]
        delta = random.uniform(-0.4, 0.4)
        val   = round(max(85.0, min(100.0, val + delta)), 2)
        trend.append(val)
    # Ensure last value matches base (current month)
    trend[-1] = base
    return trend


def generate_process_metrics(mapping_df: pd.DataFrame) -> pd.DataFrame:
    # Build per-process average availability from mapping
    proc_avail = (
        mapping_df.groupby("Business Process")["Availability"].mean().to_dict()
    )

    all_processes = mapping_df["Business Process"].unique().tolist()
    rows = []

    for proc in all_processes:
        base_avail = round(proc_avail.get(proc, 98.0), 2)
        trend      = avail_trend(base_avail)
        csat_lo, csat_hi = CSAT_PROFILE.get(proc, (93, 97))
        csat       = round(random.uniform(csat_lo, csat_hi), 1)

        calls          = random.randint(25, 90)
        resolved_first = random.randint(int(calls * 0.65), int(calls * 0.92))
        passed_l2      = random.randint(1, max(1, calls - resolved_first))
        yet_resolve    = random.randint(0, 6)

        owner_name, owner_biz = PROCESS_OWNERS.get(proc, ("TBC", "TBC"))

        perf_opts = [
            f"Database query optimisation reduced {proc} response time by "
            f"{random.randint(8, 22)}%.\nPatch {random.randint(1,5)}.{random.randint(1,20)} "
            f"applied to core system.",
            f"Upgraded middleware layer — reduced latency by {random.randint(15, 45)}ms.",
            f"Implemented Redis caching for {proc} — reduced DB load by "
            f"{random.randint(10, 30)}%.",
            "No significant improvements this period.",
            f"Server capacity increased by {random.randint(20, 50)}% following "
            f"performance review.",
        ]
        cr_opts = [
            f"{random.randint(2,5)} new change requests raised — SWO\n"
            f"{random.randint(1,3)} change requests completed\n"
            f"{random.randint(0,2)} rejected",
            f"{random.randint(1,4)} changes approved and scheduled for Q2 2026\n"
            f"{random.randint(1,2)} under review",
            "No new change requests this period.",
        ]
        inn_opts = [
            f"Evaluate AI-based anomaly detection for {proc} performance monitoring.",
            f"Automate {proc} approval workflow using RPA to reduce manual effort.",
            f"Cloud migration assessment for {proc} to improve scalability.",
            "Investigate self-service analytics dashboard for business users.",
            "No innovations proposed this period.",
        ]
        plan_opts = [
            f"Upgrade scheduled for Q3 2026.\nVendor maintenance window: "
            f"{random.choice(['April', 'May', 'June'])} 2026.",
            "No planned changes this quarter.",
            "Migration to cloud platform planned for H2 2026.",
            f"Disaster recovery test scheduled for {random.choice(['March', 'April'])} 2026.",
        ]

        rows.append({
            "Business Process":           proc,
            "Report Month":               REPORT_MONTH,
            "CSAT Score":                 csat,
            "Calls to Helpdesk":          calls,
            "Users Called More Than Once": random.randint(1, max(1, int(calls * 0.12))),
            "Resolved at First Call":     resolved_first,
            "Passed to Level 2":          passed_l2,
            "Yet to Resolve":             yet_resolve,
            "Authorised Users":           random.randint(80, 1800),
            "Users Logged In":            random.randint(40, 900),
            "User Transactions":          random.randint(3000, 60000),
            "New Connections":            random.randint(20, 2500),
            "Process Owner Name":         owner_name,
            "Business Owner":             owner_biz,
            "Performance Improvements":   random.choice(perf_opts),
            "Change Requests":            random.choice(cr_opts),
            "Innovations":                random.choice(inn_opts),
            "Planned System Changes":     random.choice(plan_opts),
            "Avail Oct":                  trend[0],
            "Avail Nov":                  trend[1],
            "Avail Dec":                  trend[2],
            "Avail Jan":                  trend[3],
            "Avail Feb":                  trend[4],
        })

    df   = pd.DataFrame(rows)
    path = OUTPUT_DIR / "process_metrics.xlsx"
    df.to_excel(path, index=False)

    # Print CSAT summary so we can verify the overall average
    avg_csat = df["CSAT Score"].mean()
    print(f"[OK] process_metrics.xlsx — {len(rows)} business processes "
          f"(avg CSAT = {avg_csat:.1f}%)")
    return df


# ── Main ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("\nSPOG Sample Data Generator v2")
    print("=" * 55)

    mapping_df   = generate_mapping()
    incidents_df = generate_incidents(mapping_df)
    alerts_df    = generate_alerts()
    metrics_df   = generate_process_metrics(mapping_df)

    print("\n" + "=" * 55)
    print("All files generated in sample_data/")
    print("\nUpload order:")
    print("  1. mapping.xlsx")
    print("  2. incidents.xlsx")
    print("  3. alerts.xlsx")
    print("  4. process_metrics.xlsx")
    print("\nUpload via: http://localhost:3000/upload")
    print("Or via API: http://localhost:8000/docs")
