import { seededRng } from './random';
import {
  CONFLICT_MARKERS,
  DEFAULT_DIFF_OPTIONS,
  DiffOp,
  DiffTimeout,
  diffLines,
  diffSequences,
  diffTokens,
  merge3,
  mergeTwoWay,
  parseConfig,
  renderMerge3,
  splitWords,
  unifiedDiff,
} from './diff';

/** Reconstrói B a partir de A e das operações */
function apply(a: number[], b: number[], ops: DiffOp[]): number[] {
  const out: number[] = [];
  for (const op of ops) {
    if (op.kind === 'equal') {
      for (let i = op.aStart; i < op.aEnd; i++) out.push(a[i]);
      expect(a.slice(op.aStart, op.aEnd)).toEqual(b.slice(op.bStart, op.bEnd));
    } else if (op.kind === 'insert') for (let j = op.bStart; j < op.bEnd; j++) out.push(b[j]);
  }
  return out;
}

/** Tamanho da maior subsequência comum por programação dinâmica (referência) */
function lcs(a: number[], b: number[]): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

describe('Professional Tools · diff (Myers)', () => {
  it('reconstrói B e encontra o diff mínimo em sequências aleatórias', () => {
    const rng = seededRng('myers');
    for (let round = 0; round < 300; round++) {
      const a = Array.from({ length: rng.int(0, 40) }, () => rng.int(0, 5));
      const b = Array.from({ length: rng.int(0, 40) }, () => rng.int(0, 5));
      const ops = diffSequences(a, b);
      expect(apply(a, b, ops)).toEqual(b);
      const equal = ops.filter((o) => o.kind === 'equal').reduce((s, o) => s + o.aEnd - o.aStart, 0);
      expect(equal).withContext(`${a} | ${b}`).toBe(lcs(a, b));
    }
  });

  it('trata vazios e sequências iguais', () => {
    expect(diffSequences([], [])).toEqual([]);
    expect(diffSequences([1, 2], [])).toEqual([{ kind: 'delete', aStart: 0, aEnd: 2, bStart: 0, bEnd: 0 }]);
    expect(diffSequences([], [3])).toEqual([{ kind: 'insert', aStart: 0, aEnd: 0, bStart: 0, bEnd: 1 }]);
    expect(diffSequences([1, 2, 3], [1, 2, 3])).toEqual([{ kind: 'equal', aStart: 0, aEnd: 3, bStart: 0, bEnd: 3 }]);
  });

  it('interrompe pelo prazo', () => {
    const a = Array.from({ length: 20_000 }, (_, i) => i);
    const b = Array.from({ length: 20_000 }, (_, i) => i + 20_000);
    expect(() => diffSequences(a, b, performance.now() - 1)).toThrowError(DiffTimeout);
  });
});

describe('Professional Tools · diff de linhas e tokens', () => {
  it('classifica linhas e calcula estatísticas', () => {
    const r = diffLines('a\nb\nc\nd\n', 'a\nB\nc\nd\ne\n');
    expect(r.rows.map((x) => x.kind)).toEqual(['equal', 'mod', 'equal', 'equal', 'add']);
    expect(r.stats).toEqual(jasmine.objectContaining({ added: 1, removed: 0, modified: 1, unchanged: 3, blocks: 2 }));
    expect(r.stats.similarity).toBeCloseTo(3 / 5);
  });

  it('respeita as opções de normalização', () => {
    const o = DEFAULT_DIFF_OPTIONS;
    expect(diffLines('Olá  Mundo\n', 'olá mundo\n', { ...o, ignoreCase: true, ignoreWhitespace: true }).stats.blocks).toBe(0);
    expect(diffLines('  x = 1\n', 'x = 1  \n', { ...o, ignoreIndent: true }).stats.blocks).toBe(0);
    expect(diffLines('  x = 1\n', 'x = 1\n', o).stats.blocks).toBe(1);
    expect(diffLines('a\r\nb\r\n', 'a\nb\n', o).stats.blocks).toBe(0);
    expect(diffLines('a\r\nb\r\n', 'a\nb\n', { ...o, normalizeNewlines: false }).stats.blocks).toBe(1);
    const blank = diffLines('a\n\nb\n', 'a\nb\n\n\n', { ...o, ignoreBlankLines: true });
    expect(blank.stats.blocks).toBe(0);
    // as linhas em branco continuam visíveis (e no merge)
    expect(blank.rows.length).toBe(5);
  });

  it('destaca palavras dentro de linhas parecidas e não em linhas diferentes', () => {
    const r = diffLines('const total = soma(itens);\n', 'const total = somar(itens);\n');
    expect(r.rows[0].leftSegs?.filter((s) => s.changed).map((s) => s.text)).toEqual(['soma']);
    expect(r.rows[0].rightSegs?.filter((s) => s.changed).map((s) => s.text)).toEqual(['somar']);
    const far = diffLines('return soma;\n', 'pedido.itens().stream()\n');
    expect(far.rows[0].leftSegs).toBeUndefined();
  });

  it('diff por palavra e caractere', () => {
    expect(splitWords('ação, 2x!')).toEqual(['ação', ',', ' ', '2x', '!']);
    const w = diffTokens('o gato preto', 'o cão preto', 'word', DEFAULT_DIFF_OPTIONS);
    expect(w.ops.filter((o) => o.kind !== 'equal').map((o) => (o.kind === 'delete' ? w.a : w.b).slice(o.kind === 'delete' ? o.aStart : o.bStart, o.kind === 'delete' ? o.aEnd : o.bEnd).join(''))).toEqual(['gato', 'cão']);
    const c = diffTokens('casa', 'caso', 'char', DEFAULT_DIFF_OPTIONS);
    expect(c.ops.filter((o) => o.kind !== 'equal').length).toBe(2);
  });

  it('gera diff unificado aplicável', () => {
    const a = Array.from({ length: 20 }, (_, i) => `l${i + 1}`).join('\n') + '\n';
    const b = a.replace('l3\n', 'L3\n').replace('l18\n', '');
    const u = unifiedDiff(diffLines(a, b), 'a/f', 'b/f');
    expect(u).toBe(['--- a/f', '+++ b/f', '@@ -1,6 +1,6 @@', ' l1', ' l2', '-l3', '+L3', ' l4', ' l5', ' l6', '@@ -15,6 +15,5 @@', ' l15', ' l16', ' l17', '-l18', ' l19', ' l20', ''].join('\n'));
    expect(unifiedDiff(diffLines('x\n', 'x\n'))).toBe('');
  });
});

