import { generateCnpj, generateCpf } from './br-docs';
import { JsonValue } from './json';
import { Rng, seededRng, uuidV4 } from './random';

/**
 * Gerador de massas de dados fictícios, reproduzível por semente. Sem bibliotecas externas: listas
 * curtas de nomes comuns, cidades e palavras bastam para dados de teste, e o código cabe no chunk da
 * ferramenta. Cada campo usa o próprio gerador (semente/entidade/campo), então mudar um campo não
 * altera os valores dos outros.
 */

export type FieldType =
  | 'sequence'
  | 'uuid'
  | 'code'
  | 'firstName'
  | 'lastName'
  | 'fullName'
  | 'email'
  | 'phone'
  | 'street'
  | 'city'
  | 'state'
  | 'country'
  | 'cep'
  | 'cpf'
  | 'cnpj'
  | 'company'
  | 'product'
  | 'date'
  | 'time'
  | 'datetime'
  | 'int'
  | 'decimal'
  | 'money'
  | 'boolean'
  | 'enum'
  | 'text'
  | 'fixed'
  | 'ref';

export const FIELD_TYPES: FieldType[] = [
  'sequence', 'uuid', 'code', 'firstName', 'lastName', 'fullName', 'email', 'phone', 'street', 'city', 'state', 'country', 'cep', 'cpf', 'cnpj',
  'company', 'product', 'date', 'time', 'datetime', 'int', 'decimal', 'money', 'boolean', 'enum', 'text', 'fixed', 'ref',
];

export interface FieldDef {
  name: string;
  type: FieldType;
  /** Números, datas (AAAA-MM-DD), tamanho do texto (palavras), início da sequência */
  min?: string;
  max?: string;
  decimals?: number;
  /** Probabilidade (0–1) de null */
  nullProb?: number;
  /** Probabilidade (0–1) de o campo não aparecer no registro */
  optionalProb?: number;
  unique?: boolean;
  /** enum: valores permitidos; outros tipos: se informado, sorteia só entre eles */
  values?: string[];
  /** fixed: valor; code: padrão (# = dígito, A = letra, * = alfanumérico, \ = literal) */
  value?: string;
  /** ref: "entidade.campo" */
  ref?: string;
  /** cnpj: padrão alfanumérico */
  alphanumeric?: boolean;
  /** cpf/cnpj/cep/phone: com máscara */
  formatted?: boolean;
  /** Relacionado ao campo "name"/"email": usa o nome completo do mesmo registro */
  linked?: boolean;
}

export interface EntityDef {
  name: string;
  count: number;
  fields: FieldDef[];
}

export interface DataSchema {
  locale: 'pt-BR' | 'en';
  entities: EntityDef[];
}

export const MAX_RECORDS_PER_ENTITY = 100_000;
export const MAX_TOTAL_RECORDS = 250_000;
export const MAX_UNIQUE_ATTEMPTS = 50;

// ---------- Dicionários (dados genéricos, sem pessoas reais) ----------

