import { Lang } from '../../../i18n/i18n';
import { LabGuide } from '../../lab.model';
import { Verdict } from './sql.engine';
import { Level } from './sql.exercises';

const t = (pt: string, en: string) => ({ pt, en });

const pt = {
  editor: 'Editor SQL',
  editorHint: 'Ctrl+Enter (⌘+Enter) executa. O dialeto é SQLite.',
  run: 'Executar',
  cancel: 'Cancelar',
  clearEditor: 'Limpar editor',
  format: 'Exemplo inicial',
  resetDb: 'Restaurar banco',
  dialect: 'Dialeto: SQLite 3 (sql.js 1.17, WebAssembly) · executado num Web Worker, só no seu navegador',
  loading: 'Carregando o SQLite (WebAssembly ~690 kB)…',
  loaded: (ms: string): string => `Banco pronto em ${ms}.`,
  restored: 'Banco restaurado ao estado inicial.',
  running: 'Executando…',
  unsupported: 'Este navegador não oferece Web Workers; o SQL Playground não pode ser executado aqui.',
  loadError: 'Não foi possível carregar o SQLite. Verifique a conexão e tente novamente.',
  retry: 'Tentar novamente',
  timeout: 'A consulta passou de 5 s e foi interrompida: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.',
  cancelled: 'Execução cancelada: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.',
  crashed: 'O worker falhou e foi recriado; o banco voltou ao estado inicial.',
  sqlError: 'Erro do SQLite',
  emptySql: 'Escreva uma instrução SQL antes de executar.',
  time: (ms: string): string => `Tempo no worker: ${ms}`,
  statements: (n: number): string => (n === 1 ? '1 instrução' : `${n} instruções`),
  changes: (n: number): string => (n === 1 ? '1 linha alterada' : `${n} linhas alteradas`),
  rows: (n: number): string => (n === 1 ? '1 linha' : `${n} linhas`),
  truncated: (shown: number, total: string): string => `Exibindo ${shown} de ${total} linhas (limite de exibição).`,
  capped: '100 000+',
  noResultSet: 'Instruções executadas sem conjunto de resultados.',
  resultTitle: (i: number, n: number): string => (n > 1 ? `Resultado ${i} de ${n}` : 'Resultado'),
  results: 'Resultados',
  // Painel lateral
  tabs: { tables: 'Tabelas', examples: 'Exemplos', challenges: 'Desafios', history: 'Histórico' } as Record<'tables' | 'examples' | 'challenges' | 'history', string>,
  tableRows: (n: number): string => `${n} linhas`,
  column: 'Coluna',
  type: 'Tipo',
  keys: 'Chaves',
  relations: 'Relacionamentos',
  relation: (from: string, col: string, to: string): string => `${to} 1 ─ N ${from} (por ${from}.${col})`,
  selectTop: 'Consultar no editor',
  levels: { basic: 'Básico', intermediate: 'Intermediário', advanced: 'Avançado' } as Record<Level, string>,
  load: 'Abrir no editor',
  solvedCount: (n: number, total: number): string => `${n} de ${total} resolvidos`,
  solved: 'resolvido',
  challengeHelp: 'Escreva a consulta no editor e clique em "Verificar". A validação roda o seu SQL e a solução num banco intacto e compara os resultados (nomes de colunas não importam).',
  check: 'Verificar resposta',
  hint: 'Dica',
  expected: 'Resultado esperado',
  solution: 'Solução comentada',
  orderMatters: 'A ordem das linhas é avaliada.',
  orderFree: 'A ordem das linhas não é avaliada.',
  verdict: (v: Verdict): string => {
    if (v.ok) return 'Correto! O resultado é igual ao esperado.';
    switch (v.reason) {
      case 'noResult':
        return 'Sua consulta não retornou um conjunto de resultados (use SELECT).';
      case 'columns':
        return `Quantidade de colunas diferente: esperado ${v.expected}, obtido ${v.got}.`;
      case 'rows':
        return `Quantidade de linhas diferente: esperado ${v.expected}, obtido ${v.got}.`;
      case 'values':
        return 'Mesmo formato, mas os valores não batem.';
      case 'order':
        return 'Os valores estão certos, mas a ordem não.';
    }
  },
  historyEmpty: 'Nenhuma consulta executada ainda.',
  historyRestore: 'Abrir no editor',
  historyOk: 'sucesso',
  historyFail: 'erro',
  clearHistory: 'Limpar histórico',
  clearData: 'Apagar dados salvos deste laboratório',
  dataNote: 'Editor, histórico e desafios resolvidos ficam no armazenamento local do navegador. O banco em si vive só na memória: recarregar a página o restaura.',
  storageFailed: 'Não foi possível salvar no armazenamento local (modo privado ou cota cheia); os dados valem só nesta visita.',
  nullValue: 'NULL',
};

