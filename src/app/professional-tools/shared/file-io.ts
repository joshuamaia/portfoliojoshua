/**
 * Entrada e saída de arquivos 100% locais: leitura com limite de tamanho, download por Blob + Object URL
 * (revogada logo após o clique) e cópia para a área de transferência. Nenhum conteúdo sai do navegador.
 */

export const KB = 1024;
export const MB = 1024 * 1024;

/** Limite padrão para arquivos de texto (editores) */
export const TEXT_FILE_LIMIT = 5 * MB;

export function formatBytes(bytes: number, lang: 'pt-BR' | 'en' = 'pt-BR'): string {
  const fmt = (n: number, d: number) => n.toLocaleString(lang, { maximumFractionDigits: d });
  if (bytes < KB) return `${bytes} B`;
  if (bytes < MB) return `${fmt(bytes / KB, 1)} KB`;
  return `${fmt(bytes / MB, 1)} MB`;
}

export type FileReadError = 'too-large' | 'type' | 'read';

export interface LoadedFile {
  name: string;
  size: number;
  type: string;
}

/** Confere tamanho e extensão antes de ler (accept no formato ".json,.txt") */
export function checkFile(file: File, maxBytes: number, accept?: string): FileReadError | null {
  if (file.size > maxBytes) return 'too-large';
  if (accept) {
    const exts = accept
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const name = file.name.toLowerCase();
    const ok = exts.some((e) => (e.startsWith('.') ? name.endsWith(e) : e.endsWith('/*') ? file.type.startsWith(e.slice(0, -1)) : file.type === e));
    if (!ok) return 'type';
  }
  return null;
}

export async function readText(file: File): Promise<string> {
  return file.text();
}

export async function readBytes(file: File): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

/** Gera o arquivo no navegador e dispara o download; a URL temporária é revogada em seguida */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = safeFilename(filename);
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    // Revogar no próximo ciclo: alguns navegadores leem a URL depois do click()
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

export function downloadText(text: string, filename: string, mime = 'text/plain'): void {
  downloadBlob(new Blob([text], { type: `${mime};charset=utf-8` }), filename);
}

/** Remove caracteres inválidos em nomes de arquivo e limita o tamanho */
export function safeFilename(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').replace(/^\.+/, '').trim();
  return (cleaned || 'download').slice(0, 120);
}

/** Copia texto; devolve false quando a API não está disponível ou a permissão é negada */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // cai no método alternativo
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