const PT_FIRST = ['Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Larissa', 'Lucas', 'Mariana', 'Mateus', 'Natália', 'Otávio', 'Paula', 'Rafael', 'Sofia', 'Thiago', 'Valéria', 'Vinícius', 'Yasmin', 'Caio', 'Beatriz', 'Diego', 'Fernanda', 'Gustavo', 'Helena', 'Igor', 'Júlia', 'Leonardo', 'Manuela', 'Nicolas', 'Olívia', 'Pedro', 'Renata', 'Samuel', 'Tatiana', 'Vitor'];
const PT_LAST = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes', 'Soares', 'Fernandes', 'Vieira', 'Barbosa', 'Rocha', 'Dias', 'Nascimento', 'Andrade', 'Moreira', 'Nunes', 'Marques', 'Machado', 'Mendes', 'Freitas', 'Cardoso', 'Ramos', 'Teixeira', 'Araújo', 'Correia'];
const EN_FIRST = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'David', 'Elizabeth', 'William', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Daniel', 'Karen', 'Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Ethan', 'Mia', 'Lucas', 'Amelia', 'Mason'];
const EN_LAST = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'Allen', 'King'];
const BR_CITIES: [string, string, string][] = [
  ['São Paulo', 'SP', '11'], ['Campinas', 'SP', '19'], ['Santos', 'SP', '13'], ['Rio de Janeiro', 'RJ', '21'], ['Niterói', 'RJ', '21'], ['Belo Horizonte', 'MG', '31'],
  ['Uberlândia', 'MG', '34'], ['Vitória', 'ES', '27'], ['Curitiba', 'PR', '41'], ['Londrina', 'PR', '43'], ['Florianópolis', 'SC', '48'], ['Joinville', 'SC', '47'],
  ['Porto Alegre', 'RS', '51'], ['Caxias do Sul', 'RS', '54'], ['Salvador', 'BA', '71'], ['Recife', 'PE', '81'], ['Fortaleza', 'CE', '85'], ['Natal', 'RN', '84'],
  ['João Pessoa', 'PB', '83'], ['Maceió', 'AL', '82'], ['Aracaju', 'SE', '79'], ['Teresina', 'PI', '86'], ['São Luís', 'MA', '98'], ['Belém', 'PA', '91'],
  ['Manaus', 'AM', '92'], ['Goiânia', 'GO', '62'], ['Brasília', 'DF', '61'], ['Cuiabá', 'MT', '65'], ['Campo Grande', 'MS', '67'], ['Palmas', 'TO', '63'],
];
const US_CITIES: [string, string][] = [['Springfield', 'IL'], ['Portland', 'OR'], ['Austin', 'TX'], ['Denver', 'CO'], ['Madison', 'WI'], ['Raleigh', 'NC'], ['Boise', 'ID'], ['Columbus', 'OH'], ['Albany', 'NY'], ['Salem', 'MA'], ['Phoenix', 'AZ'], ['Richmond', 'VA']];
const PT_STREETS = ['Rua das Flores', 'Avenida Brasil', 'Rua da Paz', 'Rua Sete de Setembro', 'Avenida Central', 'Rua dos Ipês', 'Travessa do Comércio', 'Rua São José', 'Avenida das Nações', 'Rua do Sol', 'Alameda dos Anjos', 'Rua Quinze de Novembro'];
const EN_STREETS = ['Main Street', 'Oak Avenue', 'Maple Drive', 'Cedar Lane', 'Park Road', 'Elm Street', 'Lake View', 'Hill Street', 'River Road', 'Pine Court'];
const COUNTRIES_PT = ['Brasil', 'Portugal', 'Argentina', 'Chile', 'Uruguai', 'México', 'Estados Unidos', 'Canadá', 'Alemanha', 'França', 'Espanha', 'Itália', 'Japão', 'Austrália'];
const COUNTRIES_EN = ['Brazil', 'Portugal', 'Argentina', 'Chile', 'Uruguay', 'Mexico', 'United States', 'Canada', 'Germany', 'France', 'Spain', 'Italy', 'Japan', 'Australia'];
const PRODUCT_NOUNS_PT = ['Caneta', 'Caderno', 'Mochila', 'Cadeira', 'Mesa', 'Luminária', 'Garrafa', 'Fone de ouvido', 'Teclado', 'Mouse', 'Monitor', 'Camiseta', 'Tênis', 'Relógio', 'Caneca', 'Panela', 'Livro', 'Agenda'];
const PRODUCT_ADJ_PT = ['Clássica', 'Premium', 'Compacta', 'Ergonômica', 'Sem fio', 'Básica', 'Esportiva', 'Térmica', 'Profissional', 'Infantil', 'Eco'];
const PRODUCT_NOUNS_EN = ['Pen', 'Notebook', 'Backpack', 'Chair', 'Desk', 'Lamp', 'Bottle', 'Headphones', 'Keyboard', 'Mouse', 'Monitor', 'T-shirt', 'Sneakers', 'Watch', 'Mug', 'Pan', 'Book'];
const PRODUCT_ADJ_EN = ['Classic', 'Premium', 'Compact', 'Ergonomic', 'Wireless', 'Basic', 'Sport', 'Thermal', 'Pro', 'Kids', 'Eco'];
const COMPANY_PREFIX = ['Alfa', 'Nova', 'Prisma', 'Horizonte', 'Vértice', 'Atlas', 'Delta', 'Órbita', 'Lumen', 'Boreal', 'Cobalto', 'Sigma', 'Aurora', 'Vetor'];
const COMPANY_KIND_PT = ['Tecnologia', 'Logística', 'Alimentos', 'Serviços', 'Comércio', 'Engenharia', 'Consultoria', 'Distribuidora'];
const COMPANY_SUFFIX_PT = ['Ltda.', 'S.A.', 'ME', 'EIRELI'];
const COMPANY_KIND_EN = ['Technologies', 'Logistics', 'Foods', 'Services', 'Trading', 'Engineering', 'Consulting', 'Supply'];
const COMPANY_SUFFIX_EN = ['Inc.', 'LLC', 'Corp.', 'Ltd.'];
const WORDS_PT = 'sistema dados pedido cliente entrega prazo valor processo equipe projeto relatório serviço produto estoque pagamento cadastro análise contrato revisão versão tarefa integração ambiente teste resultado registro consulta acesso padrão regra ajuste'.split(' ');
const WORDS_EN = 'system data order customer delivery deadline value process team project report service product stock payment record analysis contract review version task integration environment test result query access pattern rule update'.split(' ');
const EMAIL_DOMAINS = ['example.com', 'example.org', 'example.net'];

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
const pad = (n: number, w: number) => String(n).padStart(w, '0');

