import { generateCnpj, generateCpf } from './br-docs';
import { BUILTIN_TYPES, Detection, PiiType, PrivacyState, Strategy, cardBrand, compileCustomRules, detect, detectItem, luhn, newState, partialMask, treat } from './privacy';
import { extract } from './privacy-structure';
import { seededRng } from './random';

const ALL = new Set<PiiType>(BUILTIN_TYPES);
const found = (text: string, types: ReadonlySet<PiiType> = ALL) => detect(text, { types }).detections.map((d) => ({ type: d.type, value: text.slice(d.start, d.end), unchecked: !!d.unchecked }));
const kinds = (text: string) => found(text).map((d) => d.type);

async function run(text: string, strategies: Partial<Record<PiiType, Strategy>>, state: PrivacyState = newState('spec'), hash?: (v: string) => Promise<string>) {
  const dets = detect(text, { types: ALL }).detections;
  const r = await treat([{ text, detections: dets }], { strategies, state, hash });
  return { out: r.outputs[0], replacements: r.replacements, state };
}

describe('Data Privacy — detecção', () => {
  const rng = seededRng('privacy-spec');
  const cpf = generateCpf(rng);
  const cpfRaw = generateCpf(rng, false);
  const cnpj = generateCnpj(rng);
  const cnpjAlnum = generateCnpj(rng, { alphanumeric: true });

  it('reconhece documentos brasileiros com dígitos verificadores', () => {
    expect(found(`cpf ${cpf} e ${cpfRaw}`)).toEqual([
      { type: 'cpf', value: cpf, unchecked: false },
      { type: 'cpf', value: cpfRaw, unchecked: false },
    ]);
    expect(found(`cnpj ${cnpj}; novo ${cnpjAlnum}`).map((d) => d.value)).toEqual([cnpj, cnpjAlnum]);
    // formatado com dígito errado: detectado, mas sinalizado; sem formatação: ignorado
    const bad = cpf.slice(0, -1) + ((Number(cpf.at(-1)) + 1) % 10);
    expect(found(bad)).toEqual([{ type: 'cpf', value: bad, unchecked: true }]);
    expect(found('pedido 12345678901 confirmado')).toEqual([]);
  });

  it('reconhece contatos, rede, cartões, UUID, datas, JWT e segredos', () => {
    const text = [
      'ana.ficticia@example.com',
      '(11) 98765-4321',
      '+55 21 3555-0199',
      'CEP 01310-100',
      '203.0.113.77',
      '2001:db8:85a3::8a2e:370:7334',
      '4111 1111 1111 1111',
      '7f1e0c9a-3b2d-4c8e-9a61-2f4b8d0e1c55',
      '14/03/2026',
      '2026-03-14T09:12:44Z',
      'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.c2ln',
      'postgres://app:SenhaFicticia123@db.local/x',
      `senha: "Fict1cia!2026"`,
      ['AK', 'IA'].join('') + 'FICTICIO0EXEMPL0',
    ].join('\n');
    expect(kinds(text)).toEqual(['email', 'phone', 'phone', 'cep', 'ipv4', 'ipv6', 'card', 'uuid', 'date', 'date', 'jwt', 'secret', 'secret', 'secret']);
    // o segredo atribuído é só o valor, não a chave
    expect(found(`senha: "Fict1cia!2026"`)[0].value).toBe('Fict1cia!2026');
    expect(found('postgres://app:SenhaFicticia123@db.local/x')[0].value).toBe('SenhaFicticia123');
  });

  it('evita falsos positivos conhecidos e documenta os que restam', () => {
    // cartão sem Luhn válido, horário, versão semântica, intervalo de anos, data impossível, IP fora da faixa
    expect(found('cartão 4111 1111 1111 1112, às 10:30:00, v2.3.10, 2024-2025, 31/02/2026, 300.1.1.1')).toEqual([]);
    expect(luhn('4111111111111111')).toBeTrue();
    expect(cardBrand('4111111111111111')).toBe('visa');
    expect(cardBrand('1234567812345670')).toBeNull();
    // falso positivo conhecido: número de versão com 4 partes parece um IPv4
    expect(kinds('build 1.2.3.4')).toEqual(['ipv4']);
    // falsos negativos conhecidos: nome em texto livre, CEP sem hífen, telefone sem DDD de 8 dígitos
    expect(found('Ana Ficticia mora no CEP 01310100, ligue 3555-0199')).toEqual([]);
  });

  it('resolve sobreposições pela prioridade (segredo > JWT, e-mail dentro de URL com credencial)', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.c2ln';
    expect(found(`Authorization: Bearer ${jwt}`)).toEqual([{ type: 'secret', value: jwt, unchecked: false }]);
    expect(found(jwt, new Set<PiiType>(['jwt']))).toEqual([{ type: 'jwt', value: jwt, unchecked: false }]);
    // desativar um tipo não afeta os outros
    expect(kinds('x@example.com 203.0.113.1')).toEqual(['email', 'ipv4']);
    expect(found('x@example.com 203.0.113.1', new Set<PiiType>(['ipv4'])).map((d) => d.type)).toEqual(['ipv4']);
  });

  it('regras personalizadas: compilação, erro e correspondência vazia', () => {
    const ok = compileCustomRules([{ name: 'Matrícula', pattern: 'MAT-\\d{6}', ignoreCase: true }]);
    expect(ok.ok).toBeTrue();
    if (!ok.ok) return;
    const d = detect('mat-123456 e MAT-654321', { types: new Set<PiiType>(['custom']), custom: ok.rules }).detections;
    expect(d.map((x) => [x.type, x.rule])).toEqual([
      ['custom', 'Matrícula'],
      ['custom', 'Matrícula'],
    ]);
    expect(compileCustomRules([{ name: 'x', pattern: '(', ignoreCase: false }]).ok).toBeFalse();
    const empty = compileCustomRules([{ name: 'x', pattern: 'a*', ignoreCase: false }]);
    expect(empty.ok ? '' : empty.message).toBe('empty-match');
  });
});

