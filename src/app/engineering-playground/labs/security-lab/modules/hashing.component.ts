import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { l } from '../../../lab.model';
import { labPairs } from '../../../shared/lab-text';
import { Bytes, HASHES, HashName, diffBits, digest, hex } from '../crypto.core';

@Component({
  selector: 'app-sec-hashing',
  template: `
    @let t = this.t();
    <section class="lab-panel" [attr.aria-label]="t.title">
      <h2 class="lab-h">{{ t.title }}</h2>
      <p class="lab-note">{{ t.intro }}</p>
      <label class="lab-field hs-alg">{{ t.algorithm }}
        <select (change)="setAlgorithm($any($event.target).value)">@for (h of hashes; track h) {<option [value]="h" [selected]="h === algorithm()">{{ h }}</option>}</select>
      </label>
      <div class="lab-two">
        @for (side of sides; track side) {
          <div class="hs-side">
            <label class="lab-field">{{ side === 0 ? t.first : t.second }}
              <textarea rows="2" maxlength="2000" [value]="texts()[side]" (input)="edit(side, $any($event.target).value)"></textarea>
            </label>
            <p class="lab-mono">{{ hexes()[side] }}</p>
          </div>
        }
      </div>
      @if (diff(); as d) {
        <p [class]="d.count ? 'lab-error' : 'lab-ok'" role="status">{{ d.count ? t.changed : t.same }} @if (d.count) {{{ d.count }} / {{ d.changed.length }} bits ({{ ((d.count / d.changed.length) * 100).toFixed(1) }}%)}</p>
        <div class="hs-bits" role="img" [attr.aria-label]="t.map + ': ' + d.count + ' / ' + d.changed.length">@for (b of d.changed; track $index) {<span [class.hs-on]="b"></span>}</div>
        <p class="lab-note">{{ t.map }}</p>
      }
      <div class="lab-row"><button type="button" class="btn-x btn-ghost-x" (click)="oneChar()">{{ t.oneChar }}</button><button type="button" class="btn-x btn-ghost-x" (click)="equal()">{{ t.equal }}</button></div>
      <ul class="lab-list"><li>{{ t.c1 }}</li><li>{{ t.c2 }}</li><li>{{ t.c3 }}</li><li>{{ t.c4 }}</li></ul>
    </section>
  `,
  styles: `
    .hs-alg{justify-self:start}
    .hs-side{display:grid;gap:8px}
    .hs-side p{margin:0}
    .hs-bits{display:grid;grid-template-columns:repeat(auto-fill,9px);gap:2px}
    .hs-bits span{height:9px;border:1px solid var(--border-strong);border-radius:2px}
    .hs-bits .hs-on{border-color:var(--accent);background:var(--accent)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HashingComponent {
  readonly hashes = HASHES;
  readonly sides = [0, 1] as const;
  readonly algorithm = signal<HashName>('SHA-256');
  readonly texts = signal<[string, string]>(['Engineering Playground', 'Engineering playground']);
  private readonly digests = signal<[Bytes, Bytes] | null>(null);
  readonly hexes = computed(() => this.digests()?.map(hex) ?? ['', '']);
  readonly diff = computed(() => (this.digests() ? diffBits(...this.digests()!) : null));
  private turn = 0;

  readonly t = labPairs({
    title: l('Hashing', 'Hashing'),
    intro: l('Um hash resume qualquer conteúdo em um tamanho fixo. Compare dois textos quase iguais.', 'A hash summarizes any content into a fixed size. Compare two nearly identical texts.'),
    algorithm: l('Algoritmo', 'Algorithm'),
    first: l('Texto A', 'Text A'),
    second: l('Texto B', 'Text B'),
    same: l('Hashes iguais: o conteúdo é idêntico.', 'Equal hashes: the content is identical.'),
    changed: l('Hashes diferentes. Bits que mudaram:', 'Different hashes. Bits that changed:'),
    map: l('Cada quadrado é um bit do hash; os preenchidos mudaram', 'Each square is one bit of the hash; filled ones changed'),
    oneChar: l('Mudar uma letra em B', 'Change one letter in B'),
    equal: l('Igualar B a A', 'Make B equal to A'),
    c1: l('Determinístico: o mesmo texto gera sempre o mesmo hash.', 'Deterministic: the same text always yields the same hash.'),
    c2: l('Efeito avalanche: uma letra diferente muda cerca de metade dos bits.', 'Avalanche effect: one different letter changes about half of the bits.'),
    c3: l('Integridade: comparar hashes revela se um arquivo foi alterado.', 'Integrity: comparing hashes reveals whether a file was changed.'),
    c4: l('Hash não é criptografia: não existe chave nem caminho de volta. Também não serve, sozinho, para guardar senhas.', 'A hash is not encryption: there is no key and no way back. On its own, it is not suitable for storing passwords either.'),
  });

  constructor() {
    void this.update();
  }

  setAlgorithm(name: HashName): void {
    this.algorithm.set(name);
    void this.update();
  }

  edit(side: 0 | 1, text: string): void {
    this.texts.update((x) => (side === 0 ? [text.slice(0, 2000), x[1]] : [x[0], text.slice(0, 2000)]));
    void this.update();
  }

  equal(): void {
    this.edit(1, this.texts()[0]);
  }

  oneChar(): void {
    const a = this.texts()[0] || 'a';
    this.edit(1, a.slice(0, -1) + String.fromCharCode(a.charCodeAt(a.length - 1) ^ 1));
  }

  private async update(): Promise<void> {
    const turn = ++this.turn;
    const [a, b] = this.texts();
    const result = await Promise.all([digest(this.algorithm(), a), digest(this.algorithm(), b)]);
    if (turn === this.turn) this.digests.set(result); // ignora respostas de textos antigos
  }
}
