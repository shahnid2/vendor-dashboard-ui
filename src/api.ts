import axios from "axios";
export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";
export async function fetchVendors(symbols: string[]) {
  const url = `${API_BASE}/api/vendors?symbols=${symbols.join(",")}`;
  const { data } = await axios.get(url);
  return data.vendors as any[];
}
