import { ComponentFixture } from '@angular/core/testing';

/** Testes: espera respostas assíncronas (Web Worker, asyncValue) até a condição valer, atualizando a view */
export async function settle(fixture: ComponentFixture<unknown>, until: () => boolean, attempts = 150): Promise<void> {
  // Primeiro executa os efeitos pendentes (que disparam os pedidos), só então verifica a condição
  fixture.detectChanges();
  await fixture.whenStable();
  for (let i = 0; i < attempts && !until(); i++) {
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
    await fixture.whenStable();
  }
  fixture.detectChanges();
}
