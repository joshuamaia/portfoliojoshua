import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { ConvertWarning, DataFormat } from '../../core/convert';
import { SqlParseErrorCode } from '../../core/sql-insert';
import { ToolDoc } from '../../tool.model';

export const T = {
  from: l('Origem', 'Source'),
  to: l('Destino', 'Target'),
  auto: l('Detectar automaticamente', 'Detect automatically'),
  detected: l('detectado: {f}', 'detected: {f}'),
  notDetected: l('formato não identificado', 'format not identified'),
  input: l('Entrada', 'Input'),
  output: l('Saída', 'Output'),
  inputLabel: l('Dados de entrada', 'Input data'),
  outputLabel: l('Resultado da conversão', 'Conversion result'),
  convert: l('Converter', 'Convert'),
  live: l('Converter ao digitar', 'Convert as you type'),
  swap: l('Usar o resultado como entrada', 'Use the result as input'),
  example: l('Exemplos', 'Examples'),
  loadExample: l('Carregar exemplo', 'Load example'),
  encoding: l('Codificação do arquivo', 'File encoding'),
  encAuto: l('Automática (UTF-8 ou Windows-1252)', 'Automatic (UTF-8 or Windows-1252)'),
  readAs: l('Arquivo lido como {enc}.', 'File read as {enc}.'),
  options: l('Opções', 'Options'),
  inOptions: l('Leitura ({f})', 'Reading ({f})'),
  outOptions: l('Escrita ({f})', 'Writing ({f})'),
  noOptions: l('Sem opções para este formato.', 'No options for this format.'),
  // JSON
  indent: l('Indentação', 'Indentation'),
  spaces: l('{n} espaços', '{n} spaces'),
  tab: l('Tabulação', 'Tab'),
  // YAML
  yamlTypes: l('Tipos dos valores', 'Value types'),
  yamlCore: l('Inferir (números, booleanos, null)', 'Infer (numbers, booleans, null)'),
  yamlFailsafe: l('Tudo como texto', 'Everything as text'),
  // CSV
  delimiter: l('Delimitador', 'Delimiter'),
  delimAuto: l('Detectar', 'Detect'),
  comma: l('Vírgula (,)', 'Comma (,)'),
  semicolon: l('Ponto e vírgula (;)', 'Semicolon (;)'),
  tabDelim: l('Tabulação', 'Tab'),
  pipe: l('Barra vertical (|)', 'Pipe (|)'),
  decimal: l('Separador decimal', 'Decimal separator'),
  decimalDot: l('Ponto (1234.5)', 'Dot (1234.5)'),
  decimalComma: l('Vírgula (1.234,5)', 'Comma (1.234,5)'),
  header: l('Primeira linha é cabeçalho', 'First row is a header'),
  headerOut: l('Incluir cabeçalho', 'Include header'),
  quote: l('Caractere de aspas', 'Quote character'),
  quoteAll: l('Colocar todos os campos entre aspas', 'Quote every field'),
  trim: l('Remover espaços nas pontas (fora de aspas)', 'Trim spaces (outside quotes)'),
  emptyAsNull: l('Campos vazios viram null', 'Empty fields become null'),
  inferTypes: l('Converter números e booleanos', 'Convert numbers and booleans'),
  formulaGuard: l('Proteger contra fórmulas de planilha (prefixa \' em = + - @)', 'Guard against spreadsheet formulas (prefixes \' to = + - @)'),
  newline: l('Quebra de linha', 'Line break'),
  nullAs: l('Texto para null', 'Text for null'),
  // XML
  rootName: l('Elemento raiz', 'Root element'),
  itemName: l('Elemento dos itens de lista', 'List item element'),
  attrPrefix: l('Prefixo dos atributos', 'Attribute prefix'),
  ignoreAttrs: l('Ignorar atributos', 'Ignore attributes'),
  alwaysArray: l('Elementos filhos sempre como lista', 'Child elements always as lists'),
  keepNs: l('Manter prefixos de namespace (ns:tag)', 'Keep namespace prefixes (ns:tag)'),
  declaration: l('Incluir declaração <?xml?>', 'Include <?xml?> declaration'),
  inferXml: l('Converter textos numéricos e booleanos', 'Convert numeric and boolean text'),
  // SQL
  dialect: l('Dialeto', 'Dialect'),
  table: l('Tabela', 'Table'),
  columns: l('Nomes das colunas (separados por vírgula, opcional)', 'Column names (comma-separated, optional)'),
  batch: l('Linhas por INSERT', 'Rows per INSERT'),
  createTable: l('Gerar CREATE TABLE', 'Generate CREATE TABLE'),
  sqlEmptyNull: l('Texto vazio vira NULL', 'Empty text becomes NULL'),
  sqlNotRun: l('Os comandos são apenas gerados como texto; nada é executado.', 'Commands are only generated as text; nothing is run.'),
  // Resultado
  stats: l('Estatísticas da conversão', 'Conversion statistics'),
  inSize: l('Entrada', 'Input'),
  outSize: l('Saída', 'Output'),
  records: l('Registros', 'Records'),
  cols: l('Colunas', 'Columns'),
  time: l('Tempo', 'Time'),
  preview: l('Pré-visualização da tabela', 'Table preview'),
  previewNote: l('Primeiras {n} de {total} linhas.', 'First {n} of {total} rows.'),
  warnings: l('Avisos sobre a conversão', 'Conversion warnings'),
  errorTitle: l('Não foi possível ler a entrada como {f}', 'Could not read the input as {f}'),
  errorAt: l('linha {line}, coluna {col}', 'line {line}, column {col}'),
  empty: l('Cole dados, importe um arquivo ou carregue um exemplo.', 'Paste data, import a file or load an example.'),
  same: l('Origem e destino iguais: o resultado é a entrada reformatada.', 'Same source and target: the result is the input reformatted.'),
  tooLarge: l('Entrada acima de {max}; reduza o conteúdo.', 'Input above {max}; reduce the content.'),
  running: l('Convertendo…', 'Converting…'),
  copied: l('Resultado copiado.', 'Result copied.'),
};

