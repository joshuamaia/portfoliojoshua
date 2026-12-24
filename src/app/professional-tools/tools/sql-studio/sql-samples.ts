import { l } from '../../../engineering-playground/lab.model';
import { SCHEMA_SQL, seedSql } from '../../../engineering-playground/labs/sql-playground/sql.seed';
import { L } from '../../../i18n/i18n';

/**
 * Bases fictícias do SQL Studio. Nomes, valores e empresas são inventados; e-mails usam domínios
 * reservados (RFC 2606). Os volumes maiores são gerados pelo próprio SQLite com WITH RECURSIVE e
 * aritmética modular, então o resultado é sempre o mesmo (sem random()).
 */
export interface SqlSample {
  id: string;
  name: L;
  description: L;
  sql: () => string;
  /** Consulta inicial sugerida no editor */
  query: string;
}

const HR = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (
  id     INTEGER PRIMARY KEY,
  name   TEXT NOT NULL UNIQUE,
  budget REAL NOT NULL CHECK (budget >= 0)
);
CREATE TABLE positions (
  id         INTEGER PRIMARY KEY,
  title      TEXT NOT NULL,
  level      TEXT NOT NULL CHECK (level IN ('junior', 'mid', 'senior', 'lead')),
  min_salary REAL NOT NULL,
  max_salary REAL NOT NULL,
  CHECK (max_salary >= min_salary)
);
CREATE TABLE employees (
  id            INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  department_id INTEGER NOT NULL REFERENCES departments(id),
  position_id   INTEGER NOT NULL REFERENCES positions(id),
  manager_id    INTEGER REFERENCES employees(id),
  hired_at      TEXT NOT NULL,
  salary        REAL NOT NULL,
  active        INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE time_off (
  id          INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  kind        TEXT NOT NULL CHECK (kind IN ('vacation', 'sick', 'personal')),
  starts_on   TEXT NOT NULL,
  days        INTEGER NOT NULL CHECK (days > 0)
);
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_time_off_employee ON time_off(employee_id);

INSERT INTO departments (id, name, budget) VALUES
  (1, 'Engenharia', 1800000), (2, 'Produto', 650000), (3, 'Financeiro', 420000),
  (4, 'Pessoas', 380000), (5, 'Comercial', 900000), (6, 'Suporte', 310000);
INSERT INTO positions (id, title, level, min_salary, max_salary) VALUES
  (1, 'Desenvolvedor(a)', 'junior', 4000, 6500), (2, 'Desenvolvedor(a)', 'mid', 6500, 11000),
  (3, 'Desenvolvedor(a)', 'senior', 11000, 17000), (4, 'Tech Lead', 'lead', 16000, 23000),
  (5, 'Analista', 'mid', 5000, 9000), (6, 'Coordenador(a)', 'lead', 12000, 18000),
  (7, 'Assistente', 'junior', 2800, 4200);

WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 60)
INSERT INTO employees (id, name, email, department_id, position_id, manager_id, hired_at, salary, active)
SELECT i,
  'Pessoa ' || printf('%03d', i),
  'pessoa' || i || '@example.com',
  (i % 6) + 1,
  CASE WHEN i <= 6 THEN CASE WHEN (i % 6) + 1 = 1 THEN 4 ELSE 6 END ELSE ((i * 3) % 7) + 1 END,
  CASE WHEN i <= 6 THEN NULL ELSE ((i - 1) % 6) + 1 END,
  date('2016-01-04', '+' || ((i * 47) % 3500) || ' days'),
  0,
  CASE WHEN i % 13 = 0 THEN 0 ELSE 1 END
FROM n;
UPDATE employees SET salary = (
  SELECT round(p.min_salary + (p.max_salary - p.min_salary) * ((employees.id * 37) % 100) / 100.0, 2)
  FROM positions p WHERE p.id = employees.position_id
);

WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 140)
INSERT INTO time_off (id, employee_id, kind, starts_on, days)
SELECT i, ((i * 11) % 60) + 1,
  CASE i % 5 WHEN 0 THEN 'sick' WHEN 1 THEN 'personal' ELSE 'vacation' END,
  date('2025-01-06', '+' || ((i * 29) % 360) || ' days'),
  CASE i % 5 WHEN 0 THEN 2 WHEN 1 THEN 1 ELSE 5 + (i % 11) END
FROM n;

