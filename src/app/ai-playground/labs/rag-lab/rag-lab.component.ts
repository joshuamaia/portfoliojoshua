import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { prefersReducedMotion } from '../../../engineering-playground/shared/step-player';
import { I18nService } from '../../../i18n/i18n.service';
import { CHUNK_LIMITS } from '../../core/chunking';
import { highlight } from '../../core/text';
import { TokenizerService } from '../../core/tokenizer.service';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './rag-lab.snippets';
import { CODE, EDUCATION, PROMPT, QUESTIONS, SAMPLE_DOCS, STAGES, TEXT } from './rag.content';
import { RAG_LIMITS, RagDocument, buildIndex, buildPrompt, extractiveAnswer, retrieve } from './rag.engine';

const STAGE_MS = 420;

@Component({
  selector: 'app-rag-lab',
  imports: [AiLabPageComponent],
  templateUrl: './rag-lab.component.html',
  styleUrl: './rag-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RagLabComponent {
  readonly i18n = inject(I18nService);
  private readonly tokenizer = inject(TokenizerService);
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
  private timer?: ReturnType<typeof setTimeout>;
  private nextDoc = 1;

  readonly index = computed(() => buildIndex(this.docs(), this.chunkSize(), this.overlap()));
  readonly docChunks = computed(() =>
    this.index()
      .chunks.filter((c) => c.docId === this.selectedDoc())
      .map((c) => ({ ...c, head: c.text.slice(0, c.overlap), tail: c.text.slice(c.overlap) })),
  );
  readonly retrieval = computed(() => (this.question() ? retrieve(this.index(), this.question(), this.topK()) : null));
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
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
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
