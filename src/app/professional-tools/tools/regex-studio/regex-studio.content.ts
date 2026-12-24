import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { RegexFlag, RegexWarning } from '../../core/regex';
import { ToolDoc } from '../../tool.model';

export const T = {
  pattern: l('Expressão regular', 'Regular expression'),
  flags: l('Flags', 'Flags'),
  text: l('Texto de teste', 'Test text'),
  replacement: l('Substituição', 'Replacement'),
  replaceOn: l('Mostrar substituição', 'Show replacement'),
  replaceHelp: l('Use $1, $2… para grupos, $<nome> para grupos nomeados e $& para a correspondência inteira.', 'Use $1, $2… for groups, $<name> for named groups and $& for the whole match.'),
  engine: l('Motor: RegExp do JavaScript (ECMAScript) deste navegador. Não equivale a PCRE, Java Pattern, .NET ou RE2.', 'Engine: this browser’s JavaScript RegExp (ECMAScript). Not equivalent to PCRE, Java Pattern, .NET or RE2.'),
  invalid: l('Expressão inválida: {msg}', 'Invalid expression: {msg}'),
  matches: l('{n} correspondência(s)', '{n} match(es)'),
  noMatch: l('Nenhuma correspondência.', 'No matches.'),
  truncated: l('Limite de {n} correspondências atingido; a lista foi cortada.', 'Limit of {n} matches reached; the list was cut.'),
  time: l('Tempo de execução', 'Execution time'),
  groups: l('Grupos', 'Groups'),
  count: l('Correspondências', 'Matches'),
  highlighted: l('Correspondências destacadas', 'Highlighted matches'),
  list: l('Lista de correspondências', 'Match list'),
  result: l('Resultado da substituição', 'Replacement result'),
  index: l('#', '#'),
  start: l('Início', 'Start'),
  end: l('Fim', 'End'),
  value: l('Valor', 'Value'),
  group: l('Grupo', 'Group'),
  empty: l('(vazio)', '(empty)'),
  unmatched: l('(não participou)', '(did not participate)'),
  running: l('Executando no worker…', 'Running in the worker…'),
  timeout: l('A execução passou de {ms} ms e o worker foi encerrado. O padrão provavelmente tem backtracking excessivo para este texto.', 'Execution exceeded {ms} ms and the worker was terminated. The pattern probably backtracks excessively on this text.'),
  cancelled: l('Execução cancelada; o worker foi encerrado.', 'Execution cancelled; the worker was terminated.'),
  noWorker: l('Este navegador não oferece Web Workers; a execução fica limitada a textos de até {n} caracteres na página.', 'This browser has no Web Workers; execution is limited to texts of up to {n} characters on the page.'),
  tooLong: l('Texto acima de {n} caracteres: reduza para testar.', 'Text over {n} characters: shorten it to test.'),
  warningsTitle: l('Alertas sobre o padrão (heurística)', 'Pattern alerts (heuristic)'),
  warn: {
    'nested-quantifier': l('Quantificador dentro de grupo quantificado, como (a+)+: pode causar backtracking exponencial em textos que quase casam.', 'Quantifier inside a quantified group, like (a+)+: may cause exponential backtracking on near-matching texts.'),
    'adjacent-wildcards': l('Curingas gulosos repetidos, como .*.*: muitas formas de dividir o texto, custo pode crescer rápido.', 'Repeated greedy wildcards, like .*.*: many ways to split the text, cost can grow quickly.'),
    'overlapping-alternation': l('Alternativas que se sobrepõem dentro de repetição, como (a|ab)*: o motor testa combinações redundantes.', 'Overlapping alternatives inside repetition, like (a|ab)*: the engine tries redundant combinations.'),
    backreference: l('Referência a grupo (\\1, \\k<nome>): impede otimizações e pode ser lenta.', 'Backreference (\\1, \\k<name>): prevents optimizations and can be slow.'),
    'long-text': l('Texto longo: a execução pode demorar.', 'Long text: execution may take a while.'),
  } satisfies Record<RegexWarning, L>,
  flagNames: {
    g: l('global: todas as correspondências', 'global: all matches'),
    i: l('ignora maiúsculas/minúsculas', 'case-insensitive'),
    m: l('multilinha: ^ e $ por linha', 'multiline: ^ and $ per line'),
    s: l('dotAll: . casa quebra de linha', 'dotAll: . matches line breaks'),
    u: l('unicode', 'unicode'),
    v: l('unicodeSets (navegadores recentes)', 'unicodeSets (recent browsers)'),
    y: l('sticky: a partir de lastIndex', 'sticky: from lastIndex'),
    d: l('índices dos grupos (sempre usado internamente)', 'group indices (always used internally)'),
  } satisfies Record<RegexFlag, L>,
  library: l('Biblioteca de expressões', 'Expression library'),
  use: l('Usar', 'Use'),
  formatOnly: l('Só verifica o formato', 'Checks format only'),
  formatOnlyNote: l('Esta expressão verifica apenas o formato; não confirma se o valor existe ou é válido (dígitos verificadores, domínio, data real…).', 'This expression only checks the format; it does not confirm the value exists or is valid (check digits, domain, real date…).'),
  exportJson: l('Exportar correspondências (JSON)', 'Export matches (JSON)'),
  exportCsv: l('Exportar (CSV)', 'Export (CSV)'),
  importText: l('Importar texto', 'Import text'),
  escape: l('Escapar como literal', 'Escape as literal'),
  copyPattern: l('Copiar como /padrão/flags', 'Copy as /pattern/flags'),
  live: l('Atualizar ao digitar', 'Update as you type'),
  run: l('Executar', 'Run'),
};

