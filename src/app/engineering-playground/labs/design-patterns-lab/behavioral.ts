import { L } from '../../../i18n/i18n';
import { PatternDemo, Step, edges, fact, money, node, note, step } from './pattern.model';

// #region snippet:chain-of-responsibility-naive
export function approverNaive(amount: number): string {
  if (amount <= 1000) return 'Analyst';
  else if (amount <= 10000) return 'Manager'; // e se o gerente estiver de férias?
  else return 'Director';
}
// #endregion

// #region snippet:chain-of-responsibility
export class Approver {
  private next: Approver | null = null;

  constructor(readonly name: string, private readonly limit: number) {}

  setNext(next: Approver): Approver {
    this.next = next;
    return next;
  }

  /** Resolve ou passa adiante; `visited` registra o caminho percorrido */
  handle(amount: number, visited: string[]): string | null {
    visited.push(this.name);
    if (amount <= this.limit) return this.name;
    return this.next ? this.next.handle(amount, visited) : null;
  }
}
// #endregion

export function chainDemo(): PatternDemo {
  let stuck = 0;
  let away = false;
  return {
    controls: [
      { id: 'amount', kind: 'number', label: { pt: 'Valor da despesa (R$)', en: 'Expense amount (R$)' }, value: '5000', min: 1, max: 500000 },
      { id: 'away', kind: 'check', label: { pt: 'Gerente de férias', en: 'Manager on vacation' }, value: 'false' },
    ],
    actions: [{ id: 'request', label: { pt: 'Pedir aprovação', en: 'Request approval' } }],
    act(_, v) {
      const amount = Number(v['amount']);
      away = v['away'] === 'true';
      const analyst = new Approver('Analyst', 1000);
      const manager = new Approver('Manager', 10000);
      const director = new Approver('Director', 100000);
      (away ? analyst : analyst.setNext(manager)).setNext(director);
      const visited: string[] = [];
      const by = analyst.handle(amount, visited);
      const naive = approverNaive(amount);
      const bad = (naive === 'Manager' && away) || amount > 100000;
      if (bad) stuck++;
      const naiveStep = naive === 'Manager' && away ? note('Enviado ao gerente, que está de férias: o pedido parou', 'Sent to the manager, who is on vacation: the request is stuck', 'bad') : amount > 100000 ? note('Diretor aprovou acima do próprio limite', 'Director approved above their own limit', 'bad') : note(`Aprovado por ${naive}`, `Approved by ${naive}`, 'ok');
      return {
        without: [naiveStep],
        with: [
          step('client', `Despesa de ${money(amount).pt}`, `Expense of ${money(amount).en}`),
          ...visited.map((n) => (n === by ? step(n, `${n} aprova`, `${n} approves`, 'ok') : step(n, `${n}: acima do meu limite, passo adiante`, `${n}: above my limit, passing it on`))),
          ...(by ? [] : [note('Ninguém na cadeia pode aprovar: pedido recusado explicitamente', 'Nobody in the chain can approve: explicitly refused', 'ok' as const)]),
        ],
      };
    },
    facts: () => [fact('Pedidos presos ou aprovados indevidamente', 'Requests stuck or wrongly approved', stuck, 0), fact('Mudar a ordem ou remover um aprovador', 'Reorder or remove an approver', { pt: 'editar os ifs', en: 'edit the ifs' }, { pt: 'remontar a cadeia', en: 'rebuild the chain' })],
    diagram: () => {
      const names = away ? ['Analyst', 'Director'] : ['Analyst', 'Manager', 'Director'];
      return { nodes: [node('client', { pt: 'Pedido', en: 'Request' }, 'client', 0, 0), ...names.map((n, i) => node(n, n, 'class', (i + 1) * 1.1, 0))], edges: edges('client>Analyst', ...names.slice(1).map((n, i) => `${names[i]}>${n}`)) };
    },
  };
}

// #region snippet:command-naive
export class NaiveEditor {
  text = '';
  private previous = '';

  append(s: string): void { this.previous = this.text; this.text += s; }
  upper(): void { this.previous = this.text; this.text = this.text.toUpperCase(); }
  /** Só guarda um estado anterior: o segundo "desfazer" não funciona */
  undo(): void { this.text = this.previous; }
}
// #endregion

// #region snippet:command
export interface Command {
  execute(text: string): string;
  undo(text: string): string;
}

export class AppendCommand implements Command {
  constructor(private readonly suffix: string) {}
  execute(text: string): string { return text + this.suffix; }
  undo(text: string): string { return text.slice(0, text.length - this.suffix.length); }
}

export class UpperCommand implements Command {
  private before = '';
  execute(text: string): string { this.before = text; return text.toUpperCase(); }
  undo(): string { return this.before; }
}

export class Editor {
  text = '';
  readonly done: Command[] = [];
  readonly undone: Command[] = [];

  run(command: Command): void {
    this.text = command.execute(this.text);
    this.done.push(command);
    this.undone.length = 0; // uma ação nova invalida o "refazer"
  }

