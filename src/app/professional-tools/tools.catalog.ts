import { l } from '../engineering-playground/lab.model';
import { ToolCategory, ToolId, ToolInfo } from './tool.model';

/** Ordem das categorias no hub */
export const TOOL_CATEGORIES: readonly ToolCategory[] = ['development', 'data', 'security', 'api', 'productivity', 'career'];

/**
 * Registro central das ferramentas. Uma nova ferramenta entra aqui, em TOOL_LOADERS (tools.routes.ts)
 * e em TOOL_ICONS (shared/tool-icons.ts); prerender, sitemap, llms.txt, hub e títulos derivam deste array.
 */
export const TOOLS: readonly ToolInfo[] = [
  {
    id: 'json-studio',
    categories: ['development', 'data'],
    name: l('JSON Studio', 'JSON Studio'),
    description: l(
      'Valide, formate, navegue em árvore, consulte com JSONPath, valide com JSON Schema, compare documentos e gere interfaces TypeScript, classes e records Java.',
      'Validate, format, browse as a tree, query with JSONPath, validate with JSON Schema, compare documents and generate TypeScript interfaces, Java classes and records.',
    ),
    features: [
      l('Validação com linha e coluna do erro', 'Validation with error line and column'),
      l('Árvore, pesquisa e estatísticas', 'Tree, search and statistics'),
      l('JSONPath e JSON Schema', 'JSONPath and JSON Schema'),
      l('Geração de TypeScript e Java', 'TypeScript and Java generation'),
    ],
    keywords: ['json', 'jsonpath', 'schema', 'typescript', 'java', 'record', 'format', 'minify', 'tree'],
  },
  {
    id: 'regex-studio',
    categories: ['development', 'productivity'],
    name: l('Regex Studio', 'Regex Studio'),
    description: l(
      'Teste expressões regulares do JavaScript com destaque das correspondências, grupos nomeados, substituição, flags e uma biblioteca de padrões, executadas em Web Worker com tempo limite.',
      'Test JavaScript regular expressions with highlighted matches, named groups, replacement, flags and a pattern library, run in a Web Worker with a time limit.',
    ),
    features: [
      l('Correspondências, grupos e posições', 'Matches, groups and positions'),
      l('Substituição com pré-visualização', 'Replacement with preview'),
      l('Worker com timeout e cancelamento', 'Worker with timeout and cancellation'),
      l('Biblioteca de padrões', 'Pattern library'),
    ],
    keywords: ['regex', 'regexp', 'regular expression', 'expressão regular', 'match', 'replace', 'cpf', 'email'],
  },
  {
    id: 'cron-studio',
    categories: ['development', 'productivity'],
    name: l('Cron Studio', 'Cron Studio'),
    description: l(
      'Monte, valide e explique expressões Unix, Quartz e Spring, com as próximas execuções em qualquer fuso horário, calendário, horário de verão e comparação entre expressões.',
      'Build, validate and explain Unix, Quartz and Spring expressions, with the next runs in any time zone, a calendar, daylight saving time and expression comparison.',
    ),
    features: [
      l('Unix, Quartz e Spring', 'Unix, Quartz and Spring'),
      l('Construtor visual', 'Visual builder'),
      l('Próximas execuções por fuso horário', 'Next runs by time zone'),
      l('Calendário e comparação', 'Calendar and comparison'),
    ],
    keywords: ['cron', 'quartz', 'spring', 'schedule', 'agendamento', 'crontab', 'timezone'],
  },
  {
    id: 'data-converter',
    categories: ['data', 'development'],
    name: l('Data Converter', 'Data Converter'),
    description: l(
      'Converta entre JSON, YAML, XML, CSV e SQL INSERT com detecção automática, opções por formato, pré-visualização em tabela e avisos sobre o que se perde em cada conversão.',
      'Convert between JSON, YAML, XML, CSV and SQL INSERT with automatic detection, per-format options, a table preview and warnings about what each conversion loses.',
    ),
    features: [
      l('JSON, YAML, XML, CSV e SQL INSERT', 'JSON, YAML, XML, CSV and SQL INSERT'),
      l('Detecção de formato e delimitador', 'Format and delimiter detection'),
      l('5 dialetos SQL, em lote ou individual', '5 SQL dialects, batched or single'),
      l('Avisos de perda de informação', 'Information-loss warnings'),
    ],
    keywords: ['convert', 'converter', 'conversão', 'csv', 'yaml', 'yml', 'xml', 'json', 'sql', 'insert', 'tsv', 'excel', 'planilha'],
  },
  {
    id: 'diff-merge',
    categories: ['development', 'productivity'],
    name: l('Diff & Merge Studio', 'Diff & Merge Studio'),
    description: l(
      'Compare textos, códigos e configurações por linha, palavra ou caractere, mescle escolhendo bloco a bloco e faça merge de três vias com base, separando mudanças independentes de conflitos reais.',
      'Compare text, code and configuration by line, word or character, merge by choosing block by block and run three-way merges with a base, separating independent changes from real conflicts.',
    ),
    features: [
      l('Linha, palavra e caractere', 'Line, word and character'),
      l('Lado a lado ou unificado, diff exportável', 'Side by side or unified, exportable diff'),
      l('Merge de duas e de três vias', 'Two-way and three-way merge'),
      l('Comparação estrutural de JSON, YAML e .properties', 'Structural JSON, YAML and .properties comparison'),
    ],
    keywords: ['diff', 'merge', 'compare', 'comparar', 'patch', 'diff3', 'conflict', 'conflito', 'git', 'yaml', 'properties'],
  },
  {
    id: 'test-data-factory',
    categories: ['data', 'development'],
    name: l('Test Data Factory', 'Test Data Factory'),
    description: l(
      'Gere massas de dados fictícios reproduzíveis por semente, com entidades relacionadas e integridade referencial, CPF e CNPJ sintéticos (inclusive alfanumérico) e exportação em JSON, CSV, SQL, YAML e XML.',
      'Generate seed-reproducible fictitious data sets with related entities and referential integrity, synthetic CPF and CNPJ (including alphanumeric) and export to JSON, CSV, SQL, YAML and XML.',
    ),
    features: [
      l('Construtor de schema com 28 tipos', 'Schema builder with 28 types'),
      l('Relacionamentos com integridade', 'Relationships with integrity'),
      l('Semente reproduzível, progresso e cancelamento', 'Reproducible seed, progress and cancellation'),
      l('7 modelos prontos', '7 ready-made templates'),
    ],
    keywords: ['fake', 'faker', 'mock', 'test data', 'dados de teste', 'massa', 'seed', 'cpf', 'cnpj', 'gerador', 'generator', 'fixture'],
  },
  {
    id: 'sql-studio',
    categories: ['data', 'development'],
    name: l('SQL Studio', 'SQL Studio'),
    description: l(
      'Escreva e execute SQL num banco SQLite real que roda no navegador, com bases fictícias, explorador de esquema, EXPLAIN QUERY PLAN, verificações heurísticas, importação de CSV e exportação de resultados.',
      'Write and run SQL on a real SQLite database running in the browser, with fictitious databases, a schema explorer, EXPLAIN QUERY PLAN, heuristic checks, CSV import and result export.',
    ),
    features: [
      l('SQLite em WebAssembly num Web Worker', 'SQLite in WebAssembly in a Web Worker'),
      l('5 bases de exemplo e explorador de esquema', '5 sample databases and a schema explorer'),
      l('Plano de execução e heurísticas separados', 'Execution plan and heuristics kept apart'),
      l('Importa CSV e .sqlite; exporta CSV, JSON e banco', 'Imports CSV and .sqlite; exports CSV, JSON and the database'),
    ],
    keywords: ['sql', 'sqlite', 'database', 'banco de dados', 'query', 'consulta', 'explain', 'join', 'cte', 'csv', 'select'],
  },
  {
    id: 'jwt-security',
    categories: ['security', 'development'],
    name: l('JWT & Security Studio', 'JWT & Security Studio'),
    description: l(
      'Decodifique e verifique tokens JWT (HS, RS, PS e ES) com a Web Crypto API, inspecione claims e calcule hashes, HMAC, codificações, UUIDs e senhas seguras, além de analisar cabeçalhos de segurança HTTP.',
      'Decode and verify JWT tokens (HS, RS, PS and ES) with the Web Crypto API, inspect claims and compute hashes, HMAC, encodings, UUIDs and secure passwords, plus analyze HTTP security headers.',
    ),
    features: [
      l('Decodificação separada da verificação', 'Decoding kept apart from verification'),
      l('Lista de algoritmos permitidos; alg=none rejeitado', 'Algorithm allow-list; alg=none rejected'),
      l('SHA-2, HMAC, Base64, URL e hex', 'SHA-2, HMAC, Base64, URL and hex'),
      l('Senhas, UUIDs e análise de cabeçalhos', 'Passwords, UUIDs and header analysis'),
    ],
    keywords: ['jwt', 'jws', 'token', 'bearer', 'oauth', 'hash', 'sha256', 'hmac', 'base64', 'url encode', 'uuid', 'senha', 'password', 'csp', 'hsts', 'headers', 'cabeçalhos', 'crypto'],
  },
  {
    id: 'api-contract',
    categories: ['api', 'development'],
    name: l('API Contract Studio', 'API Contract Studio'),
    description: l(
      'Edite e valide contratos OpenAPI 3.0 e 3.1 em JSON ou YAML, organize e edite endpoints e schemas visualmente, gere e valide payloads, simule respostas num mock local e gere TypeScript, Java, cURL e fetch.',
      'Edit and validate OpenAPI 3.0 and 3.1 contracts in JSON or YAML, organize and edit endpoints and schemas visually, generate and validate payloads, simulate responses in a local mock and generate TypeScript, Java, cURL and fetch.',
    ),
    features: [
      l('Validação estrutural com caminho do erro', 'Structural validation with error path'),
      l('Editor visual de endpoints e Schema Builder', 'Visual endpoint editor and Schema Builder'),
      l('Payloads gerados e validados', 'Generated and validated payloads'),
      l('Mock local com latência, falhas e log', 'Local mock with latency, failures and log'),
    ],
    keywords: ['openapi', 'swagger', 'api', 'rest', 'contract', 'contrato', 'yaml', 'mock', 'endpoint', 'schema', 'curl', 'dto', 'typescript', 'java'],
  },
  {
    id: 'data-privacy',
    categories: ['security', 'data'],
    name: l('Data Privacy Studio', 'Data Privacy Studio'),
    description: l(
      'Identifique por regras CPF, CNPJ, e-mails, telefones, cartões, IPs, tokens e segredos em textos, JSON, CSV, XML e YAML, e trate localmente com mascaramento, valores fictícios, pseudônimos ou hash.',
      'Identify CPF, CNPJ, emails, phones, cards, IPs, tokens and secrets in text, JSON, CSV, XML and YAML using rules, and treat them locally with masking, fictitious values, pseudonyms or hashing.',
    ),
    features: [
      l('Detecção com validação (dígitos verificadores, Luhn)', 'Detection with validation (check digits, Luhn)'),
      l('Substituições consistentes na sessão', 'Consistent replacements in the session'),
      l('Tratamento por propriedade em documentos', 'Per-property treatment in documents'),
      l('Relatório sem os valores originais', 'Report without the original values'),
    ],
    keywords: ['lgpd', 'gdpr', 'privacidade', 'privacy', 'pii', 'dados pessoais', 'mascarar', 'mask', 'anonimizar', 'pseudonimizar', 'cpf', 'cnpj', 'email', 'segredo', 'secret', 'redact'],
  },
  {
    id: 'document-studio',
    categories: ['productivity'],
    name: l('Document Studio', 'Document Studio'),
    description: l(
      'Una, divida, reorganize, gire e duplique páginas de PDFs com miniaturas, insira numeração, cabeçalho, rodapé e marca d’água, edite metadados, extraia texto e gere PDF a partir de imagens — sem enviar arquivos.',
      'Merge, split, reorder, rotate and duplicate PDF pages with thumbnails, add numbering, header, footer and watermark, edit metadata, extract text and build a PDF from images — without uploading files.',
    ),
    features: [
      l('Miniaturas, seleção por intervalo e arrastar e soltar', 'Thumbnails, range selection and drag and drop'),
      l('União, divisão e extração de páginas', 'Merge, split and page extraction'),
      l('Numeração, cabeçalho, rodapé e marca d’água', 'Numbering, header, footer and watermark'),
      l('Imagens para PDF com tamanho e margens', 'Images to PDF with size and margins'),
    ],
    keywords: ['pdf', 'unir', 'merge', 'juntar', 'dividir', 'split', 'girar', 'rotate', 'paginas', 'pages', 'metadados', 'metadata', 'imagem', 'image', 'jpg', 'png', 'marca dagua', 'watermark', 'texto', 'extract'],
  },
  {
    id: 'career-salary',
    categories: ['career'],
    name: l('Career & Salary Studio', 'Career & Salary Studio'),
    description: l(
      'Simule salário CLT (INSS, IRRF, férias, 13º, FGTS e benefícios) e contrato PJ, compare os dois, calcule equivalências e valor-hora, com regras tributárias versionadas e fontes oficiais.',
      'Simulate CLT salary (INSS, income tax, vacation, 13th, FGTS and benefits) and a PJ contract, compare both, compute equivalences and hourly rates, with versioned tax rules and official sources.',
    ),
    features: [
      l('Regras de 2025 e 2026 com vigência e fontes', '2025 and 2026 rules with validity and sources'),
      l('Comparação CLT × PJ com gráfico e tabela', 'CLT × PJ comparison with chart and table'),
      l('Equivalências e cenários', 'Equivalences and scenarios'),
      l('Nada é salvo; exportação opcional', 'Nothing is saved; optional export'),
    ],
    keywords: ['salario', 'salary', 'clt', 'pj', 'inss', 'irrf', 'imposto de renda', 'income tax', 'ferias', '13', 'fgts', 'valor hora', 'hourly', 'freelancer', 'carreira', 'career', 'liquido', 'net'],
  },
];

export function toolInfo(id: ToolId): ToolInfo {
  const info = TOOLS.find((t) => t.id === id);
  if (!info) throw new Error(`Unknown tool: ${id}`);
  return info;
}