describe('Data Privacy — tratamento', () => {
  const text = 'cpf 529.982.247-25, ana@example.com, (11) 98765-4321, 4111 1111 1111 1111, 203.0.113.77, CEP 01310-100';

  it('mascaramento parcial e completo preservam a pontuação', async () => {
    const p = await run(text, Object.fromEntries(BUILTIN_TYPES.map((t) => [t, 'partial'])));
    expect(p.out).toBe('cpf ***.982.247-**, a***@example.com, (**) *****-4321, **** **** **** 1111, 203.0.*.*, CEP 01310-***');
    const f = await run('ana@example.com 529.982.247-25', { email: 'full', cpf: 'full' });
    expect(f.out).toBe('***@*******.*** ***.***.***-**');
    expect(partialMask('uuid', '7f1e0c9a-3b2d-4c8e-9a61-2f4b8d0e1c55')).toBe('7f1e0c9a-****-****-****-************');
    expect(partialMask('date', '05/08/1990')).toBe('**/**/1990');
  });

  it('pseudônimos e valores fictícios são consistentes na sessão, mesmo com formatação diferente', async () => {
    const state = newState('sessao');
    const a = await run('ana@example.com, ANA@example.com, bob@example.com; 529.982.247-25 e 52998224725', { email: 'pseudonym', cpf: 'pseudonym' }, state);
    expect(a.out).toBe('EMAIL_001, EMAIL_001, EMAIL_002; CPF_001 e CPF_001');
    // análise seguinte da mesma sessão reutiliza o mapa
    const b = await run('bob@example.com', { email: 'pseudonym' }, state);
    expect(b.out).toBe('EMAIL_002');
    const s2 = newState('sessao');
    const f1 = await run('529.982.247-25 e 529.982.247-25, ana@example.com, (11) 98765-4321', { cpf: 'fake', email: 'fake', phone: 'fake' }, s2);
    const parts = f1.out.split(/, | e /);
    expect(parts[0]).toBe(parts[1]);
    expect(parts[0]).not.toBe('529.982.247-25');
    expect(found(parts[0])[0]).toEqual({ type: 'cpf', value: parts[0], unchecked: false });
    expect(parts[2]).toBe('pessoa001@example.com');
    expect(parts[3]).toMatch(/^\(00\) 9\d{4}-\d{4}$/);
  });

  it('valores fictícios vêm de faixas reservadas ou de teste', async () => {
    const r = await run('203.0.113.77 2001:db8::1 4111 1111 1111 1111 01310-100', { ipv4: 'fake', ipv6: 'fake', card: 'fake', cep: 'fake' });
    expect(r.out).toMatch(/^192\.0\.2\.1 2001:db8::1 4111 1111 1111 1111 00000-\d{3}$/);
  });

  it('remoção, hash com chave e "manter" (só identificar)', async () => {
    const hash = async (v: string) => (v.includes('ana') ? 'aaaaaaaaaaaaaaaaff' : 'bbbbbbbbbbbbbbbbff');
    const r = await run('ana@example.com; bob@example.com; ana@example.com', { email: 'hash' }, newState('x'), hash);
    expect(r.out).toBe('hmac:aaaaaaaaaaaaaaaa; hmac:bbbbbbbbbbbbbbbb; hmac:aaaaaaaaaaaaaaaa');
    expect((await run('ver ana@example.com.', { email: 'remove' })).out).toBe('ver .');
    const keep = await run('ana@example.com', { email: 'keep' });
    expect(keep.out).toBe('ana@example.com');
    expect(keep.replacements).toEqual([]);
  });
});

