# Joshua Maia Rodrigues · Currículo e portfólio

Currículo profissional e portfólio de **Joshua Maia Rodrigues** — Tech Lead, Arquiteto de Software e Desenvolvedor Full Stack Sênior com 16 anos de experiência em Java, Spring Boot, Angular, microsserviços e arquitetura orientada a eventos.

**Site:** [joshuamr.com.br](https://joshuamr.com.br) · versão em inglês: [joshuamr.com.br/?lang=en](https://joshuamr.com.br/?lang=en)

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Dev Playground](#dev-playground)
3. [Arquitetura](#arquitetura)
4. [Tecnologias](#tecnologias)
5. [Estrutura de diretórios](#estrutura-de-diretórios)
6. [Instalação e execução](#instalação-e-execução)
7. [Como atualizar o currículo](#como-atualizar-o-currículo)
8. [Geração do PDF](#geração-do-pdf)
9. [Acessibilidade](#acessibilidade)
10. [Temas](#temas)
11. [Internacionalização](#internacionalização)
12. [SEO e dados estruturados](#seo-e-dados-estruturados)
13. [Segurança e privacidade](#segurança-e-privacidade)
14. [Testes](#testes)
15. [Resultados obtidos](#resultados-obtidos)
16. [Limitações conhecidas](#limitações-conhecidas)
17. [Informações a confirmar](#informações-a-confirmar)
18. [Publicação](#publicação)

---

## Visão geral

| Área | Conteúdo |
|---|---|
| **Início** (`/`) | Apresentação, disponibilidade remota, sobre mim, competências técnicas (com a origem de cada uma), projetos em destaque, idiomas e contato |
| **Experiência** (`/trabalhos`) | Linha do tempo com empresas, cargos, clientes, períodos, atividades e tecnologias |
| **Projetos** (`/projetos`) | Projetos autorais e provas de conceito com problema abordado, características técnicas, tecnologias e repositório; filtro por tecnologia |
| **Formação** (`/escolaridades`) | Formações em andamento e concluídas, com destaque por área (arquitetura, liderança, engenharia, full stack, IA) |
| **Cursos** (`/escolaridades/extra`) | Cursos complementares e certificados digitalizados |
| **Certificações** (`/certificados`) | Certificações profissionais e cursos certificados, com espaço para links de validação |
| **Explorar** (`/explore`) | Architecture Explorer, Engineering Challenges, mapa de competências, linha do tempo interativa e currículo direcionado |
| **Dev Playground** (`/playground`) | Doze jogos que rodam no navegador para demonstrar algoritmos, estruturas de dados e tecnologias web, com IA comportamental e evolutiva, física 2D com geração procedural e um motor de xadrez implementados do zero ([detalhes](#dev-playground)) |
| **Acessibilidade** (`/acessibilidade`) | Declaração de acessibilidade |
| **Currículo em PDF** | Versão visual e versão ATS, em português e inglês, geradas a partir dos mesmos dados do site |

---

## Dev Playground

*Explorando algoritmos, estruturas de dados e tecnologias web por meio de experiências interativas.*

Seção em `/playground` com doze jogos completos, executados só no navegador: sem backend, sem APIs externas e sem coleta de dados. Cada jogo tem instruções, controles por teclado, mouse e toque, textos em português e inglês, temas claro, escuro e de alto contraste, recordes locais e a seção **"Por trás do código"**, que explica objetivo, algoritmos, estruturas de dados, desafios, arquitetura e complexidade, com trechos reais do código-fonte e destaque de sintaxe.

![Página do Dev Playground com os doze jogos](readme/playground/home.png)

| Jogo | Destaques técnicos |
|---|---|
| **Jogo da Velha** | Dois jogadores ou contra o computador em três níveis; no difícil, Minimax com poda alfa-beta (nunca perde) |
| **Jogo da Memória** | Embaralhamento Fisher-Yates, três tamanhos de tabuleiro e pontuação por tempo e tentativas |
| **Snake** | Game loop com passo fixo (`requestAnimationFrame`), fila de direções e Canvas |
| **Fusão de Números** | Mecânica do 2048 com animação de deslizamento, desfazer e detecção de fim de jogo |
| **Queda de Blocos** | Mecânica do Tetris com rotação SRS (wall kicks), sorteio 7-bag, peça fantasma, reserva e níveis |
| **Campo Minado** | Primeiro clique sempre seguro, abertura em BFS iterativa, *chord* e modo bandeira para celular |
| **Sudoku** | Geração com solução única por backtracking (MRV) em Web Worker, dificuldade definida pelas técnicas lógicas exigidas, anotações, dicas e verificação de erros |
| **Cubo Mágico 3D** | Three.js/WebGL sobre um modelo matemático real (matrizes de rotação inteiras), notação U D L R F B e camadas do meio M E S, desfazer/refazer, cronômetro, invariantes de solvabilidade e demonstração da sequência inversa |
| **Caça no Labirinto** (IA comportamental) | Quatro sentinelas com Strategy Pattern (perseguidora, emboscadora, estrategista e errante), máquina de estados (dispersão, perseguição, vulnerável, capturada, na base), BFS e A* implementados do zero e alternáveis durante a partida, três labirintos próprios validados por BFS, túneis, buffer de entrada e Modo Desenvolvedor |
| **Voo Neural** (IA evolutiva) | Rede neural 5 → 8 → 1 (tanh/sigmoide) e algoritmo genético próprios (torneio ou roleta, cruzamento uniforme, mutação gaussiana, elitismo de 5%), 100 agentes nos mesmos portais, semente reproduzível, gráficos da evolução, modo acelerado em Web Worker e exportação/importação da rede em JSON |
| **Expedição Pixel** (plataforma) | Física 2D própria com passo fixo (Euler semi-implícito, colisão AABB por eixo sem tunelamento), coyote time, buffer e altura variável do pulo, 12 fases em 4 mundos com 4 chefes, 6 estratégias de inimigo com máquina de estados, tilemap em chunks com culling e modo infinito procedural com semente, validado por simulação de trajetórias e BFS |
| **Xadrez** (motor próprio) | Tabuleiro 0x88 com make/unmake e Zobrist incremental, regras completas (roque, en passant, promoção, empates automáticos e por reivindicação), perft validado, 6 níveis do aleatório ao alfa-beta com aprofundamento iterativo, quiescência e tabela de transposição em Web Worker, relógio, FEN/SAN/PGN, Análise com variantes, árvore de decisão real e comparador de algoritmos |

| | |
|---|---|
| ![Jogo da Velha](readme/playground/tic-tac-toe.png) | ![Jogo da Memória](readme/playground/memory.png) |
| ![Snake](readme/playground/snake.png) | ![Fusão de Números](readme/playground/number-merge.png) |
| ![Queda de Blocos](readme/playground/block-drop.png) | ![Campo Minado](readme/playground/minesweeper.png) |
| ![Sudoku](readme/playground/sudoku.png) | ![Cubo Mágico 3D](readme/playground/cube.png) |
| ![Caça no Labirinto com caminhos e nós visitados do Modo Desenvolvedor](readme/playground/maze-chase.png) | ![Voo Neural treinando 100 agentes, com sensores do agente em destaque](readme/playground/neural-flight.png) |
| ![Expedição Pixel na fase 1-1, pausada, com hitboxes, vetores e trajetória prevista do pulo](readme/playground/pixel-expedition.png) | ![Xadrez contra o nível Avançado, com a barra de avaliação e a variante principal no tabuleiro](readme/playground/chess.png) |

**Arquitetura** (`src/app/playground/`)

- `games/<jogo>/`: `*.logic.ts` com as regras em funções puras e imutáveis, testáveis sem Angular; `*.component.*` com a apresentação (standalone, Signals, `OnPush`); `*.content.ts` com textos pt/en e a explicação técnica. Os jogos maiores (Expedição Pixel e Xadrez) dividem a lógica em um módulo por responsabilidade (física, tilemap, inimigos, gerador, validador; tabuleiro, regras, notação, avaliação, busca, tabela de transposição, Web Worker).
- `core/`: aleatoriedade com semente (testes determinísticos), game loop, cronômetro, persistência e destaque de sintaxe.
- `shared/`: página do jogo, instruções, "Por trás do código", placar, diálogo de resultado, direcional e gestos de toque.
- Cada jogo é uma rota com *lazy loading*. O Three.js (cerca de 140 KB com gzip) é baixado só ao abrir o cubo, e apenas se o navegador tiver WebGL; sem WebGL, aparece um aviso e o cubo continua utilizável pelos botões e pela planificação 2D.
- Os trechos de "Por trás do código" são extraídos do fonte real (marcadores `// #region snippet:<id>`) por `scripts/generate-snippets.mjs`, que roda no build e nos testes. Os exemplos nunca divergem da implementação.
- Recordes e preferências ficam só no `localStorage`, com chaves versionadas (`devPlayground:v1:<jogo>:<nome>`) e validação dos dados lidos. Se o armazenamento estiver indisponível, os jogos continuam funcionando e um aviso é exibido.
- Recursos liberados ao sair de cada jogo: timers, `requestAnimationFrame`, Web Worker, geometrias, materiais e contexto WebGL.

"Queda de Blocos" e "Fusão de Números" são implementações próprias das mecânicas de Tetris e 2048, sem nomes, logotipos ou visual oficiais. Da mesma forma, "Caça no Labirinto" e "Voo Neural" são jogos originais dos gêneros de perseguição em labirinto e de voo entre obstáculos: não usam nomes, personagens, labirintos, sprites, sons ou visual de jogos existentes. "Expedição Pixel" é um jogo de plataforma original (personagem, mundos, inimigos e chefes próprios, desenhados por código), apresentado como implementação educacional independente inspirada em plataformas clássicos: não usa nomes, personagens, sprites, músicas, logotipos ou mapas da Nintendo. As peças do Xadrez são desenhos geométricos próprios em SVG. Os ícones dos cards são SVGs próprios.

### IA comportamental e evolutiva

Nos dois jogos, "IA" significa IA clássica de jogos e neuroevolução: algoritmos escritos em TypeScript e executados no navegador. **Não há IA generativa, APIs de IA, bibliotecas de aprendizado de máquina (TensorFlow.js etc.), backend nem envio de dados.** Os cards desses jogos indicam "Modo Desenvolvedor disponível".

**Caça no Labirinto** (`games/maze-chase/`)

- Labirinto como grafo implícito sobre uma matriz; conectividade validada por BFS (nenhum núcleo inalcançável, base acessível, sem becos).
- BFS com fila própria e A* com heap binário e heurística de Manhattan que considera o túnel (admissível); caminho reconstruído pelos predecessores; nenhuma meia-volta no primeiro passo.
- Strategy Pattern para as quatro sentinelas; máquina de estados pura com cronograma de dispersão/perseguição por dificuldade; pontuação, tempos e velocidades centralizados em `maze-chase.config.ts`.
- Modo Desenvolvedor: camadas de grade, coordenadas, hitboxes e direção, caminhos com alvo e ponto de interceptação, nós visitados e regiões de dispersão; tabela por sentinela (estado, alvo, intenção, tamanho do caminho, nós visitados, custo e tempo da última busca); desempenho (FPS, update e render médios, IA por tick, buscas/s); pausa, passo a passo e velocidades 0,25×, 0,5×, 1× e 2×. Partidas com velocidade diferente de 1× ou passo a passo não contam como recorde.
- Som sintetizado com Web Audio (sem arquivos de áudio), desligado por padrão, com volume.

![Modo Desenvolvedor da Caça no Labirinto](readme/playground/maze-chase-dev.png)

Experimento controlado (todas as combinações origem → destino de cada labirinto, mesmo custo nos dois algoritmos):

| Labirinto | Casas | Buscas | BFS (nós visitados/busca) | A* (nós visitados/busca) | Redução |
|---|---|---|---|---|---|
| circuit | 185 | 34 225 | 93,0 | 29,4 | 68,4% |
| grid | 188 | 35 344 | 94,5 | 28,3 | 70,1% |
| twin-tunnels | 184 | 33 856 | 92,5 | 24,9 | 73,1% |

**Voo Neural** (`games/neural-flight/`)

- Três modos: **Clássico** (humano), **Treinar IA** (100 redes ao mesmo tempo) e **Demonstração** (a melhor rede voa sem ser alterada, comparada ao recorde humano). Recordes humanos e resultados da IA ficam separados.
- Rede 5 → 8 → 1 em `Float64Array` (57 parâmetros), inicialização Xavier, tanh na camada oculta, sigmoide na saída, impulso quando a saída passa de 0,5 e intervalo mínimo entre impulsos. Entradas normalizadas: altura, velocidade vertical, distância até o próximo portal e distâncias até o topo e a base da abertura.
- Algoritmo genético sem retropropagação: aptidão `1·tempo(s) + 0,01·distância(px) + 25·portais + 5·alinhamento` (pesos em `neural-flight.config.ts`), torneio (padrão) ou roleta (zeros e valores inválidos tratados), cruzamento uniforme, mutação gaussiana limitada a ±4 e elitismo de 5% sem mutação. Diversidade = média, nos 57 genes, do desvio-padrão de cada gene na população.
- Física de passo fixo (1/60 s); todos os agentes de uma geração enfrentam os mesmos portais. Gerador Mulberry32 com fluxos separados para obstáculos (derivado da semente e da geração) e evolução: nenhum `Math.random` na lógica reproduzível.
- Modo Desenvolvedor: sensores sobre o canvas, rede ao vivo em SVG (azul = peso positivo, vermelho = negativo, espessura = |peso|, preenchimento = ativação), seleção de agente ou "seguir o melhor vivo", gráficos reais por geração (aptidão melhor/média, portais melhor/média, diversidade) com tabela de dados, configuração do GA (aplicada na geração seguinte; mudar a semente pede confirmação para reiniciar), passo a passo, concluir geração, velocidades 1×, 2×, 5×, 10× e 20× e **modo acelerado** em Web Worker (mensagens tipadas, encerrado ao sair da página, com alternativa na thread principal).

![Modo Desenvolvedor do Voo Neural](readme/playground/neural-flight-dev.png)

![Gráficos reais de evolução do Voo Neural](readme/playground/neural-flight-charts.png)

**Como reproduzir um experimento:** em "Treinar IA", abra o Modo Desenvolvedor, defina a semente e os parâmetros em "Configuração do algoritmo genético" e reinicie o treino. A mesma semente e a mesma configuração produzem exatamente o mesmo histórico, no modo visual ou no acelerado (verificado em teste). Para comparar seleções, repita só trocando "Torneio" por "Roleta".

Resultados medidos (população 100, mutação 0,1 / 0,5, elitismo 5%, limite de 60 portais por geração, 50 gerações; "1ª geração no limite" = primeira geração em que algum agente atingiu 60 portais):

| Seleção | Semente | Melhor na geração 1 (portais) | 1ª geração no limite | Média de portais (gerações 41–50) |
|---|---|---|---|---|
| Torneio (k = 3) | 1 | 5 | 19 | 17,5 |
| Torneio (k = 3) | 7 | 1 | 16 | 19,9 |
| Torneio (k = 3) | 42 | 1 | 14 | 19,3 |
| Torneio (k = 3) | 2026 | 1 | 13 | 7,2 |
| Torneio (k = 3) | 31337 | 6 | 24 | 19,7 |
| Roleta | 1 | 5 | 9 | 22,7 |
| Roleta | 7 | 1 | 7 | 25,2 |
| Roleta | 42 | 1 | 7 | 25,6 |
| Roleta | 2026 | 1 | 11 | 25,0 |
| Roleta | 31337 | 6 | 4 | 24,3 |

Nesta configuração, a roleta convergiu mais rápido que o torneio com k = 3 em todas as cinco sementes. A média fica bem abaixo do melhor porque 95% da população é mutada a cada geração.

**Exportar, importar e executar uma rede:** no Modo Desenvolvedor ("Melhor rede"), "Exportar JSON" baixa a melhor rede com versão do formato, arquitetura, pesos, vieses, configuração, aptidão, portais, geração, semente e data. "Importar JSON" aceita arquivos de até 100 KB, lidos só com `JSON.parse` (nunca executados) e validados quanto a formato, versão, arquitetura 5 → 8 → 1, dimensões, número de parâmetros, tipos, valores finitos e metadados. Depois de importar, o modo "Demonstração" executa a rede. "Salvar no navegador" guarda a melhor rede no `localStorage`, e "Carregar rede salva" a recupera.

### Expedição Pixel e Xadrez

Os dois jogos mais recentes seguem as mesmas regras: algoritmos próprios em TypeScript, executados só no navegador, sem engines de jogos (Phaser, Matter.js, Unity, Godot), sem motores ou bibliotecas de xadrez (Stockfish, Chess.js, Chessboard.js) e sem APIs de IA. Os dois têm Modo Desenvolvedor com métricas medidas durante a execução, nunca valores ilustrativos.

**Expedição Pixel** (`games/pixel-expedition/`)

- **Física** (`physics`, `player`): passo fixo de 1/60 s com Euler semi-implícito; colisão AABB resolvida separadamente em X e em Y, em subpassos de até 7 px (sem atravessar paredes em alta velocidade); plataformas de passagem única, móveis e alternadas, blocos que desmoronam, portas e alavancas, gelo, vento, fogo, espinhos e lava. O pulo tem coyote time (6 ticks), buffer (7 ticks) e altura variável (corte de 0,45 ao soltar o botão). Medido: 57,5 px (3,6 tiles) parado e 72,3 px (4,5 tiles) correndo.
- **Configuração**: gravidade, velocidades, atrito, janelas do pulo, pontuação, tamanhos de chunk e limites do gerador ficam em `pixel-expedition.config.ts`, cada constante documentada.
- **Fases**: 12 fases em 4 mundos (Floresta, Cavernas, Gelo e Castelo), escritas em um formato de texto validado pelo parser (`level-format`). Cada mundo termina em um chefe descrito por dados e executado por um único motor de estados; o último tem 3 estágios. A 4-2 é uma torre vertical.
- **Inimigos**: 6 estratégias (patrulheiro, perseguidor, saltador, voador, atirador e guardião) sobre uma máquina de estados com tabela de transições válidas.
- **Geração procedural** (modo Infinito): o mundo é gerado em chunks de 32 colunas a partir de `hash(semente, índice, versão)`. Cada segmento proposto passa por regras (vão, degrau, espinhos, espaço para a cabeça) e por um **validador de alcançabilidade**: um grafo construído simulando trajetórias com a física real (andar, cair e pular com 4 durações × 3 direções, com e sem impulso), percorrido por BFS. Um segmento rejeitado é registrado com o motivo; após 6 tentativas entra um segmento seguro. No máximo 4 chunks ficam carregados.
- **Modo Desenvolvedor**: 8 camadas sobre o canvas (hitboxes, vetores, contatos, trajetória prevista do pulo, grade, chunks e câmera, IA e grafo de navegação com o caminho da BFS), pausa, avanço de 1 tick, velocidades 0,25× a 2×, culling ligado/desligado, visão afastada, desempenho (FPS, update, render, física, IA, tiles desenhados, células descartadas), física do jogador, inspeção de entidade por clique, estado dos inimigos, validação da fase e log do gerador com segmentos aceitos e rejeitados. Execuções assistidas não geram recorde.

![Modo Desenvolvedor da Expedição Pixel](readme/playground/pixel-expedition-dev.png)

**Como reproduzir uma semente:** escolha o modo **Infinito**, abra o Modo Desenvolvedor, digite um inteiro entre 0 e 4294967295 em "Semente do modo infinito" e clique em "Aplicar semente". A mesma semente gera sempre o mesmo mundo nesta versão do gerador (verificado em teste). Numa verificação com 100 sementes × 6 chunks, nenhum chunk ficou inválido; foram rejeitados 1.330 segmentos (707 inalcançáveis, 467 por vão, 122 por espinhos, 32 por degrau e 2 por espaço para a cabeça), com cerca de 4,7 ms de validação por chunk.

**Xadrez** (`games/chess/`)

- **Tabuleiro e regras** (`board`, `rules`): representação 0x88 com `Int8Array`, lances codificados em inteiros, make/unmake com pilha de desfazer em arrays tipados e hash Zobrist incremental (conferido em teste contra o recálculo completo). Roque, en passant, promoção com escolha da peça, xeque, cravadas, mate e afogamento. Empates: posição morta (só quando nenhum lado pode dar mate), quíntupla repetição e regra dos 75 lances automáticas, tripla repetição e regra dos 50 lances por reivindicação (inclusive anunciando o lance que a produz), acordo entre humanos e queda do relógio contra um lado que não pode dar mate.
- **Notação** (`fen`, `notation`, `pgn`): FEN com validação (reis, peões na 1ª/8ª fileira, roque, en passant, lado que não joga em xeque etc.), SAN com desambiguação e PGN de importação e exportação. Subconjunto de PGN aceito: tags, lances SAN, números de lance, comentários `{…}` e `;`, variantes `( )`, NAGs (`$n`) e glifos (`! ? !! ?? !? ?!`), só a primeira partida do arquivo, até 200 KB e 4.000 lances. O texto é apenas analisado, nunca executado; entrada inválida é rejeitada com o motivo.
- **Avaliação** (`eval`): material (P 100, N 320, B 330, R 500, Q 900), tabelas peça-casa de meio-jogo e final interpoladas pela fase, estrutura de peões (dobrados, isolados, passados), par de bispos, torres em colunas abertas e semiabertas, mobilidade, centro e segurança do rei. O Modo Desenvolvedor mostra cada termo em centipeões, do ponto de vista das brancas; centipeões não são probabilidades.
- **Busca** (`search`, `tt`): minimax, negamax com poda alfa-beta, quiescência, tabela de transposição com memória limitada (1, 4 ou 16 MB, política de substituição por idade e profundidade, estatísticas de sondagens, acertos, gravações e colisões), aprofundamento iterativo com variante principal, ordenação (PV, lance da TT, MVV-LVA, promoções, killers e histórico, cada uma desligável no Modo Desenvolvedor) e gestão de tempo.
- **Seis níveis** (`levels`), que mudam o algoritmo e não só o nome: Iniciante (lance aleatório), Fácil (1 meio-lance, só material, com ruído; 100 ms), Intermediário (minimax de 2 meios-lances; 250 ms), Avançado (alfa-beta com ordenação, 3 meios-lances; 500 ms), Especialista (alfa-beta + quiescência + TT, 4 meios-lances; 1,5 s) e Mestre (aprofundamento iterativo + PV + killers + histórico + gestão de tempo; 3 s). Os nomes não são ratings Elo. Os orçamentos podem ser ajustados no Modo Desenvolvedor; com relógio, o orçamento também respeita o tempo restante e o incremento.
- **Web Worker** (`worker`, `engine-client`, `messages`): mensagens tipadas com identificador de requisição, progresso por iteração e cancelamento efetivo (o worker é encerrado e recriado; respostas antigas são descartadas). Sem suporte a Worker, a busca roda na thread principal.
- **Modos**: contra o computador (brancas, pretas ou sorteio, desfazer), humano × humano, computador × computador (iniciar, pausar, passo, velocidade, nível de cada lado e médias reais de tempo, nós e profundidade das buscas de cada lado) e Análise (editor de posição, FEN e PGN, melhores lances com valores exatos, análise da partida inteira, navegação, variantes, comentários, promover ou apagar variante; substituir a partida pede confirmação). Relógio de 1, 3, 5, 10, 15 ou 30 minutos ou personalizado, com incremento, baseado em tempo monotônico (`performance.now()`), correto com a aba em segundo plano.
- **Modo Desenvolvedor**: última busca (profundidade, profundidade seletiva, nós, nós de quiescência, cortes beta e % no primeiro lance, nós/s, TT, iterações), **árvore de decisão real** (amostrada até 3 meios-lances e 1.500 nós, expansível, filtro de profundidade, só variante principal, janelas alfa-beta, cortes e ramos podados), avaliação detalhada com barra, camadas no tabuleiro (casas atacadas, mapa de controle, cravadas, ameaças, variante principal), estado da posição (FEN, Zobrist, chave de repetição, roque, en passant, meios-lances), **comparador de algoritmos** e gráficos da partida (avaliação, tempo, nós, profundidade e acerto da TT por lance).
- **Persistência**: partida em andamento (retomada ao reabrir), as 20 últimas partidas concluídas (apagar pede confirmação), preferências, vitórias/derrotas/empates por modo e por dificuldade e ajustes do Modo Desenvolvedor. Partidas com o motor ajustado não entram nas estatísticas por dificuldade.

![Modo Desenvolvedor do Xadrez: última busca, ajustes do motor, avaliação e estado da posição](readme/playground/chess-dev.png)

**Como rodar o perft:** `npm run perft` empacota o gerador de lances com esbuild e conta as folhas da árvore de lances legais até a profundidade 5 nas seis posições de referência, comparando com os valores publicados (`npm run perft -- --depth 4`, `--fen "<FEN>"` e `--divide` também estão disponíveis). Profundidades 1 a 4 também rodam nos testes unitários. Todas as contagens conferem:

| Posição | Profundidade | Nós |
|---|---|---|
| Inicial | 5 | 4.865.609 |
| Kiwipete | 4 | 4.085.603 |
| Posição 3 | 5 | 674.624 |
| Posição 4 | 4 | 422.333 |
| Posição 5 | 4 | 2.103.487 |
| Posição 6 | 4 | 3.894.594 |

**Como comparar algoritmos:** no Modo Desenvolvedor, em "Comparador de algoritmos", escolha **Profundidade fixa** (todas as variantes buscam a mesma profundidade e chegam ao mesmo valor; a diferença está nos nós e no tempo) ou **Orçamento de tempo** (todas aprofundam iterativamente pelo mesmo tempo; a diferença está na profundidade alcançada) e clique em "Comparar". Cada variante começa com tabelas vazias e usa a mesma avaliação, sem quiescência.

![Comparador de algoritmos do Xadrez](readme/playground/chess-compare.png)

Resultados com profundidade fixa de 4 meios-lances (nós e cortes são determinísticos; o tempo depende da máquina):

| Variante | Inicial: nós | Inicial: ms | Kiwipete: nós | Kiwipete: ms | Acerto da TT (Kiwipete) |
|---|---|---|---|---|---|
| Minimax | 206.603 | 527 | 4.185.552 | 8.670 | — |
| Alfa-beta | 7.723 | 25 | 36.782 | 92 | — |
| Alfa-beta + ordenação | 1.757 | 7 | 6.152 | 28 | — |
| Alfa-beta + ordenação + TT | 1.671 | 6 | 5.799 | 23 | 16,4% |
| Aprofundamento iterativo | 1.996 | 7 | 9.683 | 35 | 35,2% |

Todas as variantes escolheram o mesmo lance com o mesmo valor (Nc3 na inicial, Bxa6 na Kiwipete). Com orçamento de 250 ms na posição inicial, as profundidades alcançadas foram 3 (minimax), 4 (alfa-beta), 5 (com ordenação), 5 (com TT) e 6 (aprofundamento iterativo). O aprofundamento iterativo visita mais nós que a busca direta na mesma profundidade, porque refaz as profundidades menores; em troca, sempre tem um lance pronto quando o tempo acaba.

---

## Arquitetura

```
 src/app/data/*.ts  ──►  Fonte única de dados (TypeScript tipado, textos pt/en)
        │
        ├──►  Site Angular (componentes leem os dados + I18nService)
        ├──►  scripts/generate-static.mjs ──► PDFs (visual/ATS × pt/en), sitemap.xml,
        │                                     robots.txt, llms.txt, structured-data.json
        └──►  Currículo direcionado (PDF gerado no navegador, sob demanda)

 npm run build
   1. prebuild   → generate-static.mjs   (PDFs e arquivos de SEO)
   2. ng build   → docs/                 (Angular, lazy loading por página)
   3. postbuild  → prerender.mjs         (HTML pré-renderizado por rota, JSON-LD, CSP, 404.html)
```

- **Fonte única de dados:** perfil, competências, experiências, projetos, formação, cursos, certificações e idiomas ficam em `src/app/data`. O site, os PDFs, o JSON-LD, o sitemap e o `llms.txt` consomem esses mesmos arquivos.
- **Origem das competências calculada, não declarada:** cada competência é marcada como *experiência profissional*, *projetos autorais*, *certificação* ou *conhecimento complementar*, conforme apareça nas experiências, nos projetos ou nas certificações (`src/app/data/skills.ts`).
- **Angular 22:** NgModules nas páginas originais; componentes standalone, Signals, `@if/@for/@defer` e `OnPush` nos recursos novos. Cada página é carregada sob demanda.
- **Pré-renderização:** após o build, o Chrome headless abre cada rota e grava `docs/<rota>/index.html`. O conteúdo profissional fica no HTML entregue, sem depender de JavaScript, e qualquer URL funciona por acesso direto no GitHub Pages.

---

## Tecnologias

| Área | Tecnologias |
|---|---|
| Framework | Angular 22, TypeScript 6, Signals, componentes standalone |
| Interface | CSS próprio com tokens de tema, subconjunto do Bootstrap 5 (reboot e modal), ng-bootstrap (modais), Font Awesome 7 |
| Fontes | Inter, JetBrains Mono e Atkinson Hyperlegible, hospedadas no próprio site |
| PDF | jsPDF (geração), ng2-pdf-viewer/pdf.js (visualização, carregado sob demanda) |
| Dev Playground | Canvas 2D, SVG, Web Worker, Web Audio, Three.js (WebGL, carregado só na rota do cubo) |
| Testes | Jasmine + Karma (unitários), Playwright + axe-core (e2e e acessibilidade), Lighthouse |
| Build e publicação | @angular/build (esbuild), scripts Node (geração estática e pré-renderização), GitHub Pages |

Dependências adicionadas: `@playwright/test` e `@axe-core/playwright` (somente desenvolvimento, para os testes de acessibilidade). Para o Dev Playground: `three` (produção, carregada só na rota do cubo) e `@types/three` (desenvolvimento).

---

## Estrutura de diretórios

```
src/
├── app/
│   ├── data/                 # Fonte única: profile, skills, experience, projects, education,
│   │                         # certificates, resume-profiles, architectures, challenges, skills-map
│   ├── i18n/                 # Tipos de idioma, I18nService e textos da interface (ui-strings.ts)
│   ├── a11y/                 # Painel e preferências de acessibilidade, guia de leitura, VLibras
│   ├── seo/                  # SeoService (title, description, canonical, OG, Twitter, hreflang)
│   ├── resume/               # Documento de currículo e geradores de PDF (visual e ATS)
│   ├── projetos/             # Página e card de projetos autorais
│   ├── acessibilidade/       # Declaração de acessibilidade
│   ├── explore/              # Architecture Explorer, Challenges, mapa, timeline, currículo direcionado
│   ├── playground/           # Dev Playground: core/, shared/, home/ e games/<jogo>/
│   ├── home/ trabalho/ escolaridades/ certificados/   # Páginas do currículo
│   ├── menu/ topo/ rodape/ shared/                     # Navegação, cabeçalho, rodapé, componentes comuns
│   └── testing/              # Utilitários dos testes unitários
├── assets/
│   ├── cv/                   # PDFs gerados (não editar à mão)
│   ├── fonts/                # Fontes woff2 hospedadas localmente
│   └── og-image.png          # Imagem de compartilhamento (1200×630)
├── bootstrap-subset.scss     # Partes do Bootstrap usadas pelo site
├── styles.css                # Tokens de tema, alto contraste, preferências de acessibilidade
├── index.html                # Metadados e script inicial (tema, idioma, acessibilidade)
└── sitemap.xml, robots.txt, llms.txt, structured-data.json   # Gerados
scripts/                      # generate-static, generate-snippets, prerender, generate-og-image, lighthouse, serve-docs
readme/                       # Imagens usadas neste README
e2e/                          # Testes Playwright + axe-core
docs/                         # Build publicado no GitHub Pages
```

---

## Instalação e execução

Requisitos: Node.js `^22.22.3`, `^24.15.0` ou `>=26` e npm. Para a pré-renderização, os testes e2e e o Lighthouse: Google Chrome instalado (ou `CHROME_PATH` apontando para o executável).

```bash
npm install
npm start                 # http://localhost:4200
```

| Script | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento |
| `npm run static` | Gera os trechos do Dev Playground, PDFs, sitemap, robots, llms.txt e JSON-LD a partir dos dados |
| `npm run snippets` | Só regera os trechos de "Por trás do código" do Dev Playground |
| `npm run build` | `static` + build de produção em `docs/` + pré-renderização |
| `npm run test:ci` | Testes unitários (Karma, ChromeHeadless) |
| `npm run e2e` | Testes e2e e de acessibilidade sobre `docs/` (rode o build antes) |
| `npm run perft` | Perft do gerador de lances do Xadrez até a profundidade 5 nas seis posições de referência (`-- --depth N`, `-- --fen "<FEN>"`, `-- --divide`) |
| `npm run lighthouse` | Lighthouse mobile e desktop sobre `docs/` |
| `npm run og-image` | Regera a imagem de compartilhamento |

---

## Como atualizar o currículo

1. Edite o arquivo correspondente em `src/app/data/`:

   | Para alterar… | Arquivo |
   |---|---|
   | Título, subtítulo, resumo, links, idiomas, disponibilidade | `profile.ts` |
   | Competências técnicas | `skills.ts` |
   | Experiências (cargos, clientes, atividades, tecnologias, destaques) | `experience.ts` |
   | Projetos autorais | `projects.ts` |
   | Formação e cursos | `education.ts` |
   | Certificações (e links de validação em `credentialUrl`) | `certificates.ts` |
   | Textos da interface | `src/app/i18n/ui-strings.ts` |

2. Todo texto visível tem as versões `pt` e `en`.
3. Rode `npm run build`: os PDFs, o sitemap, o JSON-LD e as páginas pré-renderizadas são atualizados juntos.
4. Rode `npm run test:ci`. Os testes acusam inconsistências, como uma competência sem comprovação, um texto sem tradução ou uma alteração de empresa ou período.

---

## Geração do PDF

São gerados quatro arquivos em `src/assets/cv/`, com o mesmo conteúdo factual:

| Arquivo | Versão |
|---|---|
| `Joshua_Maia_Rodrigues_CV_PT-BR.pdf` / `_EN.pdf` | **Visual**: faixa de cabeçalho e duas colunas |
| `Joshua_Maia_Rodrigues_CV_ATS_PT-BR.pdf` / `_ATS_EN.pdf` | **ATS**: uma coluna, títulos de seção explícitos, sem elementos decorativos |

- Formato A4, duas páginas, texto selecionável, links clicáveis (LinkedIn, GitHub, portfólio e repositórios).
- Página 1: nome, contatos, título, resumo, competências e experiências recentes. Página 2: demais experiências, projetos autorais selecionados, certificações, formação e idiomas.
- Metadados de título, autor, assunto, palavras-chave e idioma do documento.
- Experiências não são divididas entre páginas quando cabem inteiras em uma.
- O **currículo direcionado** (`/explore/resume`) gera no navegador uma versão ATS com foco em *Backend Java*, *Frontend Angular* ou *Tech Lead / Full Stack Engineering*, reordenando e destacando dados sem alterá-los.

O código de geração (`src/app/resume/`) não depende do Angular e é o mesmo no build e no navegador. A compatibilidade com sistemas ATS é razoável, mas não há garantia de leitura idêntica por todos os sistemas.

---

## Acessibilidade

Meta de referência: **WCAG 2.2 nível AA**, WAI-ARIA, eMAG e Lei Brasileira de Inclusão (Lei nº 13.146/2015).

**Implementado de forma nativa**
- HTML semântico: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, listas reais e hierarquia de títulos H1–H3.
- `lang` do documento conforme o idioma (`pt-BR`/`en`). Conteúdos só em inglês são marcados com `lang="en"`.
- Atalho "Pular para o conteúdo principal", foco sempre visível e nenhum `tabindex` positivo.
- Navegação completa por teclado, com setas em abas e grupos de opções, Escape em diálogos e no menu móvel.
- Nomes acessíveis em botões com ícone, ícones decorativos ocultos e anúncios com `aria-live`.
- Contraste verificado nos temas claro, escuro e de alto contraste.
- Áreas de toque de 44 px, reflow em 320 px e texto em 200% sem perda de conteúdo.
- Respeito a `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-contrast` e `forced-colors`.

**Painel de acessibilidade** (botão no canto inferior esquerdo de todas as páginas, `<dialog>` modal nativo)
- Tamanho do texto (90% a 200%) e espaçamento entre linhas, letras e palavras (valores da WCAG 1.4.12).
- Alto contraste, tema claro/escuro, fonte de fácil leitura (Atkinson Hyperlegible), destaque de links e de títulos.
- Desativação de animações, guia de leitura e restauração dos padrões.
- Preferências salvas apenas no `localStorage` (nunca enviadas a serviços) e aplicadas antes da renderização, por um script inicial, para evitar mudanças de layout.
- O foco fica preso no diálogo, Escape fecha o painel e o foco volta ao botão que o abriu.

**VLibras:** integração com a distribuição oficial, carregada **somente** quando o visitante a ativa no painel. Ela não afeta o carregamento inicial e tem caráter complementar. A declaração de acessibilidade explica os aspectos de privacidade.

---

## Temas

Os temas são definidos por tokens CSS em `src/styles.css` e controlados por atributos no `<html>`:

| Atributo | Valores | Origem |
|---|---|---|
| `data-bs-theme` | `light` / `dark` | Preferência salva ou `prefers-color-scheme` |
| `data-contrast` | `high` | Painel ou `prefers-contrast: more` |
| Classes `a11y-*` | Espaçamentos, fonte, destaques, movimento, texto ampliado | Painel de acessibilidade |

Para criar um novo token, defina-o em `:root` e nos blocos de tema e de alto contraste.

---

## Internacionalização

- Português (padrão) e inglês, com o seletor **EN/PT** no cabeçalho. A escolha fica salva, e `?lang=en` abre qualquer página em inglês.
- Textos de dados usam o tipo `L` (`{ pt, en }`); textos da interface ficam em `src/app/i18n/ui-strings.ts`. O tipo do inglês é derivado do português, então o compilador acusa traduções faltando.
- Datas e durações são formatadas por idioma, e PDFs são gerados nos dois idiomas.
- O nível de inglês informado no currículo não foi alterado.
- **Exceção:** os conteúdos técnicos *Architecture Explorer* e *Engineering Challenges* estão apenas em inglês, marcados com `lang="en"` e com aviso em português.

---

## SEO e dados estruturados

- Título e description por página e idioma, canonical, Open Graph, Twitter Cards e `hreflang` (`pt-BR`, `en`, `x-default`).
- **HTML pré-renderizado** para todas as rotas: o conteúdo está no HTML entregue.
- `sitemap.xml` com alternâncias de idioma, `robots.txt`, favicon e imagem de compartilhamento.
- **JSON-LD (Schema.org)** em todas as páginas: `WebSite`, `ProfilePage`, `Person` (`jobTitle`, `sameAs`, `knowsAbout`, `alumniOf`, `hasCredential`, `knowsLanguage`) e `SoftwareSourceCode` para cada projeto, tudo gerado a partir dos mesmos dados exibidos.
- **`llms.txt`**: resumo profissional público seguindo a convenção experimental llms.txt. Não há garantia de indexação por ferramentas de IA.

---

## Segurança e privacidade

- **Content Security Policy** (meta) em todas as páginas, com hash dos scripts inline, `object-src 'none'` e `base-uri 'self'`. Só são liberados os domínios do VLibras.
- Fontes e worker do pdf.js servidos pelo próprio site (sem Google Fonts e sem jsDelivr), sem analytics nem rastreamento.
- Links externos com `rel="noopener noreferrer"`.
- Nenhum dado pessoal sensível (CPF, RG, endereço, telefone ou e-mail) é publicado. O contato é feito pelo LinkedIn.
- HTTPS pelo GitHub Pages com `upgrade-insecure-requests`. Cabeçalhos HTTP (HSTS, `frame-ancestors`) não podem ser configurados no GitHub Pages.

---

## Testes

```bash
npm run test:ci      # unitários
npm run build
npm run e2e          # e2e + acessibilidade (axe-core) sobre docs/
npm run lighthouse   # Lighthouse mobile e desktop
```

- **Unitários (Karma/Jasmine)**: dados (consistência, traduções, origem das competências, projetos e certificações), idioma, SEO, preferências e painel de acessibilidade, currículo e PDF, além dos recursos interativos.
- **Dev Playground (unitários, aleatoriedade com semente)**: regras de cada jogo (vitória, empate, Minimax que nunca perde, Fisher-Yates, colisões, fusões, rotação SRS e 7-bag, primeiro clique seguro e abertura em BFS, solução única e classificação do Sudoku), persistência versionada e, no cubo, 4 giros de 90° restauram, movimento + inverso restauram, embaralhamentos são solucionáveis e estados impossíveis são detectados.
- **IA do Dev Playground (unitários)**: na Caça no Labirinto, conectividade e simetria dos labirintos, fila e heap, BFS e A* com o mesmo custo em 450 pares de casas e A* visitando menos nós, heurística admissível, ausência de meia-volta, transições da máquina de estados, estratégias distintas, buffer de entrada, túnel, colisões, vidas, conclusão de fase, determinismo e nenhuma sentinela atravessando paredes em 4.000 ticks. No Voo Neural: operações matriciais, forward, Xavier, serialização, torneio, roleta com zeros e inválidos, cruzamento, mutação limitada, gaussiana, elitismo, diversidade, portais reproduzíveis, física, colisão, sensores, histórico idêntico com a mesma semente, retomada pelo snapshot (Web Worker) igual à execução direta, limites de geração, aprendizado real (semente 2026) e validação de cada tipo de arquivo inválido.
- **Expedição Pixel (unitários)**: física (pulo parado e correndo, coyote time, buffer, altura variável, gelo, vento, ausência de tunelamento, plataformas móveis e de passagem única), as 12 fases validadas pelo grafo de alcançabilidade, vãos e degraus no limite do pulo, estratégias e transições dos inimigos, chefes, gerador determinístico por semente, segmentos rejeitados com motivo, chunks sempre válidos, câmera, culling, progresso e o componente (fases bloqueadas, Modo Desenvolvedor, semente inválida, execução assistida).
- **Xadrez (unitários)**: perft de 1 a 4 meios-lances na posição inicial e nas posições de referência, Zobrist incremental igual ao recálculo em partidas aleatórias, transposições, roque, en passant, promoção, cravadas, todos os empates (inclusive reivindicação com lance anunciado e posição morta que não pode ser declarada enquanto houver mate possível), FEN inválido por tipo de erro, SAN com desambiguação, PGN com variantes e entradas inválidas, avaliação simétrica, TT (substituição e estatísticas), mate em 1 e em 2, captura de dama solta em todos os níveis exceto o aleatório, minimax e alfa-beta com o mesmo valor, aprofundamento iterativo (inclusive no minimax), orçamento de tempo, lance de reserva, regra dos 50 lances e repetição dentro da busca, árvore de decisão, comparador, análise de lances, relógio, cancelamento e Web Worker real, além do componente (lances legais, mate com estatística e partida arquivada, promoção, reivindicação, retomada, importação de PGN com confirmação, editor de posição, Modo Desenvolvedor e médias por lado no computador × computador).
- **E2E (Playwright + axe-core)** sobre o build servido como no GitHub Pages:
  - **Varredura axe** (WCAG 2.0/2.1/2.2 A e AA) em 26 páginas (incluindo o Dev Playground e os 12 jogos) × 4 combinações (pt-BR claro, en escuro, alto contraste claro e escuro) × desktop e celular.
  - **Teclado**: atalho para o conteúdo, foco visível, diálogo modal com Escape e retorno do foco, abas com setas e menu móvel.
  - **Funcionais**: navegação, idioma e tema persistentes, preferências restauradas, PDFs, visualizador carregado sob demanda, links externos, páginas sem JavaScript, sitemap, robots e llms.txt.
  - **Responsividade**: 320 px em todas as páginas, texto em 200%, espaçamentos da WCAG 1.4.12, orientação horizontal e áreas de toque.
  - **Dev Playground**: cards e rotas diretas dos 12 jogos, indicador de Modo Desenvolvedor, "Por trás do código", jogada e reinício, troca de idioma e de tema sem reiniciar a partida, preferência salva, Sudoku pelo teclado, cubo (movimento + inverso, solução após embaralhar e recorde exibido no card), Caça no Labirinto (pausa, Modo Desenvolvedor, passo a passo, BFS/A*, camadas, idioma sem reiniciar) e Voo Neural (modo clássico, gerações com gráficos, exportação, importação válida e inválida, demonstração e modo acelerado em Web Worker), Expedição Pixel (fase 1-1 pelo teclado, pausa, Modo Desenvolvedor, passo a passo e semente do modo infinito) e Xadrez (lance por clique e por arraste, resposta do motor, comparador no Modo Desenvolvedor, PGN inválido rejeitado e PGN com variantes importado).

---

## Resultados obtidos

Testes de 15/12/2026, após a expansão do Dev Playground para doze jogos (Expedição Pixel e Xadrez). Lighthouse e Core Web Vitals medidos em 07/12/2026, antes do Dev Playground, sobre o build de produção servido localmente com gzip (não foram medidos de novo).

| Verificação | Resultado |
|---|---|
| Testes unitários | **474 aprovados** (321 do Dev Playground, dos quais 79 da Expedição Pixel e 63 do Xadrez) |
| Testes e2e e de acessibilidade | **330 aprovados** |
| axe-core | **0 violações** graves ou críticas em 208 varreduras (26 páginas × 4 combinações × desktop e celular) |
| Perft do Xadrez (`npm run perft`) | **todas as contagens conferem** até a profundidade 5 nas seis posições de referência |
| Lighthouse desktop | Desempenho **99–100**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Lighthouse mobile (simulação de 4G lento) | Desempenho **89–91**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Core Web Vitals (laboratório) | Desktop: LCP 0,7–0,8 s, CLS 0, TBT 0 ms. Mobile: LCP 3,0–3,3 s, CLS ≤ 0,01, TBT 60–150 ms |

**Antes × depois (Lighthouse mobile, página inicial):** CSS inicial de 253 KB para 54 KB, JavaScript inicial de 705 KB para 328 KB e CLS de 0,29 para 0. Também saíram as requisições ao Google Fonts e ao jsDelivr.

**Impacto do Dev Playground no carregamento inicial:** +4 KB de JavaScript com gzip (item de menu, rota e textos); os jogos ficam em chunks próprios (11–12 KB com gzip cada, no máximo) e o Three.js só é baixado na rota do cubo. Os dois jogos com IA não alteram o JavaScript inicial: nenhum dos seus textos ou códigos entra nos chunks iniciais (verificado no build). Seus chunks *lazy* têm 23,9 KB (Caça no Labirinto) e 30,5 KB (Voo Neural) com gzip, mais 3,6 KB do Web Worker de treino, baixado só ao ativar o modo acelerado. Expedição Pixel e Xadrez somam +0,6 KB (estimativa com compressão; +2,3 KB sem compressão) ao carregamento inicial, referentes aos cards, ícones e rotas, medidos comparando o build anterior com o atual. Seus chunks *lazy* têm 54,7 KB (Expedição Pixel) e 65,8 KB (Xadrez), mais 9,1 KB do Web Worker do motor de xadrez; boa parte de cada chunk são os textos bilíngues e os trechos de código de "Por trás do código".

Pontuações automáticas **não comprovam** conformidade com a WCAG: ver limitações e avaliação manual.

---

## Limitações conhecidas

- **Conformidade:** a meta é WCAG 2.2 AA, sem declaração de conformidade integral. Não houve auditoria especializada nem sessões de teste com NVDA, JAWS, VoiceOver ou TalkBack; o código segue as práticas esperadas por esses leitores.
- **LCP no celular:** 3,0–3,3 s em simulação de rede lenta. Sem *hydration*, o Angular recria a página pré-renderizada ao iniciar. A melhoria futura é migrar para SSG com `@angular/ssr` e hydration.
- **PDF:** o jsPDF não gera estrutura de tags (PDF/UA) nem incorpora as fontes padrão. Há metadados, idioma, texto selecionável e links. Na versão visual, a ordem de leitura começa pela coluna lateral; para leitura automatizada, use a versão ATS.
- **Idiomas:** Architecture Explorer e Engineering Challenges estão apenas em inglês. A versão em inglês usa `?lang=en`, sem páginas pré-renderizadas próprias.
- **VLibras:** é um serviço externo; disponibilidade, acessibilidade e privacidade dependem dele. A CSP libera `vlibras.gov.br` e o caminho `cdn.jsdelivr.net/gh/spbgovbr-vlibras/`, para onde o serviço redireciona.
- **Segurança:** a CSP via `<meta>` exige `style-src 'unsafe-inline'` (estilos de componentes do Angular). `frame-ancestors` e HSTS dependem de cabeçalhos HTTP, indisponíveis no GitHub Pages.
- **Dev Playground:** o cubo precisa de WebGL para a visão 3D (sem ele, há aviso, botões e planificação 2D). A demonstração do cubo apenas reproduz o inverso dos movimentos feitos; não há resolvedor para posições arbitrárias. No Sudoku, o nível difícil exige pares ocultos, X-Wing ou técnicas além delas, conforme informado na tela. Recordes ficam só no navegador do visitante. Na Caça no Labirinto, os labirintos são fixos (três layouts escritos à mão), e o tempo das buscas depende do dispositivo. No Voo Neural, a rede só enxerga o próximo portal, a aptidão é medida em um único percurso por geração e não há checkpoint do treino completo: só a melhor rede é salva, e o treino recomeça ao recarregar a página. Na Expedição Pixel, o validador prova que existe uma rota com as entradas simuladas, mas não que todo trecho seja confortável de jogar, e os inimigos não entram no grafo; a memória do heap só aparece em navegadores que expõem `performance.memory`. No Xadrez, a força do motor é modesta (sem livro de aberturas, tabelas de finais, extensões de busca ou poda nula) e os nomes dos níveis não correspondem a ratings Elo; a posição morta é detectada só por material insuficiente (bloqueios de peões não são reconhecidos); cancelar uma busca encerra e recria o Web Worker, o que descarta a tabela de transposição; desfazer um lance não devolve o tempo gasto no relógio; o PGN importado é só a primeira partida do arquivo, sem as tags de relógio (`%clk`). Os jogos com IA, a Expedição Pixel e o Xadrez não foram testados em aparelhos físicos, só em emulação de celular no Playwright.
- **Antes da inicialização:** o HTML pré-renderizado é exibido antes do JavaScript, mas os botões só respondem depois que o Angular inicia (poucas centenas de milissegundos em conexões comuns).

---

## Informações a confirmar

- **16 anos de experiência:** as experiências listadas começam em 09/2014 (cerca de 12 anos). Os anos anteriores (por exemplo, desde o Tecnólogo de 2007) poderiam ser detalhados em `experience.ts`.
- **Competências sem comprovação nos dados**, por isso fora do currículo: Microfrontends, API Gateway, Caffeine, Google Cloud (Pub/Sub, Storage, GCP) e Code Review. Se forem usadas profissionalmente, inclua-as em `skills.ts` e na experiência correspondente.
- **LogLens:** não foi encontrado repositório com esse nome. O **TraceFlow** (análise de logs) foi incluído no lugar.
- **Flowable:** aparece apenas como tecnologia de projetos autorais (FlowableLab e ProposalFlow), já que foi retirado das experiências profissionais.
- **Formação:** a instituição do Tecnólogo segue o PDF (FATEC-PB, 2007); o site anterior indicava "Uniespe". A Licenciatura em Matemática (UFCG) não tem ano informado.
- **Credenciais digitais:** os links de validação (Credly, Oracle CertView, Microsoft Learn) podem ser adicionados em `credentialUrl`.
- **Versões de Java e Angular nos empregos:** os dados indicam as versões usadas nos projetos autorais (Java 21/25, Spring Boot 3.5/4, Angular 20–22), mas não as usadas em cada empresa.

---

## Publicação

O build de produção é gerado em `docs/` e publicado pelo GitHub Pages a partir do branch `master`. O arquivo `src/CNAME` é copiado para o build, mantendo o domínio próprio.

```bash
npm run build
git add -A && git commit -m "Atualiza currículo" && git push
```

---

**Joshua Maia Rodrigues** · Brasília – DF, Brasil · [LinkedIn](https://www.linkedin.com/in/joshuamaia/) · [GitHub](https://github.com/joshuamaia) · [joshuamr.com.br](https://joshuamr.com.br)
