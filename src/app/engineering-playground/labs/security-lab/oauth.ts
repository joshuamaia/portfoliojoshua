import { base64url, challengeOf, randomBytes } from './crypto.core';

export type Actor = 'owner' | 'client' | 'auth' | 'resource' | 'attacker';

export interface AuthorizeRequest {
  clientId: string;
  redirectUri: string;
  state: string;
  scope: string;
  challenge: string | null;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export type TokenError = 'invalid_grant' | 'invalid_client' | 'invalid_redirect';

export const CLIENT = { id: 'portal-web', redirectUri: 'https://app.exemplo.test/callback', scope: 'orders.read' } as const;
const CODE_TTL = 60;
const ACCESS_TTL = 300;

const opaque = () => base64url(randomBytes(16));

// #region snippet:oauth
/** Authorization Server simulado: emite códigos de uso único e só os troca com o verifier certo */
export class AuthorizationServer {
  private readonly codes = new Map<string, AuthorizeRequest & { expires: number; used: boolean }>();
  private readonly access = new Map<string, number>();
  private readonly refreshes = new Map<string, boolean>();

  constructor(private readonly now: () => number) {}

  authorize(req: AuthorizeRequest): string {
    if (req.clientId !== CLIENT.id) throw new Error('invalid_client');
    // O retorno só pode ir para um endereço cadastrado
    if (req.redirectUri !== CLIENT.redirectUri) throw new Error('invalid_redirect');
    const code = opaque();
    this.codes.set(code, { ...req, expires: this.now() + CODE_TTL, used: false });
    return code;
  }

  async token(code: string, redirectUri: string, verifier: string | null): Promise<TokenResponse | TokenError> {
    const grant = this.codes.get(code);
    if (!grant || grant.used || grant.redirectUri !== redirectUri || this.now() >= grant.expires) return 'invalid_grant';
    // PKCE: quem pediu o código precisa provar que conhece o segredo original
    if (grant.challenge !== null && (verifier === null || (await challengeOf(verifier)) !== grant.challenge)) return 'invalid_grant';
    grant.used = true;
    return this.issue();
  }

  /** Rotação: cada refresh token vale uma vez */
  refresh(token: string): TokenResponse | TokenError {
    if (this.refreshes.get(token) !== true) return 'invalid_grant';
    this.refreshes.set(token, false);
    return this.issue();
  }

  /** Verificação feita pelo Resource Server */
  accepts(accessToken: string): boolean {
    return (this.access.get(accessToken) ?? 0) > this.now();
  }

  private issue(): TokenResponse {
    const accessToken = opaque();
    const refreshToken = opaque();
    this.access.set(accessToken, this.now() + ACCESS_TTL);
    this.refreshes.set(refreshToken, true);
    return { accessToken, refreshToken, expiresIn: ACCESS_TTL };
  }
}
// #endregion

export type FlowStep = 'start' | 'authorize' | 'login' | 'redirect' | 'stolen' | 'token' | 'issued' | 'denied' | 'resource' | 'refresh';

export interface FlowMessage {
  step: FlowStep;
  from: Actor;
  to: Actor;
  /** Dados trocados, exibidos como aparecem na requisição */
  data: string[];
  bad?: boolean;
}

export const short = (v: string): string => (v.length > 14 ? `${v.slice(0, 12)}…` : v);

/** Executa o fluxo completo e devolve as mensagens na ordem em que aconteceram */
export async function runFlow(options: { pkce: boolean; attack: boolean }, verifier: string): Promise<FlowMessage[]> {
  const server = new AuthorizationServer(() => 1000);
  const state = opaque();
  const challenge = options.pkce ? await challengeOf(verifier) : null;
  const out: FlowMessage[] = [];
  const say = (step: FlowStep, from: Actor, to: Actor, data: string[], bad = false) => out.push({ step, from, to, data, bad });
  const pkceIn = challenge ? [`code_challenge=${short(challenge)}`, 'code_challenge_method=S256'] : [];

  say('start', 'owner', 'client', []);
  const code = server.authorize({ clientId: CLIENT.id, redirectUri: CLIENT.redirectUri, state, scope: CLIENT.scope, challenge });
  say('authorize', 'client', 'auth', ['response_type=code', `client_id=${CLIENT.id}`, `redirect_uri=${CLIENT.redirectUri}`, `scope=${CLIENT.scope}`, `state=${short(state)}`, ...pkceIn]);
  say('login', 'owner', 'auth', []);
  say('redirect', 'auth', 'client', [`code=${short(code)}`, `state=${short(state)}`]);

  if (options.attack) {
    say('stolen', 'attacker', 'auth', ['grant_type=authorization_code', `code=${short(code)}`, ...(challenge ? ['code_verifier=?'] : [])], true);
    const got = await server.token(code, CLIENT.redirectUri, null);
    if (typeof got === 'string') say('denied', 'auth', 'attacker', [`400 ${got}`]);
    else {
      say('issued', 'auth', 'attacker', [`access_token=${short(got.accessToken)}`], true);
      say('resource', 'attacker', 'resource', [`Authorization: Bearer ${short(got.accessToken)}`, server.accepts(got.accessToken) ? '200 OK' : '401'], true);
    }
  }

  say('token', 'client', 'auth', ['grant_type=authorization_code', `code=${short(code)}`, ...(challenge ? [`code_verifier=${short(verifier)}`] : [])]);
  const tokens = await server.token(code, CLIENT.redirectUri, options.pkce ? verifier : null);
  if (typeof tokens === 'string') {
    say('denied', 'auth', 'client', [`400 ${tokens}`], true);
    return out;
  }
  say('issued', 'auth', 'client', [`access_token=${short(tokens.accessToken)}`, `refresh_token=${short(tokens.refreshToken)}`, `expires_in=${tokens.expiresIn}`]);
  say('resource', 'client', 'resource', [`Authorization: Bearer ${short(tokens.accessToken)}`, server.accepts(tokens.accessToken) ? '200 OK' : '401']);
  const renewed = server.refresh(tokens.refreshToken);
  say('refresh', 'client', 'auth', ['grant_type=refresh_token', `refresh_token=${short(tokens.refreshToken)}`, typeof renewed === 'string' ? `400 ${renewed}` : `access_token=${short(renewed.accessToken)}`]);
  return out;
}
