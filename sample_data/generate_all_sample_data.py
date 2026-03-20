"""
SPOG Sample Data Generator
===========================
Generates all 4 Excel upload files with realistic data for the 8 valid directorates.

Usage:
    python sample_data/generate_all_sample_data.py

Output files (in sample_data/):
    mapping.xlsx          — Hierarchy: Directorates → Departments → Business Processes → Applications
    incidents.xlsx        — Incident records linked to applications
    alerts.xlsx           — Global system alerts
    process_metrics.xlsx  — CSAT, service desk stats, monthly stats per business process
"""

import pandas as pd
import random
from datetime import datetime, timedelta
from pathlib import Path

random.seed(42)
OUTPUT_DIR = Path(__file__).parent

# ── Configuration ─────────────────────────────────────────────────────────────

DIRECTORATES = [
    {"name": "HR, Legal & Co. Secretary",         "icon": "users",     "contact_center": "Newington House"},
    {"name": "Asset Management",                   "icon": "hammer",    "contact_center": "Fore Street"},
    {"name": "Connections & Sustainability",        "icon": "network",   "contact_center": "Newington House"},
    {"name": "Network Operations",                  "icon": "cpu",       "contact_center": "Fore Street"},
    {"name": "Finance",                             "icon": "wallet",    "contact_center": "Newington House"},
    {"name": "Capital Programme & Procurement",     "icon": "briefcase", "contact_center": "Fore Street"},
    {"name": "Customer Service & Tech S&R&S",       "icon": "globe",     "contact_center": "Newington House"},
]

# Hierarchy: Directorate → Department → [Business Processes] → [Applications]
HIERARCHY = {
    "HR, Legal & Co. Secretary": {
        "HR Operations": {
            "Talent Acquisition": ["SAP HCM", "SuccessFactors", "DocuSign"],
            "Payroll Management": ["SAP Payroll", "ADP System"],
        },
        "Legal & Compliance": {
            "Contract Management": ["iManage", "DocuWare"],
        },
    },
    "Asset Management": {
        "Asset Register": {
            "Asset Tracking": ["SAP Asset Module", "GIS Platform", "Maximo"],
            "Maintenance Planning": ["IBM Maximo", "SAP PM"],
        },
        "Fault & Emergency Services": {
            "Fault Management": ["Storm Telephony", "Outage Management System"],
        },
    },
    "Connections & Sustainability": {
        "Major Connections": {
            "Connections Process": ["SAP CRM", "SAP ECC", "MSBI", "CORDYS", "SAP Mobile"],
        },
        "Distributed Capital Delivery": {
            "Capital Delivery": ["SAP PS", "Primavera P6", "SharePoint"],
        },
        "Inspection & Maintenance": {
            "Field Operations": ["Mobile Workforce", "SAP PM", "GIS"],
        },
    },
    "Network Operations": {
        "Network Control": {
            "SCADA Operations": ["SCADA System", "EMS Platform", "OSIsoft PI"],
            "Outage Management": ["OMS System", "Storm Telephony"],
        },
        "Streetworks": {
            "Permit Management": ["Confirm System", "Street Manager API"],
        },
    },
    "Finance": {
        "Accounts Payable": {
            "Invoice Processing": ["SAP FI", "OpenText VIM", "SAP Ariba"],
        },
        "Financial Reporting": {
            "Reporting & Analytics": ["SAP BW", "SAP BO", "Tableau"],
        },
        "Income Management": {
            "Revenue Management": ["SAP SD", "CRM Billing", "SAP FSCM"],
        },
    },
    "Capital Programme & Procurement": {
        "Procurement": {
            "Supplier Management": ["SAP SRM", "SAP Ariba", "Coupa"],
        },
        "Project Management": {
            "Programme Delivery": ["Primavera P6", "SAP PS", "Microsoft Project"],
        },
    },
    "Customer Service & Tech S&R&S": {
        "Contact Centre": {
            "Customer Interactions": ["Salesforce CRM", "Avaya ACD", "Verint Analytics"],
        },
        "Digital Services": {
            "Online Portal": ["Customer Portal", "MyAccount App", "API Gateway"],
            "ESS/MSS": ["SAP ESS", "SAP MSS", "Employee Portal"],
        },
    },
}

