import { Lang, tr } from '../../../i18n/i18n';
import { DebugText } from './debugging.content';
import { Investigation } from './incident.engine';

// #region snippet:post-mortem
/** Relatório em Markdown, montado a partir da investigação feita pelo visitante */
export function postMortem(inv: Investigation, t: DebugText, lang: Lang): string {
  const i = inv.incident;
  const text = (v: { pt: string; en: string }) => tr(v, lang);
  const score = inv.score;
  const list = (items: string[]) => (items.length ? items.map((x) => `- ${x}`).join('\n') : `- ${t.none}`);
  const tested = inv.tested.map((id) => i.hypotheses.find((h) => h.id === id)!);
  const applied = inv.applied.map((a) => i.actions.find((x) => x.id === a.id)!);
  const evidence = [
    ...i.logs.filter((l) => l.evidence).map((l) => `\`${l.service}\` (${t.minute(l.at)}): ${l.text}`),
    ...i.trace.spans.filter((s) => s.evidence).map((s) => `Trace \`${s.service}\`: ${s.name}, ${s.ms} ms`),
  ];
  const sections: [string, string][] = [
    [t.alert, text(i.alert)],
    [t.rootCause, text(i.rootCause)],
    [t.evidence, list(evidence)],
    [t.tested, list(tested.map((h) => `${text(h.text)} — ${h.correct ? t.confirmed : t.discarded}. ${text(h.why)}`))],
    [t.applied, list(applied.map((a) => `${text(a.text)} — ${t.effects[a.effect]}. ${text(a.result)}`))],
    [t.solution, text(i.solution)],
    [t.prevention, list(i.prevention.map(text))],
    [t.explanation, text(i.explanation)],
    [t.score, `${score.total} (${t.rank} ${score.rank}) · ${t.time}: ${inv.seconds} s`],
  ];
  return `# ${t.mdTitle}: ${text(i.title)}\n\n${sections.map(([h, b]) => `## ${h}\n\n${b}`).join('\n\n')}\n`;
}
// #endregion