  undo(): boolean {
    const command = this.done.pop();
    if (!command) return false;
    this.text = command.undo(this.text);
    this.undone.push(command);
    return true;
  }

  redo(): boolean {
    const command = this.undone.pop();
    if (!command) return false;
    this.text = command.execute(this.text);
    this.done.push(command);
    return true;
  }
}
// #endregion

export function commandDemo(): PatternDemo {
  const naive = new NaiveEditor();
  const editor = new Editor();
  const q = (t: string) => `"${t}"`;
  return {
    controls: [{ id: 'word', kind: 'select', label: { pt: 'Texto', en: 'Text' }, value: 'java ', options: ['java ', 'angular ', 'kafka '].map((w) => ({ value: w, label: w.trim() })) }],
    actions: [
      { id: 'append', label: { pt: 'Escrever', en: 'Write' } },
      { id: 'upper', label: { pt: 'Maiúsculas', en: 'Uppercase' } },
      { id: 'undo', label: { pt: 'Desfazer', en: 'Undo' } },
      { id: 'redo', label: { pt: 'Refazer', en: 'Redo' } },
    ],
    act(action, v) {
      const before = naive.text;
      let ok = true;
      if (action === 'append') {
        naive.append(v['word']);
        if (editor.text.length < 60) editor.run(new AppendCommand(v['word']));
      } else if (action === 'upper') {
        naive.upper();
        editor.run(new UpperCommand());
      } else if (action === 'undo') {
        naive.undo();
        ok = editor.undo();
      } else ok = editor.redo();
      const diverged = naive.text !== editor.text;
      const tail: Step = step('editor', `Texto: ${q(editor.text)}`, `Text: ${q(editor.text)}`, 'ok');
      const label: Record<string, L> = {
        append: { pt: 'AppendCommand executado e empilhado', en: 'AppendCommand executed and pushed' },
        upper: { pt: 'UpperCommand executado e empilhado', en: 'UpperCommand executed and pushed' },
        undo: ok ? { pt: 'Comando desempilhado e desfeito', en: 'Command popped and undone' } : { pt: 'Nada a desfazer', en: 'Nothing to undo' },
        redo: ok ? { pt: 'Comando refeito', en: 'Command redone' } : { pt: 'Nada a refazer', en: 'Nothing to redo' },
      };
      return {
        without: [action === 'redo' ? note('Refazer não existe nesta versão', 'Redo does not exist in this version', 'bad') : note(`${q(before)} → ${q(naive.text)}${diverged ? ' (estado divergente)' : ''}`, `${q(before)} → ${q(naive.text)}${diverged ? ' (state diverged)' : ''}`, diverged ? 'bad' : 'info')],
        with: [step('client', `Ação: ${action}`, `Action: ${action}`), { at: action === 'undo' || action === 'redo' ? 'history' : 'command', text: label[action], tone: 'info' }, tail],
      };
    },
    facts: () => [fact('Texto', 'Text', q(naive.text), q(editor.text)), fact('Ações que podem ser desfeitas', 'Actions that can be undone', { pt: 'no máximo 1', en: 'at most 1' }, editor.done.length), fact('Ações que podem ser refeitas', 'Actions that can be redone', 0, editor.undone.length)],
    diagram: () => ({
      nodes: [node('client', { pt: 'Botões', en: 'Buttons' }, 'client', 0, 0), node('command', 'Command', 'abstract', 1.3, 0), node('editor', 'Editor', 'class', 2.6, 0), node('history', { pt: `Histórico (${editor.done.length})`, en: `History (${editor.done.length})` }, 'store', 1.3, 1)],
      edges: edges('client>command', 'command>editor', 'command>history', 'history>editor'),
    }),
  };
}

// #region snippet:iterator-naive
export class PagedApi {
  requests = 0;
  constructor(readonly total: number, readonly pageSize: number) {}

  page(index: number): number[] {
    this.requests++;
    const start = index * this.pageSize;
    return Array.from({ length: Math.max(0, Math.min(this.pageSize, this.total - start)) }, (_, i) => start + i + 1);
  }
}

/** O cliente faz a conta das páginas (e perde a última, incompleta) */
export function readAllNaive(api: PagedApi): number[] {
  const out: number[] = [];
  const pages = Math.floor(api.total / api.pageSize);
  for (let i = 0; i < pages; i++) out.push(...api.page(i));
  return out;
}
// #endregion

// #region snippet:iterator
export class PagedCollection implements Iterable<number> {
  constructor(private readonly api: PagedApi) {}

  /** Busca a próxima página só quando o consumidor pede mais um item */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; ; i++) {
      const items = this.api.page(i);
      yield* items;
      if (items.length < this.api.pageSize) return;
    }
  }
}
// #endregion

