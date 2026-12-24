import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { FindingCode } from '../../core/sql-analysis';
import { ToolDoc } from '../../tool.model';
import { SQL_SAMPLES } from './sql-samples';

export const T = {
  engineNote: l(
    'Mecanismo: SQLite {v} compilado para WebAssembly, executando num Web Worker deste navegador. A sintaxe é a do SQLite; compatibilidade com Oracle, SQL Server, PostgreSQL ou MySQL não é garantida.',
    'Engine: SQLite {v} compiled to WebAssembly, running in a Web Worker in this browser. The syntax is SQLite’s; compatibility with Oracle, SQL Server, PostgreSQL or MySQL is not guaranteed.',
  ),
  loadingEngine: l('Carregando o SQLite (WebAssembly)…', 'Loading SQLite (WebAssembly)…'),
  engineFailed: l('Não foi possível iniciar o SQLite neste navegador ({msg}).', 'Could not start SQLite in this browser ({msg}).'),
  database: l('Banco de dados', 'Database'),
  sample: l('Base de exemplo', 'Sample database'),
  emptyDb: l('Banco vazio', 'Empty database'),
  loadSample: l('Carregar', 'Load'),
  confirmReplace: l('Isto substitui o banco atual em memória. Continuar?', 'This replaces the current in-memory database. Continue?'),
  opened: l('Banco "{name}" pronto ({ms}).', 'Database "{name}" ready ({ms}).'),
  reset: l('Reiniciar ambiente', 'Reset environment'),
  editor: l('Editor SQL', 'SQL editor'),
  editorLabel: l('Script SQL (Ctrl+Enter executa)', 'SQL script (Ctrl+Enter runs)'),
  run: l('Executar', 'Run'),
  runHint: l('Ctrl+Enter', 'Ctrl+Enter'),
  format: l('Formatar', 'Format'),
  analyze: l('Analisar (sem executar)', 'Analyze (without running)'),
  cancel: l('Interromper', 'Stop'),
  timeout: l('Tempo limite', 'Time limit'),
  seconds: l('{n} s', '{n} s'),
  running: l('Executando…', 'Running…'),
  stopped: l('Execução interrompida. O worker foi reiniciado e o banco restaurado ao último estado salvo.', 'Execution stopped. The worker was restarted and the database restored to the last saved state.'),
  timedOut: l('Tempo limite de {n} s atingido. A consulta foi interrompida e o banco restaurado ao último estado salvo.', 'Time limit of {n} s reached. The query was stopped and the database restored to the last saved state.'),
  restoredLoaded: l('O banco era grande demais para cópia de segurança e voltou ao estado carregado.', 'The database was too large for a backup copy and went back to the loaded state.'),
  executed: l('{n} instrução(ões) em {ms} · {changes} linha(s) alterada(s).', '{n} statement(s) in {ms} · {changes} row(s) changed.'),
  sqlError: l('Erro na instrução {n}: {msg}', 'Error in statement {n}: {msg}'),
  sqlErrorNote: l('As instruções anteriores ao erro já foram aplicadas.', 'Statements before the error were already applied.'),
  results: l('Resultados', 'Results'),
  resultTab: l('Resultado {n}', 'Result {n}'),
  noResults: l('Execute uma consulta para ver os resultados.', 'Run a query to see the results.'),
  noRowsSet: l('A instrução não devolveu linhas ({changes} alterada(s)).', 'The statement returned no rows ({changes} changed).'),
  rowsInfo: l('{total} linha(s) · {ms}', '{total} row(s) · {ms}'),
  truncated: l('Mostrando as primeiras {shown} de {total} linhas; ordenação, pesquisa e exportação usam só as carregadas.', 'Showing the first {shown} of {total} rows; sorting, search and export use only the loaded ones.'),
  capped: l('A contagem parou em {cap} linhas.', 'Counting stopped at {cap} rows.'),
  search: l('Pesquisar nos resultados', 'Search the results'),
  matches: l('{n} linha(s) correspondem', '{n} row(s) match'),
  sortBy: l('Ordenar por {col}', 'Sort by {col}'),
  page: l('Página {p} de {n}', 'Page {p} of {n}'),
  prev: l('Anterior', 'Previous'),
  next: l('Próxima', 'Next'),
  pageSize: l('Linhas por página', 'Rows per page'),
  exportCsv: l('Exportar CSV', 'Export CSV'),
  exportJson: l('Exportar JSON', 'Export JSON'),
  explorer: l('Explorador', 'Explorer'),
  tables: l('Tabelas', 'Tables'),
  views: l('Views', 'Views'),
  indexes: l('Índices', 'Indexes'),
  noTables: l('Nenhuma tabela ainda. Crie uma com CREATE TABLE ou importe um CSV.', 'No tables yet. Create one with CREATE TABLE or import a CSV.'),
  rowsCount: l('{n} linha(s)', '{n} row(s)'),
  pk: l('PK', 'PK'),
  fk: l('FK → {target}', 'FK → {target}'),
  notNull: l('NOT NULL', 'NOT NULL'),
  autoIndex: l('automático', 'automatic'),
  uniqueIndex: l('único', 'unique'),
  query: l('Consultar {name}', 'Query {name}'),
  dbSize: l('Tamanho em memória: {size}', 'In-memory size: {size}'),
  analysis: l('Análise da consulta', 'Query analysis'),
  analysisIntro: l(
    'O plano abaixo é o que o SQLite informa (EXPLAIN QUERY PLAN), sem executar a instrução. As recomendações são heurísticas: indicam pontos a revisar e não garantem melhora de desempenho.',
    'The plan below is what SQLite reports (EXPLAIN QUERY PLAN), without running the statement. Recommendations are heuristic: they point to things worth reviewing and do not guarantee better performance.',
  ),
  fromSqlite: l('Retornado pelo SQLite', 'Returned by SQLite'),
  heuristics: l('Recomendações heurísticas', 'Heuristic recommendations'),
  planFor: l('Instrução {n}', 'Statement {n}'),
  planSkipped: l('Sem plano de consulta para este tipo de instrução.', 'No query plan for this kind of statement.'),
  planError: l('O SQLite não conseguiu planejar: {msg}', 'SQLite could not plan it: {msg}'),
  noFindings: l('Nenhum ponto de atenção encontrado pelas heurísticas.', 'No points of attention found by the heuristics.'),
  candidateCols: l('Colunas usadas em filtros/junções: {cols}', 'Columns used in filters/joins: {cols}'),
  severity: { danger: l('Atenção', 'Caution'), warning: l('Revisar', 'Review'), info: l('Dica', 'Tip') },
  import: l('Importar e exportar', 'Import and export'),
  importSql: l('Abrir arquivo .sql no editor', 'Open .sql file in the editor'),
  importCsv: l('Importar CSV como tabela', 'Import CSV as a table'),
  importDb: l('Abrir banco SQLite (.sqlite, .db)', 'Open SQLite database (.sqlite, .db)'),
  tableName: l('Nome da tabela', 'Table name'),
  replaceTable: l('Substituir se existir', 'Replace if it exists'),
  csvImported: l('Tabela {table} criada com {n} linha(s) ({types}).', 'Table {table} created with {n} row(s) ({types}).'),
  csvFailed: l('CSV não importado: {msg}', 'CSV not imported: {msg}'),
  notSqlite: l('{name} não é um banco SQLite 3 (cabeçalho inválido).', '{name} is not a SQLite 3 database (invalid header).'),
  dbOpenFailed: l('Não foi possível abrir {name}: {msg}', 'Could not open {name}: {msg}'),
  exportDb: l('Baixar banco (.sqlite)', 'Download database (.sqlite)'),
  history: l('Histórico', 'History'),
  historyEmpty: l('As consultas executadas nesta sessão aparecem aqui.', 'Queries run in this session appear here.'),
  historyKeep: l('Guardar o histórico neste navegador', 'Keep history in this browser'),
  historyKeepHelp: l(
    'Desligado por padrão: o histórico fica só na memória da página. Ligado, as últimas 30 consultas são salvas no localStorage deste navegador até você apagar.',
    'Off by default: history stays only in the page’s memory. When on, the last 30 queries are saved in this browser’s localStorage until you delete them.',
  ),
  historyClear: l('Apagar histórico', 'Delete history'),
  historyCleared: l('Histórico apagado.', 'History deleted.'),
  historyUse: l('Usar no editor', 'Use in editor'),
  examples: l('Consultas de exemplo', 'Example queries'),
};