# ── Valid enum values ─────────────────────────────────────────────────────────

PRIORITIES = ["P1", "P2", "P3", "P4"]
SEVERITIES = ["CRITICAL", "MAJOR", "MINOR", "LOW"]
STATUSES = [
    "Open", "In Progress", "Assigned", "Awaiting User Feedback",
    "Awaiting Change", "3rd Party", "Resolved", "Closed", "New",
]
ACTIVE_STATUSES = ["Open", "In Progress", "Assigned", "Awaiting User Feedback",
                   "Awaiting Change", "3rd Party", "New"]
AWAITING_REASONS = ["Screenshot required", "Further Information Required",
                    "Resolution confirmation required", None, None, None]
SUPPORT_GROUPS = [
    "BASIS Team", "SAP Applications", "Network Infrastructure", "Service Desk",
    "Database Team", "Security Operations", "Cloud Platform", "Integration Team",
    "ERP Support", "Business Applications",
]
ALERT_SOURCES = ["ServiceWatch", "Nagios", "Dynatrace", "SolarWinds", "Splunk", "Azure Monitor"]

# ── Helper functions ──────────────────────────────────────────────────────────

def random_date(days_back=90):
    return datetime.now() - timedelta(days=random.randint(0, days_back),
                                       hours=random.randint(0, 23),
                                       minutes=random.randint(0, 59))

def random_availability():
    return round(random.uniform(96.5, 99.99), 2)

def random_kpi_status(avail):
    if avail >= 99.5:
        return "Above KPI"
    elif avail >= 98.0:
        return "Meets KPI"
    else:
        return "Below KPI"


# ── 1. MAPPING ────────────────────────────────────────────────────────────────

def generate_mapping():
    rows = []
    flow_counter = {}

    for dir_info in DIRECTORATES:
        dir_name = dir_info["name"]
        icon = dir_info["icon"]
        contact = dir_info["contact_center"]
        departments = HIERARCHY.get(dir_name, {})

        for dept_name, processes in departments.items():
            for proc_name, apps in processes.items():
                for i, app_name in enumerate(apps):
                    key = f"{dir_name}|{dept_name}|{proc_name}"
                    flow_counter[key] = flow_counter.get(key, 0) + 1
                    rows.append({
                        "Directorate": dir_name,
                        "Department": dept_name,
                        "Business Process": proc_name,
                        "Application": app_name,
                        "Flow Order": i + 1,
                        "Icon": icon,
                        "Contact Center": contact,
                        "Configuration Item Type": "Applications",
                    })

    df = pd.DataFrame(rows)
    path = OUTPUT_DIR / "mapping.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] mapping.xlsx -- {len(rows)} rows")
    return df


# ── 2. INCIDENTS ──────────────────────────────────────────────────────────────