export interface RegexPreset {
  id: string;
  name: L;
  pattern: string;
  flags: string;
  sample: string;
  /** true = só formato (sem validação semântica) */
  formatOnly: boolean;
  note?: L;
}

export const PRESETS: RegexPreset[] = [
  {
    id: 'email',
    name: l('E-mail', 'Email'),
    pattern: String.raw`[\w.+-]+@[\w-]+(?:\.[\w-]+)+`,
    flags: 'gi',
    sample: 'Contato: suporte@example.com, vendas.sul@example.org e inválido@semdominio',
    formatOnly: true,
  },
  {
    id: 'phone-br',
    name: l('Telefone (Brasil)', 'Phone (Brazil)'),
    pattern: String.raw`(?:\+55\s?)?\(?(?<ddd>\d{2})\)?\s?(?<numero>9?\d{4})[-\s]?(?<final>\d{4})`,
    flags: 'g',
    sample: 'Ligue (11) 91234-5678 ou +55 21 3456-7890. Inválido: 12-34',
    formatOnly: true,
  },
  {
    id: 'cpf',
    name: l('CPF (formato)', 'CPF (format)'),
    pattern: String.raw`\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b`,
    flags: 'g',
    sample: 'CPFs fictícios: 123.456.789-09 e 98765432100; parcial 123.456',
    formatOnly: true,
    note: l('Não confere os dígitos verificadores; use o Test Data Factory ou o Data Privacy Studio para isso.', 'Does not check the check digits; use Test Data Factory or Data Privacy Studio for that.'),
  },
  {
    id: 'cnpj',
    name: l('CNPJ (formato)', 'CNPJ (format)'),
    pattern: String.raw`\b[0-9A-Z]{2}\.?[0-9A-Z]{3}\.?[0-9A-Z]{3}\/?[0-9A-Z]{4}-?\d{2}\b`,
    flags: 'g',
    sample: 'Numérico: 11.222.333/0001-81 · alfanumérico: 12.ABC.345/01DE-35',
    formatOnly: true,
    note: l('Aceita o formato numérico e o alfanumérico; não confere dígitos verificadores.', 'Accepts the numeric and alphanumeric formats; does not check check digits.'),
  },
  { id: 'cep', name: l('CEP', 'CEP (Brazilian ZIP)'), pattern: String.raw`\b\d{5}-?\d{3}\b`, flags: 'g', sample: 'CEP 01001-000 e 20040020; incompleto 1234-56', formatOnly: true },
  {
    id: 'uuid',
    name: l('UUID', 'UUID'),
    pattern: String.raw`\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b`,
    flags: 'gi',
    sample: 'id=3f2b8c1e-9d4a-4b7e-a1c2-5e6f7a8b9c0d; inválido=1234-abcd',
    formatOnly: true,
  },
  {
    id: 'ipv4',
    name: l('Endereço IPv4', 'IPv4 address'),
    pattern: String.raw`\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b`,
    flags: 'g',
    sample: 'Hosts: 192.168.0.10, 10.0.0.1, 256.1.1.1 (inválido) e 203.0.113.7',
    formatOnly: false,
    note: l('Confere a faixa 0–255 de cada octeto.', 'Checks the 0–255 range of each octet.'),
  },
  {
    id: 'url',
    name: l('URL (http/https)', 'URL (http/https)'),
    pattern: String.raw`https?:\/\/[\w.-]+(?::\d+)?(?:\/[\w\-./?%&=+#~:]*)?`,
    flags: 'gi',
    sample: 'Veja https://example.com/docs?page=2 e http://localhost:8080/api; ftp://x não casa',
    formatOnly: true,
  },
  {
    id: 'date-iso',
    name: l('Data ISO (AAAA-MM-DD)', 'ISO date (YYYY-MM-DD)'),
    pattern: String.raw`\b(?<ano>\d{4})-(?<mes>0[1-9]|1[0-2])-(?<dia>0[1-9]|[12]\d|3[01])\b`,
    flags: 'g',
    sample: 'Entregas: 2026-03-14, 2026-02-31 (formato ok, data inexistente) e 2026-13-01',
    formatOnly: true,
    note: l('Aceita 2026-02-31: o formato está certo, mas a data não existe.', 'Accepts 2026-02-31: the format is right but the date does not exist.'),
  },
  {
    id: 'date-br',
    name: l('Data (DD/MM/AAAA)', 'Date (DD/MM/YYYY)'),
    pattern: String.raw`\b(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})\b`,
    flags: 'g',
    sample: 'Vencimentos 05/01/2026 e 31/12/2026; inválido 32/01/2026',
    formatOnly: true,
  },
  {
    id: 'identifier',
    name: l('Identificador de código', 'Code identifier'),
    pattern: String.raw`\b[A-Za-z_$][\w$]*\b`,
    flags: 'g',
    sample: 'const totalPedidos = calcular(itens_ativos, $cache);',
    formatOnly: true,
  },
  {
    id: 'log',
    name: l('Linha de log', 'Log line'),
    pattern: String.raw`^(?<ts>\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)\s+(?<level>TRACE|DEBUG|INFO|WARN|ERROR)\s+\[(?<thread>[^\]]+)\]\s+(?<msg>.*)$`,
    flags: 'gm',
    sample:
      '2026-03-14T10:22:05.120Z INFO [main] Aplicação iniciada\n2026-03-14T10:22:06.004Z WARN [pool-1] Pool de conexões em 80%\n2026-03-14T10:22:07.310Z ERROR [http-7] Timeout ao chamar serviço de frete\nlinha sem formato',
    formatOnly: true,
  },
  {
    id: 'number',
    name: l('Valor numérico (pt-BR)', 'Numeric value (pt-BR)'),
    pattern: String.raw`[-+]?\d{1,3}(?:\.\d{3})*(?:,\d+)?|[-+]?\d+(?:,\d+)?`,
    flags: 'g',
    sample: 'Total R$ 1.234,56; desconto -10,5; itens 42; taxa 0,075',
    formatOnly: true,
  },
  {
    id: 'redos',
    name: l('Exemplo de padrão perigoso (backtracking)', 'Dangerous pattern example (backtracking)'),
    pattern: String.raw`^(a+)+$`,
    flags: '',
    sample: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab',
    formatOnly: true,
    note: l('Demonstra o timeout: o worker é encerrado depois de 2 segundos.', 'Demonstrates the timeout: the worker is terminated after 2 seconds.'),
  },
];

