# Dev Playground — acompanhamento da implementação

## Objetivo geral

Adicionar ao CV online a seção **Dev Playground** (`/playground`), com oito jogos completos
executados só no navegador, cada um com instruções, seção "Por trás do código", suporte a
pt-BR/en, temas claro/escuro/alto contraste, controles de teclado/mouse/toque e recordes locais.

## Etapas

| Etapa | Situação |
|---|---|
| 1. Infraestrutura (menu, página principal, rotas, componentes compartilhados, i18n, temas) | Concluída |
| 2. Jogo da Velha | Concluído (testes, build e validação no navegador) |
| 2. Jogo da Memória | Concluído |
| 2. Snake | Concluído |
| 2. Fusão de Números (2048) | Concluído |
| 3. Queda de Blocos (estilo Tetris) | Concluído |
| 3. Campo Minado | Concluído |
| 3. Sudoku | Concluído |
| 4. Cubo Mágico 3D | Concluído (testes, build e validação no navegador com WebGL) |
| 5. Revisão geral (prerender, e2e, build de produção, README) | Concluída |

## Decisões arquiteturais

- Tudo em `src/app/playground/`, com componentes standalone, signals e `ChangeDetectionStrategy.OnPush`.
  - `core/`: lógica compartilhada sem Angular na maior parte (aleatoriedade com semente, cronômetro,
    game loop, direções, persistência, destaque de sintaxe).
  - `shared/`: componentes reutilizáveis (página do jogo, instruções, "Por trás do código",
    seletor de opções, placar, modal de resultado, direcional, gesto de deslizar).
  - `home/`: página principal com os cards.
  - `games/<jogo>/`: `*.logic.ts` (regras puras e imutáveis), `*.component.*` (apresentação),
    `*.content.ts` (textos pt/en e explicação técnica), `*.logic.spec.ts` (testes) e
    `*.snippets.ts` (gerado).
- Cada jogo é uma rota lazy (`loadComponent`), sem carregar os demais.
- i18n: reaproveita `I18nService` e o padrão de dicionários `pt`/`en` tipados do projeto.
  Os textos de cada jogo ficam no chunk do jogo.
- Persistência: `GameStorageService` com chaves versionadas `devPlayground:v1:<jogo>:<nome>`,
  validação dos dados lidos e tolerância a localStorage indisponível.
- Aleatoriedade injetável (`Rng`) com `seededRng` para testes determinísticos.
- "Por trás do código": os trechos são extraídos do fonte real por `scripts/generate-snippets.mjs`
  (marcadores `// #region snippet:<id>`), executado em `npm run static`/`build` e `test:ci`.
- Estilos compartilhados dos jogos ficam no `GamePageComponent` (`ViewEncapsulation.None`), baixados
  só com os jogos, sem aumentar o CSS global do CV.
- Nomes: "Queda de Blocos" e "Fusão de Números" são implementações originais das mecânicas
  pedidas (inspiradas em Tetris e 2048), sem usar nomes, logotipos ou visual oficiais.

## Configuração adicionada

- `tsconfig.worker.json` e `webWorkerTsConfig` (build e testes) para o Web Worker do Sudoku; `tsconfig.json` exclui `*.worker.ts`.
- Rotas do Dev Playground no prerender e no sitemap (`scripts/static-entry.ts`) e link no `llms.txt`.
- `scripts/prerender.mjs`: remove do HTML pré-renderizado o canvas WebGL do cubo (recriado no navegador).

## Dependências adicionadas

- `three` (runtime) e `@types/three` (dev): usados somente na rota do Cubo Mágico 3D.

## Arquivos criados

- `src/app/playground/**` (ver estrutura acima)
- `scripts/generate-snippets.mjs`
- `e2e/playground.spec.ts`
- `readme/playground/*.png` (capturas para o README)
- `IMPLEMENTATION_PROGRESS.md`

## Arquivos modificados

