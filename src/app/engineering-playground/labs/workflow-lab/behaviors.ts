import { L } from '../../../i18n/i18n';
import { l } from '../../lab.model';
import { Value, Variables } from './workflow.model';

export interface Behavior {
  name: L;
  /** Variáveis lidas e gravadas, exibidas no editor */
  reads: string[];
  writes: string[];
  run: (vars: Variables, random: () => number) => Variables;
}

const n = (v: Value | undefined, fallback: number): number => (typeof v === 'number' ? v : fallback);

/**
 * Únicos comportamentos que uma Service Task pode ter. São funções locais com regras fixas:
 * nada é chamado pela rede e nenhum código vem do arquivo BPMN (só o identificador da lista).
 */
export const BEHAVIORS: Record<string, Behavior> = {
  notify: { name: l('Registrar notificação', 'Record notification'), reads: [], writes: ['notified'], run: () => ({ notified: true }) },
  'credit-score': {
    name: l('Calcular score de crédito', 'Calculate credit score'),
    reads: ['amount', 'income'],
    writes: ['score'],
    run: (v, r) => ({ score: Math.max(0, Math.min(1000, Math.round(850 - (n(v['amount'], 10_000) / Math.max(1, n(v['income'], 5000))) * 60 + (r() - 0.5) * 100))) }),
  },
  'budget-check': { name: l('Consultar orçamento', 'Check budget'), reads: ['amount', 'budget'], writes: ['withinBudget'], run: (v) => ({ withinBudget: n(v['amount'], 0) <= n(v['budget'], 10_000) }) },
  'document-check': { name: l('Validar documento', 'Validate document'), reads: ['pages'], writes: ['complete'], run: (v, r) => ({ complete: n(v['pages'], 1) > 0 && r() < 0.8 }) },
  'risk-quote': {
    name: l('Cotar o seguro', 'Quote the insurance'),
    reads: ['assetValue', 'claims'],
    writes: ['risk', 'premium'],
    run: (v) => {
      const risk = Math.min(100, 20 + n(v['claims'], 0) * 25 + Math.round(n(v['assetValue'], 50_000) / 10_000));
      return { risk, premium: Math.round(n(v['assetValue'], 50_000) * (0.02 + risk / 2000)) };
    },
  },
  payment: { name: l('Processar pagamento', 'Process payment'), reads: [], writes: ['paid'], run: () => ({ paid: true }) },
  'create-access': { name: l('Criar acessos', 'Create accounts'), reads: [], writes: ['accessReady'], run: () => ({ accessReady: true }) },
  'vacation-balance': { name: l('Consultar saldo de férias', 'Check vacation balance'), reads: ['days', 'balance'], writes: ['hasBalance'], run: (v) => ({ hasBalance: n(v['days'], 0) <= n(v['balance'], 30) }) },
  'classify-ticket': { name: l('Classificar chamado', 'Classify ticket'), reads: ['affectedUsers'], writes: ['severity'], run: (v) => ({ severity: n(v['affectedUsers'], 1) >= 50 ? 'critical' : 'normal' }) },
  'run-tests': { name: l('Executar testes', 'Run tests'), reads: ['attempt'], writes: ['testsPassed', 'attempt'], run: (v, r) => ({ testsPassed: r() < 0.75, attempt: n(v['attempt'], 0) + 1 }) },
  deploy: { name: l('Publicar versão', 'Deploy version'), reads: [], writes: ['deployed'], run: () => ({ deployed: true }) },
  rollback: { name: l('Reverter versão', 'Roll back version'), reads: [], writes: ['deployed'], run: () => ({ deployed: false }) },
  'health-check': { name: l('Verificar saúde', 'Check health'), reads: [], writes: ['healthy'], run: (_, r) => ({ healthy: r() < 0.8 }) },
};

export const BEHAVIOR_IDS = Object.keys(BEHAVIORS);
