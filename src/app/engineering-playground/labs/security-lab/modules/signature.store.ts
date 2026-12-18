import { signal } from '@angular/core';
import { Bytes, SignatureName, hex, sign, signatureKeys, verify } from '../crypto.core';

export const DOCUMENT = { pt: 'Contrato fictício nº 42: valor de R$ 1.000,00.', en: 'Fictional contract no. 42: amount of $1,000.00.' };

/** Estado da assinatura digital: usado pelo módulo e pela demonstração rápida */
export class SignatureStore {
  readonly algorithm = signal<SignatureName>('ECDSA');
  readonly text = signal('');
  readonly signature = signal<Bytes | null>(null);
  readonly signatureHex = signal('');
  readonly valid = signal<boolean | null>(null);
  readonly ready = signal(false);
  readonly failed = signal(false);
  private keys: CryptoKeyPair | null = null;
  private other: CryptoKeyPair | null = null;

  async generate(algorithm = this.algorithm()): Promise<void> {
    this.algorithm.set(algorithm);
    this.clear();
    this.ready.set(false);
    this.failed.set(false);
    try {
      [this.keys, this.other] = await Promise.all([signatureKeys(algorithm), signatureKeys(algorithm)]);
      this.ready.set(true);
    } catch {
      this.failed.set(true);
    }
  }

  async sign(): Promise<void> {
    if (!this.keys) return;
    const bytes = await sign(this.algorithm(), this.keys.privateKey, this.text());
    this.signature.set(bytes);
    this.signatureHex.set(hex(bytes));
    this.valid.set(null);
  }

  /** Confere com a chave pública certa ou com a de outra pessoa */
  async check(wrongKey = false): Promise<void> {
    const signature = this.signature();
    const pair = wrongKey ? this.other : this.keys;
    if (!signature || !pair) return;
    this.valid.set(await verify(this.algorithm(), pair.publicKey, signature, this.text()));
  }

  edit(text: string): void {
    this.text.set(text.slice(0, 500));
    this.valid.set(null);
  }

  clear(): void {
    this.signature.set(null);
    this.signatureHex.set('');
    this.valid.set(null);
  }
}
