import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { gzipSync } from "node:zlib";

async function render(path = "/en") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      // A browser user agent: vinext streams metadata into the body for requests without one.
      headers: { accept: "text/html", host: "localhost", "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" },
    }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the English consultancy experience", async () => {
  const response = await render("/en");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>CBAM, CRA &amp; EU Readiness for Turkish Industry \| Ganrich<\/title>/i);
  assert.match(html, /Your EU buyer is asking\. Decide what to give, when and at what cost\./);
  assert.match(html, /other EU buyer rules: what to do, when and at what cost/);
  assert.match(html, /CBAM definitive regime/);
  assert.match(html, /Request a first review/);
  assert.match(html, /hrefLang="tr"/);
  assert.match(html, /\/og\/en\/home\.png/);
  assert.match(html, /rule-timeline/);
  assert.doesNotMatch(html, /\[EMAIL\]|\[LINKEDIN\]/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("server-renders localized Turkish content and metadata", async () => {
  const response = await render("/tr");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Ganrich Advisory \| Türk Sanayisi için AB Uyumu ve Strateji/);
  assert.match(html, /AB alıcınız soruyor\. Neyi, ne zaman ve ne kadara vereceğinizi netleştirelim\./);
  assert.match(html, /CBAM kesin rejimi/);
  assert.match(html, /Ön görüşme isteyin/);
  assert.match(html, /hrefLang="en"/);
  assert.match(html, /\/og\/tr\/home\.png/);
  assert.match(html, /<html lang="tr"/);
});

test("publishes the verified bilingual founder profile", async () => {
  const english = await render("/en/about");
  const englishHtml = await english.text();
  assert.match(englishHtml, /Ahmed Furkan Gul/);
  assert.match(englishHtml, /Founder, Ganrich Advisory/);
  assert.match(englishHtml, /Tay Group/);
  assert.match(englishHtml, /Assistant Professor at İstanbul Kent University/);
  assert.match(englishHtml, /https:\/\/www\.linkedin\.com\/in\/furkangul\//);
  assert.doesNotMatch(englishHtml, /\[FOUNDER NAME\]/);

  const turkish = await render("/tr/hakkimizda");
  const turkishHtml = await turkish.text();
  assert.match(turkishHtml, /Ahmed Furkan Gül/);
  assert.doesNotMatch(turkishHtml, /Furkan Gul\b/);
  assert.match(turkishHtml, /Kurucu, Ganrich Advisory/);
  assert.match(turkishHtml, /İstanbul Kent Üniversitesinde Dr\. Öğr\. Üyesi/);
});

test("server-renders the bilingual strategic intelligence routes", async () => {
  const routes = [
    ["/en/decision-lab", /EU Readiness Checks/, /See in two minutes where you stand on an EU rule/],
    ["/tr/karar-laboratuvari/karar-atlasi", /Karar Atlası/, /Karardan başlayın/],
    ["/en/decision-lab/decision-framer", /Decision Framer/, /What decision needs to be made/],
    ["/en/decision-lab/market-entry-compass", /Market Entry Compass/, /EDITABLE WEIGHTS/],
    ["/en/decision-lab/board-brief-builder", /Board Brief Builder/, /Write for the decision, not the archive/],
    ["/tr/karar-laboratuvari/yapay-zeka-deger-mercegi", /Yapay Zekâ Değer Merceği/, /Değer mantığını görünür kılın/],
    ["/en/decision-lab/changelog", /Decision Lab Changelog/, /Five live tools/],
    ["/en/insights/decision-quality-applied-ai", /Decision quality in the age of applied AI/, /24 July 2026/],
    ["/en/insights/transformation-activity-to-value", /From transformation activity to transformation value/, /A transformation becomes executable/],
    ["/en/insights/market-entry-sequence-of-commitments", /Market entry is a sequence of commitments/, /strongest entry strategies/],
    ["/en/insights/turkiye-gulf-capital-corridor", /The Türkiye–Gulf capital corridor/, /more institutional/],
    ["/en/insights/family-holdings-operating-model-transition", /Family holdings and the operating-model transition/, /implicit authority/],
    ["/en/insights/ai-value-mid-market-industrials", /Where AI creates measurable value in mid-market industrials/, /repeatable operating decision/],
    ["/tr/icgoruler/turkiye-korfez-sermaye-koridoru", /Türkiye–Körfez sermaye koridoru/, /daha kurumsal hâle geliyor/],
    ["/tr/icgoruler/aile-holdingleri-isletim-modeli-gecisi", /Aile holdingleri ve işletim modeli geçişi/, /örtük otoriteden açık karar haklarına/],
    ["/tr/icgoruler/orta-olcekli-sanayide-yapay-zeka-degeri", /Orta ölçekli sanayi şirketlerinde yapay zekâ/, /tekrarlanan bir işletim kararını/],
  ];

  for (const [path, title, marker] of routes) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title, path);
    assert.match(html, marker, path);
  }
});

test("publishes page-specific bilingual social cards", async () => {
  const [aboutResponse, articleResponse] = await Promise.all([
    render("/en/about"),
    render("/tr/icgoruler/orta-olcekli-sanayide-yapay-zeka-degeri"),
  ]);
  const [about, article] = await Promise.all([aboutResponse.text(), articleResponse.text()]);

  assert.match(about, /\/og\/en\/about\.png/);
  assert.match(article, /\/og\/tr\/article-orta-olcekli-sanayide-yapay-zeka-degeri\.png/);
  await Promise.all([
    access(new URL("../public/og/en/about.png", import.meta.url)),
    access(new URL("../public/og/tr/about.png", import.meta.url)),
    access(new URL("../public/og/en/article-decision-quality-applied-ai.png", import.meta.url)),
    access(new URL("../public/og/tr/article-orta-olcekli-sanayide-yapay-zeka-degeri.png", import.meta.url)),
    access(new URL("../public/og/en/boardBriefBuilder.png", import.meta.url)),
    access(new URL("../public/og/tr/aiValueLens.png", import.meta.url)),
    access(new URL("../public/og/en/categoryAppliedAi.png", import.meta.url)),
    access(new URL("../public/og/tr/categoryOperatingModel.png", import.meta.url)),
  ]);
});

test("every social card the calendar pages reference exists", async () => {
  for (const [path, card] of [
    ["/en/insights/eu-regulation-calendar", "/og/en/regulationCalendar.png"],
    ["/tr/icgoruler/ab-mevzuat-takvimi", "/og/tr/regulationCalendar.png"],
  ]) {
    const html = await (await render(path)).text();
    assert.ok(html.includes(card), `${path} references ${card}`);
    await access(new URL(`../public${card}`, import.meta.url));
  }
});

test("renders bilingual engagement, sample, and decision-note journeys", async () => {
  const paths=["/en/expertise/market-entry","/en/expertise/operating-model","/en/sample-work","/en/insights/entry-model-choice","/en/insights/founder-decision-rights","/en/insights/ai-pilot-or-process","/en/insights/transformation-value-review","/tr/uzmanlik/pazara-giris","/tr/uzmanlik/isletim-modeli","/tr/ornek-calismalar","/tr/icgoruler/pazara-giris-modeli","/tr/icgoruler/kurucu-karar-haklari","/tr/icgoruler/yapay-zeka-pilotu-ve-surec","/tr/icgoruler/donusum-deger-takibi"];
  for(const path of paths){const response=await render(path);assert.equal(response.status,200,path);const html=await response.text();assert.match(html,/rel="canonical"/);assert.match(html,/hrefLang="tr"/);assert.doesNotMatch(html,/href="[^"]*undefined/);}
  const contact=await (await render("/en/contact")).text();
  assert.match(contact,/What are you deciding/);assert.match(contact,/optional/);
});

