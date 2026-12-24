import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { generateCnpj, generateCpf } from '../../core/br-docs';
import { PiiType, Strategy } from '../../core/privacy';
import { PrivacyFormat, StructureWarning } from '../../core/privacy-structure';
import { seededRng } from '../../core/random';
import { ToolDoc } from '../../tool.model';

export type PrivacyTab = 'analyze' | 'compare' | 'rules' | 'report';

export const T = {
  tabsLabel: l('Funções do Data Privacy Studio', 'Data Privacy Studio features'),
  tabs: {
    analyze: l('Análise e tratamento', 'Analysis and treatment'),
    compare: l('Comparação', 'Comparison'),
    rules: l('Regras personalizadas', 'Custom rules'),
    report: l('Relatório', 'Report'),
  },
  disclaimer: l(
    'A identificação usa regras e heurísticas: pode haver falsos positivos e falsos negativos. Mascarar, pseudonimizar ou aplicar hash não equivale a anonimizar, e a ferramenta não certifica conformidade com a LGPD ou o GDPR.',
    'Identification uses rules and heuristics: there may be false positives and false negatives. Masking, pseudonymizing or hashing is not the same as anonymizing, and the tool does not certify LGPD or GDPR compliance.',
  ),
  input: l('Conteúdo original', 'Original content'),
  output: l('Resultado tratado', 'Treated result'),
  format: l('Formato', 'Format'),
  formats: {
    text: l('Texto (preserva a formatação)', 'Text (keeps formatting)'),
    json: l('JSON (por propriedade)', 'JSON (by property)'),
    yaml: l('YAML (por propriedade)', 'YAML (by property)'),
    csv: l('CSV (por coluna)', 'CSV (by column)'),
    xml: l('XML (por elemento/atributo)', 'XML (by element/attribute)'),
  } satisfies Record<PrivacyFormat, L>,
  properties: l('Propriedades tratadas por inteiro', 'Properties treated entirely'),
  propertiesHelp: l(
    'Nomes de propriedades, colunas, elementos ou atributos separados por vírgula (ex.: nome, endereco). O valor inteiro é tratado, mesmo sem padrão reconhecido; nas demais, as regras são aplicadas aos valores. As chaves e a estrutura são preservadas.',
    'Property, column, element or attribute names separated by commas (e.g. name, address). The whole value is treated even without a recognized pattern; elsewhere, the rules apply to the values. Keys and structure are preserved.',
  ),
  propertiesTextMode: l('Escolha um formato estruturado para tratar propriedades específicas.', 'Pick a structured format to treat specific properties.'),
  examples: l('Exemplos', 'Examples'),
  import: l('Importar TXT, JSON, CSV, XML ou YAML', 'Import TXT, JSON, CSV, XML or YAML'),
  analyze: l('Analisar e tratar', 'Analyze and treat'),
  live: l('Analisar ao digitar', 'Analyze as you type'),
  cancel: l('Cancelar', 'Cancel'),
  clearSession: l('Limpar dados da sessão', 'Clear session data'),
  cleared: l('Conteúdo, resultados, substituições e chave da sessão foram apagados.', 'Content, results, replacements and the session key were erased.'),
  running: l('Analisando…', 'Analyzing…'),
  timeout: l('A análise passou de {s} s e foi interrompida (uma regra personalizada pode estar lenta).', 'The analysis exceeded {s} s and was stopped (a custom rule may be slow).'),
  cancelled: l('Análise cancelada.', 'Analysis cancelled.'),
  failed: l('Falha na análise.', 'Analysis failed.'),
  parseError: l('Não foi possível ler como {fmt}: {msg}', 'Could not read as {fmt}: {msg}'),
  parseLine: l(' (linha {line})', ' (line {line})'),
  tooLarge: l('O conteúdo pode ter até {max}.', 'The content may have up to {max}.'),
  truncated: l('Limite de {n} ocorrências atingido: o restante não foi tratado.', 'Limit of {n} occurrences reached: the rest was not treated.'),
  summary: l('{n} ocorrência(s) em {ms} ms', '{n} occurrence(s) in {ms} ms'),
  none: l('Nenhuma ocorrência encontrada com os tipos selecionados. Isso não garante que o conteúdo esteja livre de dados pessoais.', 'No occurrences found with the selected types. That does not guarantee the content is free of personal data.'),
  types: l('Tipos e estratégias', 'Types and strategies'),
  type: l('Tipo', 'Type'),
  count: l('Ocorrências', 'Occurrences'),
  strategy: l('Estratégia', 'Strategy'),
  enabled: l('Detectar {type}', 'Detect {type}'),
  allStrategies: l('Aplicar a todos', 'Apply to all'),
  highlight: l('Ocorrências destacadas', 'Highlighted occurrences'),
  highlightLimit: l('Destaque limitado aos primeiros {n} caracteres.', 'Highlight limited to the first {n} characters.'),
  occurrences: l('Ocorrências', 'Occurrences'),
  location: l('Local', 'Location'),
  original: l('Original', 'Original'),
  replacement: l('Substituto', 'Replacement'),
  showOriginals: l('Mostrar valores originais na tabela', 'Show original values in the table'),
  hiddenValue: l('(oculto)', '(hidden)'),
  uncheckedDigits: l('dígitos verificadores não conferem', 'check digits do not match'),
  tableLimit: l('Mostrando {n} de {total}.', 'Showing {n} of {total}.'),
  copy: l('Copiar resultado', 'Copy result'),
  download: l('Baixar resultado', 'Download result'),
  noResult: l('Analise um conteúdo para ver o resultado.', 'Analyze some content to see the result.'),
  warnings: {
    'json-reformatted': l('O JSON foi reindentado com 2 espaços.', 'The JSON was re-indented with 2 spaces.'),
    'yaml-reformatted': l('O YAML foi reescrito: comentários, âncoras e estilo de aspas não são preservados.', 'The YAML was rewritten: comments, anchors and quoting style are not preserved.'),
    'number-to-string': l('Números tratados viraram texto (o substituto não é numérico).', 'Treated numbers became strings (the replacement is not numeric).'),
    'csv-errors': l('O CSV tem linhas com número de colunas diferente do cabeçalho; confira o resultado.', 'The CSV has rows whose column count differs from the header; check the result.'),
    'xml-reserialized': l('O XML foi serializado novamente: espaços entre atributos e a forma de elementos vazios podem mudar.', 'The XML was serialized again: spacing between attributes and empty-element form may change.'),
  } satisfies Record<StructureWarning, L>,
  hashNote: l(
    'O hash é HMAC-SHA-256 com uma chave aleatória desta sessão (16 primeiros dígitos hex). Sem a chave não dá para testar valores por força bruta, mas é pseudonimização: a mesma entrada gera o mesmo hash e a chave some ao limpar a sessão ou recarregar a página.',
    'The hash is HMAC-SHA-256 with a random key from this session (first 16 hex digits). Without the key values cannot be brute-forced, but it is pseudonymization: the same input yields the same hash, and the key is gone when the session is cleared or the page reloads.',
  ),
  consistencyNote: l(
    'Pseudônimos e valores fictícios são consistentes durante a sessão: o mesmo valor recebe sempre o mesmo substituto, inclusive em análises seguintes.',
    'Pseudonyms and fictitious values are consistent during the session: the same value always gets the same replacement, including in later analyses.',
  ),
  typeNames: {
    cpf: l('CPF', 'CPF'),
    cnpj: l('CNPJ', 'CNPJ'),
    email: l('E-mail', 'Email'),
    phone: l('Telefone', 'Phone'),
    cep: l('CEP', 'CEP (postal code)'),
    ipv4: l('IPv4', 'IPv4'),
    ipv6: l('IPv6', 'IPv6'),
    card: l('Cartão (Luhn + bandeira)', 'Card (Luhn + brand)'),
    uuid: l('UUID', 'UUID'),
    date: l('Data', 'Date'),
    jwt: l('Token JWT', 'JWT token'),
    secret: l('Chave ou segredo', 'Key or secret'),
    custom: l('Regra personalizada', 'Custom rule'),
    property: l('Propriedade', 'Property'),
  } satisfies Record<PiiType, L>,
  strategies: {
    partial: l('Mascaramento parcial', 'Partial masking'),
    full: l('Mascaramento completo', 'Full masking'),
    remove: l('Remover', 'Remove'),
    fake: l('Valor fictício', 'Fictitious value'),
    pseudonym: l('Pseudônimo', 'Pseudonym'),
    hash: l('Hash (HMAC da sessão)', 'Hash (session HMAC)'),
    keep: l('Manter (só identificar)', 'Keep (identify only)'),
  } satisfies Record<Strategy, L>,
  secretKinds: {
    'private-key': l('chave privada PEM', 'PEM private key'),
    'aws-access-key': l('chave de acesso AWS', 'AWS access key'),
    'github-token': l('token do GitHub', 'GitHub token'),
    'slack-token': l('token do Slack', 'Slack token'),
    'stripe-key': l('chave Stripe', 'Stripe key'),
    'google-api-key': l('chave de API Google', 'Google API key'),
    'url-credential': l('senha em URL', 'password in URL'),
    bearer: l('token Bearer', 'Bearer token'),
    assignment: l('atribuição de senha/chave', 'password/key assignment'),
  } as Record<string, L>,
  // regras
  rulesTitle: l('Regras personalizadas', 'Custom rules'),
  rulesHelp: l(
    'Expressões regulares JavaScript para identificadores próprios (matrícula, número de contrato…). Rodam no worker com prazo; a correspondência inteira é tratada. As regras ficam só na memória, a menos que você escolha guardá-las neste navegador.',
    'JavaScript regular expressions for your own identifiers (employee number, contract number…). They run in the worker with a time limit; the whole match is treated. Rules stay in memory unless you choose to keep them in this browser.',
  ),
  ruleName: l('Nome', 'Name'),
  rulePattern: l('Expressão regular', 'Regular expression'),
  ruleIgnoreCase: l('Ignorar maiúsculas/minúsculas', 'Ignore case'),
  addRule: l('Adicionar regra', 'Add rule'),
  removeRule: l('Remover regra {name}', 'Remove rule {name}'),
  ruleError: l('Regra {n}: {msg}', 'Rule {n}: {msg}'),
  ruleEmptyMatch: l('a expressão aceita texto vazio', 'the expression matches empty text'),
  ruleRisk: l('Padrão com risco de lentidão (quantificadores aninhados ou alternativas sobrepostas).', 'Pattern at risk of slowness (nested quantifiers or overlapping alternatives).'),
  keepRules: l('Guardar as regras neste navegador (sem nenhum conteúdo analisado)', 'Keep the rules in this browser (without any analyzed content)'),
  // comparação
  compareTitle: l('Original × resultado', 'Original × result'),
  // relatório
  reportTitle: l('Relatório local', 'Local report'),
  reportHelp: l(
    'Resumo da análise sem os valores originais: contagens por tipo, estratégias, avisos e limitações. Gerado e baixado no navegador.',
    'Analysis summary without the original values: counts by type, strategies, warnings and limitations. Generated and downloaded in the browser.',
  ),
  reportMd: l('Baixar relatório (Markdown)', 'Download report (Markdown)'),
  reportJson: l('Baixar relatório (JSON)', 'Download report (JSON)'),
};