export function iteratorDemo(): PatternDemo {
  let last: [number, number, number, number] | null = null;
  return {
    controls: [
      { id: 'total', kind: 'number', label: { pt: 'Registros', en: 'Records' }, value: '23', min: 1, max: 200 },
      { id: 'page', kind: 'number', label: { pt: 'Tamanho da página', en: 'Page size' }, value: '5', min: 1, max: 50 },
    ],
    actions: [
      { id: 'all', label: { pt: 'Ler todos', en: 'Read all' } },
      { id: 'first', label: { pt: 'Ler só os 3 primeiros', en: 'Read only the first 3' } },
    ],
    act(action, v) {
      const total = Number(v['total']);
      const size = Number(v['page']);
      const apiA = new PagedApi(total, size);
      const apiB = new PagedApi(total, size);
      let naive = readAllNaive(apiA);
      if (action === 'first') naive = naive.slice(0, 3);
      const got: number[] = [];
      for (const item of new PagedCollection(apiB)) {
        got.push(item);
        if (action === 'first' && got.length === 3) break;
      }
      const expected = action === 'first' ? Math.min(3, total) : total;
      last = [naive.length, got.length, apiA.requests, apiB.requests];
      return {
        without: [
          note(`${apiA.requests} páginas buscadas com índice manual`, `${apiA.requests} pages fetched with a manual index`),
          note(`${naive.length} de ${expected} registros${naive.length < expected ? ': a última página foi perdida' : ''}`, `${naive.length} of ${expected} records${naive.length < expected ? ': the last page was lost' : ''}`, naive.length < expected ? 'bad' : 'ok'),
        ],
        with: [step('client', 'for (const item of colecao)', 'for (const item of collection)'), step('iterator', `Busca páginas sob demanda: ${apiB.requests}`, `Fetches pages on demand: ${apiB.requests}`), step('api', `${got.length} de ${expected} registros entregues`, `${got.length} of ${expected} records delivered`, 'ok')],
      };
    },
    facts: () => [fact('Registros lidos', 'Records read', last ? last[0] : '—', last ? last[1] : '—'), fact('Páginas buscadas', 'Pages fetched', last ? last[2] : '—', last ? last[3] : '—')],
    diagram: () => ({ nodes: [node('client', 'for…of', 'client', 0, 0), node('iterator', 'PagedCollection', 'class', 1.3, 0), node('api', 'PagedApi', 'store', 2.6, 0)], edges: edges('client>iterator', 'iterator>api') }),
  };
}

// #region snippet:mediator-naive
/** Cada avião conhece todos os outros e pergunta a um por um */
export class NaivePlane {
  landing = false;
  messages = 0;
  readonly others: NaivePlane[] = [];

  requestLanding(): boolean {
    this.messages += this.others.length;
    if (this.others.some((p) => p.landing)) return false; // precisa tentar de novo sozinho
    return (this.landing = true);
  }
}
// #endregion

// #region snippet:mediator
export class Tower {
  current: string | null = null;
  readonly queue: string[] = [];
  messages = 0;

  /** Os aviões só falam com a torre; ela decide e organiza a fila */
  request(plane: string): 'cleared' | 'queued' {
    this.messages++;
    if (!this.current || this.current === plane) {
      this.current = plane;
      return 'cleared';
    }
    if (!this.queue.includes(plane)) this.queue.push(plane);
    return 'queued';
  }

  release(): string | null {
    this.messages++;
    return (this.current = this.queue.shift() ?? null);
  }
}
// #endregion

export function mediatorDemo(): PatternDemo {
  const ids = ['AB101', 'CD202', 'EF303', 'GH404'];
  const naive = new Map(ids.map((id) => [id, new NaivePlane()]));
  for (const [id, p] of naive) p.others.push(...[...naive].filter(([o]) => o !== id).map(([, o]) => o));
  const tower = new Tower();
  return {
    controls: [{ id: 'plane', kind: 'select', label: { pt: 'Avião', en: 'Plane' }, value: ids[0], options: ids.map((i) => ({ value: i, label: i })) }],
    actions: [
      { id: 'request', label: { pt: 'Pedir pouso', en: 'Request landing' } },
      { id: 'release', label: { pt: 'Liberar a pista', en: 'Clear the runway' } },
    ],
    act(action, v) {
      const id = v['plane'];
      if (action === 'release') {
        for (const p of naive.values()) p.landing = false;
        const was = tower.current;
        const next = tower.release();
        return {
          without: [note('Pista livre, mas ninguém é avisado: cada avião precisa perguntar de novo', 'Runway free, but nobody is told: each plane has to ask again', 'bad')],
          with: [...(was ? [step(was, `${was} liberou a pista`, `${was} cleared the runway`)] : []), step('tower', next ? 'A torre chama o próximo da fila' : 'Fila vazia', next ? 'The tower calls the next in line' : 'Empty queue'), ...(next ? [step(next, `${next} autorizado a pousar`, `${next} cleared to land`, 'ok' as const)] : [])],
        };
      }
      const ok = naive.get(id)!.requestLanding();
      const r = tower.request(id);
      return {
        without: [note(`${id} consulta os outros ${ids.length - 1} aviões`, `${id} asks the other ${ids.length - 1} planes`), ok ? note(`${id} pousa`, `${id} lands`, 'ok') : note('Pista ocupada: terá de tentar de novo', 'Runway busy: it will have to try again', 'bad')],
        with: [step(id, `${id} fala só com a torre`, `${id} only talks to the tower`), step('tower', r === 'cleared' ? 'Pista livre: pouso autorizado' : `Pista com ${tower.current}: ${id} entra na fila`, r === 'cleared' ? 'Runway free: landing cleared' : `Runway taken by ${tower.current}: ${id} joins the queue`, 'ok')],
      };
    },
    facts: () => [
      fact('Mensagens trocadas', 'Messages exchanged', [...naive.values()].reduce((s, p) => s + p.messages, 0), tower.messages),
      fact('Conexões entre objetos', 'Links between objects', ids.length * (ids.length - 1), ids.length),
      fact('Fila', 'Queue', { pt: 'não existe', en: 'none' }, tower.queue.join(', ') || '—'),
    ],
    diagram: () => ({ nodes: [node('tower', 'Tower', 'class', 1.3, 0.5), ...ids.map((id, i) => node(id, id, 'client', (i % 2) * 2.6, i < 2 ? 0 : 1))], edges: edges(...ids.map((id) => `${id}>tower`)) }),
  };
}

