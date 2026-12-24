import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { ToolDoc } from '../../tool.model';
import { JsonErrorInfo } from '../../core/json';
import { AmbiguityCode } from '../../core/infer';

export const T = {
  tabEditor: l('Editor', 'Editor'),
  tabTree: l('Árvore', 'Tree'),
  tabPath: l('JSONPath', 'JSONPath'),
  tabSchema: l('JSON Schema', 'JSON Schema'),
  tabCompare: l('Comparar', 'Compare'),
  tabCode: l('Gerar código', 'Generate code'),
  tabsLabel: l('Funções do JSON Studio', 'JSON Studio features'),
  editorLabel: l('Documento JSON', 'JSON document'),
  format: l('Formatar', 'Format'),
  minify: l('Minificar', 'Minify'),
  sortKeys: l('Ordenar chaves', 'Sort keys'),
  indent: l('Indentação', 'Indentation'),
  spaces2: l('2 espaços', '2 spaces'),
  spaces4: l('4 espaços', '4 spaces'),
  tab: l('Tabulação', 'Tab'),
  valid: l('JSON válido', 'Valid JSON'),
  invalid: l('JSON inválido', 'Invalid JSON'),
  errorAt: l('Linha {line}, coluna {col}', 'Line {line}, column {col}'),
  duplicateKey: l('Chave duplicada "{key}" em {path} (linha {line}); o JSON.parse mantém só a última.', 'Duplicate key "{key}" at {path} (line {line}); JSON.parse keeps only the last one.'),
  stats: l('Estatísticas', 'Statistics'),
  objects: l('Objetos', 'Objects'),
  arrays: l('Arrays', 'Arrays'),
  properties: l('Propriedades', 'Properties'),
  maxDepth: l('Profundidade', 'Depth'),
  size: l('Tamanho', 'Size'),
  minified: l('Minificado', 'Minified'),
  primitives: l('Primitivos', 'Primitives'),
  needValid: l('Corrija o JSON no editor para usar esta função.', 'Fix the JSON in the editor to use this feature.'),
  expand: l('Expandir', 'Expand'),
  collapse: l('Recolher', 'Collapse'),
  expandAll: l('Expandir tudo', 'Expand all'),
  collapseAll: l('Recolher tudo', 'Collapse all'),
  expandLevel: l('Expandir até o nível 2', 'Expand to level 2'),
  treeLabel: l('Árvore do documento', 'Document tree'),
  treeTruncated: l('Exibindo as primeiras {n} linhas da árvore. Recolha nós para ver o restante.', 'Showing the first {n} tree rows. Collapse nodes to see the rest.'),
  items: l('{n} itens', '{n} items'),
  keys: l('{n} chaves', '{n} keys'),
  searchLabel: l('Pesquisar na árvore', 'Search the tree'),
  searchKeys: l('Chaves', 'Keys'),
  searchValues: l('Valores', 'Values'),
  searchResults: l('{n} resultado(s)', '{n} result(s)'),
  showInTree: l('Mostrar {path} na árvore', 'Show {path} in the tree'),
  copyPath: l('Copiar caminho', 'Copy path'),
  pathLabel: l('Expressão JSONPath', 'JSONPath expression'),
  pathRun: l('Consultar', 'Query'),
  pathResults: l('{n} resultado(s)', '{n} result(s)'),
  pathError: l('Expressão inválida perto da posição {at}: {msg}', 'Invalid expression near position {at}: {msg}'),
  pathSupported: l(
    'Suportado: $, .nome, [\'nome\'], [n], [-n], [*], .., [a,b], [início:fim:passo] e filtros [?(@.x > 1 && @.y == \'a\')]. Sem funções nem regex em filtros.',
    'Supported: $, .name, [\'name\'], [n], [-n], [*], .., [a,b], [start:end:step] and filters [?(@.x > 1 && @.y == \'a\')]. No functions or regex in filters.',
  ),
  copyResults: l('Copiar resultados (JSON)', 'Copy results (JSON)'),
  schemaLabel: l('JSON Schema', 'JSON Schema'),
  validate: l('Validar documento', 'Validate document'),
  generateSchema: l('Gerar schema do exemplo', 'Generate schema from example'),
  draft: l('Draft', 'Draft'),
  schemaValid: l('O documento é válido para o schema.', 'The document is valid against the schema.'),
  schemaInvalid: l('{n} erro(s) de validação', '{n} validation error(s)'),
  schemaParse: l('O schema não é um JSON válido: {msg}', 'The schema is not valid JSON: {msg}'),
  unsupported: l('Palavras-chave ignoradas por este validador: {list}', 'Keywords ignored by this validator: {list}'),
  inferredNote: l(
    'Schema inferido de um único exemplo: mostra o que aparece nele, não o contrato real da API. Revise tipos, obrigatoriedade e formatos antes de usar.',
    'Schema inferred from a single example: it reflects what appears in it, not the actual API contract. Review types, required fields and formats before use.',
  ),
  ambiguities: l('Pontos ambíguos da inferência', 'Ambiguous inference points'),
  amb: {
    'empty-array': l('array vazio: tipo dos itens desconhecido', 'empty array: item type unknown'),
    'mixed-types': l('tipos diferentes no mesmo campo (união)', 'different types in the same field (union)'),
    'always-null': l('sempre null nos exemplos: tipo real desconhecido', 'always null in the examples: real type unknown'),
    'int-and-decimal': l('inteiro em um item e decimal em outro (tratado como number)', 'integer in one item and decimal in another (treated as number)'),
    optional: l('ausente em parte dos itens (tratado como opcional)', 'missing from some items (treated as optional)'),
  } satisfies Record<AmbiguityCode, L>,
  compareLabel: l('Documento B (comparado ao editor)', 'Document B (compared with the editor)'),
  compareRun: l('Comparar estrutura', 'Compare structure'),
  compareSame: l('Os documentos são estruturalmente iguais (a ordem das chaves é ignorada).', 'The documents are structurally equal (key order is ignored).'),
  compareCount: l('{n} diferença(s)', '{n} difference(s)'),
  compareB: l('Documento B inválido: {msg}', 'Document B is invalid: {msg}'),
  useEditor: l('Copiar do editor', 'Copy from the editor'),
  kinds: { added: l('adicionado', 'added'), removed: l('removido', 'removed'), changed: l('alterado', 'changed'), type: l('tipo alterado', 'type changed') },
  path: l('Caminho', 'Path'),
  kind: l('Tipo', 'Kind'),
  left: l('Editor (A)', 'Editor (A)'),
  right: l('Documento B', 'Document B'),
  value: l('Valor', 'Value'),
  codeTarget: l('Gerar', 'Generate'),
  tsInterfaces: l('Interfaces TypeScript', 'TypeScript interfaces'),
  javaClasses: l('Classes Java', 'Java classes'),
  javaRecords: l('Java Records', 'Java Records'),
  jsonSchema: l('JSON Schema', 'JSON Schema'),
  rootName: l('Nome da classe/interface raiz', 'Root class/interface name'),
  javaPackage: l('Pacote Java', 'Java package'),
  naming: l('Nomes das propriedades', 'Property names'),
  namingCamel: l('camelCase', 'camelCase'),
  namingKeep: l('Manter as chaves', 'Keep the keys'),
  optionalFields: l('Campos opcionais (?)', 'Optional fields (?)'),
  nullableTypes: l('Tipos anuláveis', 'Nullable types'),
  javaTime: l('Datas como java.time', 'Dates as java.time'),
  readonlyProps: l('Propriedades readonly', 'Readonly properties'),
  codeNote: l(
    'Gerado a partir do documento do editor. Arrays na raiz são tratados como lista de exemplos do item. Anotações @JsonProperty (Jackson) aparecem quando o nome Java difere da chave.',
    'Generated from the editor document. Root arrays are treated as a list of item examples. @JsonProperty (Jackson) annotations appear when the Java name differs from the key.',
  ),
  codeLabel: l('Código gerado', 'Generated code'),
  example: l('Exemplos', 'Examples'),
  loadExample: l('Carregar exemplo', 'Load example'),
};

