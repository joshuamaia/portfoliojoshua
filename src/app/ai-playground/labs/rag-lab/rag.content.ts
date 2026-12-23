import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';

/** Base de conhecimento fictícia de uma empresa fictícia (Nimbus Systems): nenhum dado real */
export const SAMPLE_DOCS: { id: string; title: L; text: L }[] = [
  {
    id: 'ferias',
    title: l('Política de férias', 'Vacation policy'),
    text: l(
      'Na Nimbus Systems, cada colaborador tem direito a 30 dias de férias por ano. As férias podem ser divididas em até três períodos, sendo que um deles deve ter pelo menos 14 dias corridos. O pedido de férias deve ser registrado no portal de RH com 30 dias de antecedência. O gestor direto aprova ou recusa o pedido em até 5 dias úteis. Férias não podem começar nos dois dias anteriores a feriados ou ao descanso semanal. Colaboradores em período de experiência só podem tirar férias depois de 12 meses de contrato.',
      'At Nimbus Systems, each employee is entitled to 30 days of vacation per year. Vacation can be split into up to three periods, and one of them must be at least 14 consecutive days. Vacation requests must be filed in the HR portal 30 days in advance. The direct manager approves or rejects the request within 5 business days. Vacation cannot start in the two days before a holiday or the weekly rest day. Employees on probation can only take vacation after 12 months of contract.',
    ),
  },
  {
    id: 'incidentes',
    title: l('Procedimento de incidentes', 'Incident procedure'),
    text: l(
      'Incidentes de produção são classificados em quatro severidades. SEV1 indica indisponibilidade total de um serviço crítico e exige acionamento imediato do plantão, com resposta em até 15 minutos. SEV2 indica degradação grave, com resposta em até 30 minutos. Todo incidente SEV1 ou SEV2 precisa de um comandante de incidente, que coordena a comunicação no canal de crise. A página de status deve ser atualizada a cada 30 minutos enquanto o incidente estiver aberto. Após a resolução, a equipe escreve um postmortem sem culpados em até cinco dias úteis, com causa raiz e ações corretivas.',
      'Production incidents are classified into four severities. SEV1 means a critical service is fully unavailable and requires paging the on-call engineer immediately, with a response within 15 minutes. SEV2 means severe degradation, with a response within 30 minutes. Every SEV1 or SEV2 incident needs an incident commander, who coordinates communication in the crisis channel. The status page must be updated every 30 minutes while the incident is open. After resolution, the team writes a blameless postmortem within five business days, with the root cause and corrective actions.',
    ),
  },
  {
    id: 'deploy',
    title: l('Guia de deploy', 'Deployment guide'),
    text: l(
      'Os deploys em produção acontecem de segunda a quinta-feira, entre 10h e 16h. Toda mudança passa por revisão de código de duas pessoas e pela esteira de integração contínua com testes automatizados. O deploy usa a estratégia canário: 5% do tráfego recebe a nova versão por 20 minutos. Se a taxa de erros subir mais de 1 ponto percentual, o rollback é automático. Mudanças de banco de dados devem ser compatíveis com a versão anterior, para permitir o rollback. Deploys às sextas-feiras só com aprovação do gerente de engenharia.',
      'Production deployments happen Monday to Thursday, between 10 a.m. and 4 p.m. Every change goes through code review by two people and the continuous integration pipeline with automated tests. Deployments use the canary strategy: 5% of traffic receives the new version for 20 minutes. If the error rate rises by more than 1 percentage point, rollback is automatic. Database changes must be backward compatible with the previous version, to allow rollback. Friday deployments require approval from the engineering manager.',
    ),
  },
  {
    id: 'senhas',
    title: l('Política de senhas e acesso', 'Password and access policy'),
    text: l(
      'Senhas devem ter no mínimo 14 caracteres e não podem repetir as últimas cinco senhas. A autenticação multifator é obrigatória para e-mail, VPN e console de nuvem. Credenciais nunca devem ser gravadas no código-fonte; use o cofre de segredos corporativo. Acessos de administrador são concedidos por tempo limitado, no máximo 8 horas, e registrados em auditoria. Contas sem uso por 90 dias são desativadas automaticamente. Suspeitas de vazamento de credenciais devem ser reportadas à equipe de segurança imediatamente.',
      'Passwords must have at least 14 characters and cannot repeat the last five passwords. Multi-factor authentication is mandatory for email, VPN and the cloud console. Credentials must never be stored in source code; use the corporate secrets vault. Administrator access is granted for a limited time, at most 8 hours, and recorded in the audit log. Accounts unused for 90 days are disabled automatically. Suspected credential leaks must be reported to the security team immediately.',
    ),
  },
  {
    id: 'reembolso',
    title: l('Reembolso de despesas', 'Expense reimbursement'),
    text: l(
      'Despesas de viagem a trabalho são reembolsadas mediante nota fiscal enviada pelo sistema financeiro em até 15 dias após a viagem. O limite diário de alimentação é de R$ 120 em capitais e R$ 90 nas demais cidades. Passagens aéreas devem ser compradas com pelo menos 7 dias de antecedência, em classe econômica. Despesas acima de R$ 2.000 precisam de aprovação prévia do diretor da área. O reembolso é pago na folha de pagamento do mês seguinte à aprovação.',
      'Business travel expenses are reimbursed upon an invoice submitted through the finance system within 15 days after the trip. The daily meal limit is R$ 120 in state capitals and R$ 90 in other cities. Flights must be booked at least 7 days in advance, in economy class. Expenses above R$ 2,000 need prior approval from the area director. Reimbursement is paid in the payroll of the month following approval.',
    ),
  },
];

