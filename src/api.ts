// src/api.ts
const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

// Symbols we care about by default (challenge vendors)
export const DEFAULT_VENDORS = ["TEL", "ST", "DD", "CE", "LYB"];

// Types that match your FastAPI /api/compare response_model
export type VendorRow = {
  symbol: string;
  name: string;
  industry: string;
  fiscalYear?: string | null;
  revenue?: number | null;
  netIncome?: number | null;
  revenueFlag?: "LOW" | "OK" | null;
};

// GET /api/compare?v=TEL&v=ST...
export async function compare(symbols: string[]): Promise<VendorRow[]> {
  const qs = symbols.map(s => `v=${encodeURIComponent(s)}`).join("&");
  const res = await fetch(`${API_BASE}/api/compare?${qs}`);
  if (!res.ok) throw new Error(`compare failed: ${res.status} ${res.statusText}`);
  return res.json();
}

// Convenience wrapper used by App.tsx
export async function fetchVendors(symbols: string[] = DEFAULT_VENDORS): Promise<VendorRow[]> {
  return compare(symbols);
}

// Optional helpers if you need them elsewhere
export async function overview(symbol: string): Promise<any> {
  const res = await fetch(`${API_BASE}/api/overview/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`overview failed: ${res.status} ${res.statusText}`);
  return res.json();
}

export async function income(symbol: string): Promise<any> {
  const res = await fetch(`${API_BASE}/api/income/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`income failed: ${res.status} ${res.statusText}`);
  return res.json();
}
