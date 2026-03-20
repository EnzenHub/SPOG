import type { Alert, Application, Directorate, HealthStatus, Incident } from "./types";

/** When all directorates share one status, preserve API order; otherwise Critical → Warning → Healthy. */
export function sortDirectoratesByHealth(directorates: Directorate[]): Directorate[] {
  if (directorates.length === 0) return [];
  const statuses = new Set(directorates.map((d) => d.status));
  if (statuses.size <= 1) return [...directorates];

  const order: Record<HealthStatus, number> = { CRITICAL: 0, WARNING: 1, HEALTHY: 2 };
  return [...directorates].sort((a, b) => {
    const cmp = order[a.status] - order[b.status];
    if (cmp !== 0) return cmp;
    return a.name.localeCompare(b.name);
  });
}

/** When all alerts share one severity, preserve order; otherwise Critical → Major → Minor. */
export function sortAlertsBySeverity(alerts: Alert[]): Alert[] {
  if (alerts.length === 0) return [];
  const sevs = new Set(alerts.map((a) => a.severity));
  if (sevs.size <= 1) return [...alerts];

  const order: Record<string, number> = { Critical: 0, Major: 1, Minor: 2 };
  return [...alerts].sort((a, b) => {
    const cmp = (order[a.severity] ?? 99) - (order[b.severity] ?? 99);
    if (cmp !== 0) return cmp;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

const RAG_ORDER: Record<string, number> = { RED: 0, AMBER: 1, GREEN: 2 };

/** When all apps share one RAG, preserve order; otherwise Red → Amber → Green, then name. */
export function sortApplicationsByRag(apps: Application[]): Application[] {
  if (apps.length === 0) return [];
  const rags = new Set(apps.map((a) => a.rag_status ?? "GREEN"));
  if (rags.size <= 1) return [...apps];

  return [...apps].sort((a, b) => {
    const ra = RAG_ORDER[a.rag_status ?? "GREEN"] ?? 2;
    const rb = RAG_ORDER[b.rag_status ?? "GREEN"] ?? 2;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });
}

const PRIORITY_ORDER: Record<string, number> = { P1: 0, P2: 1, P3: 2, P4: 3 };

/**
 * When incidents span mixed RAG, order Red → Amber → Green; within same RAG, P1 → P4.
 * When all incidents share one RAG, preserve API order.
 */
export function sortIncidentsByRagThenPriority(incidents: Incident[]): Incident[] {
  if (incidents.length === 0) return [];
  const rags = new Set(incidents.map((i) => i.rag_status ?? "GREEN"));
  if (rags.size <= 1) return [...incidents];

  return [...incidents].sort((a, b) => {
    const ra = RAG_ORDER[a.rag_status ?? "GREEN"] ?? 2;
    const rb = RAG_ORDER[b.rag_status ?? "GREEN"] ?? 2;
    if (ra !== rb) return ra - rb;
    const pa = PRIORITY_ORDER[a.priority] ?? 9;
    const pb = PRIORITY_ORDER[b.priority] ?? 9;
    if (pa !== pb) return pa - pb;
    return a.incident_id.localeCompare(b.incident_id);
  });
}