- `src/app/app-routing.module.ts` (rota `playground`)
- `src/app/menu/menu.component.ts`, `src/app/menu/menu-item/menu.item.ts` (item de menu)
- `src/app/i18n/ui-strings.ts` (rótulo do menu e metadados de SEO)
- `src/app/config/font-awesome-icons.ts` (ícone `gamepad`)
- `package.json` (`three`, `@types/three`, scripts `snippets`, `static`, `test:ci`)
- `angular.json` (`webWorkerTsConfig`), `tsconfig.json`
- `src/styles.css` (rótulos do menu sem quebra; menu compacto a partir de 1241 px)
- `src/app/app.component.spec.ts` (item de menu esperado)
- `scripts/static-entry.ts`, `scripts/prerender.mjs`
- `e2e/helpers.ts` (rotas do playground nas varreduras axe e de 320 px), `e2e/functional.spec.ts` (navegação)
- `README.md` (seção Dev Playground com imagens; testes, resultados e limitações)

## Testes e builds

| Momento | Resultado |
|---|---|
| Build inicial (antes das alterações) | OK, sem erros |
| Etapa 2 — testes do playground (`ng test --include=src/app/playground/**`) | 51 aprovados |
| Etapa 2 — build de desenvolvimento + validação com Playwright | OK; partidas completas jogadas (vitória, recorde, desfazer, pausa) |
| Etapa 3 — testes do playground | 86 aprovados |
| Etapa 4 — testes do playground | 100 aprovados (14 do cubo: 4×90°, movimento + inverso, embaralhamentos solucionáveis, invariantes, estado imutável) |
| Etapa 4 — validação no navegador | Cubo: teclado (R×4 restaura, Shift = inverso, Ctrl+Z/Ctrl+Y), arrasto de camada, órbita da câmera sem alterar o estado, botões, solução manual com recorde, demonstração sem recorde, celular sem estouro, tema escuro |
| Etapa 5 — `npm run test:ci` (suíte completa) | 257 aprovados |
| Ajuste — camadas do meio do cubo (M, E, S) | 18 testes do cubo; arrasto, teclado e botões validados no navegador; e2e do playground, axe e 320 px: 97 aprovados |
| Etapa 5 — `npm run build` (produção + prerender) | OK, sem avisos; 27 páginas pré-renderizadas |
| Etapa 5 — `npm run e2e` | 280 aprovados; axe: 0 violações de qualquer nível em 176 varreduras |
| Etapa 3 — validação no navegador | Queda de Blocos (teclado, reserva, fim de jogo, celular), Campo Minado (primeiro clique seguro, bandeira por botão direito e por modo de toque, 16×30 no celular sem estouro), Sudoku (Web Worker ativo, dica, anotações, ver solução) |

## Problemas identificados / corrigidos

- Menu: "Dev Playground" quebrava em duas linhas → rótulos com `white-space: nowrap` e menu compacto a partir de 1241 px (abaixo disso, menu móvel).
- Jogo da Velha: linhas do tabuleiro com alturas diferentes → `grid-template-rows` com `minmax(0, 1fr)`.
- Fusão de Números: cores geradas por fórmula davam pouco contraste → paleta fixa com contraste ≥ 4,5:1.
- Seletor de dificuldade quebrava em duas linhas no painel → opções com largura flexível.
- Snake e Queda de Blocos duplicavam o ciclo de vida do jogo em tempo real → classe base `LoopGame` (fases, loop, pausa automática, redesenho por tema).
- Campo Minado: casas ocultas e reveladas pouco distintas → casas ocultas com tom de destaque.
- Cubo: classes da planificação mudavam de ordem entre renderizações (afetava só o script de verificação, não o app); variável do @for chamada `turn` sombreava o método `turn()` → renomeada.
- Cubo: a camada do meio não girava (arrasto ignorado, sem botões) → movimentos M, E e S (notação padrão) por arrasto, teclado e botões; invariantes de solvabilidade calculados em relação aos centros, que passam a se mover.
- Sudoku (axe): botões do teclado numérico com nome acessível que não continha o texto visível → contador movido para fora do botão.
- Painel lateral: botões com rótulos longos (cubo) estouravam a borda → quebra de linha nos botões do painel; seletor de opções dimensiona cada opção pelo conteúdo.
- E2E: comparação da Fusão de Números usa a descrição textual do tabuleiro (peças em animação não entram); espera do diálogo do cubo considera a fila de animações.
- Sudoku: resolvedor lógico verificado (nenhuma eliminação incorreta); "difícil" = exige pares ocultos/X-Wing ou técnicas além delas, o que é informado na tela.

## Próximos passos

- Nenhum pendente nesta implementação. Itens fora do escopo estão em "Limitações conhecidas" do README.
