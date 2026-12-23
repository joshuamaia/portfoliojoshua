import{n as G$1,t as F$1}from"./chunk-C32wltt9.js";import{Dt as Qv,K as Jp,Kn as lh,Kt as Wp,L as Go,Mn as hu,Mr as yh,Nt as TD,Qt as Yc,R as Gp,S as Ew,St as Pw,Tn as gD,Xn as mD,Yn as lw,Zn as mI,ar as qc,br as vh,cr as qp,h as D,kn as gu,kr as yD,lr as rh,nt as Mp,on as _h,p as Ci,rr as pD,t as $P,w as FD,wn as fy,wr as xD,xn as dD,xr as vw,yn as ch}from"./chunk-DFDmrXhy.js";import"./main-MBD3Y5SN.js";import{t as y}from"./chunk-CJdI10yY.js";import{a as k,n as D$1,r as M,t as A}from"./chunk-Dnj-e7Ha.js";import{c as Rt$1,o as u,s as Gt$1,t as a}from"./chunk-DeG-Wbf8.js";import{t as B$1}from"./chunk-BG7Lq2rk.js";import{i as k$1,n as P$1,t as H$1}from"./chunk-Cz4_fqTm.js";import{t as j}from"./chunk-DNa5CMsX.js";import{i as x,n as h,r as w,t as f$1}from"./chunk-Beh-eWB8.js";var L={pellet:10,power:50,ghosts:[200,400,800,1600],bonus:[100,300,500,700,1e3,2e3,3e3,5e3]};var Ue={easy:{playerSpeed:6,ghostSpeed:4.4,ghostSpeedPerLevel:.15,ghostSpeedMax:5.4,frightenedFactor:.5,eatenSpeed:11,powerSeconds:9,powerReductionPerLevel:.5,powerMinSeconds:4,schedule:[{mode:`scatter`,seconds:9},{mode:`chase`,seconds:15},{mode:`scatter`,seconds:9},{mode:`chase`,seconds:15},{mode:`scatter`,seconds:7},{mode:`chase`,seconds:0}],releaseSeconds:[0,3,8,13],respawnSeconds:3,lookahead:2,wandererRadius:8,wandererChaseChance:.15},medium:{playerSpeed:6,ghostSpeed:5,ghostSpeedPerLevel:.15,ghostSpeedMax:5.8,frightenedFactor:.5,eatenSpeed:12,powerSeconds:6,powerReductionPerLevel:.5,powerMinSeconds:2.5,schedule:[{mode:`scatter`,seconds:7},{mode:`chase`,seconds:20},{mode:`scatter`,seconds:6},{mode:`chase`,seconds:20},{mode:`scatter`,seconds:5},{mode:`chase`,seconds:0}],releaseSeconds:[0,2,6,10],respawnSeconds:2,lookahead:4,wandererRadius:7,wandererChaseChance:.3},hard:{playerSpeed:6.2,ghostSpeed:5.6,ghostSpeedPerLevel:.12,ghostSpeedMax:6.1,frightenedFactor:.55,eatenSpeed:13,powerSeconds:4,powerReductionPerLevel:.4,powerMinSeconds:1.5,schedule:[{mode:`scatter`,seconds:5},{mode:`chase`,seconds:25},{mode:`scatter`,seconds:4},{mode:`chase`,seconds:0}],releaseSeconds:[0,1,4,7],respawnSeconds:1.5,lookahead:4,wandererRadius:6,wandererChaseChance:.5}};var F={readyTicks:90,dyingTicks:75,levelClearTicks:90,bonusTicks:540,inputBufferTicks:18,bonusAt:[50,120]};var U=n=>Math.round(n*60);var We={"pt-BR":{canvas:(n,e,t,s)=>`Labirinto da Ca\xE7a no Labirinto. Pontua\xE7\xE3o ${n}, ${e} vidas, fase ${t}, ${s} n\xFAcleos restantes.`,ready:`Pressione Iniciar, Enter ou uma seta para começar.`,enginePhase:{ready:`Prepare-se…`,playing:`Em jogo`,dying:`Sonda capturada!`,"level-clear":`Fase concluída!`,over:`Fim de jogo`},over:(n,e)=>`Pontua\xE7\xE3o ${n}, alcan\xE7ando a fase ${e}.`,assistedOver:`Partida assistida (velocidade alterada ou passo a passo): o resultado não conta como recorde.`,lives:`Vidas`,left:`Núcleos`,time:`Tempo`,algorithm:`Algoritmo de busca`,algorithms:{bfs:`BFS`,astar:`A*`},sound:`Som`,soundOn:`Ligado`,soundOff:`Desligado`,volume:`Volume`,devMode:`Modo Desenvolvedor`,devOn:`Ativar Modo Desenvolvedor`,devOff:`Desativar Modo Desenvolvedor`,devTitle:`Modo Desenvolvedor`,devIntro:`Visualização em tempo real das decisões da IA, medida no próprio navegador.`,execution:`Execução`,step:`Avançar 1 tick`,speed:`Velocidade da simulação`,assisted:`Partida assistida: com velocidade diferente de 1× ou passo a passo, o resultado não entra nos recordes.`,algorithmNote:`A troca de algoritmo é aplicada no início do próximo tick, e todas as sentinelas recalculam o caminho.`,overlays:`Camadas visuais`,overlay:{grid:`Grade`,coordinates:`Coordenadas`,hitboxes:`Hitboxes e direção`,paths:`Caminhos, alvos e interceptação`,visited:`Nós visitados`,scatter:`Regiões de dispersão`},aiPanel:`Inteligência das sentinelas`,aiCaption:`Estado e última busca de cada sentinela`,col:{sentinel:`Sentinela`,strategy:`Estratégia`,mode:`Estado`,target:`Alvo`,intent:`Intenção`,path:`Caminho`,visited:`Visitados`,cost:`Custo`,ms:`Tempo (ms)`},ghost:{chaser:`Perseguidora`,ambusher:`Emboscadora`,strategist:`Estrategista`,wanderer:`Errante`},strategy:{chaser:`Mira a casa da sonda`,ambusher:`Mira casas à frente da sonda`,strategist:`Cerco com a Perseguidora`,wanderer:`Alterna perseguição e recuo`},mode:{scatter:`Dispersão`,chase:`Perseguição`,frightened:`Vulnerável`,eaten:`Capturada`,respawning:`Na base`},intent:{chase:`Perseguir`,intercept:`Interceptar`,flank:`Flanquear`,retreat:`Recuar`},none:`—`,performance:`Desempenho`,perf:{fps:`FPS`,update:`Update médio (ms)`,render:`Render médio (ms)`,ai:`IA por tick (ms)`,searchesPerSecond:`Buscas/s`,searches:`Buscas totais`,visited:`Nós visitados (total)`,avgVisited:`Nós por busca`},perfNote:`Médias da última janela de cerca de 1 s de execução, medidas com performance.now().`},en:{canvas:(n,e,t,s)=>`Maze Chase board. Score ${n}, ${e} lives, level ${t}, ${s} cores left.`,ready:`Press Start, Enter or an arrow key to begin.`,enginePhase:{ready:`Get ready…`,playing:`Playing`,dying:`Probe caught!`,"level-clear":`Level complete!`,over:`Game over`},over:(n,e)=>`Score ${n}, reaching level ${e}.`,assistedOver:`Assisted run (changed speed or step-by-step): the result does not count as a record.`,lives:`Lives`,left:`Cores`,time:`Time`,algorithm:`Search algorithm`,algorithms:{bfs:`BFS`,astar:`A*`},sound:`Sound`,soundOn:`On`,soundOff:`Off`,volume:`Volume`,devMode:`Developer Mode`,devOn:`Turn on Developer Mode`,devOff:`Turn off Developer Mode`,devTitle:`Developer Mode`,devIntro:`Real-time view of the AI decisions, measured in your own browser.`,execution:`Execution`,step:`Advance 1 tick`,speed:`Simulation speed`,assisted:`Assisted run: with a speed other than 1× or step-by-step, the result is not saved as a record.`,algorithmNote:`Switching the algorithm takes effect at the start of the next tick, and every sentinel replans its path.`,overlays:`Visual layers`,overlay:{grid:`Grid`,coordinates:`Coordinates`,hitboxes:`Hitboxes and direction`,paths:`Paths, targets and interception`,visited:`Visited nodes`,scatter:`Scatter regions`},aiPanel:`Sentinel intelligence`,aiCaption:`State and latest search of each sentinel`,col:{sentinel:`Sentinel`,strategy:`Strategy`,mode:`State`,target:`Target`,intent:`Intent`,path:`Path`,visited:`Visited`,cost:`Cost`,ms:`Time (ms)`},ghost:{chaser:`Chaser`,ambusher:`Ambusher`,strategist:`Strategist`,wanderer:`Wanderer`},strategy:{chaser:`Targets the probe's tile`,ambusher:`Targets tiles ahead of the probe`,strategist:`Pincer with the Chaser`,wanderer:`Switches between chasing and retreating`},mode:{scatter:`Scatter`,chase:`Chase`,frightened:`Vulnerable`,eaten:`Caught`,respawning:`In base`},intent:{chase:`Chase`,intercept:`Intercept`,flank:`Flank`,retreat:`Retreat`},none:`—`,performance:`Performance`,perf:{fps:`FPS`,update:`Average update (ms)`,render:`Average render (ms)`,ai:`AI per tick (ms)`,searchesPerSecond:`Searches/s`,searches:`Total searches`,visited:`Visited nodes (total)`,avgVisited:`Nodes per search`},perfNote:`Averages over the last window of about 1 s of execution, measured with performance.now().`}};var $e={instructions:{steps:[{pt:`Guie a sonda pelo labirinto e colete todos os núcleos de dados (10 pontos) para concluir a fase. Os labirintos se alternam entre três layouts próprios.`,en:`Guide the probe through the maze and collect every data core (10 points) to clear the level. The mazes rotate between three original layouts.`},{pt:`Quatro sentinelas patrulham o labirinto, cada uma com uma estratégia diferente. Encostar em uma delas custa uma vida; são 3 vidas.`,en:`Four sentinels patrol the maze, each with a different strategy. Touching one costs a life; you have 3 lives.`},{pt:`Os núcleos de energia (50 pontos) deixam as sentinelas vulneráveis por alguns segundos: capturá-las em sequência vale 200, 400, 800 e 1600 pontos.`,en:`Energy cores (50 points) make the sentinels vulnerable for a few seconds: catching them in a row is worth 200, 400, 800 and 1600 points.`},{pt:`Um bônus em forma de losango aparece duas vezes por fase e vale mais a cada fase. As laterais com túnel levam ao lado oposto.`,en:`A diamond bonus appears twice per level and is worth more each level. The side tunnels lead to the opposite edge.`},{pt:`Ative o Modo Desenvolvedor para ver caminhos, nós visitados, alvos e métricas da IA, alternar entre BFS e A* e controlar a velocidade.`,en:`Turn on Developer Mode to see paths, visited nodes, targets and AI metrics, switch between BFS and A* and control the speed.`}],controls:[{keys:{pt:`Setas ou W A S D`,en:`Arrow keys or W A S D`},action:{pt:`Mover a sonda (a curva fica guardada até ser possível)`,en:`Move the probe (the turn is kept until it is possible)`}},{keys:{pt:`Espaço ou P`,en:`Space or P`},action:{pt:`Pausar e continuar`,en:`Pause and resume`}},{keys:{pt:`Enter`,en:`Enter`},action:{pt:`Iniciar ou recomeçar`,en:`Start or restart`}},{keys:{pt:`Deslizar no labirinto / botões direcionais`,en:`Swipe on the maze / direction buttons`},action:{pt:`Mover no celular`,en:`Move on mobile`}}]},behind:{objective:{pt:`Demonstrar IA comportamental clássica de jogos: busca de caminhos (BFS e A*) implementada do zero, comportamentos distintos com Strategy Pattern e ciclo de vida das sentinelas em uma máquina de estados finita.`,en:`Show classic behavioral game AI: pathfinding (BFS and A*) implemented from scratch, distinct behaviors with the Strategy Pattern and the sentinel life cycle in a finite state machine.`},technologies:[`Angular`,`TypeScript`,`Canvas 2D`,`requestAnimationFrame`,`Web Audio API`,`Signals`],algorithms:[{pt:`BFS com fila própria: explora o labirinto em camadas e garante o menor caminho em grafos sem peso.`,en:`BFS with a custom queue: explores the maze in layers and guarantees the shortest path in unweighted graphs.`},{pt:`A* com heap binário e heurística de Manhattan que considera o túnel (distância horizontal mínima com ou sem atravessar a borda), portanto admissível: encontra caminhos de mesmo custo que a BFS visitando menos nós.`,en:`A* with a binary heap and a Manhattan heuristic that accounts for the tunnel (the shorter horizontal distance with or without wrapping), hence admissible: it finds paths with the same cost as BFS while visiting fewer nodes.`},{pt:`Strategy Pattern: Perseguidora (alvo na sonda), Emboscadora (casas à frente), Estrategista (cerco espelhando a Perseguidora) e Errante (alterna entre perseguir e recuar).`,en:`Strategy Pattern: Chaser (targets the probe), Ambusher (tiles ahead), Strategist (pincer mirroring the Chaser) and Wanderer (switches between chasing and retreating).`},{pt:`Máquina de estados pura: dispersão, perseguição, vulnerável, capturada e na base, com um cronograma de fases configurável por dificuldade.`,en:`Pure state machine: scatter, chase, vulnerable, caught and in base, with a phase schedule configured per difficulty.`},{pt:`Validação de conectividade por BFS: nenhum núcleo inalcançável e a base acessível em todos os layouts (verificado em testes).`,en:`Connectivity validation by BFS: no unreachable core and the base reachable in every layout (verified in tests).`},{pt:`Colisão por círculos com posição contínua e buffer de entrada que guarda a curva pedida por alguns ticks.`,en:`Circle collision with continuous positions and an input buffer that keeps the requested turn for a few ticks.`}],dataStructures:[{pt:`Labirinto como grafo implícito sobre uma matriz linearizada (índice = y × colunas + x).`,en:`Maze as an implicit graph over a flattened matrix (index = y × columns + x).`},{pt:`Fila com ponteiro de leitura (enqueue/dequeue em O(1) amortizado).`,en:`Queue with a read pointer (amortized O(1) enqueue/dequeue).`},{pt:`Fila de prioridade (heap binário mínimo) com desempate por ordem de inserção.`,en:`Priority queue (binary min-heap) with insertion-order tie-breaking.`},{pt:`Int32Array de predecessores para reconstruir o caminho e Float64Array de custos g.`,en:`Int32Array of parents to rebuild the path and a Float64Array of g costs.`}],challenges:[{pt:`Recalcular caminhos só em cruzamentos ou após trocas de estado, para manter a IA barata a 60 ticks por segundo.`,en:`Recomputing paths only at intersections or after state changes, keeping the AI cheap at 60 ticks per second.`},{pt:`Impedir a meia-volta na busca (a casa de trás é proibida como primeiro passo, salvo se for a única saída).`,en:`Preventing U-turns in the search (the tile behind is forbidden as a first step unless it is the only exit).`},{pt:`Garantir que cada chegada a uma casa seja decidida uma única vez: uma decisão dupla fazia sentinelas atravessarem paredes em simulações automatizadas.`,en:`Making sure each arrival at a tile is decided only once: a double decision let sentinels walk through walls in automated simulations.`},{pt:`Trocar BFS ↔ A* com o jogo rodando sem estado inconsistente: a troca fica pendente até o início do próximo tick.`,en:`Switching BFS ↔ A* while the game runs without inconsistent state: the switch waits until the start of the next tick.`},{pt:`Atualizar o painel da IA cerca de 4 vezes por segundo, e não a cada quadro, para não sobrecarregar a detecção de mudanças.`,en:`Updating the AI panel about 4 times per second instead of every frame, so change detection is not overloaded.`}],architecture:{pt:`O motor (maze-chase.engine.ts) é TypeScript puro, sem DOM: recebe um gerador aleatório com semente e avança em ticks fixos de 1/60 s. Labirinto, busca, estratégias, máquina de estados e configuração ficam em módulos separados e testados isoladamente. O renderizador em Canvas só lê o estado; o componente Angular liga entradas, game loop, som, recordes e o painel do Modo Desenvolvedor.`,en:`The engine (maze-chase.engine.ts) is plain TypeScript with no DOM: it takes a seeded random generator and advances in fixed 1/60 s ticks. Maze, search, strategies, state machine and configuration live in separate modules, each tested on its own. The Canvas renderer only reads the state; the Angular component wires inputs, the game loop, sound, records and the Developer Mode panel.`},complexity:[{operation:{pt:`BFS`,en:`BFS`},cost:`O(V + E)`},{operation:{pt:`A* (heap binário)`,en:`A* (binary heap)`},cost:`O(E log V)`},{operation:{pt:`Validação do labirinto`,en:`Maze validation`},cost:`O(V + E)`},{operation:{pt:`Reconstrução do caminho`,en:`Path reconstruction`},cost:`O(comprimento)`},{operation:{pt:`Transição de estado`,en:`State transition`},cost:`O(1)`},{operation:{pt:`Colisões por tick`,en:`Collisions per tick`},cost:`O(sentinelas)`}],snippets:[{id:`bfs`,title:{pt:`Busca em largura (BFS)`,en:`Breadth-first search (BFS)`}},{id:`astar`,title:{pt:`A* com fila de prioridade`,en:`A* with a priority queue`}},{id:`heuristic`,title:{pt:`Heurística admissível com túnel`,en:`Admissible heuristic with tunnel`}},{id:`priority-queue`,title:{pt:`Heap binário mínimo`,en:`Binary min-heap`}},{id:`queue`,title:{pt:`Fila da BFS`,en:`BFS queue`}},{id:`reconstruct-path`,title:{pt:`Reconstrução do caminho`,en:`Path reconstruction`}},{id:`strategy-interface`,title:{pt:`Interface das estratégias`,en:`Strategy interface`}},{id:`strategies`,title:{pt:`As quatro estratégias`,en:`The four strategies`}},{id:`state-machine`,title:{pt:`Máquina de estados`,en:`State machine`}},{id:`schedule`,title:{pt:`Cronograma de dispersão e perseguição`,en:`Scatter and chase schedule`}},{id:`ghost-decision`,title:{pt:`Decisão das sentinelas`,en:`Sentinel decision`}},{id:`engine-step`,title:{pt:`Um tick do motor`,en:`One engine tick`}},{id:`input-buffer`,title:{pt:`Buffer de entrada`,en:`Input buffer`}},{id:`collision`,title:{pt:`Colisão por círculos`,en:`Circle collision`}},{id:`maze-graph`,title:{pt:`Labirinto como grafo`,en:`Maze as a graph`}},{id:`maze-validation`,title:{pt:`Validação de conectividade`,en:`Connectivity validation`}},{id:`difficulty`,title:{pt:`Configuração das dificuldades`,en:`Difficulty configuration`}}],limitations:[{pt:`A IA é determinística a partir da semente e das entradas do jogador, mas o tempo das buscas (ms) depende do dispositivo.`,en:`The AI is deterministic given the seed and player input, but search time (ms) depends on the device.`},{pt:`As sentinelas planejam sozinhas: não há coordenação global além do cerco da Estrategista, que usa a posição da Perseguidora.`,en:`Sentinels plan on their own: there is no global coordination beyond the Strategist pincer, which uses the Chaser position.`},{pt:`Os labirintos são fixos (três layouts escritos à mão), não gerados proceduralmente.`,en:`Mazes are fixed (three hand-written layouts), not procedurally generated.`}],note:{pt:`Aqui “IA” é IA clássica de jogos: algoritmos determinísticos executados no seu navegador. Não há IA generativa, modelos treinados nem chamadas a APIs externas.`,en:`Here “AI” means classic game AI: deterministic algorithms running in your browser. There is no generative AI, no trained models and no calls to external APIs.`}}};function X(n){let{dx:e,dy:t}=f$1(n.direction);return{x:n.tile.x+e*n.progress,y:n.tile.y+t*n.progress}}function B(n,e,t){let{dx:s,dy:a}=f$1(t);return{x:n.wrapX(e.x+s),y:e.y+a}}function le(n,e){e.progress>0&&(e.tile=B(n,e.tile,e.direction),e.progress=1-e.progress),e.direction=w(e.direction)}function je(n,e,t){let s=e%n.cols,i=t%n.cols-s;return i>1&&(i=-1),i<-1&&(i=1),i===1?`right`:i===-1?`left`:t>e?`down`:`up`}var de=.35;function Xe(n,e,t){let s=X(e),a=X(t),i=Math.abs(s.x-a.x),o=n.tunnelRows.size?Math.min(i,n.cols-i):i,d=s.y-a.y;return o*o+d*d<(de*2)**2}function ce(n){return n.map(e=>e+[...e.slice(0,-1)].reverse().join(``))}var Ke=[{id:`circuit`,rows:ce([`##########`,`#........#`,`#o##.###.#`,`#.........`,`#.##.#.###`,`#....#...#`,`####.### #`,`####.#    `,`####.# ##-`,`T   .  #GG`,`####.# ###`,`####.#   B`,`####.# ###`,`#........#`,`#.##.###.#`,`#o.#.....P`,`##.#.#.###`,`#....#...#`,`#.######.#`,`#.........`,`##########`])},{id:`grid`,rows:ce([`##########`,`#.....#...`,`#.###.#.##`,`#o#.......`,`#.#.###.#.`,`#.........`,`###.#.####`,`###.#.....`,`###.#.###-`,`T...#.#GGG`,`###.#.####`,`###.#....B`,`###.#.####`,`#.........`,`#.#.#.###.`,`#o..#....P`,`##.##.#.##`,`#.....#...`,`#.#######.`,`#.........`,`##########`])},{id:`twin-tunnels`,rows:ce([`##########`,`#o..#.....`,`#.#.#.###.`,`#.#...#...`,`#.###.#.##`,`T.....#...`,`####.##.##`,`####......`,`####.#.##-`,`####.#.#GG`,`####.#.###`,`####.....B`,`####.###.#`,`#.........`,`#.##.#.###`,`T..#.#....`,`#..#.###.#`,`#o.......P`,`#.###.#.##`,`#.....#...`,`##########`])}];var K=class{constructor(e){this.layout=e;let t=e.rows;this.rows=t.length,this.cols=t[0].length;let s=[],a=[],i=[],o=new Set,d=null,r=null,p=null;if(t.forEach((g,v)=>{if(g.length!==this.cols)throw new Error(`Linha ${v} do labirinto ${e.id} com largura diferente`);[...g].forEach((y,w)=>{s.push(y===`#`?`wall`:y===`-`?`door`:y===`G`?`house`:`path`),a.push(y===`.`?1:y===`o`?2:0),y===`P`&&(d={x:w,y:v}),y===`-`&&(r={x:w,y:v}),y===`B`&&(p={x:w,y:v}),y===`G`&&i.push({x:w,y:v}),y===`T`&&o.add(v)})}),!d||!r||!p||!i.length)throw new Error(`Labirinto ${e.id} incompleto`);this.cells=s,this.pellets=a,this.playerStart=d,this.door=r,this.bonusTile=p,this.houseTiles=i,this.tunnelRows=o}index(e,t){return t*this.cols+e}tileOf(e){return{x:e%this.cols,y:Math.floor(e/this.cols)}}get doorExit(){return{x:this.door.x,y:this.door.y-1}}cell(e,t){return t<0||t>=this.rows?`wall`:this.cells[this.index(this.wrapX(e),t)]}wrapX(e){return(e+this.cols)%this.cols}walkable(e,t,s){if(t<0||t>=this.rows||(e<0||e>=this.cols)&&!this.tunnelRows.has(t))return!1;let a=this.cell(e,t);return a===`path`||s&&(a===`door`||a===`house`)}neighbors(e,t,s=[]){s.length=0;let a=e%this.cols,i=(e-a)/this.cols;for(let[o,d]of mt){let r=a+o,p=i+d;this.walkable(r,p,t)&&s.push(this.index(this.wrapX(r),p))}return s}};var mt=[[0,-1],[-1,0],[0,1],[1,0]];function G(n,e){let t=Math.max(0,Math.min(n.cols-1,Math.round(e.x))),s=Math.max(0,Math.min(n.rows-1,Math.round(e.y)));if(n.walkable(t,s,!1))return{x:t,y:s};for(let a=1;a<n.cols+n.rows;a++)for(let i=-a;i<=a;i++){let o=a-Math.abs(i);for(let d of o===0?[0]:[-o,o])if(n.walkable(t+d,s+i,!1)&&t+d>=0&&t+d<n.cols)return{x:t+d,y:s+i}}return n.playerStart}var he=class{constructor(){this.items=[],this.head=0}get size(){return this.items.length-this.head}push(e){this.items.push(e)}shift(){if(this.head>=this.items.length)return;let e=this.items[this.head++];return this.head>64&&this.head*2>this.items.length&&(this.items=this.items.slice(this.head),this.head=0),e}};var pe=class{constructor(){this.heap=[],this.counter=0}get size(){return this.heap.length}push(e,t){this.heap.push({item:e,priority:t,order:this.counter++});let s=this.heap.length-1;for(;s>0;){let a=s-1>>1;if(!this.less(s,a))break;this.swap(s,a),s=a}}pop(){let e=this.heap[0],t=this.heap.pop();if(!(!e||!t)){if(this.heap.length){this.heap[0]=t;let s=0;for(;;){let a=s*2+1,i=a+1,o=s;if(a<this.heap.length&&this.less(a,o)&&(o=a),i<this.heap.length&&this.less(i,o)&&(o=i),o===s)break;this.swap(s,o),s=o}}return e.item}}less(e,t){let s=this.heap[e],a=this.heap[t];return s.priority<a.priority||s.priority===a.priority&&s.order<a.order}swap(e,t){[this.heap[e],this.heap[t]]=[this.heap[t],this.heap[e]]}};function Qe(n,e,t){let s=[];for(let a=t;a!==e;a=n[a])if(s.push(a),s.length>n.length)throw new Error(`Ciclo na reconstrução do caminho`);return s.reverse()}function Ye(n,e,t){let s=e%n.cols,a=t%n.cols,i=Math.abs((e-s)/n.cols-(t-a)/n.cols),o=Math.abs(s-a);return(n.tunnelRows.size?Math.min(o,n.cols-o):o)+i}function Ze(n,e,t){let s=n.neighbors(e.start,e.canUseHouse,t);if(e.forbidden===null||s.length<=1)return s;let a=s.filter(i=>i!==e.forbidden);return a.length?a:s}function Y(n,e,t=[]){return{path:[],found:n,visited:t,cost:0,timeMs:e}}var ue=class{constructor(e=()=>performance.now()){this.now=e,this.algorithm=`bfs`,this.buffer=[]}search(e,t){let s=this.now(),{start:a,goal:i}=t;if(a===i)return Y(!0,this.now()-s,[a]);let o=new Int32Array(e.cells.length).fill(-1),d=new Uint8Array(e.cells.length),r=[a],p=new he;d[a]=1;for(let g of Ze(e,t,this.buffer))d[g]=1,o[g]=a,p.push(g);for(;p.size;){let g=p.shift();if(r.push(g),g===i){let v=Qe(o,a,i);return{path:v,found:!0,visited:r,cost:v.length,timeMs:this.now()-s}}for(let v of e.neighbors(g,t.canUseHouse,this.buffer))d[v]||(d[v]=1,o[v]=g,p.push(v))}return Y(!1,this.now()-s,r)}};var me=class{constructor(e=()=>performance.now()){this.now=e,this.algorithm=`astar`,this.buffer=[]}search(e,t){let s=this.now(),{start:a,goal:i}=t;if(a===i)return Y(!0,this.now()-s,[a]);let o=e.cells.length,d=new Int32Array(o).fill(-1),r=new Float64Array(o).fill(1/0),p=new Uint8Array(o),g=[a],v=new pe;r[a]=0,p[a]=1;for(let y of Ze(e,t,this.buffer))r[y]=1,d[y]=a,v.push(y,1+Ye(e,y,i));for(;v.size;){let y=v.pop();if(!p[y]){if(p[y]=1,g.push(y),y===i)return{path:Qe(d,a,i),found:!0,visited:g,cost:r[i],timeMs:this.now()-s};for(let w of e.neighbors(y,t.canUseHouse,this.buffer)){let ee=r[y]+1;p[w]||ee>=r[w]||(r[w]=ee,d[w]=y,v.push(w,ee+Ye(e,w,i)))}}}return Y(!1,this.now()-s,g)}};function Je(n){return n===`bfs`?new ue:new me}function et(n,e){switch(n){case`scatter`:case`chase`:return e.type===`schedule`?e.mode:e.type===`power`?`frightened`:n;case`frightened`:return e.type===`caught`?`eaten`:e.type===`power-end`?e.mode:n;case`eaten`:return e.type===`home`?`respawning`:n;case`respawning`:return e.type===`release`?e.mode:n}}function tt(n){return n===`scatter`||n===`chase`}var Q=class{constructor(e){this.phases=e,this.phase=0,this.elapsed=0}get mode(){return this.phases[this.phase].mode}tick(){let e=this.phases[this.phase];return this.phase===this.phases.length-1||++this.elapsed<e.ticks?null:(this.phase++,this.elapsed=0,this.mode)}reset(){this.phase=0,this.elapsed=0}};var nt=[`chaser`,`ambusher`,`strategist`,`wanderer`];var st=(n,e,t)=>{let{dx:s,dy:a}=f$1(e);return{x:n.x+s*t,y:n.y+a*t}};var W=(n,e,t)=>({target:G(n,e),aim:e,intent:t});var fe=class{constructor(){this.id=`chaser`}scatterCorner(e){return G(e,{x:e.cols-2,y:1})}chaseTarget({maze:e,player:t}){return W(e,t,`chase`)}};var ge=class{constructor(){this.id=`ambusher`}scatterCorner(e){return G(e,{x:1,y:1})}chaseTarget({maze:e,player:t,playerDirection:s,config:a}){return W(e,st(t,s,a.lookahead),`intercept`)}};var ve=class{constructor(){this.id=`strategist`}scatterCorner(e){return G(e,{x:e.cols-2,y:e.rows-2})}chaseTarget({maze:e,player:t,playerDirection:s,chaser:a,config:i}){let o=st(t,s,Math.max(1,Math.floor(i.lookahead/2)));return W(e,{x:2*o.x-a.x,y:2*o.y-a.y},`flank`)}};var ye=class{constructor(){this.id=`wanderer`}scatterCorner(e){return G(e,{x:1,y:e.rows-2})}chaseTarget({maze:e,player:t,self:s,config:a,rng:i}){return Math.abs(t.x-s.x)+Math.abs(t.y-s.y)>a.wandererRadius||i()<a.wandererChaseChance?W(e,t,`chase`):W(e,this.scatterCorner(e),`retreat`)}};function at(n){switch(n){case`chaser`:return new fe;case`ambusher`:return new ge;case`strategist`:return new ve;case`wanderer`:return new ye}}function it(n,e){for(let t=0;t<200;t++){let s=a(e,n.cells.length);if(n.cells[s]===`path`)return n.tileOf(s)}return n.playerStart}var Z=class{constructor(e){this.events=[],this.metrics={searches:0,searchTimeMs:0,visitedNodes:0},this.pelletsLeft=0,this.pelletsEaten=0,this.ghosts=[],this.phase=`ready`,this.phaseTimer=0,this.level=1,this.lives=3,this.score=0,this.playTicks=0,this.powerTicks=0,this.bonusTicks=0,this.pendingAlgorithm=null,this.ghostCombo=0,this.buffer=[],this.config=Ue[e.difficulty],this.rng=e.rng,this.layouts=e.layouts??Ke,this.algorithm=e.algorithm??`astar`,this.makePathfinder=e.createPathfinder??Je,this.pathfinder=this.makePathfinder(this.algorithm),this.loadLevel(1)}get scheduleMode(){return this.scheduler.mode}get bonusActive(){return this.bonusTicks>0}get bonusValue(){return L.bonus[Math.min(this.level,L.bonus.length)-1]}setAlgorithm(e){e!==this.algorithm&&(this.pendingAlgorithm=e)}request(e){this.player.buffered=e,this.player.bufferTicks=F.inputBufferTicks}step(){if(this.events.length=0,this.pendingAlgorithm&&(this.algorithm=this.pendingAlgorithm,this.pathfinder=this.makePathfinder(this.algorithm),this.pendingAlgorithm=null,this.ghosts.forEach(e=>e.replan=!0)),this.phase!==`over`){if(this.phase!==`playing`){this.advancePhaseTimer();return}this.playTicks++,this.updateTimers(),this.movePlayer();for(let e of this.ghosts)this.moveGhost(e);this.detectCollisions(),this.pelletsLeft===0&&this.phase===`playing`&&(this.phase=`level-clear`,this.phaseTimer=F.levelClearTicks,this.events.push(`level-clear`))}}advancePhaseTimer(){--this.phaseTimer>0||(this.phase===`ready`?this.phase=`playing`:this.phase===`dying`?(this.lives--,this.lives<=0?(this.phase=`over`,this.events.push(`game-over`)):this.resetActors()):this.phase===`level-clear`&&this.loadLevel(this.level+1))}loadLevel(e){this.level=e,this.maze=new K(this.layouts[(e-1)%this.layouts.length]),this.pellets=[...this.maze.pellets],this.pelletsLeft=this.pellets.filter(t=>t!==0).length,this.pelletsEaten=0,this.bonusTicks=0,this.resetActors()}resetActors(){let e=this.maze;this.player={tile:F$1({},e.playerStart),direction:`left`,progress:0,moving:!1,buffered:null,bufferTicks:0};let t=e.houseTiles,s=t[Math.floor(t.length/2)],a={chaser:e.doorExit,ambusher:s,strategist:t[0],wanderer:t[t.length-1]};this.ghosts=nt.map((i,o)=>({id:i,strategy:at(i),mode:`respawning`,tile:F$1({},a[i]),home:i===`chaser`?s:a[i],direction:i===`chaser`?`left`:`up`,progress:0,releaseTimer:U(this.config.releaseSeconds[o]),path:[],target:null,decision:null,lastSearch:null,reverse:!1,replan:!0,waiting:!0})),this.scheduler=new Q(this.config.schedule.map(i=>({mode:i.mode,ticks:U(i.seconds)}))),this.powerTicks=0,this.ghostCombo=0,this.phase=`ready`,this.phaseTimer=F.readyTicks}updateTimers(){if(this.player.bufferTicks>0&&--this.player.bufferTicks===0&&(this.player.buffered=null),this.bonusTicks>0&&this.bonusTicks--,this.powerTicks>0)--this.powerTicks===0&&this.broadcast({type:`power-end`,mode:this.scheduler.mode});else{let e=this.scheduler.tick();e&&this.broadcast({type:`schedule`,mode:e})}for(let e of this.ghosts)e.mode===`respawning`&&e.releaseTimer>0&&e.releaseTimer--}broadcast(e){for(let t of this.ghosts)this.applyEvent(t,e)}applyEvent(e,t){let s=e.mode;e.mode=et(s,t),e.mode!==s&&(e.replan=!0,(s===`scatter`||s===`chase`)&&(e.mode===`scatter`||e.mode===`chase`||e.mode===`frightened`)&&(e.reverse=!0))}movePlayer(){let e=this.player;if(e.buffered&&e.buffered===w(e.direction)&&e.moving&&(le(this.maze,e),e.buffered=null),e.progress===0&&this.turnPlayer(),!!e.moving)for(e.progress+=this.config.playerSpeed/60;e.progress>=1;)e.progress-=1,e.tile=B(this.maze,e.tile,e.direction),this.eatAt(e.tile),this.turnPlayer(),e.moving||(e.progress=0)}turnPlayer(){let e=this.player;e.buffered&&this.canWalk(e.tile,e.buffered)&&(e.direction=e.buffered,e.buffered=null,e.bufferTicks=0),e.moving=this.canWalk(e.tile,e.direction)}canWalk(e,t){let{dx:s,dy:a}=f$1(t);return this.maze.walkable(e.x+s,e.y+a,!1)}eatAt(e){let t=this.maze.index(e.x,e.y),s=this.pellets[t];s!==0&&(this.pellets[t]=0,this.pelletsLeft--,this.pelletsEaten++,s===1?(this.score+=L.pellet,this.events.push(`pellet`)):(this.score+=L.power,this.events.push(`power`),this.activatePower()),F.bonusAt.includes(this.pelletsEaten)&&(this.bonusTicks=F.bonusTicks)),this.bonusTicks>0&&e.x===this.maze.bonusTile.x&&e.y===this.maze.bonusTile.y&&(this.score+=this.bonusValue,this.bonusTicks=0,this.events.push(`bonus`))}activatePower(){let e=this.config,t=Math.max(e.powerMinSeconds,e.powerSeconds-e.powerReductionPerLevel*(this.level-1));this.powerTicks=U(t),this.ghostCombo=0,this.broadcast({type:`power`})}ghostSpeed(e){let t=this.config,s=Math.min(t.ghostSpeedMax,t.ghostSpeed+t.ghostSpeedPerLevel*(this.level-1));switch(e.mode){case`frightened`:return s*t.frightenedFactor;case`eaten`:return t.eatenSpeed;case`respawning`:return s*.6;default:return s}}moveGhost(e){if(e.reverse&&(e.reverse=!1,le(this.maze,e),e.path=[]),!(e.mode===`respawning`&&e.releaseTimer>0)){if(e.waiting){if(!this.arrive(e))return;e.waiting=!1}for(e.progress+=this.ghostSpeed(e)/60;e.progress>=1;)if(e.progress-=1,e.tile=B(this.maze,e.tile,e.direction),!this.arrive(e)){e.progress=0,e.waiting=!0;return}}}arrive(e){let{maze:t}=this;if(e.mode===`eaten`&&e.tile.x===e.home.x&&e.tile.y===e.home.y)return this.applyEvent(e,{type:`home`}),e.releaseTimer=U(this.config.respawnSeconds),!1;if(e.mode===`respawning`){if(e.releaseTimer>0)return!1;let s=t.doorExit;e.tile.x===s.x&&e.tile.y===s.y&&this.applyEvent(e,{type:`release`,mode:this.scheduler.mode})}return this.chooseDirection(e),!0}chooseDirection(e){let{maze:t}=this,s=e.mode===`eaten`||e.mode===`respawning`,a=t.index(e.tile.x,e.tile.y),i=t.neighbors(a,s,this.buffer).length;if(e.replan||e.path.length===0||i>=3){e.replan=!1;let d=this.targetOf(e);e.target=d;let r=B(t,e.tile,w(e.direction)),p=this.pathfinder.search(t,{start:a,goal:t.index(d.x,d.y),canUseHouse:s,forbidden:t.walkable(r.x,r.y,s)?t.index(r.x,r.y):null});e.lastSearch=p,e.path=p.path.slice(),this.metrics.searches++,this.metrics.searchTimeMs+=p.timeMs,this.metrics.visitedNodes+=p.visited.length}let o=e.path.shift();if(o===void 0){let d=t.neighbors(a,s,this.buffer),r=B(t,e.tile,w(e.direction)),p=t.index(r.x,r.y);o=d.find(g=>g!==p)??d[0]}o!==void 0&&(e.direction=je(t,a,o))}targetOf(e){let t=this.maze;switch(e.mode){case`eaten`:return e.decision=null,e.home;case`respawning`:return e.decision=null,t.doorExit;case`frightened`:return e.decision=null,it(t,this.rng);case`scatter`:return e.decision=null,e.strategy.scatterCorner(t);case`chase`:{let s=e.strategy.chaseTarget({maze:t,player:this.player.tile,playerDirection:this.player.direction,chaser:this.ghosts[0].tile,self:e.tile,config:this.config,rng:this.rng});return e.decision=s,s.target}}}detectCollisions(){for(let e of this.ghosts)if(Xe(this.maze,this.player,e)){if(e.mode===`frightened`)this.score+=L.ghosts[Math.min(this.ghostCombo,L.ghosts.length-1)],this.ghostCombo++,this.applyEvent(e,{type:`caught`}),this.events.push(`ghost-eaten`);else if(tt(e.mode)){this.phase=`dying`,this.phaseTimer=F.dyingTicks,this.events.push(`death`);return}}}};var f=22;var I={chaser:`#e5484d`,ambusher:`#8e4ec6`,strategist:`#12a594`,wanderer:`#7cb518`};var gt={board:`--surface`,wall:`--accent-soft`,edge:`--accent`,door:`--warning`,pellet:`--text-soft`,power:`--accent`,bonus:`--warning`,player:`--accent`,text:`--heading`,grid:`--border`};function ot(n,e,t,s,a){let i=e.maze,o=i.cols*f,d=i.rows*f,r=H$1(n,o,d);if(!r)return;let p=P$1(n,gt);r.fillStyle=p.board,r.fillRect(0,0,o,d),vt(r,e,p),t?.scatter&&Tt(r,e),t?.visited&&_t(r,e),t?.grid&&wt(r,e,p),yt(r,e,p,s,a),t?.paths&&Mt(r,e);for(let g of e.ghosts)xt(r,e,g,s,a);bt(r,e,p,s),t?.hitboxes&&Ct(r,e,p),t?.coordinates&&St(r,e,p)}var H=(n,e)=>({x:n*f+f/2,y:e*f+f/2});function vt(n,e,t){let s=e.maze;n.fillStyle=t.wall,n.strokeStyle=t.edge,n.lineWidth=2,n.beginPath();for(let a=0;a<s.rows;a++)for(let i=0;i<s.cols;i++){let o=s.cell(i,a);if(o===`door`){n.save(),n.fillStyle=t.door,n.fillRect(i*f+2,a*f+f/2-2,f-4,4),n.restore();continue}if(o!==`wall`)continue;n.fillRect(i*f,a*f,f,f);let d=(y,w)=>w>=0&&w<s.rows&&y>=0&&y<s.cols&&s.cell(y,w)!==`wall`,r=i*f+1,p=a*f+1,g=(i+1)*f-1,v=(a+1)*f-1;d(i,a-1)&&(n.moveTo(r,p),n.lineTo(g,p)),d(i,a+1)&&(n.moveTo(r,v),n.lineTo(g,v)),d(i-1,a)&&(n.moveTo(r,p),n.lineTo(r,v)),d(i+1,a)&&(n.moveTo(g,p),n.lineTo(g,v))}n.stroke()}function yt(n,e,t,s,a){let i=e.maze,o=a?1:.8+.2*Math.sin(s/8);if(e.pellets.forEach((d,r)=>{if(!d)return;let{x:p,y:g}=H(r%i.cols,Math.floor(r/i.cols));n.beginPath(),d===1?(n.fillStyle=t.pellet,n.arc(p,g,2.4,0,Math.PI*2)):(n.fillStyle=t.power,n.arc(p,g,6*o,0,Math.PI*2)),n.fill()}),e.bonusActive){let{x:d,y:r}=H(i.bonusTile.x,i.bonusTile.y);n.save(),n.translate(d,r),n.rotate(Math.PI/4),n.fillStyle=t.bonus,n.fillRect(-6,-6,12,12),n.fillStyle=t.board,n.fillRect(-2.5,-2.5,5,5),n.restore()}}function $(n){let e=X(n);return H(e.x,e.y)}function bt(n,e,t,s){let{x:a,y:i}=$(e.player),o=1;if(e.phase===`dying`&&(o=Math.max(0,e.phaseTimer/75)),o<=0)return;let d=8*o;n.save(),n.translate(a,i),n.fillStyle=t.player,n.beginPath(),n.arc(0,0,d,0,Math.PI*2),n.fill(),n.strokeStyle=t.player,n.globalAlpha=.45,n.lineWidth=2,n.beginPath(),n.arc(0,0,d+3+(e.player.moving?Math.sin(s/5):0),0,Math.PI*2),n.stroke(),n.globalAlpha=1;let{dx:r,dy:p}=f$1(e.player.direction);n.rotate(Math.atan2(p,r)),n.fillStyle=t.board,n.beginPath(),n.moveTo(d*.7,0),n.lineTo(-d*.25,-d*.45),n.lineTo(-d*.25,d*.45),n.closePath(),n.fill(),n.restore()}function xt(n,e,t,s,a){if(e.phase===`dying`&&e.phaseTimer<40)return;let{x:i,y:o}=$(t),r=o+(t.mode===`respawning`&&!a?Math.sin(s/6+t.id.length)*1.5:0),p=I[t.id],{dx:g,dy:v}=f$1(t.direction);if(n.save(),t.mode===`eaten`){n.strokeStyle=p,n.lineWidth=2,n.beginPath(),n.arc(i,r,4,0,Math.PI*2),n.stroke(),n.restore();return}let y=t.mode===`frightened`,w=y&&e.powerTicks<120&&Math.floor(s/8)%2===0;n.fillStyle=y?w?`#f8fafc`:`#334155`:p,n.beginPath(),n.roundRect(i-9,r-9,18,18,5),n.fill(),y&&(n.setLineDash([3,3]),n.strokeStyle=p,n.lineWidth=2,n.stroke(),n.setLineDash([])),n.fillStyle=y?p:`#0f172a`,n.fillRect(i-6+g*2,r-2.5+v*3,12,5),n.fillStyle=`#f8fafc`,n.fillRect(i-1.5+g*4,r-1.5+v*3,3,3),n.restore()}function wt(n,e,t){let s=e.maze;n.save(),n.strokeStyle=t.grid,n.globalAlpha=.6,n.lineWidth=1,n.beginPath();for(let a=0;a<=s.cols;a++)n.moveTo(a*f+.5,0),n.lineTo(a*f+.5,s.rows*f);for(let a=0;a<=s.rows;a++)n.moveTo(0,a*f+.5),n.lineTo(s.cols*f,a*f+.5);n.stroke(),n.restore()}function St(n,e,t){let s=e.maze;n.save(),n.fillStyle=t.text,n.font=`600 8px monospace`,n.textAlign=`center`,n.textBaseline=`middle`;for(let a=0;a<s.cols;a++)n.fillText(String(a),a*f+f/2,f/2);for(let a=1;a<s.rows;a++)n.fillText(String(a),f/2,a*f+f/2);n.font=`600 9px monospace`;for(let a of[e.player,...e.ghosts]){let{x:i,y:o}=$(a);n.fillText(`${a.tile.x},${a.tile.y}`,i,o-15)}n.restore()}function Ct(n,e,t){n.save(),n.lineWidth=1.5;for(let s of[e.player,...e.ghosts]){let{x:a,y:i}=$(s);n.strokeStyle=`id`in s?I[s.id]:t.text,n.beginPath(),n.arc(a,i,de*f,0,Math.PI*2),n.stroke();let{dx:o,dy:d}=f$1(s.direction);n.beginPath(),n.moveTo(a,i),n.lineTo(a+o*f*.8,i+d*f*.8),n.stroke()}n.restore()}function _t(n,e){let t=e.maze;n.save(),n.globalAlpha=.14;for(let s of e.ghosts){let a=s.lastSearch?.visited;if(a){n.fillStyle=I[s.id];for(let i of a)n.fillRect(i%t.cols*f+2,Math.floor(i/t.cols)*f+2,f-4,f-4)}}n.restore()}function Mt(n,e){let t=e.maze;n.save(),n.lineWidth=2.5,n.lineJoin=`round`;for(let s of e.ghosts){n.strokeStyle=I[s.id],n.globalAlpha=.8,n.beginPath();let i=$(s);n.moveTo(i.x,i.y);let o=s.tile.x;for(let r of s.path){let p=r%t.cols,g=H(p,Math.floor(r/t.cols));Math.abs(p-o)>1?n.moveTo(g.x,g.y):n.lineTo(g.x,g.y),o=p}if(n.stroke(),s.target){let r=H(s.target.x,s.target.y);n.globalAlpha=1,n.beginPath(),n.moveTo(r.x-5,r.y-5),n.lineTo(r.x+5,r.y+5),n.moveTo(r.x+5,r.y-5),n.lineTo(r.x-5,r.y+5),n.stroke()}let d=s.decision?.aim;if(d&&s.mode===`chase`&&(d.x!==s.target?.x||d.y!==s.target?.y)){let r=H(d.x,d.y);n.setLineDash([3,3]),n.beginPath(),n.arc(r.x,r.y,7,0,Math.PI*2),n.stroke(),n.setLineDash([])}}n.restore()}function Tt(n,e){n.save();for(let t of e.ghosts){let s=t.strategy.scatterCorner(e.maze),a=I[t.id];n.fillStyle=a,n.globalAlpha=.12,n.fillRect((s.x-1)*f,(s.y-1)*f,f*3,f*3),n.globalAlpha=.8,n.strokeStyle=a,n.setLineDash([4,3]),n.strokeRect((s.x-1)*f+1,(s.y-1)*f+1,f*3-2,f*3-2),n.setLineDash([])}n.restore()}var zt={pellet:[660,520,.05,`square`],power:[220,880,.25,`sawtooth`],"ghost-eaten":[880,1320,.18,`triangle`],bonus:[523,1046,.2,`triangle`],death:[440,110,.6,`sawtooth`],"level-clear":[523,784,.4,`triangle`]};var J=class{constructor(e=!1,t=.4){this.enabled=e,this.volume=t,this.context=null,this.lastPellet=0}configure(e,t){this.enabled=e,this.volume=Math.max(0,Math.min(1,t))}play(e){if(!this.enabled||this.volume===0||!e.length)return;let t=this.ensureContext();if(t)for(let s of e){let a=zt[s];if(!a)continue;if(s===`pellet`){if(t.currentTime-this.lastPellet<.07)continue;this.lastPellet=t.currentTime}let[i,o,d,r]=a,p=t.createOscillator(),g=t.createGain(),v=t.currentTime;p.type=r,p.frequency.setValueAtTime(i,v),p.frequency.exponentialRampToValueAtTime(o,v+d),g.gain.setValueAtTime(.12*this.volume,v),g.gain.exponentialRampToValueAtTime(1e-4,v+d),p.connect(g).connect(t.destination),p.start(v),p.stop(v+d)}}destroy(){this.context?.close(),this.context=null}ensureContext(){if(this.context)return this.context;let e=typeof window<`u`?window.AudioContext:void 0;return e?(this.context=new e,this.context):null}};var rt={difficulty:{file:`src/app/playground/games/maze-chase/maze-chase.config.ts`,code:`export const DIFFICULTY: Record<Level, DifficultyConfig> = {
  easy: {
    playerSpeed: 6,
    ghostSpeed: 4.4,
    ghostSpeedPerLevel: 0.15,
    ghostSpeedMax: 5.4,
    frightenedFactor: 0.5,
    eatenSpeed: 11,
    powerSeconds: 9,
    powerReductionPerLevel: 0.5,
    powerMinSeconds: 4,
    schedule: [
      { mode: 'scatter', seconds: 9 },
      { mode: 'chase', seconds: 15 },
      { mode: 'scatter', seconds: 9 },
      { mode: 'chase', seconds: 15 },
      { mode: 'scatter', seconds: 7 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 3, 8, 13],
    respawnSeconds: 3,
    lookahead: 2,
    wandererRadius: 8,
    wandererChaseChance: 0.15,
  },
  medium: {
    playerSpeed: 6,
    ghostSpeed: 5,
    ghostSpeedPerLevel: 0.15,
    ghostSpeedMax: 5.8,
    frightenedFactor: 0.5,
    eatenSpeed: 12,
    powerSeconds: 6,
    powerReductionPerLevel: 0.5,
    powerMinSeconds: 2.5,
    schedule: [
      { mode: 'scatter', seconds: 7 },
      { mode: 'chase', seconds: 20 },
      { mode: 'scatter', seconds: 6 },
      { mode: 'chase', seconds: 20 },
      { mode: 'scatter', seconds: 5 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 2, 6, 10],
    respawnSeconds: 2,
    lookahead: 4,
    wandererRadius: 7,
    wandererChaseChance: 0.3,
  },
  hard: {
    playerSpeed: 6.2,
    ghostSpeed: 5.6,
    ghostSpeedPerLevel: 0.12,
    ghostSpeedMax: 6.1,
    frightenedFactor: 0.55,
    eatenSpeed: 13,
    powerSeconds: 4,
    powerReductionPerLevel: 0.4,
    powerMinSeconds: 1.5,
    schedule: [
      { mode: 'scatter', seconds: 5 },
      { mode: 'chase', seconds: 25 },
      { mode: 'scatter', seconds: 4 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 1, 4, 7],
    respawnSeconds: 1.5,
    lookahead: 4,
    wandererRadius: 6,
    wandererChaseChance: 0.5,
  },
};`},"engine-step":{file:`src/app/playground/games/maze-chase/maze-chase.engine.ts`,code:`/** Um tick de simula\xE7\xE3o: entrada \u2192 jogador \u2192 IA e movimento das sentinelas \u2192 colis\xF5es \u2192 regras */
step(): void {
  this.events.length = 0;
  if (this.pendingAlgorithm) {
    this.algorithm = this.pendingAlgorithm;
    this.pathfinder = this.makePathfinder(this.algorithm);
    this.pendingAlgorithm = null;
    this.ghosts.forEach((g) => (g.replan = true));
  }
  if (this.phase === 'over') return;
  if (this.phase !== 'playing') {
    this.advancePhaseTimer();
    return;
  }
  this.playTicks++;
  this.updateTimers();
  this.movePlayer();
  for (const ghost of this.ghosts) this.moveGhost(ghost);
  this.detectCollisions();
  if (this.pelletsLeft === 0 && this.phase === 'playing') {
    this.phase = 'level-clear';
    this.phaseTimer = TIMING.levelClearTicks;
    this.events.push('level-clear');
  }
}`},"input-buffer":{file:`src/app/playground/games/maze-chase/maze-chase.engine.ts`,code:`private movePlayer(): void {
  const player = this.player;
  // Meia-volta \xE9 imediata, mesmo entre duas casas
  if (player.buffered && player.buffered === opposite(player.direction) && player.moving) {
    reverseActor(this.maze, player);
    player.buffered = null;
  }
  if (player.progress === 0) this.turnPlayer();
  if (!player.moving) return;
  player.progress += this.config.playerSpeed / TICKS_PER_SECOND;
  while (player.progress >= 1) {
    player.progress -= 1;
    player.tile = stepTile(this.maze, player.tile, player.direction);
    this.eatAt(player.tile);
    this.turnPlayer();
    if (!player.moving) player.progress = 0;
  }
}

/** No centro de uma casa: aplica a dire\xE7\xE3o guardada se houver passagem; sen\xE3o segue ou para */
private turnPlayer(): void {
  const player = this.player;
  if (player.buffered && this.canWalk(player.tile, player.buffered)) {
    player.direction = player.buffered;
    player.buffered = null;
    player.bufferTicks = 0;
  }
  player.moving = this.canWalk(player.tile, player.direction);
}`},"ghost-decision":{file:`src/app/playground/games/maze-chase/maze-chase.engine.ts`,code:`/**
 * Decis\xE3o nas casas: o caminho s\xF3 \xE9 recalculado em cruzamentos, quando acaba ou ap\xF3s
 * uma troca de modo/algoritmo. Nos corredores a sentinela segue o caminho j\xE1 calculado.
 */
private chooseDirection(ghost: Ghost): void {
  const { maze } = this;
  const canUseHouse = ghost.mode === 'eaten' || ghost.mode === 'respawning';
  const start = maze.index(ghost.tile.x, ghost.tile.y);
  const exits = maze.neighbors(start, canUseHouse, this.buffer).length;
  if (ghost.replan || ghost.path.length === 0 || exits >= 3) {
    ghost.replan = false;
    const target = this.targetOf(ghost);
    ghost.target = target;
    const back = stepTile(maze, ghost.tile, opposite(ghost.direction));
    const result = this.pathfinder.search(maze, {
      start,
      goal: maze.index(target.x, target.y),
      canUseHouse,
      forbidden: maze.walkable(back.x, back.y, canUseHouse) ? maze.index(back.x, back.y) : null,
    });
    ghost.lastSearch = result;
    // C\xF3pia: o caminho \xE9 consumido passo a passo, a busca original fica para o painel de IA
    ghost.path = result.path.slice();
    this.metrics.searches++;
    this.metrics.searchTimeMs += result.timeMs;
    this.metrics.visitedNodes += result.visited.length;
  }
  let next = ghost.path.shift();
  if (next === undefined) {
    // J\xE1 no destino (ex.: canto de dispers\xE3o): continua andando sem dar meia-volta
    const options = maze.neighbors(start, canUseHouse, this.buffer);
    const behind = stepTile(maze, ghost.tile, opposite(ghost.direction));
    const back = maze.index(behind.x, behind.y);
    next = options.find((n) => n !== back) ?? options[0];
  }
  if (next !== undefined) ghost.direction = directionBetween(maze, start, next);
}`},collision:{file:`src/app/playground/games/maze-chase/maze-chase.entities.ts`,code:`/** Raio das hitboxes circulares, em casas */
export const HITBOX_RADIUS = 0.35;

/** Colis\xE3o entre c\xEDrculos (dist\xE2ncia < soma dos raios), com a dist\xE2ncia horizontal medida tamb\xE9m pelo t\xFAnel */
export function overlaps(maze: Maze, a: Actor, b: Actor): boolean {
  const pa = positionOf(a);
  const pb = positionOf(b);
  const rawDx = Math.abs(pa.x - pb.x);
  const dx = maze.tunnelRows.size ? Math.min(rawDx, maze.cols - rawDx) : rawDx;
  const dy = pa.y - pb.y;
  return dx * dx + dy * dy < (HITBOX_RADIUS * 2) ** 2;
}`},"maze-graph":{file:`src/app/playground/games/maze-chase/maze-chase.maze.ts`,code:`/**
 * Grade do labirinto e vizinhan\xE7a entre casas. Os t\xFAneis ligam as bordas
 * esquerda e direita de uma mesma linha: o grafo \xE9 "cil\xEDndrico" nessas linhas.
 */
export class Maze {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly Cell[];
  readonly pellets: readonly Pellet[];
  readonly playerStart: Tile;
  readonly door: Tile;
  readonly houseTiles: readonly Tile[];
  readonly bonusTile: Tile;
  readonly tunnelRows: ReadonlySet<number>;

  constructor(readonly layout: MazeLayout) {
    const rows = layout.rows;
    this.rows = rows.length;
    this.cols = rows[0].length;
    const cells: Cell[] = [];
    const pellets: Pellet[] = [];
    const house: Tile[] = [];
    const tunnels = new Set<number>();
    let player: Tile | null = null;
    let door: Tile | null = null;
    let bonus: Tile | null = null;
    rows.forEach((line, y) => {
      if (line.length !== this.cols) throw new Error(\`Linha \${y} do labirinto \${layout.id} com largura diferente\`);
      [...line].forEach((char, x) => {
        cells.push(char === '#' ? 'wall' : char === '-' ? 'door' : char === 'G' ? 'house' : 'path');
        pellets.push(char === '.' ? 1 : char === 'o' ? 2 : 0);
        if (char === 'P') player = { x, y };
        if (char === '-') door = { x, y };
        if (char === 'B') bonus = { x, y };
        if (char === 'G') house.push({ x, y });
        if (char === 'T') tunnels.add(y);
      });
    });
    if (!player || !door || !bonus || !house.length) throw new Error(\`Labirinto \${layout.id} incompleto\`);
    this.cells = cells;
    this.pellets = pellets;
    this.playerStart = player;
    this.door = door;
    this.bonusTile = bonus;
    this.houseTiles = house;
    this.tunnelRows = tunnels;
  }

  index(x: number, y: number): number {
    return y * this.cols + x;
  }

  tileOf(index: number): Tile {
    return { x: index % this.cols, y: Math.floor(index / this.cols) };
  }

  /** Casa logo acima da porta: por onde as sentinelas entram e saem da base */
  get doorExit(): Tile {
    return { x: this.door.x, y: this.door.y - 1 };
  }

  cell(x: number, y: number): Cell {
    if (y < 0 || y >= this.rows) return 'wall';
    return this.cells[this.index(this.wrapX(x), y)];
  }

  /** Coluna ap\xF3s atravessar um t\xFAnel (s\xF3 nas linhas com t\xFAnel) */
  wrapX(x: number): number {
    return (x + this.cols) % this.cols;
  }

  /** O jogador s\xF3 anda em caminhos; sentinelas voltando ou saindo da base tamb\xE9m usam porta e base */
  walkable(x: number, y: number, canUseHouse: boolean): boolean {
    if (y < 0 || y >= this.rows) return false;
    if ((x < 0 || x >= this.cols) && !this.tunnelRows.has(y)) return false;
    const cell = this.cell(x, y);
    return cell === 'path' || (canUseHouse && (cell === 'door' || cell === 'house'));
  }

  /** Vizinhos (cima, esquerda, baixo, direita) de uma casa, considerando t\xFAneis */
  neighbors(index: number, canUseHouse: boolean, out: number[] = []): number[] {
    out.length = 0;
    const x = index % this.cols;
    const y = (index - x) / this.cols;
    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.walkable(nx, ny, canUseHouse)) out.push(this.index(this.wrapX(nx), ny));
    }
    return out;
  }
}`},"maze-validation":{file:`src/app/playground/games/maze-chase/maze-chase.maze.ts`,code:`/**
 * Valida a conectividade com BFS a partir do in\xEDcio do jogador:
 * toda pastilha precisa ser alcan\xE7\xE1vel, e a base precisa ser alcan\xE7\xE1vel pelas sentinelas.
 */
export function validateMaze(maze: Maze): { unreachablePellets: number; houseReachable: boolean } {
  const reach = (canUseHouse: boolean) => {
    const seen = new Uint8Array(maze.cells.length);
    const start = maze.index(maze.playerStart.x, maze.playerStart.y);
    const queue = [start];
    seen[start] = 1;
    const buffer: number[] = [];
    for (let head = 0; head < queue.length; head++) {
      for (const next of maze.neighbors(queue[head], canUseHouse, buffer)) {
        if (!seen[next]) {
          seen[next] = 1;
          queue.push(next);
        }
      }
    }
    return seen;
  };
  const player = reach(false);
  const ghosts = reach(true);
  const unreachablePellets = maze.pellets.filter((p, i) => p !== 0 && !player[i]).length;
  const houseReachable = maze.houseTiles.every((t) => ghosts[maze.index(t.x, t.y)] === 1);
  return { unreachablePellets, houseReachable };
}`},queue:{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/** Fila FIFO sobre array com ponteiro de leitura: enfileirar e desenfileirar em O(1), sem shift() */
export class Queue<T> {
  private items: T[] = [];
  private head = 0;

  get size(): number {
    return this.items.length - this.head;
  }

  push(item: T): void {
    this.items.push(item);
  }

  shift(): T | undefined {
    if (this.head >= this.items.length) return undefined;
    const item = this.items[this.head++];
    if (this.head > 64 && this.head * 2 > this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return item;
  }
}`},"priority-queue":{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/**
 * Fila de prioridade (heap bin\xE1rio m\xEDnimo). Inser\xE7\xE3o e remo\xE7\xE3o em O(log n).
 * Empates s\xE3o desfeitos pela ordem de inser\xE7\xE3o, o que torna o A* determin\xEDstico.
 */
export class PriorityQueue<T> {
  private readonly heap: { item: T; priority: number; order: number }[] = [];
  private counter = 0;

  get size(): number {
    return this.heap.length;
  }

  push(item: T, priority: number): void {
    this.heap.push({ item, priority, order: this.counter++ });
    let i = this.heap.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(i, parent)) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  pop(): T | undefined {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (!top || !last) return undefined;
    if (this.heap.length) {
      this.heap[0] = last;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < this.heap.length && this.less(left, smallest)) smallest = left;
        if (right < this.heap.length && this.less(right, smallest)) smallest = right;
        if (smallest === i) break;
        this.swap(i, smallest);
        i = smallest;
      }
    }
    return top.item;
  }

  private less(a: number, b: number): boolean {
    const x = this.heap[a];
    const y = this.heap[b];
    return x.priority < y.priority || (x.priority === y.priority && x.order < y.order);
  }

  private swap(a: number, b: number): void {
    [this.heap[a], this.heap[b]] = [this.heap[b], this.heap[a]];
  }
}`},"reconstruct-path":{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/** Reconstr\xF3i o caminho seguindo os "pais" do destino at\xE9 a origem */
export function reconstructPath(parents: Int32Array, start: number, goal: number): number[] {
  const path: number[] = [];
  for (let node = goal; node !== start; node = parents[node]) {
    path.push(node);
    if (path.length > parents.length) throw new Error('Ciclo na reconstru\xE7\xE3o do caminho');
  }
  return path.reverse();
}`},heuristic:{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/**
 * Dist\xE2ncia Manhattan com "volta" horizontal quando o labirinto tem t\xFAneis.
 * Passar pelo t\xFAnel custa (largura \u2212 |dx|) passos horizontais, ent\xE3o
 * min(|dx|, largura \u2212 |dx|) + |dy| nunca superestima o custo real: a heur\xEDstica \xE9 admiss\xEDvel
 * (e consistente), e o A* continua encontrando caminhos de custo m\xEDnimo.
 */
export function heuristic(maze: Maze, from: number, to: number): number {
  const fx = from % maze.cols;
  const tx = to % maze.cols;
  const dy = Math.abs((from - fx) / maze.cols - (to - tx) / maze.cols);
  const dx = Math.abs(fx - tx);
  return (maze.tunnelRows.size ? Math.min(dx, maze.cols - dx) : dx) + dy;
}`},bfs:{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/** BFS: explora em camadas de dist\xE2ncia; em grafo de custo uniforme, o primeiro encontro \xE9 o caminho m\xEDnimo */
export class BfsPathfinder implements Pathfinder {
  readonly algorithm = 'bfs' as const;
  private readonly buffer: number[] = [];

  constructor(private readonly now: () => number = () => performance.now()) {}

  search(maze: Maze, request: SearchRequest): SearchResult {
    const started = this.now();
    const { start, goal } = request;
    if (start === goal) return emptyResult(true, this.now() - started, [start]);
    const parents = new Int32Array(maze.cells.length).fill(-1);
    const seen = new Uint8Array(maze.cells.length);
    const visited: number[] = [start];
    const queue = new Queue<number>();
    seen[start] = 1;
    for (const next of firstSteps(maze, request, this.buffer)) {
      seen[next] = 1;
      parents[next] = start;
      queue.push(next);
    }
    while (queue.size) {
      const node = queue.shift()!;
      visited.push(node);
      if (node === goal) {
        const path = reconstructPath(parents, start, goal);
        return { path, found: true, visited, cost: path.length, timeMs: this.now() - started };
      }
      for (const next of maze.neighbors(node, request.canUseHouse, this.buffer)) {
        if (seen[next]) continue;
        seen[next] = 1;
        parents[next] = node;
        queue.push(next);
      }
    }
    return emptyResult(false, this.now() - started, visited);
  }
}`},astar:{file:`src/app/playground/games/maze-chase/maze-chase.pathfinding.ts`,code:`/** A*: expande primeiro o n\xF3 com menor f = g (custo at\xE9 aqui) + h (estimativa at\xE9 o destino) */
export class AStarPathfinder implements Pathfinder {
  readonly algorithm = 'astar' as const;
  private readonly buffer: number[] = [];

  constructor(private readonly now: () => number = () => performance.now()) {}

  search(maze: Maze, request: SearchRequest): SearchResult {
    const started = this.now();
    const { start, goal } = request;
    if (start === goal) return emptyResult(true, this.now() - started, [start]);
    const size = maze.cells.length;
    const parents = new Int32Array(size).fill(-1);
    const cost = new Float64Array(size).fill(Infinity);
    const closed = new Uint8Array(size);
    const visited: number[] = [start];
    const open = new PriorityQueue<number>();
    cost[start] = 0;
    closed[start] = 1;
    for (const next of firstSteps(maze, request, this.buffer)) {
      cost[next] = 1;
      parents[next] = start;
      open.push(next, 1 + heuristic(maze, next, goal));
    }
    while (open.size) {
      const node = open.pop()!;
      if (closed[node]) continue;
      closed[node] = 1;
      visited.push(node);
      if (node === goal) {
        const path = reconstructPath(parents, start, goal);
        return { path, found: true, visited, cost: cost[goal], timeMs: this.now() - started };
      }
      for (const next of maze.neighbors(node, request.canUseHouse, this.buffer)) {
        const tentative = cost[node] + 1;
        if (closed[next] || tentative >= cost[next]) continue;
        cost[next] = tentative;
        parents[next] = node;
        open.push(next, tentative + heuristic(maze, next, goal));
      }
    }
    return emptyResult(false, this.now() - started, visited);
  }
}`},"state-machine":{file:`src/app/playground/games/maze-chase/maze-chase.state-machine.ts`,code:`export function transition(mode: GhostMode, event: GhostEvent): GhostMode {
  switch (mode) {
    case 'scatter':
    case 'chase':
      if (event.type === 'schedule') return event.mode;
      if (event.type === 'power') return 'frightened';
      return mode;
    case 'frightened':
      if (event.type === 'caught') return 'eaten';
      if (event.type === 'power-end') return event.mode;
      return mode;
    case 'eaten':
      return event.type === 'home' ? 'respawning' : mode;
    case 'respawning':
      return event.type === 'release' ? event.mode : mode;
  }
}`},schedule:{file:`src/app/playground/games/maze-chase/maze-chase.state-machine.ts`,code:`/**
 * Cronograma global de dispers\xE3o/persegui\xE7\xE3o: fases com dura\xE7\xE3o em ticks.
 * A \xFAltima fase dura indefinidamente. O cronograma fica parado enquanto o
 * n\xFAcleo de energia est\xE1 ativo (as sentinelas est\xE3o vulner\xE1veis).
 */
export class ModeScheduler {
  private phase = 0;
  private elapsed = 0;

  constructor(private readonly phases: readonly { mode: ScheduleMode; ticks: number }[]) {}

  get mode(): ScheduleMode {
    return this.phases[this.phase].mode;
  }

  /** Avan\xE7a um tick; devolve o novo modo quando h\xE1 troca de fase */
  tick(): ScheduleMode | null {
    const current = this.phases[this.phase];
    if (this.phase === this.phases.length - 1) return null;
    if (++this.elapsed < current.ticks) return null;
    this.phase++;
    this.elapsed = 0;
    return this.mode;
  }

  reset(): void {
    this.phase = 0;
    this.elapsed = 0;
  }
}`},"strategy-interface":{file:`src/app/playground/games/maze-chase/maze-chase.strategies.ts`,code:`/** Strategy Pattern: cada sentinela troca s\xF3 a regra que escolhe o destino; busca e movimento s\xE3o compartilhados */
export interface GhostStrategy {
  readonly id: GhostId;
  /** Canto do labirinto para onde vai na fase de dispers\xE3o */
  scatterCorner(maze: Maze): Tile;
  chaseTarget(context: StrategyContext): TargetDecision;
}`},strategies:{file:`src/app/playground/games/maze-chase/maze-chase.strategies.ts`,code:`/** Perseguidor: vai direto \xE0 casa atual do jogador */
export class ChaserStrategy implements GhostStrategy {
  readonly id = 'chaser' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: maze.cols - 2, y: 1 });
  }
  chaseTarget({ maze, player }: StrategyContext): TargetDecision {
    return decide(maze, player, 'chase');
  }
}

