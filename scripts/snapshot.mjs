// scripts/snapshot.mjs — GitHub Actions ayaa 15-kii daqiiqaba mar socodsiiya.
// 1) Wuxuu soo dejiyaa DHAMMAAN coin-nada CoinGecko (bog kasta 250 coin)
// 2) Wuxuu ilaaliyaa oo kaliya kuwa Max Supply < 1B (iyo "xad ma leh" oo total/circ < 1B)
// 3) Wuxuu ogaadaa coin-nada CUSUB (kuwa aan hore loo arag), 30 maalmood ayuu hayaa
// Natiijada: out/all.json, out/new.json, out/known.json  → branch-ka "data"
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const OUT = process.argv[2] || "out";
const ONE_B = 1e9;
const CG = "https://api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY || "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

async function get(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const headers = { accept: "application/json", "user-agent": "Under1B-snapshot/1.0 (+https://under1b.pages.dev)" };
    if (KEY) headers["x-cg-demo-api-key"] = KEY;
    const r = await fetch(url, { headers });
    if (r.status === 429 || r.status >= 500) { await sleep(30000 * (attempt + 1)); continue; }
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  }
  throw new Error("too many retries " + url);
}

const thin = (a, n = 32) => {
  if (!Array.isArray(a) || a.length <= n) return a || [];
  const st = (a.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => +(a[Math.round(i * st)]).toPrecision(6));
};
const r6 = (x) => (x == null ? null : +(+x).toPrecision(6));

const coins = [];
for (let pg = 1; pg <= 120; pg++) {
  const spark = pg <= 4; // sparkline kaliya 1,000-ka ugu waaweyn (cabbirka faylka)
  let page;
  try {
    page = await get(`${CG}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=${pg}&sparkline=${spark}&price_change_percentage=24h,7d`);
  } catch (e) {
    console.error("stop at page", pg, e.message);
    break;
  }
  if (!Array.isArray(page) || !page.length) break;
  coins.push(...page);
  console.log("page", pg, "→", coins.length);
  await sleep(KEY ? 2200 : 6500);
}

if (coins.length < 3000) {
  console.error("Too few coins fetched (" + coins.length + "), keeping previous data.");
  process.exit(1);
}

// Kala saar: xeerka 1B
const limited = [], unlimited = [];
const seen = new Set();
for (const c of coins) {
  if (!c || seen.has(c.id)) continue;
  seen.add(c.id);
  const max = c.max_supply, total = c.total_supply, circ = c.circulating_supply;
  const row = {
    i: c.id, s: String(c.symbol || "").toUpperCase(), n: c.name, im: c.image, r: c.market_cap_rank,
    p: r6(c.current_price), c: r6(c.price_change_percentage_24h), c7: r6(c.price_change_percentage_7d_in_currency),
    mc: c.market_cap ? Math.round(c.market_cap) : null, v: c.total_volume ? Math.round(c.total_volume) : null,
    fd: c.fully_diluted_valuation ? Math.round(c.fully_diluted_valuation) : null,
    cs: circ ? Math.round(circ) : null, ts: total ? Math.round(total) : null, ms: max ? Math.round(max) : null,
  };
  // Coin-nada "dhintay": Market Cap < $100K ama mugga 24h < $1K → lama kaydiyo
  if (!(row.mc >= 100000) || !(row.v >= 1000)) continue;
  const sp = thin(c.sparkline_in_7d && c.sparkline_in_7d.price);
  if (sp.length) row.sp = sp;
  if (max != null && max > 0) { if (Math.round(max) < ONE_B) limited.push(row); } // 999,999,999.9 = 1B → lama ogola
  else if ((total || 0) < ONE_B && (circ || 0) < ONE_B && (total || circ)) unlimited.push(row);
}

// Coin-nada cusub
const now = Date.now();
const read = (f, d) => { try { return JSON.parse(readFileSync(`${OUT}/${f}`, "utf8")); } catch { return d; } };
const knownPrev = read("known.json", null);
let fresh = read("new.json", { coins: [] }).coins || []; // [{i, t}]
const ids = coins.map((c) => c.id);
if (Array.isArray(knownPrev) && knownPrev.length) {
  const known = new Set(knownPrev);
  const have = new Set(fresh.map((x) => x.i));
  for (const id of ids) if (!known.has(id) && !have.has(id)) fresh.push({ i: id, t: now });
}
fresh = fresh.filter((x) => now - x.t < 30 * 86400000);
const known = Array.from(new Set([...(knownPrev || []), ...ids]));

writeFileSync(`${OUT}/all.json`, JSON.stringify({ updatedAt: now, source: "CoinGecko", total: coins.length, limited, unlimited }));
writeFileSync(`${OUT}/new.json`, JSON.stringify({ updatedAt: now, coins: fresh }));
writeFileSync(`${OUT}/known.json`, JSON.stringify(known));
console.log(`done: ${coins.length} coins, ${limited.length} < 1B, ${unlimited.length} no-max, ${fresh.length} new`);