CREATE VIEW department_payroll AS
SELECT d.name AS department, COUNT(e.id) AS employees, round(SUM(e.salary), 2) AS monthly_payroll
FROM departments d LEFT JOIN employees e ON e.department_id = d.id AND e.active = 1
GROUP BY d.id;
`;

const FINANCE = `
PRAGMA foreign_keys = ON;
CREATE TABLE accounts (
  id       INTEGER PRIMARY KEY,
  owner    TEXT NOT NULL,
  kind     TEXT NOT NULL CHECK (kind IN ('checking', 'savings', 'business')),
  opened   TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'BRL'
);
CREATE TABLE categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  flow TEXT NOT NULL CHECK (flow IN ('in', 'out'))
);
CREATE TABLE transactions (
  id          INTEGER PRIMARY KEY,
  account_id  INTEGER NOT NULL REFERENCES accounts(id),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  booked_at   TEXT NOT NULL,
  amount      REAL NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE budgets (
  category_id INTEGER NOT NULL REFERENCES categories(id),
  month       TEXT NOT NULL,
  amount      REAL NOT NULL,
  PRIMARY KEY (category_id, month)
);
CREATE INDEX idx_tx_account_date ON transactions(account_id, booked_at);

INSERT INTO accounts (id, owner, kind, opened) VALUES
  (1, 'Cliente Alfa', 'checking', '2019-03-11'), (2, 'Cliente Alfa', 'savings', '2020-07-01'),
  (3, 'Empresa Beta Ltda. (fictícia)', 'business', '2021-02-15'), (4, 'Cliente Gama', 'checking', '2022-09-20'),
  (5, 'Cliente Delta', 'checking', '2023-05-02');
INSERT INTO categories (id, name, flow) VALUES
  (1, 'Salário', 'in'), (2, 'Vendas', 'in'), (3, 'Moradia', 'out'), (4, 'Alimentação', 'out'),
  (5, 'Transporte', 'out'), (6, 'Saúde', 'out'), (7, 'Lazer', 'out'), (8, 'Impostos', 'out'), (9, 'Rendimentos', 'in');

WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1200)
INSERT INTO transactions (id, account_id, category_id, booked_at, amount, description)
SELECT i,
  (i % 5) + 1,
  CASE WHEN i % 20 = 0 THEN 1 WHEN i % 31 = 0 THEN 9 WHEN (i % 5) = 2 AND i % 3 = 0 THEN 2 ELSE 3 + (i % 6) END,
  date('2025-01-01', '+' || ((i * 7) % 365) || ' days'),
  0,
  'Lançamento ' || i
FROM n;
UPDATE transactions SET amount = CASE
  WHEN category_id = 1 THEN 8500
  WHEN category_id = 2 THEN 1200 + (id * 53) % 4800
  WHEN category_id = 9 THEN round(15 + (id % 40) * 1.7, 2)
  ELSE -round(20 + ((id * 97) % 600) * 1.13, 2)
END;

WITH RECURSIVE m(k) AS (SELECT 0 UNION ALL SELECT k + 1 FROM m WHERE k < 11)
INSERT INTO budgets (category_id, month, amount)
SELECT c.id, strftime('%Y-%m', date('2025-01-01', '+' || m.k || ' months')), 300 + c.id * 150
FROM categories c, m WHERE c.flow = 'out';

CREATE VIEW monthly_balance AS
SELECT account_id, strftime('%Y-%m', booked_at) AS month, round(SUM(amount), 2) AS balance
FROM transactions GROUP BY account_id, month;
`;

const PROJECTS = `
PRAGMA foreign_keys = ON;
CREATE TABLE projects (
  id       INTEGER PRIMARY KEY,
  name     TEXT NOT NULL UNIQUE,
  status   TEXT NOT NULL CHECK (status IN ('planned', 'active', 'paused', 'done')),
  starts   TEXT NOT NULL,
  deadline TEXT
);
CREATE TABLE members (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  role  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
CREATE TABLE project_members (
  project_id INTEGER NOT NULL REFERENCES projects(id),
  member_id  INTEGER NOT NULL REFERENCES members(id),
  allocation INTEGER NOT NULL CHECK (allocation BETWEEN 10 AND 100),
  PRIMARY KEY (project_id, member_id)
);
CREATE TABLE tasks (
  id          INTEGER PRIMARY KEY,
  project_id  INTEGER NOT NULL REFERENCES projects(id),
  assignee_id INTEGER REFERENCES members(id),
  title       TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('todo', 'doing', 'review', 'done')),
  priority    INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 4),
  estimate_h  REAL,
  spent_h     REAL NOT NULL DEFAULT 0,
  due_on      TEXT
);
CREATE INDEX idx_tasks_project_status ON tasks(project_id, status);

