import pandas as pd
from datetime import datetime, timedelta

mapping_data = {
    'Directorate': [
        'Finance', 'Finance', 'Finance', 'Finance',
        'Network Operations', 'Network Operations', 'Network Operations',
        'Customer Services', 'Customer Services',
        'Capital Programme', 'Capital Programme'
    ],
    'Department': [
        'Accounts Payable', 'Business Partnering', 'Financial Controller', 'Income Management',
        'General Enquiry', 'Smart Metering', 'Highways Ops',
        'Customer Contact Centre', 'Customer Experience',
        'Engineering', 'Capital Delivery'
    ],
    'Application': [
        'SAP ECC', 'ROCC', 'MPRS', 'LOGIS',
        'PowerBIMS', 'GeoViewer', 'SAP Mobile',
        'CRM', 'Portal',
        'CAD System', 'Project Manager'
    ],
    'Icon': [
        'wallet', 'wallet', 'wallet', 'wallet',
        'network', 'network', 'network',
        'users', 'users',
        'hammer', 'hammer'
    ],
    'Contact Center': [
        'Wilson House', 'Wilson House', 'Wilson House', 'Wilson House',
        'Field Ops', 'Field Ops', 'Field Ops',
        'Contact Center', 'Contact Center',
        'Engineering', 'Engineering'
    ]
}

df_mapping = pd.DataFrame(mapping_data)
df_mapping.to_excel('mapping.xlsx', index=False)

incidents_data = {
    'Incident ID': ['INC001681', 'INC004812', 'INC005123', 'INC005234'],
    'Application': ['MPRS', 'SAP Mobile', 'ROCC', 'PowerBIMS'],
    'Priority': ['P2', 'P2', 'P3', 'P1'],
    'Severity': ['MAJOR', 'MAJOR', 'MINOR', 'CRITICAL'],
    'Status': ['In Progress', 'In Progress', 'Open', 'In Progress'],
    'Raised Date': [
        (datetime.now() - timedelta(days=14)).strftime('%Y-%m-%d'),
        (datetime.now() - timedelta(days=8)).strftime('%Y-%m-%d'),
        (datetime.now() - timedelta(days=3)).strftime('%Y-%m-%d'),
        (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
    ],
    'Description': [
        'MPRS system slow response',
        'SAP Mobile login issues',
        'ROCC data sync delay',
        'PowerBIMS system down'
    ]
}

df_incidents = pd.DataFrame(incidents_data)
df_incidents.to_excel('incidents.xlsx', index=False)

print("Sample data files created successfully!")
print("- mapping.xlsx")
print("- incidents.xlsx")