export const FORMAT_NAMES: Record<DataFormat, string> = { json: 'JSON', yaml: 'YAML', xml: 'XML', csv: 'CSV', sql: 'SQL INSERT' };

export const FORMAT_EXT: Record<DataFormat, { ext: string; mime: string }> = {
  json: { ext: 'json', mime: 'application/json' },
  yaml: { ext: 'yaml', mime: 'application/yaml' },
  xml: { ext: 'xml', mime: 'application/xml' },
  csv: { ext: 'csv', mime: 'text/csv' },
  sql: { ext: 'sql', mime: 'application/sql' },
};

export const WARNINGS: Record<ConvertWarning['code'], L> = {
  flattened: l(
    'Objetos aninhados foram achatados em colunas com ponto (cliente.nome). A hierarquia não volta sozinha ao converter de novo.',
    'Nested objects were flattened into dotted columns (customer.name). The hierarchy does not come back on its own when converting again.',
  ),
  'arrays-as-json': l(
    'Listas e objetos dentro de registros viraram texto JSON numa única célula; ao voltar, continuam texto.',
    'Lists and objects inside records became JSON text in a single cell; when converted back, they remain text.',
  ),
  unwrapped: l('Usada a lista em "{key}" como linhas da tabela; o restante do documento foi descartado.', 'Used the list at "{key}" as table rows; the rest of the document was discarded.'),
  'wrapped-scalar': l('Valores simples viraram registros com a coluna "value".', 'Plain values became records with a "value" column.'),
  'mixed-columns': l('{n} registro(s) não têm todas as colunas; as células ausentes ficaram vazias.', '{n} record(s) lack some columns; missing cells were left empty.'),
  'csv-errors': l('{n} problema(s) no CSV; o primeiro na linha {line}: {detail}.', '{n} CSV problem(s); the first on line {line}: {detail}.'),
  'csv-text': l('Sem conversão de tipos: todos os valores do CSV ficaram como texto.', 'No type conversion: every CSV value stayed as text.'),
  'xml-text': l(
    'XML não tem tipos: números e booleanos ficaram como texto (ative "Converter textos numéricos e booleanos" para inferir).',
    'XML has no types: numbers and booleans stayed as text (turn on "Convert numeric and boolean text" to infer).',
  ),
  'xml-structure': l(
    'Em XML, listas com um único item e o valor null não se distinguem de um elemento simples ou vazio; comentários, instruções de processamento e a ordem de conteúdo misto não são preservados.',
    'In XML, single-item lists and null are indistinguishable from a plain or empty element; comments, processing instructions and mixed-content order are not preserved.',
  ),
  'xml-renamed': l('Nomes inválidos em XML foram ajustados: {names}.', 'Names invalid in XML were adjusted: {names}.'),
  'yaml-multi': l('O YAML tem {n} documentos; viraram uma lista.', 'The YAML has {n} documents; they became a list.'),
  'yaml-warning': l('YAML: {text}', 'YAML: {text}'),
  'sql-tables': l('Os INSERTs envolvem {n} tabelas; o resultado é um objeto com uma lista por tabela.', 'The INSERTs involve {n} tables; the result is an object with one list per table.'),
  'sql-defaults': l('{n} valor(es) DEFAULT viraram null (o valor padrão real depende do banco).', '{n} DEFAULT value(s) became null (the real default depends on the database).'),
  'sql-types': l(
    'Os tipos do CREATE TABLE foram inferidos dos valores (texto, inteiro, decimal, booleano, JSON); revise tamanhos, precisão e chaves antes de usar.',
    'CREATE TABLE types were inferred from the values (text, integer, decimal, boolean, JSON); review sizes, precision and keys before use.',
  ),
  'columns-ignored': l('{n} nome(s) de coluna a mais foram ignorados.', '{n} extra column name(s) were ignored.'),
};