// #region snippet:memento-naive
export class NaiveForm {
  data = { name: 'Ana', limit: 1000 };
  private saved = this.data;

  save(): void { this.saved = this.data; } // guarda a referência, não o conteúdo
  restore(): void { this.data = this.saved; }
}
// #endregion

// #region snippet:memento
/** O memento é opaco para quem o guarda: só o próprio formulário lê o conteúdo */
export class FormMemento {
  constructor(private readonly state: { name: string; limit: number }) {}
  open(): { name: string; limit: number } {
    return { ...this.state };
  }
}

export class Form {
  data = { name: 'Ana', limit: 1000 };
  save(): FormMemento { return new FormMemento({ ...this.data }); }
  restore(memento: FormMemento): void { this.data = memento.open(); }
}
// #endregion

export function mementoDemo(): PatternDemo {
  const naive = new NaiveForm();
  const form = new Form();
  const history: FormMemento[] = [form.save()];
  let wrong = 0;
  return {
    controls: [{ id: 'limit', kind: 'number', label: { pt: 'Novo limite (R$)', en: 'New limit (R$)' }, value: '2500', min: 0, max: 100000 }],
    actions: [
      { id: 'edit', label: { pt: 'Alterar limite', en: 'Change limit' } },
      { id: 'save', label: { pt: 'Salvar versão', en: 'Save version' } },
      { id: 'restore', label: { pt: 'Restaurar última versão', en: 'Restore last version' } },
    ],
    act(action, v) {
      const limit = Number(v['limit']);
      if (action === 'edit') {
        naive.data.limit = limit;
        form.data.limit = limit;
        return { without: [note(`Limite = ${limit}`, `Limit = ${limit}`)], with: [step('form', `Limite = ${limit}`, `Limit = ${limit}`)] };
      }
      if (action === 'save') {
        naive.save();
        history.push(form.save());
        return { without: [note('Guardou uma referência ao mesmo objeto', 'Stored a reference to the same object', 'bad')], with: [step('form', 'save() cria um memento com cópia do estado', 'save() creates a memento with a copy of the state'), step('history', `${history.length} versões guardadas`, `${history.length} versions stored`, 'ok')] };
      }
      naive.restore();
      form.restore(history[history.length - 1]);
      const bad = naive.data.limit !== form.data.limit;
      if (bad) wrong++;
      return {
        without: [note(bad ? `Nada mudou: limite continua ${naive.data.limit}` : `Limite = ${naive.data.limit}`, bad ? `Nothing changed: the limit is still ${naive.data.limit}` : `Limit = ${naive.data.limit}`, bad ? 'bad' : 'info')],
        with: [step('history', 'Entrega o último memento', 'Hands over the last memento'), step('form', `restore(): limite = ${form.data.limit}`, `restore(): limit = ${form.data.limit}`, 'ok')],
      };
    },
    facts: () => [fact('Limite atual', 'Current limit', naive.data.limit, form.data.limit), fact('Versões guardadas', 'Stored versions', 0, history.length), fact('Restaurações que falharam', 'Failed restores', wrong, 0)],
    diagram: () => ({ nodes: [node('form', 'Form', 'class', 0, 0), node('memento', 'FormMemento', 'class', 1.3, 0), node('history', { pt: 'Histórico', en: 'History' }, 'store', 2.6, 0)], edges: edges('form>memento', 'history>memento') }),
  };
}

// #region snippet:observer-naive
/** Quem publica conhece e chama cada interessado: um novo exige mudar esta classe */
export class NaiveCatalog {
  setPrice(price: number, email: (p: number) => void, search: (p: number) => void): void {
    email(price);
    search(price);
  }
}
// #endregion