/** Valores fictícios montados em tempo de execução: nenhum literal do código parece uma credencial real */
const rng = seededRng('data-privacy-exemplos');
const CPF_A = generateCpf(rng);
const CPF_B = generateCpf(rng);
const CNPJ_A = generateCnpj(rng);
const FAKE_AWS = ['AK', 'IA'].join('') + 'FICTICIO0EXEMPL0';
const b64 = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const FAKE_JWT = [b64('{"alg":"HS256","typ":"JWT"}'), b64('{"sub":"cliente-ficticio-42","exp":1893456000}'), 'c2lnbmF0dXJhLWZpY3RpY2lh'].join('.');

export interface PrivacyExample {
  id: string;
  name: L;
  format: PrivacyFormat;
  properties: string;
  text: string;
}

export const EXAMPLES: PrivacyExample[] = [
  {
    id: 'ticket',
    name: l('Chamado de suporte (texto)', 'Support ticket (text)'),
    format: 'text',
    properties: '',
    text: `Chamado #4821 — aberto em 14/03/2026 às 09:12

Cliente: Ana Ficticia (CPF ${CPF_A}), e-mail ana.ficticia@example.com,
telefone (11) 98765-4321, CEP 01310-100.
Empresa: Exemplo Comércio Ltda — CNPJ ${CNPJ_A}.

Relato: o pagamento com o cartão 4111 1111 1111 1111 foi recusado.
Pedido 7f1e0c9a-3b2d-4c8e-9a61-2f4b8d0e1c55, IP de origem 203.0.113.77.
Segundo contato: carlos.teste@example.org, CPF ${CPF_B}, +55 21 3555-0199.
O mesmo cliente escreveu de novo de ana.ficticia@example.com.
`,
  },
  {
    id: 'logs',
    name: l('Logs de aplicação com credenciais', 'Application logs with credentials'),
    format: 'text',
    properties: '',
    text: `2026-03-14T09:12:44Z INFO  login ok user=ana.ficticia@example.com ip=198.51.100.23
2026-03-14T09:12:45Z DEBUG Authorization: Bearer ${FAKE_JWT}
2026-03-14T09:13:02Z WARN  config carregada: db_url=postgres://app:SenhaFicticia123@db.exemplo.local:5432/loja
2026-03-14T09:13:02Z WARN  aws_access_key_id=${FAKE_AWS}
2026-03-14T09:13:05Z ERROR falha ao conectar em 2001:db8:85a3::8a2e:370:7334 (timeout)
2026-03-14T09:14:10Z INFO  senha: "Fict1cia!2026" redefinida para usuario=carlos.teste@example.org
2026-03-14T09:15:00Z INFO  build 1.2.3.4 publicado
`,
  },
  {
    id: 'json',
    name: l('Clientes em JSON (por propriedade)', 'Customers in JSON (by property)'),
    format: 'json',
    properties: 'nome, endereco',
    text: JSON.stringify(
      {
        clientes: [
          { id: 1, nome: 'Ana Ficticia', cpf: CPF_A, email: 'ana.ficticia@example.com', endereco: 'Rua das Flores, 100 — São Paulo', observacao: 'ligar no (11) 98765-4321' },
          { id: 2, nome: 'Carlos Teste', cpf: CPF_B, email: 'carlos.teste@example.org', endereco: 'Av. Exemplo, 2000 — Rio de Janeiro', observacao: 'mesmo e-mail do cadastro antigo: ana.ficticia@example.com' },
        ],
      },
      null,
      2,
    ),
  },
  {
    id: 'csv',
    name: l('Planilha CSV (por coluna)', 'CSV spreadsheet (by column)'),
    format: 'csv',
    properties: 'nome',
    text: `id;nome;cpf;email;telefone;nascimento
1;Ana Ficticia;${CPF_A};ana.ficticia@example.com;(11) 98765-4321;05/08/1990
2;Carlos Teste;${CPF_B};carlos.teste@example.org;(21) 3555-0199;1985-11-23
3;Ana Ficticia;${CPF_A};ana.ficticia@example.com;(11) 98765-4321;05/08/1990
`,
  },
  {
    id: 'xml',
    name: l('Cadastro em XML', 'Registration in XML'),
    format: 'xml',
    properties: 'nome',
    text: `<?xml version="1.0" encoding="UTF-8"?>
<cadastros>
  <pessoa id="1" email="ana.ficticia@example.com">
    <nome>Ana Ficticia</nome>
    <cpf>${CPF_A}</cpf>
    <contato>(11) 98765-4321</contato>
  </pessoa>
  <pessoa id="2" email="carlos.teste@example.org">
    <nome>Carlos Teste</nome>
    <cpf>${CPF_B}</cpf>
    <contato>CEP 20040-002, IP 192.0.2.10</contato>
  </pessoa>
</cadastros>
`,
  },
];

