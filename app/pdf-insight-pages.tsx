import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPdfInsight } from "../db/pdf-insights";
import { routeMap, type Lang } from "./content";
import { getEditor, requireEditor } from "./editor-auth";
import { PdfInsightReport, PdfInsightStudio } from "./pdf-insights";
import { SiteLayout } from "./site";
import { absoluteUrl, metaDescription, SITE_NAME, SITE_ORIGIN } from "./site-config";
import { reportSeo, reportSocialCards } from "./report-seo";
import { allSolutions, reportTranslation, retiredSolutions } from "./solutions-content";
import { guideIndex } from "./guides-index";
import { reportCover } from "./report-covers";

const readinessChecks: Record<string, string> = { solutionCbam: "cbamCheck", solutionCra: "craCheck", solutionEudr: "eudrCheck" };

// Topic links for a programme report: its programme page, the readiness check and up to three guides on the same programme.
export function reportRelatedLinks(lang: Lang, slug: string): { href: string; label: string }[] {
  const solution = allSolutions[lang].find(s => s.paper?.slug === slug || s.update?.slug === slug);
  if (!solution) return [];
  const retiredTo = retiredSolutions[solution.key];
  if (retiredTo) return [{ href: `/${lang}/${routeMap[lang][retiredTo]}`, label: lang === "en" ? (retiredTo === "aiDecisions" ? "AI Decisions" : "All programmes") : (retiredTo === "aiDecisions" ? "Yapay Zekâ Kararları" : "Tüm programlar") }];
  const en = lang === "en";
  const links = [{ href: `/${lang}/${routeMap[lang][solution.key]}`, label: solution.title }];
  const check = readinessChecks[solution.key];
  if (check) links.push({ href: `/${lang}/${routeMap[lang][check]}`, label: en ? "Take the 2-minute readiness check" : "2 dakikalık hazırlık testini yapın" });
  for (const g of guideIndex.filter(g => g.solution === solution.key).slice(0, 3)) links.push({ href: `/${lang}/${routeMap[lang][g.key]}`, label: g[lang].h1 });
  return links;
}

export async function PdfStudioRoute({ lang }: { lang: Lang }) {
  const user = await requireEditor();
  return <SiteLayout lang={lang} route={routeMap[lang].insights}><PdfInsightStudio lang={lang} editor={user.displayName}/></SiteLayout>;
}

const reportPath = (lang: Lang, slug: string) => lang === "en" ? `/en/insights/report/${slug}` : `/tr/icgoruler/rapor/${slug}`;

export async function pdfReportMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const insight = await findPdfInsight(slug, lang).catch(() => null);
  const isEn = lang === "en";
  if (!insight) {
    return {
      title: isEn ? "Report unavailable | Ganrich Advisory" : "Rapor kullanılamıyor | Ganrich Advisory",
      robots: { index: false, follow: false },
    };
  }
  const path = reportPath(lang, insight.slug);
  const pairSlug = reportTranslation(lang, insight.slug);
  const pair = pairSlug ? reportPath(lang === "en" ? "tr" : "en", pairSlug) : undefined;
  const seo = reportSeo[insight.slug];
  const description = seo ? seo[1] : metaDescription(insight.shortSummary || insight.executiveThesis);
  const socialCard = reportSocialCards.has(insight.slug) ? `/og/${lang}/report-${insight.slug}.png` : `/og/${lang}/insights.png`;
  const published = insight.status === "published" && insight.gatingModel !== "private";
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: seo ? `${seo[0]} | Ganrich` : `${insight.title} | Ganrich Advisory`,
    description,
    alternates: {
      canonical: path,
      ...(pair ? { languages: { en: lang === "en" ? path : pair, tr: lang === "tr" ? path : pair, "x-default": lang === "en" ? path : pair } } : {}),
      types: { "application/rss+xml": `/${lang}/feed.xml` },
    },
    robots: published ? { index: true, follow: true } : { index: false, follow: false, noarchive: true },
    openGraph: {
      title: insight.title,
      description,
      type: "article",
      url: path,
      siteName: SITE_NAME,
      locale: isEn ? "en_GB" : "tr_TR",
      ...(pair ? { alternateLocale: isEn ? "tr_TR" : "en_GB" } : {}),
      images: [{ url: socialCard, width: 1200, height: 630, alt: `${insight.title} — Ganrich Advisory` }],
      ...(insight.publicationDate || insight.publishedAt ? { publishedTime: insight.publicationDate || insight.publishedAt || undefined } : {}),
      ...(insight.updatedAt ? { modifiedTime: insight.updatedAt } : {}),
    },
    twitter: { card: "summary_large_image", title: insight.title, description, images: [socialCard] },
  };
}

export async function PdfReportRoute({ lang, slug }: { lang: Lang; slug: string }) {
  const insight = await findPdfInsight(slug, lang);
  if (!insight) notFound();
  const publicPage = insight.status === "published" && insight.gatingModel !== "private";
  if (!publicPage) {
    const user = await getEditor();
    if (!user) notFound();
  }
  const path = lang === "en" ? `/en/insights/report/${insight.slug}` : `/tr/icgoruler/rapor/${insight.slug}`;
  const currentUrl = absoluteUrl(path);
  const cover = reportCover(insight.slug);
  const organizationId = absoluteUrl("/#organization");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Report",
        "@id": `${currentUrl}#report`,
        headline: insight.title,
        description: insight.shortSummary || insight.executiveThesis,
        inLanguage: lang === "en" ? "en-GB" : "tr-TR",
        ...(cover ? { image: absoluteUrl(cover) } : {}),
        ...(insight.publicationDate ? { datePublished: insight.publicationDate } : {}),
        ...(insight.updatedAt ? { dateModified: insight.updatedAt } : {}),
        ...(insight.author
          ? { author: { "@type": "Person", name: insight.author } }
          : { author: { "@id": organizationId } }),
        publisher: { "@id": organizationId },
        mainEntityOfPage: currentUrl,
        ...(insight.gatingModel === "fully_ungated" ? {
          encoding: {
            "@type": "MediaObject",
            contentUrl: absoluteUrl(`/api/pdf-insights/${insight.id}/document`),
            encodingFormat: "application/pdf",
          },
        } : {}),
      },
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": organizationId,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: { "@type": "ImageObject", url: absoluteUrl("/brand/ganrich-advisory-threshold.png") },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${currentUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "en" ? "Home" : "Ana sayfa", item: absoluteUrl(`/${lang}`) },
          { "@type": "ListItem", position: 2, name: lang === "en" ? "Insights" : "İçgörüler", item: absoluteUrl(`/${lang}/${routeMap[lang].insights}`) },
          { "@type": "ListItem", position: 3, name: insight.title, item: currentUrl },
        ],
      },
    ],
  };
  const structuredData = JSON.stringify(graph).replace(/</g, "\\u003c");
  const pairSlug = reportTranslation(lang, insight.slug);
  const switchTo = pairSlug ? reportPath(lang === "en" ? "tr" : "en", pairSlug) : undefined;
  return <SiteLayout lang={lang} route={routeMap[lang].insights} switchTo={switchTo}><PdfInsightReport lang={lang} insight={insight} related={reportRelatedLinks(lang, insight.slug)}/>{publicPage && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: structuredData}}/>}</SiteLayout>;
}