// #region snippet:observer
export type Listener<T> = (event: T) => void;

export class Subject<T> {
  private readonly listeners = new Map<string, Listener<T>>();

  subscribe(id: string, listener: Listener<T>): () => void {
    this.listeners.set(id, listener);
    return () => this.listeners.delete(id);
  }

  publish(event: T): void {
    for (const listener of this.listeners.values()) listener(event);
  }

  get ids(): string[] {
    return [...this.listeners.keys()];
  }
}
// #endregion

export function observerDemo(): PatternDemo {
  const all = ['Email', 'Search', 'Analytics', 'Audit'];
  const subject = new Subject<number>();
  const off = new Map<string, () => void>();
  const received: Record<string, number> = {};
  const naive = new NaiveCatalog();
  const naiveCount: Record<string, number> = { Email: 0, Search: 0 };
  let price = 100;
  let delivered = 0;
  const add = (id: string) =>
    off.set(
      id,
      subject.subscribe(id, (p) => {
        received[id] = p;
        delivered++;
      }),
    );
  add('Email');
  add('Search');
  return {
    controls: [{ id: 'observer', kind: 'select', label: { pt: 'Observador', en: 'Observer' }, value: 'Analytics', options: all.map((a) => ({ value: a, label: a })) }],
    actions: [
      { id: 'subscribe', label: { pt: 'Inscrever', en: 'Subscribe' } },
      { id: 'unsubscribe', label: { pt: 'Cancelar inscrição', en: 'Unsubscribe' } },
      { id: 'publish', label: { pt: 'Publicar novo preço', en: 'Publish a new price' } },
    ],
    act(action, v) {
      const id = v['observer'];
      if (action === 'publish') {
        price += 10;
        naive.setPrice(price, () => naiveCount['Email']++, () => naiveCount['Search']++);
        const ids = subject.ids;
        subject.publish(price);
        const missed = ids.filter((i) => !(i in naiveCount));
        const extra = Object.keys(naiveCount).filter((i) => !ids.includes(i));
        return {
          without: [
            note(`Email e Search chamados diretamente com ${price}`, `Email and Search called directly with ${price}`),
            ...missed.map((m) => note(`${m} se inscreveu, mas não foi avisado`, `${m} subscribed but was not notified`, 'bad')),
            ...extra.map((m) => note(`${m} cancelou, mas continua recebendo`, `${m} unsubscribed but still receives it`, 'bad')),
          ],
          with: [step('subject', `publish(${price})`, `publish(${price})`), ...ids.map((i) => step(i, `${i} recebeu ${received[i]}`, `${i} received ${received[i]}`, 'ok')), ...(ids.length ? [] : [note('Nenhum observador inscrito', 'No observer subscribed')])],
        };
      }
      if (action === 'subscribe') {
        const known = off.has(id);
        if (!known) add(id);
        return { without: [note(id in naiveCount ? `${id} já é chamado no código` : `Incluir ${id} exige alterar NaiveCatalog`, id in naiveCount ? `${id} is already called in the code` : `Adding ${id} requires changing NaiveCatalog`, id in naiveCount ? 'info' : 'bad')], with: [step(id, known ? `${id} já estava inscrito` : `${id} inscrito em tempo de execução`, known ? `${id} was already subscribed` : `${id} subscribed at run time`, 'ok')] };
      }
      off.get(id)?.();
      off.delete(id);
      return { without: [note(`Remover ${id} exige alterar NaiveCatalog`, `Removing ${id} requires changing NaiveCatalog`, 'bad')], with: [step('subject', `${id} não receberá os próximos eventos`, `${id} will not receive the next events`, 'ok')] };
    },
    facts: () => [fact('Observadores', 'Observers', '2 (Email, Search)', `${subject.ids.length}${subject.ids.length ? ` (${subject.ids.join(', ')})` : ''}`), fact('Notificações entregues', 'Notifications delivered', naiveCount['Email'] + naiveCount['Search'], delivered)],
    diagram: () => ({ nodes: [node('subject', 'Subject', 'class', 0, 0.5), ...subject.ids.map((id, i) => node(id, id, 'client', 1.4 + (i % 2) * 1.2, Math.floor(i / 2)))], edges: edges(...subject.ids.map((i) => `subject>${i}`)) }),
  };
}

// #region snippet:state-naive
/** Três booleanos permitem 8 combinações; só algumas fazem sentido */
export class NaiveOrder {
  paid = false;
  shipped = false;
  cancelled = false;

  pay(): void { this.paid = true; }
  ship(): void { this.shipped = true; }
  deliver(): void { /* esqueceram de verificar o envio */ }
  cancel(): void { this.cancelled = true; }
}
// #endregion

// #region snippet:state
export type OrderEvent = 'pay' | 'ship' | 'deliver' | 'cancel';

export interface OrderState {
  readonly name: string;
  /** Próximo estado para cada evento aceito; ausente = transição inválida */
  readonly on: Partial<Record<OrderEvent, () => OrderState>>;
}

