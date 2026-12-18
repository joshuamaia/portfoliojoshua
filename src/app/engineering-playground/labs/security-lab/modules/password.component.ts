import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../../i18n/i18n.service';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { digest, hex, pbkdf2, randomBytes } from '../crypto.core';
import { CLASS_IDS, ClassId, SAMPLES, crackSeconds, maxEntropy, randomPassword } from '../password';

interface Measure {
  plainMs: number;
  derivedMs: number;
}

@Component({
  selector: 'app-sec-password',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <div class="lab-row">@for (s of samples; track s) {<button type="button" class="btn-x btn-ghost-x" [class.lab-on]="s === password()" (click)="choose(s, false)">{{ s }}</button>}</div>
      <fieldset class="pw-set">
        <legend class="lab-sub">{{ t.generator }}</legend>
        <div class="lab-row pw-opts">
          <label class="lab-field">{{ t.length }}: {{ length() }}<input type="range" min="6" max="32" [value]="length()" (input)="length.set(+$any($event.target).value)" /></label>
          @for (c of classIds; track c) {<label class="pw-check"><input type="checkbox" [checked]="classes().includes(c)" (change)="toggle(c)" /> {{ classNames()[c] }}</label>}
          <button type="button" class="btn-x btn-primary-x" [disabled]="!classes().length" (click)="generate()">{{ t.generate }}</button>
        </div>
      </fieldset>
      <p class="pw-now lab-mono">{{ password() }}</p>
      <dl class="lab-stats">
        <div><dt>{{ t.chars }}</dt><dd>{{ password().length }}</dd></div>
        <div><dt>{{ t.entropy }}</dt><dd>{{ bits().toFixed(0) }} bits</dd></div>
      </dl>
      <p [class]="random() ? 'lab-ok' : 'lab-error'">{{ random() ? t.randomNote : t.humanNote }}</p>

      <h3 class="lab-sub">{{ t.store }}</h3>
      <div class="lab-row">
        <label class="lab-field">{{ t.iterations }}<select (change)="setIterations(+$any($event.target).value)">@for (n of iterationOptions; track n) {<option [value]="n" [selected]="n === iterations()">{{ n.toLocaleString(i18n.lang()) }}</option>}</select></label>
        <button type="button" class="btn-x btn-ghost-x" [disabled]="busy()" (click)="compute()">{{ busy() ? t.busy : t.recompute }}</button>
      </div>
      @if (rows().length) {
        <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.store">
          <table class="lab-table">
            <thead><tr><th scope="col">{{ t.method }}</th><th scope="col">{{ t.userA }}</th><th scope="col">{{ t.userB }}</th></tr></thead>
            <tbody>@for (r of rows(); track r.method) {<tr><th scope="row">{{ $any(t)[r.method] }}</th><td class="lab-mono">{{ r.a }}</td><td class="lab-mono">{{ r.b }}</td></tr>}</tbody>
          </table>
        </div>
        <p class="lab-note">{{ t.saltNote }}</p>
      }
      @if (measure(); as m) {
        <dl class="lab-stats">
          <div><dt>{{ t.plainTime }}</dt><dd>{{ fmt(m.plainMs) }} ms</dd></div>
          <div><dt>{{ t.derivedTime }}</dt><dd>{{ fmt(m.derivedMs) }} ms</dd></div>
        </dl>
        <p class="lab-note">{{ t.measured }}</p>
      }
      @if (failed()) {<p class="lab-error">{{ t.failed }}</p>}

      <h3 class="lab-sub">{{ t.crack }}</h3>
      <div class="lab-scroll" tabindex="0" role="region" [attr.aria-label]="t.crack">
        <table class="lab-table">
          <thead><tr><th scope="col">{{ t.scenario }}</th><th scope="col">{{ t.rate }}</th><th scope="col">{{ t.time }}</th></tr></thead>
          <tbody>@for (r of crack(); track r.id) {<tr><th scope="row">{{ $any(t)[r.id] }}</th><td>{{ r.rate }}</td><td>{{ r.time }}</td></tr>}</tbody>
        </table>
      </div>
      <p class="lab-note">{{ t.crackNote }}</p>
    </section>
  `,
  styles: `
    .pw-set{min-width:0;margin:0;padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius-sm)}
    .pw-set legend{float:none;width:auto;padding:0 6px;font-size:.98rem}
    .pw-opts{align-items:center;gap:8px 16px}
    .pw-check{font-size:.9rem}
    .pw-check input{width:18px;height:18px;vertical-align:-3px}
    .pw-now{margin:0;padding:10px 12px;border-radius:8px;background:var(--surface-2);font-size:1rem;font-weight:700}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordComponent {
  readonly i18n = inject(I18nService);
  readonly samples = SAMPLES;
  readonly classIds = CLASS_IDS;
  readonly iterationOptions = [1_000, 100_000, 600_000];
  readonly password = signal<string>(SAMPLES[1]);
  readonly random = signal(false);
  readonly length = signal(16);
  readonly classes = signal<ClassId[]>([...CLASS_IDS]);
  readonly iterations = signal(600_000);
  readonly bits = computed(() => maxEntropy(this.password()));
  readonly rows = signal<{ method: 'plain' | 'derived'; a: string; b: string }[]>([]);
  readonly measure = signal<Measure | null>(null);
  readonly busy = signal(false);
  readonly failed = signal(false);

  readonly classNames = labPairs<ClassId>({ lower: l('minúsculas', 'lowercase'), upper: l('maiúsculas', 'uppercase'), digits: l('números', 'digits'), symbols: l('símbolos', 'symbols') });
  readonly t = labPairs({
    title: l('Segurança de senhas', 'Password security'),
    intro: l('Use apenas as senhas fictícias abaixo. Não há campo para digitar: nunca teste uma senha real em um site. Nada é salvo.', 'Use only the fictional passwords below. There is no field to type in: never test a real password on a website. Nothing is saved.'),
    generator: l('Gerar senha fictícia', 'Generate a fictional password'),
    length: l('Tamanho', 'Length'),
    generate: l('Gerar', 'Generate'),
    chars: l('Caracteres', 'Characters'),
    entropy: l('Entropia máxima', 'Maximum entropy'),
    randomNote: l('Senha sorteada: a entropia calculada vale.', 'Randomly drawn password: the computed entropy holds.'),
    humanNote: l('Senha com palavras ou padrões: a entropia real é bem menor do que o máximo, porque listas de senhas comuns são testadas primeiro.', 'Password with words or patterns: its real entropy is far below the maximum, because lists of common passwords are tried first.'),
    store: l('Como guardar: dois usuários com a mesma senha', 'How to store it: two users with the same password'),
    iterations: l('Iterações do PBKDF2', 'PBKDF2 iterations'),
    recompute: l('Calcular e medir', 'Compute and measure'),
    busy: l('Calculando…', 'Computing…'),
    method: l('Método', 'Method'),
    userA: l('Usuário A', 'User A'),
    userB: l('Usuário B', 'User B'),
    plain: l('SHA-256 simples', 'Plain SHA-256'),
    derived: l('PBKDF2 com salt', 'Salted PBKDF2'),
    saltNote: l('Sem salt, senhas iguais geram registros iguais: quebrar uma quebra todas. O salt é aleatório, único por usuário e não é segredo.', 'Without a salt, equal passwords produce equal records: cracking one cracks them all. The salt is random, unique per user and not a secret.'),
    plainTime: l('Um SHA-256 (média de 50)', 'One SHA-256 (average of 50)'),
    derivedTime: l('Um PBKDF2', 'One PBKDF2'),
    measured: l('Tempos medidos agora neste dispositivo. Para quem entra no sistema, alguns décimos de segundo quase não são percebidos; para quem testa bilhões de senhas, é proibitivo.', 'Times measured just now on this device. A few tenths of a second are barely noticeable when signing in; for someone testing billions of passwords, it is prohibitive.'),
    failed: l('Este navegador não concluiu o cálculo.', 'This browser could not finish the computation.'),
    crack: l('Estimativa de força bruta', 'Brute force estimate'),
    scenario: l('Cenário hipotético', 'Hypothetical scenario'),
    rate: l('Tentativas por segundo', 'Guesses per second'),
    time: l('Tempo médio', 'Average time'),
    online: l('Formulário com limite de tentativas', 'Form with rate limiting'),
    fast: l('Vazamento com hash rápido', 'Leak with a fast hash'),
    slow: l('Vazamento com derivação lenta', 'Leak with slow derivation'),
    crackNote: l('As taxas são hipóteses de ordem de grandeza, e não medições. O tempo considera a entropia máxima: para senhas com padrões, é muito menor. Em sistemas novos, prefira Argon2id, scrypt ou bcrypt quando disponíveis.', 'The rates are order-of-magnitude assumptions, not measurements. The time assumes maximum entropy: for passwords with patterns, it is much shorter. In new systems, prefer Argon2id, scrypt or bcrypt when available.'),
    instant: l('menos de 1 segundo', 'less than 1 second'),
    ages: l('mais de 1 milhão de anos', 'more than 1 million years'),
  });

  readonly crack = computed(() => [{ id: 'online', rate: 10 }, { id: 'fast', rate: 1e10 }, { id: 'slow', rate: 1e4 }].map((r) => ({ id: r.id, rate: r.rate.toLocaleString(this.i18n.lang()), time: this.duration(crackSeconds(this.bits(), r.rate)) })));

  fmt(n: number): string {
    return n.toLocaleString(this.i18n.lang(), { maximumFractionDigits: n < 10 ? 3 : 0 });
  }

  private duration(s: number): string {
    if (s < 1) return this.t().instant;
    const year = 31_557_600;
    if (s > year * 1e6) return this.t().ages;
    const [value, unit] = s < 60 ? [s, 'second'] : s < 3600 ? [s / 60, 'minute'] : s < 86_400 ? [s / 3600, 'hour'] : s < year ? [s / 86_400, 'day'] : [s / year, 'year'];
    return new Intl.NumberFormat(this.i18n.lang(), { style: 'unit', unit: unit as string, unitDisplay: 'long', maximumFractionDigits: 0 }).format(value as number);
  }

  choose(password: string, random: boolean): void {
    this.password.set(password);
    this.random.set(random);
    this.rows.set([]);
    this.measure.set(null);
  }

  toggle(c: ClassId): void {
    this.classes.update((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  }

  generate(): void {
    this.choose(randomPassword(this.length(), this.classes(), randomBytes), true);
  }

  setIterations(n: number): void {
    this.iterations.set(n);
    this.rows.set([]);
    this.measure.set(null);
  }

  async compute(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    const password = this.password();
    const iterations = this.iterations();
    try {
      const plain = hex(await digest('SHA-256', password));
      let t0 = performance.now();
      for (let i = 0; i < 50; i++) await digest('SHA-256', password);
      const plainMs = (performance.now() - t0) / 50;
      t0 = performance.now();
      const a = await pbkdf2(password, randomBytes(16), iterations);
      const derivedMs = performance.now() - t0;
      const b = await pbkdf2(password, randomBytes(16), iterations);
      // Descarta se o visitante trocou a senha ou as iterações durante o cálculo
      if (password === this.password() && iterations === this.iterations()) {
        this.rows.set([{ method: 'plain', a: plain, b: plain }, { method: 'derived', a: hex(a), b: hex(b) }]);
        this.measure.set({ plainMs, derivedMs });
      }
    } catch {
      this.failed.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
