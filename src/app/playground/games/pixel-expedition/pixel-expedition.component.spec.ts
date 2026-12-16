import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { STORAGE_PREFIX } from '../../core/game-storage.service';
import { RecordsService } from '../../core/records.service';
import { PixelExpeditionComponent } from './pixel-expedition.component';
import { PIXEL_CONTENT } from './pixel-expedition.content';
import { EMPTY_PROGRESS } from './pixel-expedition.progress';
import { SNIPPETS } from './pixel-expedition.snippets';

describe('Expedição Pixel — componente', () => {
  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [PixelExpeditionComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('todos os trechos de "Por trás do código" existem no código-fonte', () => {
    for (const ref of PIXEL_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('mostra as 12 fases, com só a primeira desbloqueada no começo', () => {
    const fixture = TestBed.createComponent(PixelExpeditionComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const levels = el.querySelectorAll('.px-level');
    expect(levels.length).toBe(12);
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.px-level button'));
    expect(buttons.filter((b) => !b.disabled).length).toBe(1);
    expect(el.querySelectorAll('.px-world').length).toBe(4);
    fixture.destroy();
  });

  it('progresso salvo desbloqueia fases e pode ser apagado com confirmação', () => {
    TestBed.inject(RecordsService).save('pixel-expedition', 'progress', { ...EMPTY_PROGRESS, unlocked: 4, completed: ['1-1', '1-2', '1-3'] });
    const fixture = TestBed.createComponent(PixelExpeditionComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const enabled = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.px-level button')).filter((b) => !b.disabled).length;
    expect(enabled()).toBe(4);
    const component = fixture.componentInstance;
    component.confirmReset.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.px-reset [role="alert"]')).not.toBeNull();
    component.resetProgress();
    fixture.detectChanges();
    expect(enabled()).toBe(1);
    expect(TestBed.inject(RecordsService).load('pixel-expedition', 'progress', (v): v is unknown => true, null)).toBeNull();
    fixture.destroy();
  });

  it('Modo Desenvolvedor mostra os painéis e semente inválida é recusada', () => {
    const fixture = TestBed.createComponent(PixelExpeditionComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.setMode('infinite');
    component.toggleDev();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.px-dev')).not.toBeNull();
    expect(el.querySelectorAll('.px-checks input').length).toBe(8);
    component.seedInput.set('abc');
    component.applySeed();
    expect(component.seedError()).toBeTrue();
    component.seedInput.set('12345');
    component.applySeed();
    expect(component.seedError()).toBeFalse();
    expect(component.world.seed).toBe(12345);
    // Semente manual e velocidade alterada tornam a execução assistida
    expect(component.assisted()).toBeTrue();
    fixture.detectChanges();
    expect(el.querySelector('.px-perf-wide')).not.toBeNull();
    fixture.destroy();
  });

  it('passo a passo avança exatamente um tick e marca a execução como assistida', () => {
    const fixture = TestBed.createComponent(PixelExpeditionComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.assisted()).toBeFalse();
    const before = component.world.tick;
    component.stepOnce();
    expect(component.world.tick).toBe(before + 1);
    expect(component.assisted()).toBeTrue();
    fixture.destroy();
  });

  it('teclas só são tratadas no tabuleiro focado e soltas ao perder o foco', () => {
    const fixture = TestBed.createComponent(PixelExpeditionComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    component.onKeydown(event);
    expect(event.defaultPrevented).toBeTrue();
    const other = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    component.onKeydown(other);
    expect(other.defaultPrevented).toBeFalse();
    component.start();
    component.releaseAll();
    component.pause();
    expect(component.phase()).toBe('paused');
    fixture.destroy();
  });
});