export const QUESTIONS: L[] = [
  l('Com quanta antecedência devo pedir férias?', 'How far in advance should I request vacation?'),
  l('Qual o tempo de resposta para um incidente SEV1?', 'What is the response time for a SEV1 incident?'),
  l('Como funciona o rollback no deploy canário?', 'How does rollback work in the canary deployment?'),
  l('Onde guardar credenciais e senhas?', 'Where should credentials and passwords be stored?'),
  l('Qual o limite diário de alimentação em viagem?', 'What is the daily meal limit when traveling?'),
  l('Qual é a capital da Austrália?', 'What is the capital of Australia?'),
];

export const PROMPT = {
  system: l(
    'Você é um assistente da base de conhecimento. Responda somente com base nos trechos abaixo e cite as fontes entre colchetes. Se a resposta não estiver nos trechos, diga que não sabe.',
    'You are a knowledge base assistant. Answer only based on the passages below and cite the sources in brackets. If the answer is not in the passages, say you do not know.',
  ),
  context: l('Trechos recuperados', 'Retrieved passages'),
  question: l('Pergunta', 'Question'),
};

export const STAGES: { id: string; name: L; text: L }[] = [
  { id: 'docs', name: l('Documentos', 'Documents'), text: l('documentos', 'documents') },
  { id: 'chunks', name: l('Chunking', 'Chunking'), text: l('chunks', 'chunks') },
  { id: 'vectors', name: l('Vetorização', 'Vectorization'), text: l('termos (dimensões)', 'terms (dimensions)') },
  { id: 'index', name: l('Indexação', 'Indexing'), text: l('associações termo → chunk', 'term → chunk postings') },
  { id: 'retrieval', name: l('Recuperação', 'Retrieval'), text: l('trechos recuperados', 'retrieved passages') },
  { id: 'context', name: l('Construção do contexto', 'Context building'), text: l('tokens no contexto', 'context tokens') },
  { id: 'answer', name: l('Resposta', 'Answer'), text: l('frases extraídas', 'extracted sentences') },
];

export const CODE: CodeRef[] = [
  { id: 'semantic-retrieve', title: l('Recuperação semântica (rag.engine.ts)', 'Semantic retrieval (rag.engine.ts)') },
  { id: 'verify', title: l('Verificação de ancoragem da resposta gerativa (rag.engine.ts)', 'Generative answer grounding check (rag.engine.ts)') },
  { id: 'compact-context', title: l('Contexto enxuto para modelos pequenos (rag.engine.ts)', 'Compact context for small models (rag.engine.ts)') },
  { id: 'check-generation', title: l('Critérios de aceitação e fallback extrativo (rag.engine.ts)', 'Acceptance criteria and extractive fallback (rag.engine.ts)') },
  { id: 'chunking', title: l('Chunking com sobreposição (core/chunking.ts)', 'Chunking with overlap (core/chunking.ts)') },
  { id: 'index', title: l('Vetorização e índice invertido (rag.engine.ts)', 'Vectorization and inverted index (rag.engine.ts)') },
  { id: 'retrieve', title: l('Recuperação Top-K (rag.engine.ts)', 'Top-K retrieval (rag.engine.ts)') },
  { id: 'prompt', title: l('Montagem do contexto (rag.engine.ts)', 'Context assembly (rag.engine.ts)') },
  { id: 'answer', title: l('Resposta extrativa (rag.engine.ts)', 'Extractive answer (rag.engine.ts)') },
  { id: 'tfidf', title: l('TF-IDF (core/vector.ts)', 'TF-IDF (core/vector.ts)') },
];

