import { useEffect, useState } from "react";
import { fetchVendors } from "./api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts";

const DEFAULTS = ["TEL","ST","DD","CE","LYB"];

function toCSV(rows: any[]) {
  const headers = ["symbol","name","sector","marketCap","revenueTTM","grossProfitTTM","ebitdaTTM","yoyRevenue","flags"];
  const lines = [headers.join(",")];
  for (const r of rows) lines.push(headers.map(h => Array.isArray(r[h]) ? `"${r[h].join("|")}"` : (r[h] ?? "")).join(","));
  return lines.join("\n");
}

export default function App() {
  const [symbols, setSymbols] = useState(DEFAULTS.join(","));
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true); setErr(null);
      const list = symbols.split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
      const data = await fetchVendors(list);
      setRows(data);
    } catch (e:any) {
      setErr(e?.message || "Failed to load");
    } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Vendor Dashboard (Alpha Vantage Fundamentals)</h1>
      <div className="flex gap-2 mb-4">
        <input className="border rounded p-2 flex-1" value={symbols} onChange={e=>setSymbols(e.target.value)} placeholder="e.g. TEL,ST,DD,CE,LYB" />
        <button className="px-3 py-2 rounded bg-black text-white" onClick={load}>Refresh</button>
        <button className="px-3 py-2 rounded border" onClick={()=>{
          const blob = new Blob([toCSV(rows)], { type: "text/csv;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = "vendors.csv"; a.click(); URL.revokeObjectURL(url);
        }}>Export CSV</button>
      </div>

      {err && <div className="text-red-600 mb-2">{err}</div>}
      {loading && <div>Loading…</div>}

      {!!rows.length && (
        <>
          <div className="overflow-auto border rounded mb-6">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["Symbol","Name","Sector","Market Cap","Revenue TTM","EBITDA TTM","YoY Revenue","Flags"].map(h => (
                    <th key={h} className="px-3 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(r=>(
                  <tr key={r.symbol} className="border-t">
                    <td className="px-3 py-2 font-mono">{r.symbol}</td>
                    <td className="px-3 py-2">{r.name}</td>
                    <td className="px-3 py-2">{r.sector}</td>
                    <td className="px-3 py-2">{r.marketCap?.toLocaleString?.() ?? "-"}</td>
                    <td className="px-3 py-2">{r.revenueTTM?.toLocaleString?.() ?? "-"}</td>
                    <td className="px-3 py-2">{r.ebitdaTTM?.toLocaleString?.() ?? "-"}</td>
                    <td className={`px-3 py-2 ${r.yoyRevenue < 0 ? "text-red-600" : "text-green-700"}`}>
                      {r.yoyRevenue != null ? (r.yoyRevenue*100).toFixed(1)+"%" : "-"}
                    </td>
                    <td className="px-3 py-2">{(r.flags||[]).join(", ") || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="h-80 border rounded p-2">
              <h2 className="font-semibold mb-2">Revenue TTM (Bar)</h2>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenueTTM" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-80 border rounded p-2">
              <h2 className="font-semibold mb-2">YoY Revenue (Line)</h2>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="symbol" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="yoyRevenue" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