export const DOC: ToolDoc = {
  objective: l(
    'Construir e testar expressões regulares do JavaScript com feedback imediato, sem travar a página mesmo com padrões problemáticos.',
    'Build and test JavaScript regular expressions with immediate feedback, without freezing the page even with problematic patterns.',
  ),
  usage: [
    l('Digite o padrão (sem as barras) e marque as flags; o texto de teste é avaliado enquanto você digita.', 'Type the pattern (without slashes) and tick the flags; the test text is evaluated as you type.'),
    l('As correspondências aparecem destacadas e numeradas, com grupos, nomes e posições inicial e final.', 'Matches appear highlighted and numbered, with groups, names and start and end positions.'),
    l('Ative a substituição para ver o texto resultante com $1, $<nome> e $&.', 'Turn on replacement to see the resulting text with $1, $<name> and $&.'),
    l('Use a biblioteca para carregar padrões comuns com textos de exemplo. Exporte as correspondências em JSON ou CSV.', 'Use the library to load common patterns with sample texts. Export matches as JSON or CSV.'),
    l('Se a execução demorar, use Cancelar; após 2 segundos o worker é encerrado automaticamente.', 'If execution takes long, use Cancel; after 2 seconds the worker is terminated automatically.'),
  ],
  formats: [
    l('Sintaxe ECMAScript (RegExp) com as flags g, i, m, s, u, v, y e d.', 'ECMAScript (RegExp) syntax with the g, i, m, s, u, v, y and d flags.'),
    l('Texto de teste até 1.000.000 caracteres; importação de .txt, .log, .csv, .json até 5 MB (o texto é cortado no limite).', 'Test text up to 1,000,000 characters; import of .txt, .log, .csv, .json up to 5 MB (text is cut at the limit).'),
    l('Exportação das correspondências em JSON e CSV.', 'Export of matches as JSON and CSV.'),
  ],
  examples: PRESETS.map((p) => p.name),
  processing: [
    { kind: 'processing', text: l('Correspondências, grupos e substituições são executados pelo RegExp real do navegador, em Web Worker.', 'Matches, groups and replacements are run by the browser’s real RegExp in a Web Worker.') },
    { kind: 'syntax', text: l('A compilação da expressão aponta erros de sintaxe com a mensagem do próprio motor.', 'Compiling the expression reports syntax errors with the engine’s own message.') },
    { kind: 'heuristic', text: l('Alertas de backtracking são heurísticos: um padrão sem alerta ainda pode ser lento, e um com alerta pode ser rápido no seu texto.', 'Backtracking alerts are heuristic: a pattern without alerts can still be slow, and one with alerts may be fast on your text.') },
  ],
  algorithms: [
    { name: l('Backtracking do RegExp', 'RegExp backtracking'), text: l('O motor do JavaScript usa backtracking; alguns padrões têm custo exponencial no tamanho do texto.', 'The JavaScript engine uses backtracking; some patterns have exponential cost in the text length.') },
    { name: l('Prazo com terminate()', 'Deadline with terminate()'), text: l('Código síncrono não pode ser interrompido por mensagem; encerrar o worker é a única forma segura de parar.', 'Synchronous code cannot be interrupted by a message; terminating the worker is the only safe way to stop.') },
  ],
  limitations: [
    l('Compatível apenas com o RegExp do JavaScript; recursos de PCRE (recursão, possessivos em navegadores antigos, \\A, \\Z) ou do Java podem não existir ou ter outra semântica.', 'Only compatible with JavaScript RegExp; PCRE features (recursion, possessive quantifiers in older browsers, \\A, \\Z) or Java’s may not exist or may behave differently.'),
    l('A flag v depende da versão do navegador.', 'The v flag depends on the browser version.'),
    l('Expressões da biblioteca verificam formato; não validam dígitos verificadores, existência de domínio ou datas reais.', 'Library expressions check format; they do not validate check digits, domain existence or real dates.'),
    l('Até 10.000 correspondências e 2.000 trechos destacados por execução.', 'Up to 10,000 matches and 2,000 highlighted segments per run.'),
  ],
  security: [
    l('A expressão roda isolada em Web Worker com prazo de 2 segundos; o encerramento do worker evita travar a página (ReDoS).', 'The expression runs isolated in a Web Worker with a 2-second deadline; terminating the worker prevents freezing the page (ReDoS).'),
    l('O destaque é montado com elementos de texto, nunca com innerHTML.', 'Highlighting is built with text elements, never with innerHTML.'),
  ],
  privacy: [l('Padrões e textos não são salvos nem enviados; somem ao fechar a página.', 'Patterns and texts are not saved or sent; they are gone when you close the page.')],
};