export const ERRORS: Record<JsonErrorInfo['code'], L> = {
  'unexpected-token': l('Caractere inesperado "{found}"', 'Unexpected character "{found}"'),
  'unexpected-end': l('O documento terminou antes do esperado (falta fechar algo?)', 'The document ended unexpectedly (something not closed?)'),
  'bad-string': l('String inválida', 'Invalid string'),
  'bad-number': l('Número inválido perto de "{found}"', 'Invalid number near "{found}"'),
  'bad-escape': l('Sequência de escape inválida perto de "{found}"', 'Invalid escape sequence near "{found}"'),
  trailing: l('Conteúdo depois do fim do JSON: "{found}"', 'Content after the end of the JSON: "{found}"'),
  'too-deep': l('Aninhamento profundo demais (limite de 512 níveis)', 'Nesting too deep (512-level limit)'),
  empty: l('Documento vazio', 'Empty document'),
  'control-char': l('Caractere de controle dentro de string (use \\n, \\t…)', 'Control character inside a string (use \\n, \\t…)'),
};

export interface JsonExample {
  id: string;
  name: L;
  text: string;
}

export const EXAMPLES: JsonExample[] = [
  {
    id: 'order',
    name: l('Pedido de e-commerce (fictício)', 'E-commerce order (fictitious)'),
    text: JSON.stringify(
      {
        orderId: 'c8a1f0e2-5b7d-4e3a-9f61-2d4b8c0e7a15',
        createdAt: '2026-03-14T10:22:05Z',
        status: 'PAID',
        customer: { id: 1042, name: 'Cliente Exemplo', email: 'cliente@example.com', vip: false },
        items: [
          { sku: 'KB-001', description: 'Teclado mecânico', quantity: 1, unit_price: 349.9 },
          { sku: 'MS-010', description: 'Mouse sem fio', quantity: 2, unit_price: 89.5, discount: 10 },
        ],
        shipping: { method: 'standard', cost: 0, address: { city: 'Cidade Exemplo', state: 'SP', zip: '00000-000' } },
        coupon: null,
        tags: ['promo', 'first-purchase'],
      },
      null,
      2,
    ),
  },
  {
    id: 'api',
    name: l('Resposta de API paginada', 'Paginated API response'),
    text: JSON.stringify(
      {
        page: 1,
        pageSize: 3,
        total: 42,
        data: [
          { id: 1, title: 'Configurar pipeline', done: true, assignee: 'ana', estimate: 3 },
          { id: 2, title: 'Revisar contrato', done: false, assignee: null, estimate: 1.5 },
          { id: 3, title: 'Atualizar docs', done: false, labels: [] },
        ],
        links: { next: 'https://api.example.com/tasks?page=2', prev: null },
      },
      null,
      2,
    ),
  },
  {
    id: 'invalid',
    name: l('JSON com erro (vírgula final)', 'JSON with an error (trailing comma)'),
    text: '{\n  "service": "billing",\n  "replicas": 3,\n  "ports": [8080, 8443,],\n  "debug": false\n}',
  },
  {
    id: 'duplicate',
    name: l('Chave duplicada', 'Duplicate key'),
    text: '{\n  "timeout": 30,\n  "retries": 3,\n  "timeout": 60\n}',
  },
];

