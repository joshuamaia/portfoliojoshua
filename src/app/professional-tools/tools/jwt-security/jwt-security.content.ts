import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { ClaimStatus, JwtDecodeError, KeyInputError } from '../../core/jwt';
import { HeaderFindingCode, HeaderGrade, HeaderName } from '../../core/security-headers';
import { ToolDoc } from '../../tool.model';

export type SecTab = 'jwt' | 'hash' | 'hmac' | 'encoding' | 'generator' | 'headers';

export const T = {
  tabsLabel: l('Funções', 'Functions'),
  tabs: {
    jwt: l('JWT Inspector', 'JWT Inspector'),
    hash: l('Hash', 'Hash'),
    hmac: l('HMAC', 'HMAC'),
    encoding: l('Codificação', 'Encoding'),
    generator: l('Gerador seguro', 'Secure generator'),
    headers: l('Cabeçalhos HTTP', 'HTTP headers'),
  } satisfies Record<SecTab, L>,
  clearAll: l('Limpar dados da sessão', 'Clear session data'),
  clearedAll: l('Tokens, chaves, textos e resultados apagados da memória da página.', 'Tokens, keys, texts and results deleted from the page’s memory.'),
  noStore: l('Nada do que é digitado aqui é salvo, registrado ou enviado.', 'Nothing typed here is saved, logged or sent.'),
  // JWT
  token: l('Token JWT', 'JWT token'),
  tokenPlaceholder: l('Cole um token (com ou sem "Bearer ")', 'Paste a token (with or without "Bearer ")'),
  examples: l('Exemplos', 'Examples'),
  exValid: l('HS256 válido', 'Valid HS256'),
  exExpired: l('Expirado', 'Expired'),
  exNone: l('alg = none', 'alg = none'),
  exEs256: l('ES256 com chaves de teste', 'ES256 with test keys'),
  header: l('Header', 'Header'),
  payload: l('Payload', 'Payload'),
  signature: l('Assinatura', 'Signature'),
  sigBytes: l('{n} bytes (Base64URL)', '{n} bytes (Base64URL)'),
  declaredAlg: l('Algoritmo declarado: {alg}', 'Declared algorithm: {alg}'),
  states: {
    decoded: l('Token decodificado', 'Token decoded'),
    unverified: l('Assinatura não verificada', 'Signature not verified'),
    valid: l('Assinatura válida', 'Valid signature'),
    invalid: l('Assinatura inválida', 'Invalid signature'),
    expired: l('Token expirado', 'Token expired'),
    claims: l('Claims incompatíveis com os critérios', 'Claims do not match the criteria'),
  },
  decodeNote: l('Decodificar apenas lê o conteúdo: qualquer pessoa pode criar um token com estes dados. Só a verificação com a chave correta prova a origem.', 'Decoding only reads the content: anyone can create a token with this data. Only verification with the right key proves its origin.'),
  claims: l('Claims', 'Claims'),
  claim: l('Claim', 'Claim'),
  value: l('Valor', 'Value'),
  status: l('Situação', 'Status'),
  claimStatus: {
    ok: l('OK', 'OK'),
    expired: l('expirado', 'expired'),
    'not-yet': l('ainda não válido', 'not yet valid'),
    'future-iat': l('emitido no futuro', 'issued in the future'),
    mismatch: l('diferente do esperado', 'does not match'),
    invalid: l('tipo inválido', 'invalid type'),
    missing: l('ausente', 'missing'),
    info: l('informativo', 'informational'),
  } satisfies Record<ClaimStatus, L>,
  expectedLbl: l('esperado', 'expected'),
  inSec: l('em {t}', 'in {t}'),
  agoSec: l('há {t}', '{t} ago'),
  criteria: l('Critérios de validação', 'Validation criteria'),
  issuer: l('Issuer esperado (iss)', 'Expected issuer (iss)'),
  audience: l('Audience esperada (aud)', 'Expected audience (aud)'),
  leeway: l('Tolerância de relógio (s)', 'Clock leeway (s)'),
  verify: l('Verificar assinatura', 'Verify signature'),
  allowed: l('Algoritmos permitidos', 'Allowed algorithms'),
  key: l('Chave de verificação', 'Verification key'),
  keyHelp: l(
    'HS*: o segredo compartilhado. RS/PS/ES: chave pública PEM ("BEGIN PUBLIC KEY") ou JWK. A chave fica só na memória desta página.',
    'HS*: the shared secret. RS/PS/ES: public key as PEM ("BEGIN PUBLIC KEY") or JWK. The key stays only in this page’s memory.',
  ),
  secretEncoding: l('Formato do segredo', 'Secret format'),
  requireStrong: l('Exigir segredo HMAC com o tamanho mínimo da RFC 7518 (256/384/512 bits)', 'Require an HMAC secret of the RFC 7518 minimum size (256/384/512 bits)'),
  verifyBtn: l('Verificar', 'Verify'),
  rejected: {
    'alg-none': l('Rejeitado: alg "none" significa token sem assinatura e nunca é aceito.', 'Rejected: alg "none" means an unsigned token and is never accepted.'),
    'alg-unsupported': l('Rejeitado: algoritmo não suportado por esta ferramenta.', 'Rejected: algorithm not supported by this tool.'),
    'alg-not-allowed': l('Rejeitado: o algoritmo do token não está na lista permitida.', 'Rejected: the token’s algorithm is not in the allowed list.'),
    'signature-length': l('Rejeitado: tamanho da assinatura incompatível com o algoritmo.', 'Rejected: signature length does not match the algorithm.'),
    'weak-secret': l('Rejeitado: segredo menor que o mínimo exigido para o algoritmo.', 'Rejected: secret shorter than the minimum required for the algorithm.'),
  },
  keyErrors: {
    empty: l('Informe a chave.', 'Enter the key.'),
    'pem-unsupported': l('Formato PEM não suportado: use "PUBLIC KEY" (SPKI) para verificar ou "PRIVATE KEY" (PKCS#8) para assinar. Certificados e chaves PKCS#1/SEC1 precisam ser convertidos.', 'Unsupported PEM: use "PUBLIC KEY" (SPKI) to verify or "PRIVATE KEY" (PKCS#8) to sign. Certificates and PKCS#1/SEC1 keys must be converted.'),
    'pem-invalid': l('PEM inválido.', 'Invalid PEM.'),
    'jwk-invalid': l('JWK inválido (JSON malformado).', 'Invalid JWK (malformed JSON).'),
    'key-type': l('Tipo de chave incompatível com o algoritmo (por exemplo, chave pública usada como segredo HMAC ou chave privada no lugar da pública).', 'Key type does not match the algorithm (for example a public key used as an HMAC secret or a private key instead of the public one).'),
    import: l('O navegador não aceitou a chave para este algoritmo.', 'The browser did not accept the key for this algorithm.'),
    'weak-secret': l('Segredo curto demais.', 'Secret too short.'),
  } satisfies Record<KeyInputError, L>,
  verifyOff: l('Este navegador não oferece a Web Crypto API (crypto.subtle); a verificação não está disponível.', 'This browser does not provide the Web Crypto API (crypto.subtle); verification is unavailable.'),
  createTitle: l('Criar token de teste', 'Create a test token'),
  createHelp: l('Assina um payload com um segredo ou com uma chave privada de teste gerada aqui. Use apenas para testes.', 'Signs a payload with a secret or with a test private key generated here. For testing only.'),
  algorithm: l('Algoritmo', 'Algorithm'),
  signingKey: l('Segredo ou chave privada (PKCS#8 PEM ou JWK)', 'Secret or private key (PKCS#8 PEM or JWK)'),
  genKeys: l('Gerar par de chaves de teste', 'Generate test key pair'),
  sign: l('Assinar e inspecionar', 'Sign and inspect'),
  signed: l('Token criado; a chave pública/segredo foi colocada no campo de verificação.', 'Token created; the public key/secret was placed in the verification field.'),
  signFailed: l('Não foi possível assinar: {msg}', 'Could not sign: {msg}'),
  payloadInvalid: l('O payload precisa ser um objeto JSON.', 'The payload must be a JSON object.'),
  decodeErrors: {
    empty: l('Cole um token para inspecionar.', 'Paste a token to inspect.'),
    jwe: l('Token com 5 partes é um JWE (criptografado); esta ferramenta inspeciona apenas JWS (3 partes).', 'A 5-part token is a JWE (encrypted); this tool only inspects JWS (3 parts).'),
    parts: l('Um JWT tem 3 partes separadas por ponto; foram encontradas {found}.', 'A JWT has 3 dot-separated parts; found {found}.'),
    base64: l('A parte {part} não é Base64URL válido.', 'The {part} part is not valid Base64URL.'),
    json: l('A parte {part} não é JSON válido: {message}', 'The {part} part is not valid JSON: {message}'),
    'not-object': l('A parte {part} precisa ser um objeto JSON.', 'The {part} part must be a JSON object.'),
    'no-alg': l('O header não declara o algoritmo (alg).', 'The header does not declare the algorithm (alg).'),
  } satisfies Record<JwtDecodeError['code'], L>,
  // Hash
  input: l('Entrada', 'Input'),
  text: l('Texto', 'Text'),
  file: l('Arquivo', 'File'),
  textToHash: l('Texto (UTF-8)', 'Text (UTF-8)'),
  hashing: l('Calculando…', 'Computing…'),
  hashOf: l('Hash de {name} ({size})', 'Hash of {name} ({size})'),
  hex: l('Hexadecimal', 'Hexadecimal'),
  base64: l('Base64', 'Base64'),
  compare: l('Comparar com hash esperado (hex ou Base64)', 'Compare with expected hash (hex or Base64)'),
  match: l('Confere com {alg}.', 'Matches {alg}.'),
  noMatch: l('Não confere com nenhum dos hashes calculados.', 'Does not match any computed hash.'),
  badDigest: l('Valor não reconhecido como hexadecimal ou Base64.', 'Value not recognized as hexadecimal or Base64.'),
  fileLimit: l('Arquivos são lidos inteiros na memória; limite de {size}.', 'Files are read entirely into memory; limit {size}.'),
  // HMAC
  message: l('Mensagem (UTF-8)', 'Message (UTF-8)'),
  secret: l('Segredo', 'Secret'),
  mac: l('HMAC', 'HMAC'),
  macToVerify: l('HMAC a verificar (hex ou Base64)', 'HMAC to verify (hex or Base64)'),
  macOk: l('HMAC válido para a mensagem e o segredo informados.', 'Valid HMAC for the given message and secret.'),
  macBad: l('HMAC não confere.', 'HMAC does not match.'),
  secretBad: l('Segredo não está no formato escolhido.', 'Secret is not in the chosen format.'),
  // Encoding
  operation: l('Operação', 'Operation'),
  ops: {
    'b64-enc': l('Texto → Base64', 'Text → Base64'),
    'b64-dec': l('Base64 → texto', 'Base64 → text'),
    'b64url-enc': l('Texto → Base64URL', 'Text → Base64URL'),
    'b64url-dec': l('Base64URL → texto', 'Base64URL → text'),
    'url-enc': l('URL encode (componente)', 'URL encode (component)'),
    'url-dec': l('URL decode', 'URL decode'),
    'hex-enc': l('Texto → hexadecimal', 'Text → hexadecimal'),
    'hex-dec': l('Hexadecimal → texto', 'Hexadecimal → text'),
  },
  output: l('Saída', 'Output'),
  swap: l('Usar saída como entrada', 'Use output as input'),
  decodeError: {
    base64: l('Base64 inválido (posição {pos}).', 'Invalid Base64 (position {pos}).'),
    hex: l('Hexadecimal inválido (posição {pos}).', 'Invalid hexadecimal (position {pos}).'),
    utf8: l('Os bytes decodificados não são texto UTF-8 válido; veja a saída em hexadecimal.', 'The decoded bytes are not valid UTF-8 text; see the hexadecimal output.'),
    url: l('Sequência % inválida (posição {pos}).', 'Invalid % sequence (position {pos}).'),
  },
  asHex: l('Bytes em hexadecimal', 'Bytes in hexadecimal'),
  // Generator
  uuid: l('UUID v4', 'UUID v4'),
  newUuid: l('Gerar UUIDs', 'Generate UUIDs'),
  quantity: l('Quantidade', 'Quantity'),
  password: l('Senha aleatória', 'Random password'),
  length: l('Comprimento', 'Length'),
  lower: l('Minúsculas (a-z)', 'Lowercase (a-z)'),
  upper: l('Maiúsculas (A-Z)', 'Uppercase (A-Z)'),
  digits: l('Dígitos (0-9)', 'Digits (0-9)'),
  symbols: l('Símbolos', 'Symbols'),
  noAmbiguous: l('Sem caracteres ambíguos (0 O o 1 l I)', 'No ambiguous characters (0 O o 1 l I)'),
  eachSet: l('Ao menos um de cada conjunto', 'At least one from each set'),
  generate: l('Gerar', 'Generate'),
  entropy: l('Entropia: {bits} bits ({alphabet} símbolos possíveis por posição).', 'Entropy: {bits} bits ({alphabet} possible symbols per position).'),
  strength: { weak: l('fraca', 'weak'), fair: l('razoável', 'fair'), strong: l('forte', 'strong'), veryStrong: l('muito forte', 'very strong') },
  noSets: l('Escolha ao menos um conjunto de caracteres.', 'Choose at least one character set.'),
  randomString: l('Bytes aleatórios', 'Random bytes'),
  bytes: l('Bytes', 'Bytes'),
  format: l('Formato', 'Format'),
  csprng: l('Fonte: crypto.getRandomValues / crypto.randomUUID (gerador criptograficamente seguro do navegador), com sorteio sem viés.', 'Source: crypto.getRandomValues / crypto.randomUUID (the browser’s cryptographically secure generator), with unbiased selection.'),
  // Headers
  headersInput: l('Cabeçalhos de resposta HTTP', 'HTTP response headers'),
  headersHelp: l('Cole os cabeçalhos (por exemplo, da aba Rede das ferramentas do desenvolvedor ou de curl -I). Nenhum site é consultado.', 'Paste the headers (for example from the Network tab of the developer tools or from curl -I). No website is contacted.'),
  headersExample: l('Exemplo com problemas', 'Example with issues'),
  headersGood: l('Exemplo bem configurado', 'Well-configured example'),
  analyze: l('Analisar', 'Analyze'),
  grades: { good: l('adequado', 'good'), warn: l('revisar', 'review'), bad: l('problema', 'problem'), missing: l('ausente', 'missing'), info: l('informativo', 'info') } satisfies Record<HeaderGrade, L>,
  other: l('Outros pontos', 'Other points'),
  ignored: l('Linhas ignoradas (sem "nome: valor"): {lines}', 'Ignored lines (no "name: value"): {lines}'),
  rulesNote: l('Recomendações baseadas em regras documentadas (MDN, OWASP Secure Headers Project, RFC 6797). Um cabeçalho adequado não garante que o site seja seguro.', 'Recommendations based on documented rules (MDN, OWASP Secure Headers Project, RFC 6797). A good header does not guarantee the site is secure.'),
};

