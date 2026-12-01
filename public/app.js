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
      ago: { "1": "24 saac kahor", "7": "7 maalmood kahor", "30": "1 bil kahor", "90": "3 bilood kahor", "365": "1 sano kahor" },
      now: "Hadda", noChart: "Chart-ka lama heli karo hadda.", theme: "Beddel muuqaalka", close: "Xir",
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
      ago: { "1": "24h ago", "7": "7 days ago", "30": "1 month ago", "90": "3 months ago", "365": "1 year ago" },
      now: "Now", noChart: "Chart unavailable right now.", theme: "Toggle theme", close: "Close",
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
  const pctOf = (c) => (c.max ? (c.circulating / c.max) * 100 : null);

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
    $("#catList").innerHTML = CATS.map(([id, name]) =>
      `<a class="cat${S.cat === id ? " on" : ""}" href="#/${id}">${esc(id === "all" ? t("allCat") : name)}</a>`).join("");
    $(".new-link").classList.toggle("on", S.cat === "new");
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

    const limited = sorted((d.limited || []).filter(match));
    const unlimited = sorted((d.unlimited || []).filter(match));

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
    empty.textContent = S.cat === "new" ? t("noneNew") : t("none");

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
  }

  // ---------- Soo dejinta xogta ----------
  async function getJSON(url) {
    const r = await fetch(url);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || r.status);
    return j;
  }

  async function load(showLoading) {
    const cat = S.cat;
    if (showLoading) { S.data = null; render(); }
    try {
      let d;
      if (cat === "new") {
        d = await getJSON("/api/new");
        if (!d.enabled) d.error = "nokv";
        d.updatedAt = Date.now();
        S.newIds = new Set(d.ids || []);
      } else {
        d = await getJSON(`/api/coins?cat=${encodeURIComponent(cat)}`);
      }
      if (cat === S.cat) { S.data = d; render(); }
    } catch (e) {
      if (cat === S.cat && !S.data) { S.data = { error: "fail", limited: [], unlimited: [] }; render(); }
    }
  }

  async function loadNewIds() {
    try { const d = await getJSON("/api/new"); S.newIds = new Set(d.ids || []); renderRows(); } catch {}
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
    loadChart();
  }

  function closeModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    S.modal = null;
  }

  async function loadChart() {
    const m = S.modal;
    if (!m) return;
    document.querySelectorAll("#ranges button").forEach((b) => b.classList.toggle("on", b.dataset.days === m.days));
    document.querySelectorAll("#metric button").forEach((b) => b.classList.toggle("on", b.dataset.metric === m.metric));
    $("#chart").innerHTML = "";
    $("#chartMsg").hidden = false;
    $("#chartMsg").textContent = t("loading");
    try {
      const d = await getJSON(`/api/chart?id=${encodeURIComponent(m.coin.id)}&days=${m.days}&src=${m.coin.src || "pap"}`);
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
    $("#axL").textContent = t("ago")[m.days];
    $("#axR").textContent = t("now");

    const first = vals[0], last = vals[vals.length - 1];
    const change = ((last - first) / first) * 100;
    const c = m.coin;
    $("#mStats").innerHTML = [
      ["Market Cap", fmtBig(c.marketCap)],
      [t("vol"), fmtBig(c.volume)],
      [`${t("hi")} (${$(`#ranges button[data-days="${m.days}"]`).textContent})`, fmt(hi)],
      [`${t("lo")} (${$(`#ranges button[data-days="${m.days}"]`).textContent})`, fmt(lo)],
      [t("circ"), `${fmtNum(c.circulating)} ${esc(c.symbol)}`],
      ["Max Supply", c.max ? `${fmtNum(c.max)} (${pctOf(c).toFixed(1)}%)` : `∞ ${esc(t("noLimit"))}`],
      [`${$(`#ranges button[data-days="${m.days}"]`).textContent} %`, `<span class="${change >= 0 ? "up" : "down"}">${fmtPct(change)}</span>`],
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
    if (next !== S.cat || !S.data) { S.cat = next; S.q = ""; $("#search").value = ""; closeModal(); load(true); }
  }

  document.addEventListener("click", (e) => {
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
  $("#search").addEventListener("input", (e) => { S.q = e.target.value.trim().toLowerCase(); renderRows(); });
  window.addEventListener("hashchange", route);

  // Cusboonaysiin toos ah: 60-kii ilbiriqsi (kaliya marka bogga la eegayo)
  setInterval(() => { if (!document.hidden) load(false); }, REFRESH_MS);
  setInterval(() => { if (!document.hidden && S.cat !== "new") loadNewIds(); }, 10 * 60_000);

  applyTheme();
  applyLang();
  route();
  loadNewIds();
})();
