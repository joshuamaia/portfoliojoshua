import { DsModel, Recorder, View, distinct, t } from './ds.model';

/** Capacidades primas: começa com 7 e cresce para 17 quando o fator de carga passa de 1 */
export const HASH_CAPS = [7, 17] as const;
export const HASH_MAX = 18;

export interface HashState {
  buckets: number[][];
}

const need = t('Informe um valor.', 'Enter a value.');
export const hashOf = (key: number, cap: number) => ((key % cap) + cap) % cap;
const size = (s: HashState) => s.buckets.reduce((n, b) => n + b.length, 0);
const view = (s: HashState): View => ({ kind: 'hash', buckets: s.buckets, size: size(s) });
const ek = (b: number, i: number) => `${b}:${i}`;

function build(keys: number[], cap: number = HASH_CAPS[0]): HashState {
  const buckets: number[][] = Array.from({ length: cap }, () => []);
  for (const k of keys) {
    const b = buckets[hashOf(k, cap)];
    if (!b.includes(k)) b.push(k);
  }
  return { buckets };
}

/** Procura a chave registrando o cálculo do hash e as comparações na lista do bucket */
function find(r: Recorder<HashState>, s: HashState, key: number): { bucket: number; index: number } {
  const cap = s.buckets.length;
  const bucket = hashOf(key, cap);
  r.add(s, { [`b${bucket}`]: 'visit' }, t(`h(${key}) = ${key} mod ${cap} = ${bucket}`, `h(${key}) = ${key} mod ${cap} = ${bucket}`));
  const list = s.buckets[bucket];
  for (let i = 0; i < list.length; i++) {
    r.add(s, { [`b${bucket}`]: 'visit', [ek(bucket, i)]: 'compare' }, t(`Compara com ${list[i]} na lista do bucket ${bucket}`, `Compare with ${list[i]} in bucket ${bucket}'s chain`));
    if (list[i] === key) return { bucket, index: i };
  }
  return { bucket, index: -1 };
}

// #region snippet:hash-table
/** Tabela hash com encadeamento separado (guarda chaves inteiras, como um HashSet) */
export const hashModel: DsModel<HashState> = {
  scenario: () => build([10, 24, 17, 31, 5, 3]),
  random: (rng) => build(distinct(rng, 4 + Math.floor(rng() * 4))),
  empty: () => build([]),
  view,
  size,
  ops: {
    insert(s, { value }) {
      const r = new Recorder<HashState>(view);
      if (value === undefined) return r.fail(s, need);
      if (size(s) >= HASH_MAX) return r.fail(s, t(`Limite do laboratório: ${HASH_MAX} chaves.`, `Lab limit: ${HASH_MAX} keys.`));
      const { bucket, index } = find(r, s, value);
      if (index >= 0) return r.fail(s, t(`${value} já existe (chaves são únicas)`, `${value} already exists (keys are unique)`));
      const buckets = s.buckets.map((b, i) => (i === bucket ? [...b, value] : b));
      let next: HashState = { buckets };
      const collision = s.buckets[bucket].length > 0;
      r.add(next, { [ek(bucket, buckets[bucket].length - 1)]: 'new' }, collision ? t(`Colisão: o bucket ${bucket} já tinha ${s.buckets[bucket].length} chave(s); ${value} entra no fim da lista`, `Collision: bucket ${bucket} already had ${s.buckets[bucket].length} key(s); ${value} is appended to the chain`) : t(`${value} inserido no bucket ${bucket}`, `${value} inserted in bucket ${bucket}`));
      const cap = s.buckets.length;
      if (size(next) / cap > 1 && cap < HASH_CAPS[1]) {
        next = build(next.buckets.flat(), HASH_CAPS[1]);
        r.add(next, {}, t(`Fator de carga acima de 1: rehash para ${HASH_CAPS[1]} buckets (todas as chaves são redistribuídas)`, `Load factor above 1: rehash to ${HASH_CAPS[1]} buckets (every key is redistributed)`));
      }
      return r.done(next, t(`Fator de carga: ${size(next)}/${next.buckets.length} = ${(size(next) / next.buckets.length).toFixed(2)}`, `Load factor: ${size(next)}/${next.buckets.length} = ${(size(next) / next.buckets.length).toFixed(2)}`));
    },
    remove(s, { value }) {
      const r = new Recorder<HashState>(view);
      if (value === undefined) return r.fail(s, need);
      const { bucket, index } = find(r, s, value);
      if (index < 0) return r.fail(s, t(`${value} não está na tabela`, `${value} is not in the table`));
      r.add(s, { [ek(bucket, index)]: 'remove' }, t(`Remove ${value} da lista do bucket ${bucket}`, `Remove ${value} from bucket ${bucket}'s chain`));
      return r.done({ buckets: s.buckets.map((b, i) => (i === bucket ? b.filter((x) => x !== value) : b)) }, t(`${value} removido`, `${value} removed`));
    },
    search(s, { value }) {
      const r = new Recorder<HashState>(view);
      if (value === undefined) return r.fail(s, need);
      const { bucket, index } = find(r, s, value);
      return index >= 0
        ? r.done(s, t(`Encontrado no bucket ${bucket} sem percorrer os outros buckets`, `Found in bucket ${bucket} without scanning the other buckets`), { [ek(bucket, index)]: 'found' }, { output: [String(bucket)] })
        : r.done(s, t(`${value} não está na tabela`, `${value} is not in the table`), {}, { output: [] });
    },
    update(s, { value, newValue }) {
      if (value === undefined || newValue === undefined) return new Recorder<HashState>(view).fail(s, need);
      // A chave nova pode cair em outro bucket: remove e insere
      const removed = hashModel.ops.remove!(s, { value });
      if (removed.error) return removed;
      const inserted = hashModel.ops.insert!(removed.state, { value: newValue });
      return { state: inserted.error ? s : inserted.state, frames: [...removed.frames, ...inserted.frames], error: inserted.error };
    },
    traverse(s) {
      const r = new Recorder<HashState>(view);
      const out: string[] = [];
      s.buckets.forEach((b, bi) =>
        b.forEach((v, i) => {
          out.push(String(v));
          r.add(s, { [ek(bi, i)]: 'visit' }, t(`Bucket ${bi}: ${v}`, `Bucket ${bi}: ${v}`));
        }),
      );
      return r.done(s, t(`Ordem dos buckets (não é ordem de inserção nem crescente): ${out.join(', ') || '—'}`, `Bucket order (neither insertion nor ascending order): ${out.join(', ') || '—'}`), {}, { output: out });
    },
  },
};
// #endregion