export const DOC: ToolDoc = {
  objective: l(
    'Identificar, mascarar e tratar localmente informações potencialmente sensíveis em textos e documentos estruturados, para preparar dados de teste ou compartilhamento.',
    'Identify, mask and treat potentially sensitive information locally in text and structured documents, to prepare test data or content for sharing.',
  ),
  usage: [
    l('Cole o conteúdo, importe um arquivo ou carregue um exemplo.', 'Paste the content, import a file or load an example.'),
    l('Escolha os tipos a detectar e a estratégia de cada um; a análise roda num Web Worker.', 'Choose the types to detect and the strategy for each; the analysis runs in a Web Worker.'),
    l('Em JSON, YAML, CSV e XML, liste propriedades para tratar por inteiro (como nomes e endereços).', 'In JSON, YAML, CSV and XML, list properties to treat entirely (such as names and addresses).'),
    l('Confira as ocorrências destacadas e a comparação; exporte o resultado e o relatório sem os valores originais.', 'Check the highlighted occurrences and the comparison; export the result and the report without the original values.'),
  ],
  formats: [
    l('TXT, JSON, CSV, XML e YAML em UTF-8, até 5 MB.', 'TXT, JSON, CSV, XML and YAML in UTF-8, up to 5 MB.'),
    l('Saída no mesmo formato; relatório em Markdown ou JSON.', 'Output in the same format; report in Markdown or JSON.'),
  ],
  examples: EXAMPLES.map((e) => e.name),
  processing: [
    { kind: 'heuristic', text: l('Detecção por expressões regulares com validação: dígitos verificadores de CPF e CNPJ (inclusive alfanumérico), Luhn e prefixo de bandeira em cartões, datas e IPs válidos.', 'Detection by regular expressions with validation: CPF and CNPJ check digits (including alphanumeric), Luhn and brand prefix for cards, valid dates and IPs.') },
    { kind: 'processing', text: l('Sobreposição resolvida por prioridade (segredos > JWT > regras próprias > e-mail > cartão > CNPJ > CPF > …).', 'Overlaps resolved by priority (secrets > JWT > custom rules > email > card > CNPJ > CPF > …).') },
    { kind: 'processing', text: l('HMAC-SHA-256 via Web Crypto; valores fictícios de faixas reservadas (example.com, 192.0.2.0/24, 2001:db8::/32, DDD 00, cartões de teste).', 'HMAC-SHA-256 via Web Crypto; fictitious values from reserved ranges (example.com, 192.0.2.0/24, 2001:db8::/32, area code 00, test cards).') },
  ],
  algorithms: [
    { name: l('Prioridade e ocupação', 'Priority and occupancy'), text: l('Todas as regras correm sobre o texto; os candidatos são ordenados por prioridade e tamanho e só entram se não sobrepuserem um já aceito.', 'All rules run over the text; candidates are sorted by priority and length and only accepted if they do not overlap an accepted one.') },
    { name: l('Consistência da sessão', 'Session consistency'), text: l('Cada valor é normalizado (só dígitos, minúsculas…) e mapeado para o mesmo pseudônimo ou valor fictício durante a sessão.', 'Each value is normalized (digits only, lowercase…) and mapped to the same pseudonym or fictitious value during the session.') },
  ],
  limitations: [
    l('Detecção por regras: há falsos positivos (um número de 11 dígitos que por acaso passa na validação do CPF, uma versão "1.2.3.4" vista como IP) e falsos negativos (nomes e endereços em texto livre, CEP sem hífen, telefones sem DDD, formatos estrangeiros).', 'Rule-based detection: there are false positives (an 11-digit number that happens to pass the CPF check, a "1.2.3.4" version seen as an IP) and false negatives (names and addresses in free text, CEP without hyphen, phones without area code, foreign formats).'),
    l('Nomes de pessoas e endereços só são tratados por propriedade em documentos estruturados.', 'Person names and addresses are only treated by property in structured documents.'),
    l('Mascaramento não equivale necessariamente a anonimização; hash e pseudonimização não eliminam o risco de reidentificação, sobretudo quando combinados com outros dados.', 'Masking is not necessarily anonymization; hashing and pseudonymization do not remove re-identification risk, especially when combined with other data.'),
    l('A ferramenta não certifica conformidade com a LGPD ou o GDPR.', 'The tool does not certify LGPD or GDPR compliance.'),
    l('Até 5 MB e 100 mil ocorrências; a análise é interrompida após 15 s.', 'Up to 5 MB and 100,000 occurrences; the analysis stops after 15 s.'),
  ],
  security: [
    l('O conteúdo é tratado como texto e exibido sem interpretação de HTML; regras personalizadas rodam isoladas num worker com prazo.', 'Content is treated as text and shown without HTML interpretation; custom rules run isolated in a worker with a time limit.'),
    l('XML com DOCTYPE ou ENTITY é recusado.', 'XML with DOCTYPE or ENTITY is refused.'),
  ],
  privacy: [
    l('Nada é enviado: a análise roda no navegador.', 'Nothing is sent: the analysis runs in the browser.'),
    l('Conteúdo, resultados e substituições ficam só na memória da página; nada é registrado em logs. "Limpar dados da sessão" apaga tudo, inclusive a chave do HMAC.', 'Content, results and replacements stay only in the page’s memory; nothing is logged. "Clear session data" erases everything, including the HMAC key.'),
    l('Só as preferências (tipos, estratégias) e, se você escolher, as regras personalizadas são guardadas.', 'Only preferences (types, strategies) and, if you choose, the custom rules are stored.'),
  ],
};
