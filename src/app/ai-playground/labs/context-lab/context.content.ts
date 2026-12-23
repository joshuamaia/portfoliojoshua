import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';
import { Role, Strategy } from './context.engine';

/** Conversa fictícia (Projeto Órion, inventado para a demonstração) com fatos rastreáveis */
export const SYSTEM: L = l(
  'Você é o assistente do Projeto Órion (fictício). Responda de forma objetiva e use as decisões já tomadas na conversa.',
  'You are the assistant for Project Orion (fictional). Answer concisely and use the decisions already made in the conversation.',
);

export const CONVERSATION: { role: Role; text: L; important?: boolean }[] = [
  { role: 'user', important: true, text: l('Olá! Sou a Marina, gerente do Projeto Órion. O código interno do projeto é ORN-4821 e o prazo final de entrega é 15 de março.', 'Hi! I am Marina, manager of Project Orion. The internal project code is ORN-4821 and the final delivery deadline is March 15.') },
  { role: 'assistant', text: l('Olá, Marina! Anotei o projeto ORN-4821 com entrega em 15 de março. Como posso ajudar no planejamento?', 'Hi, Marina! I noted project ORN-4821 with delivery on March 15. How can I help with planning?') },
  { role: 'user', text: l('Precisamos migrar o sistema legado de faturamento para a nuvem. O orçamento aprovado é de R$ 480 mil e a equipe tem seis pessoas.', 'We need to migrate the legacy billing system to the cloud. The approved budget is R$ 480 thousand and the team has six people.') },
  { role: 'assistant', text: l('Sugiro três fases: inventário das integrações e dos dados, migração incremental por módulo com execução em paralelo do sistema antigo e, por fim, desligamento do legado após um mês de estabilidade. Com seis pessoas, duas frentes podem trabalhar ao mesmo tempo.', 'I suggest three phases: an inventory of integrations and data, incremental migration by module with the old system running in parallel and, finally, decommissioning the legacy after a month of stability. With six people, two workstreams can run at the same time.') },
  { role: 'user', important: true, text: l('Uma restrição importante: os dados de clientes não podem sair da região sa-east-1, por exigência de compliance.', 'An important constraint: customer data cannot leave the sa-east-1 region, for compliance reasons.') },
  { role: 'assistant', text: l('Entendido. Todos os bancos, filas e backups ficarão em sa-east-1, e a replicação entre regiões fica desativada para dados de clientes.', 'Understood. All databases, queues and backups will stay in sa-east-1, and cross-region replication is disabled for customer data.') },
  { role: 'user', text: l('Qual banco de dados você recomenda para o novo módulo de relatórios?', 'Which database do you recommend for the new reporting module?') },
  { role: 'assistant', text: l('Para relatórios com consultas analíticas moderadas, PostgreSQL gerenciado com réplicas de leitura atende bem e reduz o custo de operação. Se o volume crescer muito, avalie um data warehouse depois.', 'For reports with moderate analytical queries, managed PostgreSQL with read replicas works well and lowers operating cost. If volume grows a lot, consider a data warehouse later.') },
  { role: 'user', text: l('Decidimos usar PostgreSQL. Também queremos filas para processar notas fiscais de forma assíncrona.', 'We decided to use PostgreSQL. We also want queues to process invoices asynchronously.') },
  { role: 'assistant', text: l('Para as notas fiscais, uma fila com confirmação por mensagem e fila de mensagens mortas resolve: reprocessamento seguro e visibilidade das falhas.', 'For invoices, a queue with per-message acknowledgment and a dead-letter queue does the job: safe reprocessing and visibility of failures.') },
  { role: 'user', text: l('Monte um checklist da migração considerando tudo o que conversamos: prazo, orçamento, região e banco de dados.', 'Put together a migration checklist considering everything we discussed: deadline, budget, region and database.') },
];