export const created: OrderState = { name: 'created', on: { pay: () => paid, cancel: () => cancelled } };
export const paid: OrderState = { name: 'paid', on: { ship: () => shipped, cancel: () => cancelled } };
export const shipped: OrderState = { name: 'shipped', on: { deliver: () => delivered } };
export const delivered: OrderState = { name: 'delivered', on: {} };
export const cancelled: OrderState = { name: 'cancelled', on: {} };

export class Order {
  state: OrderState = created;

  fire(event: OrderEvent): boolean {
    const next = this.state.on[event];
    if (!next) return false;
    this.state = next();
    return true;
  }
}
// #endregion

export function stateDemo(): PatternDemo {
  const order = new Order();
  const naive = new NaiveOrder();
  let rejected = 0;
  const flags = () => ['paid', 'shipped', 'cancelled'].filter((k) => naive[k as 'paid']).join(' + ') || 'created';
  const inconsistent = () => (naive.cancelled && naive.shipped) || (naive.shipped && !naive.paid);
  const events: OrderEvent[] = ['pay', 'ship', 'deliver', 'cancel'];
  return {
    controls: [],
    actions: [
      { id: 'pay', label: { pt: 'Pagar', en: 'Pay' } },
      { id: 'ship', label: { pt: 'Enviar', en: 'Ship' } },
      { id: 'deliver', label: { pt: 'Entregar', en: 'Deliver' } },
      { id: 'cancel', label: { pt: 'Cancelar', en: 'Cancel' } },
    ],
    act(action) {
      const event = events.find((e) => e === action)!;
      const from = order.state.name;
      naive[event]();
      const ok = order.fire(event);
      if (!ok) rejected++;
      return {
        without: [note(`${event}() → ${flags()}`, `${event}() → ${flags()}`, inconsistent() ? 'bad' : 'info'), ...(inconsistent() ? [note('Combinação impossível no negócio', 'A combination that cannot exist in the business', 'bad')] : [])],
        with: [step(from, `Evento "${event}" em "${from}"`, `Event "${event}" in "${from}"`), ok ? step(order.state.name, `Transição válida: ${from} → ${order.state.name}`, `Valid transition: ${from} → ${order.state.name}`, 'ok') : step(from, `Transição inválida recusada; estado continua "${from}"`, `Invalid transition refused; the state is still "${from}"`, 'bad')],
      };
    },
    facts: () => [fact('Estado', 'State', flags(), order.state.name), fact('Estado consistente?', 'Consistent state?', inconsistent() ? { pt: 'não', en: 'no' } : { pt: 'sim', en: 'yes' }, { pt: 'sim', en: 'yes' }), fact('Transições inválidas recusadas', 'Invalid transitions refused', 0, rejected)],
    diagram: () => ({
      nodes: [node('created', 'created', 'class', 0, 0), node('paid', 'paid', 'class', 1.2, 0), node('shipped', 'shipped', 'class', 2.4, 0), node('delivered', 'delivered', 'store', 2.4, 1), node('cancelled', 'cancelled', 'store', 0.6, 1)],
      edges: edges('created>paid', 'paid>shipped', 'shipped>delivered', 'created>cancelled', 'paid>cancelled'),
    }),
  };
}

// #region snippet:strategy-naive
export function freightNaive(kind: string, kg: number, km: number): number {
  if (kind === 'economy') return 8 + kg * 0.5 + km * 0.02;
  else if (kind === 'express') return 20 + kg * 1.2 + km * 0.05;
  else if (kind === 'pickup') return 0;
  return NaN;
}

/** A lista de opções vive separada dos cálculos; "pickup" ficou de fora */
export const NAIVE_KINDS = ['economy', 'express'];
// #endregion

// #region snippet:strategy
export interface FreightStrategy {
  readonly id: string;
  cost(kg: number, km: number): number;
}

export const STRATEGIES: readonly FreightStrategy[] = [
  { id: 'economy', cost: (kg, km) => 8 + kg * 0.5 + km * 0.02 },
  { id: 'express', cost: (kg, km) => 20 + kg * 1.2 + km * 0.05 },
  { id: 'pickup', cost: () => 0 },
];

export class FreightCalculator {
  constructor(private strategy: FreightStrategy) {}
  use(strategy: FreightStrategy): void {
    this.strategy = strategy;
  }
  quote(kg: number, km: number): number {
    return this.strategy.cost(kg, km);
  }
}
// #endregion