INSERT INTO projects (id, name, status, starts, deadline) VALUES
  (1, 'Portal do Cliente', 'active', '2025-02-03', '2025-11-28'),
  (2, 'Migração de Dados', 'active', '2025-04-14', '2025-09-30'),
  (3, 'App Mobile', 'planned', '2026-01-12', NULL),
  (4, 'Observabilidade', 'done', '2024-08-05', '2025-01-31'),
  (5, 'Automação de Testes', 'paused', '2025-03-10', '2025-12-19');
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 18)
INSERT INTO members (id, name, role, email)
SELECT i, 'Integrante ' || printf('%02d', i),
  CASE i % 6 WHEN 0 THEN 'PO' WHEN 1 THEN 'QA' WHEN 2 THEN 'Designer' ELSE 'Dev' END,
  'integrante' || i || '@example.org'
FROM n;
INSERT INTO project_members (project_id, member_id, allocation)
SELECT p.id, m.id, 20 + ((p.id * m.id * 7) % 5) * 20
FROM projects p, members m WHERE (p.id + m.id) % 3 = 0;
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 320)
INSERT INTO tasks (id, project_id, assignee_id, title, status, priority, estimate_h, spent_h, due_on)
SELECT i, (i % 5) + 1,
  CASE WHEN i % 9 = 0 THEN NULL ELSE ((i * 5) % 18) + 1 END,
  'Tarefa ' || i,
  CASE (i * 3) % 7 WHEN 0 THEN 'todo' WHEN 1 THEN 'todo' WHEN 2 THEN 'doing' WHEN 3 THEN 'review' ELSE 'done' END,
  (i % 4) + 1,
  CASE WHEN i % 11 = 0 THEN NULL ELSE 2 + (i % 7) * 3 END,
  (i * 13) % 25,
  date('2025-03-01', '+' || ((i * 17) % 300) || ' days')
FROM n;

CREATE VIEW project_progress AS
SELECT p.name, COUNT(t.id) AS tasks, SUM(t.status = 'done') AS done,
  round(100.0 * SUM(t.status = 'done') / COUNT(t.id), 1) AS pct_done
FROM projects p LEFT JOIN tasks t ON t.project_id = p.id GROUP BY p.id;
`;

const INVENTORY = `
PRAGMA foreign_keys = ON;
CREATE TABLE suppliers (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  email   TEXT NOT NULL
);
CREATE TABLE warehouses (
  id   INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL
);
CREATE TABLE items (
  id            INTEGER PRIMARY KEY,
  sku           TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  supplier_id   INTEGER NOT NULL REFERENCES suppliers(id),
  unit_cost     REAL NOT NULL CHECK (unit_cost > 0),
  reorder_level INTEGER NOT NULL DEFAULT 10
);
CREATE TABLE stock (
  item_id      INTEGER NOT NULL REFERENCES items(id),
  warehouse_id INTEGER NOT NULL REFERENCES warehouses(id),
  quantity     INTEGER NOT NULL CHECK (quantity >= 0),
  PRIMARY KEY (item_id, warehouse_id)
);
CREATE TABLE movements (
  id           INTEGER PRIMARY KEY,
  item_id      INTEGER NOT NULL REFERENCES items(id),
  warehouse_id INTEGER NOT NULL REFERENCES warehouses(id),
  kind         TEXT NOT NULL CHECK (kind IN ('in', 'out', 'adjust')),
  quantity     INTEGER NOT NULL,
  moved_at     TEXT NOT NULL
);

INSERT INTO suppliers (id, name, country, email) VALUES
  (1, 'Fornecedor Norte (fictício)', 'BR', 'vendas@norte.example.net'),
  (2, 'Distribuidora Sul (fictícia)', 'BR', 'contato@sul.example.net'),
  (3, 'Global Parts (fictitious)', 'US', 'sales@globalparts.example.com'),
  (4, 'Insumos Leste (fictício)', 'BR', 'pedidos@leste.example.net');
INSERT INTO warehouses (id, code, city) VALUES (1, 'CD-01', 'Campinas'), (2, 'CD-02', 'Recife'), (3, 'CD-03', 'Curitiba');
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 80)
INSERT INTO items (id, sku, name, supplier_id, unit_cost, reorder_level)
SELECT i, 'SKU-' || printf('%05d', i * 37),
  CASE i % 8 WHEN 0 THEN 'Parafuso' WHEN 1 THEN 'Cabo' WHEN 2 THEN 'Sensor' WHEN 3 THEN 'Painel'
    WHEN 4 THEN 'Conector' WHEN 5 THEN 'Filtro' WHEN 6 THEN 'Bateria' ELSE 'Suporte' END || ' modelo ' || i,
  (i % 4) + 1, round(1.5 + ((i * 41) % 300) * 0.9, 2), 5 + (i % 6) * 5
