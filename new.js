// GET /api/new
// Coin-nada cusub ee CoinGecko lagu daray (30-kii maalmood ee u dambeeyay).
// Sida uu u shaqeeyo:
//   1) 6-dii saacba mar wuxuu soo qaataa liiska dhammaan coin-nada (/coins/list)
//   2) wuxuu la barbardhigayaa liiskii hore ee KV-ga ku kaydsanaa
//   3) ID-yada cusub waa la kaydiyaa, kadibna xogtooda suuqa waa la keenaa
//   4) xeerka 1B ayaa lagu shaandheeyaa (classify)
// Waxay u baahan tahay KV binding magaciisu yahay UNDER1B_KV.
import { cgFetch, cached, classify, slim, json } from "../../lib/cg.js";

const CHECK_EVERY = 6 * 3600 * 1000; // 6 saac
const KEEP_FOR = 30 * 24 * 3600 * 1000; // 30 maalmood

export async function onRequestGet({ env }) {
  const kv = env.UNDER1B_KV;
  if (!kv) return json({ enabled: false, ids: [], limited: [], unlimited: [] });

  try {
    let tracked = JSON.parse((await kv.get("new_coins")) || "[]"); // [{id, firstSeen}]
    const lastCheck = Number((await kv.get("last_check")) || 0);

    if (Date.now() - lastCheck > CHECK_EVERY) {
      const list = await cgFetch("/coins/list", env);
      const now = list.map((c) => c.id);
      const knownRaw = await kv.get("known_ids");
      if (knownRaw) {
        const known = new Set(JSON.parse(knownRaw));
        const fresh = now.filter((id) => !known.has(id));
        const already = new Set(tracked.map((t) => t.id));
        for (const id of fresh) if (!already.has(id)) tracked.push({ id, firstSeen: Date.now() });
      }
      tracked = tracked.filter((t) => Date.now() - t.firstSeen < KEEP_FOR);
      await kv.put("known_ids", JSON.stringify(now));
      await kv.put("new_coins", JSON.stringify(tracked));
      await kv.put("last_check", String(Date.now()));
    }

    const ids = tracked.slice(-250).map((t) => t.id);
    if (!ids.length) return json({ enabled: true, ids: [], limited: [], unlimited: [], rejected: 0 });

    const ttl = Number(env.CACHE_SECONDS || 60);
    const data = await cached("new-" + ids.length + "-" + ids[ids.length - 1], ttl, async () => {
      const markets = await cgFetch(
        `/coins/markets?vs_currency=usd&ids=${ids.join(",")}&per_page=250&sparkline=true&price_change_percentage=24h`,
        env
      );
      return classify(markets.map(slim));
    });
    const seen = Object.fromEntries(tracked.map((t) => [t.id, t.firstSeen]));
    for (const c of [...data.limited, ...data.unlimited]) c.firstSeen = seen[c.id];
    return json({ enabled: true, ids, ...data });
  } catch (e) {
    return json({ enabled: true, error: "Coin-nada cusub lama heli karo hadda.", ids: [], limited: [], unlimited: [] }, 502);
  }
}
