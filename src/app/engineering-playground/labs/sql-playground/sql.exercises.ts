import { L } from '../../../i18n/i18n';

export type Level = 'basic' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['basic', 'intermediate', 'advanced'];

export interface SqlExample {
  id: string;
  level: Level;
  title: L;
  description: L;
  sql: string;
}

/** Trecho da solução comentada: o comentário é traduzido, o SQL não */
export interface SolutionPart {
  note: L;
  sql: string;
}

export interface SqlChallenge {
  id: string;
  level: Level;
  title: L;
  statement: L;
  hint: L;
  solution: SolutionPart[];
  /** A ordem das linhas faz parte da resposta (o enunciado pede ORDER BY) */
  ordered: boolean;
}

const t = (pt: string, en: string): L => ({ pt, en });

/** SQL executável da solução (sem os comentários) */
export const solutionSql = (c: SqlChallenge) => c.solution.map((p) => p.sql).join('\n');

/** Solução com os comentários no idioma atual, como texto SQL */
export const commentedSolution = (c: SqlChallenge, tr: (l: L) => string) =>
  c.solution.map((p) => `-- ${tr(p.note)}\n${p.sql}`).join('\n');

export const EXAMPLES: SqlExample[] = [
  // ── Básico ──
  {
    id: 'select-all',
    level: 'basic',
    title: t('Todas as colunas', 'Every column'),
    description: t('SELECT * devolve todas as colunas; LIMIT restringe a quantidade de linhas.', 'SELECT * returns every column; LIMIT caps the number of rows.'),
    sql: 'SELECT *\nFROM customers\nLIMIT 10;',
  },
  {
    id: 'where',
    level: 'basic',
    title: t('Filtro com WHERE', 'Filtering with WHERE'),
    description: t('Seleciona colunas específicas e filtra linhas por uma condição.', 'Selects specific columns and filters rows by a condition.'),
    sql: "SELECT name, city\nFROM customers\nWHERE state = 'RJ';",
  },
  {
    id: 'order-limit',
    level: 'basic',
    title: t('Ordenação e limite', 'Sorting and limit'),
    description: t('ORDER BY ... DESC com LIMIT responde "quais são os N maiores".', 'ORDER BY ... DESC with LIMIT answers "which are the top N".'),
    sql: 'SELECT name, price\nFROM products\nORDER BY price DESC\nLIMIT 5;',
  },
  {
    id: 'like',
    level: 'basic',
    title: t('Busca por padrão (LIKE)', 'Pattern search (LIKE)'),
    description: t('% casa qualquer sequência de caracteres. No SQLite, LIKE ignora maiúsculas/minúsculas em ASCII.', '% matches any sequence. In SQLite, LIKE is case-insensitive for ASCII.'),
    sql: "SELECT name, price\nFROM products\nWHERE name LIKE 'Livro%';",
  },
  {
    id: 'in-between',
    level: 'basic',
    title: t('IN e BETWEEN', 'IN and BETWEEN'),
    description: t('IN testa pertencimento a uma lista; BETWEEN é um intervalo fechado.', 'IN tests membership in a list; BETWEEN is a closed range.'),
    sql: "SELECT id, order_date, status\nFROM orders\nWHERE status IN ('pending', 'paid')\n  AND order_date BETWEEN '2025-10-01' AND '2025-10-31';",
  },
  {
    id: 'distinct',
    level: 'basic',
    title: t('Valores distintos', 'Distinct values'),
    description: t('DISTINCT remove linhas repetidas do resultado.', 'DISTINCT removes duplicate rows from the result.'),
    sql: 'SELECT DISTINCT city, state\nFROM customers\nORDER BY state, city;',
  },
  {
    id: 'aggregates',
    level: 'basic',
    title: t('Funções de agregação', 'Aggregate functions'),
    description: t('COUNT, MIN, MAX, AVG e SUM resumem várias linhas em uma.', 'COUNT, MIN, MAX, AVG and SUM collapse many rows into one.'),
    sql: 'SELECT COUNT(*)            AS products,\n       MIN(price)          AS cheapest,\n       MAX(price)          AS most_expensive,\n       ROUND(AVG(price), 2) AS average\nFROM products;',
  },
  {
    id: 'null',
    level: 'basic',
    title: t('Tratando NULL', 'Handling NULL'),
    description: t('NULL não é igual a nada (nem a NULL): use IS NULL. COALESCE troca NULL por um valor padrão.', 'NULL equals nothing (not even NULL): use IS NULL. COALESCE replaces NULL with a default.'),
    sql: "SELECT name, COALESCE(parent_id, '(raiz)') AS parent\nFROM categories\nWHERE parent_id IS NULL OR parent_id = 1;",
  },
  // ── Intermediário ──
  {
    id: 'inner-join',
    level: 'intermediate',
    title: t('INNER JOIN', 'INNER JOIN'),
    description: t('Combina pedidos com os clientes pela chave estrangeira customer_id.', 'Combines orders with customers through the customer_id foreign key.'),
    sql: 'SELECT o.id, o.order_date, c.name, o.status\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nORDER BY o.id DESC\nLIMIT 10;',
  },
  {
    id: 'left-join',
    level: 'intermediate',
    title: t('LEFT JOIN e contagem', 'LEFT JOIN and counting'),
    description: t('LEFT JOIN mantém clientes sem pedidos; COUNT(o.id) conta só as linhas que casaram.', 'LEFT JOIN keeps customers without orders; COUNT(o.id) counts only matched rows.'),
    sql: 'SELECT c.name, COUNT(o.id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id\nORDER BY orders ASC, c.name\nLIMIT 10;',
  },
  {
    id: 'group-having',
    level: 'intermediate',
    title: t('GROUP BY e HAVING', 'GROUP BY and HAVING'),
    description: t('WHERE filtra linhas antes de agrupar; HAVING filtra os grupos depois.', 'WHERE filters rows before grouping; HAVING filters groups afterwards.'),
    sql: "SELECT state, COUNT(*) AS customers\nFROM customers\nGROUP BY state\nHAVING COUNT(*) >= 3\nORDER BY customers DESC;",
  },
  {
    id: 'order-total',
    level: 'intermediate',
    title: t('Total de cada pedido', 'Total per order'),
    description: t('Junta três tabelas e soma quantidade × preço praticado.', 'Joins three tables and sums quantity × charged price.'),
    sql: 'SELECT o.id, c.name,\n       ROUND(SUM(i.quantity * i.unit_price), 2) AS total\nFROM orders o\nJOIN customers   c ON c.id = o.customer_id\nJOIN order_items i ON i.order_id = o.id\nGROUP BY o.id\nORDER BY total DESC\nLIMIT 10;',
  },
  {
    id: 'subquery',
    level: 'intermediate',
    title: t('Subconsulta', 'Subquery'),
    description: t('Produtos mais caros que a média, calculada por uma subconsulta escalar.', 'Products pricier than the average, computed by a scalar subquery.'),
    sql: 'SELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price;',
  },
  {
    id: 'case',
    level: 'intermediate',
    title: t('CASE WHEN', 'CASE WHEN'),
    description: t('Classifica valores em faixas, como um if/else dentro da consulta.', 'Buckets values into bands, like an if/else inside the query.'),
    sql: "SELECT CASE\n         WHEN price < 100  THEN '1. até 100'\n         WHEN price < 1000 THEN '2. 100 a 999'\n         ELSE                    '3. 1000+'\n       END AS band,\n       COUNT(*) AS products\nFROM products\nGROUP BY band\nORDER BY band;",
  },
  {
    id: 'dates',
    level: 'intermediate',
    title: t('Datas por mês', 'Dates by month'),
    description: t('SQLite guarda datas como texto ISO; strftime extrai partes delas.', 'SQLite stores dates as ISO text; strftime extracts their parts.'),
    sql: "SELECT strftime('%Y-%m', order_date) AS month,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY month\nORDER BY month;",
  },
  {
    id: 'fk-error',
    level: 'intermediate',
    title: t('Integridade referencial', 'Referential integrity'),
    description: t('Com PRAGMA foreign_keys ativo, inserir um pedido de um cliente inexistente falha.', 'With PRAGMA foreign_keys on, inserting an order for a missing customer fails.'),
    sql: "-- Deve falhar: não existe cliente 999\nINSERT INTO orders (customer_id, order_date, status)\nVALUES (999, '2025-12-31', 'pending');",
  },
  // ── Avançado ──
  {
    id: 'cte',
    level: 'advanced',
    title: t('CTE (WITH)', 'CTE (WITH)'),
    description: t('Uma CTE dá nome a um resultado intermediário e deixa a consulta legível.', 'A CTE names an intermediate result and keeps the query readable.'),
    sql: "WITH spent AS (\n  SELECT o.customer_id, SUM(p.amount) AS total\n  FROM payments p\n  JOIN orders o ON o.id = p.order_id\n  WHERE p.status = 'approved'\n  GROUP BY o.customer_id\n)\nSELECT c.name, ROUND(s.total, 2) AS total\nFROM spent s\nJOIN customers c ON c.id = s.customer_id\nWHERE s.total > (SELECT AVG(total) FROM spent)\nORDER BY s.total DESC;",
  },
  {
    id: 'row-number',
    level: 'advanced',
    title: t('Função de janela: ROW_NUMBER', 'Window function: ROW_NUMBER'),
    description: t('Numera as linhas dentro de cada partição sem agrupar o resultado.', 'Numbers rows inside each partition without collapsing the result.'),
    sql: 'SELECT c.name AS category, p.name, p.price,\n       ROW_NUMBER() OVER (PARTITION BY p.category_id ORDER BY p.price DESC) AS position\nFROM products p\nJOIN categories c ON c.id = p.category_id\nORDER BY category, position;',
  },
  {
    id: 'running-total',
    level: 'advanced',
    title: t('Total acumulado', 'Running total'),
    description: t('SUM() OVER (ORDER BY ...) acumula o faturamento mês a mês.', 'SUM() OVER (ORDER BY ...) accumulates revenue month by month.'),
    sql: "WITH monthly AS (\n  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue\n  FROM payments\n  WHERE status = 'approved'\n  GROUP BY month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS cumulative\nFROM monthly\nORDER BY month;",
  },
  {
    id: 'recursive',
    level: 'advanced',
    title: t('CTE recursiva', 'Recursive CTE'),
    description: t('Percorre a hierarquia de categorias (auto-relacionamento por parent_id).', 'Walks the category hierarchy (self-reference through parent_id).'),
    sql: "WITH RECURSIVE tree(id, name, depth, path) AS (\n  SELECT id, name, 0, name FROM categories WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.name, t.depth + 1, t.path || ' > ' || c.name\n  FROM categories c\n  JOIN tree t ON c.parent_id = t.id\n)\nSELECT depth, path FROM tree ORDER BY path;",
  },
  {
    id: 'explain',
    level: 'advanced',
    title: t('Plano de execução', 'Query plan'),
    description: t('EXPLAIN QUERY PLAN mostra se o SQLite usa um índice (SEARCH) ou varre a tabela (SCAN).', 'EXPLAIN QUERY PLAN shows whether SQLite uses an index (SEARCH) or scans the table (SCAN).'),
    sql: 'EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 3;',
  },
  {
    id: 'view',
    level: 'advanced',
    title: t('VIEW', 'VIEW'),
    description: t('Uma view guarda a consulta, não os dados; é recalculada a cada SELECT. O explorador lista só tabelas.', 'A view stores the query, not the data; it is recomputed on every SELECT. The explorer lists tables only.'),
    sql: "CREATE VIEW IF NOT EXISTS order_totals AS\nSELECT order_id, ROUND(SUM(quantity * unit_price), 2) AS total\nFROM order_items GROUP BY order_id;\n\nSELECT * FROM order_totals ORDER BY total DESC LIMIT 5;",
  },
  {
    id: 'upsert',
    level: 'advanced',
    title: t('Transação e UPSERT', 'Transaction and UPSERT'),
    description: t('INSERT ... ON CONFLICT atualiza a linha existente; a transação aplica tudo ou nada.', 'INSERT ... ON CONFLICT updates the existing row; the transaction applies all or nothing.'),
    sql: "BEGIN;\nINSERT INTO inventory (product_id, quantity, warehouse, updated_at)\nVALUES (1, 5, 'CD-Sul', '2025-12-31')\nON CONFLICT(product_id) DO UPDATE\n  SET quantity = quantity + excluded.quantity,\n      updated_at = excluded.updated_at;\nCOMMIT;\n\nSELECT * FROM inventory WHERE product_id = 1;",
  },
  {
    id: 'endless',
    level: 'advanced',
    title: t('Consulta sem fim (cancelamento)', 'Endless query (cancellation)'),
    description: t(
      'Uma CTE recursiva sem condição de parada. O laboratório interrompe a execução após 5 s (ou ao clicar em Cancelar) encerrando o worker, e o banco volta ao estado inicial.',
      'A recursive CTE with no stop condition. The lab stops it after 5 s (or when you click Cancel) by terminating the worker, and the database returns to its initial state.',
    ),
    sql: 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n)\nSELECT COUNT(*) FROM n;',
  },
];