export const DOCUMENTS: { id: string; title: L; text: L }[] = [
  {
    id: 'doc-nfr',
    title: l('Requisitos não funcionais', 'Non-functional requirements'),
    text: l(
      'Documento anexado — Requisitos não funcionais do faturamento (fictício). Disponibilidade mínima de 99,9% ao mês. Tempo de resposta p95 abaixo de 400 ms nas consultas de fatura. Retenção de documentos fiscais por cinco anos. Criptografia em trânsito e em repouso. Registros de auditoria para toda alteração de fatura. Janela de manutenção aos domingos, das 2h às 4h.',
      'Attached document — Billing non-functional requirements (fictional). Minimum availability of 99.9% per month. p95 response time below 400 ms for invoice queries. Tax documents retained for five years. Encryption in transit and at rest. Audit logs for every invoice change. Maintenance window on Sundays, from 2 a.m. to 4 a.m.',
    ),
  },
  {
    id: 'doc-kickoff',
    title: l('Ata do kickoff', 'Kickoff minutes'),
    text: l(
      'Documento anexado — Ata da reunião de kickoff (fictícia). Participantes: gerência do projeto, arquitetura, operações e financeiro. Decidido que as entregas serão quinzenais, com demonstração ao final de cada ciclo. Riscos levantados: dependência de um fornecedor de emissão fiscal, conhecimento concentrado em duas pessoas sobre o legado e janela curta para testes de carga.',
      'Attached document — Kickoff meeting minutes (fictional). Attendees: project management, architecture, operations and finance. It was decided that deliveries will be biweekly, with a demo at the end of each cycle. Risks raised: dependency on a tax-invoicing vendor, knowledge of the legacy concentrated in two people and a short window for load testing.',
    ),
  },
];

export const FACTS: { id: string; label: L; needle: L }[] = [
  { id: 'name', label: l('Nome da gerente (Marina)', 'Manager’s name (Marina)'), needle: l('Marina', 'Marina') },
  { id: 'code', label: l('Código do projeto (ORN-4821)', 'Project code (ORN-4821)'), needle: l('ORN-4821', 'ORN-4821') },
  { id: 'deadline', label: l('Prazo (15 de março)', 'Deadline (March 15)'), needle: l('15 de março', 'March 15') },
  { id: 'budget', label: l('Orçamento (R$ 480 mil)', 'Budget (R$ 480 thousand)'), needle: l('480', '480') },
  { id: 'region', label: l('Região obrigatória (sa-east-1)', 'Mandatory region (sa-east-1)'), needle: l('sa-east-1', 'sa-east-1') },
  { id: 'db', label: l('Banco escolhido (PostgreSQL)', 'Chosen database (PostgreSQL)'), needle: l('PostgreSQL', 'PostgreSQL') },
  { id: 'sla', label: l('Disponibilidade (99,9%)', 'Availability (99.9%)'), needle: l('99,9%', '99.9%') },
];

export const SUMMARY_HEADER: L = l('Resumo da conversa anterior (compactação extrativa):', 'Summary of the earlier conversation (extractive compaction):');

export const STRATEGY_TEXT: Record<Strategy, { name: L; text: L }> = {
  none: { name: l('Nenhuma', 'None'), text: l('Envia tudo; se passar do limite, a requisição seria rejeitada (ou truncada pelo provedor).', 'Sends everything; past the limit, the request would be rejected (or truncated by the provider).') },
  'drop-oldest': { name: l('Remover antigas', 'Drop oldest'), text: l('Janela deslizante: descarta as mensagens mais antigas (depois os documentos) até caber.', 'Sliding window: drops the oldest messages (then documents) until it fits.') },
  priority: { name: l('Priorização', 'Prioritization'), text: l('Descarta primeiro o que não está marcado como importante; sistema e última mensagem ficam sempre.', 'Drops what is not marked important first; system and last message always stay.') },
  compact: { name: l('Compactação', 'Compaction'), text: l('Troca as mensagens antigas por um resumo extrativo (primeira frase de cada). Demonstrativo: um LLM faria um resumo melhor.', 'Replaces old messages with an extractive summary (first sentence of each). Demonstrative: an LLM would summarize better.') },
};