export const TEXT = {
  pipeline: l('Pipeline RAG', 'RAG pipeline'),
  documents: l('Documentos', 'Documents'),
  fictional: l('Base de conhecimento fictícia (empresa Nimbus Systems, inventada para a demonstração).', 'Fictional knowledge base (Nimbus Systems, a company invented for the demo).'),
  remove: l('Remover', 'Remove'),
  restore: l('Restaurar exemplos', 'Restore samples'),
  addTitle: l('Adicionar documento', 'Add document'),
  docTitle: l('Título', 'Title'),
  docText: l('Conteúdo', 'Content'),
  add: l('Adicionar', 'Add'),
  addError: l('Informe título e conteúdo (até 20 000 caracteres; máximo de 12 documentos).', 'Provide a title and content (up to 20,000 characters; at most 12 documents).'),
  chunking: l('Chunking', 'Chunking'),
  chunkSize: l('Tamanho do chunk (caracteres)', 'Chunk size (characters)'),
  overlap: l('Sobreposição (caracteres)', 'Overlap (characters)'),
  chunksOf: l('Chunks do documento', 'Chunks of document'),
  overlapLegend: l('Trecho sublinhado = sobreposição com o chunk anterior.', 'Underlined part = overlap with the previous chunk.'),
  question: l('Pergunta', 'Question'),
  ask: l('Perguntar', 'Ask'),
  suggestions: l('Sugestões', 'Suggestions'),
  topK: l('Top-K (trechos recuperados)', 'Top-K (passages retrieved)'),
  results: l('Recuperação: ranking por relevância', 'Retrieval: relevance ranking'),
  queryTerms: l('Termos da pergunta', 'Question terms'),
  candidates: l('candidatos pelo índice invertido', 'candidates from the inverted index'),
  noHits: l('Nenhum trecho compartilha termos com a pergunta: um RAG bem construído deve responder “não sei” em vez de inventar.', 'No passage shares terms with the question: a well-built RAG should answer “I don’t know” instead of making something up.'),
  score: l('similaridade', 'similarity'),
  context: l('Contexto que seria enviado ao LLM (hipoteticamente)', 'Context that would be sent to the LLM (hypothetically)'),
  contextNote: l('Nada é enviado: este texto apenas mostra o que um sistema RAG real passaria ao modelo.', 'Nothing is sent: this text only shows what a real RAG system would pass to the model.'),
  tokens: l('tokens (cl100k_base)', 'tokens (cl100k_base)'),
  answer: l('Resposta extrativa (simulada, sem LLM)', 'Extractive answer (simulated, no LLM)'),
  answerNote: l('Um LLM redigiria a resposta; aqui são copiadas as frases dos trechos mais parecidas com a pergunta, com a fonte. A recuperação acima é real.', 'An LLM would write the answer; here the sentences most similar to the question are copied from the passages, with their source. The retrieval above is real.'),
  noAnswer: l('Não encontrei a resposta nos documentos.', 'I could not find the answer in the documents.'),
  sources: l('Fontes', 'Sources'),
  run: l('Executar pipeline', 'Run pipeline'),
  askFirst: l('Faça uma pergunta para executar a recuperação.', 'Ask a question to run retrieval.'),
  retrievalMode: l('Recuperação', 'Retrieval'),
  modeLexical: l('Lexical (TF-IDF, padrão)', 'Lexical (TF-IDF, default)'),
  modeSemantic: l('Semântica (embeddings locais)', 'Semantic (local embeddings)'),
  semanticNeeds: l('Para a recuperação semântica, carregue um modelo de embeddings no painel “Recuperação semântica e resposta gerativa”.', 'For semantic retrieval, load an embedding model in the “Semantic retrieval and generative answer” panel.'),
  embedding: l('Gerando embeddings dos trechos…', 'Embedding the passages…'),
  minScore: l('Relevância mínima', 'Minimum relevance'),
  insufficient: l('Contexto insuficiente: nenhum trecho passou da relevância mínima. A resposta correta é dizer que não há informação na base, sem chamar o modelo.', 'Insufficient context: no passage passed the minimum relevance. The correct answer is to say the base has no information, without calling the model.'),
  retrievalMetrics: l('Recuperação: {ms} ms · {c} candidatos · melhor score {s}', 'Retrieval: {ms} ms · {c} candidates · best score {s}'),
  genTitle: l('Recuperação semântica e resposta gerativa (opcional)', 'Semantic retrieval and generative answer (optional)'),
  genText: l('Modelos baixados só com sua confirmação, executados no navegador. O mesmo contexto da resposta extrativa é enviado ao LLM local, com a instrução de responder só com base nele.', 'Models are downloaded only with your confirmation and run in the browser. The same context as the extractive answer is sent to the local LLM, instructed to answer only from it.'),
  generate: l('Gerar resposta com o LLM local', 'Generate answer with the local LLM'),
  stop: l('Parar', 'Stop'),
  generating: l('Gerando…', 'Generating…'),
  compare: l('Extrativa × gerativa', 'Extractive vs generative'),
  extractive: l('Extrativa (frases copiadas dos trechos)', 'Extractive (sentences copied from passages)'),
  generative: l('Gerativa ({m})', 'Generative ({m})'),
  genMetrics: l('{t} tokens · 1º token em {f} ms · total {s} ms · {r} tokens/s', '{t} tokens · first token in {f} ms · total {s} ms · {r} tokens/s'),
  retrievedSources: l('Fontes recuperadas (enviadas no contexto)', 'Retrieved sources (sent in the context)'),
  verified: l('Referências verificadas na resposta gerativa', 'Verified references in the generative answer'),
  verifiedNote: l('Regra: uma frase é verificada quando ao menos 50% dos seus termos (fora os da pergunta; termos com as mesmas 5 primeiras letras contam como iguais) aparecem num mesmo trecho. É uma checagem lexical, não prova de veracidade.', 'Rule: a sentence is verified when at least 50% of its terms (excluding those from the question; terms sharing the first 5 letters count as equal) appear in a single passage. It is a lexical check, not proof of truth.'),
  supported: l('apoiada por [{n}] ({p}% dos termos)', 'supported by [{n}] ({p}% of terms)'),
  unsupported: l('sem apoio nos trechos ({p}% dos termos)', 'no support in the passages ({p}% of terms)'),
  groundingRate: l('{a} de {b} frases verificadas', '{a} of {b} sentences verified'),
  genSystem: l('Você responde perguntas usando somente o contexto fornecido. Responda em uma ou duas frases curtas, em português, e cite a fonte como [n]. Se o contexto não tiver a resposta, diga que não há informação suficiente. Não repita a pergunta.', 'You answer questions using only the provided context. Reply in one or two short sentences and cite the source as [n]. If the context does not contain the answer, say there is not enough information. Do not repeat the question.'),
  minLexicalNote: l('Escala do TF-IDF: 5% já filtra trechos sem termos em comum.', 'TF-IDF scale: 5% already filters passages with no shared terms.'),
  minSemanticNote: l('Escala do cosseno entre embeddings: textos sem relação ainda ficam entre 10% e 30%, então o limiar padrão é 45%.', 'Embedding cosine scale: unrelated texts still score 10% to 30%, so the default threshold is 45%.'),
  repeated: l('frase repetida (não conta)', 'repeated sentence (does not count)'),
  echo: l('só repete termos da pergunta', 'only repeats the question terms'),
  modelNote: l('Modelos pequenos (como o SmolLM2 135M) entendem pouco português e podem repetir texto ou inventar; o Qwen2.5 0.5B responde melhor. A verificação abaixo existe justamente para expor isso.', 'Small models (like SmolLM2 135M) understand little Portuguese and may repeat text or make things up; Qwen2.5 0.5B answers better. The check below exists precisely to expose that.'),
  finalAnswer: l('Resposta final', 'Final answer'),
  acceptedGen: l('Resposta gerativa aceita pelos critérios abaixo.', 'Generative answer accepted by the criteria below.'),
  fallbackUsed: l('Fallback extrativo acionado: a resposta gerativa foi recusada pelos critérios determinísticos ({r}). A resposta mostrada é a extrativa, com as fontes.', 'Extractive fallback triggered: the generative answer was rejected by the deterministic criteria ({r}). The answer shown is the extractive one, with its sources.'),
  fallbackError: l('Fallback extrativo acionado: a geração falhou. A resposta extrativa continua disponível acima.', 'Extractive fallback triggered: generation failed. The extractive answer is still available above.'),
  criteriaTitle: l('Critérios de aceitação (determinísticos, não provam veracidade)', 'Acceptance criteria (deterministic, they do not prove truth)'),
  criteriaText: l('Não vazia; sem “não sei”; ao menos 2 palavras; nenhuma sequência de 4 palavras repetida 3 vezes nem frase repetida; no máximo 5% de símbolos estranhos; pelo menos metade das frases com 50% dos termos (fora os da pergunta, comparando as 5 primeiras letras) presentes num mesmo trecho; todo número citado precisa estar nos fatos enviados.', 'Not empty; no “I don’t know”; at least 2 words; no 4-word sequence repeated 3 times nor repeated sentence; at most 5% odd symbols; at least half of the sentences with 50% of their terms (excluding the question’s, comparing the first 5 letters) found in a single passage; every number cited must be in the facts sent.'),
  sentPrompt: l('Prompt enviado ao modelo (contexto enxuto)', 'Prompt sent to the model (compact context)'),
  sentPromptNote: l('Modelos pequenos se perdem com contexto longo: em vez dos trechos inteiros, vão só as frases mais relevantes (até 4), numeradas com a fonte, seguidas de uma instrução de uma linha. O formato foi escolhido comparando variantes com o modelo real.', 'Small models get lost in long contexts: instead of whole passages, only the most relevant sentences (up to 4) are sent, numbered with their source, followed by a one-line instruction. This format was chosen by comparing variants with the real model.'),
  pNumbers: l('cita números que não estão nos fatos enviados', 'cites numbers that are not in the facts sent'),
  pEmpty: l('resposta vazia', 'empty answer'),
  pShort: l('curta demais', 'too short'),
  pRefused: l('o modelo disse que não sabe', 'the model said it does not know'),
  pRepetition: l('repetição em laço', 'looping repetition'),
  pGarbage: l('excesso de símbolos', 'too many odd symbols'),
  pUnsupported: l('menos da metade das frases apoiada nos trechos', 'less than half of the sentences supported by the passages'),
  genError: l('A geração falhou: {e}', 'Generation failed: {e}'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Revise os documentos de exemplo ou adicione os seus (ficam só na memória da página).', 'Review the sample documents or add your own (they stay in the page’s memory only).'),
    l('Ajuste o tamanho do chunk e a sobreposição e veja os trechos gerados.', 'Adjust the chunk size and overlap and see the generated passages.'),
    l('Faça uma pergunta: o pipeline é animado etapa por etapa e os trechos mais relevantes aparecem com os termos destacados.', 'Ask a question: the pipeline is animated stage by stage and the most relevant passages appear with matching terms highlighted.'),
    l('Altere o Top-K e compare o contexto montado e a resposta extrativa com as fontes.', 'Change Top-K and compare the assembled context and the extractive answer with its sources.'),
  ],
  what: l('RAG (Retrieval-Augmented Generation) busca trechos relevantes em documentos próprios e os coloca no prompt, para que o modelo responda com base neles.', 'RAG (Retrieval-Augmented Generation) looks up relevant passages in your own documents and places them in the prompt, so the model answers based on them.'),
  how: l(
    'Os documentos são divididos em chunks, cada chunk vira um vetor e é indexado. Na pergunta, o mesmo processo gera o vetor da consulta; os K chunks mais próximos são recuperados, numerados como fontes e inseridos no contexto, junto com instruções para responder só com base neles.',
    'Documents are split into chunks; each chunk becomes a vector and is indexed. For a question, the same process produces the query vector; the K closest chunks are retrieved, numbered as sources and inserted into the context, along with instructions to answer based only on them.',
  ),
  where: l('Assistentes de base de conhecimento, suporte ao cliente, busca em documentação, chatbots corporativos e copilotos internos.', 'Knowledge base assistants, customer support, documentation search, corporate chatbots and internal copilots.'),
  problem: l('Modelos não conhecem documentos privados nem atualizados e podem inventar respostas; o RAG fornece o conhecimento no momento da pergunta e permite citar fontes.', 'Models do not know private or recent documents and may invent answers; RAG supplies the knowledge at question time and allows citing sources.'),
  corporate: l('Perguntas sobre políticas internas, procedimentos operacionais, contratos, manuais técnicos e histórico de chamados, com rastreabilidade da fonte.', 'Questions about internal policies, operating procedures, contracts, technical manuals and ticket history, with source traceability.'),
  algorithms: [
    { name: l('Chunking com sobreposição', 'Chunking with overlap'), text: l('Janela de caracteres que respeita fronteiras de palavra; a sobreposição evita perder frases cortadas entre chunks.', 'A character window that respects word boundaries; overlap avoids losing sentences cut between chunks.') },
    { name: l('TF-IDF + índice invertido', 'TF-IDF + inverted index'), text: l('O índice invertido encontra os candidatos que contêm termos da pergunta; o cosseno TF-IDF os ordena.', 'The inverted index finds candidates containing question terms; TF-IDF cosine ranks them.') },
    { name: l('Resposta extrativa', 'Extractive answer'), text: l('Seleção das frases dos trechos recuperados com maior cosseno em relação à pergunta.', 'Selection of the sentences from the retrieved passages with the highest cosine to the question.') },
  ],
  math: l(
    'Recuperação lexical: score = cos(tfidf(pergunta), tfidf(chunk)); semântica: cos(e(pergunta), e(chunk)).\nTop-K: os K chunks de maior score acima do limiar.\nAncoragem de uma frase da resposta = |termos(frase) ∩ termos(chunks)| / |termos(frase)|.',
    'Lexical retrieval: score = cos(tfidf(question), tfidf(chunk)); semantic: cos(e(question), e(chunk)).\nTop-K: the K highest-scoring chunks above the threshold.\nGrounding of an answer sentence = |terms(sentence) ∩ terms(chunks)| / |terms(sentence)|.',
  ),
  technologies: ['Chunking', 'TF-IDF / BM25', 'Embeddings (MiniLM)', 'Bancos vetoriais', 'LLM local (Transformers.js)', 'Citações e grounding'],
  examples: [
    l('Faça uma pergunta sem resposta na base: o sistema recusa por contexto insuficiente em vez de inventar.', 'Ask a question with no answer in the base: the system refuses for insufficient context instead of making things up.'),
    l('Compare a resposta extrativa com a gerativa e veja quais frases da gerativa não estão ancoradas nas fontes.', 'Compare the extractive and the generative answers and see which generative sentences are not grounded in the sources.'),
  ],
  limitations: [
    l('Recuperação lexical: perguntas com sinônimos ou outras palavras podem não encontrar o trecho certo.', 'Lexical retrieval: questions using synonyms or other words may miss the right passage.'),
    l('A resposta não é gerada: são frases copiadas, sem síntese nem raciocínio.', 'The answer is not generated: sentences are copied, with no synthesis or reasoning.'),
    l('Sem reranking, filtros por metadados, busca híbrida ou atualização incremental do índice.', 'No reranking, metadata filters, hybrid search or incremental index updates.'),
  ],
  demoVsProduction: l(
    'Chunking, vetorização, indexação e recuperação são reais. Em produção, usam-se embeddings neurais e um banco vetorial (pgvector, OpenSearch, Pinecone…), busca híbrida com BM25, reranking, controle de acesso por documento, avaliação da qualidade das respostas e um LLM que redige a resposta citando as fontes.',
    'Chunking, vectorization, indexing and retrieval are real. Production systems use neural embeddings and a vector database (pgvector, OpenSearch, Pinecone…), hybrid search with BM25, reranking, per-document access control, answer quality evaluation and an LLM that writes the answer citing sources.',
  ),
};