export const CSV_ERRORS: Record<'unclosed-quote' | 'column-count' | 'too-many-rows', L> = {
  'unclosed-quote': l('aspas abertas sem fechamento', 'quote opened and never closed'),
  'column-count': l('{found} colunas, esperadas {expected}', '{found} columns, expected {expected}'),
  'too-many-rows': l('limite de linhas atingido', 'row limit reached'),
};

export const SQL_ERRORS: Record<SqlParseErrorCode, L> = {
  'expected-insert': l('esperado INSERT, encontrado "{found}"', 'expected INSERT, found "{found}"'),
  'expected-values': l('esperado VALUES, encontrado "{found}" (só INSERT … VALUES é aceito)', 'expected VALUES, found "{found}" (only INSERT … VALUES is accepted)'),
  expected: l('esperado "{expected}", encontrado "{found}"', 'expected "{expected}", found "{found}"'),
  'unterminated-string': l('texto ou identificador entre aspas sem fechamento', 'quoted text or identifier never closed'),
  'unsupported-expression': l('"{found}" não é um valor literal; funções e expressões não são avaliadas', '"{found}" is not a literal value; functions and expressions are not evaluated'),
  'column-count': l('a linha tem {found} valores para {expected} colunas', 'the row has {found} values for {expected} columns'),
  empty: l('entrada vazia', 'empty input'),
};

export const XML_ERRORS: Record<'doctype' | 'syntax' | 'empty', L> = {
  doctype: l(
    'documentos com DOCTYPE ou ENTITY são recusados (proteção contra XXE e expansão de entidades)',
    'documents with DOCTYPE or ENTITY are rejected (protection against XXE and entity expansion)',
  ),
  syntax: l('XML malformado: {msg}', 'Malformed XML: {msg}'),
  empty: l('entrada vazia', 'empty input'),
};

export interface ConverterExample {
  id: string;
  name: L;
  from: DataFormat;
  to: DataFormat;
  text: string;
}