describe('Data Privacy — documentos estruturados', () => {
  const props = new Set(['nome']);
  async function process(text: string, format: 'json' | 'yaml' | 'csv' | 'xml') {
    const ex = await extract(text, format);
    if (!ex.ok) throw new Error(ex.message);
    const items = ex.items.map((it) => ({ text: it.text, detections: detectItem(it, props, { types: ALL }).detections as Detection[] }));
    const r = await treat(items, { strategies: { property: 'pseudonym', email: 'partial', cpf: 'full' }, state: newState('s') });
    return ex.rebuild(r.outputs);
  }

  it('JSON: chaves e estrutura preservadas, propriedade tratada por inteiro, números mantidos', async () => {
    const r = await process('{"nome":"Ana Ficticia","idade":34,"email":"ana@example.com","filhos":[{"nome":"Bia"}],"cpf":52998224725}', 'json');
    expect(JSON.parse(r.text)).toEqual({ nome: 'NOME_001', idade: 34, email: 'a***@example.com', filhos: [{ nome: 'NOME_002' }], cpf: '***********' });
    expect(r.warnings).toContain('number-to-string');
  });

  it('CSV: só as células mudam, com o mesmo delimitador', async () => {
    const r = await process('id;nome;email\n1;Ana;ana@example.com\n2;"Bia; Silva";bia@example.com\n', 'csv');
    expect(r.text).toBe('id;nome;email\n1;NOME_001;a***@example.com\n2;NOME_002;b***@example.com\n');
  });

  it('XML: elementos e atributos, DOCTYPE recusado', async () => {
    const r = await process('<?xml version="1.0"?><p email="ana@example.com"><nome>Ana</nome><obs>cpf 529.982.247-25</obs></p>', 'xml');
    expect(r.text).toBe('<?xml version="1.0"?><p email="a***@example.com"><nome>NOME_001</nome><obs>cpf ***.***.***-**</obs></p>');
    const bad = await extract('<!DOCTYPE x [<!ENTITY e "x">]><x>&e;</x>', 'xml');
    expect(bad.ok).toBeFalse();
  });

  it('YAML: valores tratados e aviso sobre a reescrita', async () => {
    const r = await process('nome: Ana\ncontato:\n  email: ana@example.com\n', 'yaml');
    expect(r.text).toBe('nome: NOME_001\ncontato:\n  email: a***@example.com\n');
    expect(r.warnings).toEqual(['yaml-reformatted']);
  });
});
