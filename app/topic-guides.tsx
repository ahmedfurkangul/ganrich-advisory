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

export function TopicGuides({ lang, solutionKey }: { lang: Lang; solutionKey: string }) {
  const guides = guidesForSolution(solutionKey);
  if (!guides.length) return null;
  return <section className="advisory-section topic-guides">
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
