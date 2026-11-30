# Under1B

Web-ka crypto ee soo bandhiga **kaliya** coin-nada Max Supply-gooda ka hooseeyo **1 Bilyan**.
Xogta waxaa laga keenaa CoinGecko, server-kuna waa Cloudflare Pages (free).

## Qaab-dhismeedka faylasha

```
under1b/
├── public/              ← Bogga (waxa isticmaaluhu arko)
│   ├── index.html       ← Qaab-dhismeedka bogga
│   ├── styles.css       ← Midabada, Dark/Light mode
│   ├── app.js           ← Logic-ga: liiska, raadinta, chart-ka, luqadda
│   └── avatar.jpg       ← Sawirkaaga (footer)
├── functions/api/       ← Server-ka (Cloudflare Functions)
│   ├── coins.js         ← /api/coins?cat=layer-1  → coin-nada qaybta (< 1B)
│   ├── chart.js         ← /api/chart?id=bitcoin&days=7 → chart-ka coin-ka
│   └── new.js           ← /api/new → coin-nada cusub
└── lib/cg.js            ← Xeerka 1B, liiska qaybaha, kaydka (cache)
```

## Xeerka 1B (lib/cg.js → `classify`)

| Xaaladda | Natiijada |
|---|---|
| Max Supply < 1,000,000,000 | ✅ Liiska weyn |
| Max Supply = 1B ama ka badan | ❌ Weligood lama soo bandhigo |
| Max Supply ma jiro, laakiin total iyo circulating < 1B | ⚪ Qaybta "Xad ma leh" |
| Max Supply ma jiro, total ama circulating ≥ 1B | ❌ Lama soo bandhigo |

---

## Deploy: tallaabo-tallaabo

### Tallaabada 1: Hel CoinGecko API key (free)
1. Tag https://www.coingecko.com/en/api/pricing oo dooro **Demo (free)**.
2. Samee account, kadibna gal **Developer Dashboard** oo riix **+ Add New Key**.
3. Key-ga koobiyee (wuxuu ku bilaabmaa `CG-...`). Cidna ha la wadaagin.

### Tallaabada 2: Code-ka geli GitHub
1. Tag https://github.com/new oo samee repo cusub. Magaca u bixi `under1b`.
2. Riix **"uploading an existing file"**.
3. Zip-ka fur, kadibna **dhammaan faylasha iyo galalka ku jira** (`public`, `functions`, `lib`, `README.md`) jiid oo ku rid bogga.
4. Riix **Commit changes**.

### Tallaabada 3: Ku xir Cloudflare Pages
1. Gal https://dash.cloudflare.com, kadib tag **Workers & Pages**, riix **Create**, dooro tab-ka **Pages**, kadibna **Connect to Git**.
2. GitHub-kaaga ku xir, kadibna dooro repo-ga `under1b`.
3. Settings-ka u dhig sidan:
   - **Framework preset:** None
   - **Build command:** *(madhan ka tag)*
   - **Build output directory:** `public`
4. Furo **Environment variables**, kadibna ku dar:
   - `COINGECKO_API_KEY` = key-gaagii (dooro **Encrypt**)
5. Riix **Save and Deploy**. 1-2 daqiiqo kadib web-kaagu wuu noolaanayaa: `https://under1b.pages.dev`

### Tallaabada 4: Shid qaybta "Cusub" (KV)
1. Cloudflare-ka tag **Storage & Databases**, kadib **KV**, riix **Create**, magacana u bixi `under1b-kv`.
2. Tag Pages project-ka, kadib **Settings**, kadib **Bindings**, riix **Add**, dooro **KV namespace**:
   - **Variable name:** `UNDER1B_KV`
   - **KV namespace:** `under1b-kv`
3. Tag **Deployments** oo riix **Retry deployment**, si isbeddelku u dhaqan galo.

> Booqashada ugu horreysa, liiska coin-nada hadda jira ayaa la kaydiyaa. Kadib 6-dii saacba mar ayaa la eegaa coin cusub. Sidaas darteed qaybta "Cusub" waxay madhnaan doontaa ilaa coin cusub la helo.

### Tallaabada 5 (ikhtiyaari): Domain gaar ah
Pages project-ka tag **Custom domains**, riix **Set up a custom domain**, kadibna raac tilmaamaha.

---

## Isbeddel mustaqbalka
Fayl kasta oo aad GitHub ku beddesho, Cloudflare si toos ah ayuu u deploy-gareynayaa.

## Xadka CoinGecko free (muhiim)
- Demo plan-ku wuxuu bixiyaa **10,000 calls bishiiba** (qiyaastii ~330 maalintii).
- Server-ku xogta wuu kaydiyaa (`CACHE_SECONDS`, default 60). Sidaas darteed hal mar ayuu CoinGecko la hadlaa daqiiqaddii, qayb kasta, inta ugu badan, xataa haddii dad badan isku mar booqdaan.
- Haddii booqdayaashu bataan oo xadka la gaaro, ku dar Environment variable `CACHE_SECONDS` = `180` ama `300`.
- Shuruudda Demo plan-ka: waa in la qoraa "Data by CoinGecko". Taasi footer-ka way ku jirtaa.

Kani ma aha talo maaliyadeed.
