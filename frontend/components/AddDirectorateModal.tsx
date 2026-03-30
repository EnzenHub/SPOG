"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { directoratesApi } from "@/lib/api";
import { X, Building2 } from "lucide-react";

interface AddDirectorateModalProps {
  open: boolean;
  onClose: () => void;
}

const ICON_OPTIONS = [
  { value: "building", label: "Building" },
  { value: "wallet", label: "Finance / Wallet" },
  { value: "network", label: "Network" },
  { value: "hammer", label: "Operations" },
  { value: "users", label: "People / HR" },
  { value: "briefcase", label: "Business" },
  { value: "globe", label: "Global" },
  { value: "shield", label: "Security" },
  { value: "cpu", label: "Technology" },
  { value: "chart", label: "Analytics" },
];

export function AddDirectorateModal({ open, onClose }: AddDirectorateModalProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("building");
  const [contactCenter, setContactCenter] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      directoratesApi.create({ name: name.trim(), icon, contact_center: contactCenter.trim() || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["directorates"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      handleClose();
    },
    onError: (err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to create directorate");
    },
  });

  const handleClose = () => { setName(""); setIcon("building"); setContactCenter(""); setError(""); onClose(); };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Directorate name is required"); return; }
    setError("");
    mutation.mutate();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0"
        style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
        onClick={handleClose}
      />

      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "var(--modal-bg)",
          backdropFilter: "blur(40px)",
          border: "1px solid rgba(124,58,237,0.3)",
          boxShadow: "var(--modal-shadow)",
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.8), transparent)" }} />

        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: "1px solid var(--border-divider)" }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.4)" }}>
              <Building2 className="h-4.5 w-4.5" style={{ width: 18, height: 18, color: "#a78bfa" }} />
            </div>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>Add Directorate</h2>
          </div>
          <button onClick={handleClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
            style={{ color: "var(--text-muted)", background: "var(--surface-1)" }}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {[
            { label: "Directorate Name", key: "name", value: name, setter: setName, placeholder: "e.g. Finance", required: true },
            { label: "Contact Centre", key: "cc", value: contactCenter, setter: setContactCenter, placeholder: "e.g. Wilson House", required: false },
          ].map(({ label, key, value: val, setter, placeholder, required }) => (
            <div key={key}>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                {label} {required && <span style={{ color: "var(--rag-red-text)" }}>*</span>}
                {!required && <span className="font-normal normal-case" style={{ color: "var(--text-faint)" }}> (optional)</span>}
              </label>
              <input
                type="text"
                value={val}
                onChange={(e) => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl px-4 py-2.5 text-sm"
                style={{
                  background: "var(--input-bg)",
                  border: "1px solid var(--input-border)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Icon</label>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full rounded-xl px-4 py-2.5 text-sm"
              style={{ background: "var(--input-bg)", border: "1px solid var(--input-border)", color: "var(--text-primary)" }}
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
              style={{ background: "var(--rag-red-bg)", border: "1px solid var(--rag-red-border)", color: "var(--rag-red-text)" }}>
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: "var(--surface-1)", border: "1px solid var(--border-medium)", color: "var(--text-secondary)" }}>
              Cancel
            </button>
            <button type="submit" disabled={mutation.isPending}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.9) 0%, rgba(109,40,217,1) 100%)", border: "1px solid rgba(167,139,250,0.3)", boxShadow: "0 4px 15px rgba(124,58,237,0.35)" }}>
              {mutation.isPending ? "Creating..." : "Create Directorate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