/** Textos das heurísticas: o que foi detectado e por que importa */
export const FINDINGS: Record<FindingCode, { title: L; text: L }> = {
  'no-where-delete': {
    title: l('DELETE sem WHERE', 'DELETE without WHERE'),
    text: l('Remove todas as linhas da tabela. Confirme se é a intenção; em produção, prefira um filtro explícito e uma transação.', 'Removes every row in the table. Make sure that is intended; in production prefer an explicit filter and a transaction.'),
  },
  'no-where-update': {
    title: l('UPDATE sem WHERE', 'UPDATE without WHERE'),
    text: l('Altera todas as linhas da tabela. Confirme o filtro antes de executar em dados reais.', 'Changes every row in the table. Check the filter before running against real data.'),
  },
  'destructive-ddl': {
    title: l('Operação destrutiva de estrutura', 'Destructive schema operation'),
    text: l('{detail} remove ou altera estrutura e dados. Aqui afeta só o banco em memória.', '{detail} removes or changes structure and data. Here it only affects the in-memory database.'),
  },
  'select-star': {
    title: l('SELECT *', 'SELECT *'),
    text: l('Traz todas as colunas, inclusive as que não serão usadas, e muda de forma quando a tabela muda. Liste as colunas necessárias.', 'Returns every column, including unused ones, and changes shape when the table changes. List the columns you need.'),
  },
  'no-filter': {
    title: l('Consulta sem filtro nem limite', 'Query without filter or limit'),
    text: l('Lê a tabela inteira. Em tabelas grandes, considere WHERE ou LIMIT.', 'Reads the whole table. On large tables consider WHERE or LIMIT.'),
  },
  cartesian: {
    title: l('Possível produto cartesiano', 'Possible Cartesian product'),
    text: l('{detail}: sem condição de junção, cada linha de uma tabela combina com todas as da outra.', '{detail}: without a join condition, every row of one table combines with every row of the other.'),
  },
  'leading-wildcard': {
    title: l('LIKE começando com %', 'LIKE starting with %'),
    text: l('{detail} não aproveita índices B-tree comuns; a busca percorre todas as linhas.', '{detail} cannot use regular B-tree indexes; the search scans every row.'),
  },
  'function-on-column': {
    title: l('Função aplicada à coluna no filtro', 'Function applied to the column in the filter'),
    text: l('{detail}(coluna) no WHERE normalmente impede o uso de índice na coluna (a menos que exista índice de expressão).', '{detail}(column) in WHERE usually prevents using an index on the column (unless an expression index exists).'),
  },
  'scan-with-filter': {
    title: l('Varredura completa com filtro', 'Full scan with a filter'),
    text: l(
      'O plano do SQLite mostra SCAN {detail} (sem índice) numa consulta com WHERE. Um índice nas colunas filtradas pode ajudar, dependendo da seletividade e do volume.',
      'SQLite’s plan shows SCAN {detail} (no index) in a query with WHERE. An index on the filtered columns may help, depending on selectivity and volume.',
    ),
  },
  'temp-btree': {
    title: l('Ordenação ou agrupamento temporário', 'Temporary sort or grouping'),
    text: l('O plano usa uma B-tree temporária para {detail}. Um índice na mesma ordem das colunas pode evitá-la.', 'The plan uses a temporary B-tree for {detail}. An index with the same column order may avoid it.'),
  },
};

