// GET /api/chart?id=bitcoin&days=7&src=cg   (CoinGecko)
// GET /api/chart?id=btc-bitcoin&days=7&src=pap (CoinPaprika, key looma baahna)
// days: 1, 7, 30, 90, 365
import { cgFetch, papFetch, cached, json } from "../../lib/cg.js";

const TTL = { "1": 300, "7": 900, "30": 1800, "90": 3600, "365": 21600 };

function thin(points, n = 240) {
  if (!Array.isArray(points) || points.length <= n) return points || [];
  const step = (points.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => points[Math.round(i * step)]);
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const days = url.searchParams.get("days") || "7";
  const src = url.searchParams.get("src") === "cg" ? "cg" : "pap";
  if (!/^[a-z0-9-]{1,120}$/.test(id) || !(days in TTL)) return json({ error: "Codsi khaldan" }, 400);

  try {
    const data = await cached(`chart-${src}-${id}-${days}`, TTL[days], async () => {
      if (src === "cg") {
        const r = await cgFetch(`/coins/${id}/market_chart?vs_currency=usd&days=${days}`, env);
        return { prices: thin(r.prices), marketCaps: thin(r.market_caps) };
      }
      // CoinPaprika: 24h → saacad kasta, kuwa kale → maalin kasta (ilaa 1 sano)
      const back = days === "365" ? 364 : Number(days);
      const start = new Date(Date.now() - back * 86400000);
      const startStr = days === "1" ? start.toISOString().slice(0, 19) + "Z" : start.toISOString().slice(0, 10);
      const interval = days === "1" ? "1h" : "1d";
      const rows = await papFetch(`/tickers/${id}/historical?start=${encodeURIComponent(startStr)}&interval=${interval}`);
      return {
        prices: rows.map((r) => [Date.parse(r.timestamp), r.price]),
        marketCaps: rows.map((r) => [Date.parse(r.timestamp), r.market_cap]),
      };
    });
    return json(data);
  } catch (e) {
    return json({ error: "Chart-ka lama heli karo hadda.", detail: String(e.message || e) }, 502);
  }
}
