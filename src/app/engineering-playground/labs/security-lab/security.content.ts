import { LabGuide, l } from '../../lab.model';

export const MODULES = ['jwt', 'rbac', 'oauth', 'pkce', 'cors', 'hashing', 'encryption', 'signature', 'xss', 'password'] as const;
export type ModuleId = (typeof MODULES)[number];

/** Módulos que dependem da Web Crypto (só existe em HTTPS ou localhost) */
export const NEEDS_CRYPTO: readonly ModuleId[] = ['jwt', 'oauth', 'pkce', 'hashing', 'encryption', 'signature', 'password'];

export const MODULE_NAMES = {
  jwt: l('JWT', 'JWT'),
  rbac: l('RBAC', 'RBAC'),
  oauth: l('OAuth 2.0', 'OAuth 2.0'),
  pkce: l('PKCE', 'PKCE'),
  cors: l('CORS', 'CORS'),
  hashing: l('Hashing', 'Hashing'),
  encryption: l('Criptografia', 'Encryption'),
  signature: l('Assinatura digital', 'Digital signature'),
  xss: l('Prevenção de XSS', 'XSS prevention'),
  password: l('Senhas', 'Passwords'),
};

/** Trechos de código exibidos em cada módulo */
export const MODULE_CODE: Record<ModuleId, { id: string; title: ReturnType<typeof l> }[]> = {
  jwt: [{ id: 'jwt', title: l('Assinar, decodificar e validar', 'Sign, decode and validate') }, { id: 'base64url', title: l('Base64url', 'Base64url') }],
  rbac: [{ id: 'rbac', title: l('Verificação de permissão', 'Permission check') }],
  oauth: [{ id: 'oauth', title: l('Servidor de autorização simulado', 'Simulated authorization server') }],
  pkce: [{ id: 'pkce', title: l('Verifier e challenge', 'Verifier and challenge') }],
  cors: [{ id: 'cors', title: l('Decisão do navegador', "The browser's decision") }],
  hashing: [{ id: 'avalanche', title: l('Comparação bit a bit', 'Bit by bit comparison') }],
  encryption: [{ id: 'cipher', title: l('AES-GCM e RSA-OAEP', 'AES-GCM and RSA-OAEP') }],
  signature: [{ id: 'signature', title: l('ECDSA e RSA-PSS', 'ECDSA and RSA-PSS') }],
  xss: [{ id: 'escape', title: l('Escape de HTML', 'HTML escaping') }, { id: 'xss-analyze', title: l('Análise em documento inerte', 'Analysis in an inert document') }],
  password: [{ id: 'pbkdf2', title: l('Derivação com PBKDF2', 'PBKDF2 derivation') }, { id: 'entropy', title: l('Sorteio e entropia', 'Random draw and entropy') }],
};

export const PAIRS = {
  modules: l('Módulos', 'Modules'),
  code: l('Código deste módulo', 'Code of this module'),
  noCrypto: l('Este módulo usa a Web Crypto API, que só existe em páginas HTTPS (ou localhost) e em navegadores atuais. RBAC, CORS e Prevenção de XSS funcionam sem ela.', 'This module uses the Web Crypto API, which only exists on HTTPS pages (or localhost) and in current browsers. RBAC, CORS and XSS prevention work without it.'),
  scope: l('Uso educacional: chaves, usuários e tokens são criados nesta página, para demonstração. Nada é enviado nem salvo.', 'Educational use: keys, users and tokens are created on this page, for demonstration. Nothing is sent or saved.'),
};

export const SECURITY_GUIDE: LabGuide = {
  steps: [
    l('Escolha um módulo. Cada um funciona sozinho, com exemplos prontos.', 'Pick a module. Each one works on its own, with ready-made examples.'),
    l('Faça a ação principal (gerar, cifrar, assinar) e depois tente quebrá-la: altere um dado ou use outra chave.', 'Run the main action (generate, encrypt, sign) and then try to break it: change the data or use another key.'),
    l('Leia o motivo da recusa: ele mostra qual proteção agiu.', 'Read the reason for the refusal: it shows which protection acted.'),
    l('Não use senhas, tokens ou dados reais. O laboratório não precisa deles.', 'Do not use real passwords, tokens or data. The lab does not need them.'),
  ],
  concepts: [
    { title: l('Autenticação × autorização', 'Authentication vs. authorization'), text: l('Autenticar é saber quem é; autorizar é decidir o que pode fazer.', 'Authenticating is knowing who it is; authorizing is deciding what they may do.') },
    { title: l('Hash, cifra e assinatura', 'Hash, encryption and signature'), text: l('Hash confere integridade, cifra dá sigilo e assinatura prova autoria. Uma não substitui a outra.', 'A hash checks integrity, encryption gives secrecy and a signature proves authorship. None replaces the others.') },
    { title: l('Defesa em profundidade', 'Defense in depth'), text: l('Várias barreiras independentes: escapar, sanitizar, CSP, validação no servidor.', 'Several independent barriers: escaping, sanitizing, CSP, server-side validation.') },
    { title: l('O navegador não é confiável', 'The browser cannot be trusted'), text: l('Tudo o que roda no navegador pode ser alterado pelo usuário. A decisão final é sempre do servidor.', 'Everything that runs in the browser can be changed by the user. The final decision always belongs to the server.') },
  ],
  realVsSimulated: l(
    'São reais: hashes, cifragem, assinaturas, PBKDF2, PKCE e a assinatura dos JWTs (Web Crypto API), além do sanitizador do Angular. São simulados: os servidores de autorização e de recursos, o atacante do fluxo OAuth, a autorização do RBAC e a decisão de CORS, que segue as regras do padrão em versão simplificada. As taxas de força bruta são hipóteses. Este laboratório ensina conceitos e não substitui bibliotecas auditadas nem uma revisão de segurança.',
    'These are real: hashes, encryption, signatures, PBKDF2, PKCE and JWT signing (Web Crypto API), as well as the Angular sanitizer. These are simulated: the authorization and resource servers, the attacker in the OAuth flow, RBAC authorization and the CORS decision, which follows a simplified version of the standard. Brute force rates are assumptions. This lab teaches concepts and does not replace audited libraries or a security review.',
  ),
};
