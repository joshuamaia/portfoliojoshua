var G=`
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
`;function h(E){let o=E>>>0;return()=>{o=o+1831565813>>>0;let r=o;return r=Math.imul(r^r>>>15,r|1),r^=r+Math.imul(r^r>>>7,r|61),((r^r>>>14)>>>0)/4294967296}}var U=[[1,`Eletrônicos`,null],[2,`Smartphones`,1],[3,`Notebooks`,1],[4,`Games`,1],[5,`Casa`,null],[6,`Cozinha`,5],[7,`Livros`,null],[8,`Esportes`,null]];var u=[[`Smartphone Aurora X1`,2,1899.9,1],[`Smartphone Aurora X2 Pro`,2,3299,1],[`Smartphone Lumo Lite`,2,999.9,1],[`Smartphone Lumo Max`,2,2499,0],[`Capa Protetora Aurora`,2,59.9,1],[`Notebook Vertex 14`,3,4299,1],[`Notebook Vertex 16 Studio`,3,7899,1],[`Notebook Pluma Air`,3,3599.9,1],[`Mouse sem fio Orbit`,3,129.9,1],[`Teclado Mecânico Orbit`,3,349,1],[`Console Nébula One`,4,3999,1],[`Controle Nébula`,4,399.9,1],[`Jogo Reino de Vidro`,4,249.9,1],[`Jogo Corrida Solar`,4,199.9,1],[`Headset Eco 7.1`,4,459,1],[`Luminária Halo`,5,189.9,1],[`Jogo de Cama Brisa`,5,279,1],[`Tapete Duna`,5,349.9,0],[`Organizador Cubo`,5,89.9,1],[`Panela de Pressão Ferro & Cia`,6,219.9,1],[`Air Fryer Crocante 4L`,6,499,1],[`Cafeteira Grão Fino`,6,329.9,1],[`Liquidificador Turbo 900`,6,179.9,1],[`Jogo de Facas Corte Fino`,6,149.9,1],[`Livro Algoritmos na Prática`,7,119.9,1],[`Livro Arquitetura Limpa de Sistemas`,7,99.9,1],[`Livro Bancos de Dados do Zero`,7,89.9,1],[`Livro Contos do Farol`,7,49.9,1],[`Livro Receitas da Vó Lia`,7,69.9,1],[`Bicicleta Trilha 29`,8,2199,1],[`Tênis Corrida Vento`,8,399.9,1],[`Bola Oficial Gol de Placa`,8,149.9,1],[`Garrafa Térmica Cume`,8,89.9,1],[`Tapete de Yoga Lótus`,8,119.9,1],[`Halteres Ajustáveis Forja`,8,649,1],[`Smartwatch Pulso S`,1,899,1],[`Fone Bluetooth Onda`,1,249.9,1],[`Carregador Rápido Volt`,1,99.9,1],[`Caixa de Som Trovão`,1,549,1],[`Câmera Instantânea Flash`,1,699,1]];var f=[`Ana`,`Bruno`,`Carla`,`Diego`,`Elisa`,`Felipe`,`Gabriela`,`Heitor`,`Isabela`,`João`,`Larissa`,`Marcos`,`Natália`,`Otávio`,`Paula`,`Rafael`,`Sofia`,`Tiago`,`Vanessa`,`Wagner`];var _=[`Almeida`,`Barbosa`,`Cardoso`,`Duarte`,`Esteves`,`Freitas`,`Gomes`,`Honorato`,`Lima`,`Moraes`,`Nogueira`,`Pacheco`,`Queiroz`,`Ramos`,`Teixeira`];var M=[[`São Paulo`,`SP`],[`Campinas`,`SP`],[`Rio de Janeiro`,`RJ`],[`Niterói`,`RJ`],[`Belo Horizonte`,`MG`],[`Curitiba`,`PR`],[`Porto Alegre`,`RS`],[`Recife`,`PE`],[`Salvador`,`BA`],[`Brasília`,`DF`]];var g=[`CD-Sul`,`CD-Sudeste`,`CD-Nordeste`];var y=30;var I=120;var a=E=>`'${E.replace(/'/g,`''`)}'`;var A=E=>String(E).padStart(2,`0`);function N(E){let o=new Date(Date.UTC(2025,0,E));return`${o.getUTCFullYear()}-${A(o.getUTCMonth()+1)}-${A(o.getUTCDate())}`}var O=E=>Math.round(E*100)/100;function P(E=2025){let o=h(E),r=e=>e[Math.floor(o()*e.length)],s=[`BEGIN;`];for(let[e,i,t]of U)s.push(`INSERT INTO categories VALUES (${e}, ${a(i)}, ${t??`NULL`});`);u.forEach(([e,i,t,d],n)=>s.push(`INSERT INTO products VALUES (${n+1}, ${a(e)}, ${i}, ${t}, ${d});`)),u.forEach((e,i)=>{let t=i+1;if(t===18||t===40)return;let d=t%9===0?0:Math.floor(o()*120);s.push(`INSERT INTO inventory VALUES (${t}, ${d}, ${a(r(g))}, ${a(N(300+Math.floor(o()*60)))});`)});let p=new Set;for(let e=1;e<=y;e++){let i,t;do i=r(f),t=r(_);while(p.has(i+t));p.add(i+t);let[d,n]=r(M),L=`${i}.${t}`.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase()+`@example.com`;s.push(`INSERT INTO customers VALUES (${e}, ${a(`${i} ${t}`)}, ${a(L)}, ${a(d)}, ${a(n)}, ${a(N(1+Math.floor(o()*120)))});`)}let $=u.map((e,i)=>i+1).filter(e=>![34,39,40].includes(e)),c=1;for(let e=1;e<=I;e++){let i=1+Math.floor(Math.pow(o(),1.6)*26),t=121+Math.floor(e/I*240)+Math.floor(o()*4),d=o(),n=d<.08?`cancelled`:d<.16?`pending`:d<.3?`paid`:d<.45?`shipped`:`delivered`;s.push(`INSERT INTO orders VALUES (${e}, ${i}, ${a(N(t))}, ${a(n)});`);let L=1+Math.floor(o()*4),R=new Set,T=0;for(;R.size<L;)R.add(r($));for(let C of R){let m=1+Math.floor(Math.pow(o(),3)*4),S=O(u[C-1][2]*(o()<.2?.9:1));T+=S*m,s.push(`INSERT INTO order_items VALUES (${e}, ${C}, ${m}, ${S});`)}T=O(T);let l=r([`credit_card`,`credit_card`,`pix`,`pix`,`boleto`]);n===`pending`?o()<.4&&s.push(`INSERT INTO payments VALUES (${c++}, ${e}, ${a(l)}, ${T}, 'refused', ${a(N(t))});`):n===`cancelled`?o()<.5&&s.push(`INSERT INTO payments VALUES (${c++}, ${e}, ${a(l)}, ${T}, 'refunded', ${a(N(t+1))});`):(o()<.15&&s.push(`INSERT INTO payments VALUES (${c++}, ${e}, 'credit_card', ${T}, 'refused', ${a(N(t))});`),s.push(`INSERT INTO payments VALUES (${c++}, ${e}, ${a(l)}, ${T}, 'approved', ${a(N(t+(l===`boleto`?2:0)))});`))}return s.push(`COMMIT;`),s.join(`
`)}var F=[`customers`,`orders`,`order_items`,`products`,`categories`,`inventory`,`payments`];export{G as n,P as r,F as t};