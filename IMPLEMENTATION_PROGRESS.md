# Dev Playground — acompanhamento da implementação

## Objetivo geral

Adicionar ao CV online a seção **Dev Playground** (`/playground`), com oito jogos completos (dez após a expansão de IA, abaixo)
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

## Expansão — Behavioral AI e Evolutionary AI (jogos 9 e 10)

Objetivo: adicionar dois jogos com IA implementada do zero (sem bibliotecas de ML, sem APIs de IA,
sem backend), cada um com Modo Desenvolvedor, levando o playground a dez jogos.

Decisão de propriedade intelectual: as referências citadas (Pac-Man e Flappy Bird) são obras
protegidas. Os jogos são originais, do mesmo gênero e com todos os recursos técnicos pedidos, sem
nomes, personagens, labirintos, sprites, sons ou visual dos originais:
**Caça no Labirinto / Maze Chase** (sonda e quatro sentinelas próprias, três labirintos originais) e
**Voo Neural / Neural Flight** (planadores e portais de energia). Das imagens de referência foi
usado o conceito do Modo Desenvolvedor (sobreposição da busca, diagrama da rede 5 → 8 → 1).

| Etapa | Situação |
|---|---|
| 1. Análise e preparação (gerador `Mulberry32` com semente no core, `GameId`, indicador de Modo Desenvolvedor nos cards, limitações e nota no "Por trás do código") | Concluída |
| 2. Caça no Labirinto (BFS, A*, Strategy, FSM, Modo Desenvolvedor) | Concluída |
| 3. Voo Neural — física, modo clássico e rede neural | Concluída |
| 4. Voo Neural — algoritmo genético e treino | Concluída |
| 5. Voo Neural — Modo Desenvolvedor, gráficos, exportação/importação | Concluída |
| 6. Revisão final (e2e, build, README, relatório) | Concluída |

### Etapa 2 — Caça no Labirinto

- Módulos (`games/maze-chase/`):
  - `maze`: matrizes, grafo implícito e validação por BFS.
  - `pathfinding`: fila, heap binário, BFS, A*, heurística com túnel e reconstrução do caminho.
  - `state-machine`: transições puras e cronograma.
  - `strategies`: as 4 estratégias.
  - `config`: pontuação, tempos e dificuldades centralizados.
  - `entities`: movimento contínuo e colisão por círculos.
  - `engine`: motor sem DOM, ticks de 1/60 s.
  - `renderer`: Canvas e camadas de depuração.
  - `sound`: Web Audio sintetizado, desligado por padrão.
  - `content`: textos pt/en.
  - componente Angular.
- Velocidade: 0,25× e 0,5× aumentam o intervalo do game loop; 2× executa dois ticks por intervalo.
  Velocidade ≠ 1× ou passo a passo marcam a partida como assistida (não entra nos recordes).
- Painéis do Modo Desenvolvedor atualizados no máximo a cada 250 ms (signals não mudam a cada quadro).
  Métricas de desempenho em janelas de ~1 s com `performance.now()`.
- Preferências persistidas no armazenamento versionado: Modo Desenvolvedor, camadas, som, volume, algoritmo e dificuldade.

Experimento controlado (esbuild + Node, dados reais, todas as combinações origem → destino de cada labirinto):

| Labirinto | Casas | Buscas | BFS (nós/busca) | A* (nós/busca) | Redução | Custo |
|---|---|---|---|---|---|---|
| circuit | 185 | 34 225 | 93,0 | 29,4 | 68,4% | idêntico |
| grid | 188 | 35 344 | 94,5 | 28,3 | 70,1% | idêntico |
| twin-tunnels | 184 | 33 856 | 92,5 | 24,9 | 73,1% | idêntico |

Partida simulada (semente 2026, dificuldade média, entradas roteirizadas, 2241 ticks):

| Algoritmo | Nós por busca | Tempo por busca |
|---|---|---|
| BFS | 58,3 | 0,028 ms |
| A* | 17,9 | 0,013 ms |

Os tempos dependem da máquina.

### Etapas 3 a 5 — Voo Neural

- Módulos (`games/neural-flight/`):
  - `config`: física, portais, arquitetura, aptidão, GA e limites.
  - `world`: portais com semente própria, colisão, sensores e física.
  - `network`: rede 5 → 8 → 1 e operações matriciais.
  - `genetics`: aptidão, torneio, roleta, cruzamento, mutação, elitismo e diversidade.
  - `simulation`: agentes SoA e `Trainer` com snapshot.
  - `serializer`: exportação e importação validada.
  - `messages`, `worker` e `accelerator`: modo acelerado, com alternativa na thread principal.
  - `renderer`; componentes SVG `network-view` e `evolution-chart`; `content`; componente.
