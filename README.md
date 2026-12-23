# Joshua Maia Rodrigues · Currículo e portfólio

Currículo profissional e portfólio de **Joshua Maia Rodrigues** — Tech Lead, Arquiteto de Software e Desenvolvedor Full Stack Sênior com 16 anos de experiência em Java, Spring Boot, Angular, microsserviços e arquitetura orientada a eventos.

**Site:** [joshuamr.com.br](https://joshuamr.com.br) · versão em inglês: [joshuamr.com.br/?lang=en](https://joshuamr.com.br/?lang=en)

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Dev Playground](#dev-playground)
3. [Engineering Playground](#engineering-playground)
4. [AI Playground](#ai-playground)
5. [Arquitetura](#arquitetura)
6. [Tecnologias](#tecnologias)
7. [Estrutura de diretórios](#estrutura-de-diretórios)
8. [Instalação e execução](#instalação-e-execução)
9. [Como atualizar o currículo](#como-atualizar-o-currículo)
10. [Geração do PDF](#geração-do-pdf)
11. [Acessibilidade](#acessibilidade)
12. [Temas](#temas)
13. [Internacionalização](#internacionalização)
14. [SEO e dados estruturados](#seo-e-dados-estruturados)
15. [Segurança e privacidade](#segurança-e-privacidade)
16. [Testes](#testes)
17. [Resultados obtidos](#resultados-obtidos)
18. [Limitações conhecidas](#limitações-conhecidas)
19. [Informações a confirmar](#informações-a-confirmar)
20. [Publicação](#publicação)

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
| **Engineering Playground** (`/engineering-playground`) | Doze laboratórios no navegador: algoritmos, arquitetura, SQL com SQLite em WebAssembly, estruturas de dados, terminal do currículo, desafios de system design, concorrência, padrões de projeto, depuração de incidentes, processos BPMN, segurança web e performance ([detalhes](#engineering-playground)) |
| **AI Playground** (`/ai-playground`) | Seis laboratórios de Inteligência Artificial com processamento local e sem APIs: tokenização BPE real, embeddings TF-IDF e similaridade, pipeline RAG, temperatura e amostragem, agente com máquina de estados e janela de contexto ([detalhes](#ai-playground)) |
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

## Engineering Playground

*Laboratórios interativos de engenharia de software que rodam inteiramente no navegador.*

Seção em `/engineering-playground` (item **Engineering Playground** do menu) com doze laboratórios carregados sob demanda. Não há backend, BFF, banco de dados externo, API externa, autenticação nem serviço em nuvem: o site continua 100% estático no GitHub Pages. Cada laboratório tem instruções, conceitos técnicos, um quadro **"Real × simulado"**, trechos reais do código-fonte (extraídos por `scripts/generate-snippets.mjs`), textos em português e inglês, temas claro, escuro e de alto contraste, teclado e leitores de tela, e voltas para o hub e para o currículo.

![Hub do Engineering Playground com os doze laboratórios](readme/engineering/home.png)

| Laboratório | Rota | O que faz |
|---|---|---|
| **Algorithm Lab** | `/engineering-playground/algorithms` | Bubble, Selection, Insertion, Merge, Quick e Heap Sort; busca linear e binária; BFS, DFS, Dijkstra e A* numa grade com obstáculos, pesos e labirinto gerado. Executar, pausar, continuar, passo a passo, velocidade, tamanho e dados aleatórios. Mostra complexidade, comparações, trocas/escritas, nós visitados, pseudocódigo e o **tempo do algoritmo medido separado do tempo de animação** |
| **Architecture Lab** | `/engineering-playground/architecture` | Simulação educacional de eventos discretos com 8 cenários: monólito, microsserviços com BFF e API Gateway, load balancer, Circuit Breaker, arquitetura orientada a eventos, cache aside, retry com backoff exponencial e escalabilidade horizontal. Tráfego animado, parâmetros ajustáveis, falhas provocadas, métricas, gráficos e log de eventos |
| **SQL Playground** | `/engineering-playground/sql` | SQLite real (sql.js/WebAssembly) num Web Worker, com uma base fictícia de e-commerce (7 tabelas com PK/FK), explorador de esquema, editor com destaque de sintaxe, 24 exemplos, 16 desafios validados pelo resultado, histórico e cancelamento de consultas longas |
| **Data Structure Lab** | `/engineering-playground/data-structures` | Vetor, pilha, fila, fila circular, listas simples e dupla, BST, min-heap, max-heap, tabela hash e grafo. Inserir, remover, buscar, atualizar, percorrer (pré, em, pós-ordem e por nível; BFS/DFS no grafo), limpar e gerar aleatório, com ponteiros, índices, raiz, folhas, colisões e reorganização do heap |
| **Dev Terminal** | `/engineering-playground/terminal` | O currículo como linha de comando: `help`, `about`, `experience`, `skills`, `projects`, `resume` e outros, com histórico por setas, autocompletar com Tab, sugestões para comandos digitados errado, efeito de digitação e atalhos para celular. Os dados vêm de `src/app/data` |
| **System Design Challenge** | `/engineering-playground/challenges` | 60 questões originais (20 básicas, 20 intermediárias e 20 avançadas) em 15 categorias, cada uma com explicação e o motivo de cada alternativa errada. Modos Rápido, Por categoria, Arquitetura e Especialista (com tempo), pontuação, sequências, conquistas e estatísticas locais |
| **Concurrency Lab** | `/engineering-playground/concurrency` | 12 cenários executados por um escalonador próprio: race condition, deadlock, starvation, livelock, mutex, semáforo, produtor-consumidor, leitores e escritores, thread pool, operações atômicas, sequencial × paralelo e bloqueio otimista × pessimista. Linha do tempo, grafo de espera, métricas, comparação de estratégias e uma medição **real** com Web Workers |
| **Design Patterns Lab** | `/engineering-playground/design-patterns` | 30 padrões (criacionais, estruturais, comportamentais e arquiteturais ou distribuídos, como Saga, CQRS, Outbox e Circuit Breaker) com problema, versão sem e com o padrão, demonstração executável e código em TypeScript e Java |
| **Debugging Lab** | `/engineering-playground/debugging` | 20 incidentes **fictícios** em três níveis. Métricas, logs, traces, recursos e mudanças para investigar, hipóteses para avaliar, correção para aplicar e um post-mortem para baixar |
| **Workflow Lab** | `/engineering-playground/workflow` | Editor BPMN (bpmn-js) e motor de simulação próprio: tokens, gateways, temporizadores, tarefas humanas, filas, falhas e distribuição entre analistas. 8 processos fictícios, importação e exportação de BPMN XML |
| **Security Lab** | `/engineering-playground/security` | 10 módulos: JWT, RBAC, OAuth 2.0, PKCE, CORS, hash, criptografia AES-GCM, assinatura digital, XSS e senhas. A criptografia é real (Web Crypto API) |
| **Performance Lab** | `/engineering-playground/performance` | 12 comparações medidas na hora, no dispositivo do visitante: Array × Map, busca linear × binária, thread principal × workers, virtual scroll, `track`, OnPush, debounce e outras, com estatística e histórico local |

Os seis laboratórios mais novos têm uma **demonstração rápida**: um clique executa as ações reais do laboratório em menos de um minuto, com destaques, legenda, pausa e interrupção.

### Algorithm Lab e Data Structure Lab

As animações **reproduzem a execução real**: o algoritmo roda uma vez, registra cada comparação, troca ou visita como um quadro, e o reprodutor (`shared/step-player.ts`) só percorre os quadros. O tempo do algoritmo é a média de várias execuções reais sem animação nem registro de quadros. BFS e DFS são as mesmas funções (`algorithm-lab/graph-core.ts`) no Algorithm Lab, no grafo do Data Structure Lab e na rota do tráfego animado do Architecture Lab.

![Data Structure Lab: max-heap desenhado como árvore e como vetor](readme/engineering/data-structures.png)

### SQL Playground

- **Motor:** [sql.js](https://github.com/sql-js/sql.js) 1.17 (SQLite compilado para WebAssembly, licença MIT). O `.wasm` (688 KB; 337 KB com gzip) é copiado para `assets/sqljs/` no build e servido pelo próprio site. **Não há CDN**, e ele só é baixado quando o laboratório abre.
- **Web Worker:** todas as consultas rodam fora da thread da interface. Uma consulta síncrona não pode ser interrompida por mensagem, então **cancelar** (botão ou prazo de 5 s) encerra o worker com `terminate()` e cria outro; o banco volta ao estado inicial, e a interface avisa.
- **Banco fictício:** `customers`, `orders`, `order_items`, `products`, `categories` (com hierarquia), `inventory` e `payments`, com chaves estrangeiras ativas e restrições `CHECK`. Os dados são gerados por uma semente fixa, com lacunas intencionais (clientes sem pedidos, produtos nunca vendidos, pagamentos recusados) e e-mails no domínio reservado `example.com`.
- **Desafios:** a verificação cria duas cópias intactas do banco, executa a consulta do usuário e a solução, e compara quantidade de colunas, linhas e valores (tolerância de 2 casas decimais). Nomes de colunas não importam, e a ordem só conta quando o enunciado pede `ORDER BY`. Cada desafio tem dica, resultado esperado e solução comentada.
- **Limites:** até 500 linhas exibidas por resultado (a contagem continua até 100.000), scripts de até 20.000 caracteres. O dialeto é informado na tela: **SQLite**.

![SQL Playground com explorador de tabelas, editor e resultado](readme/engineering/sql.png)

### Architecture Lab

O modelo é uma **simulação de eventos discretos** (`sim.engine.ts`): um heap de eventos ordenado pelo tempo simulado, com chegadas de Poisson, tempos de serviço log-normais (cauda longa), estações com N instâncias × C atendimentos e fila própria, balanceamento (round-robin, least connections, aleatório), timeout do cliente, rejeição por fila cheia, retry com backoff exponencial e jitter, Circuit Breaker com janela deslizante e estado meio-aberto, cache LRU com TTL e chaves Zipf, mensageria assíncrona e autoescala com aquecimento e drenagem. Vazão, percentis (p50/p95/p99), taxa de falha, acerto de cache, backlog e tentativas por segundo são **calculados a partir das conclusões registradas** na janela dos últimos 5 s simulados. Cada ponto animado é uma requisição da simulação.

A página exibe o aviso **"Simulação educacional"**: não existem servidores, rede ou banco de dados reais, e os números ilustram tendências, não medições de produtos. A simulação é determinística (semente fixa) e os testes verificam os efeitos esperados de cada padrão (por exemplo, least connections reduz o p95 com um nó degradado, o Circuit Breaker troca timeouts por fallback rápido e os microsserviços isolam a falha do pagamento).

![Architecture Lab: cenário de microsserviços com métricas e gráficos](readme/engineering/architecture.png)

### Concurrency Lab

Cada cenário é escrito como funções geradoras que pedem recursos (travas, permissões, filas) a um escalonador determinístico (`kernel.ts`). Ele decide quem executa a cada tique, detecta ciclos de espera (deadlock) e registra a linha do tempo. A semente fixa permite repetir a mesma intercalação, e desligar a proteção mostra o erro que ela evita. O código Java exibido é a versão equivalente para estudo: **ele não é executado no navegador**.

O painel de paralelismo real conta números primos em Web Workers e mede o ganho no dispositivo. O exemplo com `SharedArrayBuffer` e `Atomics` só roda em páginas isoladas (COOP/COEP), cabeçalhos que o GitHub Pages não permite configurar; nesse caso, a tela informa que o recurso não está disponível.

![Concurrency Lab: linha do tempo das tarefas e resultado](readme/engineering/concurrency.png)

### Design Patterns Lab

Cada demonstração executa a implementação do padrão em TypeScript e mostra os eventos produzidos por ela. Os trechos exibidos são extraídos do próprio código-fonte; a versão em Java é um exemplo equivalente, que não é executado.

![Design Patterns Lab: padrão com demonstração e código](readme/engineering/design-patterns.png)

### Debugging Lab

**Todos os incidentes são fictícios**: empresas, serviços, logs, métricas e horários foram criados para o laboratório e não reproduzem sistemas nem dados de nenhum empregador. As ações só são liberadas depois de avaliar ao menos uma hipótese, e a pontuação considera evidências consultadas, hipóteses erradas, dicas e correções sem efeito.

![Debugging Lab: investigação de um incidente](readme/engineering/debugging.png)

### Workflow Lab

- **Editor:** [bpmn-js](https://github.com/bpmn-io/bpmn-js) 18, baixado só ao abrir o laboratório. O visualizador e o editor são chunks separados, e a marca bpmn.io permanece visível, como a licença exige. O painel de propriedades permite adicionar, conectar, alterar e remover elementos sem arrastar, inclusive pelo teclado.
- **Motor próprio** (`engine.ts`), separado da tela: executa um evento por vez (token, serviço, temporizador ou analista), com relógio simulado e semente fixa. Há limites de 20 instâncias, 400 passos e 40 tokens por instância, então um ciclo sem saída termina com falha em vez de travar.
- **Subconjunto do BPMN 2.0:** Start e End sem gatilho, User, Manual, Service e Script Task, Exclusive e Parallel Gateway, Intermediate Timer (só duração ISO 8601), Sequence Flow, pool e raias. **Não é um motor BPMN completo:** subprocessos, eventos de borda, mensagens, sinais, erros, gateways inclusivos e baseados em evento, multi-instância e fluxos de mensagem não são executados. Quando aparecem num arquivo importado, continuam no diagrama e são apontados na validação.
- **Service Tasks** só executam comportamentos predefinidos de uma lista. Condições e atribuições passam por um interpretador próprio, sem `eval`, sem acesso a propriedades e sem chamadas de função.
- **Importação:** até 300 KB, 80 elementos e 160 fluxos. DTD, entidades, instruções de processamento, HTML ou SVG embutidos e cores com `url()` são recusados. O conteúdo de `<script>` nunca é executado.
- **Distribuição de tarefas** entre seis analistas fictícios: Round Robin, menos pendências, especialidade ou prioridade.

![Workflow Lab: processo em execução com tokens e tarefas](readme/engineering/workflow.png)

### Security Lab

Hash, AES-GCM, PBKDF2, HMAC, ECDSA e PKCE usam a **Web Crypto API**, que exige contexto seguro (HTTPS ou `localhost`). Sem ela, os módulos que dependem de criptografia mostram um aviso. As chaves são geradas na hora, ficam só na memória e nunca são salvas.

**Limitações dos cenários:** o servidor de autorização, a API e os ataques são simulações locais, sem rede. O módulo de CORS aplica as regras do navegador a uma requisição descrita na tela; não faz requisições. No módulo de XSS, o conteúdo malicioso é exibido como texto e o exemplo vulnerável não é inserido na página. O medidor de senhas é uma estimativa e não consulta listas de vazamentos: não use senhas reais.

![Security Lab: JWT assinado e verificado](readme/engineering/security.png)

### Performance Lab: metodologia

- Os tempos vêm de `performance.now()`. O preparo (gerar dados, montar índices, criar workers) é medido à parte e fica fora da comparação.
- Três rodadas de aquecimento são descartadas e servem para calibrar quantas execuções cada amostra precisa para somar um tempo mensurável. No experimento de eventos, a contagem substitui o tempo.
- As versões recebem os mesmos dados, alternam a ordem a cada rodada e precisam chegar ao mesmo resultado; se não chegarem, a medição é invalidada na tela.
- São exibidos mediana, média, p95, total, operações por segundo, variação e diferença percentual. A comparação com workers inclui o custo de enviar os dados, e a criação deles aparece separada.
- Long Tasks vêm do `PerformanceObserver`; onde a API não existe (Firefox e Safari), a tela informa isso em vez de mostrar um número. Quadros perdidos são uma estimativa pelo intervalo entre quadros.
- **Memória não é medida**, porque a API confiável exige página isolada.
- **Os resultados valem só para aquele dispositivo e momento.** Outras abas, bateria, processador e versão do navegador mudam os números.

![Performance Lab: resultado de uma comparação](readme/engineering/performance.png)

### Real × simulado

| Laboratório | Real | Simulado |
|---|---|---|
| Algorithm Lab | Os algoritmos, as contagens e o tempo de execução medido no navegador | Nada; a animação só reproduz os passos registrados |
| Data Structure Lab | As estruturas e operações em TypeScript | Nada; os limites de tamanho existem só para caber na tela |
| SQL Playground | O motor SQLite, o planejador, as chaves estrangeiras e as funções de janela | Os dados (fictícios) |
| Architecture Lab | O modelo de filas e os algoritmos de resiliência | Todo o sistema distribuído (servidores, rede, bancos) |
| Dev Terminal | Os dados do currículo e os links | O terminal: não há shell nem execução de comandos do sistema; a entrada passa por uma tabela fixa de comandos, sem `eval` |
| System Design Challenge | Questões, pontuação e estatísticas | Nada |
| Concurrency Lab | O escalonador, a detecção de deadlock e a medição com Web Workers | As threads, as travas e o tempo dos 12 cenários |
| Design Patterns Lab | As implementações em TypeScript que rodam nas demonstrações | Serviços externos, falhas e latências; o código Java não é executado |
| Debugging Lab | As regras de investigação e pontuação | Todos os incidentes, sistemas, métricas e logs |
| Workflow Lab | O editor, o arquivo BPMN, os tokens, as condições e as filas | O tempo, os analistas e as Service Tasks |
| Security Lab | A criptografia e as validações de JWT, PKCE, RBAC e CORS | Servidores, usuários e ataques |
| Performance Lab | Todas as medições | Nada; só os dados processados são gerados |

### Persistência local

Preferências e progresso ficam no `localStorage` com o prefixo `engPlayground:v1` (aba escolhida, histórico do terminal, estatísticas e conquistas dos desafios, editor, histórico e desafios resolvidos do SQL, cenário e velocidade da arquitetura, configuração e histórico de benchmarks, progresso nos incidentes, preferências dos laboratórios novos). No Workflow Lab, salvar um modelo BPMN é opcional (até 5). **Não são salvos** senhas, tokens, chaves nem textos digitados no Security Lab. Os valores são validados ao ler, e o site continua funcionando se o armazenamento estiver bloqueado ou cheio, com aviso quando não for possível salvar. O hub tem o botão **"Apagar dados salvos"** e alguns laboratórios têm limpeza própria. Nada é enviado a servidores. O banco do SQL Playground vive só na memória, e recarregar a página o restaura.

### Organização do código

```
src/app/engineering-playground/
├── engineering.routes.ts     # Rotas lazy (hub + 12 laboratórios)
├── labs.catalog.ts           # Nome, descrição, conceitos e complexidade de cada laboratório (cards)
├── engineering-strings.ts    # Textos comuns (pt/en)
├── pages/                    # Hub (cards e limpeza de dados)
├── shared/                   # LabPage (layout, guia, real × simulado, código), StepPlayer, controles,
│                             # QuickDemo (demonstração rápida), LabStorageService (localStorage validado), ícones e trechos de código
└── labs/
    ├── algorithm-lab/        # sorting, search, graph-core (BFS/DFS), grid (Dijkstra/A*, labirinto)
    ├── data-structures/      # linear, linked-list, bst, heap, hash-table, graph-ds + views SVG
    ├── sql-playground/       # sql.seed, sql.engine, sql.worker, sql.client, exercícios, editor
    ├── architecture-lab/     # sim.engine, sim.parts (breaker, LRU, Zipf), scenarios, diagrama, gráficos
    ├── dev-terminal/         # terminal.engine (tokenizador, histórico, autocompletar, despacho)
    ├── system-design/        # 60 questões, quiz.engine, quiz.stats (conquistas)
    ├── concurrency-lab/      # kernel (escalonador), 12 cenários, worker de paralelismo, linha do tempo
    ├── design-patterns-lab/  # 30 implementações, demonstrações, Java equivalente
    ├── debugging-lab/        # incident.engine (regras e pontuação), 20 incidentes, post-mortem
    ├── workflow-lab/         # parser e gerador de BPMN, expressões, validação, engine, distribuição, editor
    ├── security-lab/         # crypto.core, jwt, rbac, cors, oauth, password, xss e modules/ (telas)
    └── performance-lab/      # stats, runner (aquecimento e amostras), 12 experimentos, worker
```

Componentes standalone com Signals e `OnPush`, tipagem estrita sem `any`, nenhuma manipulação direta do DOM na interface (as exceções são os experimentos de DOM do Performance Lab, que é o que eles medem, e o adaptador do bpmn-js) e limpeza de timers e `requestAnimationFrame` ao sair da página. A pré-renderização gera o HTML de cada rota; o worker do SQL e o laço da simulação só começam no navegador.

---

## AI Playground

*Conceitos de Inteligência Artificial explicados com algoritmos que rodam de verdade no navegador.*

Seção em `/ai-playground` (item **AI Playground** do menu, com ícone de cérebro) com seis laboratórios carregados sob demanda. **Não há chamada a APIs de IA, chave, custo nem download de modelo**: todo o processamento acontece no navegador do visitante, e o site continua estático no GitHub Pages. O hub mostra os indicadores **"Processamento local"** e **"Sem custos com APIs"**, e cada card traz ícone, descrição curta, conceitos, complexidade e um selo do que é real e do que é simulado.

![Hub do AI Playground com os seis laboratórios](readme/ai/home.png)

| Laboratório | Rota | O que faz |
|---|---|---|
| **Tokenization Lab** | `/ai-playground/tokenization` | Tokenização BPE real com o vocabulário **cl100k_base** (biblioteca gpt-tokenizer), num Web Worker: tokens coloridos, IDs, bytes UTF-8 em hexadecimal, mapeamento cursor do texto ↔ token, exibição de espaços, exemplos (código, emoji, acentos, números) e comparação **português × inglês** da mesma frase |
| **Embedding & Similarity Lab** | `/ai-playground/embeddings` | Vetores **TF-IDF** de 2 a 8 frases, **similaridade de cosseno** real, matriz de similaridade, detalhe de um par (fórmula e pesos dos termos em comum), ranking e projeção 2D por **PCA** |
| **RAG Lab** | `/ai-playground/rag` | Pipeline completo e animado: documentos fictícios editáveis, **chunking** com tamanho e sobreposição ajustáveis, vetorização, índice invertido, recuperação **Top-K** por cosseno, contexto **"hipoteticamente enviado ao LLM"** com contagem de tokens, resposta **extrativa** e fontes |
| **Temperature & Sampling Lab** | `/ai-playground/sampling` | Logits predefinidos para três cenários, **softmax com temperatura**, filtros **Top-K** e **Top-P**, entropia, amostragem repetida com semente, histograma comparado à probabilidade esperada e tabela de configurações (greedy, preciso, equilibrado, criativo, limitado) |
| **AI Agent Lab** | `/ai-playground/agent` | Agente como **máquina de estados** (objetivo → planejamento → seleção → execução → observação → avaliação), com planejamento por regras, 4 cenários e 4 ferramentas (busca, calculadora, análise de documento e consulta a dados), falhas simuladas, retentativas, limite de iterações, modos automático e passo a passo, log e métricas |
| **Context Window Lab** | `/ai-playground/context-window` | Conversa e documentos fictícios contados com o tokenizador local, capacidade de 256 a 4.096 tokens, reserva para a resposta, alertas de ocupação, estouro, estratégias (remover as mais antigas, priorizar as importantes, compactar), fatos perdidos e comparação entre capacidades |

Cada laboratório tem as seções **como usar**, **o que é**, **como funciona**, **onde é usado**, **qual problema resolve**, **uso corporativo**, **algoritmos**, **limitações**, **demonstração × produção** e trechos reais do código-fonte (extraídos por `scripts/generate-snippets.mjs`).

### Tokenization Lab

O tokenizador é o BPE **cl100k_base**, o vocabulário de 100 mil tokens usado pelos modelos GPT-3.5 e GPT-4, implementado pela biblioteca [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) (MIT). O nome do vocabulário aparece na tela. O vocabulário vem dentro do próprio bundle (nenhum arquivo é baixado de outro domínio) e roda num **Web Worker**, então digitar não trava a interface; sem Workers, o mesmo código roda num chunk carregado sob demanda. Tokens especiais (como `<|endoftext|>`) são tratados como texto comum. Como um emoji ou letra acentuada pode ser dividido em mais de um token, tokens com bytes UTF-8 incompletos são agrupados para exibição, e o detalhe mostra os IDs e bytes de cada parte. Limite: 4.000 caracteres na tela (20.000 no worker).

![Tokenization Lab: tokens coloridos e comparação português × inglês](readme/ai/tokenization.png)

### Embedding & Similarity Lab

Os vetores são **TF-IDF** (idf suavizado), calculados sobre as próprias frases, sem acentos e sem *stopwords* em português e inglês. A similaridade é o cosseno real entre esses vetores, e a projeção 2D é uma PCA calculada pela decomposição da matriz de Gram (método de Jacobi). A tela avisa que a representação é **lexical**: frases com o mesmo sentido e palavras diferentes ("carro" e "automóvel") ficam distantes, o que um embedding neural resolveria.

![Embedding & Similarity Lab: matriz de similaridade e projeção 2D](readme/ai/embeddings.png)

### RAG Lab

A base tem cinco documentos de uma empresa **fictícia** (férias, incidentes, deploy, senhas e reembolso), que podem ser editados, removidos, restaurados ou complementados (até 12 documentos de 20.000 caracteres). Chunking, vetorização TF-IDF, índice invertido e recuperação são reais; o ranking usa só os chunks que têm algum termo da pergunta, e uma pergunta fora do tema não recupera nada. A etapa de geração **não usa um LLM**: o prompt montado é exibido como seria enviado, e a resposta é **extrativa** (as frases completas mais relevantes dos chunks recuperados), identificada assim na tela, com as fontes citadas.

![RAG Lab: pipeline, chunks recuperados e resposta com fontes](readme/ai/rag.png)

### Temperature & Sampling Lab

Os logits são **simulados** (valores fixos escritos para cada cenário, e não saídas de um modelo); a partir deles, tudo é calculado: softmax com temperatura, Top-K, Top-P (núcleo), renormalização, entropia e amostragem pela função de distribuição acumulada com gerador de semente fixa. A tabela mostra a probabilidade original e a final de cada token e por que ele foi removido. A temperatura 0 é tratada como escolha determinística (greedy).

![Temperature & Sampling Lab: probabilidades e histograma de amostras](readme/ai/sampling.png)

### AI Agent Lab

O agente **não usa um LLM**: o plano é escolhido por regras de palavras-chave sobre o objetivo, e cada passo chama uma ferramenta real em TypeScript (busca TF-IDF em artigos fictícios, calculadora com o interpretador seguro de expressões do Workflow Lab, sem `eval`, extração de valores e percentuais de um contrato fictício e consultas a tabelas fictícias). Falhas são sorteadas com semente fixa conforme a taxa configurada, ou forçadas ao marcar uma ferramenta como indisponível; o agente tenta de novo até o limite e encerra com falha ao estourar o limite de iterações. O motor (`step`) é uma função pura, testada sem a interface.

![AI Agent Lab: ciclo do agente, log e métricas](readme/ai/agent.png)

### Context Window Lab

Mensagens e documentos de um projeto **fictício** são contados com o mesmo tokenizador cl100k_base, com um acréscimo fixo de 4 tokens por mensagem (estimativa do formato de chat, informada na tela). A mensagem de sistema e a última mensagem nunca saem. As estratégias são: remover as mais antigas, manter primeiro as marcadas como importantes e compactar, que troca as mensagens antigas por um resumo **extrativo** (a primeira frase de cada uma) em vez de um resumo gerado. A tela mostra o que coube, o que saiu, quais fatos da conversa se perderam e como cada capacidade se compara.

![Context Window Lab: ocupação da janela e estratégias](readme/ai/context-window.png)

### Real × simulado (AI Playground)

| Laboratório | Real | Simulado |
|---|---|---|
| Tokenization Lab | O tokenizador BPE cl100k_base, os IDs e os bytes | Nada |
| Embedding & Similarity Lab | TF-IDF, cosseno, matriz e PCA | A representação é lexical, não um embedding neural |
| RAG Lab | Chunking, vetorização, índice, recuperação Top-K, montagem do prompt e contagem de tokens | A geração: a resposta é extrativa, sem LLM; os documentos são fictícios |
| Temperature & Sampling Lab | Softmax, temperatura, Top-K, Top-P, entropia e amostragem | Os logits, escritos à mão |
| AI Agent Lab | A máquina de estados, as ferramentas, as retentativas e os limites | O planejamento (regras, sem LLM), as falhas e os dados |
| Context Window Lab | A contagem de tokens e as estratégias de corte | O acréscimo por mensagem (estimativa) e o resumo (extrativo, sem LLM) |

### Privacidade e processamento local

Nenhum texto digitado sai do navegador: não há `fetch` nem chamadas a serviços nos laboratórios, e o teste e2e falha se alguma página do AI Playground fizer uma requisição a outro domínio. Nada é salvo no `localStorage`. As entradas são validadas e limitadas (tamanho de texto, quantidade de frases, documentos e mensagens), e todo o conteúdo é exibido pela interpolação do Angular, sem `innerHTML`. Todos os exemplos usam dados fictícios.

### Organização do código

```
src/app/ai-playground/
├── ai.routes.ts              # Rotas lazy (hub + 6 laboratórios)
├── ai-labs.catalog.ts        # Registro central: nome, descrição, conceitos, complexidade e real × simulado
├── ai-lab.model.ts           # Tipos do catálogo e do conteúdo educacional
├── ai-strings.ts             # Textos comuns (pt/en)
├── pages/                    # Hub
├── core/                     # Algoritmos compartilhados: text (termos, stopwords), vector (TF-IDF, cosseno, PCA),
│                             # chunking, sampling (softmax, filtros, amostragem), tokenizer (worker, serviço, núcleo)
├── shared/                   # AiLabPage (layout e seções educacionais), ícones, asyncValue, utilitários de teste
└── labs/
    ├── tokenization-lab/     # Tokens, mapeamento texto ↔ token, comparação pt × en
    ├── embedding-lab/        # embedding.engine (espaço vetorial e pontos 2D)
    ├── rag-lab/              # rag.engine (índice, recuperação, prompt, resposta extrativa)
    ├── sampling-lab/         # Cenários e configurações
    ├── agent-lab/            # agent.engine (máquina de estados), agent.tools, agent.scenarios
    └── context-lab/          # context.engine (estratégias de corte e fatos perdidos)
```

Para incluir um laboratório: acrescente o id em `AiLabId`, a entrada em `AI_LABS` e o carregador em `AI_LAB_LOADERS`. Rota, card, título da página, sitemap e pré-renderização saem desse registro. Algoritmos ficam separados da interface (funções puras em `core/` e nos `*.engine.ts`), e os componentes são standalone, com Signals e `OnPush`. Com `prefers-reduced-motion`, as animações do RAG e do agente vão direto ao resultado.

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
| Engineering Playground | SVG, Web Worker, sql.js (SQLite em WebAssembly, carregado só na rota do SQL), bpmn-js (editor BPMN, carregado só no Workflow Lab), Web Crypto API, PerformanceObserver, simulação de eventos discretos em TypeScript |
| AI Playground | gpt-tokenizer (BPE cl100k_base, num Web Worker, carregado só nos laboratórios que contam tokens), SVG, TF-IDF, PCA e softmax implementados em TypeScript |
| Testes | Jasmine + Karma (unitários), Playwright + axe-core (e2e e acessibilidade), Lighthouse |
| Build e publicação | @angular/build (esbuild), scripts Node (geração estática e pré-renderização), GitHub Pages |

Dependências adicionadas: `@playwright/test` e `@axe-core/playwright` (somente desenvolvimento, para os testes de acessibilidade). Para o Dev Playground: `three` (produção, carregada só na rota do cubo) e `@types/three` (desenvolvimento). Para o Engineering Playground: `sql.js` (produção, MIT), porque o SQL Playground precisa executar SQL de verdade no navegador, e o SQLite oficial compilado para WebAssembly é a forma de fazer isso sem servidor. Ele fica num chunk *lazy* (worker de 21 KB com gzip + `.wasm` de 337 KB com gzip), baixado só na rota do SQL. A tipagem usada está declarada em `src/sql-js.d.ts`, sem dependência de `@types`. Também para o Engineering Playground: `bpmn-js` (produção), porque editar diagramas BPMN com regras de conexão, desfazer, posições e XML compatível não se justifica do zero. Ele é baixado só no Workflow Lab (cerca de 92 KB com gzip no editor), com folha de estilos e fonte servidas pelo próprio site. A licença exige manter visível a marca bpmn.io. Os outros cinco laboratórios novos não adicionaram dependências. Para o AI Playground: `gpt-tokenizer` 4.1 (produção, MIT), porque o Tokenization Lab precisa de um tokenizador **real**, igual ao dos modelos, e implementar BPE com o vocabulário de 100 mil tokens do zero não faria sentido. Ele roda inteiramente no navegador, sem rede. O vocabulário fica no Web Worker do tokenizador (1,05 MB; cerca de 374 KB com gzip), baixado só ao abrir o Tokenization, o RAG ou o Context Window Lab; o hub e os outros três laboratórios não o carregam. Nenhuma versão existente (Angular ou outras) foi alterada.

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
│   ├── engineering-playground/  # Engineering Playground: hub, shared/ e labs/<laboratório>/
│   ├── ai-playground/        # AI Playground: catálogo, hub, core/ (algoritmos), shared/ e labs/<laboratório>/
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
- **Engineering Playground:** todo texto visível (cards, guias, instruções, 60 questões, exemplos e desafios de SQL, cenários, incidentes, padrões, processos BPMN de exemplo, experimentos, comandos do terminal) existe em português e inglês, em dicionários `Record<Lang, …>` tipados por laboratório. Trocar o idioma não reinicia a simulação, a consulta ou o quiz. No Workflow Lab, um processo em execução ou já editado mantém o idioma em que foi aberto. Ficam no original os termos técnicos consagrados (round-robin, cache aside, Circuit Breaker) e as palavras-chave de SQL.
- **AI Playground:** cards, conteúdo educacional, exemplos, documentos, cenários do agente, conversas e mensagens de status existem em português e inglês. Os campos editáveis (texto a tokenizar, pergunta do RAG e objetivo do agente) não são traduzidos ao trocar o idioma, para não apagar o que foi digitado. Percentuais e números seguem o formato do idioma. Termos consagrados (token, embedding, Top-K, Top-P, RAG) ficam no original.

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
- Fontes, worker do pdf.js e WebAssembly do SQLite servidos pelo próprio site (sem Google Fonts, jsDelivr ou outra CDN), sem analytics nem rastreamento. A CSP já permitia `'wasm-unsafe-eval'` e `worker-src 'self'`, então não foi afrouxada.
- O AI Playground não usa APIs de IA nem envia textos a serviços: tokenizador, vetores e algoritmos rodam no navegador, e o vocabulário do tokenizador é servido pelo próprio site.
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
- **Engineering Playground (unitários)**: algoritmos de ordenação conferidos contra `Array.sort` em entradas aleatórias, contagens de comparações e trocas, busca binária, Dijkstra e A* com o mesmo custo, labirinto sempre conexo; as 11 estruturas (invariantes de BST e heaps, colisões e redimensionamento da tabela hash, travessias, ponteiros das listas, fila circular cheia); o terminal (tokenizador, histórico, autocompletar, sugestões, comandos e dados vindos do currículo); as 60 questões (ids únicos, explicações, traduções), a pontuação, sequências e conquistas; no SQL, o banco real em WebAssembly no Karma (esquema, chaves estrangeiras, todos os exemplos e as soluções dos 16 desafios conferidas pelo comparador, truncamento de resultados), além do cliente do worker com tempo-limite, cancelamento e respostas atrasadas ignoradas; na arquitetura, cada um dos 8 cenários produz o efeito esperado (por exemplo, least connections reduz o p95, o Circuit Breaker troca timeouts por fallback, o retry aumenta o sucesso e amplifica a carga, a autoescala adiciona instâncias), além de determinismo, percentis, cache LRU e Circuit Breaker isolados. Os componentes também são testados, com o armazenamento local validado. Nos seis laboratórios novos: os 30 padrões e suas demonstrações; os 20 incidentes solucionáveis, pontuação e post-mortem; os 12 cenários de concorrência, detecção de ciclo e workers reais; criptografia conferida com vetores conhecidos, JWT adulterado recusado, RBAC, CORS, PKCE e XSS; estatística, calibração, cancelamento e os 12 experimentos executados; e, no Workflow Lab, expressões, importação e arquivos maliciosos, validação, gateways, junção, deadlock, ciclos, falhas, cancelamento, distribuição, edição com o bpmn-js real, desfazer e exportação.
- **AI Playground (unitários)**: tokenização (IDs conhecidos do cl100k_base, bytes de caracteres multibyte agrupados com o texto reconstruído, limites e entradas inválidas, serviço com o Web Worker real), TF-IDF e cosseno conferidos com o cálculo manual, Jacobi com autovalores conhecidos e PCA; chunking com sobreposição e limites; softmax que soma 1, temperatura, Top-K, Top-P, entropia e amostragem reprodutível pela semente que converge para as probabilidades; RAG (índice, recuperação, pergunta fora do tema sem resultado, resposta só com frases completas); agente (plano por regras, cada cenário concluído, falhas, retentativas, limite de iterações, determinismo pela semente, ferramenta indisponível); janela de contexto (cada estratégia respeita a capacidade, sistema e última mensagem preservados, fatos perdidos); o helper `asyncValue` (respostas atrasadas ignoradas) e os componentes dos seis laboratórios, inclusive a existência dos trechos de código citados.
- **Xadrez (unitários)**: perft de 1 a 4 meios-lances na posição inicial e nas posições de referência, Zobrist incremental igual ao recálculo em partidas aleatórias, transposições, roque, en passant, promoção, cravadas, todos os empates (inclusive reivindicação com lance anunciado e posição morta que não pode ser declarada enquanto houver mate possível), FEN inválido por tipo de erro, SAN com desambiguação, PGN com variantes e entradas inválidas, avaliação simétrica, TT (substituição e estatísticas), mate em 1 e em 2, captura de dama solta em todos os níveis exceto o aleatório, minimax e alfa-beta com o mesmo valor, aprofundamento iterativo (inclusive no minimax), orçamento de tempo, lance de reserva, regra dos 50 lances e repetição dentro da busca, árvore de decisão, comparador, análise de lances, relógio, cancelamento e Web Worker real, além do componente (lances legais, mate com estatística e partida arquivada, promoção, reivindicação, retomada, importação de PGN com confirmação, editor de posição, Modo Desenvolvedor e médias por lado no computador × computador).
- **E2E (Playwright + axe-core)** sobre o build servido como no GitHub Pages:
  - **Varredura axe** (WCAG 2.0/2.1/2.2 A e AA) em 46 páginas (incluindo o Dev Playground, os 12 jogos, o Engineering Playground, os 12 laboratórios, o AI Playground e seus 6 laboratórios) × 4 combinações (pt-BR claro, en escuro, alto contraste claro e escuro) × desktop e celular.
  - **Teclado**: atalho para o conteúdo, foco visível, diálogo modal com Escape e retorno do foco, abas com setas e menu móvel.
  - **Funcionais**: navegação, idioma e tema persistentes, preferências restauradas, PDFs, visualizador carregado sob demanda, links externos, páginas sem JavaScript, sitemap, robots e llms.txt.
  - **Responsividade**: 320 px em todas as páginas, texto em 200%, espaçamentos da WCAG 1.4.12, orientação horizontal e áreas de toque.
  - **Dev Playground**: cards e rotas diretas dos 12 jogos, indicador de Modo Desenvolvedor, "Por trás do código", jogada e reinício, troca de idioma e de tema sem reiniciar a partida, preferência salva, Sudoku pelo teclado, cubo (movimento + inverso, solução após embaralhar e recorde exibido no card), Caça no Labirinto (pausa, Modo Desenvolvedor, passo a passo, BFS/A*, camadas, idioma sem reiniciar) e Voo Neural (modo clássico, gerações com gráficos, exportação, importação válida e inválida, demonstração e modo acelerado em Web Worker), Expedição Pixel (fase 1-1 pelo teclado, pausa, Modo Desenvolvedor, passo a passo e semente do modo infinito) e Xadrez (lance por clique e por arraste, resposta do motor, comparador no Modo Desenvolvedor, PGN inválido rejeitado e PGN com variantes importado).
  - **Engineering Playground**: hub com os 12 cards e navegação de ida e volta (hub e currículo), terminal com autocompletar e histórico, resposta a uma questão de system design, ordenação real conferida pelas alturas finais das barras, busca na BST, consulta SQL executada no SQLite em WebAssembly com validação de um desafio e simulação de arquitetura gerando requisições com o aviso de simulação visível. Nos seis novos: as demonstrações rápidas do início ao fim, condição de corrida com e sem proteção, busca de padrão, hipótese avaliada num incidente, JWT adulterado recusado, benchmark com histórico após recarregar, e um processo BPMN simulado, editado, exportado e importado sem nenhuma requisição externa.
  - **AI Playground**: hub com os 6 cards, indicadores e navegação de ida e volta, título de cada página, e um fluxo por laboratório (tokens contados com o vocabulário local, alternância para IDs e comparação pt × en, detalhe do cosseno de um par, pergunta respondida com fonte no RAG, amostragem e comparação de configurações, agente executado até o fim e falhando com uma ferramenta indisponível, estouro da janela de contexto e compactação). Todos falham se houver requisição a outro domínio, erro de CSP ou erro na página.

---

## Resultados obtidos

Testes de 22/12/2026, após a inclusão do AI Playground. Lighthouse e Core Web Vitals medidos em 07/12/2026, antes do Dev Playground, sobre o build de produção servido localmente com gzip (não foram medidos de novo).

| Verificação | Resultado |
|---|---|
| Testes unitários | **778 aprovados** (eram 726 antes do AI Playground) |
| Testes e2e e de acessibilidade | **576 aprovados** (eram 492) |
| axe-core | **0 violações** graves ou críticas em 368 varreduras (46 páginas × 4 combinações × desktop e celular) |
| Perft do Xadrez (`npm run perft`) | **todas as contagens conferem** até a profundidade 5 nas seis posições de referência |
| Lighthouse desktop | Desempenho **99–100**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Lighthouse mobile (simulação de 4G lento) | Desempenho **89–91**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Core Web Vitals (laboratório) | Desktop: LCP 0,7–0,8 s, CLS 0, TBT 0 ms. Mobile: LCP 3,0–3,3 s, CLS ≤ 0,01, TBT 60–150 ms |

**Antes × depois (Lighthouse mobile, página inicial):** CSS inicial de 253 KB para 54 KB, JavaScript inicial de 705 KB para 328 KB e CLS de 0,29 para 0. Também saíram as requisições ao Google Fonts e ao jsDelivr.

**Impacto do Dev Playground no carregamento inicial:** +4 KB de JavaScript com gzip (item de menu, rota e textos); os jogos ficam em chunks próprios (11–12 KB com gzip cada, no máximo) e o Three.js só é baixado na rota do cubo. Os dois jogos com IA não alteram o JavaScript inicial: nenhum dos seus textos ou códigos entra nos chunks iniciais (verificado no build). Seus chunks *lazy* têm 23,9 KB (Caça no Labirinto) e 30,5 KB (Voo Neural) com gzip, mais 3,6 KB do Web Worker de treino, baixado só ao ativar o modo acelerado. Expedição Pixel e Xadrez somam +0,6 KB (estimativa com compressão; +2,3 KB sem compressão) ao carregamento inicial, referentes aos cards, ícones e rotas, medidos comparando o build anterior com o atual. Seus chunks *lazy* têm 54,7 KB (Expedição Pixel) e 65,8 KB (Xadrez), mais 9,1 KB do Web Worker do motor de xadrez; boa parte de cada chunk são os textos bilíngues e os trechos de código de "Por trás do código".

**Impacto do Engineering Playground:** +0,7 KB com gzip no carregamento inicial (+1,4 KB sem compressão: item de menu, rota e ícone), medido comparando os builds antes e depois. Cada laboratório é um chunk *lazy*, com gzip: System Design 44,5 KB (as 60 questões bilíngues), Architecture 29,6 KB, Data Structures 27,0 KB, SQL 25,7 KB + worker de 21,4 KB + WebAssembly do SQLite de 337 KB (688 KB sem compressão), Algorithm 18,2 KB e Terminal cerca de 16 KB. O WebAssembly só é baixado ao abrir o SQL Playground.

**Impacto dos seis novos laboratórios:** +0,2 KB com gzip (+0,6 KB sem compressão) no JavaScript inicial, medido comparando os builds antes e depois. Cada laboratório é um chunk *lazy*, com gzip: Design Patterns 61,4 KB, Debugging 50,7 KB, Workflow 41,2 KB, Security 38,8 KB, Concurrency 36,4 KB e Performance 24,6 KB. O bpmn-js (editor 91,7 KB, mais uma parte comum de cerca de 63 KB), seu CSS (6,3 KB) e a fonte de ícones (13,2 KB) só são baixados no Workflow Lab. O diretório publicado cresceu de 34,7 MB para 37,5 MB.

**Impacto do AI Playground:** +0,8 KB com gzip no carregamento inicial (+2,7 KB sem compressão: item de menu, rota, ícone e textos de SEO), medido comparando os builds antes e depois (157,3 KB → 158,1 KB com gzip). Cada laboratório é um chunk *lazy*, com cerca de (gzip): Agent 19,8 KB, Context Window 16,7 KB, RAG 16,3 KB, Embedding 11,8 KB, Tokenization 11,8 KB, Sampling 11,5 KB e o hub 3,3 KB. O Web Worker do tokenizador (com o vocabulário) tem 1,05 MB, cerca de 374 KB com gzip, e só é baixado nos laboratórios que contam tokens. A primeira versão usava a API `resource()` do Angular, que colocava cerca de 6,5 KB no chunk inicial compartilhado; ela foi trocada por um helper próprio baseado em `effect` (`asyncValue`). O diretório publicado cresceu de 37,5 MB para 40 MB, sobretudo pelo vocabulário (que aparece no worker e no chunk alternativo, usado só sem Web Workers).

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
- **Engineering Playground:** a simulação de arquitetura é um modelo didático (filas, tempos log-normais, semente fixa). Ela não mede sistemas reais, e seus números mostram tendências, não capacidade de produtos. Ela roda na thread principal (decisão de projeto: o laço avança a simulação e atualiza a tela no mesmo quadro, e não foi movido para um Web Worker). O banco do SQL Playground fica só em memória: alterações somem ao recarregar, cancelar ou estourar o tempo-limite (o worker é recriado). O dialeto é o SQLite, sem procedures armazenadas nem tipos específicos de outros bancos. O editor de SQL tem destaque de sintaxe, mas não tem autocompletar. Com `prefers-reduced-motion`, as animações passo a passo vão direto ao resultado e o tráfego animado da arquitetura não é desenhado (métricas e gráficos continuam). Não foram feitos testes em aparelhos físicos, só emulação no Playwright.
- **Laboratórios mais novos:** o Workflow Lab executa só o subconjunto do BPMN descrito acima; em telas estreitas, a paleta do bpmn-js fica oculta e a edição usa o painel de propriedades. No Concurrency Lab, a simulação usa tiques abstratos: ela mostra intercalações possíveis, não o comportamento exato da JVM ou do sistema operacional. No Security Lab, os fluxos são didáticos e não substituem bibliotecas mantidas nem uma revisão de segurança. No Performance Lab, navegadores reduzem a precisão de `performance.now()`, e diferenças pequenas podem ser só variação.
- **AI Playground:** o tokenizador é só o cl100k_base; outros modelos (Llama, Claude, Gemini, GPT-4o com o o200k_base) usam vocabulários diferentes e contam tokens de outro jeito. Os vetores são TF-IDF lexicais, não embeddings neurais, e o vocabulário é o das próprias frases. O RAG e o Context Window Lab não geram texto: a resposta e o resumo são extrativos. O agente planeja por regras e entende só os quatro cenários (um objetivo fora deles é recusado). Os logits do Sampling Lab são fixos. As capacidades do Context Window Lab (até 4.096 tokens) são pequenas de propósito, para caber na tela, e o acréscimo de 4 tokens por mensagem é uma estimativa. O primeiro uso do tokenizador leva um instante para baixar e preparar o vocabulário (mensagem "carregando" na tela). Não foram feitos testes em outros navegadores nem em aparelhos físicos.
- **Compatibilidade:** testado no Chrome (desktop e emulação de celular). Os recursos usados (Web Workers, Web Crypto, WebAssembly, `<dialog>`) existem nas versões atuais de Edge, Firefox e Safari, mas o site **não foi testado** nesses navegadores. Sem Web Workers, Web Crypto ou Long Tasks, os laboratórios avisam o que não está disponível.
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