export const EXAMPLES: ConverterExample[] = [
  {
    id: 'json-csv',
    name: l('Pedidos JSON → CSV (com objeto aninhado)', 'Orders JSON → CSV (with nested object)'),
    from: 'json',
    to: 'csv',
    text: JSON.stringify(
      [
        { id: 1, cliente: { nome: 'Ana Exemplo', cidade: 'Recife' }, total: 129.9, pago: true },
        { id: 2, cliente: { nome: 'Bruno Teste', cidade: 'Curitiba' }, total: 54.5, pago: false },
        { id: 3, cliente: { nome: 'Carla Fictícia', cidade: 'Belém' }, total: 310, pago: true, cupom: 'BEMVINDO' },
      ],
      null,
      2,
    ),
  },
  {
    id: 'csv-json',
    name: l('CSV brasileiro (;) → JSON', 'Brazilian CSV (;) → JSON'),
    from: 'csv',
    to: 'json',
    text: 'produto;preço;estoque;ativo\n"Caneta azul";2,50;120;true\n"Caderno 10 matérias";32,90;15;true\n"Mochila, tamanho G";189,00;0;false\n',
  },
  {
    id: 'yaml-json',
    name: l('Configuração YAML → JSON', 'YAML configuration → JSON'),
    from: 'yaml',
    to: 'json',
    text: 'servico: faturamento\nreplicas: 3\nportas:\n  - 8080\n  - 8443\nbanco:\n  host: db.interno.example\n  pool: 20\nrecursos: &padrao\n  cpu: "500m"\n  memoria: 512Mi\nworker:\n  recursos: *padrao\n',
  },
  {
    id: 'xml-json',
    name: l('XML com atributos → JSON', 'XML with attributes → JSON'),
    from: 'xml',
    to: 'json',
    text: '<?xml version="1.0" encoding="UTF-8"?>\n<catalogo versao="2">\n  <livro id="b1" idioma="pt">\n    <titulo>Algoritmos na Prática</titulo>\n    <preco moeda="BRL">89.90</preco>\n  </livro>\n  <livro id="b2" idioma="en">\n    <titulo>Distributed Systems Notes</titulo>\n    <preco moeda="USD">39.00</preco>\n  </livro>\n</catalogo>\n',
  },
  {
    id: 'csv-sql',
    name: l('CSV → SQL INSERT (PostgreSQL, em lote)', 'CSV → SQL INSERT (PostgreSQL, batched)'),
    from: 'csv',
    to: 'sql',
    text: "id,nome,email,saldo\n1,Ana Exemplo,ana@example.com,150.75\n2,O'Neil Teste,oneil@example.com,0\n3,Carla Fictícia,,42\n",
  },
  {
    id: 'sql-json',
    name: l('INSERTs → JSON', 'INSERTs → JSON'),
    from: 'sql',
    to: 'json',
    text: "-- dados fictícios\nINSERT INTO clientes (id, nome, ativo) VALUES\n  (1, 'Ana Exemplo', TRUE),\n  (2, 'Bruno D''Ávila', FALSE);\nINSERT INTO clientes (id, nome, ativo) VALUES (3, 'Carla Fictícia', NULL);\n",
  },
];