export const HEADER_LABELS: Record<HeaderName, string> = {
  'content-security-policy': 'Content-Security-Policy',
  'strict-transport-security': 'Strict-Transport-Security',
  'x-content-type-options': 'X-Content-Type-Options',
  'referrer-policy': 'Referrer-Policy',
  'permissions-policy': 'Permissions-Policy',
  'x-frame-options': 'X-Frame-Options',
};

export const HEADER_FINDINGS: Record<HeaderFindingCode, L> = {
  missing: l('Cabeçalho ausente.', 'Header missing.'),
  duplicate: l('Enviado {detail} vezes; navegadores podem combinar ou ignorar valores repetidos.', 'Sent {detail} times; browsers may combine or ignore repeated values.'),
  ok: l('Presente e com valor recomendado.', 'Present with a recommended value.'),
  'csp-report-only': l('Só Content-Security-Policy-Report-Only: as violações são relatadas, mas nada é bloqueado.', 'Only Content-Security-Policy-Report-Only: violations are reported but nothing is blocked.'),
  'csp-unsafe-inline': l("'unsafe-inline' em {detail} sem nonce ou hash permite scripts inline e anula grande parte da proteção contra XSS.", "'unsafe-inline' in {detail} without a nonce or hash allows inline scripts and defeats much of the XSS protection."),
  'csp-unsafe-eval': l("'unsafe-eval' permite eval() e equivalentes.", "'unsafe-eval' allows eval() and equivalents."),
  'csp-wildcard': l('Fontes amplas para scripts ({detail}) permitem carregar código de praticamente qualquer origem.', 'Broad script sources ({detail}) allow loading code from almost any origin.'),
  'csp-http-scheme': l('Fontes http:// permitem scripts sem TLS.', 'http:// sources allow scripts without TLS.'),
  'csp-no-object-src': l("object-src não é 'none' (nem herdado de default-src 'none'): plugins e <object> ficam permitidos.", "object-src is not 'none' (nor inherited from default-src 'none'): plugins and <object> stay allowed."),
  'csp-no-base-uri': l('Sem base-uri: um <base> injetado pode redirecionar URLs relativas.', 'No base-uri: an injected <base> can redirect relative URLs.'),
  'csp-no-frame-ancestors': l('Sem frame-ancestors: a proteção contra clickjacking depende de X-Frame-Options.', 'No frame-ancestors: clickjacking protection depends on X-Frame-Options.'),
  'csp-no-default': l('Sem default-src: diretivas não listadas ficam sem restrição.', 'No default-src: unlisted directives are unrestricted.'),
  'csp-strict-dynamic': l("'strict-dynamic' presente: navegadores com CSP3 ignoram listas de hosts e 'unsafe-inline' quando há nonce/hash.", "'strict-dynamic' present: CSP3 browsers ignore host lists and 'unsafe-inline' when a nonce/hash is present."),
  'hsts-short': l('max-age={detail} s é menor que 1 ano (31536000), o mínimo recomendado.', 'max-age={detail} s is below 1 year (31536000), the recommended minimum.'),
  'hsts-zero': l('max-age=0 desativa o HSTS.', 'max-age=0 disables HSTS.'),
  'hsts-no-subdomains': l('Sem includeSubDomains: subdomínios não ficam protegidos.', 'No includeSubDomains: subdomains are not covered.'),
  'hsts-preload-incomplete': l('preload exige includeSubDomains e max-age de ao menos 1 ano.', 'preload requires includeSubDomains and a max-age of at least 1 year.'),
  'hsts-invalid': l('Sem max-age válido; o navegador ignora o cabeçalho.', 'No valid max-age; the browser ignores the header.'),
  'xcto-invalid': l('O único valor válido é "nosniff" (recebido: {detail}).', 'The only valid value is "nosniff" (received: {detail}).'),
  'referrer-unsafe': l('unsafe-url envia o endereço completo (com caminho e parâmetros) a qualquer site, inclusive por HTTP.', 'unsafe-url sends the full address (path and parameters) to any site, even over HTTP.'),
  'referrer-weak': l('{detail} envia o endereço completo a outras origens; prefira strict-origin-when-cross-origin.', '{detail} sends the full address to other origins; prefer strict-origin-when-cross-origin.'),
  'referrer-invalid': l('Nenhum valor reconhecido.', 'No recognized value.'),
  'pp-wildcard': l('{detail} liberado para qualquer origem (*).', '{detail} allowed for any origin (*).'),
  'pp-invalid': l('Item fora da sintaxe recurso=(origens): {detail}', 'Item outside the feature=(origins) syntax: {detail}'),
  'xfo-allow-from': l('ALLOW-FROM é obsoleto e ignorado pelos navegadores atuais; use frame-ancestors na CSP.', 'ALLOW-FROM is obsolete and ignored by current browsers; use frame-ancestors in the CSP.'),
  'xfo-invalid': l('Valor inválido ({detail}); use DENY ou SAMEORIGIN.', 'Invalid value ({detail}); use DENY or SAMEORIGIN.'),
  'xfo-superseded': l('A CSP define frame-ancestors, que tem precedência sobre X-Frame-Options.', 'The CSP sets frame-ancestors, which takes precedence over X-Frame-Options.'),
  disclosure: l('Versão do software exposta ({detail}).', 'Software version exposed ({detail}).'),
  'cookie-flags': l('Cookie sem atributos {detail}.', 'Cookie without attributes {detail}.'),
};