export const SCHEMA_EXAMPLE = JSON.stringify(
  {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    required: ['orderId', 'status', 'customer', 'items'],
    properties: {
      orderId: { type: 'string', format: 'uuid' },
      status: { enum: ['PENDING', 'PAID', 'SHIPPED', 'CANCELLED'] },
      customer: { $ref: '#/$defs/customer' },
      items: { type: 'array', minItems: 1, items: { $ref: '#/$defs/item' } },
      coupon: { type: ['string', 'null'] },
    },
    $defs: {
      customer: { type: 'object', required: ['id', 'email'], properties: { id: { type: 'integer' }, email: { type: 'string', format: 'email' } } },
      item: {
        type: 'object',
        required: ['sku', 'quantity', 'unit_price'],
        properties: { sku: { type: 'string', pattern: '^[A-Z]{2}-\\d{3}$' }, quantity: { type: 'integer', minimum: 1 }, unit_price: { type: 'number', exclusiveMinimum: 0 } },
      },
    },
  },
  null,
  2,
);

export const PATH_EXAMPLES: string[] = ['$.customer.email', '$.items[*].sku', '$..unit_price', '$.items[?(@.quantity > 1)]', '$.items[-1:]', '$..[?(@.discount)]', '$.data[?(@.done == false && @.estimate >= 1)].title'];

