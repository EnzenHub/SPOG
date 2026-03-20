import axios from 'axios';
import type {
  Directorate,
  Department,
  Application,
  Incident,
  Alert,
  BusinessProcess,
  OverviewMetrics,
  DirectorateMetrics,
  DashboardData,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ── Directorates ──────────────────────────────────────────────────────────────
export const directoratesApi = {
  list: async (): Promise<Directorate[]> => {
    const r = await api.get('/api/v1/directorates');
    return r.data;
  },

  get: async (id: string): Promise<Directorate & { departments: Department[] }> => {
    const r = await api.get(`/api/v1/directorates/${id}`);
    return r.data;
  },

  create: async (data: { name: string; icon?: string; contact_center?: string }) => {
    const r = await api.post('/api/v1/directorates', null, { params: data });
    return r.data;
  },

  update: async (id: string, data: { name?: string; icon?: string; contact_center?: string }) => {
    const r = await api.put(`/api/v1/directorates/${id}`, null, { params: data });
    return r.data;
  },

  delete: async (id: string) => {
    const r = await api.delete(`/api/v1/directorates/${id}`);
    return r.data;
  },
};

// ── Departments ───────────────────────────────────────────────────────────────
export const departmentsApi = {
  list: async (): Promise<Department[]> => {
    const r = await api.get('/api/v1/departments');
    return r.data;
  },

  get: async (id: string): Promise<Department & { applications: Application[] }> => {
    const r = await api.get(`/api/v1/departments/${id}`);
    return r.data;
  },
};

// ── Applications ──────────────────────────────────────────────────────────────
export const applicationsApi = {
  list: async (params?: { department_id?: string; business_process_id?: string }): Promise<Application[]> => {
    const r = await api.get('/api/v1/applications', { params });
    return r.data;
  },

  get: async (id: string): Promise<Application & { incidents: Incident[] }> => {
    const r = await api.get(`/api/v1/applications/${id}`);
    return r.data;
  },

  withRagStatus: async (): Promise<Application[]> => {
    const r = await api.get('/api/v1/applications/with-rag-status');
    return r.data;
  },
};

// ── Incidents ─────────────────────────────────────────────────────────────────
export const incidentsApi = {
  list: async (params?: {
    application_id?: string;
    priority?: string;
    status?: string;
    active_only?: boolean;
  }): Promise<Incident[]> => {
    const r = await api.get('/api/v1/incidents', { params });
    return r.data;
  },

  get: async (id: string): Promise<Incident> => {
    const r = await api.get(`/api/v1/incidents/${id}`);
    return r.data;
  },

  byDirectorate: async (directorateId: string, activeOnly = false): Promise<Incident[]> => {
    const r = await api.get(`/api/v1/incidents/by-directorate/${directorateId}`, {
      params: { active_only: activeOnly },
    });
    return r.data;
  },
};

// ── Alerts ────────────────────────────────────────────────────────────────────
export const alertsApi = {
  list: async (status?: string): Promise<Alert[]> => {
    const r = await api.get('/api/v1/alerts', { params: status ? { status } : {} });
    return r.data;
  },

  create: async (data: {
    alert_number: string;
    severity: string;
    description: string;
    source: string;
    status?: string;
  }): Promise<Alert> => {
    const r = await api.post('/api/v1/alerts', data);
    return r.data;
  },

  update: async (id: string, data: { status?: string; severity?: string; description?: string; source?: string }): Promise<Alert> => {
    const r = await api.put(`/api/v1/alerts/${id}`, data);
    return r.data;
  },

  delete: async (id: string) => {
    const r = await api.delete(`/api/v1/alerts/${id}`);
    return r.data;
  },
};

// ── Business Processes ────────────────────────────────────────────────────────
export const businessProcessesApi = {
  list: async (department_id?: string): Promise<BusinessProcess[]> => {
    const r = await api.get('/api/v1/business-processes', {
      params: department_id ? { department_id } : {},
    });
    return r.data;
  },

  get: async (id: string): Promise<BusinessProcess> => {
    const r = await api.get(`/api/v1/business-processes/${id}`);
    return r.data;
  },
};

// ── Metrics ───────────────────────────────────────────────────────────────────
export const metricsApi = {
  overview: async (): Promise<OverviewMetrics> => {
    const r = await api.get('/api/v1/metrics/overview');
    return r.data;
  },

  dashboard: async (): Promise<DashboardData> => {
    const r = await api.get('/api/v1/metrics/dashboard');
    return r.data;
  },

  directorate: async (id: string): Promise<DirectorateMetrics> => {
    const r = await api.get(`/api/v1/metrics/directorate/${id}`);
    return r.data;
  },
};

// ── Upload ────────────────────────────────────────────────────────────────────
export const uploadApi = {
  mapping: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const r = await api.post('/api/v1/upload/mapping', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return r.data;
  },

  incidents: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const r = await api.post('/api/v1/upload/incidents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return r.data;
  },

  alerts: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const r = await api.post('/api/v1/upload/alerts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return r.data;
  },

  processMetrics: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const r = await api.post('/api/v1/upload/process-metrics', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return r.data;
  },
};