export const HEADERS_BAD = `HTTP/1.1 200 OK
Server: Apache/2.4.41 (Ubuntu)
X-Powered-By: PHP/7.4.3
Content-Security-Policy: default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://cdn.example.com
Strict-Transport-Security: max-age=86400; preload
X-Frame-Options: ALLOW-FROM https://parceiro.example.com
Referrer-Policy: unsafe-url
Set-Cookie: sessao=abc123; Path=/`;

export const HEADERS_GOOD = `HTTP/2 200
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
X-Frame-Options: DENY
Set-Cookie: sessao=abc123; Path=/; Secure; HttpOnly; SameSite=Lax`;

/** Segredo de demonstração (público, só para os exemplos) */
export const DEMO_SECRET = 'segredo-de-demonstracao-nao-use-em-producao-0001';

export const DOC: ToolDoc = {
  objective: l(
    'Inspecionar e verificar tokens JWT e executar operações criptográficas comuns (hash, HMAC, codificações, geração segura e análise de cabeçalhos) sem que tokens, chaves ou segredos saiam do navegador.',
    'Inspect and verify JWT tokens and run common cryptographic operations (hash, HMAC, encodings, secure generation and header analysis) without tokens, keys or secrets leaving the browser.',
  ),
  usage: [
    l('Cole um JWT: header, payload e claims aparecem decodificados, com datas convertidas e expiração calculada.', 'Paste a JWT: header, payload and claims appear decoded, with converted dates and computed expiry.'),
    l('Para verificar, escolha os algoritmos permitidos e informe a chave (segredo HMAC, PEM público ou JWK).', 'To verify, pick the allowed algorithms and provide the key (HMAC secret, public PEM or JWK).'),
    l('As demais abas calculam hashes de textos e arquivos, HMAC, codificações, UUIDs e senhas, e analisam cabeçalhos HTTP colados.', 'The other tabs compute text and file hashes, HMAC, encodings, UUIDs and passwords, and analyze pasted HTTP headers.'),
    l('"Limpar dados da sessão" apaga tudo o que foi digitado em todas as abas.', '"Clear session data" deletes everything typed in every tab.'),
  ],
  formats: [
    l('JWS compacto (3 partes). JWE (5 partes) é identificado, mas não decifrado.', 'Compact JWS (3 parts). JWE (5 parts) is identified but not decrypted.'),
    l('Algoritmos: HS256/384/512, RS256/384/512, PS256/384/512, ES256/384/512.', 'Algorithms: HS256/384/512, RS256/384/512, PS256/384/512, ES256/384/512.'),
    l('Chaves: segredo em texto, Base64, Base64URL ou hex; PEM SPKI/PKCS#8; JWK.', 'Keys: secret as text, Base64, Base64URL or hex; SPKI/PKCS#8 PEM; JWK.'),
  ],
  examples: [l('Token HS256 válido, expirado e com alg=none', 'Valid, expired and alg=none HS256 tokens'), l('Token ES256 com par de chaves gerado no navegador', 'ES256 token with a key pair generated in the browser'), l('Cabeçalhos com problemas e bem configurados', 'Headers with issues and well configured')],
  processing: [
    { kind: 'syntax', text: l('Decodificação de Base64URL e JSON do token; não prova nada sobre a origem.', 'Base64URL and JSON decoding of the token; proves nothing about its origin.') },
    { kind: 'crypto', text: l('Verificação de assinatura, hashes e HMAC pela Web Crypto API do navegador.', 'Signature verification, hashes and HMAC through the browser’s Web Crypto API.') },
    { kind: 'semantic', text: l('Claims exp, nbf, iat, iss e aud conferidos contra o relógio local e os critérios informados.', 'exp, nbf, iat, iss and aud claims checked against the local clock and the given criteria.') },
    { kind: 'heuristic', text: l('Análise de cabeçalhos por regras documentadas; não testa o site real.', 'Header analysis by documented rules; does not test the real site.') },
  ],
  algorithms: [
    { name: l('Web Crypto API', 'Web Crypto API'), text: l('HMAC, RSASSA-PKCS1-v1_5, RSA-PSS, ECDSA e SHA-2 nativos do navegador; nenhuma biblioteca de criptografia própria.', 'Browser-native HMAC, RSASSA-PKCS1-v1_5, RSA-PSS, ECDSA and SHA-2; no home-made cryptography.') },
    { name: l('Lista de algoritmos permitidos', 'Algorithm allow-list'), text: l('O algoritmo vem do header do token, mas só é usado se estiver na lista escolhida; "none" é sempre rejeitado e chaves públicas nunca viram segredo HMAC.', 'The algorithm comes from the token header but is only used if it is in the chosen list; "none" is always rejected and public keys never become HMAC secrets.') },
    { name: l('Sorteio sem viés', 'Unbiased selection'), text: l('Rejeição de valores acima do maior múltiplo do alfabeto, evitando o viés de módulo.', 'Rejection of values above the largest multiple of the alphabet size, avoiding modulo bias.') },
  ],
  limitations: [
    l('Sem suporte a EdDSA, JWE, certificados X.509 e chaves PKCS#1/SEC1 (converta para SPKI/PKCS#8).', 'No support for EdDSA, JWE, X.509 certificates or PKCS#1/SEC1 keys (convert to SPKI/PKCS#8).'),
    l('As verificações de tempo usam o relógio deste computador.', 'Time checks use this computer’s clock.'),
    l('Hash de arquivo lê o arquivo inteiro na memória (até 200 MB).', 'File hashing reads the whole file into memory (up to 200 MB).'),
    l('Testado em Chromium; o comportamento da Web Crypto em outros navegadores não foi verificado aqui.', 'Tested on Chromium; Web Crypto behavior in other browsers was not verified here.'),
  ],
  security: [
    l('Não use tokens, segredos ou chaves de produção em ferramentas que você não controla; prefira tokens de teste.', 'Do not use production tokens, secrets or keys in tools you do not control; prefer test tokens.'),
    l('Nenhuma varredura de sites: a análise de cabeçalhos usa apenas o texto colado.', 'No website scanning: header analysis uses only the pasted text.'),
  ],
  privacy: [
    l('Tokens, chaves, segredos, senhas e arquivos ficam só na memória da página; nada vai para logs, URL, analytics ou armazenamento.', 'Tokens, keys, secrets, passwords and files stay only in the page’s memory; nothing goes to logs, URL, analytics or storage.'),
    l('Mensagens de erro não repetem o conteúdo informado.', 'Error messages never echo the content you entered.'),
  ],
};
