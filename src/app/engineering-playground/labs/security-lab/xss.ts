export const PAYLOADS = [
  { id: 'script', html: '<b>Oi</b><script>roubarSessao()</script>' },
  { id: 'handler', html: '<img src="x" onerror="roubarSessao()">' },
  { id: 'link', html: '<a href="javascript:roubarSessao()">Ver prêmio</a>' },
  { id: 'external', html: '<script src="https://site-malicioso.test/a.js"></script>' },
  { id: 'harmless', html: '<b>Ótimo</b> produto, <i>recomendo</i>.' },
] as const;

export const MAX_INPUT = 1000;

// #region snippet:escape
/** Escapar: o navegador mostra os caracteres em vez de interpretá-los como marcação */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, (c) => map[c]);
}
// #endregion

export type ThreatKind = 'inline-script' | 'external-script' | 'handler' | 'javascript-url';

export interface Threat {
  kind: ThreatKind;
  detail: string;
}

// #region snippet:xss-analyze
/**
 * Lista o que executaria se o texto fosse inserido como HTML. A análise usa um documento inerte
 * (DOMParser): scripts, eventos e imagens não rodam nem carregam, e nada entra na página.
 */
export function analyze(html: string): Threat[] {
  const doc = new DOMParser().parseFromString(html.slice(0, MAX_INPUT), 'text/html');
  const threats: Threat[] = [];
  for (const el of Array.from(doc.querySelectorAll('*'))) {
    if (el.tagName === 'SCRIPT') {
      const src = el.getAttribute('src');
      threats.push(src ? { kind: 'external-script', detail: src } : { kind: 'inline-script', detail: el.textContent ?? '' });
    }
    for (const a of Array.from(el.attributes)) {
      if (/^on/i.test(a.name)) threats.push({ kind: 'handler', detail: `${a.name}="${a.value}"` });
      // O navegador ignora espaços e caracteres de controle antes do esquema
      if (/^(href|src|action|formaction|xlink:href)$/i.test(a.name) && /^javascript:/i.test(a.value.replace(/[\u0000-\u0020]/g, ''))) threats.push({ kind: 'javascript-url', detail: a.value });
    }
  }
  return threats;
}
// #endregion

export const CSPS = {
  none: '',
  strict: "default-src 'self'; script-src 'self'",
  inline: "default-src 'self'; script-src 'self' 'unsafe-inline'",
  open: 'script-src *',
} as const;
export type CspId = keyof typeof CSPS;

/** A política deixaria esta ameaça executar? */
export function cspAllows(id: CspId, threat: Threat): boolean {
  if (id === 'none') return true;
  if (threat.kind === 'external-script') return id === 'open';
  return id === 'inline';
}
