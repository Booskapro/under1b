// lib/cg.js — Caawiye (helper) ka wada shaqeeya CoinGecko iyo kaydka (cache)
// Faylashan functions/ ayaa isticmaala. Ma aha route.

export const ONE_B = 1_000_000_000; // 1 Bilyan — xadka ugu muhiimsan

// 20-ka qaybood ee sidebar-ka. "id" = ID-ga rasmiga ah ee CoinGecko.
export const CATEGORIES = [
  { id: "all", name: "Dhammaan", pap: null },
  { id: "layer-1", name: "Layer 1 (L1)", pap: "layer-1-l1" },
  { id: "layer-2", name: "Layer 2 (L2)", pap: "layer-2-l2" },
  { id: "privacy-coins", name: "Privacy", pap: "privacy-security" },
  { id: "decentralized-finance-defi", name: "DeFi", pap: "defi" },
  { id: "artificial-intelligence", name: "AI", pap: "artificial-intelligence" },
  { id: "gaming", name: "Gaming", pap: "gaming" },
  { id: "meme-token", name: "Meme", pap: "meme-coin" },
  { id: "real-world-assets-rwa", name: "RWA", pap: "real-world-assets-rwa" },
  { id: "depin", name: "DePIN", pap: "depin" },
  { id: "oracle", name: "Oracle", pap: "oracles" },
  { id: "exchange-based-tokens", name: "Exchange Tokens", pap: "centralized-exchange-cex" },
  { id: "storage", name: "Storage", pap: "big-data-data-storage" },
  { id: "non-fungible-tokens-nft", name: "NFT", pap: "nft-tokens" },
  { id: "interoperability", name: "Interoperability", pap: "interoperability" },
  { id: "liquid-staking", name: "Liquid Staking", pap: "liquid-staking-tokens-lst" },
  { id: "payment-solutions", name: "Payments", pap: "payments" },
  { id: "infrastructure", name: "Infrastructure", pap: "infrastructure" },
  { id: "metaverse", name: "Metaverse", pap: "metaverse" },
  { id: "socialfi", name: "SocialFi", pap: "social-network" },
  { id: "stablecoins", name: "Stablecoins", pap: "stablecoin" },
];

const BASE = "https://api.coingecko.com/api/v3";

// Codsi u dir CoinGecko (Demo API key haddii la dhigay)
export async function cgFetch(path, env) {
  const headers = { accept: "application/json", "user-agent": "Under1B/1.0 (+https://under1b.pages.dev)" };
  if (env.COINGECKO_API_KEY) headers["x-cg-demo-api-key"] = env.COINGECKO_API_KEY;
  const res = await fetch(BASE + path, { headers });
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  return res.json();
}

// Kayd (cache): xogta waxaa la hayaa "ttl" ilbiriqsi. Haddii CoinGecko
// khalad bixiyo, waxaa la soo celinayaa xogtii hore (ilaa 6 saac).
export async function cached(key, ttl, loader) {
  const cache = caches.default;
  const req = new Request("https://under1b-cache.internal/" + key);
  const hit = await cache.match(req);
  let old = null;
  if (hit) {
    old = await hit.json();
    if (Date.now() - old.savedAt < ttl * 1000) return old.data;
  }
  try {
    const data = await loader();
    const body = JSON.stringify({ savedAt: Date.now(), data });
    await cache.put(req, new Response(body, {
      headers: { "content-type": "application/json", "cache-control": "max-age=21600" },
    }));
    return data;
  } catch (err) {
    if (old) return old.data; // xogtii hore
    throw err;
  }
}

// Sparkline-ka 7d (168 dhibcood) waxaa loo yareeyaa ~42 si uu u fududaado
function downsample(arr, n = 42) {
  if (!Array.isArray(arr) || arr.length <= n) return arr || [];
  const step = (arr.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => arr[Math.round(i * step)]);
}

// XEERKA: kala saar coin-nada
//  - limited:   max_supply wuu jiraa oo < 1B  → liiska weyn
//  - unlimited: max_supply ma jiro, laakiin total & circulating < 1B → "Xad ma leh"
//  - wixii kale (1B ama ka badan) → waa la diidayaa, weligood lama soo bandhigo
export function classify(coins) {
  const limited = [], unlimited = [];
  let rejected = 0;
  for (const coin of coins) {
    const { max, total, circulating: circ } = coin;
    // Coin-nada "dhintay": Market Cap < $100K ama mugga 24h < $1K → lama soo bandhigo
    if (!(coin.marketCap >= 100000) || !(coin.volume >= 1000)) { rejected++; continue; }
    if (max != null && max > 0) {
      if (Math.round(max) < ONE_B) limited.push(coin); else rejected++;
    } else if ((total ?? 0) < ONE_B && (circ ?? 0) < ONE_B && (total || circ)) {
      unlimited.push(coin);
    } else {
      rejected++;
    }
  }
  return { limited, unlimited, rejected };
}

export function slim(c) {
  return {
    id: c.id,
    symbol: (c.symbol || "").toUpperCase(),
    name: c.name,
    image: c.image,
    rank: c.market_cap_rank,
    price: c.current_price,
    change24h: c.price_change_percentage_24h,
    change7d: c.price_change_percentage_7d_in_currency,
    marketCap: c.market_cap,
    volume: c.total_volume,
    circulating: c.circulating_supply,
    total: c.total_supply,
    max: c.max_supply,
    spark: downsample(c.sparkline_in_7d?.price),
    src: "cg",
  };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

// ---------------- CoinPaprika (key looma baahna) ----------------
// Haddii CoinGecko diido, xogta waxaa laga keenaa CoinPaprika.
const PAP = "https://api.coinpaprika.com/v1";
const UA = { accept: "application/json", "user-agent": "Under1B/1.0 (+https://under1b.pages.dev)" };

export async function papFetch(path) {
  const res = await fetch(PAP + path, { headers: UA });
  if (!res.ok) throw new Error(`CoinPaprika ${res.status}`);
  return res.json();
}

function slimPap(t) {
  const q = (t.quotes && t.quotes.USD) || {};
  return {
    id: t.id,
    symbol: (t.symbol || "").toUpperCase(),
    name: t.name,
    image: `https://static.coinpaprika.com/coin/${t.id}/logo.png`,
    rank: t.rank || null,
    price: q.price ?? null,
    change24h: q.percent_change_24h ?? null,
    change7d: q.percent_change_7d ?? null,
    marketCap: q.market_cap ?? null,
    volume: q.volume_24h ?? null,
    circulating: t.circulating_supply || (q.market_cap > 0 && q.price > 0 ? q.market_cap / q.price : null),
    total: t.total_supply || null,
    max: t.max_supply || null,
    spark: [],
    src: "pap",
  };
}

// Coin-nada qayb: liiska tag-ka (12 saac kayd) + tickers (5 daqiiqo kayd)
export async function paprikaCategory(tag) {
  const tickersP = cached("pap-tickers", 300, async () => (await papFetch("/tickers?quotes=USD")).map(slimPap));
  if (!tag) return tickersP; // "Dhammaan": dhammaan coin-nada
  const [ids, tickers] = await Promise.all([
    cached("pap-tag-" + tag, 43200, async () => (await papFetch(`/tags/${tag}?additional_fields=coins`)).coins || []),
    tickersP,
  ]);
  const set = new Set(ids);
  return tickers.filter((t) => set.has(t.id));
}