FROM n;
INSERT INTO stock (item_id, warehouse_id, quantity)
SELECT i.id, w.id, (i.id * w.id * 13) % 120 FROM items i, warehouses w;
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 900)
INSERT INTO movements (id, item_id, warehouse_id, kind, quantity, moved_at)
SELECT i, ((i * 7) % 80) + 1, (i % 3) + 1,
  CASE WHEN i % 10 = 0 THEN 'adjust' WHEN i % 3 = 0 THEN 'in' ELSE 'out' END,
  CASE WHEN i % 10 = 0 THEN -((i % 4) + 1) WHEN i % 3 = 0 THEN 10 + (i % 40) ELSE -(1 + (i % 9)) END,
  datetime('2025-01-01 08:00', '+' || ((i * 389) % 525600) || ' minutes')
FROM n;

CREATE VIEW low_stock AS
SELECT i.sku, i.name, w.code AS warehouse, s.quantity, i.reorder_level
FROM stock s JOIN items i ON i.id = s.item_id JOIN warehouses w ON w.id = s.warehouse_id
WHERE s.quantity < i.reorder_level;
`;

export const SQL_SAMPLES: SqlSample[] = [
  {
    id: 'ecommerce',
    name: l('E-commerce', 'E-commerce'),
    description: l('Clientes, categorias, produtos, estoque, pedidos, itens e pagamentos.', 'Customers, categories, products, inventory, orders, items and payments.'),
    sql: () => SCHEMA_SQL + '\n' + seedSql(),
    query: `-- Faturamento por categoria (pedidos não cancelados)
SELECT c.name AS categoria, COUNT(DISTINCT o.id) AS pedidos, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS receita
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
JOIN categories c ON c.id = p.category_id
WHERE o.status <> 'cancelled'
GROUP BY c.name
HAVING receita > 0
ORDER BY receita DESC;`,
  },
  {
    id: 'hr',
    name: l('Recursos humanos', 'Human resources'),
    description: l('Departamentos, cargos, pessoas (com gestor), afastamentos e uma view de folha.', 'Departments, positions, people (with manager), time off and a payroll view.'),
    sql: () => HR,
    query: `-- Pessoas acima da média salarial do próprio departamento (subconsulta correlacionada)
SELECT e.name, d.name AS departamento, e.salary
FROM employees e
JOIN departments d ON d.id = e.department_id
WHERE e.active = 1
  AND e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.department_id = e.department_id)
ORDER BY d.name, e.salary DESC;`,
  },
  {
    id: 'finance',
    name: l('Sistema financeiro', 'Finance system'),
    description: l('Contas, categorias, 1.200 lançamentos de 2025, orçamentos mensais e saldo por mês.', 'Accounts, categories, 1,200 entries from 2025, monthly budgets and balance per month.'),
    sql: () => FINANCE,
    query: `-- Gasto x orçamento por mês (CTE)
WITH spent AS (
  SELECT category_id, strftime('%Y-%m', booked_at) AS month, -SUM(amount) AS total
  FROM transactions WHERE amount < 0 GROUP BY category_id, month
)
SELECT c.name, b.month, b.amount AS orcamento, ROUND(COALESCE(s.total, 0), 2) AS gasto
FROM budgets b
JOIN categories c ON c.id = b.category_id
LEFT JOIN spent s ON s.category_id = b.category_id AND s.month = b.month
WHERE b.month = '2025-06'
ORDER BY gasto DESC;`,
  },
  {
    id: 'projects',
    name: l('Gestão de projetos', 'Project management'),
    description: l('Projetos, integrantes, alocações e 320 tarefas com estimativas e prazos.', 'Projects, members, allocations and 320 tasks with estimates and due dates.'),
    sql: () => PROJECTS,
    query: `-- Horas por integrante e status, com ranking (função de janela)
SELECT m.name, t.status, SUM(t.spent_h) AS horas,
  RANK() OVER (PARTITION BY t.status ORDER BY SUM(t.spent_h) DESC) AS posicao
FROM tasks t
JOIN members m ON m.id = t.assignee_id
GROUP BY m.id, t.status
ORDER BY t.status, posicao
LIMIT 30;`,
  },
  {
    id: 'inventory',
    name: l('Controle de estoque', 'Inventory control'),
    description: l('Fornecedores, centros de distribuição, itens, saldo por local e 900 movimentações.', 'Suppliers, distribution centers, items, stock per location and 900 movements.'),
    sql: () => INVENTORY,
    query: `-- Itens abaixo do ponto de reposição e valor parado em estoque
SELECT ls.sku, ls.name, ls.warehouse, ls.quantity, ls.reorder_level
FROM low_stock ls
ORDER BY ls.quantity
LIMIT 20;`,
  },
];

export const EMPTY_QUERY = `CREATE TABLE notas (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  criada_em TEXT DEFAULT (date('now'))
);
INSERT INTO notas (titulo) VALUES ('Primeira nota'), ('Segunda nota');
SELECT * FROM notas;`;