export type SqlText = typeof pt;

const en: SqlText = {
  editor: 'SQL editor',
  editorHint: 'Ctrl+Enter (⌘+Enter) runs. The dialect is SQLite.',
  run: 'Run',
  cancel: 'Cancel',
  clearEditor: 'Clear editor',
  format: 'Starter query',
  resetDb: 'Restore database',
  dialect: 'Dialect: SQLite 3 (sql.js 1.17, WebAssembly) · runs in a Web Worker, only in your browser',
  loading: 'Loading SQLite (WebAssembly ~690 kB)…',
  loaded: (ms) => `Database ready in ${ms}.`,
  restored: 'Database restored to its initial state.',
  running: 'Running…',
  unsupported: 'This browser has no Web Workers; the SQL Playground cannot run here.',
  loadError: 'SQLite could not be loaded. Check your connection and try again.',
  retry: 'Try again',
  timeout: 'The query exceeded 5 s and was stopped: the worker was terminated and recreated, and the database returned to its initial state.',
  cancelled: 'Execution cancelled: the worker was terminated and recreated, and the database returned to its initial state.',
  crashed: 'The worker failed and was recreated; the database returned to its initial state.',
  sqlError: 'SQLite error',
  emptySql: 'Write an SQL statement before running.',
  time: (ms) => `Time in worker: ${ms}`,
  statements: (n) => (n === 1 ? '1 statement' : `${n} statements`),
  changes: (n) => (n === 1 ? '1 row changed' : `${n} rows changed`),
  rows: (n) => (n === 1 ? '1 row' : `${n} rows`),
  truncated: (shown, total) => `Showing ${shown} of ${total} rows (display limit).`,
  capped: '100,000+',
  noResultSet: 'Statements ran without a result set.',
  resultTitle: (i, n) => (n > 1 ? `Result ${i} of ${n}` : 'Result'),
  results: 'Results',
  tabs: { tables: 'Tables', examples: 'Examples', challenges: 'Challenges', history: 'History' },
  tableRows: (n) => `${n} rows`,
  column: 'Column',
  type: 'Type',
  keys: 'Keys',
  relations: 'Relationships',
  relation: (from, col, to) => `${to} 1 ─ N ${from} (via ${from}.${col})`,
  selectTop: 'Query in editor',
  levels: { basic: 'Basic', intermediate: 'Intermediate', advanced: 'Advanced' },
  load: 'Open in editor',
  solvedCount: (n, total) => `${n} of ${total} solved`,
  solved: 'solved',
  challengeHelp: 'Write the query in the editor and click "Check". Validation runs your SQL and the solution on a pristine database and compares the results (column names do not matter).',
  check: 'Check answer',
  hint: 'Hint',
  expected: 'Expected result',
  solution: 'Commented solution',
  orderMatters: 'Row order is checked.',
  orderFree: 'Row order is not checked.',
  verdict: (v) => {
    if (v.ok) return 'Correct! The result matches the expected one.';
    switch (v.reason) {
      case 'noResult':
        return 'Your query returned no result set (use SELECT).';
      case 'columns':
        return `Different number of columns: expected ${v.expected}, got ${v.got}.`;
      case 'rows':
        return `Different number of rows: expected ${v.expected}, got ${v.got}.`;
      case 'values':
        return 'Same shape, but the values do not match.';
      case 'order':
        return 'The values are right, but the order is not.';
    }
  },
  historyEmpty: 'No queries run yet.',
  historyRestore: 'Open in editor',
  historyOk: 'success',
  historyFail: 'error',
  clearHistory: 'Clear history',
  clearData: 'Delete this lab\'s saved data',
  dataNote: 'Editor, history and solved challenges are kept in the browser\'s local storage. The database itself lives in memory only: reloading the page restores it.',
  storageFailed: 'Could not save to local storage (private mode or full quota); data only lasts for this visit.',
  nullValue: 'NULL',
};

