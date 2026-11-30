// GET /api/coins?cat=layer-1
// Wuxuu soo celinayaa coin-nada qaybta, kuwa Max Supply < 1B oo kaliya.
import { CATEGORIES, cgFetch, cached, classify, json } from "../../lib/cg.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const cat = url.searchParams.get("cat") || "layer-1";
  const meta = CATEGORIES.find((c) => c.id === cat);
  if (!meta) return json({ error: "Qayb aan la aqoon" }, 400);

  const ttl = Number(env.CACHE_SECONDS || 60);
  try {
    const data = await cached("coins-" + cat, ttl, async () => {
      // Top 250 coin ee qaybta (market cap ahaan), sparkline 7d la socda
      const markets = await cgFetch(
        `/coins/markets?vs_currency=usd&category=${cat}&order=market_cap_desc&per_page=250&page=1&sparkline=true&price_change_percentage=24h`,
        env
      );
      return { ...classify(markets), updatedAt: Date.now() };
    });
    return json({ category: meta, ...data });
  } catch (e) {
    return json({ error: "Xogta lama heli karo hadda. Isku day mar kale." }, 502);
  }
}