export const ROLE_NAMES: Record<Role | 'summary', L> = {
  system: l('Sistema', 'System'),
  document: l('Documento', 'Document'),
  user: l('Usuário', 'User'),
  assistant: l('Assistente', 'Assistant'),
  summary: l('Resumo', 'Summary'),
};

export const CODE: CodeRef[] = [
  { id: 'fit', title: l('Estratégias de encaixe na janela (context.engine.ts)', 'Window fitting strategies (context.engine.ts)') },
  { id: 'tokenize', title: l('Contagem de tokens com cl100k_base (core/tokenizer.core.ts)', 'Token counting with cl100k_base (core/tokenizer.core.ts)') },
];

export const TEXT = {
  window: l('Janela de contexto', 'Context window'),
  capacity: l('Capacidade (tokens)', 'Capacity (tokens)'),
  reserve: l('Reservado para a resposta', 'Reserved for the answer'),
  strategy: l('Estratégia', 'Strategy'),
  occupancy: l('Ocupação', 'Occupancy'),
  free: l('Livre', 'Free'),
  reserved: l('Reserva', 'Reserve'),
  budget: l('Orçamento de entrada', 'Input budget'),
  warn: l('Atenção: mais de 80% do orçamento de entrada ocupado.', 'Warning: more than 80% of the input budget is used.'),
  overflow: l('Estouro: o contexto excede o orçamento em', 'Overflow: the context exceeds the budget by'),
  tokens: l('tokens', 'tokens'),
  counting: l('Contando tokens com o tokenizador local…', 'Counting tokens with the local tokenizer…'),
  error: l('Não foi possível contar os tokens neste navegador.', 'Tokens could not be counted in this browser.'),
  overheadNote: l('Contagem real com cl100k_base + 4 tokens por mensagem (aproximação do formato de chat).', 'Real count with cl100k_base + 4 tokens per message (chat format approximation).'),
  messages: l('Mensagens', 'Messages'),
  kept: l('mantida', 'kept'),
  dropped: l('descartada', 'dropped'),
  compacted: l('resumida', 'summarized'),
  important: l('Importante', 'Important'),
  remove: l('Remover', 'Remove'),
  add: l('Adicionar mensagem', 'Add message'),
  role: l('Papel', 'Role'),
  text: l('Texto', 'Text'),
  addError: l('Digite um texto de até 2 000 caracteres (máximo de 30 mensagens).', 'Type a text of up to 2,000 characters (at most 30 messages).'),
  documents: l('Documentos anexados', 'Attached documents'),
  restore: l('Restaurar conversa', 'Restore conversation'),
  summary: l('Resumo gerado (compactação demonstrativa)', 'Generated summary (demonstrative compaction)'),
  beforeAfter: l('Antes × depois da estratégia', 'Before vs after the strategy'),
  before: l('Antes', 'Before'),
  after: l('Depois', 'After'),
  facts: l('Fatos relevantes preservados', 'Relevant facts preserved'),
  lost: l('Informação perdida', 'Information lost'),
  noneLost: l('Nenhum fato rastreado foi perdido.', 'No tracked fact was lost.'),
  compare: l('Comparação de capacidades', 'Capacity comparison'),
  compareCaption: l('Mesma conversa, reserva e estratégia em janelas de tamanhos diferentes', 'Same conversation, reserve and strategy in windows of different sizes'),
  fits: l('Cabe?', 'Fits?'),
  yes: l('sim', 'yes'),
  no: l('não', 'no'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Escolha a capacidade da janela e quanto reservar para a resposta: a barra mostra a ocupação por tipo de conteúdo.', 'Choose the window capacity and how much to reserve for the answer: the bar shows occupancy by content type.'),
    l('Anexe documentos e adicione mensagens até o alerta de limite e o estouro aparecerem.', 'Attach documents and add messages until the near-limit alert and the overflow appear.'),
    l('Aplique uma estratégia (remover antigas, priorização, compactação) e veja o que foi mantido, descartado ou resumido.', 'Apply a strategy (drop oldest, prioritization, compaction) and see what was kept, dropped or summarized.'),
    l('Confira os fatos perdidos e compare as capacidades na tabela.', 'Check the lost facts and compare capacities in the table.'),
  ],
  what: l('A janela de contexto é o número máximo de tokens que o modelo processa de uma vez: instruções de sistema, documentos, histórico, a nova pergunta e a resposta.', 'The context window is the maximum number of tokens a model processes at once: system instructions, documents, history, the new question and the answer.'),
  how: l(
    'Tudo o que entra no prompt é tokenizado e somado; a resposta também consome a mesma janela, por isso é comum reservar tokens para ela. Quando a conversa cresce, a aplicação precisa decidir o que enviar: descartar mensagens antigas, priorizar o que importa ou resumir o histórico.',
    'Everything in the prompt is tokenized and added up; the answer also consumes the same window, so it is common to reserve tokens for it. When the conversation grows, the application must decide what to send: drop old messages, prioritize what matters or summarize the history.',
  ),
  where: l('Chatbots com histórico longo, assistentes com documentos anexados, RAG, agentes com muitas chamadas de ferramenta e análise de código.', 'Chatbots with long histories, assistants with attached documents, RAG, agents with many tool calls and code analysis.'),
  problem: l('Evita requisições rejeitadas por excesso de tokens, controla custo e latência e reduz a perda de informações importantes.', 'It avoids requests rejected for too many tokens, controls cost and latency and reduces the loss of important information.'),
  corporate: l('Atendimento com histórico do cliente, copilotos que leem contratos e manuais, controle de custo por conversa e políticas de memória (o que guardar, resumir ou esquecer).', 'Customer service with history, copilots that read contracts and manuals, per-conversation cost control and memory policies (what to keep, summarize or forget).'),
  algorithms: [
    { name: l('Contagem BPE', 'BPE counting'), text: l('Cada mensagem é contada com o tokenizador cl100k_base no Web Worker, mais uma sobrecarga fixa por mensagem.', 'Each message is counted with the cl100k_base tokenizer in the Web Worker, plus a fixed per-message overhead.') },
    { name: l('Janela deslizante e priorização', 'Sliding window and prioritization'), text: l('Remoção gulosa na ordem definida pela estratégia até o total caber no orçamento.', 'Greedy removal in the order defined by the strategy until the total fits the budget.') },
    { name: l('Compactação extrativa', 'Extractive compaction'), text: l('As mensagens mais antigas viram uma linha (primeira frase, até 14 palavras) num bloco de resumo.', 'The oldest messages become one line (first sentence, up to 14 words) in a summary block.') },
    { name: l('Rastreamento de fatos', 'Fact tracking'), text: l('Verifica, por busca textual, quais fatos ainda aparecem no contexto final.', 'Checks, by text search, which facts still appear in the final context.') },
  ],
  limitations: [
    l('A contagem usa cl100k_base; outros modelos contam diferente, e a sobrecarga por mensagem é aproximada.', 'Counting uses cl100k_base; other models count differently, and the per-message overhead is approximate.'),
    l('A compactação é extrativa e ingênua: perde fatos que não estão na primeira frase (de propósito, para mostrar o risco).', 'Compaction is extractive and naive: it loses facts not in the first sentence (on purpose, to show the risk).'),
    l('As capacidades são pequenas para ficarem visíveis; modelos atuais têm janelas de centenas de milhares de tokens.', 'Capacities are small to stay visible; current models have windows of hundreds of thousands of tokens.'),
  ],
  demoVsProduction: l(
    'A contagem de tokens e as estratégias são reais. Em produção, conte com o tokenizador do modelo usado, resuma com um LLM (ou guarde memória em um banco vetorial e recupere por RAG), fixe instruções críticas, meça o custo por requisição e trate o erro de excesso de contexto.',
    'Token counting and the strategies are real. In production, count with the tokenizer of the model in use, summarize with an LLM (or store memory in a vector database and retrieve it via RAG), pin critical instructions, measure cost per request and handle the context-length error.',
  ),
};