def generate_incidents(mapping_df):
    all_apps = mapping_df["Application"].unique().tolist()
    all_dirs = mapping_df["Directorate"].unique().tolist()
    all_bps = mapping_df["Business Process"].unique().tolist()

    rows = []
    inc_num = 1000

    for app in all_apps:
        # Each app gets 1-6 incidents
        n = random.randint(1, 6)
        for _ in range(n):
            inc_num += 1
            priority = random.choices(PRIORITIES, weights=[5, 20, 40, 35])[0]
            severity_map = {"P1": "CRITICAL", "P2": "MAJOR", "P3": "MINOR", "P4": "LOW"}
            severity = severity_map[priority]

            # Bias toward active statuses for P1/P2
            if priority in ("P1", "P2"):
                status = random.choices(
                    ACTIVE_STATUSES + ["Resolved", "Closed"],
                    weights=[10, 15, 10, 8, 5, 5, 5, 5, 5]
                )[0]
            else:
                status = random.choice(STATUSES)

            awaiting_reason = None
            if status == "Awaiting User Feedback":
                awaiting_reason = random.choice(AWAITING_REASONS[:3])

            raised = random_date(120)
            resolved = None
            if status in ("Resolved", "Closed"):
                resolved = raised + timedelta(hours=random.randint(1, 72))

            resolution_time = None
            if resolved:
                resolution_time = round((resolved - raised).total_seconds() / 3600, 1)

            # Impacted directorates (1-3)
            imp_dirs = random.sample(all_dirs, k=random.randint(1, min(3, len(all_dirs))))
            # Impacted business processes (1-2)
            imp_bps = random.sample(all_bps, k=random.randint(1, min(2, len(all_bps))))

            descriptions = [
                f"{app} system slow response",
                f"{app} service unavailable",
                f"Error processing transactions in {app}",
                f"{app} integration failure with downstream system",
                f"Performance degradation in {app}",
                f"Login issues reported for {app}",
                f"Data sync failure in {app}",
                f"{app} batch job failed",
            ]

            rows.append({
                "Incident ID": f"INC{inc_num:07d}",
                "Application": app,
                "Priority": priority,
                "Severity": severity,
                "Status": status,
                "Raised Date": raised.strftime("%Y-%m-%d %H:%M:%S"),
                "Description": random.choice(descriptions),
                "Support Group": random.choice(SUPPORT_GROUPS),
                "Work Log": f"Incident raised by monitoring. Team investigating. Last update: {raised.strftime('%d %b %Y')}.",
                "Awaiting User Reason": awaiting_reason,
                "Impacted Directorates": ", ".join(imp_dirs),
                "Impacted Business Processes": ", ".join(imp_bps),
                "Resolution Time Hours": resolution_time,
            })

    df = pd.DataFrame(rows)
    path = OUTPUT_DIR / "incidents.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] incidents.xlsx -- {len(rows)} incidents across {len(all_apps)} applications")
    return df


# ── 3. ALERTS ────────────────────────────────────────────────────────────────

def generate_alerts():
    alert_templates = [
        ("Critical", "SAP ECC database tablespace 95% full — immediate action required"),
        ("Critical", "SCADA System connectivity lost to substations 12, 15, 18"),
        ("Critical", "SAP BW batch job failure — financial reports delayed"),
        ("Major", "Smallworld Database 90% threshold reached"),
        ("Major", "SAP_BW processing still running — exceeding SLA"),
        ("Major", "Customer Portal response time exceeding 8 seconds"),
        ("Major", "Salesforce CRM sync lag detected — 45 minute delay"),
        ("Major", "OMS System failover triggered — primary node unavailable"),
        ("Minor", "SSL certificate expiring in 14 days for Customer Portal"),
        ("Minor", "Backup job completed with warnings on SAP HCM"),
        ("Minor", "Non-critical patch available for SAP Mobile"),
        ("Minor", "Disk space warning on Primavera P6 server — 80% used"),
    ]

    rows = []
    for i, (severity, description) in enumerate(alert_templates, start=100):
        status = "Active" if i <= 108 else "Resolved"
        rows.append({
            "Alert Number": f"Alert{i:09d}",
            "Severity": severity,
            "Description": description,
            "Source": random.choice(ALERT_SOURCES),
            "Status": status,
        })

    df = pd.DataFrame(rows)
    path = OUTPUT_DIR / "alerts.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] alerts.xlsx -- {len(rows)} alerts")
    return df


# ── 4. PROCESS METRICS ────────────────────────────────────────────────────────

