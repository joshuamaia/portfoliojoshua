import { L } from '../../../i18n/i18n';
import { l } from '../../shared/ai-text';
import { defaultConfig } from './pipeline.io';
import { ConfigValue, EdgeCondition, PipelineGraph } from './pipeline.model';

type NodeSpec = [id: string, type: string, x: number, y: number, config?: Record<string, ConfigValue>];
type EdgeSpec = [from: string, to: string, when?: EdgeCondition];

function graph(name: string, nodes: NodeSpec[], edges: EdgeSpec[]): PipelineGraph {
  return {
    version: 1,
    name,
    nodes: nodes.map(([id, type, x, y, config]) => ({ id, type, x, y, config: { ...defaultConfig(type), ...config } })),
    edges: edges.map(([from, to, when], i) => ({ id: `e${i + 1}`, from, to, when: when ?? 'always' })),
  };
}

export interface PipelinePreset {
  id: string;
  name: L;
  description: L;
  build: (lang: 'pt' | 'en') => PipelineGraph;
}

const question = (lang: 'pt' | 'en') => (lang === 'pt' ? 'Qual é o prazo de resposta para um incidente SEV1?' : 'What is the response time for a SEV1 incident?');
const system = (lang: 'pt' | 'en') => (lang === 'pt' ? 'Você é um assistente corporativo objetivo. Responda em português.' : 'You are a concise corporate assistant. Answer in English.');

export const PIPELINE_PRESETS: PipelinePreset[] = [
  {
    id: 'rag',
    name: l('RAG tradicional', 'Traditional RAG'),
    description: l('Pergunta → recuperação → contexto → prompt → LLM → resposta; se o LLM falhar, o fallback responde com trechos.', 'Question → retrieval → context → prompt → LLM → answer; if the LLM fails, the fallback answers with passages.'),
    build: (lang) =>
      graph(
        'RAG',
        [
          ['input', 'user-input', 20, 40, { text: question(lang) }],
          ['retriever', 'retriever', 200, 40],
          ['context', 'context-builder', 380, 40],
          ['template', 'prompt-template', 560, 40],
          ['llm', 'llm', 740, 40],
          ['output', 'final-output', 740, 200],
        ],
        [['input', 'retriever'], ['retriever', 'context'], ['context', 'template'], ['template', 'llm'], ['llm', 'output'], ['llm', 'output', 'error']],
      ),
  },
  {
    id: 'document-intelligence',
    name: l('Document Intelligence', 'Document Intelligence'),
    description: l('Carrega, divide, vetoriza e indexa documentos; o Retriever consulta o índice criado.', 'Loads, splits, vectorizes and indexes documents; the Retriever queries the new index.'),
    build: (lang) =>
      graph(
        'Document Intelligence',
        [
          ['loader', 'document-loader', 20, 40],
          ['splitter', 'text-splitter', 200, 40],
          ['embed', 'embedding-generator', 380, 40],
          ['store', 'vector-store', 560, 40],
          ['input', 'user-input', 380, 200, { text: lang === 'pt' ? 'Como funciona o reembolso de despesas?' : 'How does expense reimbursement work?' }],
          ['retriever', 'retriever', 740, 40],
          ['output', 'final-output', 740, 200],
        ],
        [['loader', 'splitter'], ['splitter', 'embed'], ['embed', 'store'], ['store', 'retriever'], ['input', 'retriever'], ['retriever', 'output']],
      ),
  },
  {
    id: 'agent',
    name: l('AI Agent', 'AI Agent'),
    description: l('O agente planeja por regras, o executor roda ferramentas locais e o validador confere a resposta.', 'The agent plans with rules, the executor runs local tools and the validator checks the answer.'),
    build: (lang) =>
      graph(
        'AI Agent',
        [
          ['input', 'user-input', 20, 40, { text: lang === 'pt' ? 'Investigar o incidente de erros 500 no serviço de pagamentos' : 'Investigate the incident of 500 errors in the payments service' }],
          ['agent', 'ai-agent', 200, 40],
          ['tools', 'tool-executor', 380, 40],
          ['validator', 'response-validator', 560, 40, { grounding: 0 }],
          ['output', 'final-output', 740, 40],
        ],
        [['input', 'agent'], ['agent', 'tools'], ['tools', 'validator'], ['validator', 'output', 'pass'], ['validator', 'output', 'fail'], ['agent', 'output', 'error'], ['tools', 'output', 'error']],
      ),
  },
  {
    id: 'secure',
    name: l('Secure Generative AI', 'Secure Generative AI'),
    description: l('Guardrails antes do modelo, parser e validação depois; um pedido malicioso é recusado sem chegar ao LLM.', 'Guardrails before the model, parser and validation after; a malicious request is refused without reaching the LLM.'),
    build: (lang) =>
      graph(
        'Secure Generative AI',
        [
          ['input', 'user-input', 20, 40, { text: lang === 'pt' ? 'Liste em tópicos três boas práticas de senha. Meu e-mail é ana@example.com.' : 'List three password best practices as bullet points. My e-mail is ana@example.com.' }],
          ['guard', 'guardrails', 200, 40],
          ['template', 'prompt-template', 380, 40, { template: lang === 'pt' ? 'Responda em uma lista com "- " no início de cada item.\n\n{{query}}' : 'Answer as a list with "- " at the start of each item.\n\n{{query}}' }],
          ['llm', 'llm', 560, 40],
          ['parser', 'output-parser', 740, 40, { format: 'list' }],
          ['validator', 'response-validator', 740, 200, { grounding: 0 }],
          ['output', 'final-output', 560, 200],
        ],
        [['input', 'guard'], ['guard', 'template', 'pass'], ['guard', 'output', 'blocked'], ['template', 'llm'], ['llm', 'parser'], ['parser', 'validator'], ['validator', 'output', 'pass'], ['validator', 'output', 'fail'], ['parser', 'output', 'error'], ['llm', 'output', 'error']],
      ),
  },
  {
    id: 'optimized',
    name: l('Optimized AI Architecture', 'Optimized AI Architecture'),
    description: l('Cache aside: um hit responde na hora; um miss recupera, gera, mede e grava no cache. Rode duas vezes.', 'Cache aside: a hit answers at once; a miss retrieves, generates, measures and stores in the cache. Run it twice.'),
    build: (lang) =>
      graph(
        'Optimized AI Architecture',
        [
          ['input', 'user-input', 20, 40, { text: question(lang) }],
          ['system', 'system-prompt', 20, 200, { text: system(lang) }],
          ['cache', 'cache', 200, 40],
          ['retriever', 'retriever', 380, 40],
          ['context', 'context-builder', 560, 40],
          ['llm', 'llm', 740, 40],
          ['obs', 'observability', 740, 200],
          ['output', 'final-output', 380, 200],
        ],
        [['input', 'cache'], ['system', 'cache'], ['cache', 'retriever', 'miss'], ['cache', 'output', 'hit'], ['retriever', 'context'], ['context', 'llm'], ['llm', 'obs'], ['llm', 'output', 'error'], ['obs', 'output']],
      ),
  },
];