export const EXAMPLE_QUERIES: { name: L; sql: string }[] = [
  {
    name: l('CTE recursiva', 'Recursive CTE'),
    sql: `WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 10)
SELECT n, n * n AS quadrado FROM seq;`,
  },
  {
    name: l('Funções de data e texto', 'Date and text functions'),
    sql: `SELECT date('now') AS hoje, strftime('%W', 'now') AS semana, upper('sqlite') AS texto,
  printf('%.2f', 1234.5) AS formatado, json_object('a', 1, 'b', json_array(1, 2)) AS json;`,
  },
  {
    name: l('Criar, inserir, atualizar e excluir', 'Create, insert, update and delete'),
    sql: `CREATE TABLE IF NOT EXISTS demo (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, pontos INTEGER DEFAULT 0);
INSERT INTO demo (nome, pontos) VALUES ('Ana', 10), ('Bruno', 7), ('Carla', 12);
UPDATE demo SET pontos = pontos + 5 WHERE nome = 'Bruno';
DELETE FROM demo WHERE pontos < 11;
SELECT id, nome, pontos FROM demo ORDER BY pontos DESC;`,
  },
  {
    name: l('Consulta lenta (teste de interrupção)', 'Slow query (stop test)'),
    sql: `-- Conta até 300 milhões: deve atingir o tempo limite ou ser interrompida
WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM c WHERE n < 300000000)
SELECT COUNT(*) FROM c;`,
  },
];

