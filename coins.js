// GET /api/coins?cat=layer-1
// Wuxuu soo celinayaa coin-nada qaybta, kuwa Max Supply < 1B oo kaliya.
// Isha xogta:
//   - Haddii COINGECKO_API_KEY la dhigay → CoinGecko (sparkline 7d leh)
//   - Haddii kale, ama CoinGecko diido → CoinPaprika (key looma baahna)
import { CATEGORIES, cgFetch, cached, classify, slim, paprikaCategory, json } from "../../lib/cg.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const cat = url.searchParams.get("cat") || "all";
  const meta = CATEGORIES.find((c) => c.id === cat);
  if (!meta) return json({ error: "Qayb aan la aqoon" }, 400);

  const ttl = Number(env.CACHE_SECONDS || 60);
  const reasons = [];

  if (env.COINGECKO_API_KEY) {
    try {
      const data = await cached("cg-" + cat, ttl, async () => {
        const markets = await cgFetch(
          `/coins/markets?vs_currency=usd${cat === "all" ? "" : "&category=" + cat}&order=market_cap_desc&per_page=250&page=1&sparkline=true&price_change_percentage=24h,7d`,
          env
        );
        return { ...classify(markets.map(slim)), updatedAt: Date.now(), source: "CoinGecko" };
      });
      return json({ category: { id: meta.id, name: meta.name }, ...data });
    } catch (e) {
      reasons.push(String(e.message || e));
    }
  }

  try {
    const data = await cached("pap-cat-" + cat, Math.max(ttl, 120), async () => {
      const coins = await paprikaCategory(meta.pap);
      return { ...classify(coins), updatedAt: Date.now(), source: "CoinPaprika" };
    });
    return json({ category: { id: meta.id, name: meta.name }, ...data });
  } catch (e) {
    reasons.push(String(e.message || e));
    return json({ error: "Xogta lama heli karo hadda. Isku day mar kale.", detail: reasons }, 502);
  }
}