- Gráficos seguindo a skill de visualização:
  - eixo único, cores categóricas validadas pelo script (claro e escuro);
  - média tracejada como codificação secundária;
  - rótulos diretos, crosshair por mouse e teclado, tabela de dados.
- Experimento controlado de evolução: tabela de 10 execuções (5 sementes × torneio/roleta) no README.
  Com a semente 2026 (torneio), o melhor agente chega a 60 portais na geração 13.

### Etapa 6 — revisão

- e2e:
  - lista de 10 jogos;
  - indicador de Modo Desenvolvedor;
  - testes da Caça no Labirinto e do Voo Neural, incluindo modo acelerado, exportação e importação;
  - rotas novas nas varreduras axe e de 320 px.
- O axe encontrou `aria-controls` apontando para o painel do Modo Desenvolvedor quando ele está fechado (fora do DOM): atributo removido.
- README:
  - 10 jogos e seção "IA comportamental e evolutiva";
  - como reproduzir experimentos e como exportar, importar e executar uma rede;
  - resultados, testes e limitações;
  - 5 novas capturas e a página principal atualizada.

### Testes e validações da expansão

| Momento | Resultado |
|---|---|
| Etapa 2 — testes do Caça no Labirinto | 42 aprovados (ver lista abaixo) |
| Etapa 2 — `npm run test:ci` | 299 aprovados |
| Etapa 2 — build de desenvolvimento + Playwright | Ver lista abaixo |
| Etapas 3 a 5 — testes do Voo Neural | 33 aprovados |
| Etapa 5 — `npm run test:ci` | 332 aprovados |
| Etapa 5 — validação no navegador | Clássico até a colisão com diálogo; treino a 20× (geração 9 em 6 s); modo acelerado em Web Worker (gerações 9 → 82 em 1,5 s); exportação, salvamento, importação inválida e válida; demonstração com rede importada; idioma sem reiniciar; 360 px sem estouro |
| Etapa 6 — `npm run build` (produção) | OK; 29 páginas pré-renderizadas; JavaScript inicial sem alteração pelos jogos novos (156,16 KB com gzip no total); chunks lazy de 23,9 KB e 30,5 KB com gzip, mais 3,6 KB do worker |
| Etapa 6 — `npx playwright test` | 306 aprovados; axe: 0 violações em 192 varreduras (24 rotas) |

Os 42 testes da Etapa 2 cobrem:
- labirintos, túnel e conectividade;
- fila e heap;
- BFS com o mesmo custo do A*, heurística admissível e ausência de meia-volta;
- FSM e estratégias;
- motor: buffer de entrada, colisões, vidas e conclusão de fase;
- determinismo e nenhuma sentinela atravessando paredes;
- persistência e partida assistida.

A validação no navegador (build de desenvolvimento + Playwright) confirmou:
- a rota carrega e a partida roda a 61 FPS;
- o Modo Desenvolvedor mostra dados reais, com passo a passo, troca BFS/A* e camadas;
- a troca de idioma não reinicia o jogo;
- em 360 px não há estouro horizontal;
- o card exibe o indicador de Modo Desenvolvedor.

### Problemas encontrados na expansão

- Sentinelas atravessavam paredes em simulação automatizada porque decidiam duas vezes na mesma casa. Correção: flag `waiting`, que faz cada chegada ser decidida uma única vez; um teste de 4000 ticks garante o comportamento.
- Havia becos sem saída em dois layouts, e uma edição com `sed` corrompeu linhas. Ambos foram corrigidos e cobertos por teste (simetria, sem becos, conectividade).
- A coluna "Caminho" do painel encolhia, porque a sentinela consumia o caminho da busca. Correção: o motor guarda uma cópia.
- A sobreposição "Pausado" escondia o labirinto no Modo Desenvolvedor. Correção: sobreposição compacta no canto.
- Voo Neural: rótulos das entradas da rede cortados, rótulo final do gráfico de diversidade fora da área e legenda quebrando linha. Corrigidos depois da inspeção visual.
- Axe: `aria-controls` para um elemento ausente do DOM. Atributo removido nos dois jogos.

### Requisitos não atendidos ou parciais

- Checkpoints do treino completo (opcionais na especificação) não foram implementados; só a melhor rede é salva.
- Testes em aparelhos físicos não foram feitos (apenas emulação de celular no Playwright).
- Lighthouse e Core Web Vitals não foram medidos de novo após a expansão.