/** Emboscador: mira algumas casas \xE0 frente do jogador, na dire\xE7\xE3o em que ele se move */
export class AmbusherStrategy implements GhostStrategy {
  readonly id = 'ambusher' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: 1, y: 1 });
  }
  chaseTarget({ maze, player, playerDirection, config }: StrategyContext): TargetDecision {
    return decide(maze, ahead(player, playerDirection, config.lookahead), 'intercept');
  }
}

/**
 * Estrategista: toma um ponto \xE0 frente do jogador e o reflete em rela\xE7\xE3o ao perseguidor
 * (alvo = 2\xB7piv\xF4 \u2212 perseguidor). Assim chega pelo lado oposto ao do perseguidor, cercando o jogador.
 */
export class StrategistStrategy implements GhostStrategy {
  readonly id = 'strategist' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: maze.cols - 2, y: maze.rows - 2 });
  }
  chaseTarget({ maze, player, playerDirection, chaser, config }: StrategyContext): TargetDecision {
    const pivot = ahead(player, playerDirection, Math.max(1, Math.floor(config.lookahead / 2)));
    return decide(maze, { x: 2 * pivot.x - chaser.x, y: 2 * pivot.y - chaser.y }, 'flank');
  }
}

/**
 * Imprevis\xEDvel: longe do jogador, persegue; perto, costuma recuar para o seu canto.
 * A escolha usa um gerador aleat\xF3rio injetado (com semente nos testes), com chance configur\xE1vel de insistir.
 */
export class WandererStrategy implements GhostStrategy {
  readonly id = 'wanderer' as const;
  scatterCorner(maze: Maze): Tile {
    return nearestWalkable(maze, { x: 1, y: maze.rows - 2 });
  }
  chaseTarget({ maze, player, self, config, rng }: StrategyContext): TargetDecision {
    const distance = Math.abs(player.x - self.x) + Math.abs(player.y - self.y);
    if (distance > config.wandererRadius || rng() < config.wandererChaseChance) return decide(maze, player, 'chase');
    return decide(maze, this.scatterCorner(maze), 'retreat');
  }
}`},"game-loop":{file:`src/app/playground/core/game-loop.ts`,code:`private tick(now: number): void {
  const step = Math.max(16, this.interval());
  this.accumulator = Math.min(this.accumulator + (now - this.last), step * 5);
  this.last = now;
  while (this.accumulator >= step && this.running) {
    this.accumulator -= step;
    this.update();
    this.dirty = true;
  }
  if (this.dirty) {
    this.dirty = false;
    this.render();
  }
  if (this.running) this.frame = this.scheduler.requestAnimationFrame((t) => this.tick(t));
}`},"seeded-random":{file:`src/app/playground/core/random.ts`,code:`/**
 * Gerador pseudoaleat\xF3rio Mulberry32 (r\xE1pido, 32 bits, reproduz\xEDvel pela semente).
 * O estado \xE9 um \xFAnico inteiro: pode ser salvo e restaurado (ex.: ao mover o treino para um Web Worker).
 */
