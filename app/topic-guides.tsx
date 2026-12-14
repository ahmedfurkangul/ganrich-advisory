import { Lang, routeMap } from "./content";
import { guideIndex, type GuideIndexEntry } from "./guides-index";
import { ruleCalendar } from "./regulation-calendar";

// Related guides on a programme or calendar, newest content revision first.
// `updated` on the guide index is dateModified, or the publication date when the guide has not been revised.
const MAX_GUIDES = 4;

const url = (lang: Lang, key: string) => `/${lang}/${routeMap[lang][key]}`;

export function guidesForSolution(solutionKey: string): GuideIndexEntry[] {
  return guideIndex
    .filter(guide => guide.solution === solutionKey)
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.key.localeCompare(b.key))
    .slice(0, MAX_GUIDES);
}

function GuideList({ lang, guides }: { lang: Lang; guides: GuideIndexEntry[] }) {
  return <ul className="deliverables">{guides.map(guide => <li key={guide.key}><a href={url(lang, guide.key)}>{guide[lang].h1}</a></li>)}</ul>;
}

// One sentence above the guides list. Not an FAQ item: the programme FAQ was last checked on 26 October 2026.
function topicLead(lang: Lang, solutionKey: string) {
  const en = lang === "en";
  if (solutionKey === "solutionCbam") return <p>{en
    ? <><a href={url(lang, "guideUkCbam")}>UK CBAM</a> starts on 1 January 2027 for steel and aluminium sent to the United Kingdom, and the emissions file it asks for is not the EU one.</>
    : <><a href={url(lang, "guideUkCbam")}>İngiltere SKDM’si</a> 1 Ocak 2027’de çelik ve alüminyum için başlıyor; istediği emisyon dosyası AB dosyasından ayrıdır.</>}</p>;
  if (solutionKey === "solutionTrEts") return <p>{en
    ? <>Allowances sit in an <a href={url(lang, "guideTrEtsMarket")}>İKS registry account</a>, and a carbon price paid in Türkiye can reduce a CBAM bill only on verified actual emissions.</>
    : <>Tahsisatlar <a href={url(lang, "guideTrEtsMarket")}>İKS hesabında</a> durur; Türkiye’de ödenen bir karbon fiyatı SKDM maliyetini ancak doğrulanmış gerçek emisyonla düşürebilir.</>}</p>;
  if (solutionKey === "serviceMarket") return <p>{en
    ? <>For the <a href={url(lang, "guideGulfEntry")}>Gulf</a>, the practical first choice is whether to test the UAE or commit to Saudi Arabia.</>
    : <><a href={url(lang, "guideGulfEntry")}>Körfez</a> için ilk pratik seçim, BAE’yi denemek mi yoksa Suudi Arabistan’a bağlanmak mı olduğudur.</>}</p>;
  return null;
}

export function TopicGuides({ lang, solutionKey }: { lang: Lang; solutionKey: string }) {
  const guides = guidesForSolution(solutionKey);
  if (!guides.length) return null;
  return <section className="advisory-section topic-guides">
    {topicLead(lang, solutionKey)}
    <h2>{lang === "en" ? "Guides on this topic" : "Bu konudaki rehberler"}</h2>
    <GuideList lang={lang} guides={guides}/>
  </section>;
}

// One group per regulation on the EU calendar that has guides. Repeated dates for the same programme stay one group.
export function CalendarGuides({ lang }: { lang: Lang }) {
  const seen = new Set<string>();
  const groups = ruleCalendar.flatMap(rule => {
    if (seen.has(rule.key)) return [];
    seen.add(rule.key);
    const guides = guidesForSolution(rule.key);
    return guides.length ? [{ key: rule.key, label: rule.rule[lang], guides }] : [];
  });
  if (!groups.length) return null;
  return <section className="advisory-section topic-guides">
    <h2>{lang === "en" ? "Guides on this topic" : "Bu konudaki rehberler"}</h2>
    {groups.map(group => <div key={group.key}><h3>{group.label}</h3><GuideList lang={lang} guides={group.guides}/></div>)}
  </section>;
}