describe('Professional Tools · merge', () => {
  it('duas vias: aplica a escolha de cada bloco', () => {
    const r = diffLines('a\nb\nc\n', 'a\nB\nc\nd\n');
    expect(mergeTwoWay(r, ['left', 'left'])).toBe('a\nb\nc\n');
    expect(mergeTwoWay(r, ['right', 'right'])).toBe('a\nB\nc\nd\n');
    expect(mergeTwoWay(r, ['both', 'none'])).toBe('a\nb\nB\nc\n');
  });

  it('três vias: aplica mudanças independentes e detecta conflito real', () => {
    const base = 'port: 8080\nhost: x\ntimeout: 30\npool: 10\n';
    const ours = 'port: 8080\nhost: x\ntimeout: 45\npool: 20\n';
    const theirs = 'port: 9090\nhost: x\ntimeout: 30\npool: 15\n';
    const r = merge3(base, ours, theirs);
    expect(r.autoRight).toBe(1);
    expect(r.conflicts).toBe(1);
    // "timeout" (só nossa) e "pool" (dos dois lados) ficam no mesmo trecho: conflito, como no git
    const resolved = renderMerge3(r, ['left']);
    expect(resolved).toBe('port: 9090\nhost: x\ntimeout: 45\npool: 20\n');
    const marked = renderMerge3(r, []);
    expect(marked).toContain(CONFLICT_MARKERS.start + 'left');
    expect(marked).toContain(CONFLICT_MARKERS.sep);
  });

  it('três vias: mudança igual nos dois lados não é conflito; base vazia', () => {
    const r = merge3('a\nb\n', 'a\nB\n', 'a\nB\n');
    expect([r.conflicts, r.autoBoth]).toEqual([0, 1]);
    expect(renderMerge3(r, [])).toBe('a\nB\n');
    const add = merge3('', 'x\n', 'y\n');
    expect(add.conflicts).toBe(1);
    const same = merge3('a\n', 'a\n', 'a\n');
    expect(same.chunks).toEqual([{ kind: 'stable', lines: ['a'] }]);
  });

  it('três vias em históricos aleatórios: sem conflito quando só um lado muda', () => {
    const rng = seededRng('diff3');
    for (let k = 0; k < 50; k++) {
      const base = Array.from({ length: 30 }, (_, i) => `linha ${i}`);
      const changed = base.map((l) => (rng.bool(0.2) ? l + ' editada' : l)).filter(() => rng.bool(0.9));
      const r = merge3(base.join('\n'), changed.join('\n'), base.join('\n'));
      expect(r.conflicts).toBe(0);
      expect(renderMerge3(r, [])).toBe(changed.length ? changed.join('\n') + '\n' : '');
    }
  });
});

describe('Professional Tools · arquivos de configuração', () => {
  it('lê .properties, .env e .ini', () => {
    const r = parseConfig('# c\nserver.port=8080\nexport TOKEN="abc"\nserver.port=9090\n[db]\nhost: localhost\n');
    expect(r.ok && (r.value as unknown)).toEqual({ 'server.port': '9090', TOKEN: 'abc', 'db.host': 'localhost' });
    expect(r.ok && r.duplicates).toEqual(['server.port']);
    const bad = parseConfig('ok=1\nsem separador\n');
    expect(!bad.ok && bad.line).toBe(2);
  });
});
