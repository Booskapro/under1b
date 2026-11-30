// GET /api/chart?id=bitcoin&days=7
// Chart-ka coin-ka: qiimaha iyo market cap. days: 1, 7, 30, 90, 365
import { cgFetch, cached, json } from "../../lib/cg.js";

const ALLOWED = { "1": 300, "7": 900, "30": 1800, "90": 3600, "365": 21600 }; // days → cache (ilbiriqsi)

function thin(points, n = 240) {
  if (!Array.isArray(points) || points.length <= n) return points || [];
  const step = (points.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => points[Math.round(i * step)]);
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const days = url.searchParams.get("days") || "7";
  if (!/^[a-z0-9-]{1,100}$/.test(id) || !(days in ALLOWED)) {
    return json({ error: "Codsi khaldan" }, 400);
  }
  try {
    const data = await cached(`chart-${id}-${days}`, ALLOWED[days], async () => {
      const r = await cgFetch(`/coins/${id}/market_chart?vs_currency=usd&days=${days}`, env);
      return { prices: thin(r.prices), marketCaps: thin(r.market_caps) };
    });
    return json(data);
  } catch (e) {
    return json({ error: "Chart-ka lama heli karo hadda." }, 502);
  }
}