test("keeps core interactions keyboard-operable and marketing JavaScript within budget", async () => {
  const [response, site, intelligence, shell, privacy, controls, css] = await Promise.all([
    render("/en"),
    readFile(new URL("../app/site.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/intelligence.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/intelligence-shell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/privacy-center.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/privacy-controls.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const html = await response.text();
  const assets = [...new Set(html.match(/\/assets\/[^"' ]+\.js/g) ?? [])];
  const assetSources = await Promise.all(assets.map((asset) => readFile(new URL(`../dist/client${asset}`, import.meta.url))));
  const compressedBytes = assetSources.reduce((total, source) => total + gzipSync(source).byteLength, 0);

  assert.match(html, /href="\/en\/solutions#strategy"/);
  assert.match(html, /aria-expanded="false"/);


  assert.match(shell, /role="dialog" aria-modal="true" aria-labelledby="briefing-tray-title"/);
  assert.doesNotMatch(shell, /ganrich-command/); // the header search palette was removed in Wave 1
  assert.match(site, /lazy\(\(\) => import\("\.\/intelligence"\)/);
  assert.match(intelligence, /event\.key === "ArrowRight"/);
  assert.match(controls, /event\.key === "Escape"/);
  assert.match(privacy, /mergedTrustParts/);
  assert.match(css, /min-height: 44px/);
  // 157 KB since solutions batch 3 added five programmes to the client-side catalogue (156053 bytes in the
  // cloud container). Gzip output differs by a few hundred bytes between machines (the Mac measures about
  // 400 B more), so the budget keeps a little headroom.
  assert.ok(compressedBytes <= 157 * 1024, `Marketing JavaScript is ${compressedBytes} gzip bytes; budget is ${157 * 1024}`);
});

test("publishes production-safe bilingual SEO, taxonomy, feeds, and discovery files", async () => {
  const [articleResponse, categoryResponse, turkishCategoryResponse, feedResponse, turkishFeedResponse, sitemapResponse, reportSitemapResponse, robotsResponse] = await Promise.all([
    render("/en/insights/decision-quality-applied-ai"),
    render("/en/insights/category/applied-ai"),
    render("/tr/icgoruler/kategori/isletim-modeli"),
    render("/en/feed.xml"),
    render("/tr/feed.xml"),
    render("/sitemap.xml"),
    render("/reports-sitemap.xml"),
    render("/robots.txt"),
  ]);
  const [article, category, turkishCategory, feed, turkishFeed, sitemap, reportSitemap, robots] = await Promise.all([
    articleResponse.text(),
    categoryResponse.text(),
    turkishCategoryResponse.text(),
    feedResponse.text(),
    turkishFeedResponse.text(),
    sitemapResponse.text(),
    reportSitemapResponse.text(),
    robotsResponse.text(),
  ]);

  // Category pages are folded into the technical-notes library with the strategy filter.
  for (const [response, target] of [[categoryResponse, /\/en\/insights#strategy$/], [turkishCategoryResponse, /\/tr\/icgoruler#strategy$/]]) {
    assert.ok([301, 307, 308].includes(response.status), `category status ${response.status}`);
    assert.match(response.headers.get("location") ?? "", target);
  }
  void category; void turkishCategory;
  assert.match(article, /rel="canonical" href="https:\/\/ganrichadvisory\.com\/en\/insights\/decision-quality-applied-ai"/);
  assert.match(article, /rel="alternate" type="application\/rss\+xml" href="https:\/\/ganrichadvisory\.com\/en\/feed\.xml"/);
  assert.match(article, /"@type":"Article"/);
  assert.match(article, /"@type":"BreadcrumbList"/);
  assert.match(article, /"@type":"Person"/);
  assert.match(article, /"Organization","ProfessionalService"/);
  assert.doesNotMatch(article, /localhost:3000/);
  assert.match(feedResponse.headers.get("content-type") ?? "", /^application\/rss\+xml/);
  assert.match(feed, /<title>Ganrich Advisory Insights<\/title>/);
  assert.match(feed, /decision-quality-applied-ai/);
  assert.match(turkishFeed, /<title>Ganrich Advisory İçgörüler<\/title>/);
  assert.doesNotMatch(sitemap, /\/insights\/category\//);
  assert.match(sitemap, /https:\/\/ganrichadvisory\.com\/en\/insights\/decision-quality-applied-ai/);
  assert.match(sitemap, /hreflang="tr"/);
  assert.doesNotMatch(sitemap, /localhost/);
  assert.equal(reportSitemapResponse.status, 200);
  assert.match(reportSitemapResponse.headers.get("content-type") ?? "", /^application\/xml/);
  assert.match(reportSitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(robots, /Allow: \/api\/pdf-insights\/\*\/document/);
  assert.match(robots, /Sitemap: https:\/\/ganrichadvisory\.com\/sitemap\.xml/);
  assert.match(robots, /Sitemap: https:\/\/ganrichadvisory\.com\/reports-sitemap\.xml/);
});

test("keeps principal internal links inside the published route inventory", async () => {
  const [sitemapResponse, ...pageResponses] = await Promise.all([
    render("/sitemap.xml"),
    render("/en"),
    render("/en/insights"),
    render("/en/decision-lab"),
    render("/tr"),
    render("/tr/icgoruler"),
    render("/tr/karar-laboratuvari"),
  ]);
  const sitemap = await sitemapResponse.text();
  const sitemapPaths = new Set([...sitemap.matchAll(/<loc>(https:\/\/ganrichadvisory\.com[^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname));
  assert.ok(sitemapPaths.size > 40, `Expected a substantial route inventory, found ${sitemapPaths.size}`);
  assert.equal(sitemapPaths.size, [...sitemap.matchAll(/<loc>/g)].length, "Sitemap must not contain duplicate canonical locations");

  for (const response of pageResponses) {
    const html = await response.text();
    const internalLinks = [...html.matchAll(/href="(\/[^"#]+)(?:#[^"]*)?"/g)]
      .map(match => match[1].replace(/&amp;/g, "&").split("?")[0])
      // Whitepaper pages come from D1 and are listed in reports-sitemap.xml, not the static sitemap.
      // Category pages are linked for browsing but are noindex, so they are left out of the sitemap.
      .filter(path => !path.endsWith("/feed.xml") && !path.startsWith("/assets/") && !path.startsWith("/_next/") && !/\.(png|ico|svg|webmanifest)$/.test(path) && !/^\/(en\/insights\/report|tr\/icgoruler\/rapor)\//.test(path) && !/^\/(en\/insights\/category|tr\/icgoruler\/kategori)\//.test(path));
    for (const path of internalLinks) {
      assert.ok(sitemapPaths.has(path), `Internal link ${path} is absent from the canonical route inventory`);
    }
  }
});

test("makes insight search functional and governs dynamic PDF report discovery", async () => {
  const [siteSource, reportSource, englishRoute, turkishRoute, css] = await Promise.all([
    readFile(new URL("../app/technical-notes.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/pdf-insight-pages.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/[lang]/insights/report/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/[lang]/icgoruler/rapor/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(siteSource, /const \[query, setQuery\] = useState\(""\)/);
  assert.match(siteSource, /toLocaleLowerCase\(locale\)\.includes\(q\)/);
  assert.match(siteSource, /No note matches this search\./);
  assert.match(siteSource, /Bu aramayla eşleşen bir not yok\./);
  assert.doesNotMatch(css, /\.newsletter\b/);
  assert.match(reportSource, /export async function pdfReportMetadata/);
  assert.match(reportSource, /robots: published \?/);
  assert.match(reportSource, /"@type": "Report"/);
  assert.match(reportSource, /const cover = reportCover\(insight\.slug\)/);
  assert.match(reportSource, /image: absoluteUrl\(cover\)/);
  assert.match(reportSource, /"@type": "BreadcrumbList"/);
  assert.match(reportSource, /insight\.gatingModel !== "private"/);
  assert.match(englishRoute, /pdfReportMetadata\("en", slug\)/);
  assert.match(turkishRoute, /pdfReportMetadata\("tr", slug\)/);
});

test("adds restrained baseline security and indexing headers", async () => {
  const [pageResponse, apiResponse] = await Promise.all([render("/en"), render("/api/analytics")]);

  assert.equal(pageResponse.headers.get("x-content-type-options"), "nosniff");
  assert.equal(pageResponse.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(pageResponse.headers.get("permissions-policy") ?? "", /camera=\(\)/);
  assert.equal(pageResponse.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains");
  assert.equal(pageResponse.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.match(pageResponse.headers.get("content-security-policy") ?? "", /frame-ancestors 'self'/);
  assert.equal(apiResponse.headers.get("x-robots-tag"), "noindex, nofollow");
});

test("returns a true house-voice 404 and keeps analytics disabled by default", async () => {
  const [missingResponse, analyticsResponse, analyticsSource, endpointSource, errorSource] = await Promise.all([
    render("/en/address-that-does-not-exist"),
    render("/api/analytics"),
    readFile(new URL("../app/analytics.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/analytics/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/error.tsx", import.meta.url), "utf8"),
  ]);
  const missing = await missingResponse.text();

  assert.equal(missingResponse.status, 404);
  assert.match(missing, /The page is not here\./);
  assert.match(missing, /Bu sayfa burada değil\./);
  assert.match(missing, /(?:name="robots" content="noindex"|content="noindex" name="robots")/);
  assert.equal(analyticsResponse.status, 405);
  assert.match(analyticsSource, /NEXT_PUBLIC_ANALYTICS_MODE === "cookieless"/);
  assert.match(analyticsSource, /preference\.analytics === true/);
  assert.match(endpointSource, /NEXT_PUBLIC_ANALYTICS_MODE !== "cookieless"/);
  assert.match(endpointSource, /payload\.path\.slice\(0, 300\)/);
  assert.match(errorSource, /No decision should depend on a broken interface/);
});

test("publishes a restrained bilingual privacy and trust center", async () => {
  const routes = [
    ["/en/privacy", /Privacy, explained in plain language\./, /transmitted securely and stored/],
    ["/en/privacy", /id="cookies"[\s\S]*deliberately small technology footprint/, /Analytics cookies, advertising/],
    ["/en/privacy", /id="rights"[\s\S]*Your data rights, through a secure channel\./, /Do not send identity documents/],
    ["/tr/kvkk-aydinlatma-metni", /Türkiye veri koruma bilgilendirmesi\./, /Aydınlatma/],
    ["/en/legal", /id="ai"[\s\S]*AI assists the work/, /Decision Lab tools run in the visitor’s browser/],
    ["/en/cookie-preferences", /Cookie preferences/, /Functional preferences/],
  ];

  for (const [path, title, marker] of routes) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title, path);
    assert.match(html, marker, path);
    assert.doesNotMatch(html, /\[(?:QUALIFIED|CONTROLLER|EMAIL|ADDRESS|KEP|VENDOR|RETENTION)[^\]]*\]/i, path);
  }
});

test("keeps notice, optional consent, and secure inquiry handling separate", async () => {
  const [contactResponse, briefingResponse, privacySource, inquiryApi, schema, migration] = await Promise.all([
    render("/en/contact"),
    render("/en/private-executive-briefing"),
    readFile(new URL("../app/privacy-center.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/inquiries/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0001_lonely_sauron.sql", import.meta.url), "utf8"),
  ]);
  const contact = await contactResponse.text();

  assert.match(contact, /stored securely to review and respond/);
  assert.match(contact, /I have read the privacy notice/);
  // The private briefing request now uses the one contact form, with the briefing topic preselected.
  assert.ok([301, 307, 308].includes(briefingResponse.status), `briefing status ${briefingResponse.status}`);
  assert.match(briefingResponse.headers.get("location") ?? "", /\/en\/contact\?service=briefing$/);
  assert.match(privacySource, /Accept optional/);
  assert.match(privacySource, /Essential only/);
  assert.match(privacySource, /Manage choices/);
  assert.match(privacySource, /analytics: false/);
  assert.match(privacySource, /marketing: false/);
  assert.match(inquiryApi, /request_fingerprint/);
  assert.match(inquiryApi, /privacyAcknowledged/);
  assert.match(schema, /export const inquiries/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS `inquiries`/);
  assert.match(migration, /CREATE INDEX IF NOT EXISTS `inquiries_created_at_idx`/);
});

test("includes the governed PDF insight ingestion system", async () => {
  const [hosting, schema, studio, api, documentRoute, system, migration] = await Promise.all([
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/pdf-insights.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/pdf-insights/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/pdf-insights/[id]/document/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../docs/PDF-INSIGHT-SYSTEM.md", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0000_volatile_skin.sql", import.meta.url), "utf8"),
  ]);

  assert.match(hosting, /"d1": "DB"/);
  assert.match(hosting, /"r2": "DOCUMENTS"/);
  assert.match(schema, /pdfInsightVersions/);
  assert.match(studio, /The PDF is the authority/);
  assert.match(studio, /Approved for AI-assisted retrieval/);
  assert.match(api, /SHA-256/);
  assert.match(api, /Publication requires a title, thesis/);
  assert.match(documentRoute, /content-disposition/);
  assert.match(documentRoute, /record\.gating_model === "fully_ungated"/);
  assert.match(studio, /The source document is shared on request\./);
  assert.match(studio, /Karar bağlamını paylaşın\./);
  assert.match(system, /No representative PDF accompanied/);
  assert.match(migration, /CREATE TABLE `pdf_insights`/);
});

test("prepares governed report syndication and an explicit production sign-off gate", async () => {
  const [rss, rootFeed, localizedFeed, preflight, packageJson, signOff, operations] = await Promise.all([
    readFile(new URL("../app/rss.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/feed.xml/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/[lang]/feed.xml/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../scripts/release-preflight.mjs", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../docs/archive/RELEASE-SIGN-OFF.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/archive/RELEASE-OPERATIONS.md", import.meta.url), "utf8"),
  ]);

  assert.match(rss, /listPdfInsights\(\{ status: "published", language: lang \}\)/);
  assert.match(rss, /report\.gatingModel !== "private"/);
  assert.match(rss, /report\.shortSummary \|\| report\.executiveThesis/);
  assert.match(rss, /\.catch\(\(\) => \[\]\)/);
  assert.match(rootFeed, /await renderInsightFeed\("en"\)/);
  assert.match(localizedFeed, /await renderInsightFeed/);
  assert.match(preflight, /Prospect-facing placeholder audit is clean/);
  assert.match(preflight, /Build is not older than source/);
  assert.match(packageJson, /"release:preflight": "node scripts\/release-preflight\.mjs"/);
  assert.match(signOff, /This record is intentionally unsigned/);
  assert.match(signOff, /Public deployment of the named candidate version explicitly approved/);
  assert.match(operations, /No new prospect-facing interface copy is introduced/);
});

test("removes starter-only infrastructure and keeps production system assets", async () => {
  const [page, layout, packageJson, system, intelligenceSystem] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../docs/SITE-SYSTEM.md", import.meta.url), "utf8"),
    readFile(new URL("../docs/STRATEGIC-INTELLIGENCE-SYSTEM.md", import.meta.url), "utf8"),
  ]);

  assert.match(page, /redirect\("\/en"\)/);
  assert.match(layout, /Ganrich Advisory/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(system, /Draft → Review → Translation Review → Approved → Published/);
  assert.match(intelligenceSystem, /Decision Atlas/);
  assert.match(intelligenceSystem, /Responsible AI/);
  await access(new URL("../public/og.png", import.meta.url));
  await assert.rejects(access(new URL("../app/_sites-preview", import.meta.url)));
});

test("returns 404 for paths outside the /en and /tr trees", async () => {
  const response = await render("/missing-page");
  assert.equal(response.status, 404);
  const english = await render("/en");
  assert.equal(english.status, 200);
});

test("publishes the solutions programmes in both languages without prices or durations", async () => {
  const { routeMap } = await import("../app/content.ts").catch(() => ({ routeMap: null }));
  const paths = ["/en/solutions", "/tr/cozumler", "/en/solutions/cbam-data-readiness", "/en/solutions/cra-incident-readiness", "/tr/cozumler/cbam-veri-hazirligi", "/tr/cozumler/turkiye-ets-hazirligi"];
  for (const path of paths) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /rel="canonical"/, path);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\d+\s?(weeks?|months?|hafta|ay)\b/i, `${path} must not show prices or durations`);
  }
  const hub = await (await render("/en/solutions")).text();
  for (const title of ["CBAM Data Readiness", "CRA Incident Readiness", "Supplier Sustainability Data", "Türkiye ETS Readiness"]) assert.match(hub, new RegExp(title));
  const home = await (await render("/en")).text();
  assert.match(home, /href="\/en\/solutions"/);
  // Batch 2 (October 2026): each new programme renders in both languages and links its own whitepaper.
  const batch2 = [
    ["/en/solutions/machinery-regulation-transition", "/tr/cozumler/makine-tuzugune-gecis", "machinery-regulation-no-transition-26659c0f", "makine-tuzugu-gecis-suresi-yok-6cec1c86"],
    ["/en/solutions/eu-packaging-compliance", "/tr/cozumler/ab-ambalaj-uyumu", "ppwr-packaging-file-7d6aa9bd", "ppwr-ambalaj-dosyasi-65f6be90"],
    ["/en/solutions/battery-passport-readiness", "/tr/cozumler/batarya-pasaportu-hazirligi", "battery-passport-data-supply-chain-9f541303", "batarya-pasaportu-veri-zinciri-11d198db"],
    ["/en/solutions/forced-labour-supply-chain-evidence", "/tr/cozumler/zorla-calistirma-tedarik-kaniti", "forced-labour-proof-not-policy-a099a490", "zorla-calistirma-politika-degil-kanit-492125d0"],
    ["/en/solutions/turkiye-ets-readiness", "/tr/cozumler/turkiye-ets-hazirligi", "turkiye-ets-monitoring-before-money-d75e501c", "turkiye-ets-paradan-once-olcum-000f6369"],
  ];
  // Batch 3 (October 2026): five more EU market-access programmes with their own whitepapers.
  batch2.push(
    ["/en/solutions/construction-products-transition", "/tr/cozumler/yapi-urunlerinde-gecis", "construction-products-family-by-family-d0de592d", "yapi-urunleri-aile-aile-gecis-69b43613"],
    ["/en/solutions/textile-ecodesign-readiness", "/tr/cozumler/tekstilde-ekotasarim-hazirligi", "espr-textiles-after-destruction-ban-22b37a1c", "espr-tekstil-imha-yasagindan-sonra-9b18a3aa"],
    ["/en/solutions/nis2-supplier-security", "/tr/cozumler/nis2-tedarikci-guvenligi", "nis2-supplier-security-evidence-ea4bc3b0", "nis2-tedarikci-guvenligi-kaniti-afa3e63f"],
    ["/en/solutions/eu-mdr-portfolio-transition", "/tr/cozumler/ab-mdr-portfoy-gecisi", "eu-mdr-two-deadlines-database-5c93bf77", "ab-mdr-iki-son-tarih-9abc973b"],
    ["/en/solutions/supplier-sustainability-data", "/tr/cozumler/tedarikci-surdurulebilirlik-verisi", "supplier-sustainability-data-after-omnibus-97a36c53", "tedarikci-surdurulebilirlik-verisi-omnibus-82382d59"],
  );
  for (const [enPath, trPath, enSlug, trSlug] of batch2) {
    for (const [path, slug] of [[enPath, enSlug], [trPath, trSlug]]) {
      const response = await render(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.match(html, new RegExp(slug), `${path} links its whitepaper`);
      const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
      assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\d+\s?(weeks?|months?|hafta|ay)\b/i, `${path} must not show prices or durations`);
    }
  }
  if (routeMap) assert.equal(Object.keys(routeMap.en).filter(key => key.startsWith("solution")).length, Object.keys(routeMap.tr).filter(key => key.startsWith("solution")).length);
});

test("hides the traffic dashboard from anyone who is not a verified editor", async () => {
  for (const path of ["/en/insights/pdf-studio/analytics", "/tr/icgoruler/pdf-studyosu/analitik"]) {
    const response = await render(path);
    assert.equal(response.status, 404, `${path} must not be public`);
    assert.doesNotMatch(await response.text(), /Traffic and analysis|Trafik ve analiz/);
  }
});

test("gives search engines and AI assistants tags, structured data, llms.txt and crawler rules", async () => {
  const [solution, hub, service, home, llms, llmsFull, robots, sitemap] = await Promise.all([
    render("/en/solutions/cbam-data-readiness").then(r => r.text()),
    render("/tr/cozumler").then(r => r.text()),
    render("/en/expertise/market-entry").then(r => r.text()),
    render("/en").then(r => r.text()),
    render("/llms.txt"),
    render("/llms-full.txt"),
    render("/robots.txt").then(r => r.text()),
    render("/sitemap.xml").then(r => r.text()),
  ]);
  const graph = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1].replace(/\\u003c/g, "<"))["@graph"];
  const types = html => graph(html).map(node => [].concat(node["@type"]).join(","));

  // Tags are visible on the page, in the keywords meta and on the hub's flagship cards.
  assert.match(solution, /class="solution-tags"/);
  assert.match(solution, /<li>CBAM<\/li>/);
  assert.match(solution, /name="keywords" content="CBAM,/);
  assert.match(hub, /Çoğu müşterinin başladığı yer/);
  assert.match(hub, /class="solution-tags"/);

  // Structured data describes the organisation, the site, the page and the offer.
  for (const type of ["Organization,ProfessionalService", "WebSite", "WebPage", "BreadcrumbList", "Service", "FAQPage"]) assert.ok(types(solution).includes(type), `solution page lacks ${type}`);
  const org = graph(home).find(node => node["@id"] === "https://ganrichadvisory.com/#organization");
  assert.equal(org.email, "furkangul@ganrichadvisory.com");
  assert.ok(org.sameAs.includes("https://www.linkedin.com/company/135278307/"));
  assert.equal(org.hasOfferCatalog.itemListElement.length, 24); // 16 programmes (5 retired on 22 Nov 2026), 2 strategy services, 5 service models and AI Decisions
  assert.ok(types(hub).includes("ItemList") && types(hub).includes("CollectionPage"));
  assert.ok(types(service).includes("Service"));
  const crumbs = graph(solution).find(node => node["@type"] === "BreadcrumbList").itemListElement.map(item => item.name);
  assert.deepEqual(crumbs, ["Home", "Solutions", "CBAM Data Readiness"]);
  assert.match(solution, /\/og\/en\/solutionCbam\.png/);
  assert.doesNotMatch(JSON.stringify(graph(solution)), /"price"|priceCurrency/);

  // llms.txt and llms-full.txt are plain Markdown maps of the public site.
  assert.equal(llms.status, 200);
  assert.match(llms.headers.get("content-type") ?? "", /^text\/plain/);
  const llmsText = await llms.text();
  assert.match(llmsText, /^# Ganrich Advisory\n\n> /);
  assert.match(llmsText, /\[CBAM Data Readiness\]\(https:\/\/ganrichadvisory\.com\/en\/solutions\/cbam-data-readiness\)/);
  assert.match(llmsText, /\[SKDM \(CBAM\) Veri Hazırlığı\]\(https:\/\/ganrichadvisory\.com\/tr\/cozumler\/cbam-veri-hazirligi\)/);
  assert.doesNotMatch(llmsText, /pdf-studio|\/api\//);
  const fullText = await llmsFull.text();
  assert.equal(llmsFull.status, 200);
  assert.match(fullText, /### CBAM Data Readiness/);
  assert.match(fullText, /Scope and boundaries:/);

  // AI search crawlers get explicit groups; private paths stay closed to everyone.
  for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) assert.match(robots, new RegExp(`User-Agent: ${bot}`, "i"));
  assert.equal((robots.match(/Disallow: \/en\/insights\/pdf-studio/g) ?? []).length, 2);
  assert.match(sitemap, /<loc>https:\/\/ganrichadvisory\.com\/en\/solutions\/cbam-data-readiness<\/loc>[\s\S]*?<priority>0\.8<\/priority>/);
});

test("homepage whitepapers match the solutions catalogue", async () => {
  // Read the sources as text: the homepage copy is duplicated to stay inside its JS budget.
  const [home, catalogue] = await Promise.all([
    readFile(new URL("../app/home-content.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/solutions-content.ts", import.meta.url), "utf8"),
  ]);
  const entries = [...home.matchAll(/key: "(\w+)", title: "([^"]+)", slug: "([^"]+)"/g)];
  assert.equal(entries.length, 4); // the Order Desk paper left the homepage with its programme (22 Nov 2026)
  for (const [, key, title, slug] of entries) {
    const line = catalogue.split("\n").find(l => l.includes(`key: '${key}'`) && l.includes(`slug: '${slug}'`));
    assert.ok(line, `${key} ${slug} is in solutions-content.ts`);
    assert.ok(line.includes(`paper: { title: '${title}'`), `${slug} title matches`);
  }
});

test("retired pages redirect to the simplified paths", async () => {
  for (const [path, target] of [["/en/expertise", /\/en\/solutions#strategy$/], ["/tr/uzmanlik", /\/tr\/cozumler#strategy$/], ["/en/markets", /\/en\/solutions#strategy$/], ["/tr/cografyalar", /\/tr\/cozumler#strategy$/], ["/en/private-executive-briefing", /\/en\/contact\?service=briefing$/]]) {
    const response = await render(path);
    assert.ok([301, 307, 308].includes(response.status), `${path} status ${response.status}`);
    assert.match(response.headers.get("location") ?? "", target, path);
  }
});

test("publishes the CBAM readiness check in both languages and links it from the CBAM programme", async () => {
  for (const [path, title] of [["/en/decision-lab/cbam-readiness-check", /CBAM Readiness Check \| Ganrich Advisory/], ["/tr/karar-laboratuvari/cbam-hazirlik-testi", /SKDM \(CBAM\) Hazırlık Testi \| Ganrich Advisory/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, /rel="canonical"/);
  }
  assert.match(await (await render("/en/solutions/cbam-data-readiness")).text(), /href="\/en\/decision-lab\/cbam-readiness-check"/);
  assert.match(await (await render("/tr/karar-laboratuvari")).text(), /SKDM \(CBAM\) Hazırlık Testi/);
});

test("publishes the CRA readiness check in both languages and links it from the CRA programme", async () => {
  for (const [path, title] of [["/en/decision-lab/cra-readiness-check", /CRA Readiness Check \| Ganrich Advisory/], ["/tr/karar-laboratuvari/cra-hazirlik-testi", /CRA Hazırlık Testi \| Ganrich Advisory/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, /rel="canonical"/);
  }
  assert.match(await (await render("/en/solutions/cra-incident-readiness")).text(), /href="\/en\/decision-lab\/cra-readiness-check"/);
  assert.match(await (await render("/tr/cozumler/cra-olay-hazirligi")).text(), /href="\/tr\/karar-laboratuvari\/cra-hazirlik-testi"/);
  assert.match(await (await render("/en/decision-lab")).text(), /CRA Readiness Check/);
});

test("publishes the EUDR readiness check in both languages and links it from the EUDR programme", async () => {
  for (const [path, title] of [["/en/decision-lab/eudr-readiness-check", /EUDR Readiness Check \| Ganrich Advisory/], ["/tr/karar-laboratuvari/eudr-hazirlik-testi", /EUDR Hazırlık Testi \| Ganrich Advisory/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, /rel="canonical"/);
  }
  assert.match(await (await render("/en/solutions/eudr-traceability")).text(), /href="\/en\/decision-lab\/eudr-readiness-check"/);
  assert.match(await (await render("/tr/cozumler/eudr-izlenebilirlik")).text(), /href="\/tr\/karar-laboratuvari\/eudr-hazirlik-testi"/);
  assert.match(await (await render("/tr/karar-laboratuvari")).text(), /EUDR Hazırlık Testi/);
});

test("publishes the regulation newsletter page in both languages and offers sign-up on EU programmes", async () => {
  for (const [path, title] of [["/en/insights/regulation-updates", /Regulation Updates \| Ganrich Advisory/], ["/tr/icgoruler/mevzuat-bulteni", /Mevzuat Bülteni \| Ganrich Advisory/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, /rel="canonical"/);
  }
  const eu = await (await render("/tr/cozumler/eudr-izlenebilirlik")).text();
  assert.match(eu, /Pazar Notu.{0,8}nu e-postayla alın/);
  // The list is weekly now; the old "only when something changes" promise must not come back.
  const tr = await (await render("/tr/icgoruler/mevzuat-bulteni")).text();
  assert.match(tr, /her Pazar 08:00/);
  assert.doesNotMatch(tr, /Yalnızca bilinmeye değer bir gelişme olduğunda/);
  const en = await (await render("/en/insights/regulation-updates")).text();
  assert.match(en, /every Sunday at 08:00 Istanbul time/);
  assert.doesNotMatch(en, /Sent only when there is something worth knowing/);
  assert.match(await (await render("/en")).text(), /href="\/en\/insights\/regulation-updates"/);
  assert.match(await (await render("/tr/gizlilik")).text(), /E-postayla mevzuat bülteni/);
});

test("keeps the Opportunity Studio showcase reachable but unlinked and noindex, and the Order Desk makes no build claim", async () => {
  for (const [path, products] of [["/en/opportunity-studio", /Five working tools behind our programmes/], ["/tr/opportunity-studio", /Programlarımızın arkasındaki beş çalışma aracı/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /Opportunity Studio(: Beş Çalışma Aracı)? \| Ganrich Advisory/);
    assert.match(html, products);
    for (const name of ["Carbon Ledger", "Order Pilot", "Signal Room", "Access Studio", "Border Atlas"]) assert.match(html, new RegExp(name));
    assert.match(html, /\?service=studio/);
    assert.doesNotMatch(html, /studio\.ganrichadvisory\.com/);
  }
  // Since the AI positioning brief (4 Nov 2026) the showcase stays reachable but is noindex and unlinked:
  // Ganrich does not build or run AI for clients.
  assert.match(await (await render("/en/opportunity-studio")).text(), /name="robots" content="noindex/);
  for (const path of ["/en/solutions", "/tr/cozumler", "/en/solutions/cbam-data-readiness", "/tr/cozumler/yapay-zeka-siparis-masasi", "/en/contact"]) {
    assert.doesNotMatch(await (await render(path)).text(), /href="\/(en|tr)\/opportunity-studio|value="studio"/, `${path} links the Studio`);
  }
  assert.doesNotMatch(await (await render("/sitemap.xml")).text(), /opportunity-studio/);
  // The Order Desk programme was retired on 22 Nov 2026; its address answers 410 Gone since 14 Dec 2026.
  const desk = await render("/en/solutions/ai-order-desk-assistant");
  assert.equal(desk.status, 410);
  await access(new URL("../public/studio/carbon-en.webp", import.meta.url));
});

test("gives each trust page its own title and keeps the offer catalogue to home and solutions", async () => {
  const paths = ["/en/privacy", "/en/legal", "/tr/kvkk-aydinlatma-metni", "/tr/gizlilik", "/tr/yasal-bilgilendirme"];
  const pages = await Promise.all(paths.map(path => render(path).then(response => response.text())));
  const titles = pages.map(page => page.match(/<title>([^<]*)<\/title>/)?.[1]);
  assert.equal(new Set(titles).size, paths.length);
  assert.match(pages[2], /<title>KVKK Aydınlatma Metni \| Ganrich Advisory<\/title>/);
  const [home, about] = await Promise.all([render("/en"), render("/en/about")].map(p => p.then(response => response.text())));
  assert.match(home, /"OfferCatalog"/);
  assert.doesNotMatch(about, /"OfferCatalog"/);
  assert.doesNotMatch(home, /name="keywords"/);
});

test("names the data controller and states purposes, transfers, retention and how to apply", async () => {
  const [kvkk, privacy, rights, vendors] = await Promise.all(["/tr/kvkk-aydinlatma-metni", "/en/privacy", "/tr/gizlilik", "/en/privacy"].map(path => render(path).then(response => response.text())));
  for (const page of [kvkk, privacy, rights]) {
    assert.match(page, /Ahmed Furkan Gül/);
    assert.match(page, /furkangul@ganrichadvisory\.com/);
  }
  assert.match(kvkk, /m\. 5\/2-c/);
  assert.match(kvkk, /yurt dışına aktarılmaktadır/);
  assert.match(kvkk, /30 gün içinde/);
  assert.match(privacy, /24 months from receipt/);
  assert.match(vendors, /Cloudflare, Inc\./);
  assert.doesNotMatch(kvkk + privacy + rights + vendors, /Publication gate|Yayın kapısı|not yet published|henüz yayımlanmamaktadır/);
});

test("Turkish pages spell the founder's name Gül and English pages keep Gul", async () => {
  const about = await readFile(new URL("../app/marketing-pages.tsx", import.meta.url), "utf8");
  assert.match(about, /isEn \? "Ahmed Furkan Gul" : "Ahmed Furkan Gül"/);
  const data = await readFile(new URL("../app/structured-data.ts", import.meta.url), "utf8");
  assert.match(data, /lang === "tr" \? "Ahmed Furkan Gül" : "Ahmed Furkan Gul"/);
  const insights = await readFile(new URL("../app/phase-two-insights.ts", import.meta.url), "utf8");
  assert.match(insights, /author: "Ahmed Furkan Gül"/);
  const banner = await readFile(new URL("../app/privacy-controls.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(banner, /Gösterişsiz/);
});

test("folds the trust pages into privacy, KVKK and legal, and redirects the old addresses to their sections", async () => {
  const cases = [
    ["/en/privacy-center", "/en/privacy"], ["/tr/gizlilik-merkezi", "/tr/gizlilik"],
    ["/en/cookies", "/en/privacy#cookies"], ["/en/vendors", "/en/privacy#providers"], ["/en/data-rights", "/en/privacy#rights"],
    ["/tr/ilgili-kisi-basvurusu", "/tr/gizlilik#rights"], ["/en/policy-updates", "/en/privacy#changes"],
    ["/en/terms", "/en/legal#terms"], ["/tr/kullanim-kosullari", "/tr/yasal-bilgilendirme#terms"], ["/en/ai-transparency", "/en/legal#ai"],
  ];
  for (const [path, target] of cases) {
    const response = await render(path);
    assert.ok([301, 307, 308].includes(response.status), `${path} status ${response.status}`);
    assert.ok((response.headers.get("location") ?? "").endsWith(target), `${path} -> ${response.headers.get("location")}`);
  }
  const privacy = await (await render("/en/privacy")).text();
  for (const id of ["cookies", "providers", "rights", "changes"]) assert.match(privacy, new RegExp(`id="${id}"`));
  const sitemap = await (await render("/sitemap.xml")).text();
  assert.doesNotMatch(sitemap, /privacy-center|\/en\/cookies<|data-rights|ai-transparency|\/en\/terms<|policy-updates|\/en\/vendors</);
});

test("turns the Decision Lab into a readiness-check hub without the generic decision tools", async () => {
  const [en, tr] = await Promise.all(["/en/decision-lab", "/tr/karar-laboratuvari"].map(path => render(path).then(response => response.text())));
  for (const href of ["/en/decision-lab/cbam-readiness-check", "/en/decision-lab/cra-readiness-check", "/en/decision-lab/eudr-readiness-check"]) assert.match(en, new RegExp(`href="${href}"`));
  assert.equal((en.match(/Start the check/g) ?? []).length, 3);
  assert.doesNotMatch(en, /href="\/en\/decision-lab\/decision-framer"|lab-tools-archive/);
  assert.doesNotMatch(en, /Five instruments|tool-need/);
  assert.match(tr, /Hazırlık testleri/);
});

test("leads the solutions hub with the four flagship programmes and lists the rest below", async () => {
  const hub = await (await render("/en/solutions")).text();
  const flagship = hub.slice(hub.indexOf('id="flagship"'), hub.indexOf('id="more"'));
  for (const title of ["CBAM Data Readiness", "CRA Incident Readiness", "EUDR Traceability File", "Supplier Sustainability Data"]) assert.match(flagship, new RegExp(title));
  assert.doesNotMatch(flagship, /Industrial Water Balance|PFAS Substitution/);
  assert.equal((flagship.match(/Take the 2-minute check/g) ?? []).length, 3);
  const more = hub.slice(hub.indexOf('id="more"'), hub.indexOf('id="strategy"'));
  for (const title of ["PFAS Substitution Programme", "Türkiye ETS Readiness", "NIS2 Supplier Security Evidence"]) assert.match(more, new RegExp(title));
  assert.doesNotMatch(more, /CBAM Data Readiness/);
  assert.doesNotMatch(hub, /aria-pressed/);
});

test("keeps the header to the menu, language switch and one call to action", async () => {
  const html = await (await render("/tr")).text();
  const header = html.slice(html.indexOf('<header class="header">'), html.indexOf("</header>"));
  assert.doesNotMatch(header, /⌘K|Keşfet|explore-trigger/);
  assert.match(header, /Ön görüşme isteyin/);
});

test("tells one positioning story in the footer, About page and structured data", async () => {
  const [about, home, aboutTr] = await Promise.all(["/en/about", "/en", "/tr/hakkimizda"].map(path => render(path).then(response => response.text())));
  assert.match(about, /other EU buyer rules: what to do, when and at what cost\./);
  assert.match(about, /independent decision partner for Turkish manufacturers and exporters facing EU buyer requirements/);
  assert.match(home, /other EU buyer rules: what to do, when and at what cost/);
  assert.match(aboutTr, /AB alıcı talepleriyle karşılaşan Türk ihracatçılar için bağımsız karar ortağı\./);
  for (const page of [about, home, aboutTr]) assert.doesNotMatch(page, /Middle East and North Africa|regional fluency|bölgesel derinlik/);
});

test("indexed readiness tools have static headings for the question, the method and the next step", async () => {
  for (const [path, answers, works, next] of [
    ["/en/decision-lab/cbam-readiness-check", "What this check answers", "How it works", "Next step"],
    ["/en/decision-lab/cra-readiness-check", "What this check answers", "How it works", "Next step"],
    ["/en/decision-lab/eudr-readiness-check", "What this check answers", "How it works", "Next step"],
    ["/en/decision-lab/eu-rule-scope-scanner", "What this check answers", "How it works", "Next step"],
    ["/tr/karar-laboratuvari/cbam-hazirlik-testi", "Bu testin yanıtladığı soru", "Nasıl işler", "Sonraki adım"],
    ["/tr/karar-laboratuvari/cra-hazirlik-testi", "Bu testin yanıtladığı soru", "Nasıl işler", "Sonraki adım"],
    ["/tr/karar-laboratuvari/eudr-hazirlik-testi", "Bu testin yanıtladığı soru", "Nasıl işler", "Sonraki adım"],
    ["/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi", "Bu testin yanıtladığı soru", "Nasıl işler", "Sonraki adım"],
  ]) {
    const html = await (await render(path)).text();
    for (const heading of [answers, works, next]) assert.ok(html.includes(`<h2>${heading}</h2>`), `${path} ${heading}`);
  }
});

test("offers an emailed copy and a PDF of the readiness check result", async () => {
  const source = await readFile(new URL("../app/readiness-check.tsx", import.meta.url), "utf8");
  assert.match(source, /name="resultCopy" value="yes" defaultChecked/);
  assert.match(source, /window\.print\(\)/);
  const route = await readFile(new URL("../app/api/inquiries/route.ts", import.meta.url), "utf8");
  assert.match(route, /input\.answers\.every\(a => a === 0 \|\| a === 1 \|\| a === 2\)/);
});

test("answers common regulation questions on the flagship programme pages", async () => {
  const cbam = await (await render("/en/solutions/cbam-data-readiness")).text();
  assert.match(cbam, /Common questions/);
  assert.match(cbam, /Which importers are covered\?/);
  assert.match(cbam, /"@type":"Question","name":"Which importers are covered\?"/);
  const craTr = await (await render("/tr/cozumler/cra-olay-hazirligi")).text();
  assert.match(craTr, /Sık sorulan sorular/);
  assert.match(craTr, /11 Aralık 2027/);
});

test("links the three readiness checks from the homepage", async () => {
  const [en, tr] = await Promise.all(["/en", "/tr"].map(path => render(path).then(response => response.text())));
  assert.match(en, /See where you stand in two minutes\./);
  for (const path of ["/en/decision-lab/cbam-readiness-check", "/en/decision-lab/cra-readiness-check", "/en/decision-lab/eudr-readiness-check"]) assert.ok(en.includes(`href="${path}"`), path);
  assert.match(tr, /Nerede durduğunuzu iki dakikada görün\./);
  assert.ok(tr.includes('href="/tr/karar-laboratuvari/cbam-hazirlik-testi"'));
});

test("keeps the header call to action sized to its label", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  for (const rule of css.match(/[^{}]+\{[^}]*\bwidth:\s*44px[^}]*\}/g) ?? []) assert.doesNotMatch(rule, /\.button\.compact/);
  assert.match(css, /\.button\.compact, \.save-control, \.reading-modes button, \.command-input button \{ min-height: 44px; \}/);
});

test("lists whitepapers, articles and decision notes in one technical-notes library", async () => {
  for (const [path, title, paper, article] of [
    ["/en/insights", /Insights \| Ganrich Advisory/, /href="\/en\/insights\/report\/cbam-actual-or-default-e9f664d8"/, /href="\/en\/insights\/decision-quality-applied-ai"/],
    ["/tr/icgoruler", /İçgörüler \| Ganrich Advisory/, /href="\/tr\/icgoruler\/rapor\/cbam-gercek-mi-varsayilan-mi-ef31215c"/, /href="\/tr\/icgoruler\/uygulamali-yapay-zeka-karar-kalitesi"/],
  ]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, paper);
    assert.match(html, article);
    assert.doesNotMatch(html, /\/(insights\/category|icgoruler\/kategori)\//);
  }
  const tr = await (await render("/tr/icgoruler")).text();
  for (const label of ["AB kuralları", "Enerji ve sanayi", "Uygulamalı yapay zekâ", "Strateji ve büyüme", "Teknik not (PDF)", "Karar notu"]) assert.ok(tr.includes(label), label);
});

test("publishes the EU regulation calendar with official sources and feeds the homepage timeline from it", async () => {
  for (const [path, title, source] of [["/en/insights/eu-regulation-calendar", /EU Regulation Calendar \| Ganrich Advisory/, /Official text: Regulation \(EU\) 2023\/956/], ["/tr/icgoruler/ab-mevzuat-takvimi", /AB Yeşil Mutabakat Takvimi: SKDM, EUDR, CRA \| Ganrich/, /Resmî metin: Regulation \(EU\) 2023\/956/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    assert.match(html, source);
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/eli\/reg\/2024\/2847\/oj"/);
    assert.match(html, /2026-11-22/);
  }
  const home = await (await render("/tr")).text();
  assert.match(home, /href="\/tr\/icgoruler\/ab-mevzuat-takvimi"/);
  assert.match(home, /10 Ekim 2026/);
  const { ruleCalendar } = await import("../app/regulation-calendar.ts");
  for (const r of ruleCalendar) {
    assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/, r.id);
    assert.match(r.source.url, /^https:\/\/(eur-lex|trade\.ec)\.europa\.eu\//, r.id);
  }
});

test("keeps page descriptions between 70 and 160 characters", async () => {
  const paths = ["/en", "/tr", "/en/insights", "/tr/icgoruler", "/en/opportunity-studio", "/tr/opportunity-studio",
    "/en/decision-lab/cra-readiness-check", "/tr/karar-laboratuvari/cra-hazirlik-testi", "/en/decision-lab/eudr-readiness-check",
    "/tr/karar-laboratuvari/eudr-hazirlik-testi", "/en/insights/regulation-updates", "/tr/icgoruler/mevzuat-bulteni",
    "/en/insights/eu-regulation-calendar", "/tr/icgoruler/ab-mevzuat-takvimi", "/en/legal", "/tr/yasal-bilgilendirme",
    "/tr/iletisim", "/en/decision-lab/board-brief-builder", "/tr/karar-laboratuvari/karar-atlasi"];
  for (const path of paths) {
    const html = await (await render(path)).text();
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    const length = [...description.replace(/&#x27;|&quot;|&amp;|&lt;|&gt;|&#39;/g, "x")].length;
    assert.ok(length >= 70 && length <= 160, `${path}: ${length}`);
  }
});

test("links the August 2026 CBAM guidance note from the CBAM programme and the library", async () => {
  assert.match(await (await render("/en/solutions/cbam-data-readiness")).text(), /href="\/en\/insights\/report\/cbam-august-guidance-turkish-exporters-58a4abcd"/);
  assert.match(await (await render("/tr/cozumler/cbam-veri-hazirligi")).text(), /href="\/tr\/icgoruler\/rapor\/skdm-agustos-rehberleri-turk-ihracatci-1d698fcc"/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Ağustos rehberleri: SKDM \(CBAM\)/);
});

test("answers the practical SKDM questions on the CBAM programme page and in FAQPage data", async () => {
  const tr = await (await render("/tr/cozumler/cbam-veri-hazirligi")).text();
  const faq = JSON.parse(tr.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1].replace(/\\u003c/g, "<"))["@graph"].find(node => node["@type"] === "FAQPage");
  const questions = faq.mainEntity.map(item => item.name);
  for (const q of ["SKDM (CBAM) nedir?", "Hangi mallar ve GTİP kodları kapsamda?", "SKDM sertifikası ne kadar, ne zaman ödenir?", "SKDM iletişim şablonu nedir?"]) assert.ok(questions.includes(q), q);
  assert.match(await (await render("/en/solutions/cbam-data-readiness")).text(), /What is CBAM, and what is SKDM\?/);
});

test("states the Türkiye ETS pilot procedures and the January 2027 monitoring plan deadline", async () => {
  assert.match(await (await render("/tr/cozumler/turkiye-ets-hazirligi")).text(), /27 Ocak 2027/);
  assert.match(await (await render("/en/solutions/turkiye-ets-readiness")).text(), /27 January 2027/);
});

test("links the Türkiye ETS pilot note from its programme and the library", async () => {
  assert.match(await (await render("/en/solutions/turkiye-ets-readiness")).text(), /href="\/en\/insights\/report\/turkiye-ets-pilot-monitoring-plan-8fa4535e"/);
  assert.match(await (await render("/tr/cozumler/turkiye-ets-hazirligi")).text(), /href="\/tr\/icgoruler\/rapor\/turkiye-ets-pilotu-izleme-plani-98334c09"/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Türkiye ETS pilotu: Ocak 2027/);
});

test("links the EUDR checklist note and states the timber date for micro and small operators", async () => {
  const en = await (await render("/en/solutions/eudr-traceability")).text();
  assert.match(en, /href="\/en\/insights\/report\/eudr-checklist-turkish-wood-furniture-204bc82e"/);
  assert.match(en, /timber products already covered by the EU Timber Regulation/);
  const tr = await (await render("/tr/cozumler/eudr-izlenebilirlik")).text();
  assert.match(tr, /href="\/tr\/icgoruler\/rapor\/eudr-kontrol-listesi-ahsap-mobilya-a607fc4b"/);
  assert.match(tr, /AB Kereste Tüzüğü kapsamındaki ahşap ürünlerinin/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Türk ahşap ve mobilya ihracatçıları için kontrol listesi/);
});

test("links the textile product passport note from its programme and the library", async () => {
  assert.match(await (await render("/en/solutions/textile-ecodesign-readiness")).text(), /href="\/en\/insights\/report\/textile-product-passport-turkish-suppliers-eb264118"/);
  assert.match(await (await render("/tr/cozumler/tekstilde-ekotasarim-hazirligi")).text(), /href="\/tr\/icgoruler\/rapor\/tekstil-urun-pasaportu-turk-tedarikci-66a3e53c"/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Tekstilde dijital ürün pasaportu/);
});

test("uses the Turkish search terms and fuller descriptions on key pages", async () => {
  const ets = await (await render("/tr/cozumler/turkiye-ets-hazirligi")).text();
  assert.match(ets, /<title>Türkiye ETS \(TR ETS\) Pilot Hazırlığı \| Ganrich Advisory<\/title>/);
  assert.match(ets, /name="description" content="TR ETS pilot döneminde/);
  assert.match(await (await render("/tr/icgoruler/ab-mevzuat-takvimi")).text(), /AB Yeşil Mutabakat düzenlemeleri/);
  assert.match(await (await render("/tr")).text(), /AB Yeşil Mutabakat ve ürün kuralları/);
  assert.match(await (await render("/tr/cozumler/tekstilde-ekotasarim-hazirligi")).text(), /name="description" content="ESPR ve Dijital Ürün Pasaportu/);
  assert.match(await (await render("/tr/cozumler/zorla-calistirma-tedarik-kaniti")).text(), /<title>Zorla Çalıştırma Tüzüğü: Tedarik Zinciri Kanıtı \| Ganrich<\/title>/);
});

test("gives every programme report a short search title and a full description", async () => {
  const [seoSource, reportSource, solutionsSource] = await Promise.all([
    readFile(new URL("../app/report-seo.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/pdf-insight-pages.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/solutions-content.ts", import.meta.url), "utf8"),
  ]);
  const entries = [...seoSource.matchAll(/'([a-z0-9-]+)': \['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\]/g)];
  const slugs = [...solutionsSource.matchAll(/(?:paper|update): \{ title: '(?:[^'\\]|\\.)*', slug: '([^']+)'/g)].map(m => m[1]);
  for (const slug of slugs) assert.ok(entries.some(e => e[1] === slug), `missing SEO entry for ${slug}`);
  for (const [, slug, title, description] of entries) {
    assert.ok([...`${title} | Ganrich`].length <= 60, `${slug} title`);
    const length = [...description].length;
    assert.ok(length >= 150 && length <= 160, `${slug} description ${length}`);
  }
  assert.match(reportSource, /seo \? `\$\{seo\[0\]\} \| Ganrich`/);
});

test("points x-default at each page's own English URL and pairs EN/TR reports", async () => {
  const tr = await (await render("/tr/cozumler/turkiye-ets-hazirligi")).text();
  assert.match(tr, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/solutions\/turkiye-ets-readiness"/);
  const en = await (await render("/en/solutions")).text();
  assert.match(en, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/solutions"/);
  const reportSource = await readFile(new URL("../app/pdf-insight-pages.tsx", import.meta.url), "utf8");
  assert.match(reportSource, /reportTranslation\(lang, insight\.slug\)/);
  assert.match(reportSource, /"x-default": lang === "en" \? path : pair/);
});

test("publishes the EUDR and steel passport guides in both languages with full text in the HTML", async () => {
  const pages = [
    ["/en/insights/eudr-30-december-2026-turkish-exporters", "EUDR 30 December 2026: What Your EU Buyer Will Ask For", "/tr/icgoruler/eudr-30-aralik-2026-ihracatci", /The data pack your EU buyer will ask for/],
    ["/tr/icgoruler/eudr-30-aralik-2026-ihracatci", "EUDR 30 Aralık 2026: AB Alıcınız Sizden Ne İsteyecek?", "/en/insights/eudr-30-december-2026-turkish-exporters", /AB alıcınızın isteyeceği veri paketi/],
    ["/en/insights/steel-digital-product-passport-espr-turkiye", "Steel Digital Product Passport: What ESPR Means for Türkiye", "/tr/icgoruler/celik-dijital-urun-pasaportu-espr", /How DPP and CBAM data overlap/],
    ["/tr/icgoruler/celik-dijital-urun-pasaportu-espr", "Çelik Dijital Ürün Pasaportu: ESPR Türk Üreticiye Ne Getirir", "/en/insights/steel-digital-product-passport-espr-turkiye", /<table>/],
  ];
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guide(Eudr2026|SteelDpp)\.png/);
    assert.match(html, /\/guides\/guide(Eudr2026|SteelDpp)-(en|tr)\.webp/);
  }
  const [routes, index] = await Promise.all(["advisory-routes.ts", "guides-index.ts"].map(f => readFile(new URL(`../app/${f}`, import.meta.url), "utf8")));
  const { guides } = await import("../scripts/load-guides.mjs");
  const guidePaths = guides.flatMap(g => [g.en.path, g.tr.path]);
  const guideH1s = guides.flatMap(g => [g.en.h1, g.tr.h1]);
  for (const p of ["insights/eudr-30-december-2026-turkish-exporters", "icgoruler/celik-dijital-urun-pasaportu-espr"]) {
    assert.ok(routes.includes(`'${p}'`) && guidePaths.includes(p), p);
  }
  for (const m of index.matchAll(/"h1": "((?:[^"\\]|\\.)*)"/g)) assert.ok(guideH1s.includes(JSON.parse(`"${m[1]}"`)), "index h1 matches content");
  assert.match(await (await render("/tr/icgoruler")).text(), /Çelik Dijital Ürün Pasaportu: ESPR Türk çelik üreticisinden/);
});

test("publishes the CBAM 2026 and CRA standards guides with FAQ markup, sitemap entries and working internal links", async () => {
  const pages = [
    ["/en/insights/cbam-2026-update-tr-ets-cop31", "CBAM 2026 Update: Prices, Deadlines and TR ETS Before COP31", "/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets", /<strong>10% in 2026, 20% in 2027 and 30% in 2028<\/strong>/],
    ["/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets", "SKDM 2026: Sertifika Fiyatları, Takvim ve TR ETS Pilotu", "/en/insights/cbam-2026-update-tr-ets-cop31", /18814 sayılı Olur ile süre 27 Ocak 2027/],
    ["/en/insights/cra-compliance-without-harmonised-standards", "CRA Compliance Without Harmonised Standards: What to Rely On", "/tr/icgoruler/cra-uyumu-standart-yokken-turk-uretici", /Route 1: default products, module A without standards/],
    ["/tr/icgoruler/cra-uyumu-standart-yokken-turk-uretici", "CRA Uyumu: Standart Yokken Türk Üretici Neye Dayanacak?", "/en/insights/cra-compliance-without-harmonised-standards", /standartsız modül A/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guide(Cbam2026|CraStandards)\.png/);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  const tr = await (await render("/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets")).text();
  assert.equal((tr.match(/<li>Tesisiniz TR ETS pilot/g) ?? []).length, 2, "TR checklist has steps 4 and 6");
  const { guides } = await import("../scripts/load-guides.mjs");
  const content = JSON.stringify(guides);
  const links = [...new Set([...content.matchAll(/\]\((\/(?:en|tr)\/[^)]+)\)/g)].map(m => m[1]))];
  // Report pages come from D1, which the test worker does not have; reports-sitemap tests cover them.
  for (const link of links.filter(l => !/^\/(en\/insights\/report|tr\/icgoruler\/rapor)\//.test(l))) assert.equal((await render(link)).status, 200, `internal link ${link}`);
});

test("publishes the CRA reporting (refrigeration) guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/cra-reporting-white-goods-refrigeration", "CRA Reporting for Refrigeration and White-Goods Exporters", "/tr/icgoruler/cra-bildirim-beyaz-esya-sogutma", /<strong>Article 14 reporting has applied since 11 September 2026\.<\/strong>/],
    ["/tr/icgoruler/cra-bildirim-beyaz-esya-sogutma", "CRA Bildirimi: Beyaz Eşya ve Soğutma İhracatçısı", "/en/insights/cra-reporting-white-goods-refrigeration", /<strong>Madde 14 bildirim yükümlülükleri 11 Eylül 2026’dan beri uygulanıyor\.<\/strong>/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideCraReporting\.png/);
    assert.match(html, /href="https:\/\/www\.enisa\.europa\.eu\/news\/joint-statement-on-cyber-incidents-in-refrigeration-systems-across-the-eu" rel="noopener noreferrer" target="_blank"/);
    assert.doesNotMatch(html, /beyaz eşya üreticileri şimdi ne yapmalı/i, "TR description is the reviewed one, without the urgency line");
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  assert.match(await (await render("/en/insights")).text(), /CRA Reporting for Refrigeration and White-Goods Exporters/);
  assert.match(await (await render("/tr/icgoruler")).text(), /CRA Bildirimi: Beyaz Eşya ve Soğutma İhracatçısı/);
});

test("publishes the Gulf market entry guide in both languages with FAQ markup, sitemap entries and a strategy library card", async () => {
  const pages = [
    ["/en/insights/gulf-market-entry-framework-turkish-companies", "Gulf Market Entry: UAE or Saudi Arabia First? A Framework", "/tr/icgoruler/korfez-pazara-giris-karar-cercevesi", /Cabinet Resolution No\. 55 of 2021/],
    ["/tr/icgoruler/korfez-pazara-giris-karar-cercevesi", "Körfez&#x27;e Giriş: Önce BAE mi, Suudi Arabistan mı?", "/en/insights/gulf-market-entry-framework-turkish-companies", /Kademeli taahhüt merdiveni/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideGulfEntry\.png/);
    assert.doesNotMatch(html, /\b(Draft|Taslak)\b/, "no draft wording");
    assert.match(html, /(not legal or tax advice|hukuki ya da vergisel danışmanlık değildir)/);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  assert.match(await (await render("/en/insights")).text(), /Gulf market entry: UAE or Saudi Arabia first\?/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Körfez pazarına giriş: Önce BAE mi, Suudi Arabistan mı\?/);
});

test("publishes the UK CBAM 2027 guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/uk-cbam-2027-turkish-exporters", "UK CBAM 2027: What Turkish Steel and Aluminium Must Do", "/tr/icgoruler/ingiltere-skdm-2027-ihracatci", /<strong>£9\.69 per tCO2e for iron and steel<\/strong>/],
    ["/tr/icgoruler/ingiltere-skdm-2027-ihracatci", "İngiltere SKDM 2027: Türk Çelik ve Alüminyum İhracatçısı", "/en/insights/uk-cbam-2027-turkish-exporters", /TR ETS listede yok/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideUkCbam\.png/);
    assert.doesNotMatch(html, /\*?(Draft|Taslak)\. |DRAFT v2|editor notes|editör notları/i, "no draft footer, status line or editor notes");
    assert.match(html, /(not legal or tax advice|hukuki ya da vergisel danışmanlık değildir)/);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  assert.match(await (await render("/en/insights")).text(), /UK CBAM from 1 January 2027/);
  assert.match(await (await render("/tr/icgoruler")).text(), /İngiltere SKDM&#x27;si 1 Ocak 2027&#x27;de başlıyor/);
});

test("publishes the Türkiye ETS market guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/turkiye-ets-market-registry-cbam", "Türkiye ETS Market Rules: Registry, 2026 and CBAM", "/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm", /<strong>may<\/strong>/],
    ["/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm", "TR ETS Piyasası: İKS Hesabı, 2026 ve SKDM İndirimi", "/en/insights/turkiye-ets-market-registry-cbam", /<strong>uygulanabilir<\/strong>/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideTrEtsMarket\.png/);
    assert.match(html, /\/guides\/guideTrEtsMarket-(en|tr)\.webp/);
    assert.match(html, /SEC%282026%29275/);
    assert.match(html, /(not legal advice|hukuki görüş değildir)/);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  assert.match(await (await render("/en/insights")).text(), /Türkiye&#x27;s ETS Market Rules: Registry Account, 2026 Top-Up and CBAM/);
  assert.match(await (await render("/tr/icgoruler")).text(), /TR ETS Piyasa Yönetmeliği: İKS Hesabı, 2026 Tamamlayıcı Tahsisat ve SKDM İndirimi/);
});

test("publishes the Green Deal Action Plan guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/turkiye-green-deal-action-plan-2026-2030-exporters", "Türkiye Green Deal Action Plan 2026-2030: Exporter Guide", "/tr/icgoruler/yesil-mutabakat-eylem-plani-2026-2030-ihracatci", /exports of CBAM-covered steel products to the EU fell 1\.7%/, /href="\/en\/insights\/cbam-2026-update-tr-ets-cop31"/, /Green%20Deal%20Action%20Plan%20%282026-2030%29\.pdf/],
    ["/tr/icgoruler/yesil-mutabakat-eylem-plani-2026-2030-ihracatci", "Yeşil Mutabakat Eylem Planı 2026-2030: İhracatçıya Etkisi", "/en/insights/turkiye-green-deal-action-plan-2026-2030-exporters", /SKDM kapsamındaki çelik ürünlerinde AB(?:'|&#x27;)ye ihracat %1,7 azaldı/, /href="\/tr\/icgoruler\/skdm-2026-guncel-sertifika-fiyati-tr-ets"/, /Yeşil%20Mutabakat%20Eylem%20Planı%20%282026%20-%202030%29_Son\.pdf/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, body, link, pdf] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.match(html, body, `${path} steel figures`);
    assert.match(html, link, `${path} internal update link`);
    assert.match(html, pdf, `${path} encoded plan PDF`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideGreenDeal\.png/);
    assert.match(html, /\/guides\/guideGreenDeal-(en|tr)\.webp/);
    assert.match(html, /(not legal advice|hukuki görüş değildir)/);
    assert.doesNotMatch(html, /Red Team|DRAFT|Visual brief|Ganrich Design Studio|not part of the article/i, `${path} has no editor notes`);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
  }
  assert.match(await (await render("/en/insights")).text(), /Türkiye&#x27;s Green Deal Action Plan 2026–2030: what changes for exporters to the EU/);
  assert.match(await (await render("/tr/icgoruler")).text(), /Yeşil Mutabakat Eylem Planı \(2026–2030\): ihracatçı için ne değişiyor, ne değişmiyor\?/);
});

test("links the CBAM actual-vs-default report from the CBAM 2026 guide and the readiness check intro", async () => {
  const pairs = [
    ["/en/insights/cbam-2026-update-tr-ets-cop31", "/en/insights/report/cbam-actual-or-default-e9f664d8"],
    ["/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets", "/tr/icgoruler/rapor/cbam-gercek-mi-varsayilan-mi-ef31215c"],
    ["/en/decision-lab/cbam-readiness-check", "/en/insights/report/cbam-actual-or-default-e9f664d8"],
    ["/tr/karar-laboratuvari/cbam-hazirlik-testi", "/tr/icgoruler/rapor/cbam-gercek-mi-varsayilan-mi-ef31215c"],
  ];
  for (const [page, report] of pairs) {
    const html = await (await render(page)).text();
    assert.ok(html.includes(`href="${report}"`), `${page} links ${report}`);
  }
});

test("report pages link their programme, readiness check and guides, and switch language to the paired report", async () => {
  const [pages, report, site] = await Promise.all([
    readFile(new URL("../app/pdf-insight-pages.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/pdf-insights.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/site.tsx", import.meta.url), "utf8"),
  ]);
  assert.match(pages, /export function reportRelatedLinks/);
  assert.match(pages, /guideIndex\.filter\(g => g\.solution === solution\.key\)/);
  assert.match(pages, /related=\{reportRelatedLinks\(lang, insight\.slug\)\}/);
  assert.match(pages, /switchTo=\{switchTo\}/);
  assert.match(pages, /alternateLocale/);
  assert.match(report, /related\.map\(link =>/);
  assert.match(site, /href=\{switchTo \?\? switchHref\(lang, route\)\}/);
});

test("every published programme report has an editorial cover image on disk", async () => {
  const { readdir } = await import("node:fs/promises");
  const source = await readFile(new URL("../app/report-covers.ts", import.meta.url), "utf8");
  const keys = new Set([...source.matchAll(/"[^"]+": "([a-z0-9-]+)"/g)].map(m => m[1]));
  const files = new Set(await readdir(new URL("../public/reports/covers/", import.meta.url)));
  assert.equal(keys.size, 17);
  for (const key of keys) assert.ok(files.has(`${key}.webp`), `${key}.webp exists`);
  assert.equal([...source.matchAll(/"[^"]+-[0-9a-f]{8}": /g)].length, 34, "34 report slugs mapped");
  for (const file of ["pdf-insights.tsx", "pdf-insight-cards.tsx"]) assert.match(await readFile(new URL(`../app/${file}`, import.meta.url), "utf8"), /reportCover\(/);
});

test("the sitemap names the English URL as x-default and the favicon stays under 5 KB", async () => {
  const { stat } = await import("node:fs/promises");
  const favicon = await stat(new URL("../public/favicon.png", import.meta.url));
  assert.ok(favicon.size < 5000, `favicon is ${favicon.size} bytes`);
  const xml = await (await render("/sitemap.xml")).text();
  assert.match(xml, /hreflang="x-default" href="https:\/\/ganrichadvisory\.com\/en"\s*\/>/);
  assert.match(xml, /hreflang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/solutions\/turkiye-ets-readiness"\s*\/>/);
  assert.doesNotMatch(xml, /hreflang="x-default" href="https:\/\/ganrichadvisory\.com\/tr/);
});

test("the sitemap lists no noindex utility pages", async () => {
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const path of ["/en/cookie-preferences", "/tr/cerez-tercihleri"]) {
    assert.ok(!sitemap.includes(`https://ganrichadvisory.com${path}<`), `${path} not in sitemap`);
    assert.match(await (await render(path)).text(), /<meta name="robots" content="noindex/);
  }
});

test("link arrows are SVG icons, not the emoji-prone ↗ character", async () => {
  for (const path of ["/en", "/tr", "/en/solutions", "/tr/cozumler", "/en/about", "/tr/hakkinda"]) {
    const response = await render(path);
    const html = await response.text();
    assert.equal(html.includes("↗"), false, `${path} still renders the ↗ character`);
    if (response.status === 200) assert.match(html, /class="arrow-icon/, `${path} has no arrow icon`);
  }
});

test("AI Decisions page renders in both languages with offers, FAQ and Service schema, and no prices or ratings", async () => {
  const pages = [
    ["/en/expertise/ai-decisions", "AI Decisions: Independent AI Advisory | Ganrich Advisory", "/tr/uzmanlik/yapay-zeka-kararlari", /AI decisions, independent of the vendor who builds them\./, /We do not build or resell AI systems\./, /We take no vendor commissions or referral fees\./],
    ["/tr/uzmanlik/yapay-zeka-kararlari", "Yapay Zekâ Kararları: Bağımsız Danışmanlık | Ganrich", "/en/expertise/ai-decisions", /Yapay zekâ kararları, onu kuran tedarikçiden bağımsız\./, /Yapay zekâ sistemi geliştirmiyor veya satmıyoruz\./, /komisyon veya yönlendirme ücreti almıyoruz/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, hero, noBuild, noCommission] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    for (const re of [hero, noBuild, noCommission, /KVKK/, /EU AI Act|AB Yapay Zekâ Yasası/]) assert.match(html, re, `${path} ${re}`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Service"/);
    assert.match(html, /"@type":"OfferCatalog"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.doesNotMatch(html, /AggregateRating|"@type":"Review"|"price"/, `${path} has no ratings, reviews or prices`);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\bTL\b|₺/, `${path} must not show prices`);
    assert.match(text, /4 (weeks|hafta)/, `${path} shows the approved four-week durations`);
    assert.match(html, /\/og\/(en|tr)\/aiDecisions\.png/);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
    for (const link of [...html.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i)) {
      assert.equal((await render(link)).status, 200, `${path} links ${link}`);
    }
  }
  const llms = await (await render("/llms.txt")).text();
  assert.match(llms, /\/en\/expertise\/ai-decisions/);
});

test("home pages link the AI Decisions page and the About page states the AI decision role", async () => {
  for (const [path, href] of [["/en", "/en/expertise/ai-decisions"], ["/tr", "/tr/uzmanlik/yapay-zeka-kararlari"]]) {
    const html = await (await render(path)).text();
    assert.ok(html.includes(`href="${href}"`), `${path} links ${href}`);
  }
  assert.match(await (await render("/en/about")).text(), /independent decision layer above deployment: it does not build AI/);
  assert.match(await (await render("/tr/hakkimizda")).text(), /uygulamanın üzerindeki bağımsız karar katmanıdır: yapay zekâ geliştirmez/);
});

test("the old AI Value Diagnostic address redirects to the board diagnostic on the AI Decisions page", async () => {
  for (const [from, to] of [["/en/expertise/ai-value", "/en/expertise/ai-decisions#aiDiagnostic"], ["/tr/uzmanlik/yapay-zeka-degeri", "/tr/uzmanlik/yapay-zeka-kararlari#aiDiagnostic"]]) {
    const response = await render(from);
    assert.ok([307, 308].includes(response.status), `${from} status ${response.status}`);
    assert.ok((response.headers.get("location") ?? "").endsWith(to), `${from} -> ${response.headers.get("location")}`);
  }
  const sitemap = await (await render("/sitemap.xml")).text();
  assert.doesNotMatch(sitemap, /expertise\/ai-value<|uzmanlik\/yapay-zeka-degeri</);
  const hub = await (await render("/en/solutions")).text();
  assert.ok(hub.includes('href="/en/expertise/ai-decisions"'), "solutions hub links AI Decisions");
  assert.doesNotMatch(hub, /AI Value Diagnostic/);
  const contact = await (await render("/en/contact")).text();
  assert.doesNotMatch(contact, /AI Value Diagnostic/);
});

test("guides with a readiness check start it mid-article with links that prefill the first answer", async () => {
  for (const [path, check] of [
    ["/en/insights/eudr-30-december-2026-turkish-exporters", "/en/decision-lab/eudr-readiness-check"],
    ["/tr/icgoruler/eudr-30-aralik-2026-ihracatci", "/tr/karar-laboratuvari/eudr-hazirlik-testi"],
  ]) {
    const html = await (await render(path)).text();
    assert.match(html, /class="guide-check"/);
    for (const v of [2, 1, 0]) assert.ok(html.includes(`href="${check}?a1=${v}"`), `${path} links ${check}?a1=${v}`);
    assert.ok(html.indexOf('class="guide-check"') > html.indexOf("<h2"), "the starter comes after the first section");
  }
  const source = await readFile(new URL("../app/readiness-check.tsx", import.meta.url), "utf8");
  assert.match(source, /params\.get\('a1'\)/);
});

test("every guide ends with an email-only copy form and a Save as PDF button", async () => {
  for (const path of ["/en/insights/eudr-30-december-2026-turkish-exporters", "/tr/icgoruler/celik-dijital-urun-pasaportu-espr"]) {
    const html = await (await render(path)).text();
    assert.match(html, /class="guide-copy"/);
    assert.match(html, /name="email"/);
    assert.doesNotMatch(html.slice(html.indexOf('class="guide-copy"')), /name="name"/);
    assert.match(html, /PDF/);
  }
  const route = await readFile(new URL("../app/api/guide-copy/route.ts", import.meta.url), "utf8");
  assert.match(route, /'download'/);
  assert.match(route, /guideByKey/);
});

test("the bulletin page shows the email-only sign-up before the explanation", async () => {
  for (const path of ["/en/insights/regulation-updates", "/tr/icgoruler/mevzuat-bulteni"]) {
    const html = await (await render(path)).text();
    const form = html.indexOf('class="updates-signup"'), points = html.indexOf('class="updates-points"');
    assert.ok(form > 0 && points > form, `${path}: form before points`);
    const signup = html.slice(form, points);
    assert.match(signup, /name="email"/);
    assert.doesNotMatch(signup, /name="(name|organization)"/);
  }
});

test("the contact form needs only name, email and topic", async () => {
  for (const path of ["/en/contact", "/tr/iletisim"]) {
    const html = await (await render(path)).text();
    const form = html.slice(html.indexOf('<form class="contact-form'));
    const tag = (name) => form.match(new RegExp(`<(input|select)[^>]*name="${name}"[^>]*>`))?.[0] ?? "";
    for (const field of ["name", "email", "topic"]) assert.match(tag(field), /required/, `${path}: ${field} required`);
    assert.ok(tag("organization") && !/required/.test(tag("organization")), `${path}: company optional`);
  }
  const route = await readFile(new URL("../app/api/inquiries/route.ts", import.meta.url), "utf8");
  assert.match(route, /kind === "contact" && !interest/);
});

test("EU Buyer Request Desk page renders in both languages, is linked from home and contact, and shows no prices", async () => {
  const pages = [
    ["/en/expertise/eu-buyer-request-desk", "EU Buyer Request Desk | Ganrich Advisory", "/tr/uzmanlik/ab-alici-talep-masasi", /One desk for every EU buyer request\./, /We are not a verification body/, /take no commissions or referral fees/, "/en"],
    ["/tr/uzmanlik/ab-alici-talep-masasi", "AB Alıcı Talep Masası | Ganrich Advisory", "/en/expertise/eu-buyer-request-desk", /AB alıcılarınızdan gelen her talep için tek masa\./, /Doğrulama kuruluşu değiliz/, /komisyon veya yönlendirme ücreti almıyoruz/, "/tr"],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  for (const [path, title, pair, hero, noVerify, noCommission, home] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    for (const re of [hero, noVerify, noCommission, /KVKK/]) assert.match(html, re, `${path} ${re}`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Service"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.doesNotMatch(html, /AggregateRating|"@type":"Review"|"price"/, `${path} has no ratings, reviews or prices`);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\bTL\b|₺/, `${path} must not show prices`);
    assert.match(html, /\/og\/(en|tr)\/buyerDesk\.png/);
    assert.ok(html.includes("?service=buyerDesk"), `${path} contact link preselects the desk`);
    assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
    for (const link of [...html.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i)) {
      assert.equal((await render(link)).status, 200, `${path} links ${link}`);
    }
    assert.ok((await (await render(home)).text()).includes(`href="${path}"`), `${home} links the desk`);
  }
  const contact = await (await render("/en/contact")).text();
  assert.match(contact, /value="buyerDesk"/);
  const llms = await (await render("/llms.txt")).text();
  assert.match(llms, /\/en\/expertise\/eu-buyer-request-desk/);
});

test("four service model pages render in both languages, link from Solutions and contact, and show no prices", async () => {
  const pages = [
    ["toolSelection", "/en/expertise/compliance-tool-and-verifier-selection", "/tr/uzmanlik/uyum-yazilimi-ve-dogrulayici-secimi", /without a sales pitch/, /yazılım satmıyor/i],
    ["incentiveFile", "/en/expertise/green-transition-incentive-file", "/tr/uzmanlik/yesil-donusum-tesvik-dosyasi", /cannot guarantee approval/, /Onay garantisi veremeyiz/],
    ["cohortProgramme", "/en/expertise/exporter-cohort-programme", "/tr/uzmanlik/ihracatci-kohort-programi", /anonymous summary/, /anonim özet/],
    ["marketAccessDirector", "/en/expertise/part-time-eu-market-access-director", "/tr/uzmanlik/yari-zamanli-ab-pazar-erisimi-direktoru", /Decisions stay with the board/, /Kararlar yönetim kurulunda kalır/],
  ];
  const sitemap = await (await render("/sitemap.xml")).text();
  const llms = await (await render("/llms.txt")).text();
  const hubs = { en: await (await render("/en/solutions")).text(), tr: await (await render("/tr/cozumler")).text() };
  const contacts = { en: await (await render("/en/contact")).text(), tr: await (await render("/tr/iletisim")).text() };
  const checked = new Set();
  for (const [key, enPath, trPath, enMark, trMark] of pages) {
    for (const [lang, path, pair, mark] of [["en", enPath, trPath, enMark], ["tr", trPath, enPath, trMark]]) {
      const response = await render(path);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.match(html, mark, `${path} boundary text`);
      assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
      assert.match(html, /"@type":"Service"/);
      assert.match(html, /"@type":"FAQPage"/);
      assert.doesNotMatch(html, /AggregateRating|"@type":"Review"|"price"/, `${path} has no ratings, reviews or prices`);
      const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
      assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\bTL\b|₺/, `${path} must not show prices`);
      assert.ok(html.includes(`/og/${lang}/${key}.png`), `${path} OG card`);
      assert.ok(html.includes(`?service=${key}`), `${path} contact link preselects the service`);
      assert.ok(sitemap.includes(`https://ganrichadvisory.com${path}`), `${path} in sitemap`);
      assert.ok(llms.includes(path), `${path} in llms.txt`);
      assert.ok(hubs[lang].includes(`href="${path}"`), `Solutions links ${path}`);
      assert.match(contacts[lang], new RegExp(`value="${key}"`), `contact topic ${key}`);
      const body = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      for (const link of body.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)/g)) checked.add(link[1]);
    }
  }
  for (const link of checked) {
    const response = await render(link);
    assert.equal(response.status, 200, `service pages link ${link}`);
    await response.arrayBuffer();
  }
});

test("Solutions explains the three engagement tiers in both languages without prices", async () => {
  for (const [path, tiers] of [["/en/solutions", ["Diagnosis", "Implementation coordination", "Ongoing support"]], ["/tr/cozumler", ["Teşhis", "Uygulama koordinasyonu", "Sürekli destek"]]]) {
    const html = await (await render(path)).text();
    assert.match(html, /id="how"/, `${path} tiers section`);
    for (const t of tiers) assert.ok(html.includes(`<strong>${t}</strong>`), `${path} ${t}`);
    assert.ok(html.includes('href="#how"'), `${path} subnav link`);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(text, /€|\$\s?\d|\bUSD\b|\bEUR\b|\bTL\b|₺/, `${path} must not show prices`);
  }
});

test("decision notes publish the 22 October 2026 import date in Article schema", async () => {
  for (const path of [
    "/en/insights/founder-decision-rights", "/en/insights/transformation-value-review", "/en/insights/entry-model-choice", "/en/insights/ai-pilot-or-process",
    "/tr/icgoruler/kurucu-karar-haklari", "/tr/icgoruler/donusum-deger-takibi", "/tr/icgoruler/pazara-giris-modeli", "/tr/icgoruler/yapay-zeka-pilotu-ve-surec",
  ]) {
    const html = await (await render(path)).text();
    assert.match(html, /"datePublished":"2026-10-22"/, path);
    assert.match(html, /"dateModified":"2026-10-22"/, path);
    assert.match(html, /<time dateTime="2026-10-22">/, path);
  }
});

test("decision notes and llms.txt point at live pages, not the retired AI value address", async () => {
  for (const [path, target] of [["/en/insights/ai-pilot-or-process", "/en/expertise/ai-decisions#aiDiagnostic"], ["/tr/icgoruler/yapay-zeka-pilotu-ve-surec", "/tr/uzmanlik/yapay-zeka-kararlari#aiDiagnostic"]]) {
    const html = await (await render(path)).text();
    assert.ok(html.includes(`href="${target}"`), `${path} links ${target}`);
    assert.doesNotMatch(html, /href="\/(en\/expertise\/ai-value|tr\/uzmanlik\/yapay-zeka-degeri)"/, `${path} has no link to the redirected AI value page`);
  }
  const llms = await (await render("/llms.txt")).text();
  assert.match(llms, /independent decision partner for Turkish exporters facing EU buyer requirements/);
});

test("EU rule scope scanner maps answers to known rules and is linked from the lab and the homepage", async () => {
  const { scopeQuestions, scopeRuleIds, scopeExtras, scopeCopy } = await import("../app/scope-scanner-content.ts");
  const { ruleCalendar } = await import("../app/regulation-calendar.ts");
  const known = new Set([...ruleCalendar.map(r => r.id), ...scopeExtras.map(e => e.id)]);
  for (const q of scopeQuestions) for (const o of q.options) for (const r of o.rules) assert.ok(known.has(r), `${q.id}/${o.id}: ${r}`);
  assert.deepEqual(scopeRuleIds({ products: ["metals", "digital"], packaging: ["no"], online: ["yes"] }),
    ["cbam", "tr-ets", "cra-reporting", "cra-full", "eaa", "low-value-duty", "product-identifiers"]);
  assert.deepEqual(scopeRuleIds({ products: ["none"], packaging: ["no"], online: ["no"], brands: ["no"], critical: ["no"] }), []);
  const eudrOption = scopeQuestions.find(q => q.id === "products").options.find(o => o.id === "eudr");
  assert.deepEqual(eudrOption.rules, ["eudr"]);
  assert.equal(eudrOption.en, "Wood, furniture, paper, rubber, or cattle, cocoa, coffee, palm oil or soya products");
  assert.equal(eudrOption.tr, "Ahşap, mobilya, kâğıt, kauçuk veya sığır, kakao, kahve, palm yağı, soya ürünleri");
  assert.doesNotMatch(`${eudrOption.en} ${eudrOption.tr}`, /leather|deri/i);
  assert.match(scopeCopy.en.checked("22 November 2026"), /Commission Delegated Regulation \(EU\) 2026\/2102/);
  assert.match(scopeCopy.en.checked("22 November 2026"), /applies from 18 September 2026/);
  assert.match(scopeCopy.tr.checked("22 Kasım 2026"), /\(AB\) 2026\/2102 sayılı Yetki Devrine Dayanan Tüzük/);
  assert.match(scopeCopy.tr.checked("22 Kasım 2026"), /18 Eylül 2026'dan itibaren uygulanır/);
  // Indicative wording only: the scanner never tells a visitor they comply.
  for (const lang of ["en", "tr"]) assert.doesNotMatch(JSON.stringify(scopeCopy[lang]), /you (are|comply)|compliant|uyumlusunuz|uyumludur/i);
  for (const [path, title] of [["/en/decision-lab/eu-rule-scope-scanner", /EU Rule Scope Scanner \| Ganrich Advisory/], ["/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi", /AB Kural Kapsam Tarayıcısı \| Ganrich Advisory/]]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, title);
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    const length = [...description.replace(/&#x27;|&quot;|&amp;|&lt;|&gt;|&#39;/g, "x")].length;
    assert.ok(length >= 70 && length <= 160, `${path}: ${length}`);
  }
  assert.match(await (await render("/en/decision-lab")).text(), /href="\/en\/decision-lab\/eu-rule-scope-scanner"/);
  assert.match(await (await render("/tr")).text(), /href="\/tr\/karar-laboratuvari\/ab-kural-kapsam-tarayicisi"/);
  const enScan = await (await render("/en/decision-lab/eu-rule-scope-scanner")).text();
  const trScan = await (await render("/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi")).text();
  assert.match(enScan, /Wood, furniture, paper, rubber, or cattle, cocoa, coffee, palm oil or soya products/);
  assert.doesNotMatch(enScan, /rubber, leather/);
  assert.match(trScan, /Ahşap, mobilya, kâğıt, kauçuk veya sığır, kakao, kahve, palm yağı, soya ürünleri/);
  assert.doesNotMatch(trScan, /kauçuk, deri/);
});

function escapeFeedXml(value) {
  return value.replace(/[<>&"']/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "\"": "&quot;",
    "'": "&apos;",
  })[character] ?? character);
}

function feedItems(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(match => match[1]);
}

test("publishes the CBAM downstream 2028 guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/cbam-downstream-extension-2028-turkish-manufacturers", "CBAM 2028: 417 Downstream Goods in Provisional Deal", "The EU's 1 December provisional deal extends CBAM to 417 downstream goods from 2028. The final CN list awaits adoption: what Turkish makers should prepare.", "/tr/icgoruler/skdm-kapsam-genislemesi-2028-mamul-urun", "CBAM's 2028 extension to downstream goods after the provisional deal: what Turkish makers of machinery, parts and appliances should prepare", /href="\/en\/insights\/cbam-default-values-2026-turkish-steel-aluminium"/, /Facts as of 15 December 2026; the sources for the sections added in this update were checked on 15 December, the others on 2 December\. This article is not legal advice; for your product's scope, the reference is the final adopted text and your customs adviser's view\. Ganrich Advisory is not a law firm or a CBAM verification body\./, /provisional political agreement/, /Updated 15 December 2026\. First published 20 November 2026\./, ["What was agreed on 1 December?", "Is the deal final? Is it in force?", "Has the CBAM 417 product list been published? Is my product on it?", "Will I pay CBAM?", "Will default values apply to my product?", "Does the 50-tonne threshold protect small exporters?", "Does anything change in 2026 or 2027?", "Are passenger cars covered?", "Are machine tools, valves and bearings in CBAM scope?", "Is my electric motor (8501) on the list?"]],
    ["/tr/icgoruler/skdm-kapsam-genislemesi-2028-mamul-urun", "SKDM 2028: 417 Aşağı Akış Ürün İçin Geçici Uzlaşma", "1 Aralık geçici uzlaşması: SKDM 1 Ocak 2028'den itibaren 417 ürüne genişliyor. Nihai KN listesi kabul bekliyor; makine ve parça üreticisi neyi hazırlamalı?", "/en/insights/cbam-downstream-extension-2028-turkish-manufacturers", "SKDM'nin 2028'de aşağı akış ürünlere genişlemesi: geçici uzlaşmadan sonra makine, parça ve beyaz eşya üreticisi neyi hazırlamalı?", /href="\/tr\/icgoruler\/skdm-varsayilan-degerler-2026-gercek-emisyon"/, /Bilgiler 15 Aralık 2026 itibarıyladır; bu güncellemede eklenen bölümlerin kaynakları 15 Aralık'ta, diğerlerinin 2 Aralık'ta kontrol edildi\. Bu yazı hukuki danışmanlık değildir; ürün bazında kapsam için esas alınacak olan, kabul edilen nihai metin ve gümrük müşavirinizin görüşüdür\. Ganrich Advisory bir hukuk bürosu ya da SKDM doğrulama kuruluşu değildir\./, /geçici siyasi uzlaşmaya/, /Güncelleme: 15 Aralık 2026\. İlk yayın: 20 Kasım 2026\./, ["1 Aralık'ta SKDM için ne kararlaştırıldı?", "Uzlaşma kesin mi, yürürlüğe girdi mi?", "SKDM 417 ürün listesi 2028 için yayımlandı mı? Ürünüm listede mi?", "SKDM bedelini ben mi ödeyeceğim?", "Ürünüme varsayılan değer mi uygulanacak?", "50 tonluk eşik küçük ihracatçıyı korur mu?", "2026 ve 2027'de bir şey değişiyor mu?", "Binek otomobiller kapsama giriyor mu?", "Takım tezgâhı, vana ve rulman SKDM kapsamında mı?", "Elektrik motorum (8501) listede mi?"]],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, footer, deal, updated, questions] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, new RegExp(`rel="canonical" href="https://ganrichadvisory\\.com${path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-11-20"/);
    assert.match(html, /"dateModified":"2026-12-15"/);
    assert.match(html, /<time dateTime="2026-11-20">/);
    assert.match(html, /"@type":"FAQPage"/);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1].replace(/\\u003c/g, "<"))["@graph"];
    const articleNode = graph.find(node => node["@type"] === "Article");
    const faq = graph.find(node => node["@type"] === "FAQPage");
    assert.equal(articleNode.headline, h1, `${path} JSON-LD headline`);
    assert.equal(articleNode.datePublished, "2026-11-20", `${path} JSON-LD datePublished`);
    assert.equal(articleNode.dateModified, "2026-12-15", `${path} JSON-LD dateModified`);
    assert.equal(articleNode.description, description, `${path} JSON-LD description`);
    assert.deepEqual(faq.mainEntity.map(item => item.name), questions, `${path} JSON-LD FAQ`);
    assert.equal(faq.mainEntity.length, 10, `${path} FAQ count`);
    const visibleFaq = text.slice(text.indexOf('class="guide-faq"'), text.indexOf('class="guide-sources"'));
    assert.equal((visibleFaq.match(/<details>/g) ?? []).length, 10, `${path} visible FAQ`);
    assert.match(html, /\/og\/(en|tr)\/guideCbamDownstream\.png/);
    assert.match(html, /\/guides\/guideCbamDownstream-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, footer, `${path} footer`);
    assert.match(text, deal, `${path} states the provisional deal`);
    assert.match(text, updated, `${path} states the update`);
    assert.match(text, /QANDA_25_3089/, `${path} restores the Commission Q&A source`);
    assert.doesNotMatch(text, /30 November|30 Kasım|Mayer Brown|cbam\.news|cbamguide|by weight|ağırlık bazında|uzaktan satış/, `${path} drops superseded wording`);
    assert.doesNotMatch(html, /Yayın öncesi editör notları|Editor notes before go-live|Durum: TASLAK|Status: DRAFT|TASLAK v|DRAFT v|Birincil sorgu|Primary query|Red Team|brief_v3|not part of the article/i, `${path} has no editor notes`);
    assert.doesNotMatch(html, /\*?(Taslak|Draft)\. /, `${path} has no draft label`);
    if (path.startsWith("/en/")) {
      assert.ok(text.indexOf("Türkiye's exposure: pre-agreement estimates") < text.indexOf("Timeline note (15 December 2026)"), `${path} ETS note`);
      assert.ok(text.indexOf("Timeline note (15 December 2026)") < text.indexOf("CBAM machinery parts CN code list: what is in chapters 84 and 85"), `${path} new section`);
      assert.ok(text.indexOf("CBAM machinery parts CN code list: what is in chapters 84 and 85") < text.indexOf("CN code check: a three-step self-screen"), `${path} section order`);
      assert.match(text, /Sections added in this update last checked 15 December 2026; sections not touched in this update: 2 December 2026\./);
    } else {
      assert.ok(text.indexOf("Türkiye'nin maruziyeti: uzlaşma öncesi tahminler") < text.indexOf("Takvim notu (15 Aralık 2026)"), `${path} ETS note`);
      assert.ok(text.indexOf("Takvim notu (15 Aralık 2026)") < text.indexOf("SKDM makine parçaları: 84. ve 85. fasıllarda hangi KN kodları var?"), `${path} new section`);
      assert.ok(text.indexOf("SKDM makine parçaları: 84. ve 85. fasıllarda hangi KN kodları var?") < text.indexOf("KN kodu kontrolü: üç adımlı ön tarama"), `${path} section order`);
      assert.match(text, /Eklenen bölümler en son 15 Aralık 2026'da, bu güncellemede dokunulmayan bölümler 2 Aralık 2026'da kontrol edildi\./);
    }
    assert.doesNotMatch(html, /16646[^"<]{0,120}\.pdf|ST-16646|document\/ST-16646/);
    assert.match(html, /2025\/0419\(COD\)/);
    assert.match(html, /href="https:\/\/oeil\.secure\.europarl\.europa\.eu\/oeil\/en\/procedure-file\?reference=2025\/0419\(COD\)"/, `${path} OEIL href includes (COD)`);
    assert.doesNotMatch(html, /href="https:\/\/oeil\.secure\.europarl\.europa\.eu[^"]*\(COD"/, `${path} OEIL href is not cut before )`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-15", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const withQuery = await render(`${path}?utm_source=linkedin&utm_medium=social&utm_campaign=skdm-2028`);
    assert.equal(withQuery.status, 200, `${path} utm`);
    assert.ok((await withQuery.text()).includes(`<title>${title}</title>`), `${path} utm title`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/cbam-default-values-2026-turkish-steel-aluminium",
    "/en/decision-lab/eu-rule-scope-scanner",
    "/en/decision-lab/cbam-readiness-check",
    "/en/insights/cbam-verifier-turkish-installations-2026",
    "/en/insights/steel-digital-product-passport-espr-turkiye",
    "/en/solutions/cbam-data-readiness",
    "/tr/icgoruler/skdm-varsayilan-degerler-2026-gercek-emisyon",
    "/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi",
    "/tr/karar-laboratuvari/cbam-hazirlik-testi",
    "/tr/icgoruler/skdm-dogrulayici-secimi-2026",
    "/tr/icgoruler/celik-dijital-urun-pasaportu-espr",
    "/tr/cozumler/cbam-veri-hazirligi",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  const enLibrary = shown(await (await render("/en/insights")).text());
  const trLibrary = shown(await (await render("/tr/icgoruler")).text());
  assert.match(enLibrary, /CBAM's 2028 extension to downstream goods after the provisional deal/);
  assert.match(trLibrary, /geçici uzlaşmadan sonra makine, parça ve beyaz eşya üreticisi neyi hazırlamalı\?/);
});

test("publishes the CBAM verifier 2026 guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/cbam-verifier-turkish-installations-2026", "CBAM Verifier 2026: A Guide for Turkish Installations", "Your EU importer needs a verification report for actual emissions. How Turkish installations can pick an accredited CBAM verifier and plan 2026 verification.", "/tr/icgoruler/skdm-dogrulayici-secimi-2026", "Choosing a CBAM verifier in 2026: a guide for Turkish installations", /href="\/en\/insights\/cbam-default-values-2026-turkish-steel-aluminium"/, /Facts as of 18 November 2026\. This article is not legal advice\. Ganrich Advisory is not a CBAM verification body\./, "en-post"],
    ["/tr/icgoruler/skdm-dogrulayici-secimi-2026", "SKDM Doğrulayıcı Seçimi 2026: Türk Tesisleri İçin Rehber", "AB ithalatçınız gerçek emisyon için doğrulama raporu isteyecek. Türk tesisleri akredite SKDM doğrulayıcısını nasıl seçer, 2026 doğrulamasını nasıl planlar?", "/en/insights/cbam-verifier-turkish-installations-2026", "2026 gerçek emisyonları için SKDM doğrulayıcısı: Türk tesisi neye bakmalı?", /href="\/tr\/icgoruler\/skdm-varsayilan-degerler-2026-gercek-emisyon"/, /Bilgiler 18 Kasım 2026 itibarıyladır\. Bu yazı hukuki danışmanlık değildir\. Ganrich Advisory bir SKDM doğrulama kuruluşu değildir\./, "tr-post"],
  ];
  const [sitemap, enFeed, trFeed] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
  ]);
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, footer, utm] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.ok(html.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.ok(html.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-11-18"/);
    assert.match(html, /"dateModified":"2026-11-18"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideCbamVerifier\.png/);
    assert.match(html, /\/guides\/guideCbamVerifier-(en|tr)\.webp/);
    assert.match(html, link, `${path} default-values link`);
    assert.match(html, footer, `${path} footer`);
    assert.doesNotMatch(html, /Yayın öncesi editör notları|Editor notes before go-live|Durum: TASLAK|Status: DRAFT|Birincil sorgu|Primary query|TR taslak|EN draft|brief_v3|Red Team|not part of the article/i, `${path} has no editor notes`);
    assert.doesNotMatch(html, /\*?(Taslak|Draft)\. /, `${path} has no draft label`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-11-18", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    const withQuery = await render(`${path}?utm_source=linkedin&utm_medium=social&utm_campaign=skdm-dogrulayici&utm_content=${utm}`);
    assert.equal(withQuery.status, 200, `${path} utm`);
    assert.ok((await withQuery.text()).includes(`<title>${title}</title>`), `${path} utm title`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/cbam-default-values-2026-turkish-steel-aluminium",
    "/en/insights/cbam-2026-update-tr-ets-cop31",
    "/en/insights/turkiye-ets-market-registry-cbam",
    "/en/decision-lab/cbam-readiness-check",
    "/en/solutions/cbam-data-readiness",
    "/en/insights/uk-cbam-2027-turkish-exporters",
    "/tr/icgoruler/skdm-varsayilan-degerler-2026-gercek-emisyon",
    "/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets",
    "/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm",
    "/tr/karar-laboratuvari/cbam-hazirlik-testi",
    "/tr/cozumler/cbam-veri-hazirligi",
    "/tr/icgoruler/ingiltere-skdm-2027-ihracatci",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  for (const link of internal) {
    if (link.endsWith("/feed.xml")) continue;
    assert.equal((await render(link)).status, 200, `internal link ${link}`);
  }
  assert.match(await (await render("/en/insights")).text(), /Choosing a CBAM verifier in 2026: a guide for Turkish installations/);
  assert.match(await (await render("/tr/icgoruler")).text(), /2026 gerçek emisyonları için SKDM doğrulayıcısı: Türk tesisi neye bakmalı\?/);
});

test("publishes every guide in both feeds and llms files, and dates only editorially dated sitemap URLs", async () => {
  const [{ guides, guideLastmod }, { notes }, { phaseTwoInsightArticles }] = await Promise.all([
    import("../scripts/load-guides.mjs"),
    import("../app/advisory-note-content.ts"),
    import("../app/phase-two-insights.ts"),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  // A guide may be dated up to two calendar days ahead when the pull request is scheduled to publish then.
  const scheduledThrough = new Date(new Date(`${today}T00:00:00Z`).getTime() + 2 * 86400000).toISOString().slice(0, 10);
  const assertIsoDate = (value, label) => {
    assert.match(value, /^\d{4}-\d{2}-\d{2}$/, label);
    const [year, month, day] = value.split("-").map(Number);
    assert.equal(new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10), value, label);
    assert.ok(value <= scheduledThrough, `${label} is in the future (${value})`);
  };
  for (const guide of guides) {
    assertIsoDate(guide.date, `${guide.key} published`);
    assertIsoDate(guideLastmod(guide), `${guide.key} lastmod`);
    assert.ok(guideLastmod(guide) >= guide.date, guide.key);
  }

  const expected = new Map();
  const add = (path, date) => {
    assert.ok(!expected.has(path), `duplicate dated path ${path}`);
    expected.set(path, date);
  };
  for (const guide of guides) {
    add(`/en/${guide.en.path}`, guideLastmod(guide));
    add(`/tr/${guide.tr.path}`, guideLastmod(guide));
  }
  for (const article of phaseTwoInsightArticles.en) add(`/en/insights/${article.slug}`, article.date);
  for (const article of phaseTwoInsightArticles.tr) add(`/tr/icgoruler/${article.slug}`, article.date);
  // Only guides and legacy articles carry an editorial date; every other page omits lastmod.
  assert.equal(expected.size, 50);

  const [enFeed, trFeed, llms, llmsFull, sitemap, greenDeal, cbamGuide, craGuide, home, solution] = await Promise.all([
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
    render("/llms-full.txt").then(response => response.text()),
    render("/sitemap.xml").then(response => response.text()),
    render("/en/insights/turkiye-green-deal-action-plan-2026-2030-exporters").then(response => response.text()),
    render("/en/insights/cbam-2026-update-tr-ets-cop31").then(response => response.text()),
    render("/en/insights/cra-reporting-white-goods-refrigeration").then(response => response.text()),
    render("/en").then(response => response.text()),
    render("/en/solutions/cbam-data-readiness").then(response => response.text()),
  ]);

  const enItems = feedItems(enFeed);
  const trItems = feedItems(trFeed);
  const reportLinks = (items) => items.filter(item => /<link>[^<]*\/(?:insights\/report|icgoruler\/rapor)\//.test(item)).length;
  assert.equal(enItems.length, notes.en.length + phaseTwoInsightArticles.en.length + guides.length + reportLinks(enItems));
  assert.equal(trItems.length, notes.tr.length + phaseTwoInsightArticles.tr.length + guides.length + reportLinks(trItems));
  assert.equal(guides.length, 19);

  const guideNewest = guides.reduce((max, guide) => guideLastmod(guide) > max ? guideLastmod(guide) : max, "0000-00-00");
  const articleNewest = phaseTwoInsightArticles.en.reduce((max, article) => article.date > max ? article.date : max, "0000-00-00");
  const noteDate = "2026-10-22";
  const feedNewest = [guideNewest, articleNewest, noteDate].reduce((max, date) => date > max ? date : max);
  for (const [feed, reports] of [[enFeed, reportLinks(enItems)], [trFeed, reportLinks(trItems)]]) {
    const lastBuild = feed.match(/<lastBuildDate>([^<]+)<\/lastBuildDate>/)?.[1];
    assert.ok(lastBuild, "lastBuildDate");
    // Date-only editorial values are stamped at noon UTC, so a same-day revision is not a future date.
    assert.ok(new Date(lastBuild).toISOString().slice(0, 10) <= scheduledThrough, lastBuild);
    if (reports === 0) assert.equal(lastBuild, new Date(`${feedNewest}T12:00:00Z`).toUTCString());
  }

  for (const guide of guides) {
    for (const [feed, lang] of [[enFeed, "en"], [trFeed, "tr"]]) {
      const path = `/${lang}/${guide[lang].path}`;
      const link = `https://ganrichadvisory.com${path}`;
      const item = feedItems(feed).find(block => block.includes(`<link>${link}</link>`));
      assert.ok(item, `${path} in ${lang} feed`);
      assert.ok(item.includes(`<title>${escapeFeedXml(guide[lang].title)}</title>`), `${path} title`);
      assert.ok(item.includes(`<description>${escapeFeedXml(guide[lang].description)}</description>`), `${path} description`);
      assert.ok(item.includes(`<pubDate>${new Date(`${guide.date}T12:00:00Z`).toUTCString()}</pubDate>`), `${path} pubDate`);
      assert.ok(llms.includes(`[${guide[lang].title}](${link})`), `${path} in llms.txt`);
      assert.ok(llms.includes(guide[lang].description), `${path} description in llms.txt`);
      assert.ok(llmsFull.includes(`URL: ${link}`), `${path} in llms-full.txt`);
      assert.ok(llmsFull.includes(guide[lang].h1), `${path} body in llms-full.txt`);
      assert.ok(llmsFull.includes(`${lang === "en" ? "Published" : "Yayın"}: ${guide.date}`), `${path} publication date in llms-full.txt`);
    }
  }

  const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
  assert.equal(blocks.length, 156); // +2 EUDR certificates and waste exemption guide (23 Dec 2026); +2 EU market entry guide (18 Dec 2026); +2 Machinery Regulation guide (16 Dec 2026); +2 TR ETS free-allocation guide (10 Dec 2026); +2 DPP Registry guide (2 Dec 2026); +2 CBAM declaration guide (25 Nov 2026); +2 supplier data hub, +2 accessibility statement, +2 supplier data guide, +2 rule terms page, +2 PPWR hub, +2 buyer question bank, +2 TR ETS hub, +2 CRA hub, +2 CBAM hub, +2 EUDR hub (22 Nov 2026); 146 until 5 programmes were retired and 6 generic tools set to noindex (22 Nov 2026)
  const seen = new Set();
  for (const block of blocks) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    assert.ok(loc, block.slice(0, 80));
    const path = new URL(loc).pathname;
    assert.ok(!seen.has(path), `duplicate sitemap URL ${path}`);
    seen.add(path);
    const value = block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1];
    if (!value) {
      assert.ok(!expected.has(path), `${path} has an editorial date but no lastmod`);
      continue;
    }
    assertIsoDate(value.slice(0, 10), path);
    assert.ok(value.slice(0, 10) <= scheduledThrough, value);
    assert.equal(value, expected.get(path), `${path} lastmod`);
  }
  for (const path of expected.keys()) assert.ok(seen.has(path), `${path} missing from sitemap`);
  assert.equal(blocks.filter(block => block.includes("<lastmod>")).length, 50);
  for (const path of ["/en", "/tr", "/en/solutions", "/en/solutions/cbam-data-readiness", "/en/decision-lab", "/en/insights"]) {
    const block = blocks.find(item => item.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.ok(!block.includes("<lastmod>"), `${path} has no editorial date and must omit lastmod`);
  }

  // Visible publication dates stay the editorial date. JSON-LD dateModified follows the revision.
  assert.match(greenDeal, /<time dateTime="2026-11-11">/);
  assert.match(greenDeal, /"datePublished":"2026-11-11"/);
  assert.match(greenDeal, /"dateModified":"2026-11-11"/);
  assert.match(cbamGuide, /<time dateTime="2026-11-03">/);
  assert.match(cbamGuide, /"datePublished":"2026-11-03"/);
  assert.match(cbamGuide, /"dateModified":"2026-11-13"/);
  assert.match(craGuide, /<time dateTime="2026-11-05">/);
  assert.match(craGuide, /"datePublished":"2026-11-05"/);
  assert.match(craGuide, /"dateModified":"2026-11-07"/);
  assert.doesNotMatch(home, /"dateModified"/);
  assert.doesNotMatch(solution, /"dateModified"/);
  assert.match(greenDeal, /rel="canonical" href="https:\/\/ganrichadvisory\.com\/en\/insights\/turkiye-green-deal-action-plan-2026-2030-exporters"/);
  assert.match(greenDeal, /hrefLang="tr"/);
});

test("long-form guides end with a topic-specific next step", async () => {
  const en = await (await render("/en/insights/cbam-verifier-turkish-installations-2026")).text();
  assert.match(en, /class="guide-next-step"/);
  assert.match(en, /Choosing a verifier\? Ask for a neutral shortlist\./);
  assert.match(en, /href="\/en\/contact\?service=toolSelection"/);
  assert.ok(en.indexOf("guide-next-step") < en.indexOf("guide-sources"), "next step comes before the source list");
  const tr = await (await render("/tr/icgoruler/skdm-dogrulayici-secimi-2026")).text();
  assert.match(tr, /Doğrulayıcı mı seçiyorsunuz\? Tarafsız bir kısa liste isteyin\./);
  assert.match(tr, /href="\/tr\/iletisim\?service=toolSelection"/);
  const { guides } = await import("../scripts/load-guides.mjs");
  const { guideNextSteps } = await import("../app/guide-next-steps.ts");
  for (const g of guides) assert.ok(guideNextSteps[g.key], `${g.key} has a next step`);
});

test("home page leads with EU buyer requests and the scope scanner", async () => {
  const en = await (await render("/en")).text();
  assert.match(en, /href="\/en\/decision-lab\/eu-rule-scope-scanner"[^>]*>Which EU rules reach your products\?/);
  assert.ok(en.indexOf("buyer-desk-tile") < en.indexOf("Which request is on your desk?"), "buyer desk comes before the request cards");
  assert.match(en, /href="\/en\/solutions\/cbam-data-readiness"><h3>Emissions data for each product/);
  assert.match(en, /href="\/en\/solutions\/supplier-sustainability-data"><h3>Supplier sustainability questionnaires/);
  assert.doesNotMatch(en, /Energy and water now shape the margin|order desk and online sales need help|New: EU Buyer Request Desk/);
  const tr = await (await render("/tr")).text();
  assert.match(tr, /Hangi AB kuralları ürünlerinizi etkiliyor\?/);
  assert.match(tr, /Masanızda hangi talep var\?/);
  assert.doesNotMatch(tr, /Enerji ve su marjı belirliyor|Yeni: AB Alıcı Talep Masası/);
});

test("renders page content inside <main> without a loading fallback", async () => {
  for (const path of ["/en", "/tr", "/en/contact", "/tr/cozumler", "/en/insights/cbam-verifier-turkish-installations-2026", "/en/decision-lab/eu-rule-scope-scanner"]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const main = html.match(/<main id="content">([\s\S]*?)<\/main>/);
    assert.ok(main, `${path}: <main> is present`);
    assert.match(main[1], /<h1[\s>]/, `${path}: the H1 is server-rendered inside <main>`);
    assert.doesNotMatch(html, /<div hidden id="S:\d+">/, `${path}: no hidden streamed content`);
    assert.doesNotMatch(html, /route-loading|Loading…|Yükleniyor…/, `${path}: no loading fallback`);
  }
});

test("shows a founder card with photo, name and LinkedIn on the home page", async () => {
  for (const [p, name] of [["/en", "Ahmed Furkan Gul"], ["/tr", "Ahmed Furkan Gül"]]) {
    const html = await (await render(p)).text();
    assert.match(html, /<div class="founder-card"><img src="\/people\/ahmed-furkan-gul-192-v2.webp"/, p);
    assert.match(html, new RegExp(`<strong>${name}</strong>`), p);
    assert.match(html, /href="https:\/\/www.linkedin.com\/in\/furkangul\/"/, p);
  }
});

test("opens every guide with a short answer box in both languages", async () => {
  const { guides } = await import("../scripts/load-guides.mjs");
  const paths = guides.flatMap(g => [`/en/${g.en.path}`, `/tr/${g.tr.path}`]);
  for (const p of paths) {
    const html = await (await render(p)).text();
    assert.match(html, /<aside class="guide-short-answer" aria-label="(Short answer|Kısa cevap)">/, p);
  }
});

test("uses one name per section: Insights for the library, Guide for long-form notes, Readiness checks for the tools", async () => {
  const [guide, lib, check] = await Promise.all(["/en/insights/cbam-verifier-turkish-installations-2026", "/tr/icgoruler", "/en/decision-lab/cbam-readiness-check"].map(p => render(p).then(r => r.text())));
  assert.match(guide, /<p class="kicker">Guide(<!-- -->)? · /);
  assert.match(guide, /All insights/);
  assert.doesNotMatch(guide, /Technical note ·|All technical notes/);
  assert.match(lib, /İÇGÖRÜLER/);
  assert.doesNotMatch(lib, /TEKNİK NOTLAR/);
  assert.match(check, /"name":"Readiness checks"/);
  const feed = await (await render("/en/feed.xml")).text();
  assert.doesNotMatch(feed, /The Ganrich Brief/);
});

test("retires off-positioning programmes with 410 Gone and keeps generic decision tools out of the index", async () => {
  // 308 to the programme list was reported by Google as Soft 404 (14 Dec 2026), so these answer 410 now.
  for (const path of ["/en/solutions/measured-energy-retrofit", "/tr/cozumler/gunes-ve-depolama-karari", "/en/solutions/industrial-water-balance", "/tr/cozumler/yapay-zeka-siparis-masasi", "/en/solutions/e-commerce-margin-clarity"]) {
    const response = await render(path);
    assert.equal(response.status, 410, path);
    assert.equal(response.headers.get("location"), null, path);
  }
  const tool = await render("/en/decision-lab/decision-framer");
  assert.equal(tool.status, 200);
  assert.match(await tool.text(), /<meta name="robots" content="noindex, follow"/);
  const sitemap = await (await render("/sitemap.xml")).text();
  assert.doesNotMatch(sitemap, /measured-energy-retrofit|ai-order-desk|decision-framer|decision-atlas|ai-value-lens|board-brief|market-entry-compass|changelog/);
  const [hub, contact, llms] = await Promise.all(["/en/solutions", "/en/contact", "/llms.txt"].map(path => render(path).then(r => r.text())));
  for (const html of [hub, contact, llms]) assert.doesNotMatch(html, /Measured Energy Retrofit|Solar and Storage Decision|Industrial Water Balance|AI Order Desk Assistant|E-commerce Margin Clarity/);
});

test("publishes the EUDR rule hub in both languages and links it from the guide, programme and calendar", async () => {
  for (const [p, h1] of [["/en/insights/eudr", /EUDR for Turkish exporters/], ["/tr/icgoruler/eudr", /Türk ihracatçılar için EUDR/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.match(html, /<aside class="guide-short-answer"/, p);
    assert.match(html, /<ol class="hub-dates">/, p);
    assert.match(html, /"@type":"FAQPage"/, p);
    assert.match(html, /hrefLang="(en|tr)"/, p);
  }
  for (const p of ["/en/insights/eudr-30-december-2026-turkish-exporters", "/en/solutions/eudr-traceability", "/en/insights/eu-regulation-calendar"]) {
    assert.match(await (await render(p)).text(), /href="\/en\/insights\/eudr"/, p);
  }
  const sitemap = await (await render("/sitemap.xml")).text();
  assert.match(sitemap, /https:\/\/ganrichadvisory.com\/tr\/icgoruler\/eudr</);
  assert.match(await (await render("/llms.txt")).text(), /EU rule hubs/);
});

test("publishes the CBAM rule hub with all CBAM guides and links it from the programme", async () => {
  for (const [p, h1, guide] of [["/en/insights/cbam", /CBAM for Turkish exporters/, /href="\/en\/insights\/cbam-verifier-turkish-installations-2026"/], ["/tr/icgoruler/skdm", /Türk ihracatçılar için SKDM/, /href="\/tr\/icgoruler\/skdm-dogrulayici-secimi-2026"/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.match(html, guide, p);
    assert.match(html, /"@type":"FAQPage"/, p);
  }
  assert.match(await (await render("/en/solutions/cbam-data-readiness")).text(), /href="\/en\/insights\/cbam"/);
});

test("publishes the CRA rule hub with both CRA guides", async () => {
  for (const [p, h1] of [["/en/insights/cra", /Cyber Resilience Act for Turkish manufacturers/], ["/tr/icgoruler/cra", /Türk üreticiler için Siber Dayanıklılık Yasası/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.match(html, /"@type":"FAQPage"/, p);
  }
  assert.match(await (await render("/en/solutions/cra-incident-readiness")).text(), /href="\/en\/insights\/cra"/);
});

test("publishes the Türkiye ETS rule hub and links it from the programme", async () => {
  for (const [p, h1] of [["/en/insights/turkiye-ets", /Türkiye ETS for covered plants/], ["/tr/icgoruler/tr-ets", /Kapsamdaki tesisler için Türkiye ETS/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.match(html, /27 (January|Ocak) 2027/, p);
    assert.match(html, /"@type":"FAQPage"/, p);
  }
  assert.match(await (await render("/en/solutions/turkiye-ets-readiness")).text(), /href="\/en\/insights\/turkiye-ets"/);
});

test("publishes the EU Buyer Question Bank with 20 sourced answers and links it from the hubs", async () => {
  for (const [p, h1] of [["/en/insights/eu-buyer-questions", /The questions your EU buyer will ask/], ["/tr/icgoruler/ab-alici-sorulari", /AB alıcınızın soracağı sorular/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.equal((html.match(/class="qb-item"/g) ?? []).length, 20, p);
    const faq = html.match(/"@type":"FAQPage"[\s\S]*?"mainEntity":\[([\s\S]*?)\]\}/)?.[1] ?? "";
    assert.equal((faq.match(/"@type":"Question"/g) ?? []).length, 20, p);
  }
  assert.match(await (await render("/en/insights/cbam")).text(), /href="\/en\/insights\/eu-buyer-questions#cbam"/);
  assert.match(await (await render("/tr/icgoruler/tr-ets")).text(), /href="\/tr\/icgoruler\/ab-alici-sorulari#trets"/);
});

test("lists the rule hubs at the top of the Insights library", async () => {
  for (const [p, hrefs] of [["/en/insights", ["/en/insights/cbam", "/en/insights/eudr", "/en/insights/cra", "/en/insights/turkiye-ets"]], ["/tr/icgoruler", ["/tr/icgoruler/skdm", "/tr/icgoruler/eudr", "/tr/icgoruler/cra", "/tr/icgoruler/tr-ets"]]]) {
    const html = await (await render(p)).text();
    assert.match(html, /class="section hub-strip"/, p);
    for (const href of hrefs) assert.ok(html.includes(`href="${href}"`), `${p} links ${href}`);
    assert.ok(html.includes(p.startsWith("/en") ? `href="/en/insights/eu-buyer-questions"` : `href="/tr/icgoruler/ab-alici-sorulari"`), `${p} links the question bank`);
  }
});

test("sends a trial Content-Security-Policy in report-only mode", async () => {
  const res = await render("/en");
  const csp = res.headers.get("content-security-policy-report-only") ?? "";
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /script-src 'self' 'unsafe-inline' https:\/\/static\.cloudflareinsights\.com/);
  assert.match(res.headers.get("content-security-policy") ?? "", /frame-ancestors 'self'/);
});

test("publishes the PPWR rule hub with the PPWR whitepaper and links it from the programme", async () => {
  for (const [p, h1, report] of [["/en/insights/ppwr", /PPWR for Turkish exporters/, "/en/insights/report/ppwr-packaging-file-7d6aa9bd"], ["/tr/icgoruler/ppwr", /Türk ihracatçılar için PPWR/, "/tr/icgoruler/rapor/ppwr-ambalaj-dosyasi-65f6be90"]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.ok(html.includes(`href="${report}"`), p);
    assert.match(html, /"@type":"FAQPage"/, p);
    assert.doesNotMatch(html, /eu-buyer-questions#ppwr|ab-alici-sorulari#ppwr/, p);
  }
  assert.match(await (await render("/en/solutions/eu-packaging-compliance")).text(), /href="\/en\/insights\/ppwr"/);
  assert.match(await (await render("/en/insights")).text(), /href="\/en\/insights\/ppwr"/);
});

test("publishes the EU rule terms page built from the hub glossaries", async () => {
  for (const [p, h1, term] of [["/en/insights/eu-rule-terms", /EU rule terms in English and Turkish/, /Yetkili SKDM beyan sahibi/], ["/tr/icgoruler/ab-kural-terimleri", /AB kural terimleri, Türkçe ve İngilizce/, /Authorised CBAM declarant/]]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.match(html, term, p);
    assert.equal((html.match(/<table>/g) ?? []).length, 6, p); // one table per rule hub
  }
  assert.match(await (await render("/en/insights/cbam")).text(), /href="\/en\/insights\/eu-rule-terms"/);
});

test("publishes an accessibility statement in both languages, linked from every footer", async () => {
  for (const [path, pair, h1, home] of [
    ["/en/accessibility", "/tr/erisilebilirlik", "Accessibility statement", "/en"],
    ["/tr/erisilebilirlik", "/en/accessibility", "Erişilebilirlik beyanı", "/tr"],
  ]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /WCAG\) 2\.1/);
    assert.match(html, /furkangul@ganrichadvisory\.com/);
    assert.match(html, /22 (November|Kasım) 2026/);
    assert.ok((await (await render(home)).text()).includes(`href="${path}"`), `${home} footer links ${path}`);
  }
});

test("publishes the supplier sustainability data guide with the Omnibus cap and the product-rule split", async () => {
  const pages = [
    ["/en/insights/supplier-sustainability-data-omnibus-2027", "/tr/icgoruler/tedarikci-surdurulebilirlik-verisi-omnibus-2027", /Directive \(EU\) 2026\/470/, /up to 1,000 employees/, ["/en/insights/cbam", "/en/insights/eudr", "/en/insights/ppwr", "/en/insights/eu-buyer-questions", "/en/solutions/supplier-sustainability-data"]],
    ["/tr/icgoruler/tedarikci-surdurulebilirlik-verisi-omnibus-2027", "/en/insights/supplier-sustainability-data-omnibus-2027", /\(AB\) 2026\/470/, /1\.000&#x27;e kadar çalışanı|1\.000'e kadar çalışanı/, ["/tr/icgoruler/skdm", "/tr/icgoruler/eudr", "/tr/icgoruler/ppwr", "/tr/icgoruler/ab-alici-sorulari", "/tr/cozumler/tedarikci-surdurulebilirlik-verisi"]],
  ];
  for (const [path, pair, directive, cap, links] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, directive, `${path} cites Omnibus I`);
    assert.match(html, /2026\/1560/, `${path} cites the voluntary standard`);
    assert.match(html, cap, `${path} states the cap`);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /\/og\/(en|tr)\/guideSupplierData\.png/);
    assert.match(html, /\/guides\/guideSupplierData-(en|tr)\.webp/);
    assert.doesNotMatch(html, /€|EUR \d|\d+ (million|billion|milyon|milyar)/, `${path} has no amounts`);
    for (const link of links) {
      assert.ok(html.includes(`href="${link}"`), `${path} links ${link}`);
      assert.equal((await render(link)).status, 200, link);
    }
  }
});

test("publishes the CBAM declaration 2027 guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/cbam-declaration-draft-rules-2027-turkish-suppliers", "CBAM Declaration 2027: Draft Rules for Turkish Suppliers", "The feedback period on the Commission's draft CBAM declaration rules closed on 17 Dec 2026: what changes for 2027 and the data Turkish suppliers will need.", "/tr/icgoruler/skdm-beyani-2027-taslak-uygulama-tuzugu", "CBAM declaration 2027: what the Commission's draft rules mean for Turkish suppliers", /href="\/en\/insights\/cbam-verifier-turkish-installations-2026"/, /Information as of 25 November 2026/],
    ["/tr/icgoruler/skdm-beyani-2027-taslak-uygulama-tuzugu", "SKDM Beyanı 2027: Taslak Kurallar ve Türk Tedarikçi", "SKDM beyanı uygulama tüzüğü taslağında görüş süresi 17 Aralık 2026'da kapandı. 2027'deki ilk beyanda ne değişiyor, Türk tedarikçi hangi veriyi hazırlamalı?", "/en/insights/cbam-declaration-draft-rules-2027-turkish-suppliers", "SKDM beyanı 2027: Komisyon'un taslak kuralları Türk tedarikçiye ne söylüyor?", /href="\/tr\/icgoruler\/skdm-dogrulayici-secimi-2026"/, /Bilgiler 25 Kasım 2026 itibarıyla/],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, footer] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/cbam-declaration-draft-rules-2027-turkish-suppliers"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-11-25"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideCbamDeclaration\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideCbamDeclaration\.png/);
    assert.match(html, /\/guides\/guideCbamDeclaration-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, footer, `${path} disclaimer`);
    assert.doesNotMatch(html, /Birincil sorgu|Primary query|Status \(internal|Durum \(iç not|Red Team|Furkan publishes|Furkan Bey yayımlar/i, `${path} has no internal notes`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-11-25", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/cbam-default-values-2026-turkish-steel-aluminium",
    "/en/insights/cbam-verifier-turkish-installations-2026",
    "/en/insights/turkiye-ets-market-registry-cbam",
    "/en/decision-lab/cbam-readiness-check",
    "/en/insights/cbam-2026-update-tr-ets-cop31",
    "/en/solutions/cbam-data-readiness",
    "/en/insights/cbam-downstream-extension-2028-turkish-manufacturers",
    "/tr/icgoruler/skdm-varsayilan-degerler-2026-gercek-emisyon",
    "/tr/icgoruler/skdm-dogrulayici-secimi-2026",
    "/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm",
    "/tr/karar-laboratuvari/cbam-hazirlik-testi",
    "/tr/icgoruler/skdm-2026-guncel-sertifika-fiyati-tr-ets",
    "/tr/cozumler/cbam-veri-hazirligi",
    "/tr/icgoruler/skdm-kapsam-genislemesi-2028-mamul-urun",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  assert.match(shown(await (await render("/en/insights")).text()), /CBAM declaration 2027: what the Commission's draft rules mean for Turkish suppliers/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /SKDM beyanı 2027: Komisyon'un taslak kuralları Türk tedarikçiye ne söylüyor\?/);
  assert.match(await (await render("/en/insights/cbam")).text(), /href="\/en\/insights\/cbam-declaration-draft-rules-2027-turkish-suppliers"/);
  assert.match(await (await render("/tr/icgoruler/skdm")).text(), /href="\/tr\/icgoruler\/skdm-beyani-2027-taslak-uygulama-tuzugu"/);
});

test("publishes the DPP Registry guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/dpp-registry-turkish-exporters-2026", "DPP Registry 2026: What Turkish Exporters Should Prepare", "The EU DPP Registry is live; batteries first on 18 Feb 2027. Who registers, when an eIDAS e-seal is needed, and what Turkish exporters should prepare.", "/tr/icgoruler/dpp-kayit-sistemi-ihracatci-2026", "The EU DPP Registry is live: what Turkish exporters should prepare before 18 February 2027", /href="\/en\/insights\/steel-digital-product-passport-espr-turkiye"/, /This article is not legal advice\./, /2026\/1778/, /Prepare the battery passport registration\./],
    ["/tr/icgoruler/dpp-kayit-sistemi-ihracatci-2026", "DPP Kayıt Sistemi 2026: Türk İhracatçı Neyi Hazırlamalı?", "DPP Kayıt Sistemi açıldı; batarya pasaportu 18 Şubat 2027'de başlıyor. Kaydı kim yapar, eIDAS e-mühür ne zaman gerekir, Türk ihracatçı neyi hazırlamalı?", "/en/insights/dpp-registry-turkish-exporters-2026", "DPP Kayıt Sistemi açıldı: Türk ihracatçı 18 Şubat 2027 öncesinde neyi hazırlamalı?", /href="\/tr\/icgoruler\/celik-dijital-urun-pasaportu-espr"/, /Bu yazı hukuki tavsiye değildir\./, /2026\/1778/, /Batarya pasaportu kaydını hazırlayın\./],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, disclaimer, citation, nextStep] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.ok(html.includes(`<title>${title}</title>`), `${path} title`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/dpp-registry-turkish-exporters-2026"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-12-02"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideDppRegistry\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideDppRegistry\.png/);
    assert.match(html, /\/guides\/guideDppRegistry-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, disclaimer, `${path} disclaimer`);
    assert.match(text, citation, `${path} citation`);
    assert.match(text, nextStep, `${path} next step`);
    assert.match(text, /30 (November|Kasım) 2026/, `${path} checked date`);
    assert.doesNotMatch(html, /Birincil sorgu|Primary query|Title etiketi|Title tag|Red Team|sources_v2/i, `${path} has no internal notes`);
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/eli\/reg_impl\/2026\/1778\/oj\/eng"/, `${path} links 2026/1778`);
    assert.match(html, /href="https:\/\/ec\.europa\.eu\/info\/law\/better-regulation\/have-your-say\/initiatives\/16473"/, `${path} links Have Your Say`);
    assert.match(html, /class="guide-sources"/, `${path} sources list`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-02", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/steel-digital-product-passport-espr-turkiye",
    "/en/decision-lab/eu-rule-scope-scanner",
    "/en/solutions/battery-passport-readiness",
    "/en/solutions/textile-ecodesign-readiness",
    "/en/insights/eu-regulation-calendar",
    "/en/insights/report/battery-passport-data-supply-chain-9f541303",
    "/en/insights/report/espr-textiles-after-destruction-ban-22b37a1c",
    "/tr/icgoruler/celik-dijital-urun-pasaportu-espr",
    "/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi",
    "/tr/cozumler/batarya-pasaportu-hazirligi",
    "/tr/cozumler/tekstilde-ekotasarim-hazirligi",
    "/tr/icgoruler/ab-mevzuat-takvimi",
    "/tr/icgoruler/rapor/batarya-pasaportu-veri-zinciri-11d198db",
    "/tr/icgoruler/rapor/espr-tekstil-imha-yasagindan-sonra-9b18a3aa",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  assert.match(shown(await (await render("/en/insights")).text()), /The EU DPP Registry is live: what Turkish exporters should prepare before 18 February 2027/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /DPP Kayıt Sistemi açıldı: Türk ihracatçı 18 Şubat 2027 öncesinde neyi hazırlamalı\?/);
});

test("publishes the Türkiye ETS free allocation guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/turkiye-ets-free-allocation-guidance-sub-installations", "Türkiye ETS Free Allocation Guides: Sub-installations", "Türkiye ETS free allocation guides published 2 Dec 2026: sub-installation types, six iron-steel benchmarks, İMP due 27 Jan 2027, first FSR due 30 Apr 2027.", "/tr/icgoruler/tr-ets-ucretsiz-tahsisat-kilavuzu-alt-tesis", "Türkiye ETS free allocation guides: how to build sub-installations and fill in the İMP", /href="\/en\/insights\/cbam-default-values-2026-turkish-steel-aluminium"/, /Status: current as of 4 December 2026/, /not a law firm/, /Draft the sub-installations before the İMP is due\./],
    ["/tr/icgoruler/tr-ets-ucretsiz-tahsisat-kilavuzu-alt-tesis", "TR ETS Ücretsiz Tahsisat Kılavuzları: Alt Tesis, İMP", "TR ETS kılavuzları yayımlandı: alt tesis türleri, demir-çelikte 6 ürün kıyası, İMP için 27 Ocak 2027 ve FSR için 30 Nisan 2027 tarihleri. Tesis ne yapmalı?", "/en/insights/turkiye-ets-free-allocation-guidance-sub-installations", "TR ETS ücretsiz tahsisat kılavuzları: alt tesislerinizi nasıl kurarsınız, İMP'ye ne yazarsınız?", /href="\/tr\/icgoruler\/skdm-varsayilan-degerler-2026-gercek-emisyon"/, /Durum: 4 Aralık 2026 itibarıyla güncel/, /bir hukuk bürosu değildir/, /İMP son tarihinden önce alt tesis taslağını çıkarın\./],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, statusLine, disclaimer, nextStep] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.equal(html.match(/<title>([^<]*)<\/title>/)?.[1], title, `${path} title`);
    assert.ok([...title].length <= 60, `${path} title length ${[...title].length}`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/turkiye-ets-free-allocation-guidance-sub-installations"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"headline":"Türkiye ETS free allocation guides: how to build sub-installations and fill in the İMP"|"headline":"TR ETS ücretsiz tahsisat kılavuzları: alt tesislerinizi nasıl kurarsınız, İMP'ye ne yazarsınız\?"/);
    assert.match(html, /"datePublished":"2026-12-10"/);
    assert.match(html, /"dateModified":"2026-12-10"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideTrEtsAllocation\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideTrEtsAllocation\.png/);
    assert.match(html, /\/guides\/guideTrEtsAllocation-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, statusLine, `${path} status line`);
    assert.match(text, disclaimer, `${path} disclaimer`);
    assert.match(text, nextStep, `${path} next step`);
    assert.match(text, /4 (December|Aralık) 2026/, `${path} checked date`);
    assert.doesNotMatch(html, /v2_clean|v3_polish|Red Team|Türkçe cilalı|Publication-ready text/i, `${path} has no internal status note`);
    assert.match(html, /href="https:\/\/www\.iklim\.gov\.tr\/tr-ets-kapsaminda-alt-tesis-olusturulmasi-ve-ucretsiz-tahsisatlara-dair-kilavuzlar-yayimlandi-duyuru-1052"/, `${path} links announcement 1052`);
    assert.match(html, /class="guide-sources"/, `${path} sources list`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-10", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/solutions/turkiye-ets-readiness",
    "/en/insights/turkiye-ets",
    "/en/insights/report/turkiye-ets-pilot-monitoring-plan-8fa4535e",
    "/en/insights/turkiye-ets-market-registry-cbam",
    "/en/decision-lab",
    "/en/insights/cbam-default-values-2026-turkish-steel-aluminium",
    "/tr/cozumler/turkiye-ets-hazirligi",
    "/tr/icgoruler/tr-ets",
    "/tr/icgoruler/rapor/turkiye-ets-pilotu-izleme-plani-98334c09",
    "/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm",
    "/tr/karar-laboratuvari",
    "/tr/icgoruler/skdm-varsayilan-degerler-2026-gercek-emisyon",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  assert.match(await (await render("/en/insights/turkiye-ets")).text(), /href="\/en\/insights\/turkiye-ets-free-allocation-guidance-sub-installations"/);
  assert.match(await (await render("/tr/icgoruler/tr-ets")).text(), /href="\/tr\/icgoruler\/tr-ets-ucretsiz-tahsisat-kilavuzu-alt-tesis"/);
  assert.match(shown(await (await render("/en/insights")).text()), /Türkiye ETS free allocation guides: how to build sub-installations and fill in the İMP/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /TR ETS ücretsiz tahsisat kılavuzları: alt tesislerinizi nasıl kurarsınız, İMP'ye ne yazarsınız\?/);
});

test("publishes the supplier data rule hub with its guide and paper and links it from the programme", async () => {
  for (const [p, h1, guide, report] of [
    ["/en/insights/supplier-data", /Supplier sustainability data: what your EU customers can still ask you for/, "/en/insights/supplier-sustainability-data-omnibus-2027", "/en/insights/report/supplier-sustainability-data-after-omnibus-97a36c53"],
    ["/tr/icgoruler/tedarikci-verisi", /Tedarikçi sürdürülebilirlik verisi: AB müşteriniz sizden hâlâ ne isteyebilir\?/, "/tr/icgoruler/tedarikci-surdurulebilirlik-verisi-omnibus-2027", "/tr/icgoruler/rapor/tedarikci-surdurulebilirlik-verisi-omnibus-82382d59"],
  ]) {
    const res = await render(p);
    assert.equal(res.status, 200, p);
    const html = await res.text();
    assert.match(html, h1, p);
    assert.ok(html.includes(`href="${guide}"`), `${p} links the guide`);
    assert.ok(html.includes(`href="${report}"`), `${p} links the paper`);
    assert.match(html, /2026\/1560/, p);
    assert.match(html, /"@type":"FAQPage"/, p);
    assert.doesNotMatch(html, /€|EUR \d/, p);
  }
  assert.match(await (await render("/en/solutions/supplier-sustainability-data")).text(), /href="\/en\/insights\/supplier-data"/);
  assert.match(await (await render("/tr/icgoruler")).text(), /href="\/tr\/icgoruler\/tedarikci-verisi"/);
});

test("keeps rule hub, question bank and terms page titles short enough for search results", async () => {
  for (const p of ["/en/insights/cbam", "/tr/icgoruler/skdm", "/en/insights/cra", "/tr/icgoruler/cra", "/en/insights/eudr", "/tr/icgoruler/eudr", "/en/insights/turkiye-ets", "/tr/icgoruler/tr-ets", "/en/insights/ppwr", "/tr/icgoruler/ppwr", "/en/insights/supplier-data", "/tr/icgoruler/tedarikci-verisi", "/en/insights/eu-buyer-questions", "/tr/icgoruler/ab-alici-sorulari", "/en/insights/eu-rule-terms", "/tr/icgoruler/ab-kural-terimleri"]) {
    const html = await (await render(p)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/&amp;/g, "&") ?? "";
    assert.ok(title.length > 20 && title.length <= 70, `${p} title length ${title.length}: ${title}`);
  }
});

test("tells visitors what to have to hand for the first review, without asking for confidential documents", async () => {
  for (const [path, heading, codes, wait] of [
    ["/en/contact", /Helpful to have to hand for the first review/, /CN or HS codes/, /Confidential documents can wait/],
    ["/tr/iletisim", /Ön görüşmede elinizin altında olması faydalı olanlar/, /GTİP veya KN kodlarıyla/, /Gizli belgeler ilk adımda/],
  ]) {
    const html = await (await render(path)).text();
    assert.match(html, heading);
    assert.match(html, codes);
    assert.match(html, wait);
  }
});

test("states the Article 9 transfer mechanism in the KVKK notice", async () => {
  const tr = await (await render("/tr/kvkk-aydinlatma-metni")).text();
  assert.match(tr, /9\. maddesi uyarınca Kişisel Verileri Koruma Kurulu(?:'|&#x27;)nun ilan ettiği standart sözleşmelere dayanır/);
  const en = await (await render("/en/turkiye-data-protection-notice")).text();
  assert.match(en, /standard contracts announced by the Personal Data Protection Board under Article 9/);
});

test("shows no privacy bar, and keeps optional local storage off until chosen in Cookie preferences", async () => {
  const controls = await readFile(new URL("../app/privacy-controls.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(controls, /privacy-banner/);
  assert.match(controls, /export function optionalPreferencesEnabled\(\) \{\n  return Boolean\(readPreference\(\)\?\.functional\);/);
  const privacy = await (await render("/en/privacy")).text();
  assert.match(privacy, /22 November 2026 · Version 1\.4/);
  const footer = await (await render("/tr")).text();
  assert.match(footer, /Çerez tercihleri/);
});

test("shows a fictional EU buyer request response file on the sample work page, clearly labelled", async () => {
  for (const [path, title, label, invented] of [
    ["/en/sample-work", /CBAM data request from an EU importer/, /Illustrative \/ not client work/, /All names, requests and data in this example are invented/],
    ["/tr/ornek-calismalar", /AB ithalatçısından SKDM \(CBAM\) veri talebi/, /Temsili \/ müşteri çalışması değildir/, /tüm isimler, talepler ve veriler uydurmadır/],
  ]) {
    const html = await (await render(path)).text();
    assert.match(html, title);
    assert.match(html, label);
    assert.match(html, invented);
    assert.match(html, /<table>/);
  }
});

test("keeps long article titles short in search results while the page heading keeps the full title", async () => {
  for (const [path, full] of [
    ["/en/insights/turkiye-gulf-capital-corridor", "The Türkiye–Gulf capital corridor: what changed and what it means for operators"],
    ["/tr/icgoruler/turkiye-korfez-sermaye-koridoru", "Türkiye–Körfez sermaye koridoru: ne değişti, işletmeler için ne anlama geliyor?"],
    ["/tr/icgoruler/orta-olcekli-sanayide-yapay-zeka-degeri", "Orta ölçekli sanayi şirketlerinde yapay zekâ nerede ölçülebilir değer yaratır?"],
  ]) {
    const html = await (await render(path)).text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    assert.ok(title.length <= 70, `${path} title length ${title.length}: ${title}`);
    assert.ok(html.includes(`<h1>${full}</h1>`) || html.includes(full), `${path} keeps the full heading`);
  }
});

test("records the KVKK transfer update as privacy notice version 1.5", async () => {
  const en = await (await render("/en/privacy")).text();
  assert.match(en, /22 November 2026 · Version 1\.5/);
  assert.match(en, /Version 1\.5 · Reviewed 22 November 2026/);
  const tr = await (await render("/tr/gizlilik")).text();
  assert.match(tr, /22 Kasım 2026 · Sürüm 1\.5/);
});

test("solution and calendar pages list related guides, newest revision first, at most four", async () => {
  const cbam = await (await render("/en/solutions/cbam-data-readiness")).text();
  const start = cbam.indexOf('class="advisory-section topic-guides"');
  const block = cbam.slice(start, cbam.indexOf("</section>", start));
  const list = block.slice(block.indexOf("<h2>"));
  const links = [...list.matchAll(/href="(\/en\/insights\/[^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(links, [
    "/en/insights/cbam-downstream-extension-2028-turkish-manufacturers",
    "/en/insights/cbam-declaration-draft-rules-2027-turkish-suppliers",
    "/en/insights/uk-cbam-2027-turkish-exporters",
    "/en/insights/cbam-verifier-turkish-installations-2026",
  ]);
  assert.ok(block.indexOf('href="/en/insights/uk-cbam-2027-turkish-exporters"') < block.indexOf("<h2>"), "UK CBAM is a lead-in, not an FAQ");
  assert.match(cbam, /Last checked 26 October 2026/);
  const entry = await (await render("/en/expertise/market-entry")).text();
  const entryStart = entry.indexOf('class="advisory-section topic-guides"');
  const entryBlock = entry.slice(entryStart, entry.indexOf("</section>", entryStart));
  assert.ok(entryBlock.indexOf('href="/en/insights/gulf-market-entry-framework-turkish-companies"') < entryBlock.indexOf("<h2>"));
  const ets = await (await render("/tr/cozumler/turkiye-ets-hazirligi")).text();
  const etsStart = ets.indexOf('class="advisory-section topic-guides"');
  const etsList = ets.slice(etsStart).slice(ets.slice(etsStart).indexOf("<h2>"));
  const allocation = etsList.indexOf("/tr/icgoruler/tr-ets-ucretsiz-tahsisat-kilavuzu-alt-tesis");
  const market = etsList.indexOf("/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm");
  assert.ok(allocation > 0 && allocation < market, "TR ETS lists the 10 Dec free-allocation guide before the market guide");
  assert.ok(ets.slice(etsStart).indexOf("/tr/icgoruler/tr-ets-piyasasi-iks-hesabi-skdm") < ets.slice(etsStart).indexOf("<h2>"), "İKS is the lead-in");
  const calendar = await (await render("/en/insights/eu-regulation-calendar")).text();
  assert.match(calendar, /Guides on this topic/);
  assert.match(calendar, /href="\/en\/insights\/dpp-registry-turkish-exporters-2026"/);
  assert.doesNotMatch(calendar, /turkiye-ets-free-allocation/, "the EU calendar groups its own regulations");
});

test("publishes the Machinery Regulation 2027 guide in both languages with FAQ markup, sitemap entries and library cards", async () => {
  const pages = [
    ["/en/insights/machinery-regulation-2027-turkish-manufacturers", "Machinery Regulation 2027: What Turkish Makers Should Check", "The EU Machinery Regulation and Türkiye's new machinery safety rules apply from 20 January 2027. Standards status, notified bodies and what to fix before then.", "/tr/icgoruler/makine-emniyeti-yonetmeligi-2027-imalatci", "Machinery Regulation 2027: what Turkish machinery makers should check before 20 January", /href="\/en\/insights\/cra-compliance-without-harmonised-standards"/, /Status: current as of 21 December 2026/, /Ganrich Advisory is not a law firm\./, /See which machines can ship after 20 January\./, 59, 159],
    ["/tr/icgoruler/makine-emniyeti-yonetmeligi-2027-imalatci", "Makine Emniyeti Yönetmeliği 2027: İmalatçı Neye Bakmalı?", "AB Makine Tüzüğü ve yeni Makine Emniyeti Yönetmeliği 20 Ocak 2027'de uygulanıyor. Standart listesi, onaylanmış kuruluş ve teknik dosyada kalan işler neler?", "/en/insights/machinery-regulation-2027-turkish-manufacturers", "Makine Emniyeti Yönetmeliği 2027: Türk makine imalatçısı 20 Ocak'tan önce neyi kontrol etmeli?", /href="\/tr\/icgoruler\/cra-uyumu-standart-yokken-turk-uretici"/, /Durum: 21 Aralık 2026 itibarıyla güncel/, /Ganrich Advisory bir hukuk bürosu değildir\./, /20 Ocak'tan sonra hangi makinelerin sevk edilebileceğini görün\./, 56, 155],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, statusLine, disclaimer, nextStep, titleLength, descriptionLength] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.equal(html.match(/<title>([^<]*)<\/title>/)?.[1], title, `${path} title`);
    assert.equal([...title].length, titleLength, `${path} title length`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.equal([...description].length, descriptionLength, `${path} description length`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/machinery-regulation-2027-turkish-manufacturers"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-12-16"/);
    assert.match(html, /"dateModified":"2026-12-21"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideMachinery2027\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideMachinery2027\.png/);
    assert.match(html, /\/guides\/guideMachinery2027-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, statusLine, `${path} status line`);
    assert.match(text, disclaimer, `${path} disclaimer`);
    assert.match(text, nextStep, `${path} next step`);
    assert.match(text, /21 (December|Aralık) 2026/, `${path} checked date`);
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/eli\/reg\/2023\/1230\/oj"/, `${path} links 2023/1230`);
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/legal-content\/EN\/TXT\/PDF\/\?uri=CELEX:32023R1230R%2801%29"/, `${path} links the corrigendum`);
    assert.match(html, /href="https:\/\/webgate\.ec\.europa\.eu\/single-market-compliance-space\/#\/notified-bodies"/, `${path} links NANDO`);
    assert.match(html, /class="guide-sources"/, `${path} sources list`);
    assert.match(html, /<table>/, `${path} checklist table`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-21", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/cra-compliance-without-harmonised-standards",
    "/en/decision-lab/eu-rule-scope-scanner",
    "/en/insights/cra",
    "/en/solutions/machinery-regulation-transition",
    "/en/insights/eu-regulation-calendar",
    "/tr/icgoruler/cra-uyumu-standart-yokken-turk-uretici",
    "/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi",
    "/tr/icgoruler/cra",
    "/tr/cozumler/makine-tuzugune-gecis",
    "/tr/icgoruler/ab-mevzuat-takvimi",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  for (const link of internal) assert.equal((await render(link)).status, 200, `internal link ${link}`);
  assert.match(await (await render("/en/solutions/machinery-regulation-transition")).text(), /href="\/en\/insights\/machinery-regulation-2027-turkish-manufacturers"/);
  assert.match(await (await render("/tr/cozumler/makine-tuzugune-gecis")).text(), /href="\/tr\/icgoruler\/makine-emniyeti-yonetmeligi-2027-imalatci"/);
  assert.match(await (await render("/en/insights/eu-regulation-calendar")).text(), /href="\/en\/insights\/machinery-regulation-2027-turkish-manufacturers"/);
  assert.match(shown(await (await render("/en/insights")).text()), /Machinery Regulation 2027: what Turkish machinery makers should check before 20 January/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /Makine Emniyeti Yönetmeliği 2027: Türk makine imalatçısı 20 Ocak'tan önce neyi kontrol etmeli\?/);
});

test("publishes the EU Market Entry 2027 guide in both languages with FAQ markup, sitemap entries and strategy library cards", async () => {
  const pages = [
    ["/en/insights/eu-market-entry-compliance-cost-decision", "EU Market Entry 2027: Pricing Compliance Into the Decision", "The EU took 39.5% of Türkiye's exports in November 2026, but entry now carries rule costs. How to price CBAM, product and data duties into the entry decision.", "/tr/icgoruler/avrupa-pazarina-giris-uyum-maliyeti-karari", "EU market entry in 2027: how to put compliance cost into the entry decision", /href="\/en\/decision-lab\/eu-rule-scope-scanner"/, /Status: current as of 16 December 2026/, /Ganrich Advisory is not a law firm\./, /Pricing compliance cost into your EU entry decision\?/, 58, 158],
    ["/tr/icgoruler/avrupa-pazarina-giris-uyum-maliyeti-karari", "Avrupa Pazarına Giriş 2027: Uyum Maliyetiyle Karar", "AB, Kasım 2026'da ihracatımızın %39,5'ini aldı; ama pazara giriş artık mevzuat maliyeti taşıyor. SKDM, ürün ve veri yükümlülüklerini karara nasıl katarsınız?", "/en/insights/eu-market-entry-compliance-cost-decision", "Avrupa pazarına giriş 2027: Uyum maliyetini giriş kararına katmak", /href="\/tr\/karar-laboratuvari\/ab-kural-kapsam-tarayicisi"/, /Durum: 16 Aralık 2026 itibarıyla günceldir/, /Ganrich Advisory bir hukuk bürosu değildir\./, /AB'ye giriş kararınızda uyum maliyetini fiyatlıyor musunuz\?/, 50, 157],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, statusLine, disclaimer, nextStep, titleLength, descriptionLength] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.equal(html.match(/<title>([^<]*)<\/title>/)?.[1], title, path + " title");
    assert.equal([...title].length, titleLength, path + " title length");
    assert.ok(text.includes('<meta name="description" content="' + description + '"'), path + " description");
    assert.equal([...description].length, descriptionLength, path + " description length");
    assert.ok(text.includes("<h1>" + h1 + "</h1>"), path + " h1");
    assert.ok(html.includes('href="https://ganrichadvisory.com' + pair + '"'), path + " hreflang pair");
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/eu-market-entry-compliance-cost-decision"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-12-18"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideEuMarketEntry2027\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideEuMarketEntry2027\.png/);
    assert.match(html, /\/guides\/guideEuMarketEntry2027-(en|tr)\.webp/);
    assert.match(html, link, path + " internal link");
    assert.match(text, statusLine, path + " status line");
    assert.match(text, disclaimer, path + " disclaimer");
    assert.match(text, nextStep, path + " next step");
    assert.match(text, /16 (December|Aralık) 2026/, path + " checked date");
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/eli\/reg\/2023\/956\/2025-10-20\/eng"/, path + " links CBAM");
    assert.match(html, /href="https:\/\/oeil\.secure\.europarl\.europa\.eu\/oeil\/en\/procedure-file\?reference=2025\/0419\(COD\)"/, path + " links OEIL with (COD)");
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/legal-content\/EN\/TXT\/PDF\/\?uri=CELEX:32023R1230R\(01\)"/, path + " links the machinery corrigendum");
    assert.match(html, /class="guide-sources"/, path + " sources list");
    assert.equal((html.match(/<table>/g) ?? []).length, 2, path + " two tables");
    assert.doesNotMatch(html, /market-entry-compass|pazara-giris-pusulasi|VERIFICATION NOTES/, path + " no compass link or internal notes");
    const block = sitemap.split("<url>").find(part => part.includes("https://ganrichadvisory.com" + path + "</loc>"));
    assert.ok(block, path + " in sitemap");
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-18", path + " lastmod");
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes("<link>https://ganrichadvisory.com" + path + "</link>"), path + " in feed");
    assert.ok(feed.includes("<title>" + escapeFeedXml(title) + "</title>"), path + " feed title");
    assert.ok(llms.includes("https://ganrichadvisory.com" + path), path + " in llms.txt");
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/eu-regulation-calendar",
    "/en/insights/eu-buyer-questions",
    "/en/insights/entry-model-choice",
    "/en/insights/market-entry-sequence-of-commitments",
    "/en/decision-lab/eu-rule-scope-scanner",
    "/en/decision-lab",
    "/en/insights/gulf-market-entry-framework-turkish-companies",
    "/en/insights/cbam-declaration-draft-rules-2027-turkish-suppliers",
    "/en/insights/cbam-default-values-2026-turkish-steel-aluminium",
    "/en/expertise/market-entry",
    "/en/solutions/cbam-data-readiness",
    "/en/solutions",
    "/en/insights/cbam-downstream-extension-2028-turkish-manufacturers",
    "/en/expertise/part-time-eu-market-access-director",
    "/tr/icgoruler/ab-mevzuat-takvimi",
    "/tr/icgoruler/ab-alici-sorulari",
    "/tr/icgoruler/pazara-giris-modeli",
    "/tr/icgoruler/pazara-giris-taahhutler-dizisidir",
    "/tr/karar-laboratuvari/ab-kural-kapsam-tarayicisi",
    "/tr/karar-laboratuvari",
    "/tr/icgoruler/korfez-pazara-giris-karar-cercevesi",
    "/tr/icgoruler/skdm-beyani-2027-taslak-uygulama-tuzugu",
    "/tr/icgoruler/skdm-varsayilan-degerler-2026-gercek-emisyon",
    "/tr/uzmanlik/pazara-giris",
    "/tr/cozumler/cbam-veri-hazirligi",
    "/tr/cozumler",
    "/tr/icgoruler/skdm-kapsam-genislemesi-2028-mamul-urun",
    "/tr/uzmanlik/yari-zamanli-ab-pazar-erisimi-direktoru",
  ]) assert.ok(internal.has(link), "article links " + link);
  for (const link of internal) assert.equal((await render(link)).status, 200, "internal link " + link);
  assert.match(await (await render("/en/expertise/market-entry")).text(), /href="\/en\/insights\/eu-market-entry-compliance-cost-decision"/);
  assert.match(await (await render("/tr/uzmanlik/pazara-giris")).text(), /href="\/tr\/icgoruler\/avrupa-pazarina-giris-uyum-maliyeti-karari"/);
  assert.match(shown(await (await render("/en/insights")).text()), /EU market entry in 2027: how to put compliance cost into the entry decision/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /Avrupa pazarına giriş 2027: Uyum maliyetini giriş kararına katmak/);
});

test("publishes the EUDR certificates and waste exemption guide in both languages with FAQ markup, sitemap entries and hub links", async () => {
  const pages = [
    ["/en/insights/eudr-certification-waste-exemption-turkish-exporters", "EUDR Certificates and Waste Exemption: Turkish Exporters", "The EU announced an EUDR certification schemes repository on 4 Dec 2026 and published a non-binding waste exemption note. What a certificate or sawdust changes.", "/tr/icgoruler/eudr-sertifika-atik-muafiyeti-ihracatci", "EUDR certificates and waste exemption: checks for Turkish exporters now that EUDR applies", /href="\/en\/insights\/eudr-30-december-2026-turkish-exporters"/, /Ganrich is not a law firm; this is not legal advice\./, /Sort certificates, residues and buyer data before 30 December\./, 56, 160],
    ["/tr/icgoruler/eudr-sertifika-atik-muafiyeti-ihracatci", "EUDR'de Sertifika ve Atık Muafiyeti: Kontrol Noktaları", "Komisyon 4 Aralık 2026'da EUDR sertifika şemaları deposunu duyurdu; atık muafiyeti için bağlayıcı olmayan belge yayımladı. Sertifika ve talaş neyi değiştirir?", "/en/insights/eudr-certification-waste-exemption-turkish-exporters", "EUDR'de sertifika ve atık muafiyeti: uygulama başladı, Türk ihracatçı neyi kontrol etmeli?", /href="\/tr\/icgoruler\/eudr-30-aralik-2026-ihracatci"/, /Ganrich bir hukuk bürosu değildir; bu yazı hukuki tavsiye içermez\./, /Sertifika, artık ve alıcı verisini 30 Aralık'tan önce ayırın\./, 54, 158],
  ];
  const [sitemap, enFeed, trFeed, llms] = await Promise.all([
    render("/sitemap.xml").then(response => response.text()),
    render("/en/feed.xml").then(response => response.text()),
    render("/tr/feed.xml").then(response => response.text()),
    render("/llms.txt").then(response => response.text()),
  ]);
  const shown = (html) => html.replace(/&#x27;|&apos;|&#39;/g, "'");
  const internal = new Set();
  for (const [path, title, description, pair, h1, link, disclaimer, nextStep, titleLength, descriptionLength] of pages) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const text = shown(html);
    assert.equal(shown(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""), title, `${path} title`);
    assert.equal([...title].length, titleLength, `${path} title length`);
    assert.ok(text.includes(`<meta name="description" content="${description}"`), `${path} description`);
    assert.equal([...description].length, descriptionLength, `${path} description length`);
    assert.ok(text.includes(`<h1>${h1}</h1>`), `${path} h1`);
    assert.ok(html.includes(`href="https://ganrichadvisory.com${pair}"`), `${path} hreflang pair`);
    assert.match(html, /hrefLang="x-default" href="https:\/\/ganrichadvisory\.com\/en\/insights\/eudr-certification-waste-exemption-turkish-exporters"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /"datePublished":"2026-12-23"/);
    assert.match(html, /"dateModified":"2026-12-23"/);
    assert.match(html, /"@type":"FAQPage"/);
    assert.match(html, /property="og:image"[^>]*\/og\/(en|tr)\/guideEudrCertWaste\.png/);
    assert.match(html, /name="twitter:image"[^>]*\/og\/(en|tr)\/guideEudrCertWaste\.png/);
    assert.match(html, /\/guides\/guideEudrCertWaste-(en|tr)\.webp/);
    assert.match(html, link, `${path} internal link`);
    assert.match(text, disclaimer, `${path} disclaimer`);
    assert.match(text, nextStep, `${path} next step`);
    assert.match(text, /22 (December|Aralık) 2026/, `${path} checked date`);
    assert.match(html, /href="https:\/\/ec\.europa\.eu\/newsroom\/env\/items\/969786\/en"/, `${path} links DG ENV notice`);
    assert.match(html, /href="https:\/\/eur-lex\.europa\.eu\/eli\/C\/2026\/3896\/oj"/, `${path} links guidance C\/2026\/3896`);
    assert.match(html, /class="guide-sources"/, `${path} sources list`);
    assert.match(html, /<table>/, `${path} residue table`);
    const block = sitemap.split("<url>").find(part => part.includes(`https://ganrichadvisory.com${path}</loc>`));
    assert.ok(block, `${path} in sitemap`);
    assert.equal(block.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1], "2026-12-23", `${path} lastmod`);
    const feed = path.startsWith("/en/") ? enFeed : trFeed;
    assert.ok(feed.includes(`<link>https://ganrichadvisory.com${path}</link>`), `${path} in feed`);
    assert.ok(feed.includes(`<title>${escapeFeedXml(title)}</title>`), `${path} feed title`);
    assert.ok(llms.includes(`https://ganrichadvisory.com${path}`), `${path} in llms.txt`);
    const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    for (const match of article.matchAll(/href="(\/(?:en|tr)\/[^"#?]+)"/g)) internal.add(match[1]);
  }
  for (const link of [
    "/en/insights/eudr-30-december-2026-turkish-exporters",
    "/en/decision-lab/eudr-readiness-check",
    "/en/solutions/eudr-traceability",
    "/en/insights/eudr",
    "/en/expertise/eu-buyer-request-desk",
    "/tr/icgoruler/eudr-30-aralik-2026-ihracatci",
    "/tr/karar-laboratuvari/eudr-hazirlik-testi",
    "/tr/cozumler/eudr-izlenebilirlik",
    "/tr/icgoruler/eudr",
    "/tr/uzmanlik/ab-alici-talep-masasi",
  ]) assert.ok(internal.has(link), `article links ${link}`);
  for (const link of internal) assert.equal((await render(link)).status, 200, `internal link ${link}`);
  assert.match(await (await render("/en/insights/eudr")).text(), /href="\/en\/insights\/eudr-certification-waste-exemption-turkish-exporters"/);
  assert.match(await (await render("/tr/icgoruler/eudr")).text(), /href="\/tr\/icgoruler\/eudr-sertifika-atik-muafiyeti-ihracatci"/);
  assert.match(await (await render("/en/solutions/eudr-traceability")).text(), /href="\/en\/insights\/eudr-certification-waste-exemption-turkish-exporters"/);
  assert.match(await (await render("/tr/cozumler/eudr-izlenebilirlik")).text(), /href="\/tr\/icgoruler\/eudr-sertifika-atik-muafiyeti-ihracatci"/);
  assert.match(shown(await (await render("/en/insights")).text()), /EUDR certificates and waste exemption: checks for Turkish exporters now that EUDR applies/);
  assert.match(shown(await (await render("/tr/icgoruler")).text()), /EUDR'de sertifika ve atık muafiyeti: uygulama başladı, Türk ihracatçı neyi kontrol etmeli\?/);
  await access(new URL("../public/og/en/guideEudrCertWaste.png", import.meta.url));
  await access(new URL("../public/og/tr/guideEudrCertWaste.png", import.meta.url));
  await access(new URL("../public/guides/guideEudrCertWaste-en.webp", import.meta.url));
  await access(new URL("../public/guides/guideEudrCertWaste-tr.webp", import.meta.url));
});

test("keeps every guide in content/guides as canonical Markdown listed in order.json", async () => {
  const { readdir } = await import("node:fs/promises");
  const { formatGuideMarkdown, parseGuideMarkdown } = await import("../app/guide-markdown.ts");
  const { guideOrder } = await import("../scripts/load-guides.mjs");
  const root = new URL("../content/guides/", import.meta.url);
  const dirs = (await readdir(root, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name).sort();
  assert.deepEqual([...guideOrder].sort(), dirs, "order.json lists every guide folder once");
  for (const slug of dirs) {
    for (const lang of ["en", "tr"]) {
      const source = await readFile(new URL(`${slug}/${lang}.md`, root), "utf8");
      assert.equal(formatGuideMarkdown(parseGuideMarkdown(source, slug)), source, `${slug}/${lang}.md is canonical`);
    }
  }
  assert.throws(() => parseGuideMarkdown("---\npath: a\ntitle: b\ndescription: c\nh1: d\n---\n\nline one\nline two\n"), /a paragraph is one line/);
  const index = await readFile(new URL("../app/guides-index.ts", import.meta.url), "utf8");
  for (const slug of dirs) {
    const meta = JSON.parse(await readFile(new URL(`${slug}/meta.json`, root), "utf8"));
    const updated = meta.dateModified ?? meta.date;
    assert.match(index, new RegExp(`"key": "${meta.key}",\\n  "solution": "[^"]+",\\n  "updated": "${updated}",`), `${meta.key} updated ${updated}`);
  }
});

test("English homepage carries a quiet teaser card: poster only in server HTML, Turkish home has none", async () => {
  const html = await (await render("/en")).text();
  assert.match(html, /class="teaser-card"[^>]*aria-haspopup="dialog"/);
  assert.match(html, /aria-label="Watch the 28-second Ganrich Advisory teaser with sound\. Opens a video player\."/);
  assert.match(html, /\/media\/ganrich-teaser-poster\.jpg/);
  assert.match(html, /Watch · 0:28/);
  // No video element (and so no video download) in the server HTML; it mounts on the client when visible.
  assert.doesNotMatch(html, /<video\b/);
  assert.doesNotMatch(html, /hero-video|Play with sound/);
  const tr = await (await render("/tr")).text();
  assert.doesNotMatch(tr, /teaser-card/);
  for (const f of ["ganrich-teaser-1080.mp4", "ganrich-teaser-720-muted.mp4", "ganrich-teaser-poster.jpg"]) {
    await access(new URL(`../public/media/${f}`, import.meta.url));
  }
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)/);
  assert.match(css, /\.teaser-card:focus-visible \.teaser-media/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ \.teaser-media/);
});
