export interface CorsRequest {
  pageOrigin: string;
  apiOrigin: string;
  method: string;
  contentType: string;
  customHeader: boolean;
  credentials: boolean;
}

export interface CorsPolicy {
  /** Origens aceitas, ou '*' */
  origins: string[];
  methods: string[];
  headers: string[];
  credentials: boolean;
}

export const CUSTOM_HEADER = 'x-lab-version';
export const METHODS = ['GET', 'POST', 'PUT', 'DELETE'] as const;
export const CONTENT_TYPES = ['text/plain', 'application/x-www-form-urlencoded', 'application/json'] as const;

export type CorsReason = 'same-origin' | 'ok' | 'origin' | 'wildcard-credentials' | 'credentials' | 'method' | 'header';

export interface CorsResult {
  preflight: boolean;
  allowed: boolean;
  reason: CorsReason;
  /** Cabeçalho ou método que faltou */
  missing?: string;
  /** A requisição principal chegou ao servidor? (requisições simples chegam mesmo quando bloqueadas) */
  reachedServer: boolean;
  exchange: { kind: 'preflight' | 'request'; request: string[]; response: string[] }[];
}

/** Origem = esquema + host + porta. Devolve null se o texto não for uma origem válida */
export function parseOrigin(text: string): string | null {
  if (text.length > 200) return null;
  try {
    const url = new URL(text);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin === text.replace(/\/$/, '') ? url.origin : null;
  } catch {
    return null;
  }
}

// #region snippet:cors
/** Reproduz a decisão do navegador (algoritmo CORS do padrão Fetch, simplificado) */
export function evaluateCors(req: CorsRequest, policy: CorsPolicy): CorsResult {
  const simpleMethod = ['GET', 'HEAD', 'POST'].includes(req.method);
  const hasBody = req.method !== 'GET' && req.method !== 'DELETE';
  const headers = [...(hasBody && req.contentType === 'application/json' ? ['content-type'] : []), ...(req.customHeader ? [CUSTOM_HEADER] : [])];
  const requestLines = [`${req.method} /orders`, `Host: ${new URL(req.apiOrigin).host}`, ...(hasBody ? [`Content-Type: ${req.contentType}`] : []), ...(req.customHeader ? [`${CUSTOM_HEADER}: 1`] : [])];
  if (req.pageOrigin === req.apiOrigin) {
    return { preflight: false, allowed: true, reason: 'same-origin', reachedServer: true, exchange: [{ kind: 'request', request: requestLines, response: ['200 OK'] }] };
  }

  const wildcard = policy.origins.includes('*');
  const originOk = wildcard || policy.origins.includes(req.pageOrigin);
  const allowOrigin = wildcard ? ['Access-Control-Allow-Origin: *'] : originOk ? [`Access-Control-Allow-Origin: ${req.pageOrigin}`, 'Vary: Origin'] : [];
  const allowCredentials = policy.credentials ? ['Access-Control-Allow-Credentials: true'] : [];
  const originLine = `Origin: ${req.pageOrigin}`;

  let reason: CorsReason = 'ok';
  let missing: string | undefined;
  if (!originOk) reason = 'origin';
  else if (req.credentials && wildcard) reason = 'wildcard-credentials';
  else if (req.credentials && !policy.credentials) reason = 'credentials';

  const exchange: CorsResult['exchange'] = [];
  const preflight = !simpleMethod || headers.length > 0;
  if (preflight) {
    exchange.push({
      kind: 'preflight',
      request: ['OPTIONS /orders', originLine, `Access-Control-Request-Method: ${req.method}`, ...(headers.length ? [`Access-Control-Request-Headers: ${headers.join(', ')}`] : [])],
      response: ['204 No Content', ...allowOrigin, ...allowCredentials, `Access-Control-Allow-Methods: ${policy.methods.join(', ')}`, `Access-Control-Allow-Headers: ${policy.headers.join(', ')}`],
    });
    const lower = policy.headers.map((h) => h.toLowerCase());
    if (reason === 'ok' && !simpleMethod && !policy.methods.includes(req.method)) [reason, missing] = ['method', req.method];
    else if (reason === 'ok') {
      missing = headers.find((h) => !lower.includes(h));
      if (missing) reason = 'header';
    }
    if (reason !== 'ok') return { preflight, allowed: false, reason, missing, reachedServer: false, exchange };
  }
  exchange.push({ kind: 'request', request: [...requestLines, originLine, ...(req.credentials ? ['Cookie: session=…'] : [])], response: ['200 OK', ...allowOrigin, ...allowCredentials] });
  return { preflight, allowed: reason === 'ok', reason, missing, reachedServer: true, exchange };
}
// #endregion
