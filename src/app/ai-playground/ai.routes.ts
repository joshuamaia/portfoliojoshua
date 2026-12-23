import { Routes } from '@angular/router';
import { L } from '../i18n/i18n';
import { AiLabId } from './ai-lab.model';
import { AI_LABS } from './ai-labs.catalog';

type Loader = NonNullable<Routes[number]['loadComponent']>;

/** Um chunk lazy por laboratório; o Record obriga a registrar o carregador de cada id do catálogo */
const AI_LAB_LOADERS: Record<AiLabId, Loader> = {
  tokenization: () => import('./labs/tokenization-lab/tokenization-lab.component').then((m) => m.TokenizationLabComponent),
  embeddings: () => import('./labs/embedding-lab/embedding-lab.component').then((m) => m.EmbeddingLabComponent),
  rag: () => import('./labs/rag-lab/rag-lab.component').then((m) => m.RagLabComponent),
  sampling: () => import('./labs/sampling-lab/sampling-lab.component').then((m) => m.SamplingLabComponent),
  agent: () => import('./labs/agent-lab/agent-lab.component').then((m) => m.AgentLabComponent),
  'context-window': () => import('./labs/context-lab/context-lab.component').then((m) => m.ContextLabComponent),
};

/** Título da aba: "<laboratório> · AI Playground" (o SeoService acrescenta o nome do autor) */
const title = (name: L): L => ({ pt: `${name.pt} · AI Playground`, en: `${name.en} · AI Playground` });

export const AI_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/ai-home.component').then((m) => m.AiHomeComponent),
  },
  ...AI_LABS.map((lab) => ({ path: lab.id, data: { seoTitle: title(lab.name) }, loadComponent: AI_LAB_LOADERS[lab.id] })),
];