export const DOC: ToolDoc = {
  objective: l(
    'Escrever, executar e analisar SQL num banco SQLite real que existe só no seu navegador, com bases fictícias prontas, importação de CSV e arquivos SQLite, e exportação dos resultados.',
    'Write, run and analyze SQL on a real SQLite database that exists only in your browser, with ready-made fictitious databases, CSV and SQLite file import, and result export.',
  ),
  usage: [
    l('Escolha uma base de exemplo (ou comece vazio) e escreva SQL no editor; Ctrl+Enter executa o script inteiro.', 'Pick a sample database (or start empty) and write SQL in the editor; Ctrl+Enter runs the whole script.'),
    l('Cada instrução que devolve linhas vira uma aba de resultado, com ordenação, pesquisa, paginação e exportação em CSV ou JSON.', 'Each statement that returns rows becomes a result tab, with sorting, search, pagination and CSV or JSON export.'),
    l('"Analisar" mostra o EXPLAIN QUERY PLAN do SQLite e as verificações heurísticas, sem executar nada.', '"Analyze" shows SQLite’s EXPLAIN QUERY PLAN and the heuristic checks, without running anything.'),
    l('O explorador lista tabelas, views, colunas, tipos, chaves e índices; o banco pode ser baixado como arquivo .sqlite.', 'The explorer lists tables, views, columns, types, keys and indexes; the database can be downloaded as a .sqlite file.'),
  ],
  formats: [
    l('Scripts SQL na sintaxe do SQLite (até 2 MB por execução).', 'SQL scripts in SQLite syntax (up to 2 MB per run).'),
    l('CSV com cabeçalho (vírgula, ponto e vírgula, tab ou barra vertical), até 20 MB.', 'CSV with a header (comma, semicolon, tab or pipe), up to 20 MB.'),
    l('Arquivos de banco SQLite 3 (.sqlite, .sqlite3, .db), até 64 MB.', 'SQLite 3 database files (.sqlite, .sqlite3, .db), up to 64 MB.'),
  ],
  examples: SQL_SAMPLES.map((s) => s.name),
  processing: [
    { kind: 'processing', text: l('As consultas são executadas de verdade pelo SQLite (sql.js) num Web Worker.', 'Queries are actually executed by SQLite (sql.js) in a Web Worker.') },
    { kind: 'syntax', text: l('Erros de sintaxe e de restrições são os devolvidos pelo próprio SQLite, com o número da instrução.', 'Syntax and constraint errors are the ones returned by SQLite itself, with the statement number.') },
    { kind: 'heuristic', text: l('SELECT *, ausência de WHERE, produtos cartesianos, LIKE com % inicial e funções em colunas filtradas são detectados por análise do texto e podem ter falsos positivos.', 'SELECT *, missing WHERE, Cartesian products, LIKE with a leading % and functions on filtered columns are detected by text analysis and may have false positives.') },
  ],
  algorithms: [
    { name: l('SQLite via WebAssembly', 'SQLite via WebAssembly'), text: l('sql.js 1.x (licença MIT), carregado só quando a ferramenta abre; o .wasm é servido pelo próprio site.', 'sql.js 1.x (MIT license), loaded only when the tool opens; the .wasm is served by this site.') },
    { name: l('Interrupção', 'Interruption'), text: l('Uma consulta em andamento não pode ser interrompida por mensagem: interromper encerra o worker e restaura a última cópia binária do banco.', 'A running query cannot be stopped by message: stopping terminates the worker and restores the last binary copy of the database.') },
    { name: l('Formatação', 'Formatting'), text: l('Tokenizador próprio que preserva textos, identificadores e comentários; põe cada cláusula numa linha e recua subconsultas.', 'Own tokenizer that preserves strings, identifiers and comments; puts each clause on its own line and indents subqueries.') },
  ],
  limitations: [
    l('O banco existe só na memória desta aba: recarregar a página o descarta (baixe o .sqlite para guardar).', 'The database lives only in this tab’s memory: reloading the page discards it (download the .sqlite to keep it).'),
    l('Até 5.000 linhas por resultado são enviadas à tela; a contagem vai até 200 mil.', 'Up to 5,000 rows per result are sent to the screen; counting goes up to 200,000.'),
    l('Inteiros acima de 2^53 perdem precisão na conversão para JavaScript; BLOBs aparecem como rótulo com o tamanho.', 'Integers above 2^53 lose precision when converted to JavaScript; BLOBs are shown as a label with their size.'),
    l('Sem extensões carregáveis e sem acesso a arquivos do computador além dos que você importa.', 'No loadable extensions and no access to computer files beyond the ones you import.'),
  ],
  security: [
    l('Não conecta a bancos externos, não pede credenciais e não executa nada fora deste navegador.', 'Does not connect to external databases, does not ask for credentials and runs nothing outside this browser.'),
    l('Operações destrutivas (DROP, DELETE ou UPDATE sem WHERE) são sinalizadas na análise; aqui afetam apenas o banco em memória.', 'Destructive operations (DROP, DELETE or UPDATE without WHERE) are flagged in the analysis; here they only affect the in-memory database.'),
  ],
  privacy: [
    l('Scripts, bancos e resultados não são salvos. O histórico de consultas só é gravado no navegador se você ativar a opção, e pode ser apagado.', 'Scripts, databases and results are not saved. Query history is only stored in the browser if you turn the option on, and can be deleted.'),
  ],
};
