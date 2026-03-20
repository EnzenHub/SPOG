"use client";

import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { uploadApi } from "@/lib/api";
import { ArrowLeft, Upload, CheckCircle, XCircle, FileSpreadsheet, Info, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";

type UploadType = "mapping" | "incidents" | "alerts" | "processMetrics";

interface UploadResult {
  success: boolean;
  message: string;
  details?: Record<string, unknown>;
}

interface UploadCardConfig {
  type: UploadType;
  title: string;
  description: string;
  requiredColumns: string[];
  optionalColumns: string[];
  accentColor: string;
  accentBorder: string;
  accentGlow: string;
}

const UPLOAD_CONFIGS: UploadCardConfig[] = [
  {
    type: "mapping",
    title: "Hierarchy Mapping",
    description: "Upload the organisational hierarchy: Directorates → Departments → Business Processes → Applications.",
    requiredColumns: ["Directorate", "Department", "Application"],
    optionalColumns: ["Icon", "Contact Center", "Business Process", "Flow Order", "Configuration Item Type"],
    accentColor: "#7c3aed",
    accentBorder: "rgba(124,58,237,0.5)",
    accentGlow: "rgba(124,58,237,0.2)",
  },
  {
    type: "incidents",
    title: "Incidents",
    description: "Upload incident records. Applications must already exist from the mapping upload.",
    requiredColumns: ["Incident ID", "Application", "Priority", "Severity", "Status", "Raised Date", "Description"],
    optionalColumns: ["Support Group", "Work Log", "Awaiting User Reason", "Impacted Directorates", "Impacted Business Processes", "Resolution Time Hours"],
    accentColor: "#ef4444",
    accentBorder: "rgba(239,68,68,0.5)",
    accentGlow: "rgba(239,68,68,0.15)",
  },
  {
    type: "alerts",
    title: "Global Alerts",
    description: "Upload system-wide alerts that appear on the main dashboard regardless of directorate.",
    requiredColumns: ["Alert Number", "Severity", "Description", "Source"],
    optionalColumns: ["Status"],
    accentColor: "#f59e0b",
    accentBorder: "rgba(245,158,11,0.5)",
    accentGlow: "rgba(245,158,11,0.15)",
  },
  {
    type: "processMetrics",
    title: "Process Metrics",
    description: "Upload CSAT scores, service desk stats, monthly statistics and process owner details per business process.",
    requiredColumns: ["Business Process", "Report Month", "CSAT Score"],
    optionalColumns: ["Calls to Helpdesk", "Users Called More Than Once", "Resolved at First Call", "Passed to Level 2", "Yet to Resolve", "Authorised Users", "Users Logged In", "User Transactions", "New Connections", "Process Owner Name", "Business Owner", "Performance Improvements", "Change Requests", "Innovations", "Planned System Changes", "Avail Oct", "Avail Nov", "Avail Dec", "Avail Jan", "Avail Feb"],
    accentColor: "#22c55e",
    accentBorder: "rgba(34,197,94,0.5)",
    accentGlow: "rgba(34,197,94,0.15)",
  },
];

const UPLOAD_FN: Record<UploadType, (file: File) => Promise<unknown>> = {
  mapping: uploadApi.mapping,
  incidents: uploadApi.incidents,
  alerts: uploadApi.alerts,
  processMetrics: uploadApi.processMetrics,
};

// ── Upload Card ───────────────────────────────────────────────────────────────
function UploadCard({ config }: { config: UploadCardConfig }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [showColumns, setShowColumns] = useState(false);

  const mutation = useMutation({
    mutationFn: (file: File) => UPLOAD_FN[config.type](file),
    onSuccess: (data) => {
      const d = data as Record<string, unknown>;
      setResult({ success: true, message: (d.message as string) ?? "Upload successful", details: d });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Upload failed. Check file format and try again.";
      setResult({ success: false, message: msg });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setResult(null); mutation.mutate(file); }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-300"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        backdropFilter: "blur(24px)",
        border: `1px solid ${config.accentBorder}`,
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 30px ${config.accentGlow}, inset 0 1px 0 rgba(255,255,255,0.08)`,
      }}
    >
      {/* Top accent line */}
      <div
        className="h-0.5"
        style={{ background: `linear-gradient(90deg, transparent, ${config.accentColor}, transparent)` }}
      />

      {/* Header */}
      <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: `${config.accentGlow}`, border: `1px solid ${config.accentBorder}` }}
            >
              <FileSpreadsheet className="h-4.5 w-4.5" style={{ width: 18, height: 18, color: config.accentColor }} />
            </div>
            <h3 className="text-base font-bold text-white">{config.title}</h3>
          </div>
          <button
            onClick={() => setShowColumns((v) => !v)}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-all"
            style={{ color: "rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            title="View column requirements"
          >
            <Info className="h-3 w-3" />
            {showColumns ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>
        <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.4)" }}>{config.description}</p>
      </div>

      <div className="p-5 space-y-4">
        {/* Column info */}
        {showColumns && (
          <div
            className="rounded-xl p-4 text-xs space-y-3"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <div>
              <p className="font-semibold mb-2 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.5)" }}>
                Required Columns
              </p>
              <div className="flex flex-wrap gap-1.5">
                {config.requiredColumns.map((col) => (
                  <span
                    key={col}
                    className="px-2 py-0.5 rounded-md"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}
                  >
                    {col}
                  </span>
                ))}
              </div>
            </div>
            {config.optionalColumns.length > 0 && (
              <div>
                <p className="font-semibold mb-2 uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.5)" }}>
                  Optional Columns
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {config.optionalColumns.map((col) => (
                    <span
                      key={col}
                      className="px-2 py-0.5 rounded-md"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.5)" }}
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Upload Button */}
        <div>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileChange} />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={mutation.isPending}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-4 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: `2px dashed ${config.accentBorder}`,
              color: config.accentColor,
            }}
            onMouseEnter={(e) => {
              if (!mutation.isPending) {
                (e.currentTarget as HTMLButtonElement).style.background = `${config.accentGlow}`;
                (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 20px ${config.accentGlow}`;
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.03)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
            }}
          >
            {mutation.isPending ? (
              <>
                <div
                  className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: `${config.accentColor} transparent transparent transparent` }}
                />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Choose Excel File (.xlsx / .xls)
              </>
            )}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div
            className="flex items-start gap-3 p-4 rounded-xl text-sm"
            style={
              result.success
                ? { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80" }
                : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171" }
            }
          >
            {result.success ? (
              <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{result.message}</p>
              {result.success && result.details && (
                <div className="mt-1.5 text-xs opacity-75 space-y-0.5">
                  {Object.entries(result.details)
                    .filter(([k]) => k !== "message")
                    .map(([k, v]) => (
                      <p key={k}>
                        {k.replace(/_/g, " ")}: <strong>{String(v)}</strong>
                      </p>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function UploadPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/")}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Data Upload</h1>
          <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
            Upload Excel files to populate the SPOG dashboard
          </p>
        </div>
      </div>

      {/* Upload Order Notice */}
      <div
        className="rounded-2xl p-4 flex items-start gap-3"
        style={{
          background: "rgba(59,130,246,0.08)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(59,130,246,0.25)",
          boxShadow: "0 0 20px rgba(59,130,246,0.08)",
        }}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)" }}
        >
          <Info className="h-4 w-4" style={{ color: "#60a5fa" }} />
        </div>
        <div className="text-sm" style={{ color: "rgba(147,197,253,0.9)" }}>
          <p className="font-semibold mb-1.5" style={{ color: "#93c5fd" }}>Recommended Upload Order</p>
          <ol className="list-decimal list-inside space-y-1" style={{ color: "rgba(147,197,253,0.75)" }}>
            <li><strong className="text-blue-200">Hierarchy Mapping</strong> — creates directorates, departments, business processes, and applications</li>
            <li><strong className="text-blue-200">Incidents</strong> — links to applications created in step 1</li>
            <li><strong className="text-blue-200">Global Alerts</strong> — independent, can be uploaded any time</li>
            <li><strong className="text-blue-200">Process Metrics</strong> — links to business processes created in step 1</li>
          </ol>
        </div>
      </div>

      {/* Upload Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {UPLOAD_CONFIGS.map((config) => (
          <UploadCard key={config.type} config={config} />
        ))}
      </div>

      {/* Notes */}
      <div
        className="rounded-2xl p-5 text-sm space-y-2"
        style={{
          background: "rgba(255,255,255,0.03)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <p className="font-semibold text-white mb-3">Notes</p>
        <ul className="space-y-1.5" style={{ color: "rgba(255,255,255,0.5)" }}>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0 mt-1.5" />
            Duplicate records (same ID) are automatically skipped — safe to re-upload.
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0 mt-1.5" />
            Priority values must be:{" "}
            {["P1", "P2", "P3", "P4"].map((p) => (
              <code key={p} className="mx-0.5 px-1.5 py-0.5 rounded text-xs" style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", color: "#a78bfa" }}>{p}</code>
            ))}
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0 mt-1.5" />
            Severity values:{" "}
            {["CRITICAL", "MAJOR", "MINOR", "LOW"].map((s) => (
              <code key={s} className="mx-0.5 px-1.5 py-0.5 rounded text-xs" style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", color: "#a78bfa" }}>{s}</code>
            ))}
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0 mt-1.5" />
            After uploading incidents, the RAG engine recalculates all statuses automatically.
          </li>
        </ul>
      </div>
    </div>
  );
}
