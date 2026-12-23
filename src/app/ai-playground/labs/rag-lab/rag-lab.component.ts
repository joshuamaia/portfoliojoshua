import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { prefersReducedMotion } from '../../../engineering-playground/shared/step-player';
import { I18nService } from '../../../i18n/i18n.service';
import { CHUNK_LIMITS } from '../../core/chunking';
import { highlight } from '../../core/text';
import { TokenizerService } from '../../core/tokenizer.service';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { ModelPanelComponent, runtimeErrorText } from '../../shared/model-panel.component';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './rag-lab.snippets';
import { CODE, EDUCATION, PROMPT, QUESTIONS, SAMPLE_DOCS, STAGES, TEXT } from './rag.content';
import { RAG_LIMITS, RagDocument, VerifiedSentence, applyThreshold, buildIndex, buildPrompt, extractiveAnswer, retrieve, semanticRetrieve, compactContext, compactPrompt, checkGeneration, GenerationCheck, GenerationProblem } from './rag.engine';

const STAGE_MS = 420;

@Component({
  selector: 'app-rag-lab',
  imports: [AiLabPageComponent, ModelPanelComponent],
  templateUrl: './rag-lab.component.html',
  styleUrl: './rag-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RagLabComponent {
  readonly i18n = inject(I18nService);
  private readonly tokenizer = inject(TokenizerService);
  readonly manager = inject(ModelManagerService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly stages = STAGES;
  readonly questions = QUESTIONS;
  readonly limits = RAG_LIMITS;
  readonly chunkLimits = CHUNK_LIMITS;

  readonly docs = signal<RagDocument[]>(this.samples());
  readonly chunkSize = signal(320);
  readonly overlap = signal(60);
  readonly selectedDoc = signal(SAMPLE_DOCS[0].id);
  readonly draft = signal(this.i18n.t(QUESTIONS[0]));
  readonly question = signal('');
  readonly topK = signal(3);
  /** Etapa da animação: -1 parado; STAGES.length = todas concluídas */
  readonly stage = signal(STAGES.length);
  readonly newTitle = signal('');
  readonly newText = signal('');
  readonly addError = signal(false);
  readonly mode = signal<'lexical' | 'semantic'>('lexical');
  /** Limiares separados: cossenos de embeddings são altos até para textos sem relação, então o semântico exige mais */
  readonly minLexical = signal(0.05);
  readonly minSemantic = signal(0.45);
  readonly minScore = computed(() => (this.mode() === 'semantic' ? this.minSemantic() : this.minLexical()));
  readonly generating = signal(false);
  readonly generated = signal<{ text: string; model: string; outputTokens: number; ttftMs: number; totalMs: number; tokensPerSecond: number; verified: VerifiedSentence[]; check: GenerationCheck; sent: string } | null>(null);
  readonly genError = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  private nextDoc = 1;

  readonly index = computed(() => buildIndex(this.docs(), this.chunkSize(), this.overlap()));
  readonly docChunks = computed(() =>
    this.index()
      .chunks.filter((c) => c.docId === this.selectedDoc())
      .map((c) => ({ ...c, head: c.text.slice(0, c.overlap), tail: c.text.slice(c.overlap) })),
  );
  readonly embedder = this.manager.activeEmbedder;
  readonly llm = this.manager.activeLlm;
  /** Embeddings dos chunks e da pergunta: mesmo modelo, nunca misturados com o TF-IDF */
  readonly chunkEmbeddings = asyncValue({
    params: () => {
      const m = this.embedder();
      return m && this.mode() === 'semantic' ? { id: m.id, texts: this.index().chunks.map((c) => c.text) } : undefined;
    },
    loader: (p: { id: string; texts: string[] }) => (p.texts.length ? this.manager.embed(p.id, p.texts) : Promise.resolve([] as number[][])),
  });
  readonly questionEmbedding = asyncValue({
    params: () => {
      const m = this.embedder();
      return m && this.mode() === 'semantic' && this.question() ? { id: m.id, q: this.question() } : undefined;
    },
    loader: async (p: { id: string; q: string }) => (await this.manager.embed(p.id, [p.q]))[0],
  });
  readonly timed = computed(() => {
    const q = this.question();
    if (!q) return null;
    const start = performance.now();
    let r;
    if (this.mode() === 'semantic') {
      const vecs = this.chunkEmbeddings.value();
      const qv = this.questionEmbedding.value();
      if (!this.embedder() || !vecs || !qv || vecs.length !== this.index().chunks.length) return null;
      r = semanticRetrieve(this.index(), vecs, qv, q, this.topK());
    } else r = retrieve(this.index(), q, this.topK());
    return { retrieval: applyThreshold(r, this.minScore()), best: r.hits[0]?.score ?? 0, ms: performance.now() - start };
  });
  readonly retrieval = computed(() => this.timed()?.retrieval ?? null);
  readonly hits = computed(() =>
    (this.retrieval()?.hits ?? []).map((h, i) => ({ ...h, rank: i + 1, segments: highlight(h.chunk.text, new Set(h.matched)) })),
  );
  readonly prompt = computed(() => {
    const r = this.retrieval();
    if (!r) return '';
    const lang = this.i18n.lang() === 'en' ? 'en' : 'pt';
    return buildPrompt(r.hits, this.question(), { system: PROMPT.system[lang], context: PROMPT.context[lang], question: PROMPT.question[lang] });
  });
  readonly promptTokens = asyncValue({
    params: () => this.prompt() || undefined,
    loader: (params) => this.tokenizer.count([params]).then((c) => c[0]),
  });
  readonly answer = computed(() => {
    const r = this.retrieval();
    return r ? extractiveAnswer(this.index(), r.hits, this.question()) : [];
  });
  readonly counts = computed(() => {
    const idx = this.index();
    const asked = !!this.question();
    return [
      this.docs().length,
      idx.chunks.length,
      idx.model.vocabulary.length,
      [...idx.inverted.values()].reduce((n, list) => n + list.length, 0),
      asked ? this.hits().length : null,
      asked ? (this.promptTokens.value() ?? null) : null,
      asked ? this.answer().length : null,
    ];
  });

  constructor() {
    // Pergunta ou contexto mudou: a resposta gerativa anterior deixa de valer
    effect(() => {
      this.prompt();
      untracked(() => {
        this.generated.set(null);
        this.genError.set('');
      });
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      if (this.generating()) this.manager.interrupt();
    });
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [key, v]) => s.replace(`{${key}}`, String(v)), template);
  }

  // #region snippet:generative
  /** Resposta gerativa com o LLM local, sobre o mesmo contexto; sem trechos relevantes o modelo não é chamado */
  /** Prompt enxuto que vai ao modelo: só as frases mais relevantes dos trechos recuperados */
  readonly compact = computed(() => {
    const r = this.retrieval();
    if (!r || !r.hits.length) return null;
    const facts = compactContext(this.index(), r.hits, this.question());
    return facts.length ? compactPrompt(facts, this.question(), this.i18n.lang() === 'en' ? 'en' : 'pt') : null;
  });

  async generate(): Promise<void> {
    const model = this.llm();
    const r = this.retrieval();
    const p = this.compact();
    if (!model || !r || !r.hits.length || !p || this.generating()) return;
    const facts = compactContext(this.index(), r.hits, this.question()).map((f) => f.text);
    this.generating.set(true);
    this.genError.set('');
    try {
      const res = await this.manager.generate(
        model.id,
        [
          { role: 'system', content: p.system },
          { role: 'user', content: p.user },
        ],
        { temperature: 0, topP: 1, maxNewTokens: 64, repetitionPenalty: 1.15 },
      );
      const text = res.text.trim();
      const check = checkGeneration(text, r.hits, this.question(), facts);
      this.generated.set({ text, model: model.name, outputTokens: res.outputTokens, ttftMs: res.ttftMs, totalMs: res.totalMs, tokensPerSecond: res.tokensPerSecond, verified: check.verified, check, sent: `${p.system}\n\n${p.user}` });
    } catch (e) {
      // Falha de inferência não interrompe o laboratório: a resposta extrativa continua valendo
      this.genError.set(this.fmt(this.t().genError, { e: runtimeErrorText(e instanceof Error ? e.message : String(e), (x) => this.i18n.t(x)) }));
    } finally {
      this.generating.set(false);
    }
  }

  problemsText(ps: readonly GenerationProblem[]): string {
    return ps.map((p) => this.problemText(p)).join('; ');
  }

  problemText(p: GenerationProblem): string {
    const t = this.t();
    return { empty: t.pEmpty, 'too-short': t.pShort, refused: t.pRefused, repetition: t.pRepetition, garbage: t.pGarbage, unsupported: t.pUnsupported, numbers: t.pNumbers }[p];
  }

  // #endregion

  setMinScore(v: number): void {
    (this.mode() === 'semantic' ? this.minSemantic : this.minLexical).set(v);
  }

  stop(): void {
    this.manager.interrupt();
  }

  verifiedCount(v: readonly VerifiedSentence[]): number {
    return v.filter((s) => s.source !== null).length;
  }

  samples(): RagDocument[] {
    return SAMPLE_DOCS.map((d) => ({ id: d.id, title: this.i18n.t(d.title), text: this.i18n.t(d.text) }));
  }

  restore(): void {
    this.docs.set(this.samples());
    this.selectedDoc.set(SAMPLE_DOCS[0].id);
  }

  removeDoc(id: string): void {
    this.docs.update((list) => list.filter((d) => d.id !== id));
    if (this.selectedDoc() === id) this.selectedDoc.set(this.docs()[0]?.id ?? '');
  }

  addDoc(): void {
    const title = this.newTitle().trim().slice(0, RAG_LIMITS.title);
    const text = this.newText().trim();
    if (!title || !text || text.length > RAG_LIMITS.chars || this.docs().length >= RAG_LIMITS.documents) {
      this.addError.set(true);
      return;
    }
    const id = `doc-${this.nextDoc++}`;
    this.docs.update((list) => [...list, { id, title, text }]);
    this.selectedDoc.set(id);
    this.newTitle.set('');
    this.newText.set('');
    this.addError.set(false);
  }

  setSize(value: number): void {
    this.chunkSize.set(value);
    this.overlap.update((o) => Math.min(o, Math.floor(value * CHUNK_LIMITS.maxOverlapRatio)));
  }

  /** Envia a pergunta e anima o pipeline etapa por etapa (instantâneo com movimento reduzido) */
  ask(text = this.draft()): void {
    const q = text.trim().slice(0, RAG_LIMITS.question);
    if (!q) return;
    this.draft.set(q);
    this.question.set(q);
    clearTimeout(this.timer);
    if (prefersReducedMotion()) {
      this.stage.set(STAGES.length);
      return;
    }
    this.stage.set(0);
    const tick = () => {
      if (this.stage() >= STAGES.length) return;
      this.timer = setTimeout(() => {
        this.stage.update((s) => s + 1);
        tick();
      }, STAGE_MS);
    };
    tick();
  }

  status(i: number): 'done' | 'active' | 'idle' {
    const s = this.stage();
    if (i < s || (s >= STAGES.length && (i < 4 || this.question()))) return 'done';
    return i === s ? 'active' : 'idle';
  }
}
