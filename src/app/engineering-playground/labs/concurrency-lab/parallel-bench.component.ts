import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { labText } from '../../shared/lab-text';
import { CONCURRENCY_TEXT } from './concurrency.content';
import { MAX_WORKERS, ParallelResult, SharedResult, countInWorkers, sharedCounter, sharedMemoryAvailable } from './parallel.core';

/** Medição real: a mesma contagem com um e com vários Web Workers */
@Component({
  selector: 'app-parallel-bench',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.real">
      <h2 class="lab-h">{{ t.real }}</h2>
      <p class="lab-note">{{ t.realNote }} {{ t.hardware(cores) }}</p>
      <div class="lab-row">
        <label class="lab-field">{{ t.limit }}
          <select [disabled]="busy()" (change)="limit.set(+$any($event.target).value)">
            @for (n of limits; track n) {<option [value]="n" [selected]="n === limit()">{{ fmt(n) }}</option>}
          </select>
        </label>
        <label class="lab-field">{{ t.workers }}
          <select [disabled]="busy()" (change)="workers.set(+$any($event.target).value)">
            @for (n of options; track n) {<option [value]="n" [selected]="n === workers()">{{ n }}</option>}
          </select>
        </label>
        <button type="button" class="btn-x btn-primary-x" (click)="busy() ? cancel() : measure()">{{ busy() ? t.cancel : t.runReal }}</button>
      </div>
      <p role="status" class="lab-note">{{ status() === 'running' ? t.running : status() === 'cancelled' ? t.cancelled : '' }}</p>
      @if (status() === 'failed') {<p class="lab-error">{{ t.failed }}</p>}
      @if (result(); as r) {
        <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.real">
          <table class="lab-table">
            <thead><tr><th scope="col">{{ t.metric }}</th><th scope="col">{{ t.one }}</th><th scope="col">{{ t.many(r[1].workers) }}</th></tr></thead>
            <tbody>
              <tr><th scope="row">{{ t.start }}</th>@for (x of r; track $index) {<td>{{ ms(x.startMs) }}</td>}</tr>
              <tr><th scope="row">{{ t.workTime }}</th>@for (x of r; track $index) {<td>{{ ms(x.workMs) }}</td>}</tr>
              <tr><th scope="row">{{ t.cpu }}</th>@for (x of r; track $index) {<td>{{ ms(x.cpuMs) }}</td>}</tr>
              <tr><th scope="row">{{ t.messages }}</th>@for (x of r; track $index) {<td>{{ x.messages }}</td>}</tr>
              <tr><th scope="row">{{ t.primes }}</th>@for (x of r; track $index) {<td>{{ fmt(x.count) }}</td>}</tr>
            </tbody>
          </table>
        </div>
        <p class="lab-ok">{{ t.speedup((r[0].workMs / r[1].workMs).toFixed(2)) }} @if (r[0].workMs <= r[1].workMs) {{{ t.slower }}}</p>
      }
      <h3 class="lab-sub">{{ t.sharedTitle }}</h3>
      @if (shared) {
        <div><button type="button" class="btn-x btn-ghost-x" [disabled]="busy()" (click)="measureShared()">{{ t.sharedRun }}</button></div>
        @if (sharedResult(); as s) {<p class="lab-ok" role="status">{{ t.sharedResult(fmt(s.plain), fmt(s.atomic), fmt(s.expected)) }}</p>}
      } @else {
        <p class="lab-note">{{ t.sharedOff }}</p>
      }
    </section>
  `,
  styles: `:host{display:block;margin-top:20px}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParallelBenchComponent {
  private readonly i18n = inject(I18nService);
  readonly t = labText(CONCURRENCY_TEXT);
  readonly cores = Math.max(1, navigator.hardwareConcurrency || 1);
  readonly options = Array.from({ length: MAX_WORKERS - 1 }, (_, i) => i + 2);
  readonly limits = [250_000, 500_000, 1_000_000, 2_000_000, 4_000_000];
  readonly limit = signal(1_000_000);
  readonly workers = signal(Math.min(4, Math.max(2, this.cores)));
  readonly status = signal<'idle' | 'running' | 'cancelled' | 'failed'>('idle');
  readonly result = signal<[ParallelResult, ParallelResult] | null>(null);
  readonly shared = sharedMemoryAvailable();
  readonly sharedResult = signal<SharedResult | null>(null);
  readonly busy = () => this.status() === 'running';
  private control: AbortController | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  fmt(n: number): string {
    return n.toLocaleString(this.i18n.lang());
  }

  ms(n: number): string {
    return `${n.toLocaleString(this.i18n.lang(), { maximumFractionDigits: 1 })} ms`;
  }

  cancel(): void {
    this.control?.abort();
  }

  measure(): Promise<void> {
    return this.guard(async (signal) => {
      this.result.set(null);
      const one = await countInWorkers(this.limit(), 1, signal);
      const many = await countInWorkers(this.limit(), this.workers(), signal);
      this.result.set([one, many]);
    });
  }

  measureShared(): Promise<void> {
    return this.guard(async (signal) => this.sharedResult.set(await sharedCounter(this.workers(), 200_000, signal)));
  }

  private async guard(job: (signal: AbortSignal) => Promise<void>): Promise<void> {
    if (this.busy()) return;
    const control = (this.control = new AbortController());
    this.status.set('running');
    try {
      await job(control.signal);
      this.status.set('idle');
    } catch {
      this.status.set(control.signal.aborted ? 'cancelled' : 'failed');
    }
  }
}