export const DOC: ToolDoc = {
  objective: l(
    'Validar, entender, consultar, comparar e transformar documentos JSON sem enviá-los a nenhum serviço, e gerar tipos para TypeScript e Java a partir de exemplos.',
    'Validate, understand, query, compare and transform JSON documents without sending them to any service, and generate TypeScript and Java types from examples.',
  ),
  usage: [
    l('Cole ou importe um JSON no editor (ou carregue um exemplo). A validação acontece enquanto você digita; erros mostram linha e coluna.', 'Paste or import JSON into the editor (or load an example). Validation runs as you type; errors show line and column.'),
    l('Use Formatar, Minificar ou Ordenar chaves; o resultado substitui o conteúdo do editor e pode ser copiado ou baixado.', 'Use Format, Minify or Sort keys; the result replaces the editor content and can be copied or downloaded.'),
    l('Na aba Árvore, expanda nós e pesquise por chaves ou valores; clique em um resultado para revelá-lo.', 'In the Tree tab, expand nodes and search keys or values; click a result to reveal it.'),
    l('Na aba JSONPath, escreva uma expressão começando por $ e veja os caminhos e valores encontrados.', 'In the JSONPath tab, write an expression starting with $ and see the matching paths and values.'),
    l('Na aba JSON Schema, valide o documento contra um schema ou gere um schema inicial a partir do exemplo.', 'In the JSON Schema tab, validate the document against a schema or generate a starting schema from the example.'),
    l('Em Comparar, cole um segundo documento para listar adições, remoções e alterações por caminho; em Gerar código, configure nomes e tipos.', 'In Compare, paste a second document to list additions, removals and changes by path; in Generate code, configure names and types.'),
    l('Atalho: Ctrl+Enter no editor formata o documento.', 'Shortcut: Ctrl+Enter in the editor formats the document.'),
  ],
  formats: [
    l('JSON (RFC 8259), arquivos .json até 5 MB; BOM inicial é aceito.', 'JSON (RFC 8259), .json files up to 5 MB; a leading BOM is accepted.'),
    l('JSON Schema drafts 07 e 2020-12 (subconjunto) e "nullable" do OpenAPI 3.0.', 'JSON Schema drafts 07 and 2020-12 (subset) and OpenAPI 3.0 "nullable".'),
    l('Saída: JSON, JSON Schema, TypeScript (.ts), Java (.java).', 'Output: JSON, JSON Schema, TypeScript (.ts), Java (.java).'),
  ],
  examples: [
    l('Pedido de e-commerce fictício com objetos aninhados, arrays e nulos.', 'Fictitious e-commerce order with nested objects, arrays and nulls.'),
    l('Resposta paginada com campos opcionais e tipos mistos (gera avisos de ambiguidade).', 'Paginated response with optional fields and mixed types (triggers ambiguity notes).'),
    l('JSON com vírgula final e com chave duplicada, para ver os diagnósticos.', 'JSON with a trailing comma and with a duplicate key, to see the diagnostics.'),
  ],
  processing: [
    { kind: 'syntax', text: l('Parser próprio, estrito, que aponta linha e coluna e avisa chaves duplicadas.', 'Custom strict parser that reports line and column and warns about duplicate keys.') },
    { kind: 'semantic', text: l('Validação por JSON Schema (palavras-chave suportadas listadas abaixo).', 'Validation by JSON Schema (supported keywords listed below).') },
    { kind: 'processing', text: l('Formatação, minificação, ordenação, JSONPath, comparação e geração de código operam sobre o documento real.', 'Formatting, minification, sorting, JSONPath, comparison and code generation operate on the real document.') },
    { kind: 'heuristic', text: l('Inferência de tipos, formatos (date-time, uuid, e-mail) e obrigatoriedade a partir de exemplos.', 'Inference of types, formats (date-time, uuid, email) and required fields from examples.') },
  ],
  algorithms: [
    { name: l('Parser descendente recursivo', 'Recursive descent parser'), text: l('Lê o texto uma vez, com limite de 512 níveis de aninhamento.', 'Reads the text once, with a 512-level nesting limit.') },
    { name: l('Interpretador JSONPath', 'JSONPath interpreter'), text: l('Expressão convertida em segmentos e filtros avaliados sem eval.', 'Expression converted into segments and filters evaluated without eval.') },
    { name: l('Validador de schema interpretado', 'Interpreted schema validator'), text: l('type, enum, const, properties, required, additionalProperties, patternProperties, items, prefixItems, contains, min/max*, pattern, format, allOf/anyOf/oneOf/not, if/then/else e $ref local.', 'type, enum, const, properties, required, additionalProperties, patternProperties, items, prefixItems, contains, min/max*, pattern, format, allOf/anyOf/oneOf/not, if/then/else and local $ref.') },
    { name: l('Inferência por união de formatos', 'Shape-union inference'), text: l('Cada valor vira um formato; formatos de itens de array são unidos (campos ausentes viram opcionais).', 'Each value becomes a shape; array item shapes are merged (missing fields become optional).') },
  ],
  limitations: [
    l('Números muito grandes perdem precisão (limite do number do JavaScript, 2^53).', 'Very large numbers lose precision (JavaScript number limit, 2^53).'),
    l('JSON Schema: $ref remoto, $dynamicRef, unevaluatedProperties e vocabulários customizados não são suportados; palavras-chave ignoradas são listadas.', 'JSON Schema: remote $ref, $dynamicRef, unevaluatedProperties and custom vocabularies are not supported; ignored keywords are listed.'),
    l('JSONPath sem funções (length(), match()) nem regex em filtros.', 'JSONPath without functions (length(), match()) or regex in filters.'),
    l('Schemas e tipos inferidos refletem só o exemplo; não são contratos definitivos.', 'Inferred schemas and types only reflect the example; they are not definitive contracts.'),
    l('A árvore mostra até 3.000 linhas por vez; o destaque de sintaxe desliga acima de 150 mil caracteres.', 'The tree shows up to 3,000 rows at a time; syntax highlighting turns off above 150,000 characters.'),
  ],
  security: [
    l('O documento é tratado só como dados: nada nele é executado. "__proto__" vira uma chave comum.', 'The document is treated only as data: nothing in it is executed. "__proto__" becomes an ordinary key.'),
    l('Referências remotas em schemas nunca são baixadas. Padrões (pattern) acima de 500 caracteres são recusados.', 'Remote references in schemas are never downloaded. Patterns over 500 characters are rejected.'),
  ],
  privacy: [
    l('O conteúdo dos editores não é salvo e some ao fechar a página. Copiar e baixar acontecem localmente.', 'Editor content is not saved and is gone when you close the page. Copy and download happen locally.'),
  ],
};