export const CHALLENGES: SqlChallenge[] = [
  // ── Básico ──
  {
    id: 'sp-customers',
    level: 'basic',
    title: t('Clientes de São Paulo (estado)', 'Customers from São Paulo state'),
    statement: t('Liste nome e cidade dos clientes do estado SP, em ordem alfabética de nome.', 'List the name and city of customers in the SP state, sorted alphabetically by name.'),
    hint: t('Filtre pela coluna state e use ORDER BY name.', 'Filter on the state column and use ORDER BY name.'),
    ordered: true,
    solution: [
      { note: t('Só as duas colunas pedidas', 'Only the two requested columns'), sql: 'SELECT name, city\nFROM customers' },
      { note: t('O estado é uma sigla de texto', 'The state is a text abbreviation'), sql: "WHERE state = 'SP'" },
      { note: t('A ordem faz parte da resposta', 'The order is part of the answer'), sql: 'ORDER BY name;' },
    ],
  },
  {
    id: 'inactive',
    level: 'basic',
    title: t('Produtos inativos', 'Inactive products'),
    statement: t('Mostre nome e preço dos produtos inativos (active = 0).', 'Show the name and price of inactive products (active = 0).'),
    hint: t('active é 0 ou 1 (SQLite não tem tipo booleano).', 'active is 0 or 1 (SQLite has no boolean type).'),
    ordered: false,
    solution: [{ note: t('Booleano representado como inteiro', 'Boolean stored as an integer'), sql: 'SELECT name, price\nFROM products\nWHERE active = 0;' }],
  },
  {
    id: 'status-count',
    level: 'basic',
    title: t('Pedidos por status', 'Orders per status'),
    statement: t('Para cada status de pedido, mostre o status e a quantidade de pedidos.', 'For each order status, show the status and the number of orders.'),
    hint: t('GROUP BY status com COUNT(*).', 'GROUP BY status with COUNT(*).'),
    ordered: false,
    solution: [
      { note: t('Uma linha por grupo', 'One row per group'), sql: 'SELECT status, COUNT(*) AS orders\nFROM orders' },
      { note: t('Agrupa pelo status', 'Groups by status'), sql: 'GROUP BY status;' },
    ],
  },
  {
    id: 'top5',
    level: 'basic',
    title: t('Os 5 produtos mais caros', 'The 5 most expensive products'),
    statement: t('Liste nome e preço dos 5 produtos mais caros, do mais caro para o mais barato.', 'List the name and price of the 5 most expensive products, from most to least expensive.'),
    hint: t('ORDER BY price DESC e LIMIT 5.', 'ORDER BY price DESC and LIMIT 5.'),
    ordered: true,
    solution: [
      { note: t('Ordena do maior para o menor', 'Sorts from highest to lowest'), sql: 'SELECT name, price\nFROM products\nORDER BY price DESC' },
      { note: t('Mantém só os cinco primeiros', 'Keeps only the first five'), sql: 'LIMIT 5;' },
    ],
  },
  {
    id: 'december',
    level: 'basic',
    title: t('Pedidos de dezembro', 'December orders'),
    statement: t('Liste id e data dos pedidos feitos em dezembro de 2025, por id crescente.', 'List the id and date of the orders placed in December 2025, by ascending id.'),
    hint: t("Datas ISO podem ser comparadas como texto: BETWEEN '2025-12-01' AND '2025-12-31'.", "ISO dates compare correctly as text: BETWEEN '2025-12-01' AND '2025-12-31'."),
    ordered: true,
    solution: [
      { note: t('Texto ISO 8601 ordena como data', 'ISO 8601 text sorts like a date'), sql: "SELECT id, order_date\nFROM orders\nWHERE order_date BETWEEN '2025-12-01' AND '2025-12-31'" },
      { note: t('Ordem pedida no enunciado', 'Order requested in the statement'), sql: 'ORDER BY id;' },
    ],
  },
  // ── Intermediário ──
  {
    id: 'no-orders',
    level: 'intermediate',
    title: t('Clientes que nunca compraram', 'Customers who never ordered'),
    statement: t('Liste o nome dos clientes que não têm nenhum pedido.', 'List the names of customers who have no orders at all.'),
    hint: t('LEFT JOIN orders e filtre onde o lado do pedido ficou NULL (ou use NOT EXISTS).', 'LEFT JOIN orders and keep rows where the order side is NULL (or use NOT EXISTS).'),
    ordered: false,
    solution: [
      { note: t('LEFT JOIN preserva clientes sem pedido', 'LEFT JOIN keeps customers without orders'), sql: 'SELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id' },
      { note: t('Sem correspondência, as colunas de orders vêm NULL', 'Without a match, the orders columns are NULL'), sql: 'WHERE o.id IS NULL;' },
    ],
  },
  {
    id: 'category-revenue',
    level: 'intermediate',
    title: t('Faturamento por categoria', 'Revenue per category'),
    statement: t(
      'Considerando só pedidos com status delivered, mostre o nome da categoria e o faturamento (soma de quantity × unit_price, arredondada a 2 casas), do maior para o menor.',
      'Considering only orders with status delivered, show the category name and the revenue (sum of quantity × unit_price, rounded to 2 decimals), from highest to lowest.',
    ),
    hint: t('Junte order_items → orders (status) e order_items → products → categories.', 'Join order_items → orders (status) and order_items → products → categories.'),
    ordered: true,
    solution: [
      { note: t('Receita = quantidade × preço praticado no pedido', 'Revenue = quantity × price charged in the order'), sql: 'SELECT c.name, ROUND(SUM(i.quantity * i.unit_price), 2) AS revenue\nFROM order_items i' },
      { note: t('O status está no pedido; a categoria, no produto', 'Status lives on the order; category on the product'), sql: 'JOIN orders o     ON o.id = i.order_id\nJOIN products p   ON p.id = i.product_id\nJOIN categories c ON c.id = p.category_id' },
      { note: t('Filtra antes de agrupar', 'Filters before grouping'), sql: "WHERE o.status = 'delivered'\nGROUP BY c.id" },
      { note: t('Maior faturamento primeiro', 'Highest revenue first'), sql: 'ORDER BY revenue DESC;' },
    ],
  },
  {
    id: 'never-sold',
    level: 'intermediate',
    title: t('Produtos nunca vendidos', 'Products never sold'),
    statement: t('Liste o nome dos produtos que não aparecem em nenhum item de pedido.', 'List the names of products that do not appear in any order item.'),
    hint: t('NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).', 'NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).'),
    ordered: false,
    solution: [
      { note: t('Antijunção com NOT EXISTS (para assim que acha um item)', 'Anti-join with NOT EXISTS (stops at the first match)'), sql: 'SELECT p.name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items i WHERE i.product_id = p.id\n);' },
    ],
  },
  {
    id: 'avg-ticket',
    level: 'intermediate',
    title: t('Ticket médio por método', 'Average ticket per method'),
    statement: t(
      'Para pagamentos aprovados, mostre o método e o valor médio (arredondado a 2 casas).',
      'For approved payments, show the method and the average amount (rounded to 2 decimals).',
    ),
    hint: t("WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2).", "WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2)."),
    ordered: false,
    solution: [
      { note: t('Só pagamentos que de fato entraram', 'Only payments that actually went through'), sql: "SELECT method, ROUND(AVG(amount), 2) AS avg_ticket\nFROM payments\nWHERE status = 'approved'" },
      { note: t('Uma média por método', 'One average per method'), sql: 'GROUP BY method;' },
    ],
  },
  {
    id: 'loyal',
    level: 'intermediate',
    title: t('Clientes frequentes', 'Frequent customers'),
    statement: t(
      'Mostre nome e número de pedidos dos clientes com mais de 5 pedidos não cancelados.',
      'Show the name and order count of customers with more than 5 non-cancelled orders.',
    ),
    hint: t('Filtre os cancelados no WHERE e a contagem no HAVING.', 'Filter cancelled orders in WHERE and the count in HAVING.'),
    ordered: false,
    solution: [
      { note: t('Exclui cancelados antes de contar', 'Excludes cancelled orders before counting'), sql: "SELECT c.name, COUNT(*) AS orders\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nWHERE o.status <> 'cancelled'" },
      { note: t('HAVING filtra o grupo já agregado', 'HAVING filters the aggregated group'), sql: 'GROUP BY c.id\nHAVING COUNT(*) > 5;' },
    ],
  },
  // ── Avançado ──
  {
    id: 'top-spenders',
    level: 'advanced',
    title: t('Top 3 clientes por gasto', 'Top 3 customers by spend'),
    statement: t(
      'Mostre nome e total pago (pagamentos aprovados, arredondado a 2 casas) dos 3 clientes que mais gastaram, do maior para o menor.',
      'Show the name and total paid (approved payments, rounded to 2 decimals) of the 3 customers who spent the most, highest first.',
    ),
    hint: t('payments → orders → customers; some, ordene e limite.', 'payments → orders → customers; sum, sort and limit.'),
    ordered: true,
    solution: [
      { note: t('O pagamento chega ao cliente pelo pedido', 'A payment reaches the customer through the order'), sql: 'SELECT c.name, ROUND(SUM(p.amount), 2) AS spent\nFROM payments p\nJOIN orders o    ON o.id = p.order_id\nJOIN customers c ON c.id = o.customer_id' },
      { note: t('Recusados e estornados não contam', 'Refused and refunded payments do not count'), sql: "WHERE p.status = 'approved'\nGROUP BY c.id" },
      { note: t('Ranking e corte', 'Ranking and cut-off'), sql: 'ORDER BY spent DESC\nLIMIT 3;' },
    ],
  },
  {
    id: 'best-seller',
    level: 'advanced',
    title: t('Campeão de vendas por categoria', 'Best seller per category'),
    statement: t(
      'Para cada categoria, mostre o nome da categoria, o produto com mais unidades vendidas (todos os pedidos) e essas unidades. Em caso de empate, mostre todos os empatados.',
      'For each category, show the category name, the product with the most units sold (all orders) and those units. On a tie, show every tied product.',
    ),
    hint: t('Some as unidades por produto numa CTE e use RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC).', 'Sum units per product in a CTE and use RANK() OVER (PARTITION BY category ORDER BY units DESC).'),
    ordered: false,
    solution: [
      { note: t('Unidades vendidas por produto', 'Units sold per product'), sql: 'WITH sold AS (\n  SELECT p.category_id, p.name, SUM(i.quantity) AS units\n  FROM order_items i\n  JOIN products p ON p.id = i.product_id\n  GROUP BY p.id\n),' },
      { note: t('RANK repete a posição em empates (ROW_NUMBER escolheria só um)', 'RANK repeats the position on ties (ROW_NUMBER would keep just one)'), sql: 'ranked AS (\n  SELECT *, RANK() OVER (PARTITION BY category_id ORDER BY units DESC) AS pos\n  FROM sold\n)' },
      { note: t('Fica só o primeiro de cada categoria', 'Keeps only the first of each category'), sql: 'SELECT c.name AS category, r.name, r.units\nFROM ranked r\nJOIN categories c ON c.id = r.category_id\nWHERE r.pos = 1;' },
    ],
  },
  {
    id: 'mom',
    level: 'advanced',
    title: t('Variação mês a mês', 'Month-over-month change'),
    statement: t(
      'Com pagamentos aprovados agrupados pelo mês de paid_at (formato YYYY-MM), mostre: mês, faturamento do mês e faturamento do mês anterior (NULL no primeiro), ambos arredondados a 2 casas, em ordem de mês.',
      'With approved payments grouped by the paid_at month (YYYY-MM), show: month, that month\'s revenue and the previous month\'s revenue (NULL for the first), both rounded to 2 decimals, ordered by month.',
    ),
    hint: t('Agregue numa CTE e use LAG(revenue) OVER (ORDER BY month).', 'Aggregate in a CTE and use LAG(revenue) OVER (ORDER BY month).'),
    ordered: true,
    solution: [
      { note: t('Faturamento mensal', 'Monthly revenue'), sql: "WITH monthly AS (\n  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue\n  FROM payments\n  WHERE status = 'approved'\n  GROUP BY month\n)" },
      { note: t('LAG lê a linha anterior da janela ordenada', 'LAG reads the previous row of the ordered window'), sql: 'SELECT month,\n       ROUND(revenue, 2),\n       ROUND(LAG(revenue) OVER (ORDER BY month), 2)\nFROM monthly\nORDER BY month;' },
    ],
  },
  {
    id: 'category-path',
    level: 'advanced',
    title: t('Caminho das categorias', 'Category paths'),
    statement: t(
      "Para cada categoria, mostre o nome e o caminho desde a raiz no formato 'Pai > Filha' (raízes mostram só o próprio nome).",
      "For each category, show the name and the path from the root as 'Parent > Child' (roots show just their own name).",
    ),
    hint: t('CTE recursiva: comece pelas raízes (parent_id IS NULL) e concatene com ||.', 'Recursive CTE: start from the roots (parent_id IS NULL) and concatenate with ||.'),
    ordered: false,
    solution: [
      { note: t('Caso base: categorias sem pai', 'Base case: categories without a parent'), sql: 'WITH RECURSIVE tree(id, name, path) AS (\n  SELECT id, name, name FROM categories WHERE parent_id IS NULL\n  UNION ALL' },
      { note: t('Passo recursivo: filhos de quem já está na árvore', 'Recursive step: children of rows already in the tree'), sql: "  SELECT c.id, c.name, t.path || ' > ' || c.name\n  FROM categories c\n  JOIN tree t ON c.parent_id = t.id\n)" },
      { note: t('Resultado final', 'Final result'), sql: 'SELECT name, path FROM tree;' },
    ],
  },
  {
    id: 'retry-payment',
    level: 'advanced',
    title: t('Pagamento recusado e depois aprovado', 'Refused, then approved payment'),
    statement: t(
      'Liste id do pedido e nome do cliente dos pedidos que tiveram ao menos um pagamento recusado e ao menos um aprovado, por id crescente.',
      'List the order id and customer name of orders that had at least one refused and at least one approved payment, by ascending id.',
    ),
    hint: t("Agregação condicional: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0.", "Conditional aggregation: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0."),
    ordered: true,
    solution: [
      { note: t('Um grupo por pedido, com todos os seus pagamentos', 'One group per order with all its payments'), sql: 'SELECT o.id, c.name\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN payments p  ON p.order_id = o.id\nGROUP BY o.id' },
      { note: t('Em SQLite uma comparação vale 1 ou 0, então SUM conta as ocorrências', 'In SQLite a comparison yields 1 or 0, so SUM counts occurrences'), sql: "HAVING SUM(p.status = 'refused') > 0\n   AND SUM(p.status = 'approved') > 0\nORDER BY o.id;" },
    ],
  },
  {
    id: 'root-share',
    level: 'advanced',
    title: t('Participação das categorias raiz', 'Share of root categories'),
    statement: t(
      'Agrupe todo o faturamento dos itens (quantity × unit_price, todos os pedidos exceto cancelados) pela categoria raiz (subcategorias contam para a categoria pai). Mostre nome da raiz, faturamento e percentual do total, ambos com 2 casas, do maior para o menor.',
      'Group all item revenue (quantity × unit_price, every order except cancelled ones) by root category (subcategories count towards their parent). Show the root name, revenue and percentage of the total, both with 2 decimals, highest first.',
    ),
    hint: t('COALESCE(parent_id, id) dá a raiz (a hierarquia tem 2 níveis); SUM(...) OVER () dá o total geral.', 'COALESCE(parent_id, id) gives the root (the hierarchy is 2 levels deep); SUM(...) OVER () gives the grand total.'),
    ordered: true,
    solution: [
      { note: t('A raiz é o pai, ou a própria categoria se ela não tiver pai', 'The root is the parent, or the category itself if it has none'), sql: 'WITH rev AS (\n  SELECT COALESCE(c.parent_id, c.id) AS root_id,\n         SUM(i.quantity * i.unit_price) AS revenue\n  FROM order_items i\n  JOIN orders o     ON o.id = i.order_id\n  JOIN products p   ON p.id = i.product_id\n  JOIN categories c ON c.id = p.category_id' },
      { note: t('Cancelados ficam de fora', 'Cancelled orders are excluded'), sql: "  WHERE o.status <> 'cancelled'\n  GROUP BY root_id\n)" },
      { note: t('Janela vazia OVER () soma todas as linhas do resultado', 'An empty OVER () window sums every row of the result'), sql: 'SELECT r.name, ROUND(revenue, 2) AS revenue,\n       ROUND(100.0 * revenue / SUM(revenue) OVER (), 2) AS pct\nFROM rev\nJOIN categories r ON r.id = rev.root_id\nORDER BY revenue DESC;' },
    ],
  },
];