export class Mulberry32 {
  state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}`},"fisher-yates":{file:`src/app/playground/core/random.ts`,code:`/** Embaralhamento Fisher-Yates: O(n), cada permuta\xE7\xE3o com a mesma probabilidade */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}`}};var Pt=[`canvas`];var kt=[`board`];var Et=(n,e)=>e.id;function At(n,e){if(n&1&&(Ci(0,`span`),lw(1),qc()),n&2){xD(2);let t=Ew(1);Qv(),yh(t.paused)}}function It(n,e){if(n&1){let t=TD();Ci(0,`div`,25),dD(1,At,2,1,`span`),Ci(2,`button`,26),Jp(`click`,function(a){return hu(t),xD().start(),gu(a.stopPropagation())}),lw(3),qc()()}if(n&2){let t=xD(),s=Ew(1);lh(`mc-overlay-dev`,t.devMode()),Qv(),pD(t.phase()===`paused`?1:-1),Qv(2),Yc(` `,t.phase()===`paused`?s.resume:s.start,` `)}}function Ot(n,e){if(n&1){let t=TD();Ci(0,`button`,19),Jp(`click`,function(){hu(t);let a=xD();return gu(a.pause())}),lw(1),qc()}if(n&2){xD();let t=Ew(1);Qv(),yh(t.pause)}}function Rt(n,e){if(n&1){let t=TD();Ci(0,`button`,19),Jp(`click`,function(){hu(t);let a=xD();return gu(a.start())}),lw(1),qc()}if(n&2){let t=xD(),s=Ew(1);Qv(),yh(t.phase()===`paused`?s.resume:s.start)}}function Dt(n,e){if(n&1){let t=TD();Ci(0,`button`,19),Jp(`click`,function(){hu(t);let a=xD(2);return gu(a.pause())}),lw(1),qc()}if(n&2){xD(2);let t=Ew(1);Qv(),yh(t.pause)}}function Nt(n,e){if(n&1){let t=TD();Ci(0,`button`,19),Jp(`click`,function(){hu(t);let a=xD(2);return gu(a.start())}),lw(1),qc()}if(n&2){let t=xD(2),s=Ew(1);Qv(),yh(t.phase()===`paused`?s.resume:s.start)}}function Lt(n,e){if(n&1&&(Ci(0,`p`,33),lw(1),qc()),n&2){xD(2);let t=Ew(0);Qv(),yh(t.assisted)}}function Ft(n,e){if(n&1){let t=TD();Ci(0,`li`)(1,`label`)(2,`input`,41),Jp(`change`,function(){let a=hu(t).$implicit,i=xD(2);return gu(i.toggleOverlay(a))}),qc(),lw(3),qc()()}if(n&2){let t=e.$implicit,s=xD(2),a=Ew(0);Qv(2),qp(`checked`,s.overlay()[t]),Qv(),Yc(` `,a.overlay[t],` `)}}function Vt(n,e){if(n&1&&(Ci(0,`tr`)(1,`th`,42),Gp(2,`span`,43),lw(3),qc(),Ci(4,`td`),lw(5),qc(),Ci(6,`td`),lw(7),qc(),Ci(8,`td`),lw(9),qc(),Ci(10,`td`),lw(11),qc(),Ci(12,`td`),lw(13),qc(),Ci(14,`td`),lw(15),qc(),Ci(16,`td`),lw(17),qc(),Ci(18,`td`),lw(19),qc()()),n&2){let t=e.$implicit;xD(2);let s=Ew(0);Qv(2),ch(`background`,t.color),Qv(),yh(s.ghost[t.id]),Qv(2),yh(s.strategy[t.id]),Qv(2),yh(s.mode[t.mode]),Qv(2),yh(t.target),Qv(2),yh(t.intent?s.intent[t.intent]:s.none),Qv(2),yh(t.path),Qv(2),yh(t.visited),Qv(2),yh(t.cost),Qv(2),yh(t.ms)}}function qt(n,e){if(n&1){let t=TD();Ci(0,`section`,23)(1,`header`,27)(2,`h2`),lw(3),qc(),Ci(4,`p`),lw(5),qc()(),Ci(6,`div`,28)(7,`section`,29)(8,`h3`),lw(9),qc(),Ci(10,`div`,15),dD(11,Dt,2,1,`button`,16)(12,Nt,2,1,`button`,16),Ci(13,`button`,30),Jp(`click`,function(){hu(t);let a=xD();return gu(a.stepOnce())}),lw(14),qc()(),Ci(15,`app-option-picker`,31),Jp(`valueChange`,function(a){hu(t);let i=xD();return gu(i.setSpeed(a))}),qc(),Ci(16,`app-option-picker`,31),Jp(`valueChange`,function(a){hu(t);let i=xD();return gu(i.setAlgorithm(a))}),qc(),Ci(17,`p`,32),lw(18),qc(),dD(19,Lt,2,1,`p`,33),qc(),Ci(20,`section`,29)(21,`h3`),lw(22),qc(),Ci(23,`ul`,34),mD(24,Ft,4,2,`li`,null,gD),qc()(),Ci(26,`section`,29)(27,`h3`),lw(28),qc(),Ci(29,`dl`,35)(30,`div`)(31,`dt`),lw(32),qc(),Ci(33,`dd`),lw(34),qc()(),Ci(35,`div`)(36,`dt`),lw(37),qc(),Ci(38,`dd`),lw(39),qc()(),Ci(40,`div`)(41,`dt`),lw(42),qc(),Ci(43,`dd`),lw(44),qc()(),Ci(45,`div`)(46,`dt`),lw(47),qc(),Ci(48,`dd`),lw(49),qc()(),Ci(50,`div`)(51,`dt`),lw(52),qc(),Ci(53,`dd`),lw(54),qc()(),Ci(55,`div`)(56,`dt`),lw(57),qc(),Ci(58,`dd`),lw(59),qc()(),Ci(60,`div`)(61,`dt`),lw(62),qc(),Ci(63,`dd`),lw(64),qc()(),Ci(65,`div`)(66,`dt`),lw(67),qc(),Ci(68,`dd`),lw(69),qc()()(),Ci(70,`p`,32),lw(71),qc()()(),Ci(72,`section`,36)(73,`h3`),lw(74),qc(),Ci(75,`div`,37)(76,`table`,38)(77,`caption`,39),lw(78),qc(),Ci(79,`thead`)(80,`tr`)(81,`th`,40),lw(82),qc(),Ci(83,`th`,40),lw(84),qc(),Ci(85,`th`,40),lw(86),qc(),Ci(87,`th`,40),lw(88),qc(),Ci(89,`th`,40),lw(90),qc(),Ci(91,`th`,40),lw(92),qc(),Ci(93,`th`,40),lw(94),qc(),Ci(95,`th`,40),lw(96),qc(),Ci(97,`th`,40),lw(98),qc()()(),Ci(99,`tbody`),mD(100,Vt,20,11,`tr`,null,Et),qc()()()()()}if(n&2){let t=xD(),s=Ew(0),a=t.perf();Wp(`aria-label`,s.devTitle),Qv(3),yh(s.devTitle),Qv(2),yh(s.devIntro),Qv(4),yh(s.execution),Qv(2),pD(t.phase()===`running`?11:t.phase()!==`over`?12:-1),Qv(2),qp(`disabled`,t.phase()===`running`||t.phase()===`over`),Qv(),Yc(` `,s.step,` `),Qv(),qp(`label`,s.speed)(`options`,t.speedOptions)(`value`,t.speed()),Qv(),qp(`label`,s.algorithm)(`options`,t.algorithmOptions())(`value`,t.algorithm()),Qv(2),yh(s.algorithmNote),Qv(),pD(t.assisted()?19:-1),Qv(3),yh(s.overlays),Qv(2),yD(t.overlayKeys),Qv(4),yh(s.performance),Qv(4),yh(s.perf.fps),Qv(2),yh(a.fps),Qv(3),yh(s.perf.update),Qv(2),yh(a.updateMs),Qv(3),yh(s.perf.render),Qv(2),yh(a.renderMs),Qv(3),yh(s.perf.ai),Qv(2),yh(a.aiMs),Qv(3),yh(s.perf.searchesPerSecond),Qv(2),yh(a.searchesPerSecond),Qv(3),yh(s.perf.searches),Qv(2),yh(a.searches),Qv(3),yh(s.perf.visited),Qv(2),yh(a.visited),Qv(3),yh(s.perf.avgVisited),Qv(2),yh(a.avgVisited),Qv(2),yh(s.perfNote),Qv(3),yh(s.aiPanel),Qv(),Wp(`aria-label`,s.aiCaption),Qv(3),yh(s.aiCaption),Qv(4),yh(s.col.sentinel),Qv(2),yh(s.col.strategy),Qv(2),yh(s.col.mode),Qv(2),yh(s.col.target),Qv(2),yh(s.col.intent),Qv(2),yh(s.col.path),Qv(2),yh(s.col.visited),Qv(2),yh(s.col.cost),Qv(2),yh(s.col.ms),Qv(2),yD(t.ghostRows())}}var P=`maze-chase`;var lt=[`astar`,`bfs`];var Bt=[`0.25`,`0.5`,`1`,`2`];var ht=[`grid`,`coordinates`,`hitboxes`,`paths`,`visited`,`scatter`];var Gt={grid:!1,coordinates:!1,hitboxes:!1,paths:!0,visited:!0,scatter:!1};var Ht=250;var dt=1e3;var Ut=n=>{let e=n;return typeof e==`object`&&e!==null&&typeof e.dev==`boolean`&&typeof e.sound==`boolean`&&typeof e.volume==`number`&&e.volume>=0&&e.volume<=1&&typeof e.overlay==`object`&&e.overlay!==null&&ht.every(t=>typeof e.overlay[t]==`boolean`)};var ct={fps:0,updateMs:`0.000`,renderMs:`0.000`,aiMs:`0.000`,searchesPerSecond:0,searches:0,visited:0,avgVisited:0};var Bn=(()=>{class n extends k$1{constructor(){super(...arguments),this.records=D(D$1),this.rng=u,this.content=$e,this.snippets=rt,this.t=M(We),this.pg=k(),this.overlayKeys=ht,this.colors=I,this.settings=this.records.load(P,`settings`,Ut,{dev:!1,overlay:F$1({},Gt),sound:!1,volume:.4}),this.level=Go(this.records.preference(P,`level`,A,`medium`)),this.algorithm=Go(this.records.preference(P,`algorithm`,lt,`astar`)),this.speed=Go(`1`),this.devMode=Go(this.settings.dev),this.overlay=Go(F$1({},this.settings.overlay)),this.soundOn=Go(this.settings.sound),this.volume=Go(this.settings.volume),this.assisted=Go(!1),this.engine=this.createEngine(),this.hud=Go(this.readHud()),this.ghostRows=Go([]),this.perf=Go(ct),this.best=Go(this.records.best(P,this.level())?.value??0),this.newRecord=Go(!1),this.showResult=Go(!1),this.width=Pw(()=>this.hudMazeSize().cols*f),this.height=Pw(()=>this.hudMazeSize().rows*f),this.hudMazeSize=Go({cols:this.engine.maze.cols,rows:this.engine.maze.rows}),this.canvas=$P(`canvas`),this.board=$P.required(`board`),this.sound=new J(this.settings.sound,this.settings.volume),this.frame=0,this.lastPanel=0,this.window=this.emptyWindow(),this.levelOptions=Pw(()=>A.map(t=>({value:t,label:this.pg().levels[t]}))),this.algorithmOptions=Pw(()=>lt.map(t=>({value:t,label:this.t().algorithms[t]}))),this.speedOptions=Bt.map(t=>({value:t,label:`${t}\xD7`})),this.stats=Pw(()=>{let t=this.pg(),s=this.t(),a=this.hud(),i=Math.floor(a.seconds/60),o=String(a.seconds%60).padStart(2,`0`);return[{label:t.stats.score,value:a.score},{label:t.stats.best,value:this.best()},{label:t.stats.level,value:a.level},{label:s.lives,value:a.lives},{label:s.left,value:a.left},{label:s.time,value:`${i}:${o}`}]}),this.status=Pw(()=>{switch(this.phase()){case`ready`:return this.t().ready;case`paused`:return this.pg().pausedHint;default:return this.t().enginePhase[this.hud().enginePhase]}})}ngAfterViewInit(){this.render()}ngOnDestroy(){super.ngOnDestroy(),this.sound.destroy()}setLevel(t){this.level.set(t),this.records.savePreference(P,`level`,t),this.reset()}setAlgorithm(t){this.algorithm.set(t),this.records.savePreference(P,`algorithm`,t),this.engine.setAlgorithm(t)}setSpeed(t){this.speed.set(t),t!==`1`&&this.assisted.set(!0)}toggleDev(){this.devMode.update(t=>!t),this.saveSettings(),this.lastPanel=0,this.refreshPanels(performance.now()),this.render()}toggleOverlay(t){this.overlay.update(s=>G$1(F$1({},s),{[t]:!s[t]})),this.saveSettings(),this.render()}toggleSound(){this.soundOn.update(t=>!t),this.applySound()}setVolume(t){this.volume.set(Math.max(0,Math.min(1,t/100))),this.applySound()}stepOnce(){this.phase()===`running`||this.phase()===`over`||(this.assisted.set(!0),this.update(),this.lastPanel=0,this.refreshPanels(performance.now()),this.render())}move(t){this.phase()!==`over`&&(this.engine.request(t),this.phase()!==`running`&&this.start())}onKeydown(t){let s=h(t.key);s?(t.preventDefault(),this.move(s)):t.key===` `||t.key===`p`||t.key===`P`?(t.preventDefault(),this.togglePause()):t.key===`Enter`&&(t.preventDefault(),this.phase()===`over`?this.restart():this.phase()!==`running`&&this.start())}pause(){super.pause(),this.lastPanel=0,this.refreshPanels(performance.now())}interval(){return 1e3/60/Math.min(1,Number(this.speed()))}resetState(){this.showResult.set(!1),this.newRecord.set(!1),this.assisted.set(this.speed()!==`1`),this.best.set(this.records.best(P,this.level())?.value??0),this.engine=this.createEngine(),this.hudMazeSize.set({cols:this.engine.maze.cols,rows:this.engine.maze.rows}),this.window=this.emptyWindow(),this.hud.set(this.readHud()),this.lastPanel=0,this.refreshPanels(performance.now())}update(){let t=this.speed()===`2`?2:1,s=this.engine,a=s.metrics.searchTimeMs,i=s.metrics.searches,o=performance.now();for(let r=0;r<t&&s.phase!==`over`;r++)s.step(),this.afterStep();let d=this.window;d.updateMs+=performance.now()-o,d.updates+=t,d.aiMs+=s.metrics.searchTimeMs-a,d.searches+=s.metrics.searches-i,s.phase===`over`&&this.phase()!==`over`&&this.finish()}render(){let t=this.canvas()?.nativeElement;if(!t)return;let s=performance.now();ot(t,this.engine,this.devMode()?this.overlay():null,this.frame++,this.a11y.reduceMotion());let a=performance.now();this.window.renderMs+=a-s,this.window.frames++,this.phase()===`running`&&this.refreshPanels(a)}afterStep(){let t=this.engine;t.events.length&&this.sound.play(t.events);let s=this.hud(),a=Math.floor(t.playTicks/60);(s.score!==t.score||s.lives!==t.lives||s.level!==t.level||s.left!==t.pelletsLeft||s.seconds!==a||s.enginePhase!==t.phase)&&(this.hud.set(this.readHud()),s.level!==t.level&&this.hudMazeSize.set({cols:t.maze.cols,rows:t.maze.rows}))}refreshPanels(t){if(!this.devMode()||t-this.lastPanel<Ht)return;this.lastPanel=t;let s=this.t(),a=this.engine;this.ghostRows.set(a.ghosts.map(r=>{let p=r.lastSearch;return{id:r.id,color:I[r.id],mode:r.mode,target:r.target?`(${r.target.x}, ${r.target.y})`:s.none,intent:r.decision?.intent??null,path:p?.path.length??0,visited:p?.visited.length??0,cost:p?.found?p.cost:0,ms:(p?.timeMs??0).toFixed(3)}}));let i=this.window,o=t-i.start,d=a.metrics;if(o>=dt||this.perf()===ct||this.phase()!==`running`){let r=Math.max(o,1)/1e3;this.perf.set({fps:Math.round(i.frames/r),updateMs:(i.updates?i.updateMs/i.updates:0).toFixed(3),renderMs:(i.frames?i.renderMs/i.frames:0).toFixed(3),aiMs:(i.updates?i.aiMs/i.updates:0).toFixed(3),searchesPerSecond:Math.round(i.searches/r),searches:d.searches,visited:d.visitedNodes,avgVisited:d.searches?Math.round(d.visitedNodes/d.searches):0}),o>=dt&&(this.window=this.emptyWindow(t))}}finish(){this.end();let t=this.engine;this.records.recordGame(P,!1,this.level()),!this.assisted()&&t.score>0&&this.records.submit(P,this.level(),t.score,`max`)&&(this.newRecord.set(!0),this.best.set(t.score)),this.showResult.set(!0)}createEngine(){return new Z({difficulty:this.level(),rng:this.rng,algorithm:this.algorithm()})}readHud(){let t=this.engine;return{score:t.score,lives:t.lives,level:t.level,left:t.pelletsLeft,seconds:Math.floor(t.playTicks/60),enginePhase:t.phase}}emptyWindow(t=performance.now()){return{start:t,frames:0,renderMs:0,updates:0,updateMs:0,aiMs:0,searches:0}}applySound(){this.sound.configure(this.soundOn(),this.volume()),this.saveSettings()}saveSettings(){this.records.save(P,`settings`,{dev:this.devMode(),overlay:this.overlay(),sound:this.soundOn(),volume:this.volume()})}static{this.ɵfac=(()=>{let t;return function(a){return(t||(t=fy(n)))(a||n)}})()}static{this.ɵcmp=mI({type:n,selectors:[[`app-maze-chase`]],viewQuery:function(s,a){s&1&&rh(a.canvas,Pt,5)(a.board,kt,5),s&2&&FD(2)},features:[Mp],decls:36,vars:34,consts:[[`board`,``],[`canvas`,``],[`game`,`maze-chase`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`mc-hint`,1,`pg-focus`,`mc-board`,3,`keydown`,`appSwipe`,`tap`],[`aria-hidden`,`true`,1,`pg-canvas`],[1,`pg-overlay`,3,`mc-overlay-dev`],[`id`,`mc-hint`,1,`pg-hint`,`pg-desktop`],[1,`pg-touch`,3,`move`],[`type`,`button`,1,`dp-mid`,3,`click`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`,`disabled`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[1,`mc-sound`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`mc-volume`],[`type`,`range`,`min`,`0`,`max`,`100`,`step`,`5`,3,`input`,`value`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`mc-dev-toggle`,3,`click`],[`id`,`mc-dev`,1,`mc-dev`],[`kind`,`lose`,3,`playAgain`,`closed`,`open`,`message`,`newRecord`],[1,`pg-overlay`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`,3,`click`],[1,`mc-dev-head`],[1,`mc-dev-grid`],[1,`mc-card`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[3,`valueChange`,`label`,`options`,`value`],[1,`pg-hint`],[1,`mc-assisted`],[1,`mc-checks`],[1,`mc-perf`],[1,`mc-card`,`mc-ai`],[`tabindex`,`0`,`role`,`region`,1,`mc-table-wrap`],[1,`mc-table`],[1,`visually-hidden`],[`scope`,`col`],[`type`,`checkbox`,3,`change`,`checked`],[`scope`,`row`],[`aria-hidden`,`true`,1,`mc-swatch`]],template:function(s,a){if(s&1&&(_h(0)(1),Ci(2,`app-game-page`,2)(3,`div`,3)(4,`div`,4)(5,`p`,5),lw(6),qc(),Ci(7,`div`,6,0),Jp(`keydown`,function(o){return a.onKeydown(o)})(`appSwipe`,function(o){return a.move(o)})(`tap`,function(){return a.togglePause()}),Gp(9,`canvas`,7,1),dD(11,It,4,4,`div`,8),qc(),Ci(12,`p`,9),lw(13),qc(),Ci(14,`app-direction-pad`,10),Jp(`move`,function(o){return a.move(o)}),Ci(15,`button`,11),Jp(`click`,function(){return a.togglePause()}),lw(16),qc()()(),Ci(17,`aside`,12)(18,`app-option-picker`,13),Jp(`valueChange`,function(o){return a.setLevel(o)}),qc(),Gp(19,`app-game-stats`,14),Ci(20,`div`,15),dD(21,Ot,2,1,`button`,16)(22,Rt,2,1,`button`,16),Ci(23,`button`,17),Jp(`click`,function(){return a.restart()}),lw(24),qc()(),Ci(25,`div`,18)(26,`button`,19),Jp(`click`,function(){return a.toggleSound()}),lw(27),qc(),Ci(28,`label`,20)(29,`span`),lw(30),qc(),Ci(31,`input`,21),Jp(`input`,function(o){return a.setVolume(o.target.valueAsNumber)}),qc()()(),Ci(32,`button`,22),Jp(`click`,function(){return a.toggleDev()}),lw(33),qc()()(),dD(34,qt,102,46,`section`,23),Ci(35,`app-result-dialog`,24),Jp(`playAgain`,function(){return a.restart()})(`closed`,function(){return a.showResult.set(!1)}),qc()()),s&2){let i=vw(a.t());Qv();let o=vw(a.pg()),d=a.hud();Qv(),qp(`content`,a.content)(`snippets`,a.snippets),Qv(4),yh(a.status()),Qv(),Wp(`aria-label`,i.canvas(d.score,d.lives,d.level,d.left)),Qv(2),ch(`aspect-ratio`,a.width()+` / `+a.height()),Qv(2),pD(a.phase()===`ready`||a.phase()===`paused`?11:-1),Qv(2),yh(o.focusHint),Qv(2),Wp(`aria-label`,a.phase()===`running`?o.pause:o.resume),Qv(),Yc(` `,a.phase()===`running`?`II`:`▶`,` `),Qv(),Wp(`aria-label`,o.controlsLabel),Qv(),qp(`label`,o.difficulty)(`options`,a.levelOptions())(`value`,a.level())(`disabled`,a.phase()===`running`),Qv(),qp(`items`,a.stats()),Qv(2),pD(a.phase()===`running`?21:a.phase()!==`over`?22:-1),Qv(3),yh(o.restart),Qv(2),Wp(`aria-pressed`,a.soundOn()),Qv(),vh(` `,i.sound,`: `,a.soundOn()?i.soundOn:i.soundOff,` `),Qv(3),yh(i.volume),Qv(),qp(`value`,a.volume()*100)(`disabled`,!a.soundOn()),Qv(),lh(`pg-btn-active`,a.devMode()),Wp(`aria-pressed`,a.devMode()),Qv(),Yc(` </> `,a.devMode()?i.devOff:i.devOn,` `),Qv(),pD(a.devMode()?34:-1),Qv(),qp(`open`,a.showResult())(`message`,i.over(d.score,d.level)+(a.assisted()?` `+i.assistedOver:``))(`newRecord`,a.newRecord())}},dependencies:[Gt$1,y,Rt$1,B$1,j,x],styles:[`.mc-board[_ngcontent-%COMP%]{position:relative;width:min(100%,460px);touch-action:none}.mc-board[_ngcontent-%COMP%]   .pg-canvas[_ngcontent-%COMP%]{width:100%}.dp-mid[_ngcontent-%COMP%]{width:100%;height:100%;border:1px solid var(--%NS%accent-border);border-radius:14px;background:var(--%NS%accent-soft);color:var(--%NS%accent);font-weight:800;cursor:pointer}.mc-sound[_ngcontent-%COMP%]{display:grid;gap:10px}.mc-volume[_ngcontent-%COMP%]{display:grid;gap:4px;font:500 .75rem var(--%NS%font-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--%NS%text-soft)}.mc-volume[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:100%;accent-color:var(--%NS%accent)}.mc-dev-toggle[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono)}.mc-dev[_ngcontent-%COMP%]{display:grid;gap:16px;margin-top:24px;padding:18px;border:1px dashed var(--%NS%accent-border);border-radius:var(--%NS%radius-lg);background:var(--%NS%surface)}.mc-dev-head[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{margin:0 0 4px;font:700 1.05rem var(--%NS%font-mono);color:var(--%NS%heading)}.mc-dev-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;color:var(--%NS%text-soft)}.mc-dev-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.mc-card[_ngcontent-%COMP%]{display:grid;align-content:start;gap:12px;min-width:0;padding:14px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2)}.mc-card[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{margin:0;font:600 .8rem var(--%NS%font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--%NS%heading)}.mc-card[_ngcontent-%COMP%]   .pg-hint[_ngcontent-%COMP%]{margin:0}.mc-assisted[_ngcontent-%COMP%]{margin:0;padding:8px 10px;border-radius:var(--%NS%radius-sm);border:1px solid var(--%NS%warning);color:var(--%NS%heading);font-size:.85rem}.mc-checks[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.mc-checks[_ngcontent-%COMP%]   label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;cursor:pointer}.mc-checks[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:18px;height:18px;accent-color:var(--%NS%accent)}.mc-perf[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}.mc-perf[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{display:grid;gap:2px}.mc-perf[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%]{font-size:.75rem;color:var(--%NS%text-soft)}.mc-perf[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:600 .95rem var(--%NS%font-mono);color:var(--%NS%heading)}.mc-table-wrap[_ngcontent-%COMP%]{overflow-x:auto}.mc-table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;font-size:.85rem}.mc-table[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .mc-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:6px 8px;border-bottom:1px solid var(--%NS%border);text-align:left;white-space:nowrap}.mc-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono)}.mc-table[_ngcontent-%COMP%]   thead[_ngcontent-%COMP%]   th[_ngcontent-%COMP%]{font:600 .72rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%text-soft)}.mc-swatch[_ngcontent-%COMP%]{display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:3px}.mc-board[_ngcontent-%COMP%]   .pg-overlay.mc-overlay-dev[_ngcontent-%COMP%]{inset:auto 8px 8px auto;grid-auto-flow:column;padding:6px 8px;border:1px solid var(--%NS%border);background:color-mix(in srgb,var(--%NS%surface) 92%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none;font-size:.85rem}`]})}}return n})();export{Bn as MazeChaseComponent};