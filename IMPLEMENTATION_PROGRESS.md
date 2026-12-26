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

## Expansão — Expedição Pixel e Xadrez (jogos 11 e 12)

Objetivo: levar o playground a doze jogos com um jogo de plataforma e um xadrez completos, ambos com
Modo Desenvolvedor, algoritmos próprios, métricas reais, i18n, persistência local e testes.
Nenhuma engine ou biblioteca externa (sem Phaser, Matter.js, Chess.js, Stockfish etc.).

Decisão de propriedade intelectual: "Super Mario" é marca da Nintendo. O jogo de plataforma é
original: **Expedição Pixel / Pixel Expedition** (`pixel-expedition`), com a exploradora-robô Pip,
mundos, inimigos e chefes próprios, desenhados por código no canvas. O card a apresenta como
implementação educacional independente inspirada em plataformas clássicos.

| Etapa | Situação |
|---|---|
| 1. Análise do projeto e preparação (`RecordsService.remove/removeBest`) | Concluída |
| 2. Expedição Pixel — física, colisões, jogador, poderes | Concluída |
| 3. Expedição Pixel — inimigos (6 estratégias + FSM), 4 chefes, 12 fases | Concluída |
| 4. Expedição Pixel — modo infinito procedural com validação por grafo + BFS | Concluída |
| 5. Expedição Pixel — Modo Desenvolvedor, persistência, testes, e2e | Concluída |
| 6. Xadrez — tabuleiro 0x88, regras, perft | Concluída |
| 7. Xadrez — avaliação, buscas, 6 níveis, Web Worker | Concluída |
| 8. Xadrez — modos, relógio, FEN/SAN/PGN, análise | Concluída |
| 9. Xadrez — Modo Desenvolvedor (árvore, comparador, gráficos) | Concluída |
| 10. Revisão final (testes, build, README, relatório) | Concluída |

### Etapas 2 a 5 — Expedição Pixel

Arquivos em `src/app/playground/games/pixel-expedition/` (planos, um módulo por responsabilidade):

- `config`: constantes de física, pontuação, mecanismos e chunks, todas documentadas.
- `vector`: `Vector2D` e utilitários de retângulo.
- `tiles` e `tilemap`: 29 tipos de tile, `GridMap`, `ChunkedMap` (carrega/descarrega por chunk) e `CollisionWorld`, que inclui plataformas móveis e blocos alternados.
- `physics`: integração Semi-Implicit Euler com passo fixo de 1/60 s e colisão AABB separada por eixo em subpassos de até 7 px (sem tunelamento). Também tiles de passagem única, pouso em plataformas móveis e hitboxes reduzidas de espinhos e lava, compartilhadas com o validador.
- `player`: coyote time (6 ticks), buffer de pulo (7 ticks), altura variável (corte de 0,45), atrito normal e de gelo, vento, 4 poderes (escudo, super pulo, velocidade, invencibilidade) e previsão de trajetória.
- `enemies`: FSM com tabela de transições válidas e histórico. Seis estratégias: patrulheiro, perseguidor, saltador, voador, atirador e guardião.
- `bosses`: chefes descritos por dados, com um único motor de estados. O Arquiteto Sombrio tem 3 estágios; o piso vira lava e depois volta.
- `level-format` e `levels`: parser que valida as fases e as 12 fases em 4 mundos (Floresta, Cavernas, Gelo, Castelo). A 4-2 é uma torre vertical.
- `validator`: grafo de alcançabilidade construído por simulação de trajetórias com a física real (caminhar, cair, pular com 4 durações × 3 direções × com/sem impulso) e BFS. Trata fases de blocos alternados e alavanca em duas passadas.
- `generator`: chunks de 32 colunas gerados por `hash(semente, índice, versão)`. Cada segmento proposto passa por regras e pela BFS; o rejeitado é registrado com o motivo, e após 6 tentativas entra um segmento seguro. Há validação final do chunk inteiro. `ChunkStreamer` mantém no máximo 4 chunks carregados.
- `camera`: suavização exponencial, antecipação, limites, trava de avanço no modo infinito e culling.
- `world`: um passo da simulação (mecanismos, jogador, interações, inimigos, chefe, câmera, streaming) com métricas por fase.
- `renderer`: desenho com culling, parallax, HUD e as 8 camadas do Modo Desenvolvedor.
- `progress`: desbloqueio sequencial e recordes. Execuções assistidas (velocidade ≠ 1×, passo, visão afastada, semente manual) não geram recorde.
- `component`: modos Campanha e Infinito, seleção de fases, controles de toque multitoque e Modo Desenvolvedor (execução, camadas, desempenho, física, inspeção, IA, validação da fase, geração procedural).

Validações feitas:

| Verificação | Resultado |
|---|---|
| Pulo parado / correndo | 57,5 px (3,6 tiles) / 72,3 px (4,5 tiles) |
| Validador | vão de 4 tiles passa, 5 falha; degrau de 3 passa, 4 falha |
| 12 fases | saída e checkpoints alcançáveis; a 4-1 exige a alavanca |
| 100 sementes × 6 chunks (script) | 0 chunks inválidos; 1330 segmentos rejeitados (unreachable 707, rule-gap 467, rule-spikes 122, rule-step 32, rule-headroom 2); cerca de 4,7 ms de validação por chunk |
| Determinismo | mesma semente → mesmos chunks |
| Testes unitários | 79 (física, IA, chefes, fases, gerador, câmera, culling, progresso, componente) |
| Suíte completa `npm run test:ci` | 411 SUCCESS (332 anteriores + 79) |
| e2e Playwright (completo) | 318 passed (inclui axe, reflow a 320 px e o fluxo da Expedição Pixel) |
| Build de produção | sem avisos (o CSS do componente foi enxugado para caber no orçamento de 4 kB) |

Problemas encontrados e corrigidos:

- O gerador construía o segmento duas vezes, gastando o RNG duas vezes, e o terreno aceito podia diferir do validado. Correção: copiar as colunas do teste validado.
- O nó de saída de um segmento dependia de uma continuação temporária (5 de 600 chunks inválidos). Correção: validar até `end-1` sem continuação.
- Plataformas verticais (modeladas como tiles de passagem única empilhados) tornavam células intermediárias não ocupáveis. Correção no validador.
- A hitbox de espinho de célula inteira tornava impossível um vão de 3 espinhos na 4-1. Correção: hitboxes reduzidas compartilhadas por mundo e validador.
- Contraste insuficiente nas fases bloqueadas (opacidade) e estouro de 44 px a 320 px (controles de toque). Correção: borda tracejada sem opacidade e teclas com `clamp()`.

Limitações conhecidas (documentadas no "Por trás do código"):

- O validador prova que existe uma rota com as entradas simuladas. Não prova que todo cenário seja confortável de jogar, e inimigos não entram no grafo.
- A memória do heap só aparece em navegadores que expõem `performance.memory`.

### Etapas 6 a 9 — Xadrez

Arquivos em `src/app/playground/games/chess/` (um módulo por responsabilidade). A IA só foi iniciada depois de o perft validar a geração de lances legais.

- `board`: posição 0x88 (`Int8Array(128)`), lances codificados em inteiros, make/unmake com pilha em arrays tipados, Zobrist incremental (hi/lo de 32 bits), ataques, geração pseudo-legal e legal, chave de repetição que ignora en passant sem captura legal e `perft`/`divide`.
- `fen`, `notation`, `pgn`: FEN com 12 tipos de erro, SAN com desambiguação, PGN (tags, comentários, NAGs, glifos, variantes, SetUp/FEN; até 200 KB, 4.000 lances e 24 níveis de variante) com exportação no formato de sete tags.
- `rules`: mate, afogamento, posição morta conservadora, quíntupla repetição e 75 lances automáticas, tripla repetição e 50 lances por reivindicação (inclusive com lance anunciado) e queda de bandeira contra quem não pode dar mate.
- `game`: árvore de lances com variantes, comentários, NAGs, promoção e remoção de variante.
- `eval`: material, tabelas peça-casa de meio-jogo e final (interpolação pela fase), estrutura de peões, par de bispos, torres em colunas abertas, mobilidade, centro e segurança do rei, com detalhamento por termo.
- `tt`: tabela de transposição de 1, 4 ou 16 MB (19 bytes por entrada), substituição por idade e profundidade e estatísticas.
- `search`: aleatório, guloso, minimax e alfa-beta (negamax) com quiescência, TT, aprofundamento iterativo (também no minimax), PV, killers, histórico, MVV-LVA, gestão de tempo, aborto por tempo a cada 1.024 nós, lance de reserva, regra dos 50 lances e repetição dentro da busca e árvore de decisão amostrada.
- `levels`: os 6 níveis e o orçamento com relógio (tempo restante/25 + 0,75 × incremento).
- `analysis`: comparador (profundidade fixa e orçamento de tempo, tabelas novas a cada variante) e análise lance a lance com classificação do motor local.
- `messages`, `engine`, `worker`, `engine-client`: protocolo tipado com ids, progresso, fatias canceláveis, `terminate()` e alternativa na thread principal.
- `clock`: relógio monotônico com incremento, pausa, queda e restauração.
- `insight`: mapa de ataques e de controle, cravadas, ameaças e peças capturadas.
- `persistence`: partida em andamento, 20 partidas salvas, estatísticas por modo e dificuldade e ajustes do Modo Desenvolvedor, todos validados na leitura.
- `pieces` e `chess-board`: peças em SVG próprias, coordenadas, destaques, setas, animação, clique, arraste, toque, teclado e escolha de promoção.
- `chess-tree` e `chess-eval-chart`: árvore de decisão expansível e gráfico de avaliação com sinal.
- `component`: modos, níveis, relógio, desfazer, abandonar, reivindicações, acordo, Análise (editor, FEN, PGN, variantes, análise da partida), partidas salvas e Modo Desenvolvedor.
- `scripts/chess-perft.mjs` e `npm run perft`: perft até a profundidade 5 nas seis posições de referência.

Validações feitas:

| Verificação | Resultado |
|---|---|
| Perft (`npm run perft`) | todas as contagens conferem: inicial d5 4.865.609, Kiwipete d4 4.085.603, posição 3 d5 674.624, posição 4 d4 422.333, posição 5 d4 2.103.487, posição 6 d4 3.894.594 |
| Níveis (script) | Especialista e Mestre acham o mate em 2 (Nf6+ gxf6 Bxf7#); todos os níveis com busca capturam a dama solta; o Mestre chega à profundidade 7 na posição inicial em 3 s |
| Comparador, profundidade 4 | inicial: minimax 206.603 nós, alfa-beta 7.723, + ordenação 1.757, + TT 1.671, iterativo 1.996; Kiwipete: 4.185.552 / 36.782 / 6.152 / 5.799 / 9.683; mesmo lance e valor em todas |
| Comparador, 250 ms (inicial) | profundidades 3 / 4 / 5 / 5 / 6 |
| Testes unitários do Xadrez | 63 (regras e notação 26, motor 26, componente 11) |
| Suíte completa `npm run test:ci` | 474 SUCCESS (411 anteriores + 63) |
| e2e Playwright (completo) | 330 passed (inclui axe nas 26 páginas, reflow a 320 px e o fluxo do Xadrez: clique, arraste, resposta do motor, comparador e importação de PGN) |
| Build de produção | sem avisos; carregamento inicial +0,6 KB estimados (+2,3 KB sem compressão) em relação ao build com dez jogos; chunk do Xadrez 65,8 KB, da Expedição Pixel 54,7 KB e worker 9,1 KB (estimativa com compressão) |

Problemas encontrados e corrigidos:

- Na busca, a regra dos 50 lances era aplicada antes de verificar mate. Correção: o mate prevalece, como na regra.
- No minimax, o comprimento da variante principal era zerado no lugar errado, e a PV ficava truncada.
- O comparador por tempo rodava o minimax em profundidade fixa (4) sem aprofundamento iterativo: com 250 ms ele não concluía nada e mostrava profundidade 0. Correção: aprofundamento iterativo também no minimax, coberto por teste.
- Os `<select>` com opções geradas por `@for` exibiam a primeira opção em vez do valor em uso (por exemplo, TT de 1 MB quando o motor usava 4 MB). Correção: `[selected]` em cada opção, coberto por teste.
- Rótulo ARIA em `span` sem papel (peças capturadas), apontado pelo axe. Correção: `role="group"`.
- O CSS do componente passou do orçamento de 4 kB. Correção: regras consolidadas e reaproveitamento de classes globais (`visually-hidden`, `pg-btn-active`), sem aumentar o orçamento.
- O computador × computador não mostrava estatísticas por lado. Correção: médias reais de tempo, nós e profundidade das buscas de cada lado, coberto por teste.
- Código sem uso (lance nulo, utilitários de casa e posição inicial, `isPowerBlock` na Expedição Pixel) removido.

Limitações conhecidas (também no README e em "Por trás do código"):

- Força modesta: sem livro de aberturas, tabelas de finais, extensões ou poda de lance nulo. Os nomes dos níveis não são ratings Elo.
- Posição morta detectada por material (bloqueios de peões não são reconhecidos); nunca é declarada enquanto existir mate possível.
- Cancelar uma busca encerra e recria o Web Worker, o que descarta a tabela de transposição.
- Desfazer um lance não devolve o tempo gasto no relógio.
- PGN: só a primeira partida do arquivo; tags de relógio (`%clk`) ficam como comentário, sem ser interpretadas.
- Não testado em aparelhos físicos, só em emulação de celular no Playwright.

---

# Engineering Playground — acompanhamento da implementação

Seção `/engineering-playground` com seis laboratórios *lazy*, 100% no navegador e compatível com a hospedagem estática do GitHub Pages: sem backend, BFF, APIs ou bancos externos, autenticação ou serviços em nuvem.

## Etapas

| # | Etapa | Situação |
|---|---|---|
| 1 | Análise do projeto (rotas, i18n, temas, estilos, testes, build, CSP) | concluída |
| 2 | Infraestrutura comum: `LabPageComponent`, `StepPlayer` e controles, `LabStorageService`, ícones, trechos de código gerados do fonte | concluída |
| 3 | Hub (cards com nome, ícone, descrição, conceitos e complexidade), rotas e item de menu | concluída |
| 4 | Dev Terminal | concluída |
| 5 | System Design Challenge (60 questões, 4 modos) | concluída |
| 6 | Algorithm Lab | concluída |
| 7 | Data Structure Lab (11 estruturas) | concluída |
| 8 | SQL Playground (sql.js em Web Worker) | concluída |
| 9 | Architecture Lab (8 cenários) | concluída |
| 10 | Revisão de i18n e responsividade (320, 375, 768, 1024 px × pt/en) | concluída |
| 11 | Testes unitários e e2e | concluída |
| 12 | Build de produção | concluída |
| 13 | Documentação (README e este arquivo) | concluída |

## Decisões

- **Execução real × animação:** algoritmos e estruturas rodam de verdade e registram passos; a animação só reproduz esses passos, e o tempo do algoritmo é medido à parte.
- **SQL:** sql.js (SQLite oficial em WebAssembly) é a única dependência nova. Ele roda num Web Worker, e o cancelamento usa `terminate()` com a recriação do worker, porque uma consulta síncrona não pode ser interrompida. Os desafios são validados pelo **resultado** (colunas, linhas e valores; ordem só quando pedida), não pelo texto da consulta. O `.wasm` é servido pelo próprio site.
- **Arquitetura:** simulação de eventos discretos determinística (semente fixa). As métricas são derivadas das conclusões registradas, e cada ponto animado é uma requisição simulada. A página tem o aviso de simulação educacional. A simulação roda na thread principal, por decisão de projeto: avança e desenha no mesmo quadro, com laço `requestAnimationFrame` e passo máximo de 100 ms.
- **Persistência:** `localStorage` com chaves `engPlayground:v1:<lab>:<nome>`, valores validados na leitura, falhas de escrita avisadas, e limpeza no hub e por laboratório. IndexedDB não foi necessário.
- **Menu com 8 itens:** o cabeçalho passou a usar a largura da janela a partir de 1241 px (padding dos links de 9 px para 7 px), para o menu em linha continuar cabendo em pt-BR e en, sem antecipar o menu móvel.
- **Sem atualização** do Angular ou de outras dependências existentes.

## Dependências

| Pacote | Tipo | Motivo |
|---|---|---|
| `sql.js` ^1.17.0 (MIT) | produção | SQLite real no navegador para o SQL Playground. Tipagem própria em `src/sql-js.d.ts` (sem `@types`). `angular.json`: `allowedCommonJsDependencies` e cópia do `.wasm` para `assets/sqljs/` |

## Arquivos

- Novos: `src/app/engineering-playground/**` (hub, `shared/`, `labs/<lab>/`, specs), `src/sql-js.d.ts`, `e2e/engineering.spec.ts`, `readme/engineering/*.png`.
- Alterados:
  - `app-routing.module.ts`, `menu.component.ts`, `menu.item.ts`, `font-awesome-icons.ts` (`faFlask`), `ui-strings.ts`;
  - `styles.css` (classes `lab-*` e cabeçalho), `angular.json`, `tsconfig.worker.json`, `package.json`;
  - `scripts/static-entry.ts`, `scripts/generate-snippets.mjs`, `scripts/lib/static-server.mjs` (MIME `.wasm`);
  - `e2e/helpers.ts` (rotas), `e2e/functional.spec.ts` (menu), `app.component.spec.ts` (8 links), README.

## Verificação (17/12/2026)

| Verificação | Resultado |
|---|---|
| `tsc -p tsconfig.app.json --noEmit` | sem erros |
| Suíte unitária completa | **610 SUCCESS** (474 anteriores + 136), estável em execuções repetidas com ordem aleatória |
| e2e Playwright (completo) | **414 passed**: axe em 33 páginas × 4 combinações × 2 dispositivos (264), responsividade, teclado e os 7 fluxos do Engineering Playground (repetidos 4×, sem instabilidade) |
| Build de produção (`npm run build`) | sem avisos; 7 rotas novas pré-renderizadas e no sitemap |
| Carregamento inicial | +1,4 KB sem compressão, +0,7 KB com gzip |
| Chunks *lazy* (gzip) | System Design 44,5 KB; Architecture 29,6; Data Structures 27,0; SQL 25,7 + worker 21,4 + `.wasm` 337 KB; Algorithm 18,2; Terminal cerca de 16 |
| Verificações em Node | os 24 exemplos e as 16 soluções de SQL executam (o exemplo de violação de FK falha de propósito). Os cenários da arquitetura produzem os efeitos esperados: round-robin p95 1.958 ms e 25% de erro × least connections p95 276 ms e 0%; retry 98% × 70% de sucesso; autoescala de 1 para 5 instâncias; acerto de cache 0,71 |

## Problemas encontrados e corrigidos

- **Contas em templates:** constantes de classe usadas em contas no template (`W`, `H`) não compilam. Correção: `computed` com as posições prontas.
- **Medição do SQL:** `getRowsModified` ficava defasado após DDL. Correção: diferença de `total_changes()`.
- **Servidor local:** o servidor estático local não servia `.wasm` com o MIME correto.
- **Overflow no celular** do `<details>` com `display: grid`, que se expandia até a largura máxima da tabela. Correção: bloco.
- **Pontos animados da arquitetura** sobrepunham rótulos. Correção: rota pelas arestas do diagrama (BFS) e corte nas bordas das caixas.
- **axe:** `role="log"` em `<ol>` e regiões roláveis sem foco. Correção: wrapper com papel próprio e `tabindex="0"`.
- **Vazamento de idioma entre specs:** `seo.spec` persistia `lang=en`, o que quebrava os testes do Engineering Playground em ordem aleatória. Correção: limpeza das preferências no `beforeEach`.
- **Menu com 8 itens:** ele já não cabia no cabeçalho de 1120 px, e o menu móvel aparecia em 1280 px. Correção descrita em Decisões; o e2e confirma que o menu em linha volta a aparecer.
- **Rótulos duplicados no eixo:** o gráfico de taxa de falha com escala pequena mostrava "1%, 1%, 0%". Correção: uma casa decimal abaixo de 10.
- **Corrida no e2e:** o teste clicava em "Concluir" numa animação que já tinha terminado. Correção: o teste espera o resultado em vez de clicar.

## Requisitos não atendidos ou parciais

- **Simulação em Web Worker:** a simulação de arquitetura roda na thread principal, por decisão de projeto. O SQL usa worker.
- **Testes em aparelhos físicos:** não foram feitos; só emulação no Playwright.
- **Leitores de tela reais** (NVDA, VoiceOver etc.): não foram testados; a verificação foi feita com axe e teclado.
- **Lighthouse:** não foi medido de novo após o Engineering Playground.
---

# Engineering Playground: seis novos laboratórios

Acrescenta Concurrency, Design Patterns, Debugging, Workflow, Security e Performance aos seis existentes: 12 jogos e 12 laboratórios, 24 experiências. Continua 100% estático, sem backend nem serviços externos.

## Etapas

| Etapa | Situação |
|---|---|
| 1–4. Análise, reutilização, hub (cards e contadores) e rotas | concluída |
| 5. Design Patterns Lab (30 padrões) | concluída |
| 6. Debugging Lab (20 incidentes) | concluída |
| 7. Concurrency Lab (12 cenários) | concluída |
| 8. Security Lab (10 módulos) | concluída |
| 9. Performance Lab (12 experimentos) | concluída |
| 10. Workflow Lab (editor BPMN, motor e 8 processos) | concluída |
| 11. Demonstrações rápidas nos seis | concluída |
| 12–14. Revisão de i18n, responsividade e acessibilidade | concluída |
| 15–17. Testes, build de produção e documentação | concluída |

## Decisões

- **Demonstração rápida** (`shared/quick-demo.ts`): roteiro genérico que chama as ações reais do laboratório. Não conhece nenhum deles.
- **BPMN:** o bpmn-js só edita e desenha. O motor lê o XML com um parser próprio, então editor, importação e simulação passam pela mesma validação. O adaptador `bpmn-diagram.ts` é o único arquivo que conhece a biblioteca.
- **Dados da simulação no próprio XML:** atributos `sim:*` (namespace próprio, permitido pelo BPMN) guardam comportamento, especialidade, esforço e decisão. O arquivo exportado pode ser reaberto com tudo.
- **Sem `eval`:** condições e atribuições usam um interpretador com gramática mínima.
- **Cenários gerados por código:** `bpmn-builder.ts` cria o XML com posições a partir de uma grade, nos dois idiomas.
- **Folha de estilos do bpmn-js** fora do pacote inicial: `angular.json` gera `bpmn.css` (`inject: false`), pedida ao abrir o diagrama. Só o formato woff2 da fonte é publicado.
- **Benchmarks:** aquecimento, calibração por versão, ordem alternada, verificação de resultado igual e preparo medido à parte.
- **Debugging:** ações só depois de avaliar uma hipótese, para valorizar a investigação.

## Dependências

| Pacote | Tipo | Motivo |
|---|---|---|
| `bpmn-js` ^18.33.1 (licença bpmn.io) | produção, lazy | Editor e visualizador BPMN 2.0. A marca bpmn.io precisa continuar visível |

## Verificação (18/12/2026)

| Verificação | Resultado |
|---|---|
| Suíte unitária completa | **726 SUCCESS** (610 anteriores + 116) |
| e2e Playwright completo | **492 passed** (axe em 39 páginas × 4 combinações × 2 dispositivos) |
| Build de produção | sem erros nem avisos; 6 rotas novas pré-renderizadas |
| Carregamento inicial | +0,2 KB com gzip (+0,6 KB sem compressão) |
| Chunks *lazy* (gzip) | Design Patterns 61,4 KB, Debugging 50,7 KB, Workflow 41,2 KB, Security 38,8 KB, Concurrency 36,4 KB e Performance 24,6 KB; bpmn-js 91,7 KB (editor) |

## Problemas encontrados e corrigidos

- **Calibração dos benchmarks:** usar a mesma quantidade de execuções nas duas versões exagerava o tempo total da mais lenta. Correção: calibração por versão.
- **Quadros perdidos:** a estimativa usava os próprios quadros do teste como referência. Correção: o intervalo é medido com a tela em repouso, antes do experimento.
- **Destaques do diagrama:** ao trocar de processo, eram aplicados antes do fim do carregamento e sumiam. Correção: reaplicados depois de cada desenho.
- **Painel de propriedades vazio** na primeira abertura do editor, porque a lista era lida antes do diagrama. Correção: recalculada a cada carga.
- **Paleta sobre o diagrama:** o enquadramento passou a descontar a largura dela. Em telas estreitas, fica oculta.
- **Demonstração do Workflow:** pular etapas rápido deixava a aprovação sem tarefa. Correção: a etapa conclui antes o que faltava.
- **Endereço local no HTML publicado:** a pré-renderização gravava o link de `bpmn.css` com `127.0.0.1`, bloqueado pela CSP. Correção: o diagrama sai do HTML estático, o build falha se algum endereço local aparecer, e o e2e verifica violações de CSP.
- **Cancelar o experimento de workers** deixava a espera pendente. Correção: o cancelamento rejeita a promessa e encerra os workers.

## Requisitos não atendidos ou parciais

- **SharedArrayBuffer e Atomics** no site publicado: exigem cabeçalhos COOP/COEP, que o GitHub Pages não permite configurar. O exemplo detecta isso e avisa; foi validado localmente com os cabeçalhos.
- **Memória nos benchmarks:** não é medida, pelo mesmo motivo. A tela informa.
- **Arrastar no celular:** a paleta do bpmn-js não aparece em telas estreitas. A alternativa é o painel de propriedades.
- **Firefox, Safari, aparelhos físicos e leitores de tela reais:** não foram testados.
- **Lighthouse:** não foi medido de novo.

---

# AI Playground

Nova seção em `/ai-playground` com seis laboratórios de IA. Funciona só no frontend: sem APIs de IA, chaves, custos, download de modelos ou serviços externos. Cada laboratório indica na tela o que é algoritmo real e o que é simulado.

## Etapas

| Etapa | Situação |
|---|---|
| 1. Menu (ícone de cérebro), rota lazy, SEO, sitemap, `llms.txt` e pré-renderização | concluída |
| 2. Hub: indicadores "processamento local" e "sem custos com APIs", cards, legenda e volta | concluída |
| 3. Registro central (`ai-labs.catalog.ts` + `AI_LAB_LOADERS`), pronto para mais laboratórios | concluída |
| 4. Núcleo compartilhado (`core/`): texto, TF-IDF, cosseno, PCA, chunking, softmax/amostragem e tokenizador em Web Worker | concluída |
| 5. Tokenization Lab | concluída |
| 6. Embedding & Similarity Lab | concluída |
| 7. RAG Lab | concluída |
| 8. Temperature & Sampling Lab | concluída |
| 9. AI Agent Lab (4 cenários) | concluída |
| 10. Context Window Lab | concluída |
| 11. Conteúdo educacional (o que é, como funciona, onde é usado, problema, uso corporativo, algoritmos, limitações, demo × produção, código) | concluída |
| 12. i18n, acessibilidade, responsividade e movimento reduzido | concluída |
| 13. Testes unitários e e2e, build de produção e README | concluída |

## Decisões

- **Tokenizador real** em vez de uma aproximação: gpt-tokenizer com o vocabulário cl100k_base, num Web Worker (`core/tokenizer.worker.ts`). O serviço cria o worker só no primeiro uso, e sem Workers recorre a um `import()` dinâmico do mesmo núcleo. O hub e os laboratórios que não contam tokens não baixam o vocabulário.
- **Bytes UTF-8 parciais:** decodificar um token isolado pode gerar U+FFFD, e `groupPieces` junta tokens vizinhos até formar caracteres válidos.
- **Algoritmos separados da interface:** funções puras em `core/` e nos `*.engine.ts`; o agente avança por `step(run)` puro, o que permite testar sem componente e repetir pela semente.
- **Sem LLM:** a geração do RAG e a compactação do contexto são extrativas, e o planejamento do agente é por regras. A tela diz isso.
- **Reutilização do Engineering Playground:** layout dos laboratórios (`lab-page.component.css`), `labText`/`labPairs`/`l()`, `prefersReducedMotion`, o gerador com semente (`rng`) e o interpretador de expressões sem `eval` do Workflow Lab (calculadora do agente).
- **`asyncValue` em vez de `resource()`:** a API `resource()` do Angular, usada nos chunks lazy, levava cerca de 6,5 KB para o chunk inicial compartilhado. O helper próprio (`shared/async-value.ts`, baseado em `effect`) ignora respostas atrasadas e mantém o último valor enquanto recalcula.
- **Menu com 9 itens:** entre 1241 e 1439 px, o subtítulo do cabeçalho some e o espaçamento dos links diminui, sem estouro em 1241, 1280, 1366 e 1440 px nos dois idiomas.

## Dependências

| Pacote | Tipo | Motivo |
|---|---|---|
| `gpt-tokenizer` ^4.1.2 (MIT) | produção, lazy | Tokenizador BPE real (cl100k_base) no navegador. Worker de 1,05 MB, cerca de 374 KB com gzip, carregado só no Tokenization, RAG e Context Window Lab |

## Verificação (22/12/2026)

| Verificação | Resultado |
|---|---|
| Suíte unitária completa | **778 SUCCESS** (726 anteriores + 52) |
| e2e Playwright completo | **576 passed** (axe em 46 páginas × 4 combinações × 2 dispositivos; 7 testes de fluxo do AI Playground sem requisições externas, erros de CSP ou erros na página) |
| Verificação de tipos do worker | `tsc -p tsconfig.worker.json` sem erros |
| Build de produção | sem erros nem avisos; 7 rotas novas pré-renderizadas |
| Carregamento inicial | 157,31 → 158,14 KB com gzip (+0,8 KB; 603,26 → 605,91 KB sem compressão) |
| Chunks *lazy* (gzip, aprox.) | Agent 19,8 KB, Context Window 16,7 KB, RAG 16,3 KB, Embedding 11,8 KB, Tokenization 11,8 KB, Sampling 11,5 KB, hub 3,3 KB; worker do tokenizador 374 KB |

## Problemas encontrados e corrigidos

- **`resource()` no chunk inicial** (+2,5 KB com gzip para todos os visitantes): trocado por `asyncValue`.
- **Respostas do RAG com fragmentos** cortados na borda dos chunks: a resposta extrativa passou a usar só frases completas.
- **Palavras de pergunta** ("quanto", "devo", "should") contavam como termos e puxavam chunks irrelevantes: entraram nas stopwords.
- **Etapa de indexação do RAG** mostrava o tamanho do vocabulário como se fossem associações: agora conta as associações termo → chunk.
- **Contraste na matriz de similaridade** (axe) com células escuras: sombreamento limitado e texto na cor de título; regiões roláveis ganharam foco e nome.
- **Estouro horizontal em 320 px** no Sampling Lab: um texto oculto para leitores de tela escapava da área rolável (`position: relative` no contêiner).
- **Conflito de classe** no Context Window Lab: o resumo usava a mesma classe do segmento da barra, que ficava transparente.
- **Percentuais no agente** saíam no formato inglês em português (4.5% → 4,5%), e a referência ao runbook repetia o nome.

## Requisitos não atendidos ou parciais

- **Outros tokenizadores** (o200k_base, Llama, Claude): só o cl100k_base, informado na tela.
- **Firefox, Safari, aparelhos físicos e leitores de tela reais:** não foram testados.
- **Lighthouse:** não foi medido de novo.

---

# AI Playground: seis novos laboratórios e evolução dos existentes

Mais seis laboratórios (Local LLM, Attention & Transformer, Prompt Engineering, Vector Search, Neural Network, AI Pipeline), modelos de IA reais **opcionais** rodando no navegador e evolução dos seis laboratórios existentes. Continua só no frontend: sem API de inferência, chave ou custo; modelos públicos e gratuitos, baixados apenas após verificação de compatibilidade e confirmação.

## Etapas

| Etapa | Situação |
|---|---|
| Hub com 12 laboratórios, 4 categorias, selos e indicadores | concluída |
| Serviços compartilhados: catálogo de modelos com revisão fixada, compatibilidade, cache, worker de inferência, `ModelManagerService` com ciclo de vida, painel de modelo | concluída |
| Local LLM Lab (real + modo demonstrativo) | concluída |
| Attention & Transformer Lab | concluída |
| Prompt Engineering Lab | concluída |
| Vector Search Lab | concluída |
| Neural Network Lab | concluída |
| AI Pipeline Lab | concluída |
| 6.1 Tokenization: 4 vocabulários locais, tokenizadores dos modelos sob confirmação, comparação | concluída |
| 6.2 Embeddings: embeddings semânticos opcionais em espaço separado, comparação lexical × semântico | concluída |
| 6.3 RAG: recuperação semântica, relevância mínima por modo, recusa por contexto insuficiente, resposta gerativa opcional lado a lado, verificação de ancoragem, métricas | concluída |
| 6.4 Sampling: logits e candidatos editáveis, distribuições prontas, teste do softmax estável | concluída (comparação, semente, T = 0, observado × teórico já existiam) |
| 6.5 Agent: cenário personalizado, condições de conclusão, planejamento opcional por LLM validado | concluída |
| 6.6 Context Window: capacidade até 1M, comparação de estratégias, removidos, histórico longo aritmético, validação contra o modelo, resumo gerativo opcional | concluída |
| Testes unitários e e2e, build, Lighthouse, README | concluída |

## Decisões

- **Transformers.js 4.3.2 + ONNX Runtime Web** num Web Worker dedicado. O `fetch` da biblioteca é substituído: só origem própria, `huggingface.co` (repositórios do catálogo, revisão fixada; pedidos para `main` reescritos) e o CDN `*.hf.co`, sem cookies e sem referer.
- **Runtime WebAssembly self-hosted** (`assets/ort/`, 26,8 MB) em vez de CDN, para não haver requisição a terceiros fora do download do modelo.
- **`ModelManagerService` único**: um modelo de texto carregado por vez; carregar outro descarrega o anterior.
- **Sem `FormsModule`** nos laboratórios: ele levava 51,7 KB do `@angular/forms` para o chunk inicial (via ng-bootstrap). Campos com `[value]`/`(input)`.
- **Entradas opcionais (`uses`) nos componentes do pipeline**, para a validação de tipos não acusar dados lidos opcionalmente.
- **Planos do LLM no agente** passam pela mesma `validatePlan` do plano manual (lista de permissões, ids próprios via `Object.hasOwn`, expressões só com números e operadores, `{n}` só para passos anteriores).

## Dependências

| Pacote | Tipo | Motivo |
|---|---|---|
| `@huggingface/transformers` ^4.3.2 (Apache-2.0) | produção, só no worker de inferência | Execução local de LLMs, embeddings e tokenizadores (traz `onnxruntime-web`) |

## Verificação (23/12/2026)

| Verificação | Resultado |
|---|---|
| Suíte unitária completa | **955 SUCCESS** (778 anteriores + 177) |
| e2e Playwright completo | **649 passed** sobre o build final (uma execução anterior teve 1 falha num teste novo do Attention Lab com expectativa errada, já que a página abre na última etapa; o teste foi corrigido) |
| axe | 0 violações em 52 páginas × 4 combinações × 2 dispositivos |
| Build de produção | sem erros; 1 aviso de orçamento (CSS do Pipeline Lab 4,96 KB, aviso em 4 KB, erro em 8 KB); 12 rotas de laboratório pré-renderizadas |
| Carregamento inicial | 605,91 / 158,14 KB → **613,12 / 160,89 KB** (gzip) |
| Inferência real (Chromium headless, WebAssembly) | SmolLM2 135M: download na revisão fixada em 12,1 s, 23–42 tokens/s; MiniLM-L6: embeddings em 6,9 s; tokenizador SmolLM2 (49.152 tokens) |
| Lighthouse | ver README (RAG mobile 89 → 84) |

## Problemas encontrados e corrigidos

- `FormsModule` no chunk inicial (+13 KB gzip): removido.
- Biblioteca pedia `resolve/main` ignorando a revisão: URLs reescritas para o commit fixado.
- RAG semântico aceitava a pergunta fora do tema (cosseno de embeddings nunca é baixo): limiar separado por modo (45% no semântico).
- Verificação de ancoragem contava frases que só repetiam a pergunta: termos da pergunta não contam, frases repetidas não contam.
- Context Window dizia "tudo cabe" com estouro na estratégia "nenhuma": mensagem corrigida.
- `validatePlan` aceitava `constructor`/`toString` como id de documento (operador `in`): `Object.hasOwn`.
- Pipeline gravava no cache a resposta de fallback: respostas degradadas não entram no cache.
- Prompt Lab marcava "some" (verbo somar) e "legal" como termos vagos: removidos das listas.
- Histórico longo: priorização sem mensagens importantes agora equivale a remover as antigas; compactação mantém o turno mais recente íntegro.
- Estouros em 320 px (Agent, Tokenization, Attention, Vector, Pipeline) e problemas de axe (alvo pequeno, região rolável sem foco, nome acessível) corrigidos.

## Requisitos não atendidos ou parciais

- **Qwen2.5 0.5B e WebGPU:** não testados nesta etapa. *Correção (refinamento, abaixo): a afirmação “ambiente sem WebGPU” estava errada. O teste de WebGPU usava `about:blank`, onde a API não fica disponível; numa página em localhost, Chrome e Edge têm WebGPU nesta máquina.*
- **Planejamento por LLM no agente:** os modelos testados (135M e 360M) não geraram JSON válido; a validação os recusou. Funciona como demonstração de validação, não como planejador confiável.
- **RAG gerativo em português com SmolLM2 135M:** texto sem sentido (corretamente marcado como sem apoio). Melhor com Qwen, não testado.
- **Lighthouse mobile do RAG Lab** caiu de 89 para 84 (página maior); tentativa com `@defer` não ajudou.
- **Navegadores:** só Chromium; Firefox, Safari, aparelhos físicos e leitores de tela reais não foram testados.

---

# AI Playground: refinamento final, otimização e estabilização (23/12/2026)

Sem laboratórios novos, sem backend, sem APIs de inferência, chaves ou serviços pagos. O processamento segue local, os modelos continuam opcionais e só baixam com confirmação, e os fallbacks foram preservados ou ampliados.

## Situação dos itens

| Item | Situação | Resumo |
|---|---|---|
| §3 Modelos | Resolvido, com limites | Avaliação real de SmolLM2 135M/360M e Qwen2.5 0.5B em WebGPU (pt/en, JSON, RAG, agente); capacidades verificadas no catálogo e no painel, antes do download; pré-seleção do melhor modelo para a tarefa e aviso quando o escolhido não serve; Qwen2.5 só em q4 no WebGPU |
| §4 RAG | Resolvido | Contexto enxuto (até 4 frases), prompt escolhido por comparação com o modelo real, critérios determinísticos de aceitação, fallback extrativo com o motivo na tela, prompt enviado visível, critérios descritos como não garantia de veracidade |
| §5 Agente | Resolvido, com limites | Prompt com formato explícito e três exemplos válidos, leitura tolerante do JSON, duas tentativas, motivos por tentativa, fallback automático para o planejador por regras; Transformers.js sem geração restrita (verificado no pacote). Nenhum modelo gerou planos confiáveis |
| §6 Prompt Lab | Resolvido | Detecção de idioma, palavra inteira, exceções de contexto, trechos citados ignorados, exemplos positivos e negativos ao vivo e texto explicando que é heurística |
| §7 Lighthouse RAG | Resolvido | 84 → 89 no mobile, com DOM menor e `modulepreload` por rota; demais páginas +2 a +4 |
| §8 Tamanho de `docs/` | Investigado; sem remoções | Sem arquivos órfãos; uma variante do ORT; vocabulários duplicados pelo fallback sem worker (mantido); bytes por cenário medidos |
| §9 CSS do Pipeline | Parcial | 4,96 → 4,58 KB, sem mudança visual (e uma regra corrigida); orçamento de 4 KB não atingido nem aumentado |
| §10 Navegadores | Resolvido, com limites | Chrome, Edge, Firefox, WebKit e emulação de celular; duas falhas de jogos no WebKit registradas; sem aparelhos físicos |
| §11 A11y/UX | Resolvido | Explicação dos quatro tipos de processamento no hub; ordem de títulos do Prompt Lab corrigida; axe sem violações |
| §12 Testes e build | Resolvido | 985 unitários, 649 e2e, 295 execuções em outros motores; build de produção e `docs/` regenerado |

## Modelos testados (Chrome 159, WebGPU, GPU integrada Intel Gen-12LP, temperatura 0)

| Modelo (variante) | Conversa en | Conversa pt | JSON | RAG (pt / en, respostas aceitas e corretas) | Agente (planos válidos) |
|---|---|---|---|---|---|
| SmolLM2 135M (q4f16) | simples, às vezes no idioma errado | repetição em laço | ignorou o pedido | 0 / 0 utilizáveis | estrutura inválida na maioria |
| SmolLM2 360M (q4f16) | correto | inventou (“Estado Unido”) | válido | 0 / 2 corretas (+1 aceita que não respondia) | 10/10 válidos, mas irrelevantes |
| Qwen2.5 0.5B (q4f16) | texto sem sentido em todas | texto sem sentido | caracteres chineses | não usado | não usado |
| Qwen2.5 0.5B (q4) | correto | correto | válido | 2 / 2 corretas (critérios finais) | 1/10 válido (confunde as ferramentas) |
| all-MiniLM-L6-v2 (q8) | — | — | — | embeddings iguais em WebGPU e WASM | — |

Métricas medidas: Qwen2.5 q4 ~20 tokens/s e primeiro token em 0,3–1,4 s; SmolLM2 360M ~43 tokens/s; SmolLM2 135M ~55 tokens/s. Carregamento com cache: 2,4–5,5 s; o primeiro download do Qwen2.5 q4 levou 48 s.

Prompts de RAG comparados com o Qwen2.5 (mesmos fatos, temperatura 0): instrução longa no sistema (citar fonte, “NÃO SEI”) acertou 0 de 4 em português; “copie a frase e mantenha os números” acertou 2 (respostas curtas, uma errada); fatos primeiro e instrução curta com a pergunta no fim acertou 2 de 4 em português e 3 de 4 em inglês. Este último foi adotado.

## Estratégias de fallback

- **RAG:** a resposta extrativa é sempre calculada. A gerativa só vira a resposta final se passar pelos critérios (não vazia; sem “não sei”; ao menos 2 palavras; sem 4-gramas repetidos 3 vezes nem frase repetida; até 5% de símbolos estranhos; metade das frases apoiada em um trecho, comparando radicais de 5 letras e sem contar os termos da pergunta; todo número presente nos fatos enviados). Se não passar, ou se a inferência falhar, a tela mostra “Fallback extrativo acionado” com os motivos.
- **Agente:** até 2 tentativas (temperatura 0 e 0,3). Cada tentativa é validada e listada com os motivos de rejeição. Sem plano válido, ou com falha de inferência, o planejador por regras assume o cenário correspondente (rotulado “plano por regras determinísticas”); sem regra para o objetivo, nada é executado e a tela explica. O plano do LLM, mesmo válido, só roda se o visitante clicar em “Usar este plano”.
- **Modelos:** o painel mostra as capacidades verificadas antes do download, pré-seleciona o melhor modelo para a tarefa (RAG e agente) e avisa quando o escolhido não serve. Sem WebGPU, o Qwen2.5 fica bloqueado e os demais rodam em WebAssembly.

## Medições antes × depois

| Medida | Antes | Depois |
|---|---|---|
| Lighthouse mobile do RAG Lab | 84 (LCP 3,9 s) | **89** (LCP 3,4 s) |
| Lighthouse mobile da página inicial / hub | 89 / 90 | 92 / 93 |
| Nós do DOM no RAG Lab | 1.120 | 513 |
| JavaScript inicial | 613,12 KB / 160,89 KB gzip | 613,12 KB / 160,83 KB gzip |
| `docs/` | 78,0 MB (git) | 77,3 MB |
| CSS do AI Pipeline Lab | 4,96 KB | 4,58 KB (orçamento 4 KB) |
| Bytes ao abrir o currículo | — | 340,7 KB, 14 requisições, nenhum runtime ou modelo |
| Bytes ao ativar o SmolLM2 135M | — | 145,6 MB |

## Decisões e justificativas

- **Qwen2.5 só em q4 no WebGPU.** A q4f16 falhou em todas as perguntas na única GPU testada, e a q4 acertou. O download sobe de 483 para 786 MB, mas uma resposta sem sentido não serve para nada.
- **Capacidades como dado do catálogo.** Os níveis (`ok`, `weak`, `fail`, `untested`) vêm dos testes desta etapa e não são presumidos. O texto do painel deixa claro que são resultados de uma máquina, não uma garantia.
- **Verificação de números e radicais no RAG.** Foram escolhidas a partir de erros reais: “três dias” passava na verificação lexical e “R$ 120” correto era recusado por “alimentos” × “alimentação”.
- **`modulepreload` em vez de `@defer`.** O `@defer` já tinha sido testado sem ganho. A cascata de chunks era a causa medida do *render delay*, e o pré-carregamento não muda o que é baixado.
- **Código montado ao abrir.** A seção “Código” é a mais pesada em nós e começa fechada. Montá-la só ao abrir reduz o DOM sem perder conteúdo.
- **Vocabulário duplicado mantido.** É a cópia do fallback sem Web Worker, e a especificação proíbe remover mecanismos de compatibilidade.
- **Servidor sem `upgrade-insecure-requests` só para o WebKit nos testes.** A diretiva quebra apenas HTTP local; em produção o site é HTTPS. A CSP continua inteira no Chromium e no build publicado.

## Arquivos modificados

- **RAG:** `labs/rag-lab/rag.engine.ts`, `rag-lab.component.{ts,html,css}`, `rag.content.ts`, `rag-lab.spec.ts` (+10 testes).
- **Agente:** `labs/agent-lab/agent.custom.ts`, `agent-lab.component.{ts,html,css}`, `agent.content.ts`, `agent-lab.spec.ts` (+6 testes).
- **Prompt Lab:** `labs/prompt-lab/prompt.engine.ts`, `prompt.content.ts`, `prompt-lab.component.{ts,html,css}`, `prompt-lab.spec.ts` (+7 testes).
- **Modelos:** `core/runtime/model-catalog.ts`, `runtime.spec.ts` (+2), `shared/model-panel.component.{ts,html,css}`, `model-panel.strings.ts` e o novo `model-panel.component.spec.ts` (5 testes).
- **Hub e página de laboratório:** `ai-strings.ts`, `pages/ai-home.component.{html,css}`, `shared/ai-lab-page.component.{ts,html}`.
- **Pipeline:** `labs/pipeline-lab/pipeline-lab.component.css`.
- **Build e testes:** `scripts/prerender.mjs` (modulepreload), `scripts/lib/static-server.mjs` e `scripts/serve-docs.mjs` (`--http-local`), `playwright.browsers.config.ts` (novo).
- **Gerados:** os `*.snippets.ts`, `docs/` e 3 capturas em `readme/ai/`.

## Requisitos não atendidos ou parciais

- **Planos de agente por LLM:** nenhum modelo do catálogo gerou planos confiáveis. O recurso funciona como demonstração de validação e fallback.
- **RAG gerativo:** o melhor modelo acertou só parte das perguntas. Os critérios recusam muitos erros, mas não todos (uma resposta que não respondia foi aceita).
- **Testes de modelos numa única GPU:** outros aparelhos podem dar resultados diferentes, e a q4f16 do Qwen2.5 pode funcionar em outras GPUs.
- **CSS do AI Pipeline Lab** acima do orçamento (4,58 KB de 4 KB).
- **WebKit:** 2 falhas em jogos (Expedição Pixel e Xadrez), fora do escopo. Sem Safari real, aparelhos físicos ou leitores de tela reais.
- **Inferência real nas emulações de celular:** não testada; só os fluxos sem modelo.

# Professional Tools

Nova seção `/professional-tools` com ferramentas profissionais gratuitas que rodam inteiramente no navegador: sem cadastro, sem backend, sem APIs pagas ou de IA, sem envio de dados. Implementação em quatro blocos sequenciais, cada um com testes, build e atualização deste arquivo.

## Etapas

| Bloco | Conteúdo | Situação |
|---|---|---|
| 1 | Menu, hub (busca sem acento, categorias, favoritas, recentes, ordenação), catálogo, rotas lazy, componentes compartilhados; JSON Studio, Regex Studio, Cron Studio | concluído |
| 2 | Data Converter, Diff & Merge Studio, Test Data Factory | concluído |
| 3 | SQL Studio, JWT & Security Studio, API Contract Studio | concluído |
| 4 | Data Privacy Studio, Document Studio, Career & Salary Studio | concluído |
| Consolidação | Regressão, build, `docs/`, Lighthouse, README, relatório | concluído |

## Decisões

- **Sem `new Function`/`eval`**: a CSP do site não tem `unsafe-eval`, e o requisito proíbe executar conteúdo do visitante. Por isso **Ajv e JSONPath Plus não são usados** (ambos geram código em tempo de execução); o validador JSON Schema (draft-07 / 2019-09 / 2020-12, `$ref` só local) e o interpretador JSONPath são próprios, interpretados.
- **Regex em Web Worker com timeout de 2 s**: o worker é encerrado (`terminate`) em timeout ou cancelamento e recriado sob demanda; sem Worker, roda na thread principal limitado a 20 mil caracteres.
- **Cron sem biblioteca**: parser e cálculo de execuções próprios para Unix, Quartz e Spring, com fusos IANA via `Intl` e tratamento explícito de horário de verão (horários inexistentes pulados e listados; ambíguos marcados).
- **Ícones das ferramentas importados por arquivo** (`shared/fa.ts`): importar de `@fortawesome/free-solid-svg-icons` coloca no bundle inicial todo ícone usado em qualquer rota (o pacote é um único módulo, e o otimizador de chunks atribui o módulo inteiro ao chunk principal). Com um módulo por ícone, o bundle inicial cresceu só 1,5 KB (item de menu) em vez de 8,1 KB.
- **Menu em linha a partir de 1400 px** (antes 1241 px): com 10 itens, o nome quebrava entre 1300 e 1360 px e a página transbordava em 1440 px em português. Abaixo de 1400 px usa o botão de menu. Medido em pt e en de 1399 a 1920 px.
- **Preferências** (`proTools:v1:*`): só favoritas, recentes, ordenação e opções de interface (dialeto e fuso do Cron). Conteúdo de editores nunca é salvo.

## Dependências

| Pacote | Tipo | Motivo |
|---|---|---|
| `yaml` ^2.9.1 (ISC) | produção, carregado sob demanda | YAML ↔ JSON (antes só dependência transitiva) |
| `pdf-lib` ^1.17.1 (MIT) | produção, carregado sob demanda | Document Studio: montar, girar, carimbar e editar metadados. Estava no `package.json`, mas faltava no `package-lock.json`; o lockfile foi regenerado e ficou consistente |
| `pdfjs-dist` 4.8.69 (Apache-2.0) | produção, carregado sob demanda | Document Studio: miniaturas, pré-visualização e extração de texto. Já era dependência transitiva do `ng2-pdf-viewer` na mesma versão; virou dependência direta, com versão exata para coincidir. Worker copiado de `legacy/build` para `assets/pdfjs/` |

## Verificação do bloco 1 (23/12/2026)

| Verificação | Resultado |
|---|---|
| Testes unitários das ferramentas | **56 SUCCESS** (núcleo JSON, JSONPath, JSON Schema, inferência e geração de código, regex, worker com timeout real, cron com DST e datas especiais, hub, preferências, componentes) |
| e2e Playwright completo | 691 passed, 8 failed na primeira execução; corrigidos (abaixo) e reexecutados: 69 passed (functional + playground) e 46 passed (páginas das ferramentas: axe em 4 temas × 2 dispositivos, reflow em 320 px, fluxos) |
| Build de produção | sem erros; 1 aviso pré-existente (CSS do Pipeline Lab); 4 rotas novas pré-renderizadas |
| Carregamento inicial | 613,12 / 160,75 KB → **614,62 / 161,18 KB** (gzip) |

## Problemas encontrados e corrigidos (bloco 1)

- Ícones das ferramentas no bundle inicial (+8,1 KB): importação por arquivo.
- Navbar transbordando com 10 itens: novos breakpoints.
- `playground.spec.ts`: `getByRole('button', { name: 'Fechar' })` passou a casar também com "Abrir ou fechar o menu" (visível em 1280 px); agora `exact: true`.
- `functional.spec.ts`: navegação testada em 1440 px (menu em linha) e 1280 px (botão de menu), incluindo Professional Tools.
- axe no Cron Studio: contraste do código gerado e regiões roláveis sem acesso por teclado (agora `tabindex="0"`, `role="region"` e rótulo em todas as tabelas roláveis das ferramentas).
- Detecção de ReDoS acusava falso positivo no padrão de e-mail; corrigida.
- `TS6200` ao importar tipos do worker: tipos de mensagens em `regex.messages.ts`.

## Bloco 2 — decisões

- **Data Converter**: todo formato é lido para um valor JSON intermediário e serializado no destino; avisos registram o que se perde (achatamento para CSV, listas como texto JSON, tipos e listas de um item em XML, documentos YAML múltiplos, DEFAULT em SQL). XML via `DOMParser` com DOCTYPE/ENTITY recusados; YAML com esquemas core/failsafe e no máximo 100 aliases; CSV RFC 4180 próprio com proteção contra fórmulas; SQL INSERT lido por tokenizador próprio (só literais) e gerado para PostgreSQL, MySQL, SQL Server, Oracle (`INSERT ALL`) e SQLite. Arquivos em UTF-8, UTF-16, Windows-1252 e ISO-8859-1.
- **Diff & Merge Studio**: Myers O(ND) em espaço linear (próprio), linha/palavra/caractere, num Web Worker com prazo de 15 s e cancelamento. Merge de duas vias exige uma escolha por bloco (e diz que não é resolução automática); merge de três vias por pontos de sincronização (diff3), aplicando mudanças de um lado só e marcando conflitos reais no estilo do git. Comparação estrutural de JSON, YAML e chave=valor (.properties/.env/.ini) reutilizando `diffJson` e `parseYaml`.
- **Test Data Factory**: **Faker.js avaliado e não usado**; listas próprias curtas bastam e evitam centenas de KB. PRNG sfc32/cyrb128 com uma sequência por campo (mudar um campo não altera os outros), ordem topológica das entidades, chaves estrangeiras só com valores já gerados, CPF e CNPJ (numérico e alfanumérico) com dígitos verificadores, e-mails em domínios reservados (RFC 2606), telefones em inglês na faixa 555-0100–0199. Geração no worker com progresso (`WorkerTask` ganhou mensagens de progresso) e cancelamento.

## Verificação do bloco 2 (23/12/2026)

| Verificação | Resultado |
|---|---|
| Testes unitários das ferramentas | **109 SUCCESS** (53 novos: CSV, XML, YAML, SQL ida e volta nos dialetos, PRNG, CPF/CNPJ incluindo o exemplo oficial 12.ABC.345/01DE-35, pipeline de conversão, Myers comparado com LCS por programação dinâmica em 300 sequências aleatórias, diff unificado, diff3, modelos de dados com integridade, faixas, nulos, únicos, componentes) |
| e2e das ferramentas | **65 passed** (fluxos dos 6 tools + axe em 4 temas × 2 dispositivos) |
| Build de produção | sem erros; carregamento inicial inalterado (**614,62 / 161,19 KB**) |
| Geração de 100 mil registros | 1,4 s no worker (Chrome, máquina de desenvolvimento) |

## Problemas encontrados e corrigidos (bloco 2)

- Contagem de "registros sem todas as colunas" comparava chaves não achatadas com colunas achatadas.
- Mensagem de XML malformado trazia o enquadramento do Chrome ("This page contains the following errors…").
- Destaque interno por caractere em linhas muito diferentes virava ruído: agora por palavra e só com ≥ 40% de conteúdo em comum.
- Tabela do diff com `table-layout: fixed` herdava larguras da linha de trecho oculto (`colspan`): `colgroup` explícito.
- "Próxima diferença" começava na segunda diferença.
- Padrões de código não tinham como manter a letra A literal: `\\` escapa o caractere seguinte.

## Bloco 3 — decisões

- **SQL Studio**: SQLite real (sql.js 1.17; no navegador, `sqlite_version()` = 3.54.1) num Web Worker carregado sob demanda; nada dele entra no carregamento inicial nem em `modulepreload`. O endereço do `.wasm` é resolvido pela página (`document.baseURI`, respeita o `<base href>`) e o worker só aceita a própria origem. Uma consulta síncrona não pode ser interrompida por mensagem, por isso parar ou estourar o prazo (5/10/30/60 s) encerra o worker; o banco volta à cópia feita depois da última alteração bem-sucedida (até 64 MB) ou ao banco carregado. Cinco bancos de exemplo fictícios gerados de forma determinística. A análise separa o que o SQLite devolve (`EXPLAIN QUERY PLAN`) das heurísticas do próprio Studio. A interface diz que o dialeto é o do SQLite e não declara compatibilidade com Oracle, SQL Server, PostgreSQL ou MySQL. Importa `.sql`, CSV (com vírgula decimal quando o delimitador é `;`) e `.sqlite` (cabeçalho conferido), e exporta o banco, CSV e JSON. O histórico fica só em memória; guardá-lo é uma opção explícita que pode ser apagada.
- **JWT & Security Studio**: só Web Crypto (sem biblioteca). A verificação usa uma lista de algoritmos permitidos; `alg=none` é sempre rejeitado, chave pública não vira segredo HMAC (confusão de algoritmo) e segredos HMAC curtos podem ser exigidos. Estados distintos: decodificado, não verificado, assinatura válida ou inválida, expirado e claims divergentes. Também oferece hash (texto e arquivos), HMAC com verificação, Base64/Base64URL/hex/URL com decodificação estrita, gerador seguro (UUID v4, senha sem viés via `crypto.getRandomValues` e bytes aleatórios) e analisador de cabeçalhos de segurança. Nada é persistido, e há uma ação para limpar os dados da sessão.
- **API Contract Studio**: OpenAPI 3.0.x e 3.1.x em JSON ou YAML (Swagger 2.0 é identificado, mas não validado). Só referências locais (`#/...`) são resolvidas, e nenhuma requisição externa é feita. A validação estrutural é própria e aponta o caminho JSON Pointer; payloads são validados com o validador JSON Schema do JSON Studio, usando o contrato como raiz. Endpoints, parâmetros, corpos, respostas (com preservação de `$ref` de respostas compartilhadas e de chaves `x-`), schemas e autenticação (Bearer, API key, Basic, OAuth2) são editados visualmente com desfazer. O mock roda dentro da página: não existe servidor HTTP. Ele valida a requisição, confere só a presença da credencial do esquema declarado, simula latência e falhas e registra log. A geração de TypeScript, Java (records e Jackson), cURL e fetch vem com as limitações declaradas.

## Verificação do bloco 3 (23/12/2026)

| Verificação | Resultado |
|---|---|
| Testes unitários das ferramentas | **161 SUCCESS** (52 novos: formatação, lint e plano do SQL, motor sql.js real incluindo importação CSV; vetores RFC 4648, RFC 7515 A.1, FIPS SHA e RFC 4231, confusão de algoritmo, RS256/PS256/ES256/ES384 assinar e verificar, JWK, claims, senhas, cabeçalhos; validação OpenAPI, exemplos, payloads, mock, código, edição visual de ida e volta, credenciais por esquema; componentes dos 3 tools, o SQL Studio com o worker real) |
| e2e Playwright completo | **772 passed** (inclui os fluxos novos e axe/reflow/teclado nas 3 rotas novas) |
| Build de produção | sem erros; 1 aviso pré-existente (CSS do Pipeline Lab); carregamento inicial inalterado (**614,62 / 161,14 KB**); rotas novas pré-renderizadas sem sql.js/yaml em `modulepreload` |
| Verificação manual (Chrome) | SQL: exemplo aberto em ~60 ms, prazo de 5 s encerrou a consulta lenta e restaurou o banco, erro de sintaxe apontado na linha; JWT: estados válido, expirado, `none` rejeitado, ES256 e iss divergente; API: contrato com erros, erro de YAML com linha, criação de endpoint, schema, payload válido/inválido, mock 201/401, cURL. Sem erros de página; sem transbordo em 390 px |

## Problemas encontrados e corrigidos (bloco 3)

- Formatador SQL: nomes de função não iam para maiúsculas, `LEFT JOIN` quebrava em duas linhas e o recuo de subconsultas se perdia.
- Lint "função sobre coluna" ignorava funções dentro de parênteses.
- CSV com `;` e "10,5" virava texto: vírgula decimal.
- Exemplo de token expirado acusava claims divergentes porque o relógio de 1 s estava atrás do `iat` recém-emitido.
- Exemplo OpenAPI: `id` somente leitura voltava ao payload de requisição pelo preenchimento dos obrigatórios; respostas compartilhadas (`$ref`) eram expandidas ao salvar.
- Mock preenchia sempre `Authorization: Bearer`, mesmo com esquemas Basic ou API key; agora usa o esquema declarado (incluindo chave em query ou cookie). O esquema `http` era interpolado num `RegExp` (agora é uma comparação simples). cURL/fetch não enviavam `Content-Type` com corpo.
- O worker do SQL Studio resolvia o `.wasm` relativo ao próprio script: funcionava no site, mas quebrava quando o worker não estava na raiz (testes). Agora a página informa a URL.

## Bloco 4 — decisões

- **Data Privacy Studio**: a detecção é feita por regras, num Web Worker com prazo de 15 s. Cobre CPF e CNPJ (dígitos verificadores; formatados mas inválidos aparecem como "não conferido"), e-mail, telefone, CEP, cartão (Luhn e bandeira), IPv4 e IPv6, datas, UUID, JWT e segredos (chave privada, AWS, GitHub, Slack, Stripe, Google, credencial em URL, Bearer e atribuições como `senha=`). Sobreposições são resolvidas por prioridade, e há regras próprias do visitante, que recusam correspondências vazias. As estratégias de tratamento são: parcial, total, remover, fictício (CPF/CNPJ válidos, domínios reservados, DDD 00, IPs da RFC 5737, `2001:db8::`, cartões de teste), pseudônimo, hash HMAC-SHA-256 com chave aleatória da sessão, e manter. As substituições são consistentes dentro da sessão. JSON, YAML, CSV e XML são tratados por propriedade, preservando a estrutura. O relatório (Markdown/JSON) não contém valores originais, e os originais ficam ocultos na tabela por padrão. A interface diz que pode haver falsos positivos e negativos, que mascarar não é anonimizar, que hash e pseudônimo não eliminam o risco de reidentificação e que a ferramenta não certifica LGPD/GDPR. Só tipos, estratégias e a opção "análise ao digitar" são salvos; regras próprias, apenas com opt-in. Texto, estado e chave HMAC ficam só na sessão, e a ação "Limpar dados da sessão" apaga tudo.
- **Document Studio**: pdf-lib e PDF.js são carregados só quando usados (`isEvalSupported: false`, XFA desativado, anotações não renderizadas). Une, reorganiza (botões e arrastar e soltar), gira, duplica, remove, seleciona por intervalo ("1-3; 5; 8-último"), exporta tudo ou a seleção, divide a cada N páginas ou por intervalos e mostra pré-visualização. Insere numeração, cabeçalho, rodapé e marca d'água, com posição correta em páginas giradas. Edita e remove metadados (Info e XMP), extrai texto e converte imagens em PDF (JPEG/PNG direto; WebP e outros formatos via canvas para PNG). Limites: 20 arquivos, 100 MB por arquivo, 250 MB no total, 1000 páginas e 100 imagens. PDFs protegidos por senha são recusados sem tentativa de contornar. Assinaturas digitais (`/ByteRange`) são detectadas, com o aviso de que serão invalidadas. A interface também avisa que remover metadados não é anonimizar e que não há OCR nem tarjas. As URLs de objeto são revogadas ao remover, limpar ou sair. Um PDF corrompido mostra uma mensagem amigável, sem o texto bruto da exceção.
- **Career & Salary Studio**: as regras tributárias são versionadas (`core/br-tax.ts`), com vigência, data da conferência (23/12/2026) e fontes oficiais (gov.br/INSS, Receita Federal, Secom e Planalto). Há três períodos:
  - **2026**: INSS da Portaria Interministerial MPS/MF nº 13/2026, teto R$ 8.475,55; IRRF da tabela de maio de 2025 mais a redução da Lei 15.270/2025 (até R$ 5.000 zera o imposto; de R$ 5.000 a R$ 7.350 é parcial; limitada ao imposto da tabela; também vale para o 13º).
  - **2025, maio a dezembro.**
  - **2025, janeiro a abril.**

  A simulação CLT cobre o mês, as férias (salário + 1/3, com IR separado), o 13º (tributação exclusiva), o bônus (tributação marginal), o FGTS, os benefícios, a PLR e o valor-hora. A simulação PJ cobre tributos pela alíquota efetiva informada, o INSS e o IRRF do pró-labore, a contribuição patronal informada, custos e reservas. Há também a comparação anual (tabela e gráfico de barras, com paleta validada para daltonismo em claro e escuro), equivalências por busca binária (arredondadas para cima ao centavo, nunca abaixo do alvo), cenários de −20% a +30% e o cálculo de valor-hora necessário. Nada é salvo além do ano das regras, não se pede CPF nem nome, a exportação (Markdown/JSON) é opcional, e o aviso de estimativa educacional aparece no topo.
- **Premissas declaradas na interface** (aba "Regras e fontes"):
  - A base da redução de 2026 é o rendimento tributável bruto, como nos exemplos da Receita; a lei não define isso, então é uma interpretação.
  - O desconto simplificado não é aplicado ao 13º.
  - As férias são calculadas separadamente do salário do mês; as fontes consultadas não tratam disso.
  - PLR, alíquotas PJ e contribuições do pró-labore são configuração manual, pois a ferramenta não as presume.
  - A data da portaria do INSS de 2025 não foi confirmada; ela é citada só pelo número (nº 6).
- **`<select>` em todas as ferramentas** (problema pré-existente): `[value]` era aplicado antes de as opções do `@for` existirem, e o navegador mostrava a primeira opção (por exemplo, o prazo do SQL Studio aparecia como 5 s em vez de 10 s). A nova diretiva `select[ptValue]` reaplica o valor depois de cada renderização. Foi aplicada a 60 selects de 9 ferramentas.
- **Arredondamento a centavos** com correção do erro binário (1621 × 0,075 = 121,57499…), para que o resultado coincida com a tabela oficial.
- `TOOL_LOADERS` virou um `Record<ToolId, Loader>` completo: o compilador agora obriga a registrar o carregador de cada ferramenta do catálogo.
- `pako` (dependência CommonJS do pdf-lib, só no chunk do Document Studio) foi incluído em `allowedCommonJsDependencies`, como os já listados `sql.js` e `ng2-pdf-viewer`.

## Verificação do bloco 4 (23/12/2026)

| Verificação | Resultado |
|---|---|
| Testes unitários das ferramentas | **201 SUCCESS** (40 novos). Cobrem: detecção com FP/FN, sobreposições, regras próprias, máscaras, consistência, valores fictícios dentro de faixas reservadas e estrutura JSON/CSV/XML/YAML; união, ordem, duplicação e rotação com PDF real e texto conferido pelo PDF.js, carimbos em páginas giradas 0/90/180/270, metadados, recusa de PDF protegido, corrompido ou não-PDF, imagens para PDF; INSS e IRRF nos limites das faixas, exemplos da Receita para a redução, CLT, PJ, equivalências e valor-hora; componentes dos 3 tools; regressão do `<select>` |
| e2e das ferramentas | **15 passed** (3 fluxos novos; nenhuma requisição externa, CSP intacta) |
| e2e Playwright completo | **808 passed** (inclui os 3 fluxos novos e axe em 4 temas × 2 dispositivos, reflow em 320 px e teclado nas 3 rotas novas) |
| Build de produção | sem erros; 1 aviso pré-existente (CSS do Pipeline Lab). Carregamento inicial **614,71 / 161,17 KB** (antes 614,62 / 161,14): +0,09 KB da entrada do catálogo. pdf-lib, PDF.js e sql.js fora do `modulepreload` do hub e das páginas |
| Verificação manual (Chrome) | Data Privacy: exemplos (chamado, logs, JSON, CSV, XML), pseudônimos, relatório sem dígitos de CPF, limpeza da sessão. Document: exemplos, giro, mover, duplicar, carimbos, metadados, exportação de 6 páginas com pré-visualização, divisão em 3 arquivos, extração de texto, WebP convertido, PNG falso e PDF quebrado recusados, URLs revogadas. Career: salário de R$ 8.000 conferido à mão (INSS 921,51; IRRF 1.037,85), limites, equivalência aplicada, valor-hora impossível, troca de ano, exportação, recarga sem valores. Sem erros de página; sem transbordo em 375 px |

## Problemas encontrados e corrigidos (bloco 4)

- `<select>` mostrando a primeira opção em vez do estado (todas as ferramentas): diretiva `ptValue`.
- A máscara parcial de e-mail revelava o tamanho do nome; agora usa `***` fixo.
- XML tratado perdia o prólogo original.
- Mensagem de PDF corrompido trazia o texto bruto da exceção.
- `getInfoDict` do pdf-lib é privado; o dicionário Info agora é lido pelo trailer.
- Arredondamento binário dava 121,57 em vez de 121,58 no INSS.
- A equivalência PJ aplicada ficava R$ 0,05 abaixo do total CLT (arredondamento para baixo) e mostrava "CLT maior". Agora arredonda para cima e trata diferenças menores que R$ 1 como empate. Também não aparecem mais "−0,0%" nem "−R$ 0,00".
- 14% exibido como "14,0%" (erro binário em `0,14 × 100`).

## Consolidação (23/12/2026)

| Verificação | Resultado |
|---|---|
| Testes unitários do projeto inteiro (`npm run test:ci`) | **1.186 SUCCESS** (201 do Professional Tools) |
| e2e Playwright completo (Chrome) | **808 passed**; axe sem violações em 65 páginas × 4 combinações × desktop e celular |
| e2e em outros motores (`playwright.browsers.config.ts`, que agora inclui `tools.spec.ts`) | Firefox **118/118**, Edge **118/118**, WebKit **116/118**, Pixel 7 **14/14**, iPhone 14 (WebKit) **14/14**. As 2 falhas do WebKit são as já registradas (Expedição Pixel e arraste no Xadrez). Na rodada paralela, 12 testes falharam por tempo de carregamento e passaram ao repetir com 2 workers. São motores do Playwright, não o Safari real nem aparelhos físicos |
| Build de produção (`docs/`) | sem erros; 1 aviso pré-existente (CSS do Pipeline Lab). Carregamento inicial **614,71 / 161,22 KB** (antes do Professional Tools: 613,12 / 160,83). 13 rotas novas pré-renderizadas. `docs/` com 79 MB |
| Lighthouse (simulação) | hub 91 mobile / 100 desktop; JSON Studio 88/100; Document Studio 90/100; Career & Salary 91/100. Acessibilidade, boas práticas e SEO em 100. Currículo inalterado: `/` 92/100, `/trabalhos/` 94, `/projetos/` 93 |
| README | seção Professional Tools (12 ferramentas, privacidade, regras tributárias, organização do código), 7 capturas em `readme/tools/`, Tecnologias, dependências, testes, resultados, navegadores e limitações atualizados |

## Problemas encontrados e corrigidos (consolidação)

- `app.component.spec.ts` esperava 9 itens de menu: estava quebrado desde o bloco 1 (o item Professional Tools é o 10º), mas não aparecia porque, nos blocos, só os testes das ferramentas foram executados. Corrigido; a suíte inteira passa.
- e2e do Regex Studio no WebKit: o JavaScriptCore conclui o exemplo de padrão catastrófico em cerca de 0,6 s, antes do prazo de 2 s, e o teste supunha o comportamento do V8. No WebKit o teste agora aceita o desfecho que ocorrer, exigindo sempre o alerta heurístico. Nos outros motores continua exigindo o encerramento pelo prazo. A ferramenta não precisou mudar.
- O Document Studio repetia "100 MB por arquivo" na dica da área de arquivos. Agora a dica mostra o limite total.
- O aviso de CommonJS do `pako` (dependência do pdf-lib) foi incluído na lista `allowedCommonJsDependencies`.

## Requisitos não atendidos ou parciais (Professional Tools)

- Não houve testes no Safari real nem em aparelhos físicos; o WebKit do Playwright não equivale ao Safari.
- Data Privacy: a detecção é por regras e não identifica nomes próprios nem endereços.
- Career & Salary:
  - Cobre 2025 e 2026.
  - PLR, alíquotas do regime PJ e contribuições do pró-labore são configuração manual, porque não foram parametrizadas a partir de fontes oficiais.
  - A data da portaria do INSS de 2025 não foi confirmada.
  - A base da redução de 2026 e o tratamento de férias e do 13º são interpretações declaradas na interface.
- Document Studio: sem OCR, tarjas, formulários ou desbloqueio de senha, por definição do requisito. O texto dos carimbos é limitado à fonte WinAnsi.
- A WCAG 2.2 AA é a meta, e não há declaração de conformidade: não houve auditoria especializada nem testes com leitores de tela.


## Revisão da edição de texto (26/12/2026)

**Escopo auditado.** Foram auditados 79 campos em 43 rotas: currículo, Dev Playground, Engineering Playground, AI Playground e Professional Tools. Entre eles:
- `<input>` de texto e de número, `<textarea>` nativos e `<select>`;
- o editor do SQL Playground e as 24 áreas de código do Professional Tools;
- o terminal e o chat do Local LLM.

Não há `contenteditable` no site.

Cada campo foi verificado com teclado real (Playwright) no Chrome, Firefox e WebKit. A verificação cobriu:
- digitação no fim e no meio, com acentos e emoji;
- desfazer e refazer, selecionar tudo e Enter;
- cursor e foco preservados;
- tarefas longas.

### Problemas encontrados e causas

1. **Editores com camada de cores (SQL Playground e Professional Tools).** O `<textarea>` crescia até a altura do texto, e quem rolava era a moldura externa. Com isso:
   - PageDown não movia o cursor (Chrome e WebKit) ou a tela não acompanhava (Firefox);
   - o cursor saía da área visível depois de cerca de 40 setas.

   Cada tecla também recriava as cores do texto inteiro: 3.582 nós no SQL e 9.503 no JSON Studio, com 500 linhas.
2. **Dois editores duplicados** (`sql-editor` e o editor do Professional Tools), com comportamentos diferentes.
3. **Tab.** Não havia indentação nem uma saída documentada pelo teclado.
4. **Campos numéricos.** O vínculo `[value]` reescrevia o campo durante a digitação: `-`, `007` e números longos (`1.23e+39`).
5. **IME.** Enter no chat do Local LLM e Enter e setas no terminal agiam durante a composição de caracteres.
6. **Atalho global do System Design.** Tratava como editáveis só alguns tipos de campo.
7. **Celular.** 65 dos 79 campos tinham fonte menor que 16 px, o que faz o iOS dar zoom ao focar.
8. **Processamento por tecla.** No JSON Studio e na detecção do Data Converter, o parse completo rodava a cada tecla. O eco do valor digitado também reescrevia o `<textarea>` a cada tecla, copiando textos grandes.

### Correções

- **`shared/editor/code-editor.component.ts`.** Um editor único substitui os dois anteriores:
  - o próprio campo rola, e as camadas de cores e de numeração seguem por `transform`, fora da detecção de mudanças;
  - só as linhas visíveis (mais uma margem de 30) recebem cores, com modo simples acima de 150 mil caracteres ou 4.000 linhas;
  - Tab e Shift+Tab indentam e recuam com `execCommand('insertText')`, o que mantém o desfazer nativo;
  - Esc libera o Tab, e uma dica é anunciada por `aria-describedby`;
  - Ctrl+Enter executa;
  - o valor só é escrito no campo quando vem de fora.
- **`shared/editor/settled.ts`.** Separa a edição da análise: textos acima de 20 mil caracteres são analisados 300 ms depois da última tecla. As ações explícitas usam o texto atual.
- **`shared/editor/number-value.directive.ts`.** A diretiva `input[numValue]` foi aplicada aos 66 campos numéricos.
- **`shared/editor/keyboard.ts`.** Traz `isComposing` e `isEditableTarget`, usados no Local LLM, no terminal e no System Design.
- **`styles.css`.** Em `pointer: coarse`, os campos usam no mínimo 16 px.
- **Trechos de código.** O gerador de trechos inclui os trechos do editor compartilhado só nos laboratórios que os citam.

Nenhuma dependência foi adicionada. CodeMirror e Monaco foram avaliados e considerados desnecessários.

### Verificação

- **Testes.**
  - Unitários: 1.197 aprovados (11 novos).
  - E2E no Chrome: 817 aprovados (9 novos, em `e2e/editing.spec.ts`).
  - Outros motores: Firefox 127/127, Edge 127/127, WebKit 125/127 (as duas falhas já conhecidas), Pixel 7 23/23, iPhone 14 23/23.
- **Medições.** Os números antes e depois estão no README, em "Edição de texto: medições".
- **Build.** O pacote inicial ficou com os mesmos 161,22 kB comprimidos, e o JavaScript sob demanda cresceu 13,7 kB (+0,08%).

### Requisitos não atendidos ou parciais (edição de texto)

- **Arraste no WebKit.** A seleção por arraste além da área visível para entre 14 e 19 linhas no WebKit do Playwright, como no editor antigo. Não foi verificado no Safari real.
- **IME.** Foi testado só no Chromium, pelo protocolo de depuração.
- **Toque.** Foi testado só em emulação, sem aparelhos físicos e sem exercitar o teclado virtual.
- **Recursos ausentes.** Não há quebra de linha automática, autocompletar nem integração com Angular Forms (nenhum campo usa formulários reativos).
- **Textos muito grandes.** Com 229 mil caracteres, a latência por tecla é de cerca de 39 ms. O `<textarea>` nativo sozinho leva 25,6 ms, e o JavaScript do site, menos de 1 ms.
