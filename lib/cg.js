// lib/cg.js — Caawiye (helper) ka wada shaqeeya CoinGecko iyo kaydka (cache)
// Faylashan functions/ ayaa isticmaala. Ma aha route.

export const ONE_B = 1_000_000_000; // 1 Bilyan — xadka ugu muhiimsan

// 20-ka qaybood ee sidebar-ka. "id" = ID-ga rasmiga ah ee CoinGecko.
export const CATEGORIES = [
  { id: "layer-1", name: "Layer 1 (L1)" },
  { id: "layer-2", name: "Layer 2 (L2)" },
  { id: "privacy-coins", name: "Privacy" },
  { id: "decentralized-finance-defi", name: "DeFi" },
  { id: "artificial-intelligence", name: "AI" },
  { id: "gaming", name: "Gaming" },
  { id: "meme-token", name: "Meme" },
  { id: "real-world-assets-rwa", name: "RWA" },
  { id: "depin", name: "DePIN" },
  { id: "oracle", name: "Oracle" },
  { id: "exchange-based-tokens", name: "Exchange Tokens" },
  { id: "storage", name: "Storage" },
  { id: "non-fungible-tokens-nft", name: "NFT" },
  { id: "interoperability", name: "Interoperability" },
  { id: "liquid-staking", name: "Liquid Staking" },
  { id: "payment-solutions", name: "Payments" },
  { id: "infrastructure", name: "Infrastructure" },
  { id: "metaverse", name: "Metaverse" },
  { id: "socialfi", name: "SocialFi" },
  { id: "stablecoins", name: "Stablecoins" },
];

const BASE = "https://api.coingecko.com/api/v3";

// Codsi u dir CoinGecko (Demo API key haddii la dhigay)
export async function cgFetch(path, env) {
  const headers = { accept: "application/json" };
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
export function classify(markets) {
  const limited = [], unlimited = [];
  let rejected = 0;
  for (const c of markets) {
    const max = c.max_supply, total = c.total_supply, circ = c.circulating_supply;
    const coin = slim(c);
    if (max != null && max > 0) {
      if (max < ONE_B) limited.push(coin); else rejected++;
    } else if ((total ?? 0) < ONE_B && (circ ?? 0) < ONE_B && (total || circ)) {
      unlimited.push(coin);
    } else {
      rejected++;
    }
  }
  return { limited, unlimited, rejected };
}

function slim(c) {
  return {
    id: c.id,
    symbol: (c.symbol || "").toUpperCase(),
    name: c.name,
    image: c.image,
    rank: c.market_cap_rank,
    price: c.current_price,
    change24h: c.price_change_percentage_24h,
    marketCap: c.market_cap,
    volume: c.total_volume,
    circulating: c.circulating_supply,
    total: c.total_supply,
    max: c.max_supply,
    spark: downsample(c.sparkline_in_7d?.price),
  };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