export function strategyDemo(): PatternDemo {
  const calculator = new FreightCalculator(STRATEGIES[0]);
  let current = 'economy';
  let last: [L, L] | null = null;
  const label: Record<string, L> = { economy: { pt: 'Econômico', en: 'Economy' }, express: { pt: 'Expresso', en: 'Express' }, pickup: { pt: 'Retirada na loja', en: 'Store pickup' } };
  return {
    controls: [
      { id: 'kind', kind: 'select', label: { pt: 'Estratégia de frete', en: 'Freight strategy' }, value: 'economy', options: STRATEGIES.map((s) => ({ value: s.id, label: label[s.id] })) },
      { id: 'kg', kind: 'number', label: { pt: 'Peso (kg)', en: 'Weight (kg)' }, value: '4', min: 1, max: 100 },
      { id: 'km', kind: 'number', label: { pt: 'Distância (km)', en: 'Distance (km)' }, value: '600', min: 1, max: 5000 },
    ],
    actions: [
      { id: 'quote', label: { pt: 'Calcular frete', en: 'Quote freight' } },
      { id: 'cheapest', label: { pt: 'Encontrar o mais barato', en: 'Find the cheapest' } },
    ],
    act(action, v) {
      const kg = Number(v['kg']);
      const km = Number(v['km']);
      if (action === 'cheapest') {
        const naiveBest = NAIVE_KINDS.reduce((a, b) => (freightNaive(a, kg, km) <= freightNaive(b, kg, km) ? a : b));
        const best = STRATEGIES.reduce((a, b) => (a.cost(kg, km) <= b.cost(kg, km) ? a : b));
        current = best.id;
        last = [money(freightNaive(naiveBest, kg, km)), money(best.cost(kg, km))];
        return {
          without: [note(`Comparou só ${NAIVE_KINDS.length} opções: ${label[naiveBest].pt}, ${last[0].pt}`, `Compared only ${NAIVE_KINDS.length} options: ${label[naiveBest].en}, ${last[0].en}`, naiveBest === best.id ? 'ok' : 'bad')],
          with: [...STRATEGIES.map((s) => step('strategy', `${label[s.id].pt}: ${money(s.cost(kg, km)).pt}`, `${label[s.id].en}: ${money(s.cost(kg, km)).en}`)), step('context', `Melhor: ${label[best.id].pt}`, `Best: ${label[best.id].en}`, 'ok')],
        };
      }
      current = v['kind'];
      calculator.use(STRATEGIES.find((s) => s.id === current)!);
      last = [money(freightNaive(current, kg, km)), money(calculator.quote(kg, km))];
      return {
        without: [note(`if/else até achar "${current}": ${last[0].pt}`, `if/else until "${current}" is found: ${last[0].en}`, 'ok')],
        with: [step('client', `Escolhe ${label[current].pt}`, `Picks ${label[current].en}`), step('context', 'calculator.quote() delega o cálculo', 'calculator.quote() delegates the calculation'), step('strategy', `Frete: ${last[1].pt}`, `Freight: ${last[1].en}`, 'ok')],
      };
    },
    facts: () => [fact('Último frete', 'Last quote', last ? last[0] : '—', last ? last[1] : '—'), fact('Opções consideradas na comparação', 'Options considered when comparing', NAIVE_KINDS.length, STRATEGIES.length), fact('Incluir uma estratégia', 'Adding a strategy', { pt: 'editar if e lista', en: 'edit the if and the list' }, { pt: 'um objeto novo', en: 'one new object' })],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('context', 'FreightCalculator', 'class', 1.3, 0), node('strategy', label[current], 'class', 2.6, 0)], edges: edges('client>context', 'context>strategy') }),
  };
}

// #region snippet:template-method-naive
export function importCsvNaive(raw: string): number[] {
  const rows = raw.split(';').map(Number);
  return rows.filter((n) => Number.isFinite(n) && n > 0);
}

export function importJsonNaive(raw: string): number[] {
  return JSON.parse(raw) as number[]; // copiaram a função e a validação ficou para trás
}
// #endregion

// #region snippet:template-method
export abstract class Importer {
  /** O esqueleto é fixo: nenhuma subclasse consegue pular a validação */
  import(raw: string): number[] {
    return this.parse(raw).filter((n) => this.isValid(n));
  }

  protected abstract parse(raw: string): number[];

  private isValid(n: number): boolean {
    return Number.isFinite(n) && n > 0;
  }
}

export class CsvImporter extends Importer {
  protected parse(raw: string): number[] {
    return raw.split(';').map(Number);
  }
}

export class JsonImporter extends Importer {
  protected parse(raw: string): number[] {
    return JSON.parse(raw) as number[];
  }
}
// #endregion

