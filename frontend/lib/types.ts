export type HealthStatus = "HEALTHY" | "WARNING" | "CRITICAL";
export type RAGStatus = "RED" | "AMBER" | "GREEN";
export type Priority = "P1" | "P2" | "P3" | "P4";
export type Severity = "CRITICAL" | "MAJOR" | "MINOR" | "LOW";
export type IncidentStatus =
  | "Open"
  | "In Progress"
  | "Resolved"
  | "Closed"
  | "New"
  | "Assigned"
  | "Awaiting User Feedback"
  | "Awaiting Change"
  | "3rd Party";

export type AlertSeverity = "Critical" | "Major" | "Minor";
export type AlertStatus = "Active" | "Resolved";
export type KPIStatus = "Above KPI" | "Meets KPI" | "Below KPI";

// ── Directorate ──────────────────────────────────────────────────────────────
export interface Directorate {
  id: string;
  name: string;
  icon: string;
  status: HealthStatus;
  contact_center?: string;
  departments_count: number;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ── Department ───────────────────────────────────────────────────────────────
export interface Department {
  id: string;
  name: string;
  directorate_id: string;
  status: HealthStatus;
  availability: number;
  applications_count?: number;
  metadata?: Record<string, unknown>;
}

// ── Application ──────────────────────────────────────────────────────────────
export interface Application {
  id: string;
  name: string;
  department_id: string;
  status: HealthStatus;
  availability: number;
  open_incidents?: number;
  business_process_id?: string;
  flow_order?: number;
  configuration_item_type?: string;
  in_spog?: boolean;
  rag_status?: RAGStatus;
  metadata?: Record<string, unknown>;
}

// ── Incident ─────────────────────────────────────────────────────────────────
export interface Incident {
  id: string;
  incident_id: string;
  application_id: string;
  application_name?: string;
  priority: Priority;
  severity: Severity;
  status: IncidentStatus;
  description: string;
  raised_date: string;
  resolved_date?: string;
  support_group?: string;
  work_log?: string;
  awaiting_user_reason?: string;
  impacted_directorates?: string[];
  impacted_business_processes?: string[];
  resolution_time_hours?: number;
  rag_status?: RAGStatus;
  impact?: string;
}

// ── Alert ────────────────────────────────────────────────────────────────────
export interface Alert {
  id: string;
  alert_number: string;
  severity: AlertSeverity;
  description: string;
  source: string;
  status: AlertStatus;
  created_at: string;
  resolved_at?: string;
}

// ── Business Process ─────────────────────────────────────────────────────────
export interface BusinessProcess {
  id: string;
  name: string;
  department_id: string;
  flow_order: number;
  availability_percent: number;
  kpi_target: number;
  kpi_status: KPIStatus;
  description?: string;
  metrics?: ProcessMetricsData | null;
}

// ── Process Metrics ──────────────────────────────────────────────────────────
export interface AvailabilityDataPoint {
  month: string;
  value: number;
}

export interface ServiceDeskStats {
  calls_to_helpdesk: number;
  users_called_more_than_once: number;
  resolved_at_first_call: number;
  passed_to_level_2: number;
  yet_to_be_resolved: number;
}

export interface MonthlyStats {
  authorised_users: number;
  users_logged_in: number;
  user_transactions: number;
  new_connections: number;
}

export interface ProcessMetricsData {
  id: string;
  report_month: string;
  availability_trend: AvailabilityDataPoint[];
  csat_score: number;
  service_desk_stats: ServiceDeskStats;
  monthly_stats: MonthlyStats;
  process_owner_name: string;
  process_owner_business: string;
  performance_improvements: string;
  change_requests: string;
  innovations: string;
  planned_system_changes: string;
}

// ── Metrics ──────────────────────────────────────────────────────────────────
export interface OverallServiceDeskStats {
  calls_to_helpdesk: number;
  users_called_more_than_once: number;
  resolved_at_first_call: number;
  passed_to_level_2: number;
  yet_to_be_resolved: number;
  /** Percentage of calls resolved at first contact. */
  first_call_resolution_rate: number;
  /** Number of ProcessMetrics documents included in the aggregation. */
  process_count: number;
}

export interface OverviewMetrics {
  average_uptime: number;
  active_incidents: number;
  /** Renamed from global_csat — average CSAT across all process metrics. */
  overall_csat: number;
  /** Legacy alias kept for backwards compat. */
  global_csat: number;
  /** Month-by-month average availability across all process metrics. */
  overall_availability_trend: AvailabilityDataPoint[];
  /** Most recent report_month string from ProcessMetrics (e.g. "February 2026"). */
  report_month?: string;
  /** Aggregated service desk totals across all process metrics. */
  overall_service_desk?: OverallServiceDeskStats;
}

export interface DirectorateMetrics {
  directorate_id: string;
  directorate_name: string;
  overall_health: number;
  total_departments: number;
  total_applications: number;
  open_incidents: number;
  severity_distribution: {
    P1: number;
    P2: number;
    P3: number;
    P4: number;
  };
  service_volume: {
    incidents_closed: number;
    incidents_raised: number;
  };
  business_processes: BusinessProcess[];
  /** Applications under this directorate (from metrics; avoids a separate full list fetch). */
  applications?: Application[];
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardData {
  directorates: Directorate[];
  alerts: Alert[];
}