export const SQL_TEXT: Record<Lang, SqlText> = { 'pt-BR': pt, en };

export const STARTER_SQL = `-- Pedidos por status
SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;`;

export const SQL_GUIDE: LabGuide = {
  steps: [
    t('Explore as tabelas, colunas, tipos e chaves na aba "Tabelas".', 'Explore tables, columns, types and keys in the "Tables" tab.'),
    t('Escreva SQL no editor (ou abra um dos exemplos) e execute com o botão ou Ctrl+Enter.', 'Write SQL in the editor (or open one of the examples) and run it with the button or Ctrl+Enter.'),
    t('Resolva os desafios: a resposta é validada comparando o resultado da sua consulta com o da solução.', 'Solve the challenges: answers are validated by comparing your query\'s result with the solution\'s.'),
    t('Alterou os dados? "Restaurar banco" volta ao estado inicial. Consultas longas podem ser canceladas.', 'Changed the data? "Restore database" returns to the initial state. Long queries can be cancelled.'),
  ],
  concepts: [
    {
      title: t('SQLite em WebAssembly', 'SQLite in WebAssembly'),
      text: t('O sql.js é o SQLite oficial compilado para WebAssembly. O arquivo .wasm é servido pelo próprio site (sem CDN) e só é baixado quando este laboratório abre.', 'sql.js is the official SQLite compiled to WebAssembly. The .wasm file is served by the site itself (no CDN) and is only downloaded when this lab opens.'),
    },
    {
      title: t('Web Worker e cancelamento', 'Web Worker and cancellation'),
      text: t('As consultas rodam fora da thread da interface. Como uma consulta síncrona não pode ser interrompida por mensagem, cancelar significa encerrar o worker (terminate) e criar outro.', 'Queries run off the UI thread. Since a synchronous query cannot be interrupted by a message, cancelling means terminating the worker and creating a new one.'),
    },
    {
      title: t('Validação por resultado', 'Result-based validation'),
      text: t('Cada verificação cria duas cópias intactas do banco, executa a sua consulta e a solução e compara colunas, linhas e valores (com tolerância de 2 casas decimais).', 'Each check creates two pristine copies of the database, runs your query and the solution, and compares columns, rows and values (with a 2-decimal tolerance).'),
    },
    {
      title: t('Limites de segurança', 'Safety limits'),
      text: t('No máximo 500 linhas são exibidas por resultado e a contagem para em 100 000; scripts acima de 20 000 caracteres são recusados; a execução é interrompida após 5 s.', 'At most 500 rows are displayed per result and counting stops at 100,000; scripts over 20,000 characters are rejected; execution stops after 5 s.'),
    },
  ],
  realVsSimulated: t(
    'Real: o motor SQLite, o planejador de consultas, as restrições de chave estrangeira e as funções de janela. Fictício: todos os dados (clientes, produtos e pedidos gerados por uma semente fixa, e-mails em example.com).',
    'Real: the SQLite engine, the query planner, foreign key constraints and window functions. Fictional: all data (customers, products and orders generated from a fixed seed, emails at example.com).',
  ),
};