export function templateMethodDemo(): PatternDemo {
  let saved: [number, number] = [0, 0];
  let kind = 'json';
  return {
    controls: [
      { id: 'kind', kind: 'select', label: { pt: 'Formato', en: 'Format' }, value: 'json', options: [{ value: 'csv', label: 'CSV' }, { value: 'json', label: 'JSON' }] },
      { id: 'invalid', kind: 'check', label: { pt: 'Incluir valor inválido (-5)', en: 'Include an invalid value (-5)' }, value: 'true' },
    ],
    actions: [{ id: 'import', label: { pt: 'Importar arquivo', en: 'Import file' } }],
    act(_, v) {
      kind = v['kind'];
      const data = v['invalid'] === 'true' ? [10, -5, 30] : [10, 20, 30];
      const raw = kind === 'csv' ? data.join(';') : JSON.stringify(data);
      const naive = kind === 'csv' ? importCsvNaive(raw) : importJsonNaive(raw);
      const real = (kind === 'csv' ? new CsvImporter() : new JsonImporter()).import(raw);
      const bad = naive.some((n) => n <= 0);
      if (bad) saved = [saved[0] + 1, saved[1]];
      return {
        without: [note(`${raw} → [${naive.join(', ')}]${bad ? ' — valor inválido gravado' : ''}`, `${raw} → [${naive.join(', ')}]${bad ? ' — invalid value saved' : ''}`, bad ? 'bad' : 'ok')],
        with: [step('client', `import(${raw})`, `import(${raw})`), step('base', 'Importer.import() define a sequência', 'Importer.import() defines the sequence'), step('sub', `parse() de ${kind.toUpperCase()}`, `${kind.toUpperCase()} parse()`), step('base', `Validação comum: [${real.join(', ')}]`, `Shared validation: [${real.join(', ')}]`, 'ok')],
      };
    },
    facts: () => [fact('Valores inválidos gravados', 'Invalid values saved', saved[0], saved[1])],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('base', 'Importer', 'abstract', 1.3, 0), node('sub', kind === 'csv' ? 'CsvImporter' : 'JsonImporter', 'class', 1.3, 1)], edges: edges('client>base', 'sub..>base', 'base>sub') }),
  };
}

// #region snippet:visitor-naive
export function taxNaive(item: object): number {
  if (item instanceof Goods) return item.price * 0.17;
  if (item instanceof Service) return item.hours * item.rate * 0.05;
  return 0; // Subscription não foi tratada: imposto zero, sem aviso
}
// #endregion

// #region snippet:visitor
export interface ItemVisitor<R> {
  goods(item: Goods): R;
  service(item: Service): R;
  subscription(item: Subscription): R; // tipo novo? o compilador cobra todos os visitantes
}

export class Goods {
  constructor(readonly price: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.goods(this); }
}

export class Service {
  constructor(readonly hours: number, readonly rate: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.service(this); }
}

export class Subscription {
  constructor(readonly months: number, readonly monthly: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.subscription(this); }
}

export const taxVisitor: ItemVisitor<number> = {
  goods: (i) => i.price * 0.17,
  service: (i) => i.hours * i.rate * 0.05,
  subscription: (i) => i.months * i.monthly * 0.1,
};

export const totalVisitor: ItemVisitor<number> = {
  goods: (i) => i.price,
  service: (i) => i.hours * i.rate,
  subscription: (i) => i.months * i.monthly,
};
// #endregion

export function visitorDemo(): PatternDemo {
  const items = [new Goods(200), new Service(10, 100), new Subscription(12, 50)];
  let last: [L, L] | null = null;
  let op = 'tax';
  return {
    controls: [{ id: 'op', kind: 'select', label: { pt: 'Operação', en: 'Operation' }, value: 'tax', options: [{ value: 'tax', label: { pt: 'Imposto', en: 'Tax' } }, { value: 'total', label: { pt: 'Total bruto', en: 'Gross total' } }] }],
    actions: [{ id: 'visit', label: { pt: 'Percorrer os itens', en: 'Visit the items' } }],
    act(_, v) {
      op = v['op'];
      const visitor = op === 'tax' ? taxVisitor : totalVisitor;
      const values = items.map((i) => i.accept(visitor));
      const sum = money(values.reduce((a, b) => a + b, 0));
      const naive = money(items.reduce((a: number, i) => a + taxNaive(i), 0));
      last = [op === 'tax' ? naive : { pt: 'não implementado', en: 'not implemented' }, sum];
      const names = ['Goods', 'Service', 'Subscription'];
      return {
        without: [op === 'tax' ? note(`Imposto: ${naive.pt} — a assinatura ficou com imposto zero`, `Tax: ${naive.en} — the subscription got zero tax`, 'bad') : note('Operação nova: outra sequência de instanceof para escrever', 'New operation: another instanceof chain to write', 'bad')],
        with: [step('visitor', `Visitante: ${op}`, `Visitor: ${op}`), ...values.map((val, i) => step(names[i], `${names[i]}.accept(): ${money(val).pt}`, `${names[i]}.accept(): ${money(val).en}`)), step('visitor', `Resultado: ${sum.pt}`, `Result: ${sum.en}`, 'ok')],
      };
    },
    facts: () => [fact('Último resultado', 'Last result', last ? last[0] : '—', last ? last[1] : '—'), fact('Tipo esquecido', 'Forgotten type', { pt: 'falha silenciosa', en: 'silent failure' }, { pt: 'erro de compilação', en: 'compile error' })],
    diagram: () => ({ nodes: [node('visitor', op === 'tax' ? 'taxVisitor' : 'totalVisitor', 'class', 0, 1), ...['Goods', 'Service', 'Subscription'].map((n, i) => node(n, n, 'client', 1.5, i))], edges: edges('visitor>Goods', 'visitor>Service', 'visitor>Subscription') }),
  };
}