function parseDay(s: string | undefined, fallback: number): number {
  const m = s && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : fallback;
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

// ---------- Validação do schema ----------

export type SchemaIssue =
  | { code: 'entity-name' | 'entity-dup'; entity: string }
  | { code: 'count'; entity: string; max: number }
  | { code: 'total'; max: number }
  | { code: 'field-name' | 'field-dup'; entity: string; field: string }
  | { code: 'ref-missing' | 'ref-self-cycle'; entity: string; field: string; ref: string }
  | { code: 'cycle'; entities: string }
  | { code: 'enum-empty' | 'range'; entity: string; field: string }
  | { code: 'unique-impossible'; entity: string; field: string; possible: number };

const NAME_RE = /^[A-Za-z_][\w]{0,62}$/;

/** Ordem de geração (pais antes dos filhos) ou problemas que impedem gerar */
export function planSchema(s: DataSchema): { order: EntityDef[]; issues: SchemaIssue[] } {
  const issues: SchemaIssue[] = [];
  const byName = new Map<string, EntityDef>();
  let total = 0;
  for (const e of s.entities) {
    if (!NAME_RE.test(e.name)) issues.push({ code: 'entity-name', entity: e.name });
    if (byName.has(e.name)) issues.push({ code: 'entity-dup', entity: e.name });
    byName.set(e.name, e);
    if (!Number.isInteger(e.count) || e.count < 0 || e.count > MAX_RECORDS_PER_ENTITY) issues.push({ code: 'count', entity: e.name, max: MAX_RECORDS_PER_ENTITY });
    total += Math.max(0, e.count || 0);
    const seen = new Set<string>();
    for (const f of e.fields) {
      if (!NAME_RE.test(f.name)) issues.push({ code: 'field-name', entity: e.name, field: f.name });
      if (seen.has(f.name)) issues.push({ code: 'field-dup', entity: e.name, field: f.name });
      seen.add(f.name);
      if (f.type === 'enum' && !(f.values ?? []).filter(Boolean).length) issues.push({ code: 'enum-empty', entity: e.name, field: f.name });
      if ((f.type === 'int' || f.type === 'decimal' || f.type === 'money') && f.min !== undefined && f.max !== undefined && Number(f.min) > Number(f.max)) issues.push({ code: 'range', entity: e.name, field: f.name });
      if ((f.type === 'date' || f.type === 'datetime') && f.min && f.max && parseDay(f.min, 0) > parseDay(f.max, 0)) issues.push({ code: 'range', entity: e.name, field: f.name });
      if (f.unique) {
        const possible = possibleValues(f);
        if (possible !== null && possible < e.count) issues.push({ code: 'unique-impossible', entity: e.name, field: f.name, possible });
      }
    }
  }
  if (total > MAX_TOTAL_RECORDS) issues.push({ code: 'total', max: MAX_TOTAL_RECORDS });
  // referências
  const deps = new Map<string, Set<string>>();
  for (const e of s.entities) {
    const d = new Set<string>();
    for (const f of e.fields) {
      if (f.type !== 'ref') continue;
      const [ent, field] = (f.ref ?? '').split('.');
      const target = byName.get(ent);
      if (!target || !target.fields.some((x) => x.name === field)) issues.push({ code: 'ref-missing', entity: e.name, field: f.name, ref: f.ref ?? '' });
      else if (ent === e.name) issues.push({ code: 'ref-self-cycle', entity: e.name, field: f.name, ref: f.ref ?? '' });
      else d.add(ent);
    }
    deps.set(e.name, d);
  }
  // ordenação topológica (Kahn)
  const order: EntityDef[] = [];
  const done = new Set<string>();
  let progressed = true;
  while (order.length < s.entities.length && progressed) {
    progressed = false;
    for (const e of s.entities) {
      if (done.has(e.name)) continue;
      if ([...(deps.get(e.name) ?? [])].every((d) => done.has(d))) {
        order.push(e);
        done.add(e.name);
        progressed = true;
      }
    }
  }
  if (order.length < s.entities.length) issues.push({ code: 'cycle', entities: s.entities.filter((e) => !done.has(e.name)).map((e) => e.name).join(', ') });
  return { order, issues };
}

/** Quantidade de valores distintos possíveis (null = muitos) */
export function possibleValues(f: FieldDef): number | null {
  if (f.values?.filter(Boolean).length && f.type !== 'ref') return f.values.filter(Boolean).length;
  switch (f.type) {
    case 'boolean':
      return 2;
    case 'fixed':
      return 1;
    case 'int': {
      const lo = Math.ceil(Number(f.min ?? 0));
      const hi = Math.floor(Number(f.max ?? 1000));
      return Math.max(0, hi - lo + 1);
    }
    case 'date': {
      const lo = parseDay(f.min, Date.UTC(2020, 0, 1));
      const hi = parseDay(f.max, Date.UTC(2026, 11, 31));
      return Math.max(0, Math.floor((hi - lo) / 86_400_000) + 1);
    }
    case 'state':
      return 27;
    default:
      return null;
  }
}

// ---------- Geração ----------

interface Ctx {
  rng: Rng;
  locale: 'pt-BR' | 'en';
  index: number;
  /** Valores já gerados no registro (para campos ligados, ex.: e-mail a partir do nome) */
  row: Record<string, JsonValue>;
  pools: Map<string, JsonValue[]>;
}

function person(ctx: Ctx): { first: string; last: string } {
  const pt = ctx.locale === 'pt-BR';
  return { first: ctx.rng.pick(pt ? PT_FIRST : EN_FIRST), last: pt ? `${ctx.rng.pick(PT_LAST)} ${ctx.rng.pick(PT_LAST)}` : ctx.rng.pick(EN_LAST) };
}

function fromPattern(pattern: string, rng: Rng): string {
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const AN = '0123456789' + L;
  // Barra invertida escapa o próximo caractere (ex.: \A = letra A literal)
  return pattern.replace(/\\(.)|[#A*]/g, (c, lit: string | undefined) => (lit !== undefined ? lit : c === '#' ? String(rng.int(0, 9)) : c === 'A' ? L[rng.int(0, 25)] : AN[rng.int(0, 35)]));
}

function genValue(f: FieldDef, ctx: Ctx): JsonValue {
  const { rng } = ctx;
  const pt = ctx.locale === 'pt-BR';
  const allowed = f.values?.map((v) => v.trim()).filter(Boolean) ?? [];
  if (allowed.length && f.type !== 'ref' && f.type !== 'fixed') {
    const v = rng.pick(allowed);
    if (f.type === 'int' || f.type === 'decimal' || f.type === 'money') return Number.isFinite(Number(v)) ? Number(v) : v;
    if (f.type === 'boolean') return v === 'true';
    return v;
  }
  switch (f.type) {
    case 'sequence':
      return Number(f.min ?? 1) + ctx.index;
    case 'uuid':
      return uuidV4(rng);
    case 'code':
      return fromPattern(f.value || 'ID-#####', rng);
    case 'firstName':
      return person(ctx).first;
    case 'lastName':
      return person(ctx).last;
    case 'fullName': {
      const p = person(ctx);
      return `${p.first} ${p.last}`;
    }
    case 'email': {
      // ligado: deriva do nome completo/primeiro nome do mesmo registro, se houver
      const named = Object.values(ctx.row).find((v) => typeof v === 'string' && /^[\p{L}]+(?: [\p{L}]+)+$/u.test(v)) as string | undefined;
      const base = f.linked && named ? slug(named) : (() => {
        const p = person(ctx);
        return slug(`${p.first} ${p.last.split(' ')[0]}`);
      })();
      return `${base}${rng.int(1, 999)}@${rng.pick(EMAIL_DOMAINS)}`;
    }
    case 'phone': {
      if (!pt) return `+1 555-01${pad(rng.int(0, 99), 2)}`; // 555-0100–0199: faixa reservada para ficção
      const ddd = rng.pick(BR_CITIES)[2];
      const n = `9${pad(rng.int(0, 9999), 4)}${pad(rng.int(0, 9999), 4)}`;
      return f.formatted === false ? `${ddd}${n}` : `(${ddd}) ${n.slice(0, 5)}-${n.slice(5)}`;
    }
    case 'street':
      return pt ? `${rng.pick(PT_STREETS)}, ${rng.int(1, 3999)}` : `${rng.int(1, 9999)} ${rng.pick(EN_STREETS)}`;
    case 'city':
      return pt ? rng.pick(BR_CITIES)[0] : rng.pick(US_CITIES)[0];
    case 'state':
      return pt ? rng.pick(BR_CITIES)[1] : rng.pick(US_CITIES)[1];
    case 'country':
      return rng.pick(pt ? COUNTRIES_PT : COUNTRIES_EN);
    case 'cep': {
      const d = pad(rng.int(1_000_000, 99_999_999), 8);
      return f.formatted === false ? d : `${d.slice(0, 5)}-${d.slice(5)}`;
    }
    case 'cpf':
      return generateCpf(rng, f.formatted !== false);
    case 'cnpj':
      return generateCnpj(rng, { alphanumeric: !!f.alphanumeric, formatted: f.formatted !== false });
    case 'company':
      return pt
        ? `${rng.pick(COMPANY_PREFIX)} ${rng.pick(COMPANY_KIND_PT)} ${rng.pick(COMPANY_SUFFIX_PT)}`
        : `${rng.pick(COMPANY_PREFIX)} ${rng.pick(COMPANY_KIND_EN)} ${rng.pick(COMPANY_SUFFIX_EN)}`;
    case 'product':
      return pt ? `${rng.pick(PRODUCT_NOUNS_PT)} ${rng.pick(PRODUCT_ADJ_PT)}` : `${rng.pick(PRODUCT_ADJ_EN)} ${rng.pick(PRODUCT_NOUNS_EN)}`;
    case 'date':
    case 'datetime': {
      const lo = parseDay(f.min, Date.UTC(2020, 0, 1));
      const hi = parseDay(f.max, Date.UTC(2026, 11, 31));
      const days = Math.max(0, Math.floor((hi - lo) / 86_400_000));
      const day = lo + rng.int(0, days) * 86_400_000;
      if (f.type === 'date') return isoDay(day);
      return new Date(day + rng.int(0, 86_399) * 1000).toISOString().replace('.000Z', 'Z');
    }
    case 'time':
      return `${pad(rng.int(0, 23), 2)}:${pad(rng.int(0, 59), 2)}:${pad(rng.int(0, 59), 2)}`;
    case 'int': {
      const lo = Math.ceil(Number(f.min ?? 0));
      const hi = Math.floor(Number(f.max ?? 1000));
      return rng.int(lo, Math.max(lo, hi));
    }
    case 'decimal':
    case 'money': {
      const lo = Number(f.min ?? 0);
      const hi = Number(f.max ?? (f.type === 'money' ? 1000 : 100));
      const dec = f.type === 'money' ? 2 : Math.min(10, Math.max(0, f.decimals ?? 2));
      const scale = 10 ** dec;
      const n = Math.round((lo + rng.next() * (Math.max(lo, hi) - lo)) * scale) / scale;
      return Math.min(Math.max(n, lo), Math.max(lo, hi));
    }
    case 'boolean':
      return rng.bool();
    case 'enum':
      return rng.pick(allowed.length ? allowed : ['']);
    case 'text': {
      const lo = Math.max(1, Math.floor(Number(f.min ?? 4)));
      const hi = Math.max(lo, Math.floor(Number(f.max ?? 12)));
      const words = Array.from({ length: rng.int(lo, hi) }, () => rng.pick(pt ? WORDS_PT : WORDS_EN));
      const s = words.join(' ');
      return s[0].toUpperCase() + s.slice(1) + '.';
    }
    case 'fixed': {
      const v = f.value ?? '';
      if (v === 'null') return null;
      if (v === 'true' || v === 'false') return v === 'true';
      return /^-?\d+(?:\.\d+)?$/.test(v) && Math.abs(Number(v)) <= Number.MAX_SAFE_INTEGER ? Number(v) : v;
    }
    case 'ref': {
      const pool = ctx.pools.get(f.ref ?? '') ?? [];
      return pool.length ? rng.pick(pool) : null;
    }
  }
}

export interface FieldStats {
  name: string;
  type: FieldType;
  nulls: number;
  missing: number;
  distinct: number;
  min: string | null;
  max: string | null;
}

export interface EntityResult {
  name: string;
  records: Record<string, JsonValue>[];
  stats: FieldStats[];
}

export type GenerateResult = { ok: true; entities: EntityResult[]; ms: number; seed: string } | { ok: false; issues: SchemaIssue[]; uniqueFailed?: { entity: string; field: string; at: number } };

/**
 * Gera todas as entidades. onProgress recebe a fração concluída; shouldStop interrompe (worker).
 * Integridade referencial: campos ref só recebem valores já gerados na entidade de destino.
 */
export function generate(schema: DataSchema, seed: string, onProgress?: (fraction: number) => void): GenerateResult {
  const t0 = performance.now();
  const { order, issues } = planSchema(schema);
  if (issues.length) return { ok: false, issues };
  const total = order.reduce((s, e) => s + e.count, 0) || 1;
  let done = 0;
  const pools = new Map<string, JsonValue[]>();
  const results = new Map<string, EntityResult>();
  for (const e of order) {
    const records: Record<string, JsonValue>[] = [];
    const rngs = e.fields.map((f) => seededRng(`${seed}/${e.name}/${f.name}`));
    const extra = e.fields.map((f) => seededRng(`${seed}/${e.name}/${f.name}/null`));
    const uniques = e.fields.map((f) => (f.unique ? new Set<string>() : null));
    for (let i = 0; i < e.count; i++) {
      const row: Record<string, JsonValue> = {};
      for (let k = 0; k < e.fields.length; k++) {
        const f = e.fields[k];
        const x = extra[k];
        if (f.optionalProb && x.next() < f.optionalProb) continue;
        if (f.nullProb && x.next() < f.nullProb) {
          Object.defineProperty(row, f.name, { value: null, enumerable: true, writable: true, configurable: true });
          continue;
        }
        const ctx: Ctx = { rng: rngs[k], locale: schema.locale, index: i, row, pools };
        let v = genValue(f, ctx);
        const set = uniques[k];
        if (set) {
          let tries = 0;
          while (set.has(JSON.stringify(v))) {
            if (++tries > MAX_UNIQUE_ATTEMPTS) return { ok: false, issues: [], uniqueFailed: { entity: e.name, field: f.name, at: i } };
            v = genValue(f, ctx);
          }
          set.add(JSON.stringify(v));
        }
        Object.defineProperty(row, f.name, { value: v, enumerable: true, writable: true, configurable: true });
      }
      records.push(row);
      done++;
      if (onProgress && (done & 1023) === 0) onProgress(done / total);
    }
    // valores disponíveis para referências a esta entidade
    for (const f of e.fields) pools.set(`${e.name}.${f.name}`, records.map((r) => r[f.name]).filter((v): v is JsonValue => v !== null && v !== undefined));
    results.set(e.name, { name: e.name, records, stats: fieldStats(e, records) });
  }
  onProgress?.(1);
  // devolve na ordem do schema (não na de geração)
  return { ok: true, entities: schema.entities.map((e) => results.get(e.name)!), ms: performance.now() - t0, seed };
}

export function fieldStats(e: EntityDef, records: Record<string, JsonValue>[]): FieldStats[] {
  return e.fields.map((f) => {
    let nulls = 0;
    let missing = 0;
    const distinct = new Set<string>();
    let min: JsonValue | undefined;
    let max: JsonValue | undefined;
    for (const r of records) {
      if (!Object.prototype.hasOwnProperty.call(r, f.name)) {
        missing++;
        continue;
      }
      const v = r[f.name];
      if (v === null) {
        nulls++;
        continue;
      }
      if (distinct.size < 1_000_000) distinct.add(JSON.stringify(v));
      if (typeof v === 'number' || typeof v === 'string') {
        if (min === undefined || v < (min as number | string)) min = v;
        if (max === undefined || v > (max as number | string)) max = v;
      }
    }
    const show = (v: JsonValue | undefined) => (v === undefined ? null : String(v).slice(0, 40));
    const ordered = ['int', 'decimal', 'money', 'date', 'datetime', 'time', 'sequence'].includes(f.type);
    return { name: f.name, type: f.type, nulls, missing, distinct: distinct.size, min: ordered ? show(min) : null, max: ordered ? show(max) : null };
  });
}

/** Verifica que toda referência aponta para um valor existente (usado nos testes e na interface) */
export function checkIntegrity(schema: DataSchema, entities: EntityResult[]): { field: string; broken: number }[] {
  const byName = new Map(entities.map((e) => [e.name, e]));
  const out: { field: string; broken: number }[] = [];
  for (const e of schema.entities)
    for (const f of e.fields) {
      if (f.type !== 'ref') continue;
      const [ent, field] = (f.ref ?? '').split('.');
      const valid = new Set((byName.get(ent)?.records ?? []).map((r) => JSON.stringify(r[field])));
      const broken = (byName.get(e.name)?.records ?? []).filter((r) => r[f.name] !== null && r[f.name] !== undefined && !valid.has(JSON.stringify(r[f.name]))).length;
      out.push({ field: `${e.name}.${f.name} → ${f.ref}`, broken });
    }
  return out;
}
