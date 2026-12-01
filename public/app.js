// Under1B — frontend
// Xogta waxay ka timaadaa /api/* (Cloudflare Functions), kuwaas oo CoinGecko la hadla.
(() => {
  "use strict";

  const REFRESH_MS = 60_000; // 60 ilbiriqsi

  const CATS = [
    ["all", "Dhammaan / All"], ["layer-1", "Layer 1 (L1)"], ["layer-2", "Layer 2 (L2)"], ["privacy-coins", "Privacy"],
    ["decentralized-finance-defi", "DeFi"], ["artificial-intelligence", "AI"], ["gaming", "Gaming"],
    ["meme-token", "Meme"], ["real-world-assets-rwa", "RWA"], ["depin", "DePIN"], ["oracle", "Oracle"],
    ["exchange-based-tokens", "Exchange Tokens"], ["storage", "Storage"], ["non-fungible-tokens-nft", "NFT"],
    ["interoperability", "Interoperability"], ["liquid-staking", "Liquid Staking"], ["payment-solutions", "Payments"],
    ["infrastructure", "Infrastructure"], ["metaverse", "Metaverse"], ["socialfi", "SocialFi"], ["stablecoins", "Stablecoins"],
  ];

  const I18N = {
    so: {
      tagline: "Coin-nada Max Supply-gooda ka hooseeyo 1 Bilyan", cats: "Qaybaha", newCat: "Cusub", allCat: "Dhammaan coin-nada",
      search: "Raadi coin…", price: "Qiimo", vol: "Mugga 24h", supply: "Supply (Wareeg / Max)", d7: "7 maalmood",
      infTitle: "Xad ma leh", infNote: "Coin-nadan Max Supply ma lahan — waa la kala saaray",
      noLimit: "xad ma leh", newTitle: "Coin cusub oo suuqa yimaada",
      newNote: "Si toos ah ayaa loo hubiyaa: haddii Max Supply-giisu ka hooseeyo 1B, wuxuu galayaa qaybta \"Cusub\" iyo qaybtiisa, isagoo calaamad NEW leh.",
      foot: "Si toos ah ayay u cusboonaataa 60-kii ilbiriqsi · Kani ma aha talo maaliyadeed",
      coins: (n) => `${n} coin`, sub: "Coin-nada Max Supply-gooda ka hooseeyo 1B",
      subNew: "Coin-nada CoinGecko lagu daray 30-kii maalmood ee u dambeeyay",
      loading: "Waa la soo rarayaa…", error: "Xogta lama heli karo hadda. Isku day mar kale.",
      none: "Qaybtan wax coin ah oo Max Supply < 1B ah kuma jiraan.",
      noneNew: "Weli coin cusub lama helin. 6-dii saacba mar ayaa la hubiyaa.",
      noKv: "Qaybta Cusub weli lama shidin (KV binding UNDER1B_KV ayaa maqan). Eeg README-ga.",
      updated: "La cusboonaysiiyay", circ: "Wareegaya (Circulating)", hi: "Ugu sarreeyay", lo: "Ugu hooseeyay",
      ago: { "1": "24 saac kahor", "7": "7 maalmood kahor", "30": "1 bil kahor", "90": "3 bilood kahor", "365": "1 sano kahor", max: "Bilowgii" },
      now: "Hadda", noChart: "Chart-ka lama heli karo hadda.", since: "Laga bilaabo", yrs: "sano", onlyYear: "Taariikh buuxda lama helin, 1 sano ayaa la muujiyay", follow: "Kala soco X-ka", exTitle: "Exchanges-ka uu ku jiro", exNone: "Exchange lama helin.", exMore: "kale", wTitle: "Wallets & shabakadaha", native: "Coin asal ah (blockchain u gaar ah)", wNote: "Had iyo jeer hubi contract-ka ka hor intaadan dirin.", more: "Muuji wax badan", over1b: "Max Supply-giisu waa 1B ama ka badan, sidaas darteed lama soo bandhigo.", searching: "CoinGecko ayaa laga raadinayaa…", noneSearch: "Coin lama helin.", allShort: "Dhammaan", gainers: "Kor u kacay", losers: "Hoos u dhacay", topG: "Kuwa ugu kacay 24h", topL: "Kuwa ugu dhacay 24h", summary: "Kooban suuqa (< 1B)", sCount: "Tirada coin-nada", sMc: "Market Cap guud", sVol: "Mugga 24h guud", sAvg: "Celceliska 24h", sUpDown: "Kor / Hoos", sTopVol: "Mugga ugu badan", volMc: "Volume / Market Cap", totalS: "Total Supply", circShort: "Wareegaya / Max", info: "Xogta coin-ka", followers: "followers", noX: "X-ka coin-kan lama helin.", xLoading: "X-ka waa la raadinayaa…", theme: "Beddel muuqaalka", close: "Xir",
    },
    en: {
      tagline: "Coins with a Max Supply under 1 Billion", cats: "Categories", newCat: "New listings", allCat: "All coins",
      search: "Search coin…", price: "Price", vol: "Volume 24h", supply: "Supply (Circ / Max)", d7: "7 days",
      infTitle: "No limit", infNote: "These coins have no Max Supply — listed separately",
      noLimit: "no limit", newTitle: "Newly listed coins",
      newNote: "Checked automatically: if its Max Supply is under 1B, it joins the \"New\" section and its own category with a NEW badge.",
      foot: "Auto-refreshes every 60 seconds · Not financial advice",
      coins: (n) => `${n} ${n === 1 ? "coin" : "coins"}`, sub: "Coins with a Max Supply under 1B",
      subNew: "Coins added to CoinGecko in the last 30 days",
      loading: "Loading…", error: "Data unavailable right now. Please try again.",
      none: "No coins with Max Supply < 1B in this category.",
      noneNew: "No new coins found yet. Checked every 6 hours.",
      noKv: "New listings is not enabled yet (KV binding UNDER1B_KV missing). See README.",
      updated: "Updated", circ: "Circulating Supply", hi: "High", lo: "Low",
      ago: { "1": "24h ago", "7": "7 days ago", "30": "1 month ago", "90": "3 months ago", "365": "1 year ago", max: "Start" },
      now: "Now", noChart: "Chart unavailable right now.", since: "Since", yrs: "years", onlyYear: "Full history unavailable, showing 1 year", follow: "Follow on X", exTitle: "Listed on exchanges", exNone: "No exchanges found.", exMore: "more", wTitle: "Wallets & networks", native: "Native coin (own blockchain)", wNote: "Always verify the contract before sending.", more: "Show more", over1b: "Max Supply is 1B or more, so it is not listed.", searching: "Searching CoinGecko…", noneSearch: "No coin found.", allShort: "All", gainers: "Gainers", losers: "Losers", topG: "Top Gainers 24h", topL: "Top Losers 24h", summary: "Market summary (< 1B)", sCount: "Coins", sMc: "Total market cap", sVol: "Total volume 24h", sAvg: "Average 24h", sUpDown: "Up / Down", sTopVol: "Top volume", volMc: "Vol / Mkt Cap (24h)", totalS: "Total Supply", circShort: "Circulating / Max", info: "Coin stats", followers: "followers", noX: "No X account found for this coin.", xLoading: "Looking up X…", theme: "Toggle theme", close: "Close",
    },
  };

  // ---------- Kaydka browser-ka (luqadda & muuqaalka) ----------
  const store = {
    get(k, d) { try { return localStorage.getItem(k) || d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  const S = {
    lang: store.get("u1b-lang", "so"),
    theme: store.get("u1b-theme", "dark"),
    cat: "all",
    limit: 150,
    extra: null,
    mover: "up",
    data: null,
    newIds: new Set(),
    sort: { key: "marketCap", dir: -1 },
    q: "",
    modal: null, // { coin, days, metric, series }
  };

  const $ = (s) => document.querySelector(s);
  const t = (k) => I18N[S.lang][k];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Qaabaynta lambarrada ----------
  function fmtPrice(p) {
    if (p == null) return "—";
    if (p >= 1) return "$" + p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (p >= 0.01) return "$" + p.toFixed(4);
    return "$" + p.toPrecision(4);
  }
  function fmtBig(n) {
    if (n == null) return "—";
    const a = Math.abs(n);
    if (a >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
    if (a >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (a >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (a >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return "$" + n.toFixed(0);
  }
  function fmtNum(n) {
    if (n == null) return "—";
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e8 ? 0 : 1) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  function fmtPct(p) {
    if (p == null) return "—";
    return (p >= 0 ? "+" : "") + p.toFixed(2) + "%";
  }
  const pctOf = (c) => (c.max && c.circulating ? (c.circulating / c.max) * 100 : null);

  // ---------- Sparkline yar ----------
  function spark(arr) {
    if (!arr || arr.length < 2) return "";
    const lo = Math.min(...arr), hi = Math.max(...arr), r = hi - lo || 1;
    const pts = arr.map((v, i) => `${((i / (arr.length - 1)) * 110).toFixed(1)},${(29 - ((v - lo) / r) * 27).toFixed(1)}`).join(" ");
    const cls = arr[arr.length - 1] >= arr[0] ? "var(--up)" : "var(--down)";
    return `<svg width="110" height="30" viewBox="0 0 110 30" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${cls}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  // Sparkline haddii la helo, haddii kale isbeddelka 7d (%)
  function trend(c) {
    if (c.spark && c.spark.length > 1) return spark(c.spark);
    if (c.change7d == null) return '<span class="muted">—</span>';
    return `<span class="b ${c.change7d >= 0 ? "up" : "down"}">${fmtPct(c.change7d)}</span>`;
  }

  // ---------- Luqadda & muuqaalka ----------
  function applyLang() {
    document.documentElement.lang = S.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
    $("#search").placeholder = t("search");
    $("#search").setAttribute("aria-label", t("search"));
    $("#themeBtn").setAttribute("aria-label", t("theme"));
    $("#mClose").setAttribute("aria-label", t("close"));
  }
  function applyTheme() { document.documentElement.dataset.theme = S.theme; }

  // ---------- Sidebar ----------
  function renderCats() {
    const newPill = `<a class="cat new${S.cat === "new" ? " on" : ""}" href="#/new">✦ ${esc(t("newCat"))} <b class="badge">NEW</b></a>`;
    $("#catList").innerHTML = CATS.map(([id, name]) =>
      `<a class="cat${S.cat === id ? " on" : ""}" href="#/${id}">${esc(id === "all" ? t("allShort") : name)}</a>`).join("") + newPill;
  }

  // ---------- Ticker (qiimaha oo socda) ----------
  function renderTicker() {
    const list = ((S.data && S.data.limited) || []).slice().sort((a, b) => (b.marketCap || 0) - (a.marketCap || 0)).slice(0, 20);
    if (!list.length) return;
    const item = (c) => `<button type="button" class="tk" data-id="${esc(c.id)}">
      <span class="logo-wrap sm">${esc(c.symbol.charAt(0))}<img src="${esc(c.image)}" alt="" width="18" height="18" loading="lazy" onerror="this.remove()"></span>
      <b>${esc(c.symbol)}</b><span class="muted">${fmtPrice(c.price)}</span>
      <span class="${(c.change24h || 0) >= 0 ? "up" : "down"}">${(c.change24h || 0) >= 0 ? "▲" : "▼"}${Math.abs(c.change24h || 0).toFixed(2)}%</span></button>`;
    const html = list.map(item).join("");
    $("#ticker").innerHTML = html + html; // laba jeer → wareeg aan joogsi lahayn
  }

  // ---------- Top Gainers / Losers (kaararka) ----------
  function sparkArea(arr, w, h, color) {
    if (!arr || arr.length < 2) return "";
    const lo = Math.min(...arr), hi = Math.max(...arr), r = hi - lo || 1;
    const pts = arr.map((v, i) => `${((i / (arr.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - lo) / r) * (h - 8)).toFixed(1)}`).join(" ");
    return `<svg class="g-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="${pts} ${w},${h} 0,${h}" fill="${color}" fill-opacity="0.10"/>
      <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function renderMovers() {
    const up = S.mover !== "down";
    $("#moversTitle").innerHTML = `${esc(up ? t("topG") : t("topL"))} <span class="rule-pill">Max Supply &lt; 1B</span>`;
    document.querySelectorAll("#moverTabs button").forEach((b) => b.classList.toggle("on", (b.dataset.mv === "up") === up));
    const list = ((S.data && S.data.limited) || []).filter((c) => c.change24h != null && (c.volume || 0) > 10000)
      .sort((a, b) => up ? b.change24h - a.change24h : a.change24h - b.change24h).slice(0, 13);
    $("#gainers").innerHTML = list.map((c, i) => {
      const size = i < 3 ? "lg" : i < 7 ? "md" : "sm";
      const col = (c.change24h || 0) >= 0 ? "var(--up)" : "var(--down)";
      const badge = i < 3 ? `<span class="crown">👑 TOP${i + 1}</span>` : `<span class="g-rank">${i + 1}</span>`;
      return `<button type="button" class="g-card ${size}" data-id="${esc(c.id)}">
        <div class="g-top"><span class="logo-wrap">${esc(c.symbol.charAt(0))}<img src="${esc(c.image)}" alt="" width="28" height="28" loading="lazy" onerror="this.remove()"></span>
          <b class="g-sym">${esc(c.symbol)}</b>${badge}</div>
        <div class="g-max">Max ${fmtNum(c.max)}</div>
        <div class="g-price"><span class="muted">${fmtPrice(c.price)}</span> <b class="${(c.change24h || 0) >= 0 ? "up" : "down"}">${(c.change24h || 0) >= 0 ? "▲" : "▼"}${Math.abs(c.change24h).toFixed(1)}%</b></div>
        ${size === "sm" ? "" : (c.spark && c.spark.length > 1) ? sparkArea(c.spark, 200, size === "lg" ? 90 : 60, col)
          : `<div class="g-big ${(c.change24h || 0) >= 0 ? "up" : "down"}">${(c.change24h || 0) >= 0 ? "+" : ""}${(c.change24h || 0).toFixed(1)}%<small>24h · 7D ${fmtPct(c.change7d)}</small></div>`}
      </button>`;
    }).join("") || `<div class="muted small">${esc(t("loading"))}</div>`;
  }

  // ---------- Kooban suuqa ----------
  function renderSummary() {
    const l = (S.data && S.data.limited) || [];
    if (!l.length) { $("#summary").innerHTML = ""; return; }
    const mc = l.reduce((a, c) => a + (c.marketCap || 0), 0);
    const vol = l.reduce((a, c) => a + (c.volume || 0), 0);
    const ups = l.filter((c) => (c.change24h || 0) >= 0).length;
    const avg = l.reduce((a, c) => a + (c.change24h || 0), 0) / l.length;
    const topVol = l.slice().sort((a, b) => (b.volume || 0) - (a.volume || 0))[0];
    const rows = [
      [t("sCount"), `${l.length}`],
      [t("sMc"), fmtBig(mc)],
      [t("sVol"), fmtBig(vol)],
      [t("sAvg"), `<span class="${avg >= 0 ? "up" : "down"}">${fmtPct(avg)}</span>`],
      [t("sUpDown"), `<span class="up">▲ ${ups}</span> / <span class="down">▼ ${l.length - ups}</span>`],
      [t("sTopVol"), topVol ? `<button type="button" class="link-btn" data-id="${esc(topVol.id)}">${esc(topVol.symbol)}</button>` : "—"],
    ];
    const upPct = (ups / l.length) * 100;
    $("#summary").innerHTML = rows.map(([k, v]) => `<div class="info-row"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("") +
      `<div class="mood"><i style="width:${upPct.toFixed(0)}%"></i></div>`;
  }

  // ---------- Liiska ----------
  function sorted(list) {
    const { key, dir } = S.sort;
    const val = (c) => (key === "pct" ? pctOf(c) : key === "name" ? c.name.toLowerCase() : c[key]);
    return [...list].sort((a, b) => {
      const x = val(a), y = val(b);
      if (x == null) return 1; if (y == null) return -1;
      return (x > y ? 1 : x < y ? -1 : 0) * dir;
    });
  }
  const match = (c) => !S.q || c.name.toLowerCase().includes(S.q) || c.symbol.toLowerCase().includes(S.q);

  function coinCell(c) {
    const isNew = S.newIds.has(c.id) ? ' <b class="badge">NEW</b>' : "";
    return `<button type="button" class="coin-btn" data-id="${esc(c.id)}" aria-label="${esc(c.name)} chart">
      <span class="logo-wrap" aria-hidden="true">${esc(c.symbol.charAt(0))}<img src="${esc(c.image)}" alt="" loading="lazy" width="28" height="28" referrerpolicy="no-referrer" onerror="this.remove()"></span>
      <span class="nm">${esc(c.name)}</span><span class="sy">${esc(c.symbol)}</span>${isNew}</button>`;
  }

  function renderRows() {
    const d = S.data;
    const status = $("#status");
    if (!d) { status.hidden = false; status.textContent = t("loading"); return; }
    if (d.error && !d.limited?.length) { status.hidden = false; status.textContent = d.error === "nokv" ? t("noKv") : t("error"); }
    else status.hidden = true;

    const ex = S.extra && S.q && S.extra.q === S.q ? S.extra : null;
    const haveIds = new Set([...(d.limited || []), ...(d.unlimited || [])].map((c) => c.id));
    const limitedAll = sorted([...(d.limited || []), ...(ex ? ex.limited.filter((c) => !haveIds.has(c.id)) : [])].filter(match));
    const unlimited = sorted([...(d.unlimited || []), ...(ex ? ex.unlimited.filter((c) => !haveIds.has(c.id)) : [])].filter(match));
    const limited = limitedAll.slice(0, S.limit);
    const more = $("#more");
    more.hidden = limitedAll.length <= S.limit;
    more.textContent = `${t("more")} (${limitedAll.length - S.limit})`;

    $("#rows").innerHTML = limited.map((c, i) => {
      const p = pctOf(c);
      return `<tr>
        <td class="l muted">${c.rank ?? "—"}</td>
        <td class="l">${coinCell(c)}</td>
        <td class="b">${fmtPrice(c.price)}</td>
        <td class="b ${c.change24h >= 0 ? "up" : "down"}">${fmtPct(c.change24h)}</td>
        <td>${fmtBig(c.marketCap)}</td>
        <td class="muted">${fmtBig(c.volume)}</td>
        <td class="supply"><div class="row"><span>${fmtNum(c.circulating)} / ${fmtNum(c.max)}</span><span class="muted">${p != null ? p.toFixed(1) + "%" : "—"}</span></div>
          <div class="bar"><i style="width:${Math.min(100, p || 0).toFixed(1)}%"></i></div></td>
        <td>${trend(c)}</td></tr>`;
    }).join("");

    const empty = $("#empty");
    empty.hidden = limited.length > 0 || !d.limited;
    if (S.q && ex && ex.rejected && ex.rejected.length && !limited.length && !unlimited.length) {
      empty.textContent = `${ex.rejected.slice(0, 3).map((c) => `${c.name} (${c.symbol}): Max ${fmtNum(c.max || c.total)}`).join(" · ")} → ${t("over1b")}`;
    } else if (S.q && !ex) {
      empty.textContent = t("searching");
    } else {
      empty.textContent = S.cat === "new" ? t("noneNew") : S.q ? t("noneSearch") : t("none");
    }

    $("#infSection").hidden = unlimited.length === 0;
    $("#infRows").innerHTML = unlimited.map((c) => `<tr>
        <td class="l">${coinCell(c)}</td>
        <td class="b">${fmtPrice(c.price)}</td>
        <td class="b ${c.change24h >= 0 ? "up" : "down"}">${fmtPct(c.change24h)}</td>
        <td>${fmtBig(c.marketCap)}</td>
        <td class="muted">${fmtBig(c.volume)}</td>
        <td class="l">${fmtNum(c.circulating)} / <span class="inf">∞ ${esc(t("noLimit"))}</span></td>
        <td>${trend(c)}</td></tr>`).join("");

    const n = (d.limited || []).length;
    $("#subtitle").textContent = (S.cat === "new" ? t("subNew") : t("sub")) + " · " + t("coins")(n);
    $("#updated").textContent = d.updatedAt ? `${t("updated")}: ${new Date(d.updatedAt).toLocaleTimeString()}` : "";
    const srcEl = $("#srcLink");
    if (d.source === "CoinPaprika") { srcEl.textContent = "Data by CoinPaprika"; srcEl.href = "https://coinpaprika.com"; }
    else if (d.source) { srcEl.textContent = "Data by CoinGecko"; srcEl.href = "https://www.coingecko.com"; }
    document.querySelectorAll(".coins th[data-sort]").forEach((th) => th.classList.toggle("sorted", th.dataset.sort === S.sort.key));
  }

  function render() {
    const name = S.cat === "new" ? t("newCat") : S.cat === "all" ? t("allCat") : (CATS.find((c) => c[0] === S.cat) || [])[1];
    $("#title").textContent = name;
    document.title = `${name} · Under1B`;
    renderCats();
    renderRows();
    renderTicker();
    renderMovers();
    renderSummary();
  }

  // ---------- Soo dejinta xogta ----------
  async function getJSON(url) {
    const r = await fetch(url);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || r.status);
    return j;
  }

  // ---------- Xogta: browser-ka ayaa si toos ah u keena (sida xogtacrypto) ----------
  // 1) CoinGecko (key looma baahna, IP-ga booqdaha) → 2) CoinPaprika → 3) server-ka (/api)
  const ONE_B = 1e9;
  const MIN_MC = 100000, MIN_VOL = 1000; // xadka ugu yar (coin-nada nool oo kaliya)
  const CGB = "https://api.coingecko.com/api/v3";
  const PAPB = "https://api.coinpaprika.com/v1";
  const PAP_TAG = {
    "layer-1": "layer-1-l1", "layer-2": "layer-2-l2", "privacy-coins": "privacy-security",
    "decentralized-finance-defi": "defi", "artificial-intelligence": "artificial-intelligence", gaming: "gaming",
    "meme-token": "meme-coin", "real-world-assets-rwa": "real-world-assets-rwa", depin: "depin", oracle: "oracles",
    "exchange-based-tokens": "centralized-exchange-cex", storage: "big-data-data-storage",
    "non-fungible-tokens-nft": "nft-tokens", interoperability: "interoperability",
    "liquid-staking": "liquid-staking-tokens-lst", "payment-solutions": "payments", infrastructure: "infrastructure",
    metaverse: "metaverse", socialfi: "social-network", stablecoins: "stablecoin",
  };

  function thinArr(arr, n = 42) {
    if (!Array.isArray(arr) || arr.length <= n) return arr || [];
    const st = (arr.length - 1) / (n - 1);
    return Array.from({ length: n }, (_, i) => arr[Math.round(i * st)]);
  }
  const normCG = (c) => ({
    id: c.id, symbol: String(c.symbol || "").toUpperCase(), name: c.name, image: c.image, rank: c.market_cap_rank,
    price: c.current_price, change24h: c.price_change_percentage_24h, change7d: c.price_change_percentage_7d_in_currency,
    marketCap: c.market_cap, volume: c.total_volume, circulating: c.circulating_supply, total: c.total_supply,
    max: c.max_supply, fdv: c.fully_diluted_valuation, spark: thinArr(c.sparkline_in_7d && c.sparkline_in_7d.price), src: "cg",
  });
  const normPap = (x) => {
    const q = (x.quotes && x.quotes.USD) || {};
    return {
      id: x.id, symbol: String(x.symbol || "").toUpperCase(), name: x.name, rank: x.rank || null,
      image: `https://static.coinpaprika.com/coin/${x.id}/logo.png`,
      price: q.price, change24h: q.percent_change_24h, change7d: q.percent_change_7d,
      marketCap: q.market_cap, volume: q.volume_24h,
      // Circulating = Market Cap ÷ Qiimo (CoinPaprika bilaashka ah ma bixiyo)
      circulating: x.circulating_supply || (q.market_cap > 0 && q.price > 0 ? q.market_cap / q.price : null),
      total: x.total_supply || null, max: x.max_supply || null, spark: [], src: "pap",
    };
  };
  // XEERKA 1B: max < 1B → liiska; max ma jiro & total/circ < 1B → "xad ma leh"; wixii kale → lama soo bandhigo
  function classify(list) {
    const limited = [], unlimited = [], seen = new Set();
    for (const c of list) {
      if (!c || seen.has(c.id)) continue; seen.add(c.id);
      // Coin-nada "dhintay": Market Cap < $100K ama mugga 24h < $1K → lama soo bandhigo
      if (!(c.marketCap >= MIN_MC) || !(c.volume >= MIN_VOL)) continue;
      if (c.max != null && c.max > 0) { if (Math.round(c.max) < ONE_B) limited.push(c); } // 999,999,999.9 = 1B → lama ogola
      else if ((c.total || 0) < ONE_B && (c.circulating || 0) < ONE_B && (c.total || c.circulating)) unlimited.push(c);
    }
    return { limited, unlimited };
  }

  async function fromCoinGecko(cat) {
    const pages = cat === "all" ? [1, 2] : [1];
    const out = [];
    for (const pg of pages) {
      const url = `${CGB}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=${pg}&sparkline=true&price_change_percentage=24h,7d${cat === "all" ? "" : "&category=" + cat}`;
      const r = await fetch(url);
      if (!r.ok) { if (out.length) break; throw new Error("CG " + r.status); }
      const j = await r.json();
      if (!Array.isArray(j)) throw new Error("CG data");
      out.push(...j);
    }
    return { ...classify(out.map(normCG)), source: "CoinGecko" };
  }

  let papTickers = null;
  async function fromPaprika(cat) {
    if (!papTickers || Date.now() - papTickers.at > 5 * 60e3) {
      const r = await fetch(`${PAPB}/tickers?quotes=USD`);
      if (!r.ok) throw new Error("PAP " + r.status);
      papTickers = { at: Date.now(), d: (await r.json()).map(normPap) };
    }
    let list = papTickers.d;
    if (cat !== "all") {
      const r = await fetch(`${PAPB}/tags/${PAP_TAG[cat]}?additional_fields=coins`);
      if (!r.ok) throw new Error("PAP tag " + r.status);
      const ids = new Set((await r.json()).coins || []);
      list = list.filter((c) => ids.has(c.id));
    }
    return { ...classify(list), source: "CoinPaprika" };
  }

  // Kayd yar oo browser-ka ah (55 ilbiriqsi) si aan xadka API-ga loo gaarin
  const memo = {
    get(k) { try { const v = JSON.parse(sessionStorage.getItem("u1b:" + k)); return v && Date.now() - v.at < 55e3 ? v.d : null; } catch { return null; } },
    set(k, d) { try { sessionStorage.setItem("u1b:" + k, JSON.stringify({ at: Date.now(), d })); } catch {} },
  };

  // ---------- Snapshot: DHAMMAAN coin-nada (GitHub Actions, 15-kii daqiiqaba) ----------
  const DATA = "https://raw.githubusercontent.com/Booskapro/under1b/data/";
  const expand = (x) => ({
    id: x.i, symbol: x.s, name: x.n, image: x.im, rank: x.r, price: x.p, change24h: x.c, change7d: x.c7,
    marketCap: x.mc, volume: x.v, fdv: x.fd, circulating: x.cs, total: x.ts, max: x.ms, spark: x.sp || [], src: "cg",
  });
  let snap = null;
  async function getSnapshot() {
    if (snap && Date.now() - snap.at < 5 * 60e3) return snap.d;
    const r = await fetch(DATA + "all.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("snap " + r.status);
    const j = await r.json();
    if (!j || !Array.isArray(j.limited) || j.limited.length < 100) throw new Error("snap empty");
    const alive = (c) => c.marketCap >= MIN_MC && c.volume >= MIN_VOL && !(c.max && Math.round(c.max) >= ONE_B);
    const d = { limited: j.limited.map(expand).filter(alive), unlimited: (j.unlimited || []).map(expand).filter(alive), updatedAt: j.updatedAt, total: j.total };
    snap = { at: Date.now(), d };
    return d;
  }
  // Xogta live (60s) ayaa ka horreysa snapshot-ka (15 daqiiqo)
  function overlay(live, base) {
    const have = new Set([...(live.limited || []), ...(live.unlimited || [])].map((c) => c.id));
    return {
      ...live,
      limited: [...(live.limited || []), ...base.limited.filter((c) => !have.has(c.id))],
      unlimited: [...(live.unlimited || []), ...base.unlimited.filter((c) => !have.has(c.id))],
    };
  }
  async function newFromSnapshot() {
    const [base, nj] = await Promise.all([getSnapshot(), fetch(DATA + "new.json", { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("new"); return r.json(); })]);
    const seen = new Map((nj.coins || []).map((x) => [x.i, x.t]));
    const pick = (arr) => arr.filter((c) => seen.has(c.id)).map((c) => ({ ...c, firstSeen: seen.get(c.id) }));
    return { enabled: true, ids: [...seen.keys()], limited: pick(base.limited), unlimited: pick(base.unlimited), updatedAt: nj.updatedAt, source: "CoinGecko" };
  }

  // ---------- "Dhammaan": liis ballaaran (~3,000 coin) oo tartiib loo soo rarayo ----------
  let deep = null, deepBusy = false;
  try { const v = JSON.parse(localStorage.getItem("u1b:deep")); if (v && Date.now() - v.at < 30 * 60e3) deep = v; } catch {}
  async function deepLoad() {
    if (deepBusy || (deep && Date.now() - deep.at < 15 * 60e3 && deep.done)) return;
    deepBusy = true;
    const list = [];
    for (let pg = 3; pg <= 12; pg++) {
      await new Promise((ok) => setTimeout(ok, 2200)); // tartiib, si aan xadka API loo gaarin
      try {
        const r = await fetch(`${CGB}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=${pg}&sparkline=false&price_change_percentage=24h,7d`);
        if (!r.ok) break;
        const j = await r.json();
        if (!Array.isArray(j) || !j.length) break;
        list.push(...j.map(normCG));
        deep = { at: Date.now(), list: list.slice(), done: pg === 12 };
        if (S.cat === "all" && S.data && !S.data.error) { S.data = mergeDeep(S.data); renderRows(); renderSummary(); }
      } catch { break; }
    }
    try { localStorage.setItem("u1b:deep", JSON.stringify(deep)); } catch {}
    deepBusy = false;
  }
  function mergeDeep(d) {
    if (!deep || !deep.list) return d;
    const have = new Set([...(d.limited || []), ...(d.unlimited || [])].map((c) => c.id));
    const ex = classify(deep.list.filter((c) => !have.has(c.id)));
    return { ...d, limited: [...d.limited, ...ex.limited], unlimited: [...d.unlimited, ...ex.unlimited] };
  }

  // ---------- Raadin: haddii coin-ku liiska ku jirin → CoinGecko oo dhan ka raadi ----------
  let searchTimer = null;
  async function searchRemote(q) {
    try {
      const r = await fetch(`${CGB}/search?query=${encodeURIComponent(q)}`);
      if (!r.ok) throw new Error("search " + r.status);
      const ids = ((await r.json()).coins || []).slice(0, 25).map((c) => c.id);
      if (!ids.length) { S.extra = { q, limited: [], unlimited: [], rejected: [] }; return renderRows(); }
      const m = await fetch(`${CGB}/coins/markets?vs_currency=usd&ids=${ids.map(encodeURIComponent).join(",")}&sparkline=true&price_change_percentage=24h,7d`);
      if (!m.ok) throw new Error("markets " + m.status);
      const all = (await m.json()).map(normCG);
      const cl = classify(all);
      const ok = new Set([...cl.limited, ...cl.unlimited].map((c) => c.id));
      S.extra = { q, ...cl, rejected: all.filter((c) => !ok.has(c.id)) };
      if (S.q === q) renderRows();
    } catch {
      S.extra = { q, limited: [], unlimited: [], rejected: [] };
      if (S.q === q) renderRows();
    }
  }

  async function fetchCategory(cat) {
    const hit = memo.get(cat);
    if (hit) return hit;
    const tries = [() => fromCoinGecko(cat), () => fromPaprika(cat), () => getJSON(`/api/coins?cat=${encodeURIComponent(cat)}`)];
    let lastErr;
    for (const tr of tries) {
      try {
        const d = await tr();
        if ((d.limited && d.limited.length) || (d.unlimited && d.unlimited.length)) {
          d.updatedAt = Date.now(); memo.set(cat, d); return d;
        }
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("no data");
  }

  async function load(showLoading) {
    const cat = S.cat;
    if (showLoading) { S.data = null; render(); }
    try {
      let d;
      if (cat === "new") {
        try { d = await newFromSnapshot(); }
        catch { d = await getJSON("/api/new"); if (!d.enabled) d.error = "nokv"; d.updatedAt = Date.now(); }
        S.newIds = new Set(d.ids || []);
      } else if (cat === "all") {
        let base = null, live = null;
        try { base = await getSnapshot(); } catch {}
        try { live = await fetchCategory("all"); } catch {}
        if (base && live) d = overlay(live, base);
        else if (base) d = { ...base, source: "CoinGecko" };
        else if (live) { d = mergeDeep(live); deepLoad(); }
        else throw new Error("no data");
      } else {
        d = await fetchCategory(cat);
      }
      if (cat === S.cat) { S.data = d; render(); }
    } catch (e) {
      if (cat === S.cat && (!S.data || !S.data.limited || !S.data.limited.length)) { S.data = { error: "fail", limited: [], unlimited: [] }; render(); }
    }
  }

  // Chart: browser-ka ayaa toos u keena; haddii uu diido → server-ka
  // CoinPaprika chart (id: "trac-origintrail" = symbol + magaca)
  async function papChart(id, days) {
    const back = days === "365" ? 364 : Number(days);
    const start = new Date(Date.now() - back * 86400000);
    const startStr = days === "1" ? start.toISOString().slice(0, 19) + "Z" : start.toISOString().slice(0, 10);
    const r = await fetch(`${PAPB}/tickers/${encodeURIComponent(id)}/historical?start=${encodeURIComponent(startStr)}&interval=${days === "1" ? "1h" : "1d"}`);
    if (!r.ok) throw new Error("PAP " + r.status);
    const rows = await r.json();
    if (!Array.isArray(rows) || rows.length < 2) throw new Error("PAP empty");
    return { prices: rows.map((x) => [Date.parse(x.timestamp), x.price]), marketCaps: rows.map((x) => [Date.parse(x.timestamp), x.market_cap]) };
  }
  const papId = (c) => `${c.symbol}-${c.name}`.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ALL: taariikhda oo dhan (Binance, toddobaad kasta, bilaash, key looma baahna)
  async function binanceAll(coin) {
    const sym = String(coin.symbol || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!sym) throw new Error("no symbol");
    const r = await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${sym}USDT&interval=1w&startTime=0&limit=1000`);
    if (!r.ok) throw new Error("BN " + r.status);
    const k = await r.json();
    if (!Array.isArray(k) || k.length < 4) throw new Error("BN short");
    const last = +k[k.length - 1][4];
    // Hubin: ticker-ka isku mid ah laakiin coin kale ah → diid
    if (coin.price && (last / coin.price > 1.3 || last / coin.price < 0.7)) throw new Error("BN mismatch");
    const prices = k.map((x) => [x[0], +x[4]]);
    return { prices, marketCaps: [], full: true };
  }

  // ALL (labaad): token-nada DEX-ka (Ethereum, BSC, Solana, Base…) → GeckoTerminal, bilaash
  const GT_NET = { ethereum: "eth", "binance-smart-chain": "bsc", solana: "solana", base: "base", "arbitrum-one": "arbitrum",
    "polygon-pos": "polygon_pos", avalanche: "avax", "optimistic-ethereum": "optimism", "the-open-network": "ton",
    sui: "sui-network", tron: "tron", "hyperevm": "hyperevm", sonic: "sonic", "berachain": "berachain", linea: "linea", blast: "blast", fantom: "ftm", cronos: "cro", mantle: "mantle" };
  async function geckoTerminalAll(coin) {
    if (coin.src !== "cg") throw new Error("not cg");
    const r = await fetch(`${CGB}/coins/${encodeURIComponent(coin.id)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`);
    if (!r.ok) throw new Error("CG " + r.status);
    const plats = Object.entries((await r.json()).platforms || {}).filter(([k, v]) => v && GT_NET[k]);
    const GT = "https://api.geckoterminal.com/api/v2";
    const H = { headers: { accept: "application/json;version=20230302" } };
    for (const [plat, addr] of plats) {
      const net = GT_NET[plat];
      const pr = await fetch(`${GT}/networks/${net}/tokens/${addr}/pools?page=1`, H);
      if (!pr.ok) continue;
      const pool = (((await pr.json()).data || [])[0] || {}).attributes;
      if (!pool || !pool.address) continue;
      const or = await fetch(`${GT}/networks/${net}/pools/${pool.address}/ohlcv/day?limit=1000&currency=usd&token=${addr}`, H);
      if (!or.ok) continue;
      const list = ((((await or.json()).data || {}).attributes || {}).ohlcv_list || []).slice().reverse();
      if (list.length < 30) continue;
      const last = list[list.length - 1][4];
      if (coin.price && (last / coin.price > 1.5 || last / coin.price < 0.6)) continue;
      return { prices: list.map((x) => [x[0] * 1000, x[4]]), marketCaps: [], full: true };
    }
    throw new Error("GT none");
  }

  async function fetchChart(coin, days) {
    if (days === "max") {
      const key = "chart:" + coin.id + ":max";
      const hit = memo.get(key);
      if (hit) return hit;
      try { const d = await binanceAll(coin); memo.set(key, d); return d; } catch {}
      try { const d = await geckoTerminalAll(coin); memo.set(key, d); return d; } catch {}
      // Binance ma hayo → 1 sano (inta API-yada bilaashka ah ogol yihiin)
      const d = await fetchChart(coin, "365");
      return { ...d, onlyYear: true };
    }
    try {
      return await fetchChartMain(coin, days);
    } catch (e) {
      // CoinGecko diiday → CoinPaprika (id la qiyaasay) → server-ka
      if (coin.src === "cg") { try { return await papChart(papId(coin), days); } catch {} }
      return getJSON(`/api/chart?id=${encodeURIComponent(coin.id)}&days=${days}&src=${coin.src || "pap"}`);
    }
  }

  async function fetchChartMain(coin, days) {
    {
      if (coin.src === "cg") {
        const key = "chart:" + coin.id + ":" + days;
        const hit = memo.get(key);
        if (hit) return hit;
        const url = `${CGB}/coins/${encodeURIComponent(coin.id)}/market_chart?vs_currency=usd&days=${days}`;
        let r = await fetch(url);
        // CoinGecko xad (429): sug yar oo mar kale isku day
        if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 2000)); r = await fetch(url); }
        if (!r.ok) throw new Error("CG " + r.status);
        const j = await r.json();
        const out = { prices: j.prices || [], marketCaps: j.market_caps || [] };
        if (out.prices.length > 1) memo.set(key, out);
        return out;
      }
      return papChart(coin.id, days);
    }
  }

  async function loadNewIds() {
    try {
      const r = await fetch(DATA + "new.json", { cache: "no-cache" });
      if (!r.ok) throw new Error();
      S.newIds = new Set(((await r.json()).coins || []).map((x) => x.i)); renderRows();
    } catch {
      try { const d = await getJSON("/api/new"); S.newIds = new Set(d.ids || []); renderRows(); } catch {}
    }
  }

  // ---------- Daaqadda chart-ka ----------
  function findCoin(id) {
    const d = S.data || {};
    return [...(d.limited || []), ...(d.unlimited || [])].find((c) => c.id === id);
  }

  function openModal(id) {
    const c = findCoin(id);
    if (!c) return;
    S.modal = { coin: c, days: "7", metric: "prices", series: null };
    $("#mImg").hidden = false;
    $("#mImg").onerror = () => { $("#mImg").hidden = true; };
    $("#mImg").src = c.image;
    $("#mName").textContent = c.name;
    $("#mSym").textContent = c.symbol;
    $("#mRank").textContent = c.rank ? `Rank #${c.rank}` : "Rank —";
    $("#mRank").hidden = false;
    $("#mCat").textContent = $("#title").textContent;
    $("#mPrice").textContent = fmtPrice(c.price);
    const chg = $("#mChg");
    chg.textContent = `${fmtPct(c.change24h)} (24h)`;
    chg.className = c.change24h >= 0 ? "up" : "down";
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("#mClose").focus();
    $("#mX").hidden = true;
    renderInfo(c);
    loadX(S.modal);
    loadMarkets(S.modal);
    loadChart();
  }

  // ---------- X (Twitter) ee coin-ka ----------
  const xCache = {};
  function handleFrom(url) {
    const m = /(?:twitter|x)\.com\/(?:#!\/)?@?([A-Za-z0-9_]{1,15})/i.exec(url || "");
    return m && !/^(home|share|intent|search|i)$/i.test(m[1]) ? m[1] : null;
  }
  async function fetchX(coin) {
    // 1) CoinPaprika (key looma baahna)
    try {
      const r = await fetch(`${PAPB}/coins/${encodeURIComponent(coin.src === "pap" ? coin.id : papId(coin))}`);
      if (r.ok) {
        const j = await r.json();
        // X-yada badan haddii ay jiraan → kan followers-ka ugu badan leh (kan rasmiga ah)
        const tw = (j.links_extended || []).filter((l) => l.type === "twitter")
          .sort((a, b) => ((b.stats && b.stats.followers) || 0) - ((a.stats && a.stats.followers) || 0))[0];
        const h = tw && handleFrom(tw.url);
        const web = ((j.links && j.links.website) || [])[0];
        if (h || web) return { handle: h, followers: tw && tw.stats && tw.stats.followers, web };
      }
    } catch {}
    // 2) CoinGecko
    if (coin.src === "cg") {
      try {
        const r = await fetch(`${CGB}/coins/${encodeURIComponent(coin.id)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`);
        if (r.ok) { const j = await r.json(); const h = j.links && j.links.twitter_screen_name; const web = j.links && (j.links.homepage || []).find(Boolean); if (h || web) return { handle: h || null, web }; }
      } catch {}
    }
    return null;
  }
  async function loadX(m) {
    const c = m.coin;
    $("#mX").hidden = true; $("#mWeb").hidden = true;
    $("#mXMsg").textContent = t("xLoading");
    if (!(c.id in xCache)) xCache[c.id] = await fetchX(c);
    const x = xCache[c.id];
    if (S.modal !== m) return;
    $("#mXMsg").textContent = x && x.handle ? "" : t("noX");
    if (x && x.handle) {
      const a = $("#mX");
      a.href = `https://x.com/${x.handle}`;
      a.setAttribute("aria-label", `${c.name} on X: @${x.handle}`);
      $("#mXName").textContent = "@" + x.handle;
      $("#mXFol").textContent = x.followers ? `${fmtNum(x.followers)} ${t("followers")}` : "x.com";
      a.hidden = false;
    }
    if (x && x.web && /^https?:\/\//i.test(x.web)) {
      const w = $("#mWeb");
      w.href = x.web;
      $("#mWebName").textContent = x.web.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
      w.hidden = false;
    }
  }

  // ---------- Exchanges iyo Wallets ee coin-ka ----------
  const WALLETS = {
    ethereum: ["MetaMask", "Trust Wallet", "Rabby"], "binance-smart-chain": ["MetaMask", "Trust Wallet", "Binance Wallet"],
    solana: ["Phantom", "Solflare", "Backpack"], base: ["Coinbase Wallet", "MetaMask", "Rabby"], "arbitrum-one": ["MetaMask", "Rabby"],
    "polygon-pos": ["MetaMask", "Trust Wallet"], avalanche: ["Core", "MetaMask"], "optimistic-ethereum": ["MetaMask", "Rabby"],
    "the-open-network": ["Tonkeeper", "Telegram Wallet"], tron: ["TronLink", "Trust Wallet"], sui: ["Sui Wallet", "Suiet"],
  };
  const NATIVE_WALLETS = {
    bitcoin: ["Ledger", "Trezor", "Trust Wallet", "Electrum"], litecoin: ["Ledger", "Trust Wallet", "Litecoin Core"],
    "bitcoin-cash": ["Ledger", "Electron Cash", "Trust Wallet"], zcash: ["Zashi", "Ledger"], monero: ["Cake Wallet", "Feather", "Ledger"],
    "avalanche-2": ["Core", "Ledger"], binancecoin: ["Trust Wallet", "Binance Wallet", "Ledger"], "ethereum-classic": ["Ledger", "Trust Wallet"],
  };
  const EXPLORER = { ethereum: "https://etherscan.io/token/", "binance-smart-chain": "https://bscscan.com/token/", solana: "https://solscan.io/token/",
    base: "https://basescan.org/token/", "arbitrum-one": "https://arbiscan.io/token/", "polygon-pos": "https://polygonscan.com/token/",
    avalanche: "https://snowtrace.io/token/", "optimistic-ethereum": "https://optimistic.etherscan.io/token/", tron: "https://tronscan.org/#/token20/" };
  const mkCache = {};
  async function fetchMarkets(coin) {
    if (coin.src === "cg") {
      try {
        const r = await fetch(`${CGB}/coins/${encodeURIComponent(coin.id)}?localization=false&tickers=true&market_data=false&community_data=false&developer_data=false&sparkline=false`);
        if (r.ok) {
          const j = await r.json();
          return { tickers: (j.tickers || []).map((t) => ({ ex: t.market && t.market.name, pair: `${t.base}/${t.target}`, vol: t.converted_volume && t.converted_volume.usd, url: t.trade_url, trust: t.trust_score })),
            platforms: j.platforms || {}, capped: (j.tickers || []).length >= 100 };
        }
      } catch {}
    }
    // CoinPaprika (kayd)
    const pid = coin.src === "pap" ? coin.id : papId(coin);
    const r = await fetch(`${PAPB}/coins/${encodeURIComponent(pid)}/markets?quotes=USD`);
    if (!r.ok) throw new Error("markets");
    const list = await r.json();
    return { tickers: list.map((t) => ({ ex: t.exchange_name, pair: t.pair, vol: t.quotes && t.quotes.USD && t.quotes.USD.volume_24h, url: t.market_url })), platforms: {}, capped: false };
  }
  async function loadMarkets(m) {
    const c = m.coin;
    $("#exCount").textContent = ""; $("#exList").innerHTML = `<span class="muted small">${esc(t("loading"))}</span>`;
    $("#wList").innerHTML = `<span class="muted small">${esc(t("loading"))}</span>`;
    let d = mkCache[c.id];
    if (!d) { try { d = mkCache[c.id] = await fetchMarkets(c); } catch { d = null; } }
    if (S.modal !== m) return;
    // Exchanges: mid kasta hal mar, mugga ugu badan
    if (!d || !d.tickers.length) { $("#exList").innerHTML = `<span class="muted small">${esc(t("exNone"))}</span>`; }
    else {
      const best = new Map();
      for (const tk of d.tickers) {
        if (!tk.ex) continue;
        const cur = best.get(tk.ex);
        if (!cur || (tk.vol || 0) > (cur.vol || 0)) best.set(tk.ex, tk);
      }
      const ex = [...best.values()].sort((a, b) => (b.vol || 0) - (a.vol || 0));
      $("#exCount").textContent = `${ex.length}${d.capped ? "+" : ""}`;
      $("#exList").innerHTML = ex.slice(0, 8).map((tk) => {
        const inner = `<span class="ex-name">${esc(tk.ex)}</span><span class="muted">${esc(tk.pair)}</span><b>${fmtBig(tk.vol)}</b>`;
        return /^https?:\/\//.test(tk.url || "") ? `<a class="ex-row" href="${esc(tk.url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="ex-row">${inner}</div>`;
      }).join("") + (ex.length > 8 ? `<span class="muted small">+${ex.length - 8} ${esc(t("exMore"))}</span>` : "");
    }
    // Wallets: shabakadaha (contract) + wallet-yada taageera
    const plats = Object.entries((d && d.platforms) || {}).filter(([k, v]) => k && v);
    let html = "";
    if (plats.length) {
      html = plats.slice(0, 6).map(([k, addr]) => {
        const ws = WALLETS[k] || ["Trust Wallet"];
        const short = addr.length > 14 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;
        const link = EXPLORER[k] ? `<a href="${esc(EXPLORER[k] + addr)}" target="_blank" rel="noopener" class="muted">${esc(short)}</a>` : `<span class="muted">${esc(short)}</span>`;
        return `<div class="w-row"><div class="w-top"><b>${esc(k.replace(/-/g, " "))}</b>${link}
          <button type="button" class="copy-btn" data-copy="${esc(addr)}" aria-label="Copy">⧉</button></div>
          <div class="w-chips">${ws.map((w) => `<span class="w-chip">${esc(w)}</span>`).join("")}</div></div>`;
      }).join("");
    } else {
      const ws = NATIVE_WALLETS[c.id] || ["Ledger", "Trust Wallet"];
      html = `<div class="w-row"><div class="w-top"><b class="nocap">${esc(t("native"))}</b></div><div class="w-chips">${ws.map((w) => `<span class="w-chip">${esc(w)}</span>`).join("")}</div></div>`;
    }
    $("#wList").innerHTML = html + `<span class="muted small">${esc(t("wNote"))}</span>`;
  }

  function closeModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    S.modal = null;
  }

  // Sanduuqyada xogta ee aan chart-ka ku xirnayn (marka chart-ku soo raro ama fashilmo)
  function resetStats(m) {
    const c = m.coin;
    $("#mStats").innerHTML = [
      ["24h %", `<span class="${(c.change24h || 0) >= 0 ? "up" : "down"}">${fmtPct(c.change24h)}</span>`],
      ["7D %", `<span class="${(c.change7d || 0) >= 0 ? "up" : "down"}">${fmtPct(c.change7d)}</span>`],
    ].map(([k, v]) => `<div><small>${esc(k)}</small><b>${v}</b></div>`).join("");
  }

  // Liiska xogta ee dhinaca (sida CoinMarketCap): market cap, FDV, supply…
  function renderInfo(c) {
    const pos = (n) => (n != null && n > 0 ? n : null);
    const mc = pos(c.marketCap), vol = pos(c.volume);
    const supplyFdv = c.max || c.total;
    const fdv = pos(c.fdv) || (c.price && supplyFdv ? c.price * supplyFdv : null);
    const pct = pctOf(c);
    const sym = esc(c.symbol);
    const rows = [
      ["Market Cap", fmtBig(mc)],
      [t("vol"), fmtBig(vol)],
      [t("volMc"), mc && vol ? (vol / mc * 100).toFixed(2) + "%" : "—"],
      ["FDV", fmtBig(fdv)],
      [t("circ"), c.circulating ? `${fmtFull(c.circulating)} ${sym}` : "—"],
      [t("totalS"), c.total ? `${fmtFull(c.total)} ${sym}` : "—"],
      ["Max Supply", c.max ? `${fmtFull(c.max)} ${sym}` : `<span class="inf">∞ ${esc(t("noLimit"))}</span>`],
    ];
    $("#mInfo").innerHTML = rows.map(([k, v]) => `<div class="info-row"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("") +
      (pct != null ? `<div class="info-bar"><div class="row"><span>${t("circShort")}</span><span>${pct.toFixed(1)}%</span></div><div class="bar"><i style="width:${Math.min(100, pct).toFixed(1)}%"></i></div></div>` : "");
  }
  const fmtFull = (n) => n == null ? "—" : Math.round(n).toLocaleString("en-US");

  async function loadChart() {
    const m = S.modal;
    if (!m) return;
    document.querySelectorAll("#ranges button").forEach((b) => b.classList.toggle("on", b.dataset.days === m.days));
    document.querySelectorAll("#metric button").forEach((b) => b.classList.toggle("on", b.dataset.metric === m.metric));
    $("#chart").innerHTML = "";
    $("#chartMsg").hidden = false;
    $("#chartMsg").textContent = t("loading");
    $("#axL").textContent = t("ago")[m.days];
    $("#axR").textContent = t("now");
    resetStats(m);
    try {
      const d = await fetchChart(m.coin, m.days);
      if (S.modal !== m) return;
      m.series = d;
      drawChart();
    } catch {
      if (S.modal === m) $("#chartMsg").textContent = t("noChart");
    }
  }

  function drawChart() {
    const m = S.modal;
    const pts = (m.series && m.series[m.metric]) || [];
    const svg = $("#chart");
    if (pts.length < 2) { $("#chartMsg").hidden = false; $("#chartMsg").textContent = t("noChart"); return; }
    $("#chartMsg").hidden = true;

    const W = 800, H = 280, PAD = 14;
    const vals = pts.map((p) => p[1]);
    const lo = Math.min(...vals), hi = Math.max(...vals), r = hi - lo || 1;
    const x = (i) => (i / (pts.length - 1)) * W;
    const y = (v) => PAD + (1 - (v - lo) / r) * (H - PAD * 2);
    const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ");
    const color = vals[vals.length - 1] >= vals[0] ? "var(--up)" : "var(--down)";
    const fmt = m.metric === "prices" ? fmtPrice : fmtBig;

    svg.innerHTML = `
      ${[PAD, H / 2, H - PAD].map((gy) => `<line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="var(--border)" stroke-dasharray="4 4"/>`).join("")}
      <polygon points="${line} ${W},${H} 0,${H}" fill="${color}" fill-opacity="0.12"/>
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      <line id="cross" x1="0" x2="0" y1="0" y2="${H}" stroke="var(--muted)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" visibility="hidden"/>
      <text x="${W - 6}" y="${PAD + 12}" text-anchor="end" font-size="12" fill="var(--muted)">${esc(fmt(hi))}</text>
      <text x="${W - 6}" y="${H - PAD - 4}" text-anchor="end" font-size="12" fill="var(--muted)">${esc(fmt(lo))}</text>`;
    const firstDate = new Date(pts[0][0]);
    $("#axL").textContent = m.days === "max" ? firstDate.toLocaleDateString(undefined, { month: "short", year: "numeric" }) : t("ago")[m.days];
    $("#axR").textContent = t("now");
    if (m.series.onlyYear) { $("#axL").textContent = t("onlyYear"); }

    const first = vals[0], last = vals[vals.length - 1];
    const change = ((last - first) / first) * 100;
    const c = m.coin;
    $("#mStats").innerHTML = [
      [`${t("hi")} (${$(`#ranges button[data-days="${m.days}"]`).textContent})`, fmt(hi)],
      [`${t("lo")} (${$(`#ranges button[data-days="${m.days}"]`).textContent})`, fmt(lo)],
      [`${$(`#ranges button[data-days="${m.days}"]`).textContent} %`, `<span class="${change >= 0 ? "up" : "down"}">${fmtPct(change)}</span>`],
      ["24h %", `<span class="${(c.change24h || 0) >= 0 ? "up" : "down"}">${fmtPct(c.change24h)}</span>`],
      ...(m.days === "max" && !m.series.onlyYear ? [[t("since"), `${firstDate.toLocaleDateString(undefined, { month: "short", year: "numeric" })} · ${((Date.now() - firstDate) / 31557600000).toFixed(1)} ${t("yrs")}`]] : []),
    ].map(([k, v]) => `<div><small>${esc(k)}</small><b>${v}</b></div>`).join("");

    // Hover: muuji qiimaha meesha mouse-ku joogo
    const box = $("#chartBox"), tip = $("#tip"), cross = $("#cross");
    svg.onpointermove = (e) => {
      const rect = svg.getBoundingClientRect();
      const i = Math.round(((e.clientX - rect.left) / rect.width) * (pts.length - 1));
      const p = pts[Math.max(0, Math.min(pts.length - 1, i))];
      const cx = x(pts.indexOf(p));
      cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible");
      const d = new Date(p[0]);
      tip.innerHTML = `<b>${esc(fmt(p[1]))}</b><br><span class="muted">${d.toLocaleDateString()} ${m.days === "1" || m.days === "7" ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>`;
      tip.hidden = false;
      const left = Math.min(box.clientWidth - tip.offsetWidth - 8, Math.max(8, e.clientX - rect.left + 12));
      tip.style.left = left + "px";
    };
    svg.onpointerleave = () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); };
  }

  // ---------- Dhacdooyinka (events) ----------
  function route() {
    const h = location.hash.replace(/^#\//, "");
    const next = h === "new" || CATS.some((c) => c[0] === h) ? h : "all";
    if (next !== S.cat || !S.data) { S.cat = next; S.q = ""; S.limit = 150; $("#search").value = ""; closeModal(); load(true); }
  }

  document.addEventListener("click", (e) => {
    const cp = e.target.closest(".copy-btn");
    if (cp) { try { navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = "✓"; setTimeout(() => (cp.textContent = "⧉"), 1200); } catch {} return; }
    const mv = e.target.closest("#moverTabs button");
    if (mv) { S.mover = mv.dataset.mv; return renderMovers(); }
    const card = e.target.closest(".g-card, .tk, .link-btn");
    if (card) return openModal(card.dataset.id);
    const coin = e.target.closest(".coin-btn");
    if (coin) return openModal(coin.dataset.id);
    const lang = e.target.closest("[data-lang]");
    if (lang) { S.lang = lang.dataset.lang; store.set("u1b-lang", S.lang); applyLang(); render(); if (S.modal?.series) drawChart(); return; }
    const th = e.target.closest(".coins th[data-sort]");
    if (th) {
      const k = th.dataset.sort;
      S.sort = { key: k, dir: S.sort.key === k ? -S.sort.dir : (k === "name" || k === "rank" ? 1 : -1) };
      return renderRows();
    }
    const rg = e.target.closest("#ranges button");
    if (rg && S.modal) { S.modal.days = rg.dataset.days; return loadChart(); }
    const mt = e.target.closest("#metric button");
    if (mt && S.modal) {
      S.modal.metric = mt.dataset.metric;
      document.querySelectorAll("#metric button").forEach((b) => b.classList.toggle("on", b === mt));
      return drawChart();
    }
    if (e.target.id === "modal") closeModal();
  });
  $("#mClose").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.modal) closeModal(); });
  $("#themeBtn").addEventListener("click", () => { S.theme = S.theme === "dark" ? "light" : "dark"; store.set("u1b-theme", S.theme); applyTheme(); });
  $("#search").addEventListener("input", (e) => {
    S.q = e.target.value.trim().toLowerCase(); S.limit = 150; renderRows();
    clearTimeout(searchTimer);
    if (S.q.length >= 2) {
      const d = S.data || {};
      const local = [...(d.limited || []), ...(d.unlimited || [])].filter(match).length;
      if (local < 3) { const q = S.q; searchTimer = setTimeout(() => searchRemote(q), 450); }
    }
    if (S.q && S.cat !== "all" && S.cat !== "new") {/* raadintu waxay ka shaqeysaa qaybta hadda furan */}
  });
  $("#more").addEventListener("click", () => { S.limit += 150; renderRows(); });
  window.addEventListener("hashchange", route);

  // Cusboonaysiin toos ah: 60-kii ilbiriqsi (kaliya marka bogga la eegayo)
  setInterval(() => { if (!document.hidden) load(false); }, REFRESH_MS);
  setInterval(() => { if (!document.hidden && S.cat !== "new") loadNewIds(); }, 10 * 60_000);

  applyTheme();
  applyLang();
  route();
  loadNewIds();
})();
