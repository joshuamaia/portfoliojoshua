/**
 * Banco fictício de e-commerce do SQL Playground.
 *
 * Todos os dados são inventados e gerados de forma determinística (mesma semente → mesmo banco),
 * para que os desafios tenham sempre o mesmo resultado esperado. Os e-mails usam o domínio
 * reservado example.com (RFC 2606) e as marcas dos produtos não existem.
 */

// #region snippet:schema
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE categories (
  id        INTEGER PRIMARY KEY,
  name      TEXT    NOT NULL UNIQUE,
  parent_id INTEGER REFERENCES categories(id)
);

CREATE TABLE customers (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  city       TEXT NOT NULL,
  state      TEXT NOT NULL,
  created_at TEXT NOT NULL            -- data ISO 8601 (YYYY-MM-DD)
);

CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  price       REAL    NOT NULL CHECK (price > 0),
  active      INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE inventory (
  product_id INTEGER PRIMARY KEY REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity >= 0),
  warehouse  TEXT    NOT NULL,
  updated_at TEXT    NOT NULL
);

CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date  TEXT    NOT NULL,
  status      TEXT    NOT NULL CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled'))
);

CREATE TABLE order_items (
  order_id   INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price REAL    NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payments (
  id       INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  method   TEXT    NOT NULL CHECK (method IN ('credit_card', 'pix', 'boleto')),
  amount   REAL    NOT NULL,
  status   TEXT    NOT NULL CHECK (status IN ('approved', 'refused', 'refunded')),
  paid_at  TEXT    NOT NULL
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_items_product   ON order_items(product_id);
CREATE INDEX idx_payments_order  ON payments(order_id);
`;
// #endregion

/** Gerador pseudoaleatório determinístico (mulberry32) */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATEGORIES: [number, string, number | null][] = [
  [1, 'Eletrônicos', null],
  [2, 'Smartphones', 1],
  [3, 'Notebooks', 1],
  [4, 'Games', 1],
  [5, 'Casa', null],
  [6, 'Cozinha', 5],
  [7, 'Livros', null],
  [8, 'Esportes', null],
];

/** [nome, categoria, preço, ativo] — marcas fictícias */
const PRODUCTS: [string, number, number, number][] = [
  ['Smartphone Aurora X1', 2, 1899.9, 1],
  ['Smartphone Aurora X2 Pro', 2, 3299, 1],
  ['Smartphone Lumo Lite', 2, 999.9, 1],
  ['Smartphone Lumo Max', 2, 2499, 0],
  ['Capa Protetora Aurora', 2, 59.9, 1],
  ['Notebook Vertex 14', 3, 4299, 1],
  ['Notebook Vertex 16 Studio', 3, 7899, 1],
  ['Notebook Pluma Air', 3, 3599.9, 1],
  ['Mouse sem fio Orbit', 3, 129.9, 1],
  ['Teclado Mecânico Orbit', 3, 349, 1],
  ['Console Nébula One', 4, 3999, 1],
  ['Controle Nébula', 4, 399.9, 1],
  ['Jogo Reino de Vidro', 4, 249.9, 1],
  ['Jogo Corrida Solar', 4, 199.9, 1],
  ['Headset Eco 7.1', 4, 459, 1],
  ['Luminária Halo', 5, 189.9, 1],
  ['Jogo de Cama Brisa', 5, 279, 1],
  ['Tapete Duna', 5, 349.9, 0],
  ['Organizador Cubo', 5, 89.9, 1],
  ['Panela de Pressão Ferro & Cia', 6, 219.9, 1],
  ['Air Fryer Crocante 4L', 6, 499, 1],
  ['Cafeteira Grão Fino', 6, 329.9, 1],
  ['Liquidificador Turbo 900', 6, 179.9, 1],
  ['Jogo de Facas Corte Fino', 6, 149.9, 1],
  ['Livro Algoritmos na Prática', 7, 119.9, 1],
  ['Livro Arquitetura Limpa de Sistemas', 7, 99.9, 1],
  ['Livro Bancos de Dados do Zero', 7, 89.9, 1],
  ['Livro Contos do Farol', 7, 49.9, 1],
  ['Livro Receitas da Vó Lia', 7, 69.9, 1],
  ['Bicicleta Trilha 29', 8, 2199, 1],
  ['Tênis Corrida Vento', 8, 399.9, 1],
  ['Bola Oficial Gol de Placa', 8, 149.9, 1],
  ['Garrafa Térmica Cume', 8, 89.9, 1],
  ['Tapete de Yoga Lótus', 8, 119.9, 1],
  ['Halteres Ajustáveis Forja', 8, 649, 1],
  ['Smartwatch Pulso S', 1, 899, 1],
  ['Fone Bluetooth Onda', 1, 249.9, 1],
  ['Carregador Rápido Volt', 1, 99.9, 1],
  ['Caixa de Som Trovão', 1, 549, 1],
  ['Câmera Instantânea Flash', 1, 699, 1],
];

const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabriela', 'Heitor', 'Isabela', 'João', 'Larissa', 'Marcos', 'Natália', 'Otávio', 'Paula', 'Rafael', 'Sofia', 'Tiago', 'Vanessa', 'Wagner'];
const LAST = ['Almeida', 'Barbosa', 'Cardoso', 'Duarte', 'Esteves', 'Freitas', 'Gomes', 'Honorato', 'Lima', 'Moraes', 'Nogueira', 'Pacheco', 'Queiroz', 'Ramos', 'Teixeira'];
const CITIES: [string, string][] = [
  ['São Paulo', 'SP'],
  ['Campinas', 'SP'],
  ['Rio de Janeiro', 'RJ'],
  ['Niterói', 'RJ'],
  ['Belo Horizonte', 'MG'],
  ['Curitiba', 'PR'],
  ['Porto Alegre', 'RS'],
  ['Recife', 'PE'],
  ['Salvador', 'BA'],
  ['Brasília', 'DF'],
];
const WAREHOUSES = ['CD-Sul', 'CD-Sudeste', 'CD-Nordeste'];

export const CUSTOMER_COUNT = 30;
export const ORDER_COUNT = 120;

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const pad = (n: number) => String(n).padStart(2, '0');
/** Dia do ano (1..365) de 2025 → 'YYYY-MM-DD' */
function dateOf(day: number): string {
  const d = new Date(Date.UTC(2025, 0, day));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
const money = (x: number) => Math.round(x * 100) / 100;

// #region snippet:seed
/**
 * Gera os INSERTs do banco a partir de uma semente fixa. Algumas lacunas são intencionais, para
 * que os exercícios façam sentido: clientes sem pedidos (LEFT JOIN), produtos nunca vendidos,
 * produtos sem linha de estoque, pedidos cancelados e pagamentos recusados.
 */
export function seedSql(seed = 2025): string {
  const r = rng(seed);
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const out: string[] = ['BEGIN;'];

  for (const [id, name, parent] of CATEGORIES) out.push(`INSERT INTO categories VALUES (${id}, ${q(name)}, ${parent ?? 'NULL'});`);

  PRODUCTS.forEach(([name, cat, price, active], i) => out.push(`INSERT INTO products VALUES (${i + 1}, ${q(name)}, ${cat}, ${price}, ${active});`));

  // Estoque: os produtos 18 e 40 ficam sem linha de estoque; alguns zerados
  PRODUCTS.forEach((_, i) => {
    const id = i + 1;
    if (id === 18 || id === 40) return;
    const qty = id % 9 === 0 ? 0 : Math.floor(r() * 120);
    out.push(`INSERT INTO inventory VALUES (${id}, ${qty}, ${q(pick(WAREHOUSES))}, ${q(dateOf(300 + Math.floor(r() * 60)))});`);
  });

  const used = new Set<string>();
  for (let id = 1; id <= CUSTOMER_COUNT; id++) {
    let first: string;
    let last: string;
    do {
      first = pick(FIRST);
      last = pick(LAST);
    } while (used.has(first + last));
    used.add(first + last);
    const [city, state] = pick(CITIES);
    const email = `${first}.${last}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() + '@example.com';
    out.push(`INSERT INTO customers VALUES (${id}, ${q(`${first} ${last}`)}, ${q(email)}, ${q(city)}, ${q(state)}, ${q(dateOf(1 + Math.floor(r() * 120)))});`);
  }

  // Pedidos: clientes 27..30 nunca compram; produtos 34, 39 e 40 nunca são vendidos
  const sellable = PRODUCTS.map((_, i) => i + 1).filter((id) => ![34, 39, 40].includes(id));
  let paymentId = 1;
  for (let id = 1; id <= ORDER_COUNT; id++) {
    const customer = 1 + Math.floor(Math.pow(r(), 1.6) * 26);
    const day = 121 + Math.floor((id / ORDER_COUNT) * 240) + Math.floor(r() * 4);
    const roll = r();
    const status = roll < 0.08 ? 'cancelled' : roll < 0.16 ? 'pending' : roll < 0.3 ? 'paid' : roll < 0.45 ? 'shipped' : 'delivered';
    out.push(`INSERT INTO orders VALUES (${id}, ${customer}, ${q(dateOf(day))}, ${q(status)});`);

    const lines = 1 + Math.floor(r() * 4);
    const chosen = new Set<number>();
    let total = 0;
    while (chosen.size < lines) chosen.add(pick(sellable));
    for (const pid of chosen) {
      const qty = 1 + Math.floor(Math.pow(r(), 3) * 4);
      // Preço praticado: o de tabela ou com 10% de desconto promocional
      const unit = money(PRODUCTS[pid - 1][2] * (r() < 0.2 ? 0.9 : 1));
      total += unit * qty;
      out.push(`INSERT INTO order_items VALUES (${id}, ${pid}, ${qty}, ${unit});`);
    }
    total = money(total);

    const method = pick(['credit_card', 'credit_card', 'pix', 'pix', 'boleto'] as const);
    if (status === 'pending') {
      if (r() < 0.4) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'refused', ${q(dateOf(day))});`);
    } else if (status === 'cancelled') {
      if (r() < 0.5) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'refunded', ${q(dateOf(day + 1))});`);
    } else {
      if (r() < 0.15) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, 'credit_card', ${total}, 'refused', ${q(dateOf(day))});`);
      out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'approved', ${q(dateOf(day + (method === 'boleto' ? 2 : 0)))});`);
    }
  }
  out.push('COMMIT;');
  return out.join('\n');
}
// #endregion

/** Relações (FK) do modelo, para o diagrama do explorador */
export const TABLE_ORDER = ['customers', 'orders', 'order_items', 'products', 'categories', 'inventory', 'payments'] as const;
