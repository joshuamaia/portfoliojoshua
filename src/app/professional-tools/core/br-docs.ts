import { Rng } from './random';

/**
 * CPF e CNPJ: cálculo e validação de dígitos verificadores (módulo 11). O CNPJ alfanumérico
 * (IN RFB 2.229/2024, a partir de julho de 2026) usa o valor ASCII − 48 de cada caractere nas 12
 * primeiras posições; os 2 dígitos verificadores continuam numéricos. Geração apenas para testes:
 * números válidos matematicamente não correspondem a pessoas ou empresas reais conhecidas.
 */

export const onlyDigits = (s: string) => s.replace(/\D/g, '');

function cpfDigit(nums: number[]): number {
  const start = nums.length + 1;
  const sum = nums.reduce((s, n, i) => s + n * (start - i), 0);
  const r = (sum * 10) % 11;
  return r === 10 ? 0 : r;
}

export function isValidCpf(input: string): boolean {
  const d = onlyDigits(input);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const n = [...d].map(Number);
  return cpfDigit(n.slice(0, 9)) === n[9] && cpfDigit(n.slice(0, 10)) === n[10];
}

export function generateCpf(rng: Rng, formatted = true): string {
  let base: number[];
  do base = Array.from({ length: 9 }, () => rng.int(0, 9));
  while (base.every((x) => x === base[0]));
  const d1 = cpfDigit(base);
  const d2 = cpfDigit([...base, d1]);
  const s = [...base, d1, d2].join('');
  return formatted ? formatCpf(s) : s;
}

export const formatCpf = (d: string) => d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');

const CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

const cnpjValue = (ch: string) => ch.charCodeAt(0) - 48;

function cnpjDigit(chars: string, weights: number[]): number {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) sum += cnpjValue(chars[i]) * weights[i];
  const r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

/** Remove máscara; mantém letras (em maiúsculas) para o formato alfanumérico */
export const cleanCnpj = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, '');

export function cnpjCheckDigits(base12: string): string {
  const d1 = cnpjDigit(base12, CNPJ_W1);
  const d2 = cnpjDigit(base12 + d1, CNPJ_W2);
  return `${d1}${d2}`;
}

export function isValidCnpj(input: string): boolean {
  const c = cleanCnpj(input);
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(\d)\1{13}$/.test(c)) return false;
  return cnpjCheckDigits(c.slice(0, 12)) === c.slice(12);
}

const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateCnpj(rng: Rng, opts: { alphanumeric?: boolean; formatted?: boolean } = {}): string {
  const chars = opts.alphanumeric ? ALNUM : ALNUM.slice(0, 10);
  let root: string;
  do root = Array.from({ length: 8 }, () => rng.pick([...chars])).join('');
  while (/^(.)\1{7}$/.test(root));
  // filial 0001 (matriz) na maior parte dos casos
  const branch = rng.bool(0.8) ? '0001' : String(rng.int(2, 99)).padStart(4, '0');
  const base = root + branch;
  const s = base + cnpjCheckDigits(base);
  return opts.formatted === false ? s : formatCnpj(s);
}

export const formatCnpj = (c: string) => c.replace(/^(\w{2})(\w{3})(\w{3})(\w{4})(\d{2})$/, '$1.$2.$3/$4-$5');