def generate_process_metrics(mapping_df):
    all_processes = mapping_df["Business Process"].unique().tolist()
    months = ["Oct", "Nov", "Dec", "Jan", "Feb"]
    report_month = "February 2026"

    process_owners = {
        "Connections Process": ("Mark Adolphus", "Steve Wood"),
        "Talent Acquisition": ("Andrew Pace", "Sarah Mitchell"),
        "Payroll Management": ("Andrew Pace", "John Davies"),
        "Asset Tracking": ("Barry Hatton", "Kieran Coughlan"),
        "SCADA Operations": ("Patrick Clarke", "David Hughes"),
        "Invoice Processing": ("Paul Kerr", "Linda Chen"),
        "Reporting & Analytics": ("Paul Kerr", "James Wilson"),
        "Revenue Management": ("Paul Kerr", "Emma Thompson"),
        "Supplier Management": ("Roger Waring", "Michael Brown"),
        "Customer Interactions": ("Suleman Alli", "Rachel Green"),
    }

    rows = []
    for proc in all_processes:
        base_avail = random.uniform(97.0, 99.8)
        trend = [round(base_avail + random.uniform(-0.5, 0.5), 2) for _ in months]
        current_avail = trend[-1]
        kpi = random_kpi_status(current_avail)

        csat = round(random.uniform(82.0, 98.0), 1)
        calls = random.randint(20, 80)
        resolved_first = random.randint(int(calls * 0.6), int(calls * 0.95))
        passed_l2 = random.randint(1, max(1, calls - resolved_first))
        yet_resolve = random.randint(0, 5)

        owner_name, owner_biz = process_owners.get(proc, ("TBC", "TBC"))

        perf_improvements = random.choice([
            f"Database tuning improved {proc} performance by {random.randint(8, 20)}%\nPatch {random.randint(1, 5)}.{random.randint(1, 20)} applied to core system",
            f"Upgraded middleware layer — reduced latency by {random.randint(15, 40)}ms",
            f"Implemented caching for {proc} — reduced DB load by {random.randint(10, 30)}%",
            "No significant improvements this period",
        ])

        change_requests = random.choice([
            f"{random.randint(2, 5)} New change requests – SWO\n{random.randint(1, 3)} change requests completed\n{random.randint(0, 2)} Rejected",
            f"{random.randint(1, 4)} changes approved and scheduled for Q2\n{random.randint(1, 2)} under review",
            "No new change requests this period",
        ])

        innovations = random.choice([
            f"Analytics on {proc} data to identify optimisation opportunities",
            f"Automate {proc} approval workflow using RPA",
            f"AI-based anomaly detection for {proc} performance monitoring",
            "Evaluate cloud migration options for improved scalability",
            "No innovations proposed this period",
        ])

        rows.append({
            "Business Process": proc,
            "Report Month": report_month,
            "CSAT Score": csat,
            "Calls to Helpdesk": calls,
            "Users Called More Than Once": random.randint(1, max(1, int(calls * 0.1))),
            "Resolved at First Call": resolved_first,
            "Passed to Level 2": passed_l2,
            "Yet to Resolve": yet_resolve,
            "Authorised Users": random.randint(100, 1500),
            "Users Logged In": random.randint(50, 800),
            "User Transactions": random.randint(5000, 50000),
            "New Connections": random.randint(50, 2000),
            "Process Owner Name": owner_name,
            "Business Owner": owner_biz,
            "Performance Improvements": perf_improvements,
            "Change Requests": change_requests,
            "Innovations": innovations,
            "Planned System Changes": random.choice([
                f"Upgrade scheduled for Q3 2026\nVendor maintenance window: {random.choice(['April', 'May', 'June'])} 2026",
                "No planned changes this quarter",
                f"Migration to cloud platform planned for H2 2026",
            ]),
            "Avail Oct": trend[0],
            "Avail Nov": trend[1],
            "Avail Dec": trend[2],
            "Avail Jan": trend[3],
            "Avail Feb": trend[4],
        })

    df = pd.DataFrame(rows)
    path = OUTPUT_DIR / "process_metrics.xlsx"
    df.to_excel(path, index=False)
    print(f"[OK] process_metrics.xlsx -- {len(rows)} business processes")
    return df


# ── Main ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("\nSPOG Sample Data Generator")
    print("=" * 50)

    mapping_df = generate_mapping()
    incidents_df = generate_incidents(mapping_df)
    alerts_df = generate_alerts()
    metrics_df = generate_process_metrics(mapping_df)

    print("\n" + "=" * 50)
    print("All files generated in sample_data/")
    print("\nUpload order:")
    print("  1. mapping.xlsx")
    print("  2. incidents.xlsx")
    print("  3. alerts.xlsx")
    print("  4. process_metrics.xlsx")
    print("\nUpload via: http://localhost:3000/upload")
    print("Or via API: http://localhost:8000/docs")