export const DOC: ToolDoc = {
  objective: l(
    'Converter dados entre JSON, YAML, XML, CSV e SQL INSERT sem enviar nada a serviços online, vendo o que pode se perder em cada conversão.',
    'Convert data between JSON, YAML, XML, CSV and SQL INSERT without sending anything to online services, seeing what may be lost in each conversion.',
  ),
  usage: [
    l('Cole os dados ou importe um arquivo; a origem é detectada automaticamente (ou escolha-a).', 'Paste the data or import a file; the source is detected automatically (or choose it).'),
    l('Escolha o destino e ajuste as opções de leitura e escrita de cada formato.', 'Pick the target and adjust the reading and writing options of each format.'),
    l('Confira avisos, estatísticas e a pré-visualização em tabela; copie ou baixe o resultado.', 'Check warnings, statistics and the table preview; copy or download the result.'),
    l('"Usar o resultado como entrada" permite encadear conversões e conferir a ida e volta.', '"Use the result as input" lets you chain conversions and check the round trip.'),
  ],
  formats: [
    l('JSON (RFC 8259), com erros por linha e coluna.', 'JSON (RFC 8259), with errors by line and column.'),
    l('YAML 1.2 (biblioteca yaml, esquema core ou failsafe, vários documentos, âncoras).', 'YAML 1.2 (yaml library, core or failsafe schema, multiple documents, anchors).'),
    l('XML 1.0 (DOMParser do navegador), sem DOCTYPE.', 'XML 1.0 (browser DOMParser), without DOCTYPE.'),
    l('CSV (RFC 4180): , ; tab |, aspas duplas ou simples, quebras de linha em campos; arquivos UTF-8, UTF-16, Windows-1252 e ISO-8859-1.', 'CSV (RFC 4180): , ; tab |, double or single quotes, line breaks in fields; UTF-8, UTF-16, Windows-1252 and ISO-8859-1 files.'),
    l('SQL INSERT: PostgreSQL, MySQL, SQL Server, Oracle e SQLite (escrita); leitura de INSERT … VALUES com literais.', 'SQL INSERT: PostgreSQL, MySQL, SQL Server, Oracle and SQLite (writing); reading INSERT … VALUES with literals.'),
  ],
  examples: EXAMPLES.map((e) => e.name),
  processing: [
    { kind: 'syntax', text: l('Cada entrada é lida pelo parser do formato e erros indicam a posição.', 'Each input is read by the format’s parser and errors point to the position.') },
    { kind: 'processing', text: l('A conversão é real: o texto vira um valor intermediário e é serializado no destino.', 'The conversion is real: the text becomes an intermediate value and is serialized to the target.') },
    { kind: 'heuristic', text: l('Detecção de formato, de delimitador e de tipos (números, booleanos) são heurísticas.', 'Format, delimiter and type (numbers, booleans) detection are heuristics.') },
  ],
  algorithms: [
    { name: l('Valor intermediário', 'Intermediate value'), text: l('Todo formato é lido para JSON e escrito a partir dele; avisos registram o que não tem equivalente.', 'Every format is read into JSON and written from it; warnings record what has no equivalent.') },
    { name: l('Achatamento', 'Flattening'), text: l('Para CSV, objetos aninhados viram colunas com ponto e listas viram texto JSON.', 'For CSV, nested objects become dotted columns and lists become JSON text.') },
    { name: l('Escape SQL', 'SQL escaping'), text: l('Aspas simples duplicadas, identificadores entre aspas do dialeto, \\ duplicada no MySQL e N\'…\' no SQL Server para texto não ASCII.', 'Doubled single quotes, dialect-quoted identifiers, doubled \\ in MySQL and N\'…\' in SQL Server for non-ASCII text.') },
  ],
  limitations: [
    l('Hierárquico → tabular (JSON/YAML/XML → CSV ou SQL) perde estrutura: objetos são achatados e listas viram texto.', 'Hierarchical → tabular (JSON/YAML/XML → CSV or SQL) loses structure: objects are flattened and lists become text.'),
    l('XML não tem tipos nem listas explícitas: uma lista de um item volta como elemento simples, e null como elemento vazio.', 'XML has no types or explicit lists: a one-item list comes back as a plain element, and null as an empty element.'),
    l('Comentários de YAML e XML e a ordem de conteúdo misto em XML não são preservados; âncoras YAML são expandidas.', 'YAML and XML comments and mixed-content order in XML are not preserved; YAML anchors are expanded.'),
    l('A leitura de SQL aceita só literais em INSERT … VALUES (sem funções, SELECT ou UPDATE).', 'SQL reading only accepts literals in INSERT … VALUES (no functions, SELECT or UPDATE).'),
    l('Números acima de 2^53 viram texto ao sair do CSV ou do SQL, para não perder precisão.', 'Numbers above 2^53 become text when read from CSV or SQL, to avoid losing precision.'),
    l('Entrada limitada a 5 MB.', 'Input limited to 5 MB.'),
  ],
  security: [
    l('XML com DOCTYPE ou ENTITY é recusado: sem entidades externas (XXE) nem expansão exponencial.', 'XML with DOCTYPE or ENTITY is rejected: no external entities (XXE) or exponential expansion.'),
    l('YAML usa só os esquemas core/failsafe (sem tags que criam objetos) e limita aliases a 100.', 'YAML only uses the core/failsafe schemas (no object-creating tags) and limits aliases to 100.'),
    l('CSV exportado prefixa \' em células iniciadas por = + - @ para não virarem fórmulas.', 'Exported CSV prefixes \' to cells starting with = + - @ so they do not become formulas.'),
    l('SQL gerado nunca é executado.', 'Generated SQL is never run.'),
  ],
  privacy: [l('Entrada e resultado ficam só na memória da página; as opções de formato não são salvas.', 'Input and result stay only in the page’s memory; format options are not saved.')],
};
