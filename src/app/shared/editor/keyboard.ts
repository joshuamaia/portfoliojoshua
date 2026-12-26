/**
 * Teclas pressionadas durante a composição de um IME (japonês, chinês, coreano, alguns teclados
 * virtuais) pertencem ao IME: Enter confirma o candidato e as setas escolhem entre eles.
 * keyCode 229 cobre navegadores que ainda não marcam isComposing no keydown que encerra a composição.
 */
export function isComposing(e: KeyboardEvent): boolean {
  return e.isComposing || e.keyCode === 229;
}

const NON_TEXT_INPUTS = new Set(['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit']);

/** Alvo onde o teclado serve para editar texto (atalhos globais não devem agir aí) */
export function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.isContentEditable || el.closest('textarea, select, [contenteditable=""], [contenteditable="true"]')) return true;
  const input = el.closest('input');
  return !!input && !NON_TEXT_INPUTS.has(input.type);
}
