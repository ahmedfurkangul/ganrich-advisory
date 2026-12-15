import { Fragment, type ReactNode } from "react";
import { Lang, routeMap } from "./content";
import { Conversation } from "./advisory";
import { guideByKey, type GuideBlock } from "./guides-content";
import { Arrow } from "./arrow-icon";
import { checks, type CheckId } from "./readiness-check-content";
import { GuideCopy } from "./guide-copy";
import { solutionPaperPath } from "./guide-paper";
import { guideNextSteps } from "./guide-next-steps";
import { guideShortAnswers } from "./guide-short-answers";
import { hubBySolution, hubLabel } from "./rule-hub-index";

// Long-form guides, rendered on the server: the full text is in the first HTML response.
const url = (l: Lang, k: string) => "/" + l + "/" + routeMap[l][k];

// Inline markup used in the article text: [label](href) links, **strong**, *emphasis*. Bare URLs in source lists become links.
// A destination written as <https://...> may contain parentheses, such as a procedure reference ending "(COD)".
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((<[^>]+>|[^)]+)\)|\*([^*]+)\*|(https:\/\/[^\s)]+)|\*\*([^*]+)\*\*/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const href = m[2].startsWith("<") && m[2].endsWith(">") ? m[2].slice(1, -1) : m[2];
      out.push(href.startsWith("https://") ? <a key={i++} href={href} rel="noopener noreferrer" target="_blank">{m[1]}</a> : <a key={i++} href={href}>{m[1]}</a>);
    }
    else if (m[3]) out.push(<em key={i++}>{m[3]}</em>);
    else if (m[5]) out.push(<strong key={i++}>{m[5]}</strong>);
    else if (m[4]) out.push(<a key={i++} href={m[4]} rel="noopener noreferrer" target="_blank">{m[4].replace(/^https:\/\//, "").replace(/\/$/, "")}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Block({ b }: { b: GuideBlock }) {
  switch (b.t) {
    case "h2": return <h2>{b.text}</h2>;
    case "h3": return <h3>{b.text}</h3>;
    case "p": return <p>{inline(b.text)}</p>;
    case "ul": return <ul>{b.items.map(x => <li key={x}>{inline(x)}</li>)}</ul>;
    case "ol": return <ol>{b.items.map(x => <li key={x}>{inline(x)}</li>)}</ol>;
    case "table": return <div className="guide-table"><table><thead><tr>{b.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{b.rows.map(r => <tr key={r.join("|")}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>;
    case "faq": return <div className="guide-faq">{b.items.map(([q, a]) => <details key={q}><summary>{q}<span className="plus" aria-hidden="true">+</span></summary><p>{inline(a)}</p></details>)}</div>;
    case "sources": return <section className="guide-sources"><h3>{b.title}</h3><ul>{b.items.map(x => <li key={x}>{inline(x)}</li>)}</ul></section>;
  }
}

// Guides whose programme has a readiness check show its first question in the middle of the article.
// Each answer is a plain link that opens the check with that answer already filled in (?a1=2|1|0).
const checkFor: Record<string, CheckId> = { solutionCbam: "cbam", solutionCra: "cra", solutionEudr: "eudr" };

function CheckStarter({ lang, solution }: { lang: Lang; solution: string }) {
  const id = checkFor[solution];
  if (!id) return null;
  const c = checks[id].copy[lang], href = url(lang, checks[id].route), en = lang === "en";
  return <aside className="guide-check" aria-labelledby="guide-check-q">
    <p className="kicker">{c.label} · {en ? `question 1 of ${c.questions.length}` : `${c.questions.length} sorudan 1.`}</p>
    <p className="guide-check-q" id="guide-check-q">{c.questions[0].q}</p>
    <div className="guide-check-options">{c.answers.map((a, j) => <a key={a} className="guide-check-option" href={`${href}?a1=${2 - j}`}>{a}</a>)}</div>
    <p className="contact-small">{en ? "Your answer opens the rest of the check. Answers stay in your browser." : "Cevabınız testin devamını açar. Cevaplar tarayıcınızda kalır."}</p>
  </aside>;
}

// The concrete next step for this guide's reader: one service, the contact form opened on that topic.
function NextStep({ lang, guide }: { lang: Lang; guide: string }) {
  const step = guideNextSteps[guide];
  if (!step) return null;
  const t = step[lang], en = lang === "en";
  return <aside className="guide-next-step" aria-labelledby="guide-next-step-title">
    <p className="kicker">{en ? "Next step" : "Sonraki adım"}</p>
    <h2 id="guide-next-step-title">{t.title}</h2>
    <p>{t.body}</p>
    <div className="hero-actions"><a className="button light" data-analytics-event="contact_started" href={`${url(lang, "contact")}?service=${step.target}`}>{en ? "Ask about this" : "Bunu sorun"}</a><a className="text-link" href={url(lang, step.target)}>{en ? "See how this works" : "Nasıl çalıştığını görün"} <Arrow/></a></div>
  </aside>;
}

export function GuidePage({ lang, kind }: { lang: Lang; kind: string }) {
  const g = guideByKey(kind)!, t = g[lang], en = lang === "en";
  // The check sits before the second section heading, so readers meet it after the opening section.
  const h2s = t.blocks.flatMap((b, i) => b.t === "h2" ? [i] : []);
  const checkAt = h2s[1] ?? h2s[0] ?? -1;
  // The next step sits after the argument, before the FAQ and source list (or at the end).
  let nextAt = t.blocks.findIndex(b => b.t === "faq" || b.t === "sources");
  if (nextAt > 0 && t.blocks[nextAt - 1].t === "h2") nextAt -= 1;
  if (nextAt < 0) nextAt = t.blocks.length;
  const published = new Date(g.date + "T12:00:00Z").toLocaleDateString(en ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
  return <>
    <section className="advisory-hero guide-hero"><p className="kicker">{en ? "Guide" : "Rehber"} · {g.topic[lang]}</p><h1>{t.h1}</h1><p className="advisory-lead">{t.description}</p></section>
    <article className="decision-note-body guide-body">
      <p className="note-byline">{en ? "Ahmed Furkan Gul" : "Ahmed Furkan Gül"} · Ganrich Advisory · <time dateTime={g.date}>{published}</time> · {g.readingTime[lang]}</p>
      {guideShortAnswers[g.key] && <aside className="guide-short-answer" aria-label={en ? "Short answer" : "Kısa cevap"}><p className="kicker">{en ? "Short answer" : "Kısa cevap"}</p><p>{guideShortAnswers[g.key][lang]}</p></aside>}
      <figure className="guide-cover"><img src={`/guides/${g.image}-${lang}.webp`} width={1600} height={900} alt={t.h1} decoding="async"/></figure>
      {t.blocks.map((b, i) => <Fragment key={i}>{i === checkAt && <CheckStarter lang={lang} solution={g.solution}/>}{i === nextAt && <NextStep lang={lang} guide={g.key}/>}<Block b={b}/></Fragment>)}
      {nextAt === t.blocks.length && <NextStep lang={lang} guide={g.key}/>}
      <GuideCopy lang={lang} guide={g.key} hasPdf={Boolean(solutionPaperPath(lang, g.solution))}/>
      <p className="note-status">{g.statusLine?.[lang] ?? (en ? `Dates and sources last checked ${g.checked.en}. General information, not legal advice.` : `Tarihler ve kaynaklar en son ${g.checked.tr} tarihinde kontrol edildi. Genel bilgidir, hukuki görüş değildir.`)}</p>
      <p className="notes-links">{hubBySolution[g.solution] && <><a className="text-link" href={url(lang, hubBySolution[g.solution])}>{hubLabel[lang]} <Arrow/></a> </>}<a className="text-link" href={url(lang, g.solution)}>{en ? "The related programme" : "İlgili program"} <Arrow/></a> <a className="text-link" href={url(lang, "insights")}>← {en ? "All insights" : "Tüm içgörüler"}</a></p>
    </article>
    <Conversation lang={lang}/>
  </>;
}
