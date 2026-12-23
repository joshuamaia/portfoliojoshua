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
  { id: 'long-history', title: l('Histórico longo por aritmética (context.engine.ts)', 'Long history by arithmetic (context.engine.ts)') },
  { id: 'generative-summary', title: l('Resumo gerativo opcional (context-lab.component.ts)', 'Optional generative summary (context-lab.component.ts)') },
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
  largeCapacity: l('Janelas grandes', 'Large windows'),
  customCapacity: l('Capacidade personalizada (64 a 1.000.000 tokens)', 'Custom capacity (64 to 1,000,000 tokens)'),
  simulatedCapacity: l('Capacidade simulada: só aritmética sobre contagens de tokens, nenhum modelo é executado e nenhuma memória proporcional à janela é alocada.', 'Simulated capacity: just arithmetic over token counts; no model runs and no memory proportional to the window is allocated.'),
  modelOk: l('A capacidade simulada cabe no modelo carregado ({m}: {n} tokens).', 'The simulated capacity fits the loaded model ({m}: {n} tokens).'),
  modelOver: l('Atenção: a capacidade simulada é maior que a do modelo carregado ({m}: {n} tokens). Um modelo real truncaria ou rejeitaria esse contexto.', 'Warning: the simulated capacity is larger than the loaded model’s ({m}: {n} tokens). A real model would truncate or reject this context.'),
  modelNoFit: l('O contexto atual + reserva também não cabe no modelo.', 'The current context + reserve does not fit the model either.'),
  strategyCompare: l('Comparação das estratégias', 'Strategy comparison'),
  strategyCaption: l('Todas as estratégias na capacidade atual ({n} tokens)', 'Every strategy at the current capacity ({n} tokens)'),
  keptCol: l('Íntegras', 'Kept'),
  compactedCol: l('Resumidas', 'Summarized'),
  droppedCol: l('Removidas', 'Removed'),
  removedTitle: l('O que saiu do contexto (estratégia atual)', 'What left the context (current strategy)'),
  nothingRemoved: l('Nada foi removido: tudo cabe na janela.', 'Nothing was removed: everything fits the window.'),
  nothingRemovedOverflow: l('Nada foi removido, mas o contexto passa do orçamento em {n} tokens: um modelo real truncaria a entrada ou recusaria a requisição.', 'Nothing was removed, but the context exceeds the budget by {n} tokens: a real model would truncate the input or reject the request.'),
  lostFacts: l('Fatos perdidos', 'Lost facts'),
  noLostFacts: l('Nenhum fato verificado foi perdido (o resumo os manteve).', 'No checked fact was lost (the summary kept them).'),
  genTitle: l('Resumo gerativo opcional (LLM local)', 'Optional generative summary (local LLM)'),
  genText: l('Pede ao LLM local um resumo das mensagens que saíram. O resumo extrativo continua sendo o usado no encaixe; o gerativo aparece ao lado para comparar tamanho e fatos preservados.', 'Asks the local LLM for a summary of the messages that left. The extractive summary is still the one used for fitting; the generative one is shown next to it to compare size and preserved facts.'),
  genRun: l('Resumir com o LLM local', 'Summarize with the local LLM'),
  genBusy: l('Resumindo…', 'Summarizing…'),
  genInstruction: l('Resuma a conversa abaixo em até 5 tópicos curtos, preservando números, datas e decisões. Não invente nada.', 'Summarize the conversation below in up to 5 short bullet points, keeping numbers, dates and decisions. Do not make anything up.'),
  extractiveSummary: l('Resumo extrativo (usado no contexto)', 'Extractive summary (used in the context)'),
  noExtractive: l('(a estratégia atual não gera resumo)', '(the current strategy produces no summary)'),
  generativeSummary: l('Resumo gerativo ({m})', 'Generative summary ({m})'),
  genNote: l('Tokens contados com o tokenizador do laboratório. “Fatos” = trechos exatos da conversa de exemplo encontrados no texto; um resumo gerativo pode parafrasear e perder a correspondência exata.', 'Tokens counted with the lab tokenizer. “Facts” = exact passages from the sample conversation found in the text; a generative summary may paraphrase and lose the exact match.'),
  longTitle: l('Histórico longo sintético', 'Synthetic long history'),
  longText: l('Repete a conversa de exemplo N vezes por aritmética (tokens medidos de um turno × N), sem gerar texto: dá para testar 100 mil turnos numa janela de 1M sem travar o navegador.', 'Repeats the sample conversation N times by arithmetic (measured tokens of one turn × N), without generating text: you can test 100 thousand turns in a 1M window without freezing the browser.'),
  turns: l('Turnos', 'Turns'),
  profile: l('Um turno = {m} mensagens = {t} tokens ({i} em mensagens importantes; resumo extrativo de {s}). Fixos (sistema + documentos): {f}.', 'One turn = {m} messages = {t} tokens ({i} in important messages; extractive summary of {s}). Fixed (system + documents): {f}.'),
  longCaption: l('{n} turnos · capacidade {c} · reserva {r}', '{n} turns · capacity {c} · reserve {r}'),
  fullTurns: l('Turnos íntegros', 'Full turns'),
  summarizedTurns: l('Resumidos', 'Summarized'),
  importantTurns: l('Só importantes', 'Important only'),
  droppedTurns: l('Descartados', 'Dropped'),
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
  math: l(
    'Disponível = capacidade − reserva para a resposta − system prompt.\nUso = Σ tokens(mensagens mantidas) / disponível.\nJanela deslizante: mantém as n mensagens mais recentes cuja soma cabe no disponível.\nCompressão = 1 − tokens(depois) / tokens(antes).',
    'Available = capacity − response reserve − system prompt.\nUsage = Σ tokens(kept messages) / available.\nSliding window: keeps the n most recent messages whose sum fits the available budget.\nCompression = 1 − tokens(after) / tokens(before).',
  ),
  technologies: ['Tokenizadores BPE', 'Sliding window', 'Sumarização extrativa', 'Memória de conversa', 'Prompt caching'],
  examples: [
    l('Escolha 1M de tokens e um histórico sintético longo: a contagem é aritmética, sem alocar o texto inteiro.', 'Pick 1M tokens and a long synthetic history: the count is arithmetic, without allocating the whole text.'),
    l('Compare janela deslizante, prioridade e resumo e veja quais informações cada estratégia perdeu.', 'Compare sliding window, priority and summary and see which information each strategy lost.'),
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
