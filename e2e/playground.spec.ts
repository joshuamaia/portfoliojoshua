import { expect, test } from '@playwright/test';
import { ready, withPrefs } from './helpers';

const GAMES: [id: string, name: string][] = [
  ['tic-tac-toe', 'Jogo da Velha'],
  ['memory', 'Jogo da Memória'],
  ['snake', 'Snake'],
  ['number-merge', 'Fusão de Números'],
  ['block-drop', 'Queda de Blocos'],
  ['minesweeper', 'Campo Minado'],
  ['sudoku', 'Sudoku'],
  ['cube', 'Cubo Mágico 3D'],
  ['maze-chase', 'Caça no Labirinto'],
  ['neural-flight', 'Voo Neural'],
];

test.beforeEach(async ({ page }) => {
  await withPrefs(page, { lang: 'pt-BR', theme: 'light' });
});

test('página do Dev Playground lista os 10 jogos e cada card abre o jogo', async ({ page }) => {
  await page.goto('/playground/');
  await ready(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Dev Playground' })).toBeVisible();
  await expect(page.getByText('Explorando algoritmos, estruturas de dados e tecnologias web por meio de experiências interativas.')).toBeVisible();
  await expect(page.locator('.ph-card')).toHaveCount(GAMES.length);

  for (const [id, name] of GAMES) {
    await page.getByRole('link', { name: `Jogar ${name}`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/playground/${id}/?$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(new RegExp(`${name} · Dev Playground`));
    await page.getByRole('link', { name: 'Voltar ao Dev Playground' }).click();
    await expect(page).toHaveURL(/\/playground\/?$/);
  }
});

test('rotas diretas dos jogos carregam com instruções e "Por trás do código"', async ({ page }) => {
  for (const [id, name] of GAMES) {
    await page.goto(`/playground/${id}/`);
    await ready(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    const behind = page.locator('details', { hasText: 'Por trás do código' });
    await behind.locator('summary').click();
    await expect(behind.locator('pre').first()).toBeVisible();
  }
});

test('Jogo da Velha: jogada, reinício e troca de idioma sem perder a partida', async ({ page }) => {
  await page.goto('/playground/tic-tac-toe/');
  await ready(page);
  await page.getByLabel('Dois jogadores').check();
  await page.getByRole('button', { name: 'Linha 1, coluna 1: vazia' }).click();
  await expect(page.getByRole('button', { name: 'Linha 1, coluna 1: X' })).toBeVisible();

  // Trocar o idioma não reinicia a partida
  await page.getByRole('button', { name: 'EN – Switch to English' }).click();
  await expect(page.getByRole('button', { name: 'Row 1, column 1: X' })).toBeVisible();
  await page.getByRole('button', { name: 'PT – Mudar para português' }).click();

  await page.getByRole('button', { name: 'Reiniciar partida' }).click();
  await expect(page.getByRole('button', { name: 'Linha 1, coluna 1: vazia' })).toBeVisible();
});

test('Fusão de Números: trocar o tema não reinicia o tabuleiro', async ({ page }) => {
  await page.goto('/playground/number-merge/');
  await ready(page);
  const board = page.locator('.nm-board');
  await board.focus();
  for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) await page.keyboard.press(key);
  // A descrição textual reflete o estado lógico do tabuleiro (as peças em animação de fusão não entram)
  const description = page.locator('#nm-description');
  const before = await description.innerText();
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
  await expect(description).toHaveText(before);
});

test('Campo Minado: o primeiro clique é seguro e a dificuldade fica salva', async ({ page }) => {
  await page.goto('/playground/minesweeper/');
  await ready(page);
  await page.getByLabel(/Médio/).check();
  await page.locator('.ms-cell').nth(100).click();
  await expect(page.locator('.pg-status')).not.toContainText('Boom');
  await page.reload();
  await ready(page);
  await expect(page.getByLabel(/Médio/)).toBeChecked();
});

test('Sudoku: gera um desafio e aceita números pelo teclado', async ({ page }) => {
  await page.goto('/playground/sudoku/');
  await ready(page);
  await expect(page.locator('.pg-status')).toHaveText('Selecione uma casa e digite um número.');
  const cell = page.locator('.sd-cell[tabindex="0"]');
  await cell.focus();
  await page.keyboard.press('5');
  await expect(cell).toHaveAttribute('aria-label', /: 5/);
});

test('Cubo: movimento e inverso restauram; resolver após embaralhar grava o recorde', async ({ page }) => {
  await page.goto('/playground/cube/');
  await ready(page);
  const net = () => page.locator('.cube-sticker').evaluateAll((els) => els.map((e) => /c-(\w)/.exec(e.className)?.[1]).join(''));
  const solved = await net();
  const move = (text: string) => page.locator('.cube-move', { hasText: new RegExp(`^\\s*${text}\\s*$`) }).click();

  await move('R');
  expect(await net()).not.toBe(solved);
  await move("R'");
  expect(await net()).toBe(solved);

  await page.getByRole('button', { name: 'Embaralhar' }).click();
  const scramble = (await page.locator('.cube-scramble code').innerText()).trim().split(/\s+/);
  for (const m of [...scramble].reverse()) {
    await move(m.endsWith("'") ? m[0] : m.endsWith('2') ? m : `${m}'`);
  }
  // O diálogo abre quando a fila de animações (um giro por vez) termina
  await expect(page.getByRole('dialog')).toContainText('Cubo resolvido!', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Fechar' }).click();

  await page.goto('/playground/');
  await ready(page);
  const card = page.locator('.ph-card', { hasText: 'Cubo Mágico 3D' });
  await expect(card.locator('.ph-record')).not.toContainText('Nenhum recorde ainda');
});

test('cards indicam o Modo Desenvolvedor nos jogos com IA', async ({ page }) => {
  await page.goto('/playground/');
  await ready(page);
  await expect(page.locator('.ph-card', { hasText: 'Caça no Labirinto' }).getByText('Modo Desenvolvedor disponível')).toBeVisible();
  await expect(page.locator('.ph-card', { hasText: 'Voo Neural' }).getByText('Modo Desenvolvedor disponível')).toBeVisible();
  await expect(page.locator('.ph-dev')).toHaveCount(2);
});

test('Caça no Labirinto: partida, pausa, Modo Desenvolvedor, BFS/A*, idioma e reinício', async ({ page }) => {
  await page.goto('/playground/maze-chase/');
  await ready(page);
  const board = page.locator('.mc-board');
  await board.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.pg-status')).toHaveText(/Prepare-se|Em jogo/);
  await page.keyboard.press('p');
  await expect(page.locator('.pg-status')).toContainText('Jogo pausado');

  await page.getByRole('button', { name: 'Ativar Modo Desenvolvedor' }).click();
  const dev = page.locator('#mc-dev');
  await expect(dev.getByRole('table')).toBeVisible();
  await expect(dev.locator('tbody tr')).toHaveCount(4);
  await dev.getByRole('button', { name: 'Avançar 1 tick' }).click();
  await expect(dev.getByText(/Partida assistida/)).toBeVisible();
  await dev.getByRole('radio', { name: 'BFS' }).check();
  await dev.getByLabel('Grade').check();

  // Trocar o idioma mantém o estado da partida (continua pausada e com o painel aberto)
  await page.getByRole('button', { name: 'EN – Switch to English' }).click();
  await expect(page.locator('.pg-status')).toContainText('Game paused');
  await expect(page.getByRole('region', { name: 'Developer Mode' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'BFS' })).toBeChecked();
  await page.getByRole('button', { name: 'PT – Mudar para português' }).click();

  await page.getByRole('button', { name: 'Reiniciar partida' }).click();
  await expect(page.locator('.pg-status')).toHaveText(/Prepare-se|Em jogo/);
});

test('Voo Neural: modo clássico, treino com gráficos, exportação e importação', async ({ page }) => {
  await page.goto('/playground/neural-flight/');
  await ready(page);
  await page.getByRole('radio', { name: 'Clássico' }).check();
  await page.locator('.nf-board').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.pg-status')).toHaveText('Em voo');
  // Sem novos impulsos, o planador cai
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Fechar' }).click();

  await page.getByRole('radio', { name: 'Treinar IA' }).check();
  const dev = page.locator('#nf-dev');
  if (!(await dev.isVisible())) await page.getByRole('button', { name: 'Ativar Modo Desenvolvedor' }).click();
  await dev.getByRole('button', { name: 'Concluir geração' }).click();
  await dev.getByRole('button', { name: 'Concluir geração' }).click();
  await expect(dev.locator('app-evolution-chart svg[role=img]').first()).toHaveAttribute('aria-label', /Geração 1–2/);
  await expect(page.locator('app-network-view svg line').first()).toBeAttached();

  const [download] = await Promise.all([page.waitForEvent('download'), dev.getByRole('button', { name: 'Exportar JSON' }).click()]);
  const path = test.info().outputPath('rede.json');
  await download.saveAs(path);

  await dev.locator('input[type=file]').setInputFiles({ name: 'ruim.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"x"}') });
  await expect(dev.getByText('O arquivo não é uma rede do Voo Neural.')).toBeVisible();
  await dev.locator('input[type=file]').setInputFiles(path);
  await expect(dev.getByText(/Rede importada com sucesso/)).toBeVisible();

  await page.getByRole('radio', { name: 'Demonstração' }).check();
  await page.locator('.pg-panel').getByRole('button', { name: 'Iniciar', exact: true }).click();
  await expect(page.locator('.pg-status')).toHaveText(/Demonstração em andamento|A rede/);
  await expect(page.getByText('Rede em uso: Importada')).toBeVisible();
});

test('Voo Neural: modo acelerado em Web Worker avança gerações e volta ao modo visual', async ({ page }) => {
  await page.goto('/playground/neural-flight/');
  await ready(page);
  await page.getByRole('radio', { name: 'Treinar IA' }).check();
  const dev = page.locator('#nf-dev');
  if (!(await dev.isVisible())) await page.getByRole('button', { name: 'Ativar Modo Desenvolvedor' }).click();
  await dev.getByRole('button', { name: 'Ativar modo acelerado' }).click();
  await expect(dev.getByText(/em um Web Worker/)).toBeVisible();
  await expect(page.locator('app-game-stats')).toContainText(/Geração\s*([3-9]|\d{2,})/i, { timeout: 20000 });
  const back = dev.getByRole('button', { name: 'Voltar ao modo visual' });
  if (await back.isVisible()) await back.click();
  await expect(dev.getByRole('button', { name: 'Ativar modo acelerado' })).toBeVisible();
});
