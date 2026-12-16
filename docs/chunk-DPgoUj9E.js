import{n as E,r as F}from"./chunk-DOsPjs8E.js";import{Fn as nD,Gn as qp,In as nw,Kn as rD,Ln as oD,On as lh,Pt as Vp,Qn as su,Xn as sD,Zn as sI,_ as Dp,_n as iD,an as ey,dn as fw,dr as wD,dt as QD,er as th,fn as gD,ir as uh,lt as Pv,nn as eh,nr as tw,o as Bc,on as fD,ot as Pc,p as D$1,pn as gh,r as AP,t as $o$1,tn as eD,un as fh,vn as iu,w as Fp,wn as jp,yr as yi$1,zt as Zp}from"./chunk-CR-jkG-Y.js";import{y as T}from"./main-PWDM2PXD.js";import{t as y}from"./chunk-B6hNrnRZ.js";import{a as k,n as D$2,r as M$1}from"./chunk-BSwISyuU.js";import{a as o,c as Ke$1,o as u,s as He}from"./chunk-CfJ767pC.js";import{t as c}from"./chunk-4YYwwiFT.js";import{i as k$1,t as H}from"./chunk-DAVmwiPc.js";var j=.016666666666666666;var ct=7;var M={gravity:1800,maxFall:520,runSpeed:140,speedBoostRun:205,groundAccel:1300,groundFriction:1700,iceAccel:360,iceFriction:140,airAccel:850,airFriction:220,jumpVelocity:470,superJumpVelocity:585,jumpCut:.45,coyoteTicks:6,jumpBufferTicks:7,windAccel:520,stompBounce:330};var dt={w:12,h:14};var We={superJump:720,speed:600,invincibility:480};var pe={coin:10,brick:10,enemy:100,powerUp:50,boss:1e3,checkpoint:0,timeBonusPerSecond:10,distance:1};var qt=3;var Xe=90;var ve={toggleTicks:150,crumbleTicks:30,crumbleRespawnTicks:180,firePeriod:150,fireActive:60};var P=32;var be=14;var pt=1;var mt=2;pt+mt+1;var ht=1;var Jt=6;var Zt=[`0.25`,`0.5`,`1`,`2`];var ue=.001;function we(e,n,t,o){return{x:e,y:n,w:t,h:o,vx:0,vy:0,onGround:!1,ground:0,platform:null,wall:0,ceiling:null,contacts:[]}}function Q(e,n,t,o,i=M.maxFall){return e.vx+=n*o,e.vy=Math.min(e.vy+t*o,i),{dx:e.vx*o,dy:e.vy*o}}function W(e,n,t,o){e.wall=0,e.ceiling=null,e.contacts.length=0,Vn(e,n,t),e.onGround=!1,e.platform=null,Hn(e,n,o)}function Vn(e,n,t){if(t===0)return;let o=Math.ceil(Math.abs(t)/ct),i=t/o,a=Math.floor(e.y/16),r=Math.floor((e.y+e.h-ue)/16);for(let s=0;s<o;s++){e.x+=i;let c=i>0?Math.floor((e.x+e.w-ue)/16):Math.floor(e.x/16);for(let u=a;u<=r;u++)if(n.solidity(c,u)===1){e.x=i>0?c*16-e.w:(c+1)*16,e.vx=0,e.wall=i>0?1:-1,e.contacts.push({x:i>0?c*16:(c+1)*16,y:e.y+e.h/2,nx:-e.wall,ny:0});return}}}function Hn(e,n,t){if(t===0)return;let o=Math.ceil(Math.abs(t)/ct),i=t/o,a=Math.floor(e.x/16),r=Math.floor((e.x+e.w-ue)/16);for(let s=0;s<o;s++){let c=e.y+e.h;if(e.y+=i,i>0){let u=Math.floor((e.y+e.h-ue)/16),g=u*16;for(let x=a;x<=r;x++){let b=n.solidity(x,u);if(b===1||b===2&&c<=g+ue){Qt(e,g,n.map.get(x,u),(x+.5)*16);return}}for(let x of n.platforms)if(n.checks++,e.x+e.w>x.x&&e.x<x.x+x.w&&c<=x.y+ue&&e.y+e.h>=x.y){Qt(e,x.y,0,e.x+e.w/2),e.platform=x;return}}else{let u=Math.floor(e.y/16),g=-1;for(let x=a;x<=r;x++)n.solidity(x,u)===1&&(g<0||Math.abs((x+.5)*16-(e.x+e.w/2))<Math.abs((g+.5)*16-(e.x+e.w/2)))&&(g=x);if(g>=0){e.y=(u+1)*16,e.vy=0,e.ceiling={col:g,row:u},e.contacts.push({x:e.x+e.w/2,y:e.y,nx:0,ny:1});return}}}}function Qt(e,n,t,o){e.y=n-e.h,e.vy=0,e.onGround=!0,e.ground=t,e.contacts.push({x:o,y:n,nx:0,ny:-1})}function _e(e,n){let t=Math.floor(e.x/16),o=Math.floor((e.x+e.w-ue)/16),i=Math.floor(e.y/16),a=Math.floor((e.y+e.h-ue)/16);for(let r=i;r<=a;r++)for(let s=t;s<=o;s++)if(n(s,r)===!0)return}function Ye(e,n){let t=null;return _e(e,(o,i)=>{let a=n(o,i),r=o*16,s=i*16;return a===7&&en(e,r,s+4,16,12)?t=`lava`:a===6&&en(e,r+2,s+8,12,8)&&(t??=`spikes`),t===`lava`}),t}function en(e,n,t,o,i){return e.x<n+o&&e.x+e.w>n&&e.y<t+i&&e.y+e.h>t}var Gn={"moss-golem":{id:`moss-golem`,w:28,h:28,stages:[{hp:3,attacks:[`charge`,`charge`,`leap`],speed:150,telegraph:45,recover:90,flying:!1,scene:null}]},"crystal-bat":{id:`crystal-bat`,w:26,h:18,stages:[{hp:3,attacks:[`volley`,`swoop`],speed:120,telegraph:40,recover:100,flying:!0,scene:null}]},"frost-sentinel":{id:`frost-sentinel`,w:26,h:30,stages:[{hp:4,attacks:[`leap`,`volley`,`charge`],speed:165,telegraph:38,recover:85,flying:!1,scene:null}]},"shadow-architect":{id:`shadow-architect`,w:28,h:30,stages:[{hp:3,attacks:[`charge`,`volley`],speed:160,telegraph:40,recover:85,flying:!1,scene:null},{hp:3,attacks:[`swoop`,`volley`],speed:130,telegraph:36,recover:95,flying:!0,scene:`lava-floor`},{hp:3,attacks:[`leap`,`charge`,`volley`],speed:190,telegraph:28,recover:75,flying:!1,scene:`restore-floor`}]}};var $n={dormant:[`intro`],intro:[`idle`],idle:[`telegraph`],telegraph:[`attack`],attack:[`recover`],recover:[`idle`,`hurt`],hurt:[`idle`,`transition`,`defeated`],transition:[`idle`],defeated:[]};function nn(e,n,t,o){let i=Gn[e];return{def:i,body:we(n*16,(t+1)*16-i.h,i.w,i.h),state:`dormant`,stateTicks:0,stage:0,hp:i.stages[0].hp,attackIndex:0,facing:-1,arena:o,target:null,shots:0,scene:null,history:[]}}function J(e){return e.def.stages[e.stage]}function ee(e,n,t){if(e.state!==n){if(!$n[e.state].includes(n))throw new Error(`Transi\xE7\xE3o inv\xE1lida do chefe: ${e.state} \u2192 ${n}`);e.history.unshift({from:e.state,to:n,tick:t}),e.history.length>6&&e.history.pop(),e.state=n,e.stateTicks=0}}var ke=e=>({x:e.x+e.w/2,y:e.y+e.h/2});function Fn(e){return e.state===`recover`}function on(e){return e.state===`idle`||e.state===`telegraph`||e.state===`attack`}function an(e,n){let t=J(e),o=e.body,i=ke(n.player.body),a=ke(o);switch(e.stateTicks++,e.state){case`dormant`:i.x>e.arena.minX+32&&ee(e,`intro`,n.tick);break;case`intro`:fe(e,n),e.stateTicks>60&&ee(e,`idle`,n.tick);break;case`idle`:e.facing=i.x>=a.x?1:-1,t.flying?tn(e,i.x,n):fe(e,n),e.stateTicks>40&&ee(e,`telegraph`,n.tick);break;case`telegraph`:e.target=i,e.facing=i.x>=a.x?1:-1,t.flying||fe(e,n),e.stateTicks>=t.telegraph&&(Wn(e,n),ee(e,`attack`,n.tick));break;case`attack`:Xn(e,n)&&(e.attackIndex=(e.attackIndex+1)%t.attacks.length,ee(e,`recover`,n.tick));break;case`recover`:if(t.flying){let r=e.arena.floor-24-o.h;W(o,n.world,0,Math.max(-2,Math.min(2,(r-o.y)*.15)))}else fe(e,n);e.stateTicks>=t.recover&&ee(e,`idle`,n.tick);break;case`hurt`:t.flying||fe(e,n),e.stateTicks>=40&&(e.hp>0?ee(e,`idle`,n.tick):e.stage+1<e.def.stages.length?(e.stage++,e.hp=J(e).hp,e.attackIndex=0,e.scene=J(e).scene,ee(e,`transition`,n.tick)):ee(e,`defeated`,n.tick));break;case`transition`:J(e).flying?tn(e,(e.arena.minX+e.arena.maxX)/2,n):fe(e,n),e.stateTicks>90&&ee(e,`idle`,n.tick);break;case`defeated`:fe(e,n)}}function sn(e,n){return Fn(e)?(e.hp--,ee(e,`hurt`,n),!0):!1}function Wn(e,n){let t=J(e),o=e.body,i=t.attacks[e.attackIndex];if(e.shots=0,i===`leap`){let r=1120/M.gravity,s=(e.target?.x??o.x)-(o.x+o.w/2);o.vy=-560,o.vx=Math.max(-t.speed*1.4,Math.min(t.speed*1.4,s/r)),o.onGround=!1}else i===`charge`&&(o.vx=e.facing*t.speed)}function Xn(e,n){let t=J(e),o=t.attacks[e.attackIndex],i=e.body;switch(o){case`charge`:{i.vx=e.facing*t.speed;let{dx:a,dy:r}=Q(i,0,M.gravity,j);W(i,n.world,a,r),ut(e);let s=i.x<=e.arena.minX||i.x+i.w>=e.arena.maxX;return i.wall!==0||s||e.stateTicks>240}case`leap`:{let{dx:a,dy:r}=Q(i,0,M.gravity,j);if(W(i,n.world,a,r),ut(e),i.onGround&&e.stateTicks>4){for(let s of[-1,1])n.spawn({x:i.x+i.w/2-5,y:i.y+i.h-8,w:10,h:8,vx:s*140,vy:0,gravity:!1,ttl:120,ground:!0});return i.vx=0,!0}return e.stateTicks>200}case`volley`:if(t.flying||fe(e,n),e.stateTicks%14===1&&e.shots<3){let a=ke(i),r=ke(n.player.body),s=Math.atan2(r.y-a.y,r.x-a.x)+(e.shots-1)*.22;n.spawn({x:a.x-4,y:a.y-4,w:8,h:8,vx:Math.cos(s)*150,vy:Math.sin(s)*150,gravity:!1,ttl:200,ground:!1}),e.shots++}return e.shots>=3&&e.stateTicks>40;case`swoop`:{let a=e.target??ke(n.player.body),r=ke(i),s=a.x-r.x,c=Math.min(a.y,e.arena.floor-i.h/2-2)-r.y,u=Math.hypot(s,c),g=t.speed*1.8*j;return u<=g||e.stateTicks>150?!0:(W(i,n.world,s/u*g,c/u*g),ut(e),i.onGround||i.wall!==0)}}}function fe(e,n){let t=e.body;t.vx=0;let{dx:o,dy:i}=Q(t,0,M.gravity,j);W(t,n.world,o,i)}function tn(e,n,t){let o=e.body,i=e.arena.top+32+Math.sin(t.tick/18)*6,a=Math.max(e.arena.minX,Math.min(e.arena.maxX-o.w,n-o.w/2));W(o,t.world,Math.max(-1.5,Math.min(1.5,(a-o.x)*.05)),Math.max(-2,Math.min(2,(i-o.y)*.1))),o.vy=0}function ut(e){let n=e.body;n.x<e.arena.minX&&(n.x=e.arena.minX),n.x+n.w>e.arena.maxX&&(n.x=e.arena.maxX-n.w)}var rn={"pt-BR":{canvas:(e,n,t,o)=>`Tela do Expedi\xE7\xE3o Pixel, ${e}. Pontua\xE7\xE3o ${n}, ${t} vidas, ${o} moedas.`,modeLabel:`Modo`,modes:{campaign:`Campanha`,infinite:`Infinito`},selectTitle:`Escolha a fase`,selectIntro:`As fases são desbloqueadas em sequência. Cada mundo apresenta mecânicas novas e termina com um chefe.`,worlds:{forest:`Floresta`,caves:`Cavernas`,ice:`Gelo`,castle:`Castelo`},world:e=>`Mundo ${e}`,locked:`Bloqueada`,completedMark:`Concluída`,play:`Jogar`,bestScore:`Recorde`,bestTime:`Melhor tempo`,none:`—`,ready:`Pressione Iniciar ou Enter para começar.`,playing:`Em jogo`,dying:`Pip perdeu uma vida…`,completeStatus:`Fase concluída!`,overStatus:`Fim de jogo`,levelComplete:`Fase concluída`,levelSummary:(e,n,t)=>`Pontua\xE7\xE3o ${e} em ${n} (b\xF4nus de tempo: ${t}).`,newScore:`Novo recorde de pontuação!`,newTime:`Novo melhor tempo!`,nextLevel:`Próxima fase`,retry:`Jogar de novo`,backToSelect:`Seleção de fases`,gameOver:`Fim de jogo`,gameOverText:`As vidas acabaram. Tente de novo a partir do início da fase.`,infiniteOver:(e,n)=>`Dist\xE2ncia ${e} tiles, pontua\xE7\xE3o ${n}.`,newInfinite:`Novo recorde do modo infinito!`,campaignTitle:`Expedição concluída!`,campaignText:`Pip atravessou os quatro mundos e derrotou o Arquiteto Sombrio.`,finalStats:`Estatísticas finais`,finalScore:`Soma dos recordes`,finalTime:`Soma dos melhores tempos`,finalCoins:`Moedas coletadas`,finalDeaths:`Vidas perdidas`,assistedNote:`Execução assistida (velocidade, passo a passo, visão afastada ou semente manual): o resultado não conta como recorde.`,stats:{score:`Pontos`,lives:`Vidas`,coins:`Moedas`,time:`Tempo`,level:`Fase`,distance:`Distância`,best:`Recorde`,seed:`Semente`},progress:`Progresso`,progressSummary:(e,n,t)=>`${e} de ${n} fases conclu\xEDdas \xB7 ${t} moedas no total`,resetProgress:`Apagar progresso`,resetConfirm:`Apagar todo o progresso da campanha e os recordes deste jogo?`,confirm:`Confirmar`,cancel:`Cancelar`,touch:{left:`Esquerda`,right:`Direita`,jump:`Pular`},devOn:`Ativar Modo Desenvolvedor`,devOff:`Desativar Modo Desenvolvedor`,devTitle:`Modo Desenvolvedor`,devIntro:`Física, IA, geração procedural e desempenho medidos em tempo real no seu navegador.`,execution:`Execução`,step:`Avançar 1 tick`,speed:`Velocidade da simulação`,culling:`Culling de tiles`,cullingOn:`Ligado`,cullingOff:`Desligado`,cullingNote:`Desligue para comparar o custo de desenhar todo o mapa carregado com o de desenhar só a área visível.`,zoomOut:`Visão afastada (0,5×)`,overlays:`Camadas visuais`,overlay:{hitboxes:`Hitboxes`,vectors:`Vetores (velocidade, aceleração, forças)`,contacts:`Pontos de contato`,trajectory:`Trajetória prevista do pulo`,grid:`Grade e coordenadas`,chunks:`Chunks e limites da câmera`,ai:`IA: estados, alcance, região e alvo`,graph:`Grafo de navegação e caminho BFS`},performance:`Desempenho`,perf:{fps:`FPS`,update:`Update (ms)`,render:`Render (ms)`,physics:`Física (ms)`,ai:`IA (ms)`,entities:`Entidades`,active:`IA ativa / inativa`,tiles:`Tiles desenhados`,culled:`Células descartadas`,chunks:`Chunks ativos`,checks:`Testes de colisão/tick`,memory:`Heap JS (MB)`,mapBytes:`Memória do mapa (bytes)`},unavailable:`indisponível`,perfNote:`Médias da última janela de ~1 s, medidas com performance.now(). O heap só aparece em navegadores que expõem performance.memory.`,physics:`Física do jogador`,phys:{position:`Posição (px)`,velocity:`Velocidade (px/s)`,acceleration:`Aceleração (px/s²)`,ground:`No chão`,surface:`Superfície`,coyote:`Coyote (ticks)`,buffer:`Buffer de pulo (ticks)`,jumping:`Subindo com botão`,forces:`Forças: gravidade / entrada / atrito / vento`,powers:`Poderes ativos`},yes:`sim`,no:`não`,surfaces:{normal:`normal`,ice:`gelo`,air:`ar`,platform:`plataforma móvel`},power:{shield:`Escudo`,superJump:`Super pulo`,speed:`Velocidade`,invincibility:`Invencibilidade`},aiPanel:`Inteligência dos inimigos`,aiCaption:`Estado, estratégia e últimas transições de cada inimigo ativo`,col:{id:`Id`,strategy:`Estratégia`,state:`Estado`,region:`Região (px)`,detect:`Alcance`,target:`Alvo`,history:`Transições`},enemy:{patroller:`Patrulheiro`,chaser:`Perseguidor`,hopper:`Saltador`,flyer:`Voador`,shooter:`Atirador`,guardian:`Guardião`},enemyState:{idle:`Parado`,patrol:`Patrulha`,alert:`Alerta`,chase:`Perseguição`,attack:`Ataque`,recover:`Recuperação`,stunned:`Atordoado`,defeated:`Derrotado`},boss:{"moss-golem":`Golem de Musgo`,"crystal-bat":`Morcego de Cristal`,"frost-sentinel":`Sentinela Glacial`,"shadow-architect":`Arquiteto Sombrio`},bossState:{dormant:`Adormecido`,intro:`Apresentação`,idle:`Observando`,telegraph:`Preparando ataque`,attack:`Atacando`,recover:`Atordoado (vulnerável)`,hurt:`Ferido`,transition:`Mudando de estágio`,defeated:`Derrotado`},bossRow:(e,n,t,o)=>`Est\xE1gio ${e}/${n} \xB7 vida ${t} \xB7 pr\xF3ximo ataque: ${o}`,noEnemies:`Nenhum inimigo ativo perto do jogador.`,procedural:`Geração procedural`,levelGraph:`Validação da fase`,proc:{seed:`Semente`,chunk:`Chunk atual`,difficulty:`Dificuldade`,accepted:`Segmentos aceitos`,rejected:`Rejeitados`,attempts:`Tentativas`,fallbacks:`Segmentos seguros`,generation:`Geração (ms)`,validation:`Validação (ms)`,nodes:`Nós alcançáveis / total`,path:`Caminho BFS (nós)`,generated:`Chunks gerados / descarregados`,simulations:`Trajetórias simuladas`,exit:`Saída alcançável`,lever:`Exige alavanca`},segmentsCaption:`Segmentos propostos para o chunk atual, com o motivo de cada aceite ou rejeição`,segCol:{kind:`Tipo`,cols:`Colunas`,params:`Parâmetros`,attempt:`Tentativa`,result:`Resultado`,nodes:`Nós`,sims:`Trajetórias`},segment:{flat:`Plano`,gap:`Vão`,step:`Degrau`,platforms:`Plataformas`,spikes:`Espinhos`,pillar:`Pilar`,blocks:`Blocos`,enemies:`Inimigo`,crumble:`Ponte frágil`,connector:`Conector`,fallback:`Seguro (fallback)`},reason:{"rule-gap":`Regra: vão maior que o permitido na dificuldade`,"rule-step":`Regra: degrau alto demais`,"rule-headroom":`Regra: sem espaço livre acima`,"rule-spikes":`Regra: faixa de espinhos longa demais`,unreachable:`Simulação: saída inalcançável`},acceptedMark:`Aceito`,seedLabel:`Semente do modo infinito`,applySeed:`Aplicar semente`,newScenario:`Novo cenário`,seedInvalid:`Use um inteiro entre 0 e 4294967295.`,seedNote:`A mesma semente gera sempre o mesmo mundo nesta versão do gerador.`,inspect:`Inspeção de entidade`,inspectHint:`Com o jogo pausado, clique em uma entidade na tela para inspecioná-la.`,inspectNone:`Nenhuma entidade selecionada.`,entity:{player:`Jogador (Pip)`,enemy:`Inimigo`,boss:`Chefe`,platform:`Plataforma móvel`}},en:{canvas:(e,n,t,o)=>`Pixel Expedition screen, ${e}. Score ${n}, ${t} lives, ${o} coins.`,modeLabel:`Mode`,modes:{campaign:`Campaign`,infinite:`Infinite`},selectTitle:`Choose a level`,selectIntro:`Levels unlock in order. Each world introduces new mechanics and ends with a boss.`,worlds:{forest:`Forest`,caves:`Caves`,ice:`Ice`,castle:`Castle`},world:e=>`World ${e}`,locked:`Locked`,completedMark:`Completed`,play:`Play`,bestScore:`Best score`,bestTime:`Best time`,none:`—`,ready:`Press Start or Enter to begin.`,playing:`Playing`,dying:`Pip lost a life…`,completeStatus:`Level complete!`,overStatus:`Game over`,levelComplete:`Level complete`,levelSummary:(e,n,t)=>`Score ${e} in ${n} (time bonus: ${t}).`,newScore:`New best score!`,newTime:`New best time!`,nextLevel:`Next level`,retry:`Play again`,backToSelect:`Level select`,gameOver:`Game over`,gameOverText:`You ran out of lives. Try again from the start of the level.`,infiniteOver:(e,n)=>`Distance ${e} tiles, score ${n}.`,newInfinite:`New infinite mode record!`,campaignTitle:`Expedition complete!`,campaignText:`Pip crossed all four worlds and defeated the Shadow Architect.`,finalStats:`Final stats`,finalScore:`Sum of best scores`,finalTime:`Sum of best times`,finalCoins:`Coins collected`,finalDeaths:`Lives lost`,assistedNote:`Assisted run (speed, step-by-step, zoomed-out view or manual seed): the result does not count as a record.`,stats:{score:`Score`,lives:`Lives`,coins:`Coins`,time:`Time`,level:`Level`,distance:`Distance`,best:`Best`,seed:`Seed`},progress:`Progress`,progressSummary:(e,n,t)=>`${e} of ${n} levels completed \xB7 ${t} coins in total`,resetProgress:`Erase progress`,resetConfirm:`Erase all campaign progress and records for this game?`,confirm:`Confirm`,cancel:`Cancel`,touch:{left:`Left`,right:`Right`,jump:`Jump`},devOn:`Turn on Developer Mode`,devOff:`Turn off Developer Mode`,devTitle:`Developer Mode`,devIntro:`Physics, AI, procedural generation and performance measured in real time in your browser.`,execution:`Execution`,step:`Advance 1 tick`,speed:`Simulation speed`,culling:`Tile culling`,cullingOn:`On`,cullingOff:`Off`,cullingNote:`Turn it off to compare the cost of drawing the whole loaded map with drawing only the visible area.`,zoomOut:`Zoomed-out view (0.5×)`,overlays:`Visual layers`,overlay:{hitboxes:`Hitboxes`,vectors:`Vectors (velocity, acceleration, forces)`,contacts:`Contact points`,trajectory:`Predicted jump trajectory`,grid:`Grid and coordinates`,chunks:`Chunks and camera bounds`,ai:`AI: states, range, region and target`,graph:`Navigation graph and BFS path`},performance:`Performance`,perf:{fps:`FPS`,update:`Update (ms)`,render:`Render (ms)`,physics:`Physics (ms)`,ai:`AI (ms)`,entities:`Entities`,active:`AI active / inactive`,tiles:`Tiles drawn`,culled:`Culled cells`,chunks:`Active chunks`,checks:`Collision checks/tick`,memory:`JS heap (MB)`,mapBytes:`Map memory (bytes)`},unavailable:`unavailable`,perfNote:`Averages over the last ~1 s window, measured with performance.now(). The heap only shows in browsers that expose performance.memory.`,physics:`Player physics`,phys:{position:`Position (px)`,velocity:`Velocity (px/s)`,acceleration:`Acceleration (px/s²)`,ground:`On the ground`,surface:`Surface`,coyote:`Coyote (ticks)`,buffer:`Jump buffer (ticks)`,jumping:`Rising with button held`,forces:`Forces: gravity / input / friction / wind`,powers:`Active powers`},yes:`yes`,no:`no`,surfaces:{normal:`normal`,ice:`ice`,air:`air`,platform:`moving platform`},power:{shield:`Shield`,superJump:`Super jump`,speed:`Speed`,invincibility:`Invincibility`},aiPanel:`Enemy intelligence`,aiCaption:`State, strategy and latest transitions of each active enemy`,col:{id:`Id`,strategy:`Strategy`,state:`State`,region:`Region (px)`,detect:`Range`,target:`Target`,history:`Transitions`},enemy:{patroller:`Patroller`,chaser:`Chaser`,hopper:`Hopper`,flyer:`Flyer`,shooter:`Shooter`,guardian:`Guardian`},enemyState:{idle:`Idle`,patrol:`Patrol`,alert:`Alert`,chase:`Chase`,attack:`Attack`,recover:`Recover`,stunned:`Stunned`,defeated:`Defeated`},boss:{"moss-golem":`Moss Golem`,"crystal-bat":`Crystal Bat`,"frost-sentinel":`Glacier Sentinel`,"shadow-architect":`Shadow Architect`},bossState:{dormant:`Dormant`,intro:`Intro`,idle:`Watching`,telegraph:`Winding up`,attack:`Attacking`,recover:`Dazed (vulnerable)`,hurt:`Hurt`,transition:`Changing stage`,defeated:`Defeated`},bossRow:(e,n,t,o)=>`Stage ${e}/${n} \xB7 health ${t} \xB7 next attack: ${o}`,noEnemies:`No active enemy near the player.`,procedural:`Procedural generation`,levelGraph:`Level validation`,proc:{seed:`Seed`,chunk:`Current chunk`,difficulty:`Difficulty`,accepted:`Accepted segments`,rejected:`Rejected`,attempts:`Attempts`,fallbacks:`Safe segments`,generation:`Generation (ms)`,validation:`Validation (ms)`,nodes:`Reachable / total nodes`,path:`BFS path (nodes)`,generated:`Chunks generated / unloaded`,simulations:`Simulated trajectories`,exit:`Exit reachable`,lever:`Needs the lever`},segmentsCaption:`Segments proposed for the current chunk, with the reason each was accepted or rejected`,segCol:{kind:`Kind`,cols:`Columns`,params:`Parameters`,attempt:`Attempt`,result:`Result`,nodes:`Nodes`,sims:`Trajectories`},segment:{flat:`Flat`,gap:`Gap`,step:`Step`,platforms:`Platforms`,spikes:`Spikes`,pillar:`Pillar`,blocks:`Blocks`,enemies:`Enemy`,crumble:`Fragile bridge`,connector:`Connector`,fallback:`Safe (fallback)`},reason:{"rule-gap":`Rule: gap wider than the difficulty allows`,"rule-step":`Rule: step too high`,"rule-headroom":`Rule: no headroom above`,"rule-spikes":`Rule: spike strip too long`,unreachable:`Simulation: exit unreachable`},acceptedMark:`Accepted`,seedLabel:`Infinite mode seed`,applySeed:`Apply seed`,newScenario:`New scenario`,seedInvalid:`Use an integer between 0 and 4294967295.`,seedNote:`The same seed always generates the same world in this generator version.`,inspect:`Entity inspection`,inspectHint:`While paused, click an entity on screen to inspect it.`,inspectNone:`No entity selected.`,entity:{player:`Player (Pip)`,enemy:`Enemy`,boss:`Boss`,platform:`Moving platform`}}};var ln={instructions:{steps:[{pt:`Guie Pip, uma exploradora-robô, até o portal de saída de cada fase. A campanha tem 12 fases em 4 mundos (Floresta, Cavernas, Gelo e Castelo), desbloqueadas em sequência.`,en:`Guide Pip, an explorer robot, to the exit portal of each level. The campaign has 12 levels across 4 worlds (Forest, Caves, Ice and Castle), unlocked in order.`},{pt:`Pise nos inimigos caindo sobre eles; qualquer outro toque, espinhos, fogo ou projéteis custam o escudo ou uma vida. Cair em fossos ou na lava sempre custa uma vida.`,en:`Stomp enemies by landing on them; any other touch, spikes, fire or projectiles cost your shield or a life. Falling into pits or lava always costs a life.`},{pt:`Bata a cabeça nos blocos: moedas, escudo (absorve um golpe), super pulo, velocidade e invencibilidade. Bandeiras são checkpoints.`,en:`Head-bump blocks: coins, shield (absorbs one hit), super jump, speed and invincibility. Flags are checkpoints.`},{pt:`Cada mundo termina com um chefe: espere o ataque, desvie e pise nele enquanto estiver atordoado. O portal só abre depois da vitória.`,en:`Each world ends with a boss: wait for the attack, dodge it and stomp the boss while it is dazed. The portal only opens after you win.`},{pt:`No modo infinito, o mundo é gerado por chunks a partir de uma semente: vá o mais longe possível com 3 vidas.`,en:`In infinite mode, the world is generated in chunks from a seed: go as far as you can with 3 lives.`}],controls:[{keys:{pt:`A / D ou ← / →`,en:`A / D or ← / →`},action:{pt:`Andar`,en:`Move`}},{keys:{pt:`W, ↑ ou Espaço`,en:`W, ↑ or Space`},action:{pt:`Pular (segure para ir mais alto)`,en:`Jump (hold to go higher)`}},{keys:{pt:`Esc ou P`,en:`Esc or P`},action:{pt:`Pausar`,en:`Pause`}},{keys:{pt:`Enter`,en:`Enter`},action:{pt:`Iniciar`,en:`Start`}},{keys:{pt:`Toque`,en:`Touch`},action:{pt:`Botões na tela, com vários dedos ao mesmo tempo`,en:`On-screen buttons, with several fingers at once`}}]},behind:{objective:{pt:`Implementar do zero, sem engine de jogos, um jogo de plataforma completo: física com passo fixo, colisões robustas, IA de inimigos e chefes por máquinas de estados, campanha escrita à mão e um modo infinito procedural cuja jogabilidade é validada por simulação.`,en:`Build a complete platformer from scratch, without a game engine: fixed-step physics, robust collisions, enemy and boss AI through state machines, a hand-written campaign and a procedural infinite mode whose playability is validated by simulation.`},technologies:[`Angular`,`TypeScript`,`Canvas 2D`,`requestAnimationFrame`,`Pointer Events`,`Signals`,`localStorage`],algorithms:[{pt:`Integração Semi-Implicit Euler em passo fixo de 1/60 s: a velocidade é atualizada antes da posição, o que é estável para gravidade constante.`,en:`Semi-Implicit Euler integration at a fixed 1/60 s step: velocity is updated before position, which is stable under constant gravity.`},{pt:`Colisão AABB contra tiles separada por eixo, em subpassos de até 7 px (menos de meio tile): corpos rápidos não atravessam paredes.`,en:`AABB collision against tiles, axis by axis, in substeps of at most 7 px (under half a tile): fast bodies do not tunnel through walls.`},{pt:`Coyote time (6 ticks), buffer de pulo (7 ticks) e pulo de altura variável (corte de 55% da velocidade ao soltar o botão).`,en:`Coyote time (6 ticks), jump buffering (7 ticks) and variable jump height (55% of the velocity is cut when the button is released).`},{pt:`Seis estratégias de inimigo (Strategy Pattern) sobre uma máquina de estados com tabela de transições: Parado, Patrulha, Alerta, Perseguição, Ataque, Recuperação, Atordoado e Derrotado.`,en:`Six enemy strategies (Strategy Pattern) over a state machine with a transition table: Idle, Patrol, Alert, Chase, Attack, Recover, Stunned and Defeated.`},{pt:`Chefes descritos por dados (estágios, ataques cíclicos, tempos de aviso e de recuperação) executados por uma máquina de estados comum; o chefe final tem 3 estágios e muda o cenário.`,en:`Data-driven bosses (stages, cyclic attacks, wind-up and recovery times) run by a shared state machine; the final boss has 3 stages and changes the scene.`},{pt:`Validação de alcançabilidade: grafo de navegação com arestas obtidas simulando a física real (andar, cair e pulos com 4 durações de botão) e BFS do início até a saída, com uma segunda fase depois das alavancas.`,en:`Reachability validation: a navigation graph whose edges come from simulating the real physics (walking, falling and jumps with 4 button durations) and BFS from start to exit, with a second pass after levers.`},{pt:`Geração procedural por chunks com semente (hash da semente, do índice e da versão do gerador): segmentos são propostos, testados por regras e por simulação, rejeitados e tentados de novo (até 6 vezes) ou trocados por um segmento seguro.`,en:`Seeded chunk generation (hash of seed, index and generator version): segments are proposed, checked by rules and by simulation, rejected and retried (up to 6 times) or replaced by a safe segment.`},{pt:`Câmera com suavização exponencial, antecipação, limites e culling; fundo em parallax de duas camadas.`,en:`Camera with exponential smoothing, look-ahead, bounds and culling; two-layer parallax background.`}],dataStructures:[{pt:`Mapa de tiles em Uint8Array (um byte por célula) com tabelas de propriedades indexadas pelo código.`,en:`Tile map in a Uint8Array (one byte per cell) with property tables indexed by tile code.`},{pt:`Mapa em chunks (Map de Uint8Array) com carga e descarga: no máximo 4 chunks na memória.`,en:`Chunked map (a Map of Uint8Array) with loading and unloading: at most 4 chunks in memory.`},{pt:`Grafo de navegação em listas de adjacência e BFS com fila por índice e Int32Array de predecessores.`,en:`Navigation graph as adjacency lists, with BFS using an index queue and an Int32Array of parents.`},{pt:`Tabelas de transição como Record<Estado, Estado[]> para inimigos e chefes.`,en:`Transition tables as Record<State, State[]> for enemies and bosses.`}],challenges:[{pt:`Garantir que o validador use exatamente a física do jogo: ele chama o mesmo stepPlayer com entradas simuladas, e os perigos usam a mesma hitbox reduzida no jogo e na validação.`,en:`Making the validator use exactly the game physics: it calls the same stepPlayer with simulated inputs, and hazards use the same reduced hitbox in game and in validation.`},{pt:`Compor segmentos validados isoladamente sem perder a garantia: cada segmento é validado da última coluna do anterior até a sua última coluna, e o chunk inteiro é validado de novo no fim.`,en:`Composing segments validated in isolation without losing the guarantee: each segment is validated from the last column of the previous one to its own last column, and the whole chunk is validated again at the end.`},{pt:`Gerar cada chunk de forma independente: as alturas de fronteira também vêm da semente, então pular ou revisitar chunks reproduz o mesmo terreno.`,en:`Generating every chunk independently: boundary heights also come from the seed, so skipping or revisiting chunks reproduces the same terrain.`},{pt:`O validador encontrou erros reais nas fases escritas à mão durante o desenvolvimento, como blocos acima de um vão que impediam o pulo e espinhos com hitbox grande demais.`,en:`During development the validator found real mistakes in the hand-written levels, such as blocks above a gap that blocked the jump and spikes with an oversized hitbox.`}],architecture:{pt:`O motor é TypeScript puro, sem DOM, dividido em módulos pequenos: vetor, tiles, mapa, física, jogador, inimigos, chefes, formato de fase, fases, validador, gerador, câmera e mundo (que integra tudo em um tick fixo). O renderizador em Canvas só lê o estado e devolve métricas de culling. O componente Angular cuida de entradas (teclado com foco e toque multi-toque), game loop, progresso no localStorage e painéis do Modo Desenvolvedor, atualizados cerca de 4 vezes por segundo.`,en:`The engine is plain TypeScript with no DOM, split into small modules: vector, tiles, map, physics, player, enemies, bosses, level format, levels, validator, generator, camera and world (which ties everything together in a fixed tick). The Canvas renderer only reads the state and returns culling metrics. The Angular component handles input (focused keyboard and multi-touch), the game loop, progress in localStorage and the Developer Mode panels, refreshed about 4 times per second.`},complexity:[{operation:{pt:`Colisão de um corpo por tick`,en:`Collision of one body per tick`},cost:`O(subpassos × células tocadas)`},{operation:{pt:`Desenho com culling`,en:`Drawing with culling`},cost:`O(tiles visíveis)`},{operation:{pt:`Construção do grafo`,en:`Graph construction`},cost:`O(nós × simulações × ticks)`},{operation:{pt:`BFS de alcançabilidade`,en:`Reachability BFS`},cost:`O(V + E)`},{operation:{pt:`Acesso a um tile`,en:`Tile access`},cost:`O(1)`}],snippets:[{id:`semi-implicit-euler`,title:{pt:`Integração Semi-Implicit Euler`,en:`Semi-Implicit Euler integration`}},{id:`aabb-substeps`,title:{pt:`Colisão AABB em subpassos`,en:`AABB collision in substeps`}},{id:`hazard-hitboxes`,title:{pt:`Hitboxes de perigos compartilhadas`,en:`Shared hazard hitboxes`}},{id:`player-controller`,title:{pt:`Controle do jogador: coyote, buffer e pulo variável`,en:`Player control: coyote, buffer and variable jump`}},{id:`power-ups`,title:{pt:`Poderes e dano`,en:`Power-ups and damage`}},{id:`vector2d`,title:{pt:`Vetor 2D`,en:`2D vector`}},{id:`enemy-fsm`,title:{pt:`Máquina de estados dos inimigos`,en:`Enemy state machine`}},{id:`enemy-strategies`,title:{pt:`Estratégias de inimigos`,en:`Enemy strategies`}},{id:`stomp`,title:{pt:`Pisão e dano por contato`,en:`Stomp and contact damage`}},{id:`boss-defs`,title:{pt:`Chefes descritos por dados`,en:`Data-driven bosses`}},{id:`boss-fsm`,title:{pt:`Máquina de estados dos chefes`,en:`Boss state machine`}},{id:`scene-change`,title:{pt:`Mudança de cenário do chefe final`,en:`Final boss scene change`}},{id:`level-parser`,title:{pt:`Leitura das fases escritas à mão`,en:`Parsing hand-written levels`}},{id:`reachability-graph`,title:{pt:`Grafo de navegação por simulação`,en:`Navigation graph by simulation`}},{id:`trajectory-simulation`,title:{pt:`Simulação de trajetória`,en:`Trajectory simulation`}},{id:`reachability-bfs`,title:{pt:`BFS de alcançabilidade`,en:`Reachability BFS`}},{id:`segment-proposals`,title:{pt:`Propostas de segmento`,en:`Segment proposals`}},{id:`generate-chunk`,title:{pt:`Geração e validação de um chunk`,en:`Generating and validating a chunk`}},{id:`chunk-streaming`,title:{pt:`Carga e descarga de chunks`,en:`Chunk loading and unloading`}},{id:`chunked-map`,title:{pt:`Mapa em chunks`,en:`Chunked map`}},{id:`camera`,title:{pt:`Câmera`,en:`Camera`}},{id:`culling`,title:{pt:`Culling de tiles`,en:`Tile culling`}},{id:`parallax`,title:{pt:`Parallax`,en:`Parallax`}},{id:`world-step`,title:{pt:`Tick do mundo`,en:`World tick`}},{id:`progression`,title:{pt:`Progressão e recordes`,en:`Progression and records`}},{id:`progress-validation`,title:{pt:`Validação do progresso salvo`,en:`Saved progress validation`}}],limitations:[{pt:`O validador ignora vento e obstáculos temporizados (jatos de fogo), avalia blocos alternados em cada fase separadamente e trata plataformas móveis como fixas ao longo do percurso. Ele prova que existe um caminho nessas condições, não que todo cenário possível seja jogável.`,en:`The validator ignores wind and timed obstacles (fire jets), checks toggle blocks in each phase separately and treats moving platforms as fixed along their route. It proves a path exists under those conditions, not that every possible scenario is playable.`},{pt:`Inimigos e chefes não entram na validação de alcançabilidade (podem ser derrotados ou evitados). A vitória sobre os chefes é coberta por testes automatizados do motor.`,en:`Enemies and bosses are not part of the reachability check (they can be defeated or avoided). Beating the bosses is covered by automated engine tests.`},{pt:`No modo infinito, a câmera não volta: chunks que ficam para trás são descartados e não podem ser revisitados.`,en:`In infinite mode the camera does not scroll back: chunks left behind are discarded and cannot be revisited.`},{pt:`Não há som neste jogo, e os gráficos são formas geométricas desenhadas em código.`,en:`This game has no sound, and the graphics are geometric shapes drawn in code.`}],note:{pt:`Implementação educacional independente inspirada em jogos clássicos de plataforma. Personagem, mundos, inimigos, chefes e fases são originais; nenhum sprite, música, personagem, logotipo ou mapa de terceiros é usado.`,en:`An independent educational implementation inspired by classic platformers. Character, worlds, enemies, bosses and levels are original; no third-party sprite, music, character, logo or map is used.`}}};var cn={".":0,"#":1,B:2,"?":3,"=":5,"^":6,L:7,I:8,D:9,K:10,X:11,Y:12,T:13,o:14,C:15,E:16,">":17,"<":18,F:19,1:20,2:21,3:22,4:23,R:24,"%":28};var dn=new Uint8Array(29);for(let e of[1,2,3,4,8,9,13,20,21,22,23,24,28,19])dn[e]=1;function Ke(e){return dn[e]===1}var ft={20:`shield`,21:`superJump`,22:`speed`,23:`invincibility`};function ze(e){return e===6||e===7}function pn(e){return e===17?1:e===18?-1:0}var Se=class e{constructor(n,t,o){this.cols=n,this.rows=t,this.data=o??new Uint8Array(n*t)}get(n,t){return n<0||t<0||n>=this.cols||t>=this.rows?0:this.data[t*this.cols+n]}set(n,t,o){n<0||t<0||n>=this.cols||t>=this.rows||(this.data[t*this.cols+n]=o)}clone(){return new e(this.cols,this.rows,this.data.slice())}};var Ue=class{constructor(n){this.rows=n,this.cols=Number.MAX_SAFE_INTEGER,this.chunks=new Map}get(n,t){if(n<0||t<0||t>=this.rows)return 0;let o=this.chunks.get(Math.floor(n/P));return o?o[t*P+n%P]:0}set(n,t,o){if(n<0||t<0||t>=this.rows)return;let i=this.chunks.get(Math.floor(n/P));i&&(i[t*P+n%P]=o)}load(n,t){if(t.length!==P*this.rows)throw new Error(`Tamanho de chunk inválido`);this.chunks.set(n,t)}unload(n){this.chunks.delete(n)}has(n){return this.chunks.has(n)}loaded(){return[...this.chunks.keys()].sort((n,t)=>n-t)}bytes(){return this.chunks.size*P*this.rows}};var se=class{constructor(n){this.map=n,this.togglePhase=0,this.checks=0,this.platforms=[],this.minX=0,this.maxX=n.cols*16}solidity(n,t){if(this.checks++,n*16<this.minX||(n+1)*16>this.maxX)return 1;let o=this.map.get(n,t);return o===5?2:o===11?this.togglePhase===0?1:0:o===12?this.togglePhase===1?1:0:Ke(o)?1:0}};var gt=[`forest`,`caves`,`ice`,`castle`];var mn={p:`patroller`,c:`chaser`,h:`hopper`,f:`flyer`,s:`shooter`,g:`guardian`};var Re=3;var zn=48;function qe(e){let n=e.rows.length,t=e.rows[0]?.length??0;if(!n||!t)throw new Error(`${e.id}: fase vazia`);let o=new Se(t,n),i={map:o,start:{col:-1,row:-1},enemies:[],platforms:[],boss:null},a=0;if(e.rows.forEach((r,s)=>{if(r.length!==t)throw new Error(`${e.id}: linha ${s} tem ${r.length} colunas (esperado ${t})`);for(let c=0;c<t;c++){let u=r[c];if(u===`S`)i.start={col:c,row:s};else if(mn[u])i.enemies.push({kind:mn[u],col:c,row:s});else if(u===`M`||u===`V`)i.platforms.push({col:c,row:s,axis:u===`M`?`x`:`y`,range:zn});else if(u===`Z`)i.boss={col:c,row:s};else{let g=cn[u];if(g===void 0)throw new Error(`${e.id}: caractere desconhecido "${u}" em (${c}, ${s})`);g===16&&a++,o.set(c,s,g)}}}),i.start.col<0)throw new Error(`${e.id}: fase sem in\xEDcio (S)`);if(!a)throw new Error(`${e.id}: fase sem sa\xEDda (E)`);if(e.boss&&!i.boss)throw new Error(`${e.id}: chefe declarado sem posi\xE7\xE3o (Z)`);return i}function C(e){return e.split(`
`).filter(n=>n.length>0)}function te(...e){let n=e[0].length;return e.forEach((t,o)=>{if(t.length!==n)throw new Error(`Se\xE7\xE3o ${o} tem ${t.length} linhas (esperado ${n})`)}),Array.from({length:n},(t,o)=>e.map(i=>i[o]).join(``))}var Un=te(C(`
....................
....................
....................
....................
....................
....................
....................
.......B?B..........
....................
....................
..S.........ooo.....
####################
####################
####################
`),C(`
....................
....................
....................
....................
....................
....................
....................
....................
...........ooo......
..........#####.....
.......p..#####.....
####..##############
####..##############
####..##############
`),C(`
........................
........................
........................
........................
........................
..........oo............
.........====...........
........................
....oo...........oo.....
...====.........====....
........................
#......................#
#......................#
#......................#
`),C(`
......................
......................
......................
......................
......................
......................
......................
....B1B.....?.?.......
......................
......................
.C........p.......p...
######################
######################
######################
`),C(`
....................
....................
....................
....................
....................
....................
............ooo.....
...........#####....
........########....
.....###########....
.^^..###########....
####################
####################
####################
`),C(`
..................
..................
..................
..................
..................
..................
..................
..................
..................
..................
.........p.....E..
##################
##################
##################
`));var qn=te(C(`
....................
....................
....................
....................
....................
....................
....................
...........ooo......
..........=====.....
....................
..S.......h.........
####################
####################
####################
`),C(`
....................
....................
....................
....................
....................
....................
.........ooo........
....................
....................
........M...........
....................
##...............###
##...............###
##...............###
`),C(`
......................
......................
......................
.............ooo......
............=====.....
......................
......................
.......====...........
......................
......................
..===.........h.......
######################
######################
######################
`),C(`
......................
......................
......................
......................
..........oo..........
.........#############
.........#############
.........#############
......V..#############
.........#############
.C.......#############
######################
######################
######################
`),C(`
........................
........................
........................
.......ooo..............
........................
####....######..........
####....######..........
####....######..........
####....######..........
####....######..........
####....######...h..E...
####....################
####....################
####....################
`));var Jn=te(C(`
........................
........................
........................
........................
........................
........................
........................
.......B2B.....B1B......
........................
........................
..S.........p.......C...
########################
########################
########################
`),C(`
....................
....................
....................
....................
....................
....................
..........ooo.......
.........=====......
....................
....................
....h...............
#######...##########
#######...##########
#######...##########
`),C(`
##########################
..........................
..........................
..........................
..........................
..........................
..........................
..........................
...===..............===...
..........................
...................Z....E.
##########################
##########################
##########################
`));var Zn=te(C(`
######################
######################
......................
......................
......................
......................
......................
......................
.......B?B............
......................
......................
..S...........s.......
######################
######################
`),C(`
########################
########################
........................
........................
........................
........................
........................
.........ooo............
........................
........................
........................
........................
###F###LLL###LLL####F###
#######LLL###LLL########
`),C(`
########################
########################
........................
........................
........................
........................
...........ooo..........
...........====.........
.................s......
.................###....
.......====.............
.C......................
######LLLLLLLLLLLLLL####
######LLLLLLLLLLLLLL####
`),C(`
######################
######################
......................
......................
......................
......................
......................
......................
....B3B.......?.......
......................
......................
.........p.........E..
####F#####F#####F#####
######################
`));var Qn=te(C(`
######################
######################
......................
......................
......................
......................
......................
.............f........
......................
.........ooo..........
......................
..S...................
#####TTTTTTTTT########
#####LLLLLLLLL########
`),C(`
######################
######################
......................
......................
.........o.o.o........
..........######......
..........######......
......V...######......
..........######......
..........######......
..........######......
.C........######......
######LLLL############
######LLLL############
`),C(`
########################
########################
........................
........................
........................
........................
..........ooo...........
.........TTTT...........
........................
....TTT.........TTT.....
........................
..c.................c...
####LLLLLLLLLLLLLLLL####
####LLLLLLLLLLLLLLLL####
`),C(`
####################
####################
....................
....................
....................
....................
......f.......f.....
....................
....................
....................
....................
..............E.....
####################
####################
`));var ei=te(C(`
########################
########################
........................
........................
........................
........................
........................
.......B1B......B4B.....
........................
........................
........................
..S........s........C...
######LLL###############
######LLL###############
`),C(`
##########################
##########################
..........................
..........................
..........................
..........................
..........................
..........................
..........................
...====..............====.
..........................
..................Z.....E.
##########################
##########################
`));var ti=te(C(`
......................
......................
......................
......................
......................
......................
......................
.......B?B............
......................
......................
..S.........c.........
IIIIIIIIIIIIIIIIIIIIII
######################
######################
`),C(`
........................
........................
........................
........................
........................
........................
...........oooo.........
...........IIII.........
........................
......III...............
...................c....
IIII...........IIIIIIIII
####...........#########
####...........#########
`),C(`
........................
........................
........................
........................
........................
........................
....<<<<<<<<<...........
....<<<<<<<<<...........
....<<<<<<<<<...........
....<<<<<<<<<...........
.C..<<<<<<<<<.......c...
IIIIII...IIIIIIIIIIIIIII
######...###############
######...###############
`),C(`
......................
......................
......................
......................
......................
......................
..>>>>>>>>>...........
..>>>>>>>>>...........
..>>>>>>>>>...........
..>>>>>>>>>...........
..>>>>>>>>>..^^...E...
IIII....IIIIIIIIIIIIII
####....##############
####....##############
`));var ni=te(C(`
....................
....................
....................
....................
....................
....................
....................
....................
.........ooo........
....................
..S.................
IIIIIIIIIIIIIIIIIIII
####################
####################
`),C(`
........................
........................
........................
........................
........................
........................
............f...........
........................
..........ooo...........
........................
........................
###XXXYYXXXYYXXXYYXXX###
###..................###
###..................###
`),C(`
........................
........................
........................
........................
........................
............oo..........
...........====.........
.....<<<<<<<<<<<<<......
.....<<<<<<<<<<<<<......
.....<<<===<<===<<......
.C...<<<<<<<<<<<<<......
IIIII.............IIIIII
#####.............######
#####.............######
`),C(`
......................
......................
......................
......................
......................
.......f........f.....
......................
......................
.........B?B..........
......................
...c..............E...
IIIIIIIIIIIIIIIIIIIIII
######################
######################
`));var ii=te(C(`
........................
........................
........................
........................
........................
........................
........................
...B3B..........B1B.....
........................
........................
..S.........h.......C...
IIIIIII...IIIIIIIIIIIIII
#######...##############
#######...##############
`),C(`
..........................
..........................
..........................
..........................
..........................
..........................
..........................
..........................
...===..............===...
..........................
..................Z.....E.
IIIIIIIIIIIIIIIIIIIIIIIIII
##########################
##########################
`));var oi=te(C(`
%%%%%%%%%%%%%%%%%%%%%%
......................
......................
......................
......................
......................
......................
......................
.......B?B............
......................
..S..........g........
######################
######################
######################
`),C(`
%%%%%%%%%%%%%%%%%%%%%%%%
...................D....
...................D....
....K..............D....
..#####............D....
...................D....
.......===.........D....
...................D....
...................D....
..........===......D....
...................D....
########################
########################
########################
`),C(`
%%%%%%%%%%%%%%%%%%%%%%%%
........................
........................
........................
........................
........................
........................
.............s..........
............%%%.........
........................
.C...^^^..........^^....
####F########F##########
########################
########################
`),C(`
%%%%%%%%%%%%%%%%%%%%%%%%
...........D............
...........D............
...........D............
...........D............
...........D............
...........D............
...........D............
...........D............
...........D............
..g...K....D.......E....
########################
########################
########################
`));var ai=C(`
%%%%%%%%%%%%%%%%%%%%
%..................%
%.........E........%
%%%%%%%%%%%%%%%===.%
%..................%
%..................%
%.............====.%
%..................%
%..................%
%.........====.....%
%..................%
%..................%
%.....XXXXYYYY.....%
%..................%
%..................%
%.===..............%
%..................%
%..................%
%...====...........%
%..................%
%..................%
%......====........%
%..................%
%...........s......%
%..........%%%%....%
%..................%
%..................%
%..............====%
%..................%
%..................%
%.........V........%
%..................%
%..................%
%..................%
%...TTTT...........%
%..................%
%.C................%
%=====.............%
%..................%
%.......f..........%
%.....====.........%
%..................%
%..................%
%.........====.....%
%..................%
%..................%
%.............====.%
%..................%
%..................%
%..........====....%
%..................%
%..................%
%......====........%
%..................%
%.S..h.............%
%%%%%%%%%%%%%%%%%%%%
`);var si=te(C(`
%%%%%%%%%%%%%%%%%%%%%%%%
........................
........................
........................
........................
........................
........................
......B1B......B4B......
........................
........................
..S......g..........C...
########################
########################
########################
`),C(`
%%%%%%%%%%%%%%%%%%%%%%%%
........................
........................
........................
........................
........................
........................
........oooo............
........................
.......XXXYYYXXX........
....................s...
######...........#######
######^^^^^^^^^^^#######
########################
`),C(`
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
..............................
..............................
..............................
..............................
..............................
..............................
..............................
...=====....=====....=====....
..............................
.......................Z...E..
#RRRRRRRRRRRRRRRRRRRRRRRRRR###
##############################
##############################
`));var G=[{id:`1-1`,theme:`forest`,name:{pt:`Clareira Inicial`,en:`First Clearing`},par:90,mechanics:[{pt:`Pulos e plataformas de passagem única`,en:`Jumps and one-way platforms`},{pt:`Blocos e escudo`,en:`Blocks and shield`}],rows:Un},{id:`1-2`,theme:`forest`,name:{pt:`Copas Altas`,en:`High Canopy`},par:100,mechanics:[{pt:`Plataformas móveis horizontal e vertical`,en:`Horizontal and vertical moving platforms`},{pt:`Saltadores`,en:`Hoppers`}],rows:qn},{id:`1-3`,theme:`forest`,name:{pt:`Toca do Golem`,en:`Golem Den`},par:120,boss:`moss-golem`,arena:[44,69],mechanics:[{pt:`Chefe: Golem de Musgo (investidas e salto)`,en:`Boss: Moss Golem (charges and leap)`},{pt:`Super pulo`,en:`Super jump`}],rows:Jn},{id:`2-1`,theme:`caves`,name:{pt:`Veios de Lava`,en:`Lava Veins`},par:100,mechanics:[{pt:`Lava e jatos de fogo temporizados`,en:`Lava and timed fire jets`},{pt:`Atiradores e velocidade`,en:`Shooters and speed`}],rows:Zn},{id:`2-2`,theme:`caves`,name:{pt:`Galerias Frágeis`,en:`Fragile Galleries`},par:110,mechanics:[{pt:`Plataformas temporárias que desmoronam`,en:`Temporary platforms that crumble`},{pt:`Voadores e perseguidores`,en:`Flyers and chasers`}],rows:Qn},{id:`2-3`,theme:`caves`,name:{pt:`Ninho de Cristal`,en:`Crystal Nest`},par:120,boss:`crystal-bat`,arena:[24,49],mechanics:[{pt:`Chefe: Morcego de Cristal (rajadas e mergulho)`,en:`Boss: Crystal Bat (volleys and swoop)`},{pt:`Invencibilidade`,en:`Invincibility`}],rows:ei},{id:`3-1`,theme:`ice`,name:{pt:`Planície Gelada`,en:`Frozen Plain`},par:100,mechanics:[{pt:`Superfícies escorregadias`,en:`Slippery surfaces`},{pt:`Vento contra e a favor`,en:`Head and tail wind`}],rows:ti},{id:`3-2`,theme:`ice`,name:{pt:`Desfiladeiro do Vento`,en:`Windy Gorge`},par:110,mechanics:[{pt:`Blocos que aparecem e desaparecem`,en:`Blocks that appear and disappear`},{pt:`Vento sobre o abismo`,en:`Wind over the abyss`}],rows:ni},{id:`3-3`,theme:`ice`,name:{pt:`Trono Glacial`,en:`Glacier Throne`},par:130,boss:`frost-sentinel`,arena:[24,49],mechanics:[{pt:`Chefe: Sentinela Glacial em arena de gelo`,en:`Boss: Glacier Sentinel on an ice arena`},{pt:`Ondas de choque`,en:`Shockwaves`}],rows:ii},{id:`4-1`,theme:`castle`,name:{pt:`Portões do Castelo`,en:`Castle Gates`},par:130,mechanics:[{pt:`Portas e alavancas`,en:`Doors and levers`},{pt:`Guardiões e espinhos`,en:`Guardians and spikes`}],rows:oi},{id:`4-2`,theme:`castle`,name:{pt:`Torre Vertical`,en:`Vertical Tower`},par:140,mechanics:[{pt:`Subida vertical com câmera em dois eixos`,en:`Vertical climb with a two-axis camera`},{pt:`Blocos alternados e plataforma vertical`,en:`Toggle blocks and a vertical platform`}],rows:ai},{id:`4-3`,theme:`castle`,name:{pt:`Salão do Arquiteto`,en:`Architect's Hall`},par:180,boss:`shadow-architect`,arena:[48,77],mechanics:[{pt:`Chefe final em 3 estágios`,en:`Three-stage final boss`},{pt:`O piso vira lava e depois volta`,en:`The floor turns to lava and back`}],rows:si}];function xt(e,n,t){return e<n?Math.min(e+t,n):Math.max(e-t,n)}function me(e,n){return e.x<n.x+n.w&&e.x+e.w>n.x&&e.y<n.y+n.h&&e.y+e.h>n.y}var hn={left:!1,right:!1,jump:!1,jumpPressed:!1};function Ae(e,n){return{body:we(e,n,dt.w,dt.h),facing:1,coyote:0,buffer:0,jumping:!1,power:{shield:!1,superJump:0,speed:0,invincibility:0},hurt:0,forces:{gravity:0,input:0,friction:0,wind:0},ax:0,ay:0}}function ri(e){return F(E({},e),{body:F(E({},e.body),{contacts:[],ceiling:null}),power:E({},e.power),forces:E({},e.forces)})}function li(e,n){let t=0;return _e(n,(o,i)=>{let a=pn(e.map.get(o,i));return a?(t=a,!0):!1}),t}function Ne(e,n,t,o=j){let i=e.body,a=i.onGround,r=(n.right?1:0)-(n.left?1:0);r&&(e.facing=r);let s=a&&i.ground===8,c=a?s?M.iceAccel:M.groundAccel:M.airAccel,u=a?s?M.iceFriction:M.groundFriction:M.airFriction,g=e.power.speed>0?M.speedBoostRun:M.runSpeed,x=i.vx,b=i.vy,y=0,v=0;if(r!==0){let oe=i.vx!==0&&Math.sign(i.vx)===-r;(oe||Math.abs(i.vx)<g)&&(y=r*c),oe&&(v=r*u)}else i.vx!==0&&(v=-Math.sign(i.vx)*u);let _=li(t,i)*M.windAccel;e.coyote=a?M.coyoteTicks:Math.max(0,e.coyote-1),e.buffer=n.jumpPressed?M.jumpBufferTicks:Math.max(0,e.buffer-1);let S=!1;e.buffer>0&&e.coyote>0?(i.vy=-(e.power.superJump>0?M.superJumpVelocity:M.jumpVelocity),e.buffer=0,e.coyote=0,e.jumping=!0,S=!0):e.jumping&&!n.jump&&i.vy<0&&(i.vy*=M.jumpCut,e.jumping=!1),i.vy>=0&&(e.jumping=!1),r===0?i.vx=xt(i.vx,0,u*o):i.vx+=(y+v)*o,i.vx+=_*o;let I=g+(_!==0&&Math.sign(_)===Math.sign(i.vx)?60:0);Math.abs(i.vx)>I&&(i.vx=Math.abs(x)<=I?Math.sign(i.vx)*I:xt(i.vx,Math.sign(i.vx)*I,u*o));let{dy:k}=Q(i,0,M.gravity,o),he=i.vx*o;return i.platform&&(i.x+=i.platform.dx,i.y+=i.platform.dy),W(i,t,he,k),e.forces={gravity:M.gravity,input:y,friction:v,wind:_},e.ax=(i.vx-x)/o,e.ay=(i.vy-b)/o,ci(e),{jumped:S,landed:!a&&i.onGround}}function ci(e){let n=e.power;n.superJump>0&&n.superJump--,n.speed>0&&n.speed--,n.invincibility>0&&n.invincibility--,e.hurt>0&&e.hurt--}function un(e,n){switch(n){case`shield`:e.power.shield=!0;break;case`superJump`:e.power.superJump=We.superJump;break;case`speed`:e.power.speed=We.speed;break;case`invincibility`:e.power.invincibility=We.invincibility}}function fn(e){return e.power.invincibility>0||e.hurt>0?`ignored`:e.power.shield?(e.power.shield=!1,e.hurt=Xe,`shield`):`life`}function gn(e,n,t,o){let i=ri(e),a=n.checks,r=[];for(let s=0;s<o&&(Ne(i,t(s),n),r.push({x:i.body.x+i.body.w/2,y:i.body.y+i.body.h}),!(i.body.onGround&&s>2));s++);return n.checks=a,r}var yt={unlocked:1,completed:[],bestScore:{},bestTime:{},totalCoins:0,totalDeaths:0,finalStats:null,infiniteBest:null};var yn=new Set(G.map(e=>e.id));var ne=e=>typeof e==`number`&&Number.isInteger(e)&&e>=0;var xn=e=>typeof e==`object`&&e!==null&&Object.entries(e).every(([n,t])=>yn.has(n)&&ne(t));function vn(e){let n=e;if(typeof n!=`object`||n===null||!ne(n.unlocked)||n.unlocked<1||n.unlocked>G.length||!Array.isArray(n.completed)||!n.completed.every(i=>yn.has(i))||!xn(n.bestScore)||!xn(n.bestTime)||!ne(n.totalCoins)||!ne(n.totalDeaths))return!1;let t=n.finalStats;if(t!==null&&!(typeof t==`object`&&ne(t.score)&&ne(t.seconds)&&ne(t.coins)&&ne(t.deaths)))return!1;let o=n.infiniteBest;return o===null||typeof o==`object`&&ne(o.distance)&&ne(o.score)&&ne(o.seed)}function bn(e,n,t,o){let i=G[n].id,a=F(E({},e),{unlocked:Math.max(e.unlocked,Math.min(G.length,n+2)),completed:e.completed.includes(i)?e.completed:[...e.completed,i],bestScore:E({},e.bestScore),bestTime:E({},e.bestTime),totalCoins:e.totalCoins+t.coins,totalDeaths:e.totalDeaths+t.deaths}),r=!1,s=!1;o||(t.score>(e.bestScore[i]??-1)&&(a.bestScore[i]=t.score,r=e.bestScore[i]!==void 0),t.seconds<(e.bestTime[i]??Number.POSITIVE_INFINITY)&&(a.bestTime[i]=t.seconds,s=e.bestTime[i]!==void 0));let c=a.completed.length===G.length&&e.completed.length<G.length;return c&&(a.finalStats={score:G.reduce((u,g)=>u+(a.bestScore[g.id]??0),0),seconds:G.reduce((u,g)=>u+(a.bestTime[g.id]??0),0),coins:a.totalCoins,deaths:a.totalDeaths}),{progress:a,newScore:r,newTime:s,campaignFinished:c}}function wn(e,n,t,o){let i=F(E({},e),{totalCoins:e.totalCoins+o});return t||n.score<=(e.infiniteBest?.score??0)?{progress:i,newRecord:!1}:{progress:F(E({},i),{infiniteBest:n}),newRecord:e.infiniteBest!==null}}var Ee=(e,n)=>n*1e5+e;var di=[3,8,14,40];var pi=150;function mi(e,n,t){return e.solidity(n,t)===1||ze(e.map.get(n,t))||t+1>=e.map.rows?!1:e.solidity(n,t+1)!==0}function je(e,n){let t=e[0].map,o={nodes:[],adj:[],index:new Map,simulations:0},i=[];for(let a=0;a<t.rows;a++)for(let r=n.c0;r<=n.c1;r++){let s=e.map(c=>mi(c,r,a));s.some(Boolean)&&(o.index.set(Ee(r,a),o.nodes.length),o.nodes.push({col:r,row:a}),o.adj.push([]),i.push(s))}return o.nodes.forEach((a,r)=>{let s=new Map,c=(u,g)=>{if(u===void 0||u===r)return;let x=s.get(u);(!x||x!==`walk`&&g===`walk`)&&s.set(u,g)};e.forEach((u,g)=>{if(!i[r][g])return;for(let b of[-1,1]){let y=o.index.get(Ee(a.col+b,a.row));if(y!==void 0&&i[y][g])c(y,`walk`);else if(u.solidity(a.col+b,a.row)===0)for(let v of[!1,!0])c(vt(u,o,a,b,0,v,n),`fall`)}let x=u.map.get(a.col,a.row+1)===8;for(let b of[-1,0,1]){let y=b!==0&&hi(o,a,b,x?3:1);for(let v of di)c(vt(u,o,a,b,v,!1,n),`jump`),y&&c(vt(u,o,a,b,v,!0,n),`jump`)}});for(let[u,g]of s)o.adj[r].push({to:u,kind:g})}),o.simulations=bt,bt=0,o}var bt=0;function hi(e,n,t,o){for(let i=1;i<=o;i++)if(!e.index.has(Ee(n.col-t*i,n.row)))return!1;return!0}function vt(e,n,t,o,i,a,r){bt++;let s=Ae(t.col*16+2,(t.row+1)*16-14),c=s.body;c.onGround=!0,c.ground=e.map.get(t.col,t.row+1),a&&(c.vx=o*M.runSpeed);let u={left:o<0,right:o>0,jump:i>0,jumpPressed:i>0},g=n.index.get(Ee(t.col,t.row)),x=0;for(let b=0;b<pi;b++){if(u.jump=b<i,u.jumpPressed=i>0&&b===0,Ne(s,u,e),Ye(c,(_,S)=>e.map.get(_,S))||c.y>e.map.rows*16)return;let y=Math.floor((c.x+c.w/2)/16);if(y<r.c0-1||y>r.c1+1)return;if(!c.onGround){x=0;continue}let v=n.index.get(Ee(y,Math.floor((c.y+c.h-1)/16)));if(v!==void 0&&v!==g&&(i>0||b>0))return v;if(++x>40||i>0&&b>2&&v===g)return}}function Ce(e,n,t){let o=new Int32Array(e.nodes.length).fill(-1),i=new Set([n]),a=[n];for(let s=0;s<a.length;s++){let c=a[s];if(c===t)break;for(let u of e.adj[c])i.has(u.to)||(i.add(u.to),o[u.to]=c,a.push(u.to))}let r=[];if(t!==void 0&&i.has(t))for(let s=t;s!==-1;s=s===n?-1:o[s])r.unshift(s);return{reachable:i,path:r}}function ge(e,n,t){return e.index.get(Ee(n,t))}function Sn(e){let n=performance.now(),t=ui(e),o={c0:0,c1:t.cols-1},i=_=>[0,1].map(S=>{let I=new se(_);return I.togglePhase=S,I}),a=_=>ge(_,e.start.col,e.start.row),r=je(i(t),o),s=r.simulations,c=a(r);if(c===void 0)throw new Error(`Início não é uma posição de pé válida`);let u=Ce(r,c),g=!1;if(kn(r,u.reachable,t,10)&&!kn(r,u.reachable,t,16)){let _=t.clone();for(let S=0;S<_.data.length;S++)_.data[S]===9&&(_.data[S]=0);r=je(i(_),o),s+=r.simulations,u=Ce(r,a(r)),g=!0}let b=_n(t,16).map(([_,S])=>ge(r,_,S)).filter(_=>_!==void 0).find(_=>u.reachable.has(_)),y=_n(t,15).map(([_,S])=>ge(r,_,S)),v=b!==void 0?Ce(r,a(r),b).path:[];return{exitReachable:b!==void 0,checkpoints:{reachable:y.filter(_=>_!==void 0&&u.reachable.has(_)).length,total:y.length},usedLever:g,nodes:r.nodes.length,reachableNodes:u.reachable.size,reachable:u.reachable,simulations:s,path:v,graph:r,ms:performance.now()-n}}function ui(e){let n=e.map.clone();for(let t of e.platforms){let o=Math.round(t.range/16);if(t.axis===`x`)for(let i=t.col-o;i<t.col+Re+o;i++)n.get(i,t.row)===0&&n.set(i,t.row,5);else for(let i=t.row-o;i<=t.row+o;i++)for(let a=t.col;a<t.col+Re;a++)n.get(a,i)===0&&n.set(a,i,5)}return n}function _n(e,n){let t=[];for(let o=0;o<e.data.length;o++)e.data[o]===n&&t.push([o%e.cols,Math.floor(o/e.cols)]);return t}function kn(e,n,t,o){for(let i of n){let a=e.nodes[i];if(t.get(a.col,a.row)===o)return!0}return!1}function Ie(...e){let n=2166136261;for(let t of e)n^=t>>>0,n=Math.imul(n,16777619),n^=n>>>15,n=Math.imul(n,2246822507),n^=n>>>13;return n>>>0}function Cn(e,n){return n<=0?11:8+Ie(e,n,ht,176)%4}function fi(e){return Math.min(1,e/24)}var En=P-5;function U(e,n,t,o=1){for(let i=t;i<be;i++)e.set(n,i,i===t?o:1)}var X=(e,n,t)=>n+Math.floor(e.next()*(t-n+1));function gi(e,n,t,o,i){let a=i?[`flat`,`blocks`]:[`flat`,`gap`,`gap`,`step`,`platforms`,`spikes`,`pillar`,`blocks`,...o>.25?[`enemies`,`crumble`]:[]],r=a[Math.floor(e.next()*a.length)],s=3+(o>=.5?1:0),c=u=>({kind:`flat`,width:u,exitHeight:n,params:`w=${u}`,rule:null,build:(g,x,b)=>{for(let y=x;y<x+u;y++)U(g,y,n);if(u>=4&&e.next()<.6)for(let y=x+1;y<x+u-1;y++)g.set(y,n-2,14);u>=4&&e.next()<.15+.35*o&&b.push({kind:`patroller`,col:x+Math.floor(u/2),row:n-1})}});switch(r){case`gap`:{let u=X(e,2,5),g=X(e,-2,2),x=Math.max(6,Math.min(11,n+g)),y=u+X(e,2,3);return y>t?c(Math.min(t,3)):{kind:r,width:y,exitHeight:x,params:`v\xE3o=${u} \u0394=${n-x}`,rule:u>s?`rule-gap`:null,build:(v,_)=>{for(let S=_+u;S<_+y;S++)U(v,S,x);e.next()<.5&&v.set(_+Math.floor(u/2),Math.min(n,x)-3,14)}}}case`step`:{let u=X(e,-4,5)||1,g=Math.max(5,Math.min(11,n-u)),x=X(e,3,5);return x>t?c(Math.min(t,3)):{kind:r,width:x,exitHeight:g,params:`degrau=${n-g}`,rule:n-g>4?`rule-step`:null,build:(b,y)=>{for(let v=y;v<y+x;v++)U(b,v,g)}}}case`platforms`:{let u=X(e,5,8),x=u+2;if(x>t)return c(Math.min(t,3));let b=u>=7?2:1,y=[];for(let _=0;_<b;_++){let S=X(e,2,3),I=Math.round((_+1)*u/(b+1)-S/2);y.push({c:I,r:n-X(e,1,3),w:S})}let v=Math.min(...y.map(_=>_.r));return{kind:r,width:x,exitHeight:n,params:`fosso=${u} plataformas=${b}`,rule:v<3?`rule-headroom`:null,build:(_,S)=>{for(let I of y)for(let k=I.c;k<I.c+I.w;k++)_.set(S+k,I.r,5);for(let I of y)_.set(S+I.c,I.r-2,14);for(let I=S+u;I<S+x;I++)U(_,I,n)}}}case`spikes`:{let u=X(e,1,4),g=u+3;return g>t?c(Math.min(t,3)):{kind:r,width:g,exitHeight:n,params:`espinhos=${u}`,rule:u>3?`rule-spikes`:null,build:(x,b)=>{for(let y=b;y<b+g;y++)U(x,y,n);for(let y=b+1;y<b+1+u;y++)x.set(y,n-1,6)}}}case`pillar`:{let u=X(e,2,4),g=3;return g>t?c(Math.min(t,3)):{kind:r,width:g,exitHeight:n,params:`pilar=${u}`,rule:null,build:(x,b)=>{for(let y=b;y<b+g;y++)U(x,y,n);for(let y=n-u;y<n;y++)x.set(b+1,y,28)}}}case`blocks`:{let u=Math.min(t,X(e,4,5));if(u<4)return c(Math.min(t,3));let g=e.next()<.12?[20,21,22,23][X(e,0,3)]:3;return{kind:r,width:u,exitHeight:n,params:g===3?`bloco=?`:`bloco=poder`,rule:n-4<1?`rule-headroom`:null,build:(x,b)=>{for(let y=b;y<b+u;y++)U(x,y,n);x.set(b+1,n-4,2),x.set(b+2,n-4,g),x.set(b+3,n-4,2)}}}case`enemies`:{let u=Math.min(t,X(e,5,6));if(u<5)return c(Math.min(t,3));let g=o<.5?[`patroller`,`hopper`,`chaser`]:[`chaser`,`hopper`,`flyer`,`shooter`,`guardian`],x=g[X(e,0,g.length-1)];return{kind:r,width:u,exitHeight:n,params:`inimigo=${x}`,rule:null,build:(b,y,v)=>{for(let _=y;_<y+u;_++)U(b,_,n);v.push({kind:x,col:y+u-2,row:x===`flyer`?n-3:n-1})}}}case`crumble`:{let u=X(e,3,6),g=u+2;return g>t?c(Math.min(t,3)):{kind:r,width:g,exitHeight:n,params:`ponte=${u}`,rule:null,build:(x,b)=>{for(let y=b;y<b+u;y++)x.set(y,n,13);for(let y=b+u;y<b+g;y++)U(x,y,n)}}}default:return c(Math.min(t,X(e,3,6)))}}function xi(e,n,t=Jt){let o$1=performance.now(),i=Ie(e,n,ht),a=new o(i),r=fi(n),s=Cn(e,n),c=Cn(e,n+1),u=new Se(P,be),g=[],x=[],b=0,y=0;U(u,0,s),U(u,1,s);let v=2,_=s,S=($,Pe)=>{let K={kind:$.kind,c0:v,c1:v+$.width-1,attempt:Pe,accepted:!1,reason:$.rule,params:$.params,nodes:0,simulations:0};if(x.push(K),$.rule)return!1;let xe=u.clone(),It=[];$.build(xe,v,It);let Ve=v+$.width,Dn=performance.now(),Le=je([new se(xe)],{c0:Math.max(0,v-2),c1:Ve-1}),Mt=ge(Le,v-1,_-1),Tt=ge(Le,Ve-1,$.exitHeight-1),Bn=Mt!==void 0&&Tt!==void 0&&Ce(Le,Mt,Tt).path.length>0;if(b+=performance.now()-Dn,K.nodes=Le.nodes.length,K.simulations=Le.simulations,!Bn)return K.reason=`unreachable`,!1;K.accepted=!0;for(let He=v;He<Ve;He++)for(let Ge=0;Ge<be;Ge++)u.set(He,Ge,xe.get(He,Ge));return g.push(...It),v=Ve,_=$.exitHeight,!0},I=n===0;for(;v<En;){let $=En-v,Pe=!1;for(let K=1;K<=t&&!Pe;K++)Pe=S(gi(a,_,$,r,I),K);if(!Pe){y++;let K=Math.min(3,$);for(let xe=v;xe<v+K;xe++)U(u,xe,_);x.push({kind:`fallback`,c0:v,c1:v+K-1,attempt:0,accepted:!0,reason:null,params:`w=${K}`,nodes:0,simulations:0}),v+=K}I=!1}let k=v;for(;v<P;v++)_>c?_--:_<c&&(_=c),U(u,v,_);x.push({kind:`connector`,c0:k,c1:P-1,attempt:1,accepted:!0,reason:null,params:`${s}\u2192${c}`,nodes:0,simulations:0});let he=performance.now(),oe=je([new se(u)],{c0:0,c1:P-1}),nt={col:0,row:s-1},it={col:P-1,row:c-1},Ct=ge(oe,nt.col,nt.row),jn=ge(oe,it.col,it.row),ot=Ct!==void 0?Ce(oe,Ct,jn):{reachable:new Set,path:[]};b+=performance.now()-he;let Et=x.filter($=>$.accepted).length;return{index:n,seed:i,difficulty:r,data:u.data,spawns:g,segments:x,accepted:Et,rejected:x.length-Et,attempts:x.filter($=>$.kind!==`connector`&&$.kind!==`fallback`).length,fallbacks:y,entry:nt,exit:it,graph:oe,path:ot.path,reachable:ot.reachable,valid:ot.path.length>0,generationMs:performance.now()-o$1-b,validationMs:b}}var Je=class{constructor(n){this.seed=n,this.map=new Ue(be),this.chunks=new Map,this.generated=0,this.unloadedTotal=0}update(n){let t=Math.max(0,Math.floor(n/P)),o=Math.max(0,t-pt),i=t+mt,a=[],r=[];for(let s of[...this.chunks.keys()])s>=o&&s<=i||(this.chunks.delete(s),this.map.unload(s),r.push(s),this.unloadedTotal++);for(let s=o;s<=i;s++){if(this.chunks.has(s))continue;let c=xi(this.seed,s);this.chunks.set(s,c),this.map.load(s,c.data.slice()),this.generated++,a.push(c)}return{loaded:a,unloaded:r}}};var Ze=class{constructor(){this.x=0,this.y=0,this.w=384,this.h=224,this.bounds={minX:0,maxX:384,minY:0,maxY:224},this.ratchet=!1,this.stiffness=7}follow(n,t,o){let i=t*2*16,a=n.x+n.w/2-this.w/2+i,r=n.y+n.h/2-this.h*.55,s=1-Math.exp(-this.stiffness*o);this.x+=(a-this.x)*s,this.y+=(r-this.y)*s*.8,this.clamp()}snap(n){this.x=n.x+n.w/2-this.w/2,this.y=n.y+n.h/2-this.h*.55,this.clamp()}clamp(){let n=this.bounds;this.x=Math.max(n.minX,Math.min(n.maxX-this.w,this.x)),this.y=Math.max(n.minY,Math.min(n.maxY-this.h,this.y)),this.ratchet&&(n.minX=Math.max(n.minX,this.x))}visibleTiles(){return{c0:Math.floor(this.x/16),c1:Math.floor((this.x+this.w-.001)/16),r0:Math.floor(this.y/16),r1:Math.floor((this.y+this.h-.001)/16)}}sees(n,t=0){return n.x+n.w>this.x-t&&n.x<this.x+this.w+t&&n.y+n.h>this.y-t&&n.y<this.y+this.h+t}};var yi={idle:[`patrol`,`alert`,`attack`,`stunned`,`defeated`],patrol:[`idle`,`alert`,`attack`,`chase`,`stunned`,`defeated`],alert:[`chase`,`attack`,`patrol`,`idle`,`stunned`,`defeated`],chase:[`attack`,`recover`,`patrol`,`stunned`,`defeated`],attack:[`recover`,`stunned`,`defeated`],recover:[`idle`,`patrol`,`alert`,`stunned`,`defeated`],stunned:[`patrol`,`idle`,`defeated`],defeated:[]};function D(e,n,t){if(e.state!==n){if(!yi[e.state].includes(n))throw new Error(`Transi\xE7\xE3o inv\xE1lida: ${e.state} \u2192 ${n}`);e.history.unshift({from:e.state,to:n,tick:t}),e.history.length>6&&e.history.pop(),e.state=n,e.stateTicks=0}}var vi={patroller:{w:14,h:12},chaser:{w:14,h:14},hopper:{w:12,h:12},flyer:{w:14,h:10},shooter:{w:14,h:16},guardian:{w:16,h:16}};var bi=1;function wt(e,n,t,o=-1){let i=vi[e],a=n*16+(16-i.w)/2,r=(t+1)*16-i.h,s=e===`guardian`?64:e===`flyer`?48:96,c=et[e];return{id:bi++,kind:e,body:we(a,r,i.w,i.h),state:e===`hopper`||e===`shooter`?`idle`:`patrol`,stateTicks:0,facing:-1,region:{min:a-s,max:a+s},detect:e===`shooter`?160:e===`flyer`?112:96,target:null,plan:[],baseY:c.flying?r-32:r,cooldown:0,history:[],chunk:o}}var Z=e=>({x:e.x+e.w/2,y:e.y+e.h/2});function Qe(e,n){let t=Z(e.body),o=Z(n.body),i=o.x-t.x,a=o.y-t.y;return{dx:i,dy:a,dist:Math.hypot(i,a)}}function _t(e,n){let t=e.body,o=Math.floor((e.facing>0?t.x+t.w+1:t.x-1)/16),i=Math.floor((t.y+t.h+1)/16);return n.solidity(o,i)!==0&&!ze(n.map.get(o,i-1))}function De(e,n,t,o=!0){let i=e.body;o&&i.onGround&&(!_t(e,n.world)||e.facing<0&&i.x<=e.region.min||e.facing>0&&i.x>=e.region.max)&&(e.facing=e.facing>0?-1:1),i.vx=e.facing*t;let{dx:a,dy:r}=Q(i,0,M.gravity,j);W(i,n.world,a,r),i.wall&&o&&(e.facing=i.wall>0?-1:1)}function ie(e,n){let t=e.body;t.vx=0;let{dx:o,dy:i}=Q(t,0,M.gravity,j);W(t,n.world,o,i)}var et={patroller:{kind:`patroller`,flying:!1,update(e,n){De(e,n,38)},stomped:()=>`defeated`},chaser:{kind:`chaser`,flying:!1,update(e,n){let{dx:t,dy:o,dist:i}=Qe(e,n.player),a=i<e.detect&&Math.abs(o)<40;switch(e.state){case`patrol`:De(e,n,32),a&&D(e,`alert`,n.tick);break;case`alert`:e.facing=t>=0?1:-1,e.target=Z(n.player.body),ie(e,n),e.stateTicks>24&&D(e,`chase`,n.tick);break;case`chase`:e.target=Z(n.player.body),e.facing=t>=0?1:-1,_t(e,n.world)?De(e,n,82,!1):ie(e,n),i>e.detect*1.6&&D(e,`recover`,n.tick);break;case`recover`:e.target=null,ie(e,n),e.stateTicks>40&&D(e,`patrol`,n.tick);break;default:ie(e,n)}},stomped:()=>`defeated`},hopper:{kind:`hopper`,flying:!1,update(e,n){let t=e.body,{dx:o,dist:i}=Qe(e,n.player);switch(e.state){case`idle`:ie(e,n),t.onGround&&i<e.detect&&e.stateTicks>30&&(e.facing=o>=0?1:-1,e.target=Z(n.player.body),t.vx=Math.max(-90,Math.min(90,o*1.1)),t.vy=-380,e.plan=Ii(t,n.world),D(e,`attack`,n.tick));break;case`attack`:{let{dx:a,dy:r}=Q(t,0,M.gravity,j);W(t,n.world,a,r),t.onGround&&e.stateTicks>2&&D(e,`recover`,n.tick);break}case`recover`:ie(e,n),e.stateTicks>40&&(e.plan=[],D(e,`idle`,n.tick));break;default:ie(e,n)}},stomped:()=>`defeated`},flyer:{kind:`flyer`,flying:!0,update(e,n){let t=e.body,{dx:o,dy:i,dist:a}=Qe(e,n.player);switch(e.state){case`patrol`:{(e.facing<0&&t.x<=e.region.min||e.facing>0&&t.x>=e.region.max)&&(e.facing=e.facing>0?-1:1);let r=e.baseY+Math.sin(n.tick/20+e.id)*6;W(t,n.world,e.facing*42*j,(r-t.y)*.2),t.wall&&(e.facing=t.wall>0?-1:1),a<e.detect&&i>0&&e.cooldown<=0&&D(e,`alert`,n.tick);break}case`alert`:e.target=Z(n.player.body),e.facing=o>=0?1:-1,e.plan=[Z(t),e.target],e.stateTicks>20&&D(e,`attack`,n.tick);break;case`attack`:{let r=e.target,s=Z(t),c=Math.hypot(r.x-s.x,r.y-s.y);if(c<4||e.stateTicks>90){D(e,`recover`,n.tick);break}let u=150*j;W(t,n.world,(r.x-s.x)/c*Math.min(u,c),(r.y-s.y)/c*Math.min(u,c)),(t.wall||t.ceiling||t.onGround)&&D(e,`recover`,n.tick);break}case`recover`:{e.plan=[],e.target=null;let r=Math.max(-60*j,e.baseY-t.y);W(t,n.world,0,r),(Math.abs(t.y-e.baseY)<1||e.stateTicks>120)&&(e.cooldown=60,D(e,`patrol`,n.tick));break}}e.cooldown>0&&e.cooldown--},stomped:()=>`defeated`},shooter:{kind:`shooter`,flying:!1,update(e,n){let{dx:t,dy:o,dist:i}=Qe(e,n.player),a=i<e.detect&&Math.abs(o)<48;switch(ie(e,n),e.state){case`idle`:a&&(e.facing=t>=0?1:-1,D(e,`alert`,n.tick));break;case`alert`:e.target=Z(n.player.body),e.facing=t>=0?1:-1,e.stateTicks>36&&D(e,`attack`,n.tick);break;case`attack`:{let r=e.body;n.spawn({x:e.facing>0?r.x+r.w:r.x-8,y:r.y+4,w:8,h:6,vx:e.facing*150,vy:0,gravity:!1,ttl:180,ground:!1}),D(e,`recover`,n.tick);break}case`recover`:e.stateTicks>80&&D(e,a?`alert`:`idle`,n.tick)}},stomped:()=>`defeated`},guardian:{kind:`guardian`,flying:!1,update(e,n){let t=e.body,o=Z(n.player.body),i=o.x>=e.region.min&&o.x<=e.region.max+t.w&&Math.abs(o.y-Z(t).y)<64;switch(e.state){case`patrol`:De(e,n,30),i&&D(e,`chase`,n.tick);break;case`chase`:{e.target=o;let a=o.x>=Z(t).x?1:-1;e.facing=a,a<0&&t.x<=e.region.min||a>0&&t.x>=e.region.max||!_t(e,n.world)?ie(e,n):De(e,n,64,!1),i||D(e,`patrol`,n.tick);break}case`stunned`:ie(e,n),e.stateTicks>150&&D(e,`patrol`,n.tick);break;default:ie(e,n)}},stomped:e=>e.state===`stunned`?`defeated`:`stunned`}};function In(e,n){if(e.state===`defeated`){e.stateTicks++;return}et[e.kind].update(e,n),e.stateTicks++}function Mn(e){return e.state!==`defeated`&&e.state!==`stunned`}function Ii(e,n){let t=F(E({},e),{contacts:[],ceiling:null}),o=n.checks,i=[];for(let a=0;a<90;a++){let{dx:r,dy:s}=Q(t,0,M.gravity,j);if(W(t,n,r,s),i.push({x:t.x+t.w/2,y:t.y+t.h/2}),t.onGround)break}return n.checks=o,i}function Tn(e,n){if(e.gravity&&(e.vy=Math.min(e.vy+M.gravity*.5*j,M.maxFall)),e.x+=e.vx*j,e.y+=e.vy*j,e.ttl--,e.ttl<=0)return!1;let t=Math.floor((e.x+e.w/2)/16),o=Math.floor((e.y+e.h/2)/16);return!(n.solidity(t,o)===1||e.ground&&n.solidity(t,Math.floor((e.y+e.h+2)/16))===0)}var Mi=70;var Ti=90;var Pi=384;var Li=240;var kt=50;var Be=class{constructor(n){if(this.enemies=[],this.projectiles=[],this.platforms=[],this.boss=null,this.camera=new Ze,this.phase=`playing`,this.outcome=null,this.phaseTicks=0,this.tick=0,this.playTicks=0,this.score=0,this.lives=qt,this.timeBonus=0,this.distance=0,this.stats={coins:0,enemies:0,bricks:0,powerUps:0,deaths:0,checkpoints:0},this.metrics={physicsMs:0,aiMs:0,collisionChecks:0,activeEnemies:0,inactiveEnemies:0},this.events=[],this.popups=[],this.fireOn=!1,this.sceneStage=0,this.crumbling=new Map,this.crumbled=new Map,this.runeCells=[],this.bossSpawn=null,this.wasJumpHeld=!1,n.mode===`campaign`){this.level=n.level,this.seed=0,this.streamer=null;let t=qe(n.level);this.map=t.map,this.collision=new se(this.map),this.checkpoint=this.spawnPoint(t.start.col,t.start.row),this.enemies=t.enemies.map(o=>wt(o.kind,o.col,o.row)),this.platforms=t.platforms.map((o,i)=>({id:i,x:o.col*16,y:o.row*16,w:Re*16,h:6,dx:0,dy:0,axis:o.axis,originX:o.col*16,originY:o.row*16,range:o.range})),t.boss&&n.level.boss&&(this.bossSpawn=t.boss,this.boss=this.spawnBoss()),this.camera.bounds={minX:0,maxX:this.map.cols*16,minY:0,maxY:this.map.rows*16}}else this.level=null,this.seed=n.seed>>>0,this.streamer=new Je(this.seed),this.map=this.streamer.map,this.collision=new se(this.map),this.collision.maxX=Number.POSITIVE_INFINITY,this.streamChunks(2),this.checkpoint=this.spawnPoint(2,this.streamer.chunks.get(0).entry.row),this.camera.bounds={minX:0,maxX:Number.POSITIVE_INFINITY,minY:0,maxY:be*16},this.camera.ratchet=!0;this.collision.platforms=this.platforms,this.player=Ae(this.checkpoint.x,this.checkpoint.y),this.camera.snap(this.player.body)}get infinite(){return this.streamer!==null}get seconds(){return Math.floor(this.playTicks/60)}step(n){this.events=[],this.tick++,this.phaseTicks++,this.collision.checks=0,this.updateMechanisms(),this.movePlatforms();let t=performance.now();if(this.phase===`playing`){this.playTicks++;let i=n.jumpPressed||n.jump&&!this.wasJumpHeld;this.wasJumpHeld=n.jump,Ne(this.player,F(E({},n),{jumpPressed:i}),this.collision),this.tileInteractions()}else if(this.phase===`dying`){let i=this.player.body;i.vy=Math.min(i.vy+M.gravity*j,M.maxFall),i.y+=i.vy*j,this.phaseTicks>=Mi&&this.afterDeath()}else this.phase===`complete`&&this.phaseTicks>=Ti&&(this.phase=`over`,this.outcome=`won`);this.projectiles=this.projectiles.filter(i=>Tn(i,this.collision)),this.metrics.physicsMs=performance.now()-t;let o=performance.now();if(this.updateEnemies(),this.updateBossFight(),this.metrics.aiMs=performance.now()-o,this.phase===`playing`&&(this.enemyCollisions(),this.player.body.y>this.map.rows*16+16&&this.die(!0)),this.popups=this.popups.filter(i=>--i.ttl>0),this.camera.follow(this.player.body,this.player.facing,j),this.streamer){this.collision.minX=this.camera.bounds.minX,this.streamChunks(Math.floor(this.player.body.x/16));let i=Math.floor(this.player.body.x/16);i>this.distance&&(this.score+=(i-this.distance)*pe.distance,this.distance=i)}this.metrics.collisionChecks=this.collision.checks}spawnPoint(n,t){return{x:n*16+(16-this.playerWidth())/2,y:(t+1)*16-14}}playerWidth(){return 12}spawnBoss(){let n=this.level,t=this.bossSpawn,[o,i]=n.arena??[t.col-10,t.col+4],a=t.row+1;return nn(n.boss,t.col,t.row,{minX:o*16,maxX:(i+1)*16,top:0,floor:a*16})}updateMechanisms(){this.collision.togglePhase=Math.floor(this.tick/ve.toggleTicks)%2,this.fireOn=this.tick%ve.firePeriod<ve.fireActive;for(let[n,t]of this.crumbling)t+1>=ve.crumbleTicks?(this.crumbling.delete(n),this.setCell(n,27),this.crumbled.set(n,0)):this.crumbling.set(n,t+1);for(let[n,t]of this.crumbled){if(t+1<ve.crumbleRespawnTicks){this.crumbled.set(n,t+1);continue}let[o,i]=this.cellOf(n);me(this.player.body,{x:o*16,y:i*16,w:16,h:16})||(this.crumbled.delete(n),this.setCell(n,13))}}crumbleProgress(n,t){let o=this.crumbling.get(this.cellKey(n,t));return o===void 0?0:o/ve.crumbleTicks}movePlatforms(){let n=this.tick/Li*Math.PI*2;for(let t of this.platforms){let o=Math.sin(n)*t.range,i=t.axis===`x`?t.originX+o:t.originX,a=t.axis===`y`?t.originY+o:t.originY;t.dx=i-t.x,t.dy=a-t.y,t.x=i,t.y=a}}tileInteractions(){let t=this.player.body;t.ceiling&&this.headBump(t.ceiling.col,t.ceiling.row);let o=Ye(t,(i,a)=>this.map.get(i,a));_e(t,(i,a)=>{switch(this.map.get(i,a)){case 14:this.map.set(i,a,0),this.stats.coins++,this.addScore(pe.coin,i*16,a*16),this.events.push({type:`coin`,x:i*16,y:a*16});break;case 15:this.map.set(i,a,26),this.checkpoint=this.spawnPoint(i,a),this.stats.checkpoints++,this.events.push({type:`checkpoint`,x:i*16,y:a*16});break;case 10:this.map.set(i,a,25),this.openDoors(),this.events.push({type:`lever`,x:i*16,y:a*16});break;case 16:(!this.boss||this.boss.state===`defeated`)&&this.complete();break;default:this.fireOn&&this.map.get(i,a+1)===19&&(o??=`spikes`)}}),o===`lava`?this.die(!0):o===`spikes`&&this.hurt(),t.onGround&&(_e({x:t.x,y:t.y+t.h,w:t.w,h:1},(i,a)=>{if(this.map.get(i,a)===13){let r=this.cellKey(i,a);this.crumbling.has(r)||this.crumbling.set(r,0)}}),this.streamer&&this.tick%20===0&&t.ground!==13&&!t.platform&&(this.checkpoint={x:t.x,y:t.y}))}headBump(n,t){let o=this.map.get(n,t),i=n*16,a=t*16;if(o===2)this.map.set(n,t,0),this.stats.bricks++,this.addScore(pe.brick,i,a),this.events.push({type:`brick`,x:i,y:a});else if(o===3)this.map.set(n,t,4),this.stats.coins++,this.addScore(pe.coin,i,a-16),this.events.push({type:`coin`,x:i,y:a-16});else if(ft[o]){let r=ft[o];this.map.set(n,t,4),un(this.player,r),this.stats.powerUps++,this.addScore(pe.powerUp,i,a-16),this.events.push({type:`power-up`,kind:r,x:i,y:a-16})}}openDoors(){if(!this.streamer)for(let n=0;n<this.map.rows;n++)for(let t=0;t<this.map.cols;t++)this.map.get(t,n)===9&&this.map.set(t,n,0)}updateEnemies(){let n=this.player.body.x,t={player:this.player,world:this.collision,tick:this.tick,spawn:i=>this.projectiles.push(i)},o=0;for(let i of this.enemies)Math.abs(i.body.x-n)>Pi||(o++,In(i,t),i.body.y>this.map.rows*16+16&&i.state!==`defeated`&&D(i,`defeated`,this.tick));this.metrics.activeEnemies=o,this.metrics.inactiveEnemies=this.enemies.length-o,this.enemies=this.enemies.filter(i=>i.state!==`defeated`||i.stateTicks<30)}enemyCollisions(){let n=this.player,t=n.body;for(let o of this.enemies){if(o.state===`defeated`||!me(t,o.body))continue;let i=t.y+t.h-t.vy*j;if(n.power.invincibility>0)this.defeat(o);else if(t.vy>0&&i<=o.body.y+5){let a=et[o.kind].stomped(o,this.tick);D(o,a,this.tick),a===`defeated`&&this.defeat(o,!0),t.vy=-M.stompBounce,t.y=o.body.y-t.h,this.events.push({type:`stomp`,x:o.body.x,y:o.body.y})}else Mn(o)&&this.hurt()}for(let o of this.projectiles)me(t,o)&&(o.ttl=0,this.hurt());this.projectiles=this.projectiles.filter(o=>o.ttl>0)}defeat(n,t=!1){t||D(n,`defeated`,this.tick),this.stats.enemies++,this.addScore(pe.enemy,n.body.x,n.body.y)}updateBossFight(){let n=this.boss;if(!n||((this.phase===`playing`||n.state!==`dormant`)&&an(n,{player:this.player,world:this.collision,tick:this.tick,spawn:i=>this.projectiles.push(i)}),n.scene&&n.state===`transition`&&n.stateTicks>=kt&&(this.applyScene(n.scene),n.scene=null),this.phase!==`playing`||n.state===`defeated`||n.state===`dormant`))return;let t=this.player.body;if(!me(t,n.body))return;let o=t.y+t.h-t.vy*j;t.vy>0&&o<=n.body.y+8?(t.vy=-M.stompBounce*1.1,t.y=n.body.y-t.h,sn(n,this.tick)&&(this.events.push({type:`boss-hit`,x:n.body.x,y:n.body.y}),n.hp===0&&n.stage===n.def.stages.length-1&&(this.addScore(pe.boss,n.body.x,n.body.y),this.events.push({type:`boss-defeated`,x:n.body.x,y:n.body.y})))):on(n)&&(this.hurt(),t.vx=(t.x<n.body.x?-1:1)*160)}applyScene(n){if(!this.streamer){if(n===`lava-floor`){this.runeCells=[];for(let t=0;t<this.map.rows;t++)for(let o=0;o<this.map.cols;o++)this.map.get(o,t)===24&&(this.map.set(o,t,7),this.runeCells.push(this.cellKey(o,t)))}else{for(let t of this.runeCells)this.setCell(t,24);this.runeCells=[]}this.sceneStage++,this.events.push({type:`scene`,stage:this.sceneStage,x:this.player.body.x,y:this.player.body.y})}}hurt(){let n=fn(this.player);n===`shield`?this.events.push({type:`shield-lost`,x:this.player.body.x,y:this.player.body.y}):n===`life`&&this.die(!1)}die(n){this.phase===`playing`&&(!n&&(this.player.power.invincibility>0||this.player.hurt>0)||(this.phase=`dying`,this.phaseTicks=0,this.lives--,this.stats.deaths++,this.player.body.vy=-320,this.events.push({type:`death`,x:this.player.body.x,y:this.player.body.y})))}afterDeath(){if(this.lives<=0){this.phase=`over`,this.outcome=`lost`,this.phaseTicks=0;return}this.respawn()}respawn(){if(this.player=Ae(this.checkpoint.x,this.checkpoint.y),this.player.hurt=Xe,this.projectiles=[],this.boss&&this.boss.state!==`defeated`){let n=this.boss.stage,t=this.spawnBoss();t.stage=n,t.hp=J(t).hp,this.boss=t}this.streamer&&(this.camera.bounds.minX=Math.min(this.camera.bounds.minX,Math.max(0,this.checkpoint.x-64))),this.camera.snap(this.player.body),this.phase=`playing`,this.phaseTicks=0}complete(){if(this.phase!==`playing`)return;this.phase=`complete`,this.phaseTicks=0;let n=this.level?.par??0;this.timeBonus=Math.max(0,n-this.seconds)*pe.timeBonusPerSecond,this.score+=this.timeBonus,this.events.push({type:`complete`,x:this.player.body.x,y:this.player.body.y})}addScore(n,t,o){this.score+=n,this.popups.length<12&&this.popups.push({x:t,y:o,text:`+${n}`,ttl:40})}streamChunks(n){let{loaded:t,unloaded:o}=this.streamer.update(n);o.length&&(this.enemies=this.enemies.filter(i=>!o.includes(i.chunk)));for(let i of t)this.spawnChunk(i)}spawnChunk(n){let t=n.index*P;for(let o of n.spawns)this.enemies.push(wt(o.kind,t+o.col,o.row,n.index));this.events.push({type:`chunk-loaded`,index:n.index,x:t*16,y:0})}entityAt(n,t){let o={x:n-4,y:t-4,w:8,h:8};if(me(o,this.player.body))return{type:`player`};if(this.boss&&me(o,this.boss.body))return{type:`boss`};let i=this.enemies.find(r=>me(o,r.body));if(i)return{type:`enemy`,enemy:i};let a=this.platforms.find(r=>me(o,r));return a?{type:`platform`,platform:a}:null}cellKey(n,t){return t*1e6+n}cellOf(n){return[n%1e6,Math.floor(n/1e6)]}setCell(n,t){let[o,i]=this.cellOf(n);this.map.set(o,i,t)}};var St=[`hitboxes`,`vectors`,`contacts`,`trajectory`,`grid`,`chunks`,`ai`,`graph`];var Oi={forest:{skyTop:`#8fcbe9`,skyBottom:`#e4f3fa`,far:`#9cc7a8`,near:`#5f9b6d`,ground:`#7a5434`,top:`#5fae4a`,detail:`#5d3f26`},caves:{skyTop:`#16131f`,skyBottom:`#2a2236`,far:`#2c2540`,near:`#3a3050`,ground:`#5b4f66`,top:`#7d6f88`,detail:`#463c50`},ice:{skyTop:`#bcdcf2`,skyBottom:`#f2f9ff`,far:`#a7c8de`,near:`#86aecb`,ground:`#6b88a3`,top:`#ffffff`,detail:`#56718a`},castle:{skyTop:`#272a3d`,skyBottom:`#474b66`,far:`#383b55`,near:`#50546f`,ground:`#6a6d84`,top:`#8e91a8`,detail:`#55586d`},infinite:{skyTop:`#9ed0f0`,skyBottom:`#eaf6fc`,far:`#a5c9b9`,near:`#6aa27c`,ground:`#7c5a3a`,top:`#68b552`,detail:`#5d4129`}};var Ri=[[`#272a3d`,`#474b66`],[`#3a1620`,`#6b2a2a`],[`#1d1430`,`#3e2a5c`]];var Ai={patroller:`#5c9e3f`,chaser:`#d0493e`,hopper:`#8d5bc7`,flyer:`#3f6fd0`,shooter:`#7b7f8c`,guardian:`#c28a2c`};var Te={shield:`#3d8bfd`,superJump:`#2fbf71`,speed:`#20c4d8`,invincibility:`#e651a8`};function Pn(e,n,t){let o=H(e,384,224),i={tilesDrawn:0,tilesCulled:0,entitiesDrawn:0,entitiesCulled:0};if(!o)return i;let a=n.camera,r=Oi[n.level?.theme??`infinite`],s=t.zoomOut?.5:1,c=a.x+a.w/2-384/(2*s),u=a.y+a.h/2-224/(2*s);ji(o,n,r,a.x,t.reduceMotion),o.save(),o.scale(s,s),o.translate(-Math.round(c),-Math.round(u));let g=384/s,x=224/s,b=Ni(n),y=t.culling?{c0:Math.max(b.c0,Math.floor(c/16)),c1:Math.min(b.c1,Math.floor((c+g)/16)),r0:Math.max(0,Math.floor(u/16)),r1:Math.min(n.map.rows-1,Math.floor((u+x)/16))}:b;for(let k=y.r0;k<=y.r1;k++)for(let he=y.c0;he<=y.c1;he++){let oe=n.map.get(he,k);oe!==0&&(Di(o,n,oe,he,k,r,t),i.tilesDrawn++)}let v=(b.c1-b.c0+1)*(b.r1-b.r0+1),_=Math.max(0,y.c1-y.c0+1)*Math.max(0,y.r1-y.r0+1);i.tilesCulled=t.culling?Math.max(0,v-_):0;let S={x:c-16,y:u-16,w:g+32,h:x+32},I=k=>!t.culling||k.x+k.w>S.x&&k.x<S.x+S.w&&k.y+k.h>S.y&&k.y<S.y+S.h;for(let k of n.platforms){if(!I(k)){i.entitiesCulled++;continue}i.entitiesDrawn++,o.fillStyle=`#8a6a43`,o.fillRect(k.x,k.y,k.w,k.h),o.fillStyle=`#c9a26b`,o.fillRect(k.x,k.y,k.w,2)}for(let k of n.enemies){if(!I(k.body)){i.entitiesCulled++;continue}i.entitiesDrawn++,Vi(o,k,t.frame,t.reduceMotion)}n.boss&&(I(n.boss.body)?(i.entitiesDrawn++,Gi(o,n.boss,t.frame,t.reduceMotion)):i.entitiesCulled++);for(let k of n.projectiles){if(!I(k)){i.entitiesCulled++;continue}i.entitiesDrawn++,o.fillStyle=k.ground?`#e8f4ff`:`#ff8c42`,o.beginPath(),o.ellipse(k.x+k.w/2,k.y+k.h/2,k.w/2,k.h/2,0,0,Math.PI*2),o.fill()}Bi(o,n,t.frame,t.reduceMotion),i.entitiesDrawn++,o.font=`700 8px system-ui, sans-serif`,o.textAlign=`center`;for(let k of n.popups)o.fillStyle=`rgba(255, 255, 255, ${Math.min(1,k.ttl/20)})`,o.fillText(k.text,k.x+8,k.y-(t.reduceMotion?0:(40-k.ttl)*.4));return t.overlays&&Fi(o,n,t,y,c,u,g,x),t.zoomOut&&(o.strokeStyle=`#ffd166`,o.lineWidth=2,o.setLineDash([6,4]),o.strokeRect(a.x,a.y,a.w,a.h),o.setLineDash([])),o.restore(),$i(o,n),i}function Ni(e){if(e.streamer){let n=e.streamer.map.loaded(),t=n[0]??0,o=n[n.length-1]??0;return{c0:t*P,c1:(o+1)*P-1,r0:0,r1:e.map.rows-1}}return{c0:0,c1:e.map.cols-1,r0:0,r1:e.map.rows-1}}function ji(e,n,t,o,i){let[a,r]=n.level?.theme===`castle`?Ri[Math.min(n.sceneStage,2)]:[t.skyTop,t.skyBottom],s=e.createLinearGradient(0,0,0,224);s.addColorStop(0,a),s.addColorStop(1,r),e.fillStyle=s,e.fillRect(0,0,384,224);let c=n.level?.theme??`forest`,u=[[.15,t.far,70],[.4,t.near,40]];for(let[g,x,b]of u){let y=i?0:o*g;e.fillStyle=x;let v=32,_=Math.floor(y/v)-1;for(let S=_;S<_+384/v+3;S++){let I=Ie(S,g*100)%b+b*.6,k=S*v-y;c===`caves`?(e.beginPath(),e.moveTo(k,0),e.lineTo(k+v/2,I*.9),e.lineTo(k+v,0),e.fill()):c===`ice`?(e.beginPath(),e.moveTo(k-v/2,224),e.lineTo(k+v/2,224-I*1.3),e.lineTo(k+v*1.5,224),e.fill()):c===`castle`?(e.fillRect(k+4,224-I*1.2,24,I*1.2),e.fillRect(k+4,224-I*1.2-6,6,6),e.fillRect(k+v-10,224-I*1.2-6,6,6)):(e.beginPath(),e.arc(k+v/2,224-I*.5,I*.7,Math.PI,0),e.fill(),e.fillRect(k,224-I*.5,v,I*.5))}}}function Di(e,n,t,o,i,a,r){let s=o*16,c=i*16,u=r.reduceMotion?0:r.frame;switch(t){case 1:e.fillStyle=a.ground,e.fillRect(s,c,16,16),e.fillStyle=a.detail,e.fillRect(s+3+Ie(o,i)%8,c+6+Ie(i,o)%6,2,2),Ke(n.map.get(o,i-1))||(e.fillStyle=a.top,e.fillRect(s,c,16,4));break;case 28:e.fillStyle=`#7d7f8f`,e.fillRect(s,c,16,16),e.fillStyle=`#5f6170`,e.fillRect(s,c+7,16,1),e.fillRect(s+(i%2?4:11),c,1,7),e.fillRect(s+(i%2?11:4),c+8,1,8);break;case 2:e.fillStyle=`#b5653a`,e.fillRect(s,c,16,16),e.fillStyle=`#7e3f22`,e.fillRect(s,c+7,16,1),e.fillRect(s+7,c,1,7),e.fillRect(s+3,c+8,1,8),e.fillRect(s+12,c+8,1,8);break;case 3:case 20:case 21:case 22:case 23:{e.fillStyle=`#e8b931`,e.fillRect(s,c,16,16),e.strokeStyle=`#9a6f0c`,e.lineWidth=1,e.strokeRect(s+.5,c+.5,15,15);let g=t===20?`shield`:t===21?`superJump`:t===22?`speed`:t===23?`invincibility`:null;e.fillStyle=g?Te[g]:`#7a5208`,e.font=`800 11px system-ui, sans-serif`,e.textAlign=`center`,e.fillText(g?`+`:`?`,s+8,c+12);break}case 4:e.fillStyle=`#8b6b4a`,e.fillRect(s,c,16,16),e.strokeStyle=`#5b4430`,e.lineWidth=1,e.strokeRect(s+.5,c+.5,15,15);break;case 5:e.fillStyle=`#9b7448`,e.fillRect(s,c,16,5),e.fillStyle=`#c99a62`,e.fillRect(s,c,16,2);break;case 6:e.fillStyle=`#c9ced6`;for(let g=0;g<3;g++)e.beginPath(),e.moveTo(s+1+g*5,c+16),e.lineTo(s+3.5+g*5,c+7),e.lineTo(s+6+g*5,c+16),e.fill();break;case 7:e.fillStyle=`#e4572e`,e.fillRect(s,c+3,16,13),e.fillStyle=`#ffb347`,e.fillRect(s,c+3+Math.sin(u/12+o)*1.5,16,2);break;case 8:e.fillStyle=`#a9dcf5`,e.fillRect(s,c,16,16),e.fillStyle=`#ffffff`,e.fillRect(s,c,16,3),e.fillRect(s+3,c+6,6,1);break;case 9:e.fillStyle=`#5a3b22`,e.fillRect(s,c,16,16),e.fillStyle=`#2f1f12`,e.fillRect(s+4,c,2,16),e.fillRect(s+10,c,2,16);break;case 10:case 25:e.fillStyle=`#4b4f5c`,e.fillRect(s+4,c+12,8,4),e.strokeStyle=t===25?`#2fbf71`:`#e4572e`,e.lineWidth=2,e.beginPath(),e.moveTo(s+8,c+13),e.lineTo(s+(t===25?13:3),c+4),e.stroke();break;case 11:case 12:{let g=t===11==(n.collision.togglePhase===0),x=t===11?`#2bb3c0`:`#d0559b`;g?(e.fillStyle=x,e.fillRect(s,c,16,16),e.fillStyle=`rgba(255,255,255,0.35)`,e.fillRect(s+2,c+2,12,3)):(e.strokeStyle=x,e.setLineDash([3,3]),e.lineWidth=1,e.strokeRect(s+1.5,c+1.5,13,13),e.setLineDash([]));break}case 13:{let g=r.reduceMotion?0:n.crumbleProgress(o,i)*Math.sin(r.frame)*1.5;e.fillStyle=`#c8a56d`,e.fillRect(s+g,c,16,8),e.strokeStyle=`#7a5f36`,e.lineWidth=1,e.beginPath(),e.moveTo(s+4+g,c),e.lineTo(s+7+g,c+4),e.lineTo(s+11+g,c+8),e.stroke();break}case 14:{let g=r.reduceMotion?5:2+Math.abs(Math.sin(r.frame/10+o))*3;e.fillStyle=`#ffd23f`,e.beginPath(),e.ellipse(s+8,c+8,g,5,0,0,Math.PI*2),e.fill();break}case 15:case 26:e.fillStyle=`#d7dbe3`,e.fillRect(s+3,c,2,16),e.fillStyle=t===26?`#2fbf71`:`#8b93a3`,e.fillRect(s+5,c+1,8,6);break;case 16:{let g=n.boss!==null&&n.boss.state!==`defeated`;if(e.fillStyle=g?`#5b5f6e`:`#7c4dff`,e.fillRect(s+1,c-16,14,32),e.fillStyle=g?`#3a3d48`:`#c7b5ff`,e.fillRect(s+4,c-16+3,8,29),g){e.fillStyle=`#9aa0ae`;for(let x=0;x<3;x++)e.fillRect(s+4+x*3,c-16+3,1,29)}break}case 17:case 18:{let g=t===17?1:-1,x=(u*2*g%16+16)%16;e.strokeStyle=`rgba(255,255,255,0.45)`,e.lineWidth=1,e.beginPath(),e.moveTo(s+x,c+5+o%3*3),e.lineTo(s+x+5*g,c+5+o%3*3),e.stroke();break}case 19:if(e.fillStyle=`#3f3a46`,e.fillRect(s,c,16,16),e.fillStyle=`#1f1c24`,e.fillRect(s+5,c,6,3),n.fireOn){let g=r.reduceMotion?0:Math.sin(r.frame/3)*2;e.fillStyle=`#ff8c42`,e.beginPath(),e.moveTo(s+3,c),e.quadraticCurveTo(s+8,c-16-4-g,s+13,c),e.fill(),e.fillStyle=`#ffd166`,e.beginPath(),e.moveTo(s+6,c),e.quadraticCurveTo(s+8,c-8-g,s+10,c),e.fill()}break;case 24:{let x=n.boss?.scene===`lava-floor`&&n.boss.state===`transition`&&(r.reduceMotion||Math.floor(r.frame/6)%2===0);e.fillStyle=x?`#ff6b3d`:`#5d4b8a`,e.fillRect(s,c,16,16),e.strokeStyle=x?`#ffd166`:`#a58df0`,e.lineWidth=1,e.strokeRect(s+3.5,c+3.5,9,9);break}}}function Bi(e,n,t,o){let i=n.player,a=i.body;if(i.hurt>0&&n.phase===`playing`&&!o&&Math.floor(t/4)%2===0)return;let r=Math.round(a.x),s=Math.round(a.y),c=i.facing;i.power.speed>0&&!o&&(e.fillStyle=`rgba(32, 196, 216, 0.35)`,e.fillRect(r-c*8,s+4,6,2),e.fillRect(r-c*12,s+8,6,2)),e.fillStyle=`#2d3142`,e.fillRect(r+1,s+a.h-3,4,3),e.fillRect(r+a.w-5,s+a.h-3,4,3),e.fillStyle=n.phase===`dying`?`#9aa0ae`:`#21a99c`,e.beginPath(),e.roundRect(r,s+2,a.w,a.h-4,3),e.fill(),e.fillStyle=`#16213e`,e.fillRect(r+2,s+4,a.w-4,5),e.fillStyle=`#7ef9ff`,e.fillRect(r+(c>0?a.w-6:3),s+5,3,3),e.fillStyle=`#2d3142`,e.fillRect(r+a.w/2-.5,s-2,1,4),e.fillStyle=i.power.superJump>0?Te.superJump:`#ffb703`,e.fillRect(r+a.w/2-1.5,s-3,3,2),i.power.shield&&(e.strokeStyle=Te.shield,e.lineWidth=1.5,e.beginPath(),e.arc(r+a.w/2,s+a.h/2,11,0,Math.PI*2),e.stroke()),i.power.invincibility>0&&(e.strokeStyle=o?Te.invincibility:`hsl(${t*12%360} 90% 60%)`,e.lineWidth=2,e.strokeRect(r-2,s-2,a.w+4,a.h+4))}function Vi(e,n,t,o){let i=n.body,a=Math.round(i.x),r=n.state===`defeated`?i.h/2:0,s=Math.round(i.y)+r,c=i.h-r;switch(e.globalAlpha=n.state===`defeated`?Math.max(0,1-n.stateTicks/30):1,e.fillStyle=Ai[n.kind],n.kind){case`flyer`:{let x=o?0:Math.sin(t/4+n.id)*3;e.beginPath(),e.moveTo(a,s+4+x),e.lineTo(a+i.w/2,s+6),e.lineTo(a+i.w,s+4+x),e.lineTo(a+i.w/2,s+c),e.fill(),e.fillRect(a+4,s,i.w-8,c-2);break}case`shooter`:e.fillRect(a,s+4,i.w,c-4),e.fillStyle=`#4b4f5c`,e.fillRect(n.facing>0?a+i.w-2:a-4,s+5,6,4);break;case`guardian`:e.fillRect(a,s,i.w,c),e.fillStyle=`#e9ecef`,e.fillRect(n.facing>0?a+i.w-4:a,s+3,4,c-6);break;case`hopper`:e.beginPath(),e.ellipse(a+i.w/2,s+c/2+1,i.w/2,c/2,0,0,Math.PI*2),e.fill();break;default:e.beginPath(),e.roundRect(a,s,i.w,c,4),e.fill()}let u=n.state===`alert`||n.state===`chase`||n.state===`attack`,g=n.facing>0?a+i.w-6:a+2;e.fillStyle=`#ffffff`,e.fillRect(g,s+3,4,3),e.fillStyle=u?`#d62828`:`#1b1b1b`,e.fillRect(g+(n.facing>0?2:0),s+4,2,2),e.textAlign=`center`,n.state===`stunned`?(e.fillStyle=`#ffd166`,e.font=`700 7px system-ui, sans-serif`,e.fillText(`zz`,a+i.w/2,s-2)):n.state===`alert`&&(e.fillStyle=`#ffd166`,e.font=`800 9px system-ui, sans-serif`,e.fillText(`!`,a+i.w/2,s-3)),e.globalAlpha=1}var Hi={"moss-golem":[`#4f7d3a`,`#8bc34a`],"crystal-bat":[`#4a3f8f`,`#9ad1ff`],"frost-sentinel":[`#5d86a8`,`#e0f4ff`],"shadow-architect":[`#3b2459`,`#c77dff`]};function Gi(e,n,t,o){if(n.state===`defeated`&&n.stateTicks>60)return;let i=n.body,[a,r]=Hi[n.def.id],c=(n.state===`telegraph`||n.state===`hurt`)&&(o?n.state===`hurt`:Math.floor(t/4)%2===0);e.globalAlpha=n.state===`defeated`?Math.max(0,1-n.stateTicks/60):1,e.fillStyle=c?`#ffffff`:a,e.beginPath(),e.roundRect(i.x,i.y,i.w,i.h,6),e.fill(),e.fillStyle=r,e.fillRect(i.x+4,i.y+4,i.w-8,4),n.state===`telegraph`&&(e.strokeStyle=`#ffd166`,e.lineWidth=2,e.strokeRect(i.x-2,i.y-2,i.w+4,i.h+4));let u=n.facing>0?i.x+i.w-10:i.x+4;e.fillStyle=n.state===`recover`?`#ffd166`:`#ff4d6d`,e.fillRect(u,i.y+10,6,5),n.state===`recover`&&(e.fillStyle=`#ffd166`,e.font=`700 8px system-ui, sans-serif`,e.textAlign=`center`,e.fillText(`★ ★`,i.x+i.w/2,i.y-3)),e.globalAlpha=1}function $i(e,n){let t=n.player.power,o=6;t.shield&&(e.fillStyle=Te.shield,e.beginPath(),e.arc(o+5,10,5,0,Math.PI*2),e.fill(),o+=14);let i=[[`superJump`,t.superJump,720],[`speed`,t.speed,600],[`invincibility`,t.invincibility,480]];for(let[r,s,c]of i)s<=0||(e.fillStyle=`rgba(0,0,0,0.35)`,e.fillRect(o,6,28,8),e.fillStyle=Te[r],e.fillRect(o+1,7,26*s/c,6),o+=32);let a=n.boss;if(a&&a.state!==`dormant`&&a.state!==`defeated`){let r=J(a),s=120,c=192-s/2;e.fillStyle=`rgba(0,0,0,0.45)`,e.fillRect(130,4,124,10),e.fillStyle=`#ff4d6d`,e.fillRect(c,6,s*Math.max(0,a.hp)/r.hp,6),a.def.stages.length>1&&(e.fillStyle=`#ffffff`,e.font=`700 7px system-ui, sans-serif`,e.textAlign=`left`,e.fillText(`${a.stage+1}/${a.def.stages.length}`,258,12))}}function Fi(e,n,t,o,i,a,r,s){let c=t.overlays;if(e.lineWidth=1,c.grid&&Wi(e,o,i,a),c.chunks&&Xi(e,n,a),c.graph&&t.graph&&zi(e,t.graph,i,a,r,s),c.hitboxes){let u=n.player.body;e.lineWidth=1,e.strokeStyle=`#06d6a0`,e.strokeRect(u.x+.5,u.y+.5,u.w-1,u.h-1),e.strokeStyle=`#ef476f`;for(let g of n.enemies)e.strokeRect(g.body.x+.5,g.body.y+.5,g.body.w-1,g.body.h-1);for(let g of n.projectiles)e.strokeRect(g.x+.5,g.y+.5,g.w-1,g.h-1);e.strokeStyle=`#ffd166`;for(let g of n.platforms)e.strokeRect(g.x+.5,g.y+.5,g.w-1,g.h-1);if(n.boss){let g=n.boss.body;e.strokeStyle=`#c77dff`,e.strokeRect(g.x+.5,g.y+.5,g.w-1,g.h-1)}}if(c.contacts){e.fillStyle=`#ffd166`,e.strokeStyle=`#ffd166`;for(let u of n.player.body.contacts)e.beginPath(),e.arc(u.x,u.y,2,0,Math.PI*2),e.fill(),e.beginPath(),e.moveTo(u.x,u.y),e.lineTo(u.x+u.nx*8,u.y+u.ny*8),e.stroke()}if(c.vectors&&Yi(e,n),c.trajectory&&t.trajectory){e.fillStyle=`#4cc9f0`;for(let u=0;u<t.trajectory.length;u+=2){let g=t.trajectory[u];e.fillRect(g.x-1,g.y-1,2,2)}}if(c.ai&&Ki(e,n),t.selected){let u=t.selected;e.strokeStyle=`#ffffff`,e.lineWidth=1.5,e.setLineDash([2,2]),e.strokeRect(u.x-2,u.y-2,u.w+4,u.h+4),e.setLineDash([])}}function Wi(e,n,t,o){e.strokeStyle=`rgba(255,255,255,0.18)`,e.beginPath();for(let i=n.c0;i<=n.c1+1;i++)e.moveTo(i*16+.5,n.r0*16),e.lineTo(i*16+.5,(n.r1+1)*16);for(let i=n.r0;i<=n.r1+1;i++)e.moveTo(n.c0*16,i*16+.5),e.lineTo((n.c1+1)*16,i*16+.5);e.stroke(),e.fillStyle=`rgba(255,255,255,0.8)`,e.font=`6px monospace`,e.textAlign=`left`;for(let i=n.c0;i<=n.c1;i++)i%4===0&&e.fillText(String(i),i*16+1,Math.max(n.r0*16,o)+22);for(let i=n.r0;i<=n.r1;i++)i%2===0&&e.fillText(String(i),Math.max(n.c0*16,t)+1,i*16+7)}function Xi(e,n,t){let o=n.map.rows*16;if(n.streamer){let a=Math.floor(n.player.body.x/16/P);for(let r of n.streamer.map.loaded()){let s=r*P*16;r>a&&(e.fillStyle=`rgba(255, 209, 102, 0.10)`,e.fillRect(s,0,P*16,o)),e.strokeStyle=`#ffd166`,e.setLineDash([4,3]),e.beginPath(),e.moveTo(s+.5,0),e.lineTo(s+.5,o),e.stroke(),e.setLineDash([]),e.fillStyle=`#ffd166`,e.font=`700 7px monospace`,e.textAlign=`left`,e.fillText(`chunk ${r}`,s+3,Math.max(0,t)+30)}}let i=n.camera.bounds;e.strokeStyle=`#ef476f`,e.beginPath(),e.moveTo(i.minX+.5,0),e.lineTo(i.minX+.5,o),Number.isFinite(i.maxX)&&(e.moveTo(i.maxX-.5,0),e.lineTo(i.maxX-.5,o)),e.stroke()}function Yi(e,n){let t=n.player,o=t.body.x+t.body.w/2,i=t.body.y+t.body.h/2;Me(e,o,i,t.body.vx*.12,t.body.vy*.12,`#4cc9f0`),Me(e,o,i,t.ax*.012,t.ay*.012,`#f77f00`),Me(e,o,i+2,0,t.forces.gravity*.008,`#adb5bd`),t.forces.input&&Me(e,o,i-2,t.forces.input*.008,0,`#06d6a0`),t.forces.friction&&Me(e,o,i+4,t.forces.friction*.008,0,`#ef476f`),t.forces.wind&&Me(e,o,i-5,t.forces.wind*.02,0,`#ffffff`)}function Me(e,n,t,o,i,a){let r=Math.hypot(o,i);if(r<.5)return;e.strokeStyle=a,e.fillStyle=a,e.lineWidth=1.5,e.beginPath(),e.moveTo(n,t),e.lineTo(n+o,t+i),e.stroke();let s=o/r,c=i/r;e.beginPath(),e.moveTo(n+o,t+i),e.lineTo(n+o-s*4-c*2.5,t+i-c*4+s*2.5),e.lineTo(n+o-s*4+c*2.5,t+i-c*4-s*2.5),e.fill()}function Ki(e,n){e.font=`6px monospace`,e.textAlign=`center`,e.lineWidth=1;for(let o of n.enemies){let i=o.body,a=i.x+i.w/2,r=i.y+i.h/2;if(e.strokeStyle=`rgba(255, 209, 102, 0.5)`,e.setLineDash([3,3]),e.beginPath(),e.arc(a,r,o.detect,0,Math.PI*2),e.stroke(),e.setLineDash([]),e.strokeStyle=`rgba(6, 214, 160, 0.8)`,e.beginPath(),e.moveTo(o.region.min,i.y+i.h+2),e.lineTo(o.region.max+i.w,i.y+i.h+2),e.stroke(),o.target&&(e.strokeStyle=`#ef476f`,e.beginPath(),e.moveTo(a,r),e.lineTo(o.target.x,o.target.y),e.stroke()),o.plan.length){e.fillStyle=`#c77dff`;for(let s of o.plan)e.fillRect(s.x-.5,s.y-.5,1.5,1.5)}e.fillStyle=`#ffffff`,e.fillText(o.state,a,i.y-9)}let t=n.boss;t&&(e.strokeStyle=`#c77dff`,e.setLineDash([5,3]),e.strokeRect(t.arena.minX,t.arena.top,t.arena.maxX-t.arena.minX,t.arena.floor-t.arena.top),e.setLineDash([]),e.fillStyle=`#ffffff`,e.font=`7px monospace`,e.fillText(`${t.state} \xB7 ${t.stage+1}/${t.def.stages.length} \xB7 hp ${t.hp}`,t.body.x+t.body.w/2,t.body.y-12),t.state===`transition`&&t.scene&&e.fillText(`cena em ${Math.max(0,kt-t.stateTicks)}`,t.body.x+t.body.w/2,t.body.y-20))}function zi(e,n,t,o,i,a){let{graph:r,path:s,reachable:c,offsetCol:u}=n,g=b=>({x:(r.nodes[b].col+u)*16+8,y:(r.nodes[b].row+1)*16-2}),x=b=>b.x>t-16&&b.x<t+i+16&&b.y>o-16&&b.y<o+a+16;e.lineWidth=.6,r.adj.forEach((b,y)=>{let v=g(y);if(x(v))for(let _ of b){if(_.kind===`walk`)continue;let S=g(_.to);e.strokeStyle=_.kind===`jump`?`rgba(76, 201, 240, 0.35)`:`rgba(247, 127, 0, 0.35)`,e.beginPath(),e.moveTo(v.x,v.y),e.lineTo(S.x,S.y),e.stroke()}}),r.nodes.forEach((b,y)=>{let v=g(y);x(v)&&(e.fillStyle=c.has(y)?`#06d6a0`:`#ef476f`,e.fillRect(v.x-1.5,v.y-1.5,3,3))}),s.length>1&&(e.strokeStyle=`#ffd166`,e.lineWidth=2,e.beginPath(),s.forEach((b,y)=>{let v=g(b);y===0?e.moveTo(v.x,v.y):e.lineTo(v.x,v.y)}),e.stroke())}var Ln={"boss-defs":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.bosses.ts`,code:`/** Chefes descritos por dados: o mesmo motor de estados executa todos */
export const BOSSES: Readonly<Record<BossId, BossDef>> = {
  'moss-golem': {
    id: 'moss-golem',
    w: 28,
    h: 28,
    stages: [{ hp: 3, attacks: ['charge', 'charge', 'leap'], speed: 150, telegraph: 45, recover: 90, flying: false, scene: null }],
  },
  'crystal-bat': {
    id: 'crystal-bat',
    w: 26,
    h: 18,
    stages: [{ hp: 3, attacks: ['volley', 'swoop'], speed: 120, telegraph: 40, recover: 100, flying: true, scene: null }],
  },
  'frost-sentinel': {
    id: 'frost-sentinel',
    w: 26,
    h: 30,
    stages: [{ hp: 4, attacks: ['leap', 'volley', 'charge'], speed: 165, telegraph: 38, recover: 85, flying: false, scene: null }],
  },
  'shadow-architect': {
    id: 'shadow-architect',
    w: 28,
    h: 30,
    stages: [
      { hp: 3, attacks: ['charge', 'volley'], speed: 160, telegraph: 40, recover: 85, flying: false, scene: null },
      { hp: 3, attacks: ['swoop', 'volley'], speed: 130, telegraph: 36, recover: 95, flying: true, scene: 'lava-floor' },
      { hp: 3, attacks: ['leap', 'charge', 'volley'], speed: 190, telegraph: 28, recover: 75, flying: false, scene: 'restore-floor' },
    ],
  },
};`},"boss-fsm":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.bosses.ts`,code:`export function updateBoss(boss: Boss, ctx: BossContext): void {
  const stage = bossStage(boss);
  const b = boss.body;
  const p = centerOf(ctx.player.body);
  const c = centerOf(b);
  boss.stateTicks++;
  switch (boss.state) {
    case 'dormant':
      if (p.x > boss.arena.minX + 2 * TILE) setBossState(boss, 'intro', ctx.tick);
      break;
    case 'intro':
      settle(boss, ctx);
      if (boss.stateTicks > 60) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'idle':
      boss.facing = p.x >= c.x ? 1 : -1;
      if (stage.flying) hover(boss, p.x, ctx);
      else settle(boss, ctx);
      if (boss.stateTicks > 40) setBossState(boss, 'telegraph', ctx.tick);
      break;
    case 'telegraph':
      boss.target = p;
      boss.facing = p.x >= c.x ? 1 : -1;
      if (!stage.flying) settle(boss, ctx);
      if (boss.stateTicks >= stage.telegraph) {
        startAttack(boss, ctx);
        setBossState(boss, 'attack', ctx.tick);
      }
      break;
    case 'attack':
      if (runAttack(boss, ctx)) {
        boss.attackIndex = (boss.attackIndex + 1) % stage.attacks.length;
        setBossState(boss, 'recover', ctx.tick);
      }
      break;
    case 'recover':
      // Atordoado: o voador desce at\xE9 uma altura alcan\xE7\xE1vel com um pulo
      if (stage.flying) {
        const low = boss.arena.floor - 1.5 * TILE - b.h;
        moveBody(b, ctx.world, 0, Math.max(-2, Math.min(2, (low - b.y) * 0.15)));
      } else settle(boss, ctx);
      if (boss.stateTicks >= stage.recover) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'hurt':
      if (!stage.flying) settle(boss, ctx);
      if (boss.stateTicks >= 40) {
        if (boss.hp > 0) setBossState(boss, 'idle', ctx.tick);
        else if (boss.stage + 1 < boss.def.stages.length) {
          boss.stage++;
          boss.hp = bossStage(boss).hp;
          boss.attackIndex = 0;
          boss.scene = bossStage(boss).scene;
          setBossState(boss, 'transition', ctx.tick);
        } else setBossState(boss, 'defeated', ctx.tick);
      }
      break;
    case 'transition':
      if (bossStage(boss).flying) hover(boss, (boss.arena.minX + boss.arena.maxX) / 2, ctx);
      else settle(boss, ctx);
      if (boss.stateTicks > 90) setBossState(boss, 'idle', ctx.tick);
      break;
    case 'defeated':
      settle(boss, ctx);
      break;
  }
}

/** Pis\xE3o no chefe atordoado: perde 1 de vida e fica invulner\xE1vel (hurt) */
export function hitBoss(boss: Boss, tick: number): boolean {
  if (!bossVulnerable(boss)) return false;
  boss.hp--;
  setBossState(boss, 'hurt', tick);
  return true;
}`},camera:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.camera.ts`,code:`/**
 * C\xE2mera com suaviza\xE7\xE3o exponencial (independente da taxa de quadros),
 * antecipa\xE7\xE3o no sentido do movimento e limites do mundo.
 * No modo infinito, minX s\xF3 avan\xE7a: a c\xE2mera nunca volta.
 */
export class Camera {
  x = 0;
  y = 0;
  readonly w = VIEW_W;
  readonly h = VIEW_H;
  bounds = { minX: 0, maxX: VIEW_W, minY: 0, maxY: VIEW_H };
  /** Trava minX na posi\xE7\xE3o atual (rolagem s\xF3 para a frente) */
  ratchet = false;
  /** Rigidez da mola (1/s): maior = segue mais de perto */
  stiffness = 7;

  follow(target: Rect, facing: number, dt: number): void {
    const lookAhead = facing * 2 * TILE;
    const tx = target.x + target.w / 2 - this.w / 2 + lookAhead;
    const ty = target.y + target.h / 2 - this.h * 0.55;
    const k = 1 - Math.exp(-this.stiffness * dt);
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k * 0.8;
    this.clamp();
  }

  snap(target: Rect): void {
    this.x = target.x + target.w / 2 - this.w / 2;
    this.y = target.y + target.h / 2 - this.h * 0.55;
    this.clamp();
  }

  private clamp(): void {
    const b = this.bounds;
    this.x = Math.max(b.minX, Math.min(b.maxX - this.w, this.x));
    this.y = Math.max(b.minY, Math.min(b.maxY - this.h, this.y));
    if (this.ratchet) b.minX = Math.max(b.minX, this.x);
  }

  /** Faixa de tiles vis\xEDvel (culling): s\xF3 essas c\xE9lulas s\xE3o desenhadas */
  visibleTiles(): { c0: number; c1: number; r0: number; r1: number } {
    return {
      c0: Math.floor(this.x / TILE),
      c1: Math.floor((this.x + this.w - 0.001) / TILE),
      r0: Math.floor(this.y / TILE),
      r1: Math.floor((this.y + this.h - 0.001) / TILE),
    };
  }

  sees(r: Rect, margin = 0): boolean {
    return r.x + r.w > this.x - margin && r.x < this.x + this.w + margin && r.y + r.h > this.y - margin && r.y < this.y + this.h + margin;
  }
}`},"enemy-fsm":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.enemies.ts`,code:`/**
 * Transi\xE7\xF5es permitidas da m\xE1quina de estados dos inimigos. Toda mudan\xE7a passa
 * por transition(), que rejeita transi\xE7\xF5es fora da tabela: um bug de IA vira
 * um erro expl\xEDcito em vez de um comportamento estranho silencioso.
 */
export const ENEMY_TRANSITIONS: Readonly<Record<EnemyState, readonly EnemyState[]>> = {
  idle: ['patrol', 'alert', 'attack', 'stunned', 'defeated'],
  patrol: ['idle', 'alert', 'attack', 'chase', 'stunned', 'defeated'],
  alert: ['chase', 'attack', 'patrol', 'idle', 'stunned', 'defeated'],
  chase: ['attack', 'recover', 'patrol', 'stunned', 'defeated'],
  attack: ['recover', 'stunned', 'defeated'],
  recover: ['idle', 'patrol', 'alert', 'stunned', 'defeated'],
  stunned: ['patrol', 'idle', 'defeated'],
  defeated: [],
};

export function transition(enemy: Enemy, to: EnemyState, tick: number): void {
  if (enemy.state === to) return;
  if (!ENEMY_TRANSITIONS[enemy.state].includes(to)) throw new Error(\`Transi\xE7\xE3o inv\xE1lida: \${enemy.state} \u2192 \${to}\`);
  enemy.history.unshift({ from: enemy.state, to, tick });
  if (enemy.history.length > 6) enemy.history.pop();
  enemy.state = to;
  enemy.stateTicks = 0;
}`},"enemy-strategies":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.enemies.ts`,code:`const patroller: EnemyStrategy = {
  kind: 'patroller',
  flying: false,
  update(e, ctx) {
    walk(e, ctx, 38);
  },
  stomped: () => 'defeated',
};

/** Detecta o jogador (alerta), persegue e desiste quando ele se afasta */
const chaser: EnemyStrategy = {
  kind: 'chaser',
  flying: false,
  update(e, ctx) {
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    const sees = dist < e.detect && Math.abs(dy) < 2.5 * TILE;
    switch (e.state) {
      case 'patrol':
        walk(e, ctx, 32);
        if (sees) transition(e, 'alert', ctx.tick);
        break;
      case 'alert':
        e.facing = dx >= 0 ? 1 : -1;
        e.target = center(ctx.player.body);
        fall(e, ctx);
        if (e.stateTicks > 24) transition(e, 'chase', ctx.tick);
        break;
      case 'chase':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        if (groundAhead(e, ctx.world)) walk(e, ctx, 82, false);
        else fall(e, ctx);
        if (dist > e.detect * 1.6) transition(e, 'recover', ctx.tick);
        break;
      case 'recover':
        e.target = null;
        fall(e, ctx);
        if (e.stateTicks > 40) transition(e, 'patrol', ctx.tick);
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: () => 'defeated',
};

/** Espera parado e salta em dire\xE7\xE3o ao jogador; a trajet\xF3ria do salto \xE9 planejada com a f\xEDsica real */
const hopper: EnemyStrategy = {
  kind: 'hopper',
  flying: false,
  update(e, ctx) {
    const b = e.body;
    const { dx, dist } = playerDistance(e, ctx.player);
    switch (e.state) {
      case 'idle':
        fall(e, ctx);
        if (b.onGround && dist < e.detect && e.stateTicks > 30) {
          e.facing = dx >= 0 ? 1 : -1;
          e.target = center(ctx.player.body);
          b.vx = Math.max(-90, Math.min(90, dx * 1.1));
          b.vy = -380;
          e.plan = planArc(b, ctx.world);
          transition(e, 'attack', ctx.tick);
        }
        break;
      case 'attack': {
        const { dx: mx, dy: my } = integrate(b, 0, PHYSICS.gravity, DT);
        moveBody(b, ctx.world, mx, my);
        if (b.onGround && e.stateTicks > 2) transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover':
        fall(e, ctx);
        if (e.stateTicks > 40) {
          e.plan = [];
          transition(e, 'idle', ctx.tick);
        }
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: () => 'defeated',
};

/** Voa em onda, mergulha no ponto onde viu o jogador e volta \xE0 altura de patrulha */
const flyer: EnemyStrategy = {
  kind: 'flyer',
  flying: true,
  update(e, ctx) {
    const b = e.body;
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    switch (e.state) {
      case 'patrol': {
        if ((e.facing < 0 && b.x <= e.region.min) || (e.facing > 0 && b.x >= e.region.max)) e.facing = e.facing > 0 ? -1 : 1;
        const targetY = e.baseY + Math.sin(ctx.tick / 20 + e.id) * 6;
        moveBody(b, ctx.world, e.facing * 42 * DT, (targetY - b.y) * 0.2);
        if (b.wall) e.facing = b.wall > 0 ? -1 : 1;
        if (dist < e.detect && dy > 0 && e.cooldown <= 0) transition(e, 'alert', ctx.tick);
        break;
      }
      case 'alert':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        e.plan = [center(b), e.target];
        if (e.stateTicks > 20) transition(e, 'attack', ctx.tick);
        break;
      case 'attack': {
        const t = e.target!;
        const c = center(b);
        const len = Math.hypot(t.x - c.x, t.y - c.y);
        if (len < 4 || e.stateTicks > 90) {
          transition(e, 'recover', ctx.tick);
          break;
        }
        const speed = 150 * DT;
        moveBody(b, ctx.world, ((t.x - c.x) / len) * Math.min(speed, len), ((t.y - c.y) / len) * Math.min(speed, len));
        if (b.wall || b.ceiling || b.onGround) transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover': {
        e.plan = [];
        e.target = null;
        const up = Math.max(-60 * DT, e.baseY - b.y);
        moveBody(b, ctx.world, 0, up);
        if (Math.abs(b.y - e.baseY) < 1 || e.stateTicks > 120) {
          e.cooldown = 60;
          transition(e, 'patrol', ctx.tick);
        }
        break;
      }
      default:
        break;
    }
    if (e.cooldown > 0) e.cooldown--;
  },
  stomped: () => 'defeated',
};

/** Fica parado; ao ver o jogador, sinaliza (alerta) e dispara um proj\xE9til horizontal */
const shooter: EnemyStrategy = {
  kind: 'shooter',
  flying: false,
  update(e, ctx) {
    const { dx, dy, dist } = playerDistance(e, ctx.player);
    const sees = dist < e.detect && Math.abs(dy) < 3 * TILE;
    fall(e, ctx);
    switch (e.state) {
      case 'idle':
        if (sees) {
          e.facing = dx >= 0 ? 1 : -1;
          transition(e, 'alert', ctx.tick);
        }
        break;
      case 'alert':
        e.target = center(ctx.player.body);
        e.facing = dx >= 0 ? 1 : -1;
        if (e.stateTicks > 36) transition(e, 'attack', ctx.tick);
        break;
      case 'attack': {
        const b = e.body;
        ctx.spawn({
          x: e.facing > 0 ? b.x + b.w : b.x - 8,
          y: b.y + 4,
          w: 8,
          h: 6,
          vx: e.facing * 150,
          vy: 0,
          gravity: false,
          ttl: 180,
          ground: false,
        });
        transition(e, 'recover', ctx.tick);
        break;
      }
      case 'recover':
        if (e.stateTicks > 80) transition(e, sees ? 'alert' : 'idle', ctx.tick);
        break;
      default:
        break;
    }
  },
  stomped: () => 'defeated',
};

/** Guarda uma regi\xE3o: persegue o intruso dentro dela; um pis\xE3o o atordoa, o segundo o derrota */
const guardian: EnemyStrategy = {
  kind: 'guardian',
  flying: false,
  update(e, ctx) {
    const b = e.body;
    const p = center(ctx.player.body);
    const inside = p.x >= e.region.min && p.x <= e.region.max + b.w && Math.abs(p.y - center(b).y) < 4 * TILE;
    switch (e.state) {
      case 'patrol':
        walk(e, ctx, 30);
        if (inside) transition(e, 'chase', ctx.tick);
        break;
      case 'chase': {
        e.target = p;
        const dir = p.x >= center(b).x ? 1 : -1;
        e.facing = dir;
        const atEdge = (dir < 0 && b.x <= e.region.min) || (dir > 0 && b.x >= e.region.max);
        if (atEdge || !groundAhead(e, ctx.world)) fall(e, ctx);
        else walk(e, ctx, 64, false);
        if (!inside) transition(e, 'patrol', ctx.tick);
        break;
      }
      case 'stunned':
        fall(e, ctx);
        if (e.stateTicks > 150) transition(e, 'patrol', ctx.tick);
        break;
      default:
        fall(e, ctx);
    }
  },
  stomped: (e) => (e.state === 'stunned' ? 'defeated' : 'stunned'),
};`},"segment-proposals":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.generator.ts`,code:`/**
 * Prop\xF5e um segmento com par\xE2metros sorteados. Os intervalos sorteados v\xE3o al\xE9m
 * do que \xE9 sempre alcan\xE7\xE1vel (v\xE3o de at\xE9 5 tiles, degrau de at\xE9 4): a regra ou a
 * simula\xE7\xE3o rejeitam o candidato, e a rejei\xE7\xE3o fica registrada com o motivo.
 */
function propose(rng: Mulberry32, h: number, room: number, d: number, first: boolean): Candidate {
  const kinds: SegmentKind[] = first
    ? ['flat', 'blocks']
    : ['flat', 'gap', 'gap', 'step', 'platforms', 'spikes', 'pillar', 'blocks', ...(d > 0.25 ? (['enemies', 'crumble'] as const) : [])];
  const kind = kinds[Math.floor(rng.next() * kinds.length)];
  const maxGap = 3 + (d >= 0.5 ? 1 : 0);
  const flat = (width: number): Candidate => ({
    kind: 'flat',
    width,
    exitHeight: h,
    params: \`w=\${width}\`,
    rule: null,
    build: (map, c0, spawns) => {
      for (let c = c0; c < c0 + width; c++) ground(map, c, h);
      if (width >= 4 && rng.next() < 0.6) for (let c = c0 + 1; c < c0 + width - 1; c++) map.set(c, h - 2, Tile.Coin);
      if (width >= 4 && rng.next() < 0.15 + 0.35 * d) spawns.push({ kind: 'patroller', col: c0 + Math.floor(width / 2), row: h - 1 });
    },
  });
  switch (kind) {
    case 'gap': {
      const gap = int(rng, 2, 5);
      const delta = int(rng, -2, 2);
      const h2 = Math.max(6, Math.min(11, h + delta));
      const land = int(rng, 2, 3);
      const width = gap + land;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h2,
        params: \`v\xE3o=\${gap} \u0394=\${h - h2}\`,
        rule: gap > maxGap ? 'rule-gap' : null,
        build: (map, c0) => {
          for (let c = c0 + gap; c < c0 + width; c++) ground(map, c, h2);
          if (rng.next() < 0.5) map.set(c0 + Math.floor(gap / 2), Math.min(h, h2) - 3, Tile.Coin);
        },
      };
    }
    case 'step': {
      const delta = int(rng, -4, 5) || 1;
      const h2 = Math.max(5, Math.min(11, h - delta));
      const width = int(rng, 3, 5);
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h2,
        params: \`degrau=\${h - h2}\`,
        rule: h - h2 > 4 ? 'rule-step' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h2);
        },
      };
    }
    case 'platforms': {
      const pit = int(rng, 5, 8);
      const land = 2;
      const width = pit + land;
      if (width > room) return flat(Math.min(room, 3));
      const count = pit >= 7 ? 2 : 1;
      const plats: { c: number; r: number; w: number }[] = [];
      for (let i = 0; i < count; i++) {
        const w = int(rng, 2, 3);
        const c = Math.round(((i + 1) * pit) / (count + 1) - w / 2);
        plats.push({ c, r: h - int(rng, 1, 3), w });
      }
      const minRow = Math.min(...plats.map((p) => p.r));
      return {
        kind,
        width,
        exitHeight: h,
        params: \`fosso=\${pit} plataformas=\${count}\`,
        rule: minRow < 3 ? 'rule-headroom' : null,
        build: (map, c0) => {
          for (const p of plats) for (let c = p.c; c < p.c + p.w; c++) map.set(c0 + c, p.r, Tile.OneWay);
          for (const p of plats) map.set(c0 + p.c, p.r - 2, Tile.Coin);
          for (let c = c0 + pit; c < c0 + width; c++) ground(map, c, h);
        },
      };
    }
    case 'spikes': {
      const span = int(rng, 1, 4);
      const width = span + 3;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: \`espinhos=\${span}\`,
        rule: span > 3 ? 'rule-spikes' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          for (let c = c0 + 1; c < c0 + 1 + span; c++) map.set(c, h - 1, Tile.Spikes);
        },
      };
    }
    case 'pillar': {
      const tall = int(rng, 2, 4);
      const width = 3;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: \`pilar=\${tall}\`,
        rule: null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          for (let r = h - tall; r < h; r++) map.set(c0 + 1, r, Tile.Stone);
        },
      };
    }
    case 'blocks': {
      const width = Math.min(room, int(rng, 4, 5));
      if (width < 4) return flat(Math.min(room, 3));
      const power = rng.next() < 0.12 ? ([Tile.ShieldBlock, Tile.JumpBlock, Tile.SpeedBlock, Tile.StarBlock] as const)[int(rng, 0, 3)] : Tile.CoinBlock;
      return {
        kind,
        width,
        exitHeight: h,
        params: power === Tile.CoinBlock ? 'bloco=?' : 'bloco=poder',
        rule: h - 4 < 1 ? 'rule-headroom' : null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          map.set(c0 + 1, h - 4, Tile.Brick);
          map.set(c0 + 2, h - 4, power);
          map.set(c0 + 3, h - 4, Tile.Brick);
        },
      };
    }
    case 'enemies': {
      const width = Math.min(room, int(rng, 5, 6));
      if (width < 5) return flat(Math.min(room, 3));
      const pool: EnemyKind[] = d < 0.5 ? ['patroller', 'hopper', 'chaser'] : ['chaser', 'hopper', 'flyer', 'shooter', 'guardian'];
      const kindOf = pool[int(rng, 0, pool.length - 1)];
      return {
        kind,
        width,
        exitHeight: h,
        params: \`inimigo=\${kindOf}\`,
        rule: null,
        build: (map, c0, spawns) => {
          for (let c = c0; c < c0 + width; c++) ground(map, c, h);
          spawns.push({ kind: kindOf, col: c0 + width - 2, row: kindOf === 'flyer' ? h - 3 : h - 1 });
        },
      };
    }
    case 'crumble': {
      const span = int(rng, 3, 6);
      const width = span + 2;
      if (width > room) return flat(Math.min(room, 3));
      return {
        kind,
        width,
        exitHeight: h,
        params: \`ponte=\${span}\`,
        rule: null,
        build: (map, c0) => {
          for (let c = c0; c < c0 + span; c++) map.set(c, h, Tile.Crumble);
          for (let c = c0 + span; c < c0 + width; c++) ground(map, c, h);
        },
      };
    }
    default:
      return flat(Math.min(room, int(rng, 3, 6)));
  }
}`},"generate-chunk":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.generator.ts`,code:`/**
 * Gera o chunk k de forma independente: a semente do chunk vem de
 * hash(semente, k, vers\xE3o) e as alturas das fronteiras tamb\xE9m, ent\xE3o
 * revisitar ou pular chunks produz exatamente o mesmo terreno.
 */
export function generateChunk(seed: number, index: number, maxAttempts = MAX_SEGMENT_ATTEMPTS): ChunkResult {
  const started = performance.now();
  const chunkSeed = hash32(seed, index, GENERATOR_VERSION);
  const rng = new Mulberry32(chunkSeed);
  const d = chunkDifficulty(index);
  const hIn = boundaryHeight(seed, index);
  const hOut = boundaryHeight(seed, index + 1);
  const map = new GridMap(CHUNK_COLS, CHUNK_ROWS);
  const spawns: Spawn[] = [];
  const segments: SegmentLog[] = [];
  let validationMs = 0;
  let fallbacks = 0;
  ground(map, 0, hIn);
  ground(map, 1, hIn);
  let col = 2;
  let h = hIn;

  const tryCandidate = (candidate: Candidate, attempt: number): boolean => {
    const log: SegmentLog = {
      kind: candidate.kind,
      c0: col,
      c1: col + candidate.width - 1,
      attempt,
      accepted: false,
      reason: candidate.rule,
      params: candidate.params,
      nodes: 0,
      simulations: 0,
    };
    segments.push(log);
    if (candidate.rule) return false;
    const trial = map.clone();
    const trialSpawns: Spawn[] = [];
    candidate.build(trial, col, trialSpawns);
    const end = col + candidate.width;
    // Da \xFAltima coluna do segmento anterior at\xE9 a \xFAltima coluna deste: a composi\xE7\xE3o
    // de segmentos validados assim \xE9 alcan\xE7\xE1vel de ponta a ponta
    const t0 = performance.now();
    const graph = buildGraph([new CollisionWorld(trial)], { c0: Math.max(0, col - 2), c1: end - 1 });
    const from = nodeAt(graph, col - 1, h - 1);
    const to = nodeAt(graph, end - 1, candidate.exitHeight - 1);
    const ok = from !== undefined && to !== undefined && bfs(graph, from, to).path.length > 0;
    validationMs += performance.now() - t0;
    log.nodes = graph.nodes.length;
    log.simulations = graph.simulations;
    if (!ok) {
      log.reason = 'unreachable';
      return false;
    }
    // Copia exatamente o candidato validado
    log.accepted = true;
    for (let c = col; c < end; c++) for (let r = 0; r < CHUNK_ROWS; r++) map.set(c, r, trial.get(c, r));
    spawns.push(...trialSpawns);
    col = end;
    h = candidate.exitHeight;
    return true;
  };

  let first = index === 0;
  while (col < LAST_SEGMENT_COL) {
    const room = LAST_SEGMENT_COL - col;
    let placed = false;
    for (let attempt = 1; attempt <= maxAttempts && !placed; attempt++) {
      placed = tryCandidate(propose(rng, h, room, d, first), attempt);
    }
    if (!placed) {
      // Segmento seguro: ch\xE3o plano na altura atual (sempre alcan\xE7\xE1vel)
      fallbacks++;
      const width = Math.min(3, room);
      for (let c = col; c < col + width; c++) ground(map, c, h);
      segments.push({ kind: 'fallback', c0: col, c1: col + width - 1, attempt: 0, accepted: true, reason: null, params: \`w=\${width}\`, nodes: 0, simulations: 0 });
      col += width;
    }
    first = false;
  }
  // Conector: rampa de no m\xE1ximo 1 linha por coluna at\xE9 a altura da pr\xF3xima fronteira
  const c0 = col;
  for (; col < CHUNK_COLS; col++) {
    // Subir: 1 linha por coluna (5 colunas cobrem a diferen\xE7a m\xE1xima de 3); descer: direto
    if (h > hOut) h--;
    else if (h < hOut) h = hOut;
    ground(map, col, h);
  }
  segments.push({ kind: 'connector', c0, c1: CHUNK_COLS - 1, attempt: 1, accepted: true, reason: null, params: \`\${hIn}\u2192\${hOut}\`, nodes: 0, simulations: 0 });

  // Valida\xE7\xE3o final do chunk inteiro: entrada \u2192 sa\xEDda
  const t0 = performance.now();
  const graph = buildGraph([new CollisionWorld(map)], { c0: 0, c1: CHUNK_COLS - 1 });
  const entry = { col: 0, row: hIn - 1 };
  const exit = { col: CHUNK_COLS - 1, row: hOut - 1 };
  const from = nodeAt(graph, entry.col, entry.row);
  const to = nodeAt(graph, exit.col, exit.row);
  const search = from !== undefined ? bfs(graph, from, to) : { reachable: new Set<number>(), path: [] };
  validationMs += performance.now() - t0;
  const accepted = segments.filter((s) => s.accepted).length;
  return {
    index,
    seed: chunkSeed,
    difficulty: d,
    data: map.data,
    spawns,
    segments,
    accepted,
    rejected: segments.length - accepted,
    attempts: segments.filter((s) => s.kind !== 'connector' && s.kind !== 'fallback').length,
    fallbacks,
    entry,
    exit,
    graph,
    path: search.path,
    reachable: search.reachable,
    valid: search.path.length > 0,
    generationMs: performance.now() - started - validationMs,
    validationMs,
  };
}`},"chunk-streaming":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.generator.ts`,code:`/**
 * Carrega os chunks em [k - CHUNKS_BEHIND, k + CHUNKS_AHEAD] em torno do
 * chunk do jogador e descarrega o resto: a mem\xF3ria fica limitada a
 * MAX_LOADED_CHUNKS chunks, por mais longe que o jogador v\xE1.
 */
export class ChunkStreamer {
  readonly map = new ChunkedMap(CHUNK_ROWS);
  readonly chunks = new Map<number, ChunkResult>();
  generated = 0;
  unloadedTotal = 0;

  constructor(readonly seed: number) {}

  update(playerCol: number): { loaded: ChunkResult[]; unloaded: number[] } {
    const k = Math.max(0, Math.floor(playerCol / CHUNK_COLS));
    const min = Math.max(0, k - CHUNKS_BEHIND);
    const max = k + CHUNKS_AHEAD;
    const loaded: ChunkResult[] = [];
    const unloaded: number[] = [];
    for (const index of [...this.chunks.keys()]) {
      if (index >= min && index <= max) continue;
      this.chunks.delete(index);
      this.map.unload(index);
      unloaded.push(index);
      this.unloadedTotal++;
    }
    for (let index = min; index <= max; index++) {
      if (this.chunks.has(index)) continue;
      const chunk = generateChunk(this.seed, index);
      this.chunks.set(index, chunk);
      this.map.load(index, chunk.data.slice());
      this.generated++;
      loaded.push(chunk);
    }
    return { loaded, unloaded };
  }
}`},"level-parser":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.level-format.ts`,code:`/**
 * Converte as linhas de texto de uma fase em mapa + entidades.
 * Rejeita linhas de larguras diferentes, caracteres desconhecidos e fases
 * sem in\xEDcio ou sa\xEDda: um erro de digita\xE7\xE3o falha nos testes, n\xE3o em jogo.
 */
export function parseLevel(def: LevelDef): ParsedLevel {
  const rows = def.rows.length;
  const cols = def.rows[0]?.length ?? 0;
  if (!rows || !cols) throw new Error(\`\${def.id}: fase vazia\`);
  const map = new GridMap(cols, rows);
  const parsed: ParsedLevel = { map, start: { col: -1, row: -1 }, enemies: [], platforms: [], boss: null };
  let exits = 0;
  def.rows.forEach((line, row) => {
    if (line.length !== cols) throw new Error(\`\${def.id}: linha \${row} tem \${line.length} colunas (esperado \${cols})\`);
    for (let col = 0; col < cols; col++) {
      const ch = line[col];
      if (ch === 'S') parsed.start = { col, row };
      else if (ENEMY_CHARS[ch]) parsed.enemies.push({ kind: ENEMY_CHARS[ch], col, row });
      else if (ch === 'M' || ch === 'V') parsed.platforms.push({ col, row, axis: ch === 'M' ? 'x' : 'y', range: PLATFORM_RANGE });
      else if (ch === 'Z') parsed.boss = { col, row };
      else {
        const tile = TILE_CHARS[ch];
        if (tile === undefined) throw new Error(\`\${def.id}: caractere desconhecido "\${ch}" em (\${col}, \${row})\`);
        if (tile === Tile.Exit) exits++;
        map.set(col, row, tile);
      }
    }
  });
  if (parsed.start.col < 0) throw new Error(\`\${def.id}: fase sem in\xEDcio (S)\`);
  if (!exits) throw new Error(\`\${def.id}: fase sem sa\xEDda (E)\`);
  if (def.boss && !parsed.boss) throw new Error(\`\${def.id}: chefe declarado sem posi\xE7\xE3o (Z)\`);
  return parsed;
}`},levels:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.levels.ts`,code:`export const LEVELS: readonly LevelDef[] = [
  {
    id: '1-1',
    theme: 'forest',
    name: { pt: 'Clareira Inicial', en: 'First Clearing' },
    par: 90,
    mechanics: [
      { pt: 'Pulos e plataformas de passagem \xFAnica', en: 'Jumps and one-way platforms' },
      { pt: 'Blocos e escudo', en: 'Blocks and shield' },
    ],
    rows: L11,
  },
  {
    id: '1-2',
    theme: 'forest',
    name: { pt: 'Copas Altas', en: 'High Canopy' },
    par: 100,
    mechanics: [
      { pt: 'Plataformas m\xF3veis horizontal e vertical', en: 'Horizontal and vertical moving platforms' },
      { pt: 'Saltadores', en: 'Hoppers' },
    ],
    rows: L12,
  },
  {
    id: '1-3',
    theme: 'forest',
    name: { pt: 'Toca do Golem', en: 'Golem Den' },
    par: 120,
    boss: 'moss-golem',
    arena: [44, 69],
    mechanics: [
      { pt: 'Chefe: Golem de Musgo (investidas e salto)', en: 'Boss: Moss Golem (charges and leap)' },
      { pt: 'Super pulo', en: 'Super jump' },
    ],
    rows: L13,
  },
  {
    id: '2-1',
    theme: 'caves',
    name: { pt: 'Veios de Lava', en: 'Lava Veins' },
    par: 100,
    mechanics: [
      { pt: 'Lava e jatos de fogo temporizados', en: 'Lava and timed fire jets' },
      { pt: 'Atiradores e velocidade', en: 'Shooters and speed' },
    ],
    rows: L21,
  },
  {
    id: '2-2',
    theme: 'caves',
    name: { pt: 'Galerias Fr\xE1geis', en: 'Fragile Galleries' },
    par: 110,
    mechanics: [
      { pt: 'Plataformas tempor\xE1rias que desmoronam', en: 'Temporary platforms that crumble' },
      { pt: 'Voadores e perseguidores', en: 'Flyers and chasers' },
    ],
    rows: L22,
  },
  {
    id: '2-3',
    theme: 'caves',
    name: { pt: 'Ninho de Cristal', en: 'Crystal Nest' },
    par: 120,
    boss: 'crystal-bat',
    arena: [24, 49],
    mechanics: [
      { pt: 'Chefe: Morcego de Cristal (rajadas e mergulho)', en: 'Boss: Crystal Bat (volleys and swoop)' },
      { pt: 'Invencibilidade', en: 'Invincibility' },
    ],
    rows: L23,
  },
  {
    id: '3-1',
    theme: 'ice',
    name: { pt: 'Plan\xEDcie Gelada', en: 'Frozen Plain' },
    par: 100,
    mechanics: [
      { pt: 'Superf\xEDcies escorregadias', en: 'Slippery surfaces' },
      { pt: 'Vento contra e a favor', en: 'Head and tail wind' },
    ],
    rows: L31,
  },
  {
    id: '3-2',
    theme: 'ice',
    name: { pt: 'Desfiladeiro do Vento', en: 'Windy Gorge' },
    par: 110,
    mechanics: [
      { pt: 'Blocos que aparecem e desaparecem', en: 'Blocks that appear and disappear' },
      { pt: 'Vento sobre o abismo', en: 'Wind over the abyss' },
    ],
    rows: L32,
  },
  {
    id: '3-3',
    theme: 'ice',
    name: { pt: 'Trono Glacial', en: 'Glacier Throne' },
    par: 130,
    boss: 'frost-sentinel',
    arena: [24, 49],
    mechanics: [
      { pt: 'Chefe: Sentinela Glacial em arena de gelo', en: 'Boss: Glacier Sentinel on an ice arena' },
      { pt: 'Ondas de choque', en: 'Shockwaves' },
    ],
    rows: L33,
  },
  {
    id: '4-1',
    theme: 'castle',
    name: { pt: 'Port\xF5es do Castelo', en: 'Castle Gates' },
    par: 130,
    mechanics: [
      { pt: 'Portas e alavancas', en: 'Doors and levers' },
      { pt: 'Guardi\xF5es e espinhos', en: 'Guardians and spikes' },
    ],
    rows: L41,
  },
  {
    id: '4-2',
    theme: 'castle',
    name: { pt: 'Torre Vertical', en: 'Vertical Tower' },
    par: 140,
    mechanics: [
      { pt: 'Subida vertical com c\xE2mera em dois eixos', en: 'Vertical climb with a two-axis camera' },
      { pt: 'Blocos alternados e plataforma vertical', en: 'Toggle blocks and a vertical platform' },
    ],
    rows: L42,
  },
  {
    id: '4-3',
    theme: 'castle',
    name: { pt: 'Sal\xE3o do Arquiteto', en: "Architect's Hall" },
    par: 180,
    boss: 'shadow-architect',
    arena: [48, 77],
    mechanics: [
      { pt: 'Chefe final em 3 est\xE1gios', en: 'Three-stage final boss' },
      { pt: 'O piso vira lava e depois volta', en: 'The floor turns to lava and back' },
    ],
    rows: L43,
  },
];`},"semi-implicit-euler":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.physics.ts`,code:`/**
 * Semi-Implicit Euler: atualiza a velocidade com a acelera\xE7\xE3o e s\xF3 ent\xE3o a posi\xE7\xE3o
 * com a velocidade nova. Com passo fixo, \xE9 est\xE1vel para gravidade constante e
 * conserva melhor a energia que o Euler expl\xEDcito (que usa a velocidade antiga).
 */
export function integrate(body: Body, ax: number, ay: number, dt: number, maxFall: number = PHYSICS.maxFall): { dx: number; dy: number } {
  body.vx += ax * dt;
  body.vy = Math.min(body.vy + ay * dt, maxFall);
  return { dx: body.vx * dt, dy: body.vy * dt };
}`},"aabb-substeps":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.physics.ts`,code:`/**
 * Move o corpo eixo por eixo em subpassos de no m\xE1ximo MAX_SUBSTEP px.
 * Cada subpasso testa s\xF3 as c\xE9lulas que o AABB passou a ocupar, ent\xE3o um corpo
 * r\xE1pido n\xE3o atravessa um tile (o subpasso \xE9 menor que meio tile).
 */
export function moveBody(body: Body, world: CollisionWorld, dx: number, dy: number): void {
  body.wall = 0;
  body.ceiling = null;
  body.contacts.length = 0;
  moveX(body, world, dx);
  body.onGround = false;
  body.platform = null;
  moveY(body, world, dy);
}

function moveX(body: Body, world: CollisionWorld, dx: number): void {
  if (dx === 0) return;
  const steps = Math.ceil(Math.abs(dx) / MAX_SUBSTEP);
  const step = dx / steps;
  const top = Math.floor(body.y / TILE);
  const bottom = Math.floor((body.y + body.h - EPS) / TILE);
  for (let i = 0; i < steps; i++) {
    body.x += step;
    const col = step > 0 ? Math.floor((body.x + body.w - EPS) / TILE) : Math.floor(body.x / TILE);
    for (let row = top; row <= bottom; row++) {
      if (world.solidity(col, row) !== Solidity.Solid) continue;
      body.x = step > 0 ? col * TILE - body.w : (col + 1) * TILE;
      body.vx = 0;
      body.wall = step > 0 ? 1 : -1;
      body.contacts.push({ x: step > 0 ? col * TILE : (col + 1) * TILE, y: body.y + body.h / 2, nx: -body.wall, ny: 0 });
      return;
    }
  }
}

function moveY(body: Body, world: CollisionWorld, dy: number): void {
  if (dy === 0) return;
  const steps = Math.ceil(Math.abs(dy) / MAX_SUBSTEP);
  const step = dy / steps;
  const left = Math.floor(body.x / TILE);
  const right = Math.floor((body.x + body.w - EPS) / TILE);
  for (let i = 0; i < steps; i++) {
    const prevBottom = body.y + body.h;
    body.y += step;
    if (step > 0) {
      const row = Math.floor((body.y + body.h - EPS) / TILE);
      const top = row * TILE;
      for (let col = left; col <= right; col++) {
        const s = world.solidity(col, row);
        if (s === Solidity.Solid || (s === Solidity.OneWay && prevBottom <= top + EPS)) {
          land(body, top, world.map.get(col, row), (col + 0.5) * TILE);
          return;
        }
      }
      for (const p of world.platforms) {
        world.checks++;
        if (body.x + body.w > p.x && body.x < p.x + p.w && prevBottom <= p.y + EPS && body.y + body.h >= p.y) {
          land(body, p.y, Tile.Empty, body.x + body.w / 2);
          body.platform = p;
          return;
        }
      }
    } else {
      const row = Math.floor(body.y / TILE);
      let hit = -1;
      for (let col = left; col <= right; col++) {
        if (world.solidity(col, row) !== Solidity.Solid) continue;
        // Bloco atingido: o mais pr\xF3ximo do centro da cabe\xE7a
        if (hit < 0 || Math.abs((col + 0.5) * TILE - (body.x + body.w / 2)) < Math.abs((hit + 0.5) * TILE - (body.x + body.w / 2))) hit = col;
      }
      if (hit >= 0) {
        body.y = (row + 1) * TILE;
        body.vy = 0;
        body.ceiling = { col: hit, row };
        body.contacts.push({ x: body.x + body.w / 2, y: body.y, nx: 0, ny: 1 });
        return;
      }
    }
  }
}

function land(body: Body, top: number, tile: Tile, contactX: number): void {
  body.y = top - body.h;
  body.vy = 0;
  body.onGround = true;
  body.ground = tile;
  body.contacts.push({ x: contactX, y: top, nx: 0, ny: -1 });
}`},"hazard-hitboxes":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.physics.ts`,code:`/**
 * Perigos com hitbox menor que o tile: espinhos ocupam a metade de baixo da
 * c\xE9lula (com 2 px de folga nas laterais) e a lava come\xE7a 4 px abaixo do topo.
 * O jogo e o validador usam a mesma fun\xE7\xE3o, ent\xE3o o que o validador considera
 * seguro tamb\xE9m \xE9 seguro em jogo.
 */
export function hazardAt(rect: Rect, tileAt: (col: number, row: number) => Tile): 'spikes' | 'lava' | null {
  let found: 'spikes' | 'lava' | null = null;
  forEachCell(rect, (col, row) => {
    const tile = tileAt(col, row);
    const x = col * TILE;
    const y = row * TILE;
    if (tile === Tile.Lava && rectsTouch(rect, x, y + 4, TILE, TILE - 4)) found = 'lava';
    else if (tile === Tile.Spikes && rectsTouch(rect, x + 2, y + 8, TILE - 4, TILE - 8)) found ??= 'spikes';
    return found === 'lava';
  });
  return found;
}

function rectsTouch(r: Rect, x: number, y: number, w: number, h: number): boolean {
  return r.x < x + w && r.x + r.w > x && r.y < y + h && r.y + r.h > y;
}`},"player-controller":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.player.ts`,code:`/**
 * Um tick do jogador: entrada \u2192 for\xE7as \u2192 Semi-Implicit Euler \u2192 colis\xF5es.
 * Coyote time e buffer de pulo s\xE3o contadores em ticks; o pulo de altura vari\xE1vel
 * corta a velocidade vertical quando o bot\xE3o \xE9 solto durante a subida.
 */
export function stepPlayer(p: Player, input: PlayerInput, world: CollisionWorld, dt = DT): PlayerStep {
  const b = p.body;
  const wasGround = b.onGround;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) p.facing = dir as 1 | -1;

  const onIce = wasGround && b.ground === Tile.Ice;
  const accel = wasGround ? (onIce ? PHYSICS.iceAccel : PHYSICS.groundAccel) : PHYSICS.airAccel;
  const friction = wasGround ? (onIce ? PHYSICS.iceFriction : PHYSICS.groundFriction) : PHYSICS.airFriction;
  const maxRun = p.power.speed > 0 ? PHYSICS.speedBoostRun : PHYSICS.runSpeed;
  const vxBefore = b.vx;
  const vyBefore = b.vy;

  // Acelera\xE7\xE3o horizontal: entrada at\xE9 a velocidade m\xE1xima; ao virar, entrada + atrito
  let inputAccel = 0;
  let frictionAccel = 0;
  if (dir !== 0) {
    const turning = b.vx !== 0 && Math.sign(b.vx) === -dir;
    if (turning || Math.abs(b.vx) < maxRun) inputAccel = dir * accel;
    if (turning) frictionAccel = dir * friction;
  } else if (b.vx !== 0) {
    frictionAccel = -Math.sign(b.vx) * friction;
  }
  const wind = windAt(world, b) * PHYSICS.windAccel;

  // Pulo: buffer (apertou antes de tocar o ch\xE3o) + coyote (saiu da borda h\xE1 pouco)
  p.coyote = wasGround ? PHYSICS.coyoteTicks : Math.max(0, p.coyote - 1);
  p.buffer = input.jumpPressed ? PHYSICS.jumpBufferTicks : Math.max(0, p.buffer - 1);
  let jumped = false;
  if (p.buffer > 0 && p.coyote > 0) {
    b.vy = -(p.power.superJump > 0 ? PHYSICS.superJumpVelocity : PHYSICS.jumpVelocity);
    p.buffer = 0;
    p.coyote = 0;
    p.jumping = true;
    jumped = true;
  } else if (p.jumping && !input.jump && b.vy < 0) {
    b.vy *= PHYSICS.jumpCut;
    p.jumping = false;
  }
  if (b.vy >= 0) p.jumping = false;

  // Velocidade: atrito sem inverter o sentido; vento soma at\xE9 +60 px/s acima do m\xE1ximo
  if (dir === 0) b.vx = approach(b.vx, 0, friction * dt);
  else b.vx += (inputAccel + frictionAccel) * dt;
  b.vx += wind * dt;
  const cap = maxRun + (wind !== 0 && Math.sign(wind) === Math.sign(b.vx) ? 60 : 0);
  if (Math.abs(b.vx) > cap) b.vx = Math.abs(vxBefore) <= cap ? Math.sign(b.vx) * cap : approach(b.vx, Math.sign(b.vx) * cap, friction * dt);
  const { dy } = integrate(b, 0, PHYSICS.gravity, dt);
  const dx = b.vx * dt;

  // Plataforma m\xF3vel: o corpo apoiado acompanha o deslocamento dela
  if (b.platform) {
    b.x += b.platform.dx;
    b.y += b.platform.dy;
  }
  moveBody(b, world, dx, dy);

  p.forces = { gravity: PHYSICS.gravity, input: inputAccel, friction: frictionAccel, wind };
  p.ax = (b.vx - vxBefore) / dt;
  p.ay = (b.vy - vyBefore) / dt;
  tickPowers(p);
  return { jumped, landed: !wasGround && b.onGround };
}`},"power-ups":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.player.ts`,code:`export function applyPowerUp(p: Player, kind: PowerUpKind): void {
  switch (kind) {
    case 'shield':
      p.power.shield = true;
      break;
    case 'superJump':
      p.power.superJump = POWER_UP_TICKS.superJump;
      break;
    case 'speed':
      p.power.speed = POWER_UP_TICKS.speed;
      break;
    case 'invincibility':
      p.power.invincibility = POWER_UP_TICKS.invincibility;
      break;
  }
}

/**
 * Dano: a invencibilidade e a invulnerabilidade p\xF3s-dano ignoram o golpe;
 * o escudo absorve um golpe; sem prote\xE7\xE3o, o jogador perde uma vida.
 */
export function damage(p: Player): 'ignored' | 'shield' | 'life' {
  if (p.power.invincibility > 0 || p.hurt > 0) return 'ignored';
  if (p.power.shield) {
    p.power.shield = false;
    p.hurt = HURT_TICKS;
    return 'shield';
  }
  return 'life';
}`},"progress-validation":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.progress.ts`,code:`/** Dado lido do localStorage \xE9 n\xE3o confi\xE1vel: valida tipo, faixas e ids de fase */
export function isProgress(v: unknown): v is CampaignProgress {
  const p = v as CampaignProgress;
  if (typeof p !== 'object' || p === null) return false;
  if (!isCount(p.unlocked) || p.unlocked < 1 || p.unlocked > LEVELS.length) return false;
  if (!Array.isArray(p.completed) || !p.completed.every((id) => LEVEL_IDS.has(id))) return false;
  if (!isRecordMap(p.bestScore) || !isRecordMap(p.bestTime) || !isCount(p.totalCoins) || !isCount(p.totalDeaths)) return false;
  const f = p.finalStats;
  if (f !== null && !(typeof f === 'object' && isCount(f.score) && isCount(f.seconds) && isCount(f.coins) && isCount(f.deaths))) return false;
  const i = p.infiniteBest;
  return i === null || (typeof i === 'object' && isCount(i.distance) && isCount(i.score) && isCount(i.seed));
}`},progression:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.progress.ts`,code:`/**
 * Conclus\xE3o de fase: desbloqueia a pr\xF3xima e, se a execu\xE7\xE3o n\xE3o foi assistida,
 * atualiza recordes. Fun\xE7\xE3o pura: devolve um novo objeto de progresso.
 */
export function completeLevel(progress: CampaignProgress, index: number, result: LevelResult, assisted: boolean): CompletionOutcome {
  const id = LEVELS[index].id;
  const next: CampaignProgress = {
    ...progress,
    unlocked: Math.max(progress.unlocked, Math.min(LEVELS.length, index + 2)),
    completed: progress.completed.includes(id) ? progress.completed : [...progress.completed, id],
    bestScore: { ...progress.bestScore },
    bestTime: { ...progress.bestTime },
    totalCoins: progress.totalCoins + result.coins,
    totalDeaths: progress.totalDeaths + result.deaths,
  };
  let newScore = false;
  let newTime = false;
  if (!assisted) {
    if (result.score > (progress.bestScore[id] ?? -1)) {
      next.bestScore[id] = result.score;
      newScore = progress.bestScore[id] !== undefined;
    }
    if (result.seconds < (progress.bestTime[id] ?? Number.POSITIVE_INFINITY)) {
      next.bestTime[id] = result.seconds;
      newTime = progress.bestTime[id] !== undefined;
    }
  }
  const campaignFinished = next.completed.length === LEVELS.length && progress.completed.length < LEVELS.length;
  if (campaignFinished) {
    next.finalStats = {
      score: LEVELS.reduce((sum, l) => sum + (next.bestScore[l.id] ?? 0), 0),
      seconds: LEVELS.reduce((sum, l) => sum + (next.bestTime[l.id] ?? 0), 0),
      coins: next.totalCoins,
      deaths: next.totalDeaths,
    };
  }
  return { progress: next, newScore, newTime, campaignFinished };
}`},culling:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.renderer.ts`,code:`// Culling: s\xF3 as c\xE9lulas dentro da \xE1rea vis\xEDvel s\xE3o desenhadas; sem culling,
// todo o mapa carregado \xE9 percorrido (o Canvas descarta o que sai da tela)
const total = mapCells(world);
const range = options.culling
  ? {
      c0: Math.max(total.c0, Math.floor(viewX / TILE)),
      c1: Math.min(total.c1, Math.floor((viewX + visW) / TILE)),
      r0: Math.max(0, Math.floor(viewY / TILE)),
      r1: Math.min(world.map.rows - 1, Math.floor((viewY + visH) / TILE)),
    }
  : total;
for (let row = range.r0; row <= range.r1; row++) {
  for (let col = range.c0; col <= range.c1; col++) {
    const tile = world.map.get(col, row);
    if (tile === Tile.Empty) continue;
    drawTile(ctx, world, tile, col, row, palette, options);
    stats.tilesDrawn++;
  }
}
const totalCells = (total.c1 - total.c0 + 1) * (total.r1 - total.r0 + 1);
const drawnCells = Math.max(0, range.c1 - range.c0 + 1) * Math.max(0, range.r1 - range.r0 + 1);
stats.tilesCulled = options.culling ? Math.max(0, totalCells - drawnCells) : 0;`},parallax:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.renderer.ts`,code:`/** Fundo em camadas: cada camada rola a uma fra\xE7\xE3o da c\xE2mera (profundidade) */
function drawBackground(ctx: CanvasRenderingContext2D, world: GameWorld, palette: Palette, camX: number, reduceMotion: boolean): void {
  const [top, bottom] = world.level?.theme === 'castle' ? SCENE_SKIES[Math.min(world.sceneStage, 2)] : [palette.skyTop, palette.skyBottom];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const theme = world.level?.theme ?? 'forest';
  const layers: [number, string, number][] = [
    [0.15, palette.far, 70],
    [0.4, palette.near, 40],
  ];
  for (const [factor, color, height] of layers) {
    const offset = reduceMotion ? 0 : camX * factor;
    ctx.fillStyle = color;
    const step = 32;
    const start = Math.floor(offset / step) - 1;
    for (let i = start; i < start + VIEW_W / step + 3; i++) {
      const h = (hash32(i, factor * 100) % height) + height * 0.6;
      const x = i * step - offset;
      if (theme === 'caves') {
        // Estalactites
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + step / 2, h * 0.9);
        ctx.lineTo(x + step, 0);
        ctx.fill();
      } else if (theme === 'ice') {
        ctx.beginPath();
        ctx.moveTo(x - step / 2, VIEW_H);
        ctx.lineTo(x + step / 2, VIEW_H - h * 1.3);
        ctx.lineTo(x + step * 1.5, VIEW_H);
        ctx.fill();
      } else if (theme === 'castle') {
        ctx.fillRect(x + 4, VIEW_H - h * 1.2, step - 8, h * 1.2);
        ctx.fillRect(x + 4, VIEW_H - h * 1.2 - 6, 6, 6);
        ctx.fillRect(x + step - 10, VIEW_H - h * 1.2 - 6, 6, 6);
      } else {
        ctx.beginPath();
        ctx.arc(x + step / 2, VIEW_H - h * 0.5, h * 0.7, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x, VIEW_H - h * 0.5, step, h * 0.5);
      }
    }
  }
}`},"draw-pip":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.renderer.ts`,code:`/** Pip, a exploradora-rob\xF4: personagem original desenhada com formas simples */
function drawPlayer(ctx: CanvasRenderingContext2D, world: GameWorld, frame: number, reduceMotion: boolean): void {
  const p = world.player;
  const b = p.body;
  if (p.hurt > 0 && world.phase === 'playing' && !reduceMotion && Math.floor(frame / 4) % 2 === 0) return;
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const dir = p.facing;
  if (p.power.speed > 0 && !reduceMotion) {
    ctx.fillStyle = 'rgba(32, 196, 216, 0.35)';
    ctx.fillRect(x - dir * 8, y + 4, 6, 2);
    ctx.fillRect(x - dir * 12, y + 8, 6, 2);
  }
  // Rodas
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(x + 1, y + b.h - 3, 4, 3);
  ctx.fillRect(x + b.w - 5, y + b.h - 3, 4, 3);
  // Corpo
  ctx.fillStyle = world.phase === 'dying' ? '#9aa0ae' : '#21a99c';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, b.w, b.h - 4, 3);
  ctx.fill();
  // Visor com o olho voltado para a frente
  ctx.fillStyle = '#16213e';
  ctx.fillRect(x + 2, y + 4, b.w - 4, 5);
  ctx.fillStyle = '#7ef9ff';
  ctx.fillRect(x + (dir > 0 ? b.w - 6 : 3), y + 5, 3, 3);
  // Antena
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(x + b.w / 2 - 0.5, y - 2, 1, 4);
  ctx.fillStyle = p.power.superJump > 0 ? POWER_COLORS.superJump : '#ffb703';
  ctx.fillRect(x + b.w / 2 - 1.5, y - 3, 3, 2);
  if (p.power.shield) {
    ctx.strokeStyle = POWER_COLORS.shield;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + b.w / 2, y + b.h / 2, 11, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.power.invincibility > 0) {
    ctx.strokeStyle = reduceMotion ? POWER_COLORS.invincibility : \`hsl(\${(frame * 12) % 360} 90% 60%)\`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, y - 2, b.w + 4, b.h + 4);
  }
}`},"dev-overlays":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.renderer.ts`,code:`function drawOverlays(
  ctx: CanvasRenderingContext2D,
  world: GameWorld,
  options: RenderOptions,
  range: { c0: number; c1: number; r0: number; r1: number },
  viewX: number,
  viewY: number,
  visW: number,
  visH: number,
): void {
  const o = options.overlays!;
  ctx.lineWidth = 1;
  if (o.grid) drawGrid(ctx, range, viewX, viewY);
  if (o.chunks) drawChunks(ctx, world, viewY);
  if (o.graph && options.graph) drawGraph(ctx, options.graph, viewX, viewY, visW, visH);
  if (o.hitboxes) {
    const b = world.player.body;
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#06d6a0';
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.strokeStyle = '#ef476f';
    for (const e of world.enemies) ctx.strokeRect(e.body.x + 0.5, e.body.y + 0.5, e.body.w - 1, e.body.h - 1);
    for (const s of world.projectiles) ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.strokeStyle = '#ffd166';
    for (const p of world.platforms) ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
    if (world.boss) {
      const bb = world.boss.body;
      ctx.strokeStyle = '#c77dff';
      ctx.strokeRect(bb.x + 0.5, bb.y + 0.5, bb.w - 1, bb.h - 1);
    }
  }
  if (o.contacts) {
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#ffd166';
    for (const c of world.player.body.contacts) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + c.nx * 8, c.y + c.ny * 8);
      ctx.stroke();
    }
  }
  if (o.vectors) drawVectors(ctx, world);
  if (o.trajectory && options.trajectory) {
    ctx.fillStyle = '#4cc9f0';
    for (let i = 0; i < options.trajectory.length; i += 2) {
      const pt = options.trajectory[i];
      ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
    }
  }
  if (o.ai) drawAi(ctx, world);
  if (options.selected) {
    const s = options.selected;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(s.x - 2, s.y - 2, s.w + 4, s.h + 4);
    ctx.setLineDash([]);
  }
}`},"chunked-map":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.tilemap.ts`,code:`/**
 * Modo infinito: o mundo \xE9 uma sequ\xEAncia de chunks de CHUNK_COLS colunas.
 * S\xF3 os chunks perto do jogador ficam na mem\xF3ria; get() em um chunk
 * descarregado devolve vazio.
 */
export class ChunkedMap implements TileMap {
  readonly cols = Number.MAX_SAFE_INTEGER;
  private readonly chunks = new Map<number, Uint8Array>();

  constructor(readonly rows: number) {}

  get(col: number, row: number): Tile {
    if (col < 0 || row < 0 || row >= this.rows) return Tile.Empty;
    const chunk = this.chunks.get(Math.floor(col / CHUNK_COLS));
    return chunk ? (chunk[row * CHUNK_COLS + (col % CHUNK_COLS)] as Tile) : Tile.Empty;
  }

  set(col: number, row: number, tile: Tile): void {
    if (col < 0 || row < 0 || row >= this.rows) return;
    const chunk = this.chunks.get(Math.floor(col / CHUNK_COLS));
    if (chunk) chunk[row * CHUNK_COLS + (col % CHUNK_COLS)] = tile;
  }

  load(index: number, data: Uint8Array): void {
    if (data.length !== CHUNK_COLS * this.rows) throw new Error('Tamanho de chunk inv\xE1lido');
    this.chunks.set(index, data);
  }

  unload(index: number): void {
    this.chunks.delete(index);
  }

  has(index: number): boolean {
    return this.chunks.has(index);
  }

  loaded(): number[] {
    return [...this.chunks.keys()].sort((a, b) => a - b);
  }

  /** Bytes ocupados pelos tiles carregados (mem\xF3ria limitada pelo n\xFAmero de chunks) */
  bytes(): number {
    return this.chunks.size * CHUNK_COLS * this.rows;
  }
}`},"reachability-graph":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.validator.ts`,code:`/**
 * Grafo de navega\xE7\xE3o: n\xF3s s\xE3o c\xE9lulas onde o jogador fica de p\xE9; arestas v\xEAm de
 * trajet\xF3rias simuladas com a mesma f\xEDsica do jogo (andar, cair da borda, pulos
 * com 4 dura\xE7\xF5es de bot\xE3o, parado ou com impulso). Trajet\xF3rias que tocam
 * perigos ou caem do mapa s\xE3o descartadas.
 *
 * Aproxima\xE7\xF5es documentadas: vento e obst\xE1culos temporizados (fogo) s\xE3o
 * ignorados; blocos alternados s\xE3o avaliados nas duas fases (o jogador pode
 * esperar a fase certa); plataformas m\xF3veis viram plataformas fixas ao longo
 * de todo o percurso; inimigos n\xE3o bloqueiam (podem ser derrotados).
 */
export function buildGraph(worlds: readonly CollisionWorld[], region: GraphRegion): ReachGraph {
  const map = worlds[0].map;
  const graph: ReachGraph = { nodes: [], adj: [], index: new Map(), simulations: 0 };
  const standableIn: boolean[][] = [];
  for (let row = 0; row < map.rows; row++) {
    for (let col = region.c0; col <= region.c1; col++) {
      const flags = worlds.map((w) => isStandable(w, col, row));
      if (!flags.some(Boolean)) continue;
      graph.index.set(key(col, row), graph.nodes.length);
      graph.nodes.push({ col, row });
      graph.adj.push([]);
      standableIn.push(flags);
    }
  }
  graph.nodes.forEach((node, from) => {
    const edges = new Map<number, EdgeKind>();
    const add = (to: number | undefined, kind: EdgeKind) => {
      if (to === undefined || to === from) return;
      const current = edges.get(to);
      if (!current || (current !== 'walk' && kind === 'walk')) edges.set(to, kind);
    };
    worlds.forEach((world, w) => {
      if (!standableIn[from][w]) return;
      for (const dir of [-1, 1] as const) {
        const side = graph.index.get(key(node.col + dir, node.row));
        if (side !== undefined && standableIn[side][w]) add(side, 'walk');
        else if (world.solidity(node.col + dir, node.row) === Solidity.None) {
          for (const run of [false, true]) add(simulate(world, graph, node, dir, 0, run, region), 'fall');
        }
      }
      const ice = world.map.get(node.col, node.row + 1) === Tile.Ice;
      for (const dir of [-1, 0, 1] as const) {
        const runway = dir !== 0 && hasRunway(graph, node, dir, ice ? 3 : 1);
        for (const hold of JUMP_HOLDS) {
          add(simulate(world, graph, node, dir, hold, false, region), 'jump');
          if (runway) add(simulate(world, graph, node, dir, hold, true, region), 'jump');
        }
      }
    });
    for (const [to, kind] of edges) graph.adj[from].push({ to, kind });
  });
  graph.simulations = simulations;
  simulations = 0;
  return graph;
}`},"trajectory-simulation":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.validator.ts`,code:`/** Simula um movimento a partir de um n\xF3 e devolve o n\xF3 de pouso (ou undefined) */
function simulate(
  world: CollisionWorld,
  graph: ReachGraph,
  node: ReachNode,
  dir: number,
  hold: number,
  run: boolean,
  region: GraphRegion,
): number | undefined {
  simulations++;
  const player = createPlayer(node.col * TILE + (TILE - 12) / 2, (node.row + 1) * TILE - 14);
  const b = player.body;
  b.onGround = true;
  b.ground = world.map.get(node.col, node.row + 1);
  if (run) b.vx = dir * PHYSICS.runSpeed;
  const input: PlayerInput = { left: dir < 0, right: dir > 0, jump: hold > 0, jumpPressed: hold > 0 };
  const start = graph.index.get(key(node.col, node.row));
  let grounded = 0;
  for (let tick = 0; tick < MAX_FLIGHT; tick++) {
    input.jump = tick < hold;
    input.jumpPressed = hold > 0 && tick === 0;
    stepPlayer(player, input, world);
    if (hazardAt(b, (c, r) => world.map.get(c, r)) || b.y > world.map.rows * TILE) return undefined;
    const col = Math.floor((b.x + b.w / 2) / TILE);
    if (col < region.c0 - 1 || col > region.c1 + 1) return undefined;
    if (!b.onGround) {
      grounded = 0;
      continue;
    }
    const landed = graph.index.get(key(col, Math.floor((b.y + b.h - 1) / TILE)));
    if (landed !== undefined && landed !== start && (hold > 0 || tick > 0)) return landed;
    if (++grounded > 40 || (hold > 0 && tick > 2 && landed === start)) return undefined;
  }
  return undefined;
}`},"reachability-bfs":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.validator.ts`,code:`/** BFS sobre o grafo de navega\xE7\xE3o: conjunto alcan\xE7\xE1vel e caminho at\xE9 o objetivo */
export function bfs(graph: ReachGraph, start: number, goal?: number): SearchResult {
  const parent = new Int32Array(graph.nodes.length).fill(-1);
  const reachable = new Set<number>([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (current === goal) break;
    for (const edge of graph.adj[current]) {
      if (reachable.has(edge.to)) continue;
      reachable.add(edge.to);
      parent[edge.to] = current;
      queue.push(edge.to);
    }
  }
  const path: number[] = [];
  if (goal !== undefined && reachable.has(goal)) {
    for (let n = goal; n !== -1; n = n === start ? -1 : parent[n]) path.unshift(n);
  }
  return { reachable, path };
}`},vector2d:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.vector.ts`,code:`/**
 * Vetor 2D mut\xE1vel. A f\xEDsica usa opera\xE7\xF5es "in place" (sem alocar a cada tick);
 * as fun\xE7\xF5es puras existem para testes e c\xE1lculos pontuais.
 */
export class Vector2D {
  constructor(
    public x = 0,
    public y = 0,
  ) {}

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  add(v: Vector2D): this {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  /** this += v * s (acumula for\xE7as e integra velocidades) */
  addScaled(v: Vector2D, s: number): this {
    this.x += v.x * s;
    this.y += v.y * s;
    return this;
  }

  scale(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  length(): number {
    return Math.hypot(this.x, this.y);
  }

  clone(): Vector2D {
    return new Vector2D(this.x, this.y);
  }

  static add(a: Vector2D, b: Vector2D): Vector2D {
    return new Vector2D(a.x + b.x, a.y + b.y);
  }

  static sub(a: Vector2D, b: Vector2D): Vector2D {
    return new Vector2D(a.x - b.x, a.y - b.y);
  }

  static dot(a: Vector2D, b: Vector2D): number {
    return a.x * b.x + a.y * b.y;
  }

  static normalize(v: Vector2D): Vector2D {
    const len = v.length();
    return len === 0 ? new Vector2D() : new Vector2D(v.x / len, v.y / len);
  }
}`},"world-step":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.world.ts`,code:`/** Um tick fixo do mundo: mecanismos \u2192 plataformas \u2192 jogador \u2192 intera\xE7\xF5es \u2192 IA \u2192 c\xE2mera */
step(input: PlayerInput): void {
  this.events = [];
  this.tick++;
  this.phaseTicks++;
  this.collision.checks = 0;
  this.updateMechanisms();
  this.movePlatforms();
  const physicsStart = performance.now();
  if (this.phase === 'playing') {
    this.playTicks++;
    const jumpPressed = input.jumpPressed || (input.jump && !this.wasJumpHeld);
    this.wasJumpHeld = input.jump;
    stepPlayer(this.player, { ...input, jumpPressed }, this.collision);
    this.tileInteractions();
  } else if (this.phase === 'dying') {
    // Anima\xE7\xE3o de queda: o corpo sobe e cai sem colis\xE3o
    const b = this.player.body;
    b.vy = Math.min(b.vy + PHYSICS.gravity * DT, PHYSICS.maxFall);
    b.y += b.vy * DT;
    if (this.phaseTicks >= DYING_TICKS) this.afterDeath();
  } else if (this.phase === 'complete' && this.phaseTicks >= COMPLETE_TICKS) {
    this.phase = 'over';
    this.outcome = 'won';
  }
  this.projectiles = this.projectiles.filter((p) => stepProjectile(p, this.collision));
  this.metrics.physicsMs = performance.now() - physicsStart;

  const aiStart = performance.now();
  this.updateEnemies();
  this.updateBossFight();
  this.metrics.aiMs = performance.now() - aiStart;

  if (this.phase === 'playing') {
    this.enemyCollisions();
    if (this.player.body.y > this.map.rows * TILE + TILE) this.die(true);
  }
  this.popups = this.popups.filter((p) => --p.ttl > 0);
  this.camera.follow(this.player.body, this.player.facing, DT);
  if (this.streamer) {
    this.collision.minX = this.camera.bounds.minX;
    this.streamChunks(Math.floor(this.player.body.x / TILE));
    const col = Math.floor(this.player.body.x / TILE);
    if (col > this.distance) {
      this.score += (col - this.distance) * SCORE.distance;
      this.distance = col;
    }
  }
  this.metrics.collisionChecks = this.collision.checks;
}`},stomp:{file:`src/app/playground/games/pixel-expedition/pixel-expedition.world.ts`,code:`/** Pis\xE3o: o jogador cai sobre o inimigo vindo de cima; qualquer outro toque fere */
private enemyCollisions(): void {
  const p = this.player;
  const b = p.body;
  for (const e of this.enemies) {
    if (e.state === 'defeated' || !overlaps(b, e.body)) continue;
    const prevBottom = b.y + b.h - b.vy * DT;
    if (p.power.invincibility > 0) {
      this.defeat(e);
    } else if (b.vy > 0 && prevBottom <= e.body.y + 5) {
      const result = STRATEGIES[e.kind].stomped(e, this.tick);
      transition(e, result, this.tick);
      if (result === 'defeated') this.defeat(e, true);
      b.vy = -PHYSICS.stompBounce;
      b.y = e.body.y - b.h;
      this.events.push({ type: 'stomp', x: e.body.x, y: e.body.y });
    } else if (isHarmful(e)) {
      this.hurt();
    }
  }
  for (const shot of this.projectiles) {
    if (overlaps(b, shot)) {
      shot.ttl = 0;
      this.hurt();
    }
  }
  this.projectiles = this.projectiles.filter((s) => s.ttl > 0);
}`},"scene-change":{file:`src/app/playground/games/pixel-expedition/pixel-expedition.world.ts`,code:`/** Mudan\xE7a de cen\xE1rio do chefe final: o piso r\xFAnico vira lava no est\xE1gio 2 e volta no 3 */
private applyScene(scene: 'lava-floor' | 'restore-floor'): void {
  if (this.streamer) return;
  if (scene === 'lava-floor') {
    this.runeCells = [];
    for (let row = 0; row < this.map.rows; row++)
      for (let col = 0; col < this.map.cols; col++)
        if (this.map.get(col, row) === Tile.Rune) {
          this.map.set(col, row, Tile.Lava);
          this.runeCells.push(this.cellKey(col, row));
        }
  } else {
    for (const cell of this.runeCells) this.setCell(cell, Tile.Rune);
    this.runeCells = [];
  }
  this.sceneStage++;
  this.events.push({ type: 'scene', stage: this.sceneStage, x: this.player.body.x, y: this.player.body.y });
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
}`}};var Ui=[`canvas`];var qi=[`board`];var Ji=(e,n)=>n.theme;var Zi=(e,n)=>n.level.id;var Qi=(e,n)=>n.kind;var eo=(e,n)=>n[0];var to=(e,n)=>n.id;function no(e,n){if(e&1&&(yi$1(0,`p`,28),QD(1),Pc()),e&2){gD(3);let t=nw(0);Pv(),lh(t.newScore)}}function io(e,n){if(e&1&&(yi$1(0,`p`,28),QD(1),Pc()),e&2){gD(3);let t=nw(0);Pv(),lh(t.newTime)}}function oo(e,n){if(e&1){let t=fD();yi$1(0,`button`,22),qp(`click`,function(){iu(t);let i=gD(3);return su(i.nextLevel())}),QD(1),Pc()}if(e&2){gD(3);let t=nw(0);Pv(),lh(t.nextLevel)}}function ao(e,n){if(e&1){let t=fD();yi$1(0,`strong`,27),QD(1),Pc(),yi$1(2,`p`),QD(3),Pc(),eD(4,no,2,1,`p`,28),eD(5,io,2,1,`p`,28),yi$1(6,`div`,29),eD(7,oo,2,1,`button`,30),yi$1(8,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.restart())}),QD(9),Pc()()}if(e&2){let t=gD(),o=gD(),i=nw(0);Pv(),lh(i.levelComplete),Pv(2),lh(i.levelSummary(t.score,o.timeText(t.seconds),t.bonus)),Pv(),nD(t.newScore?4:-1),Pv(),nD(t.newTime?5:-1),Pv(2),nD(t.last?-1:7),Pv(2),lh(i.retry)}}function so(e,n){if(e&1){let t=fD();yi$1(0,`strong`,27),QD(1),Pc(),yi$1(2,`p`),QD(3),Pc(),yi$1(4,`dl`,32)(5,`div`)(6,`dt`),QD(7),Pc(),yi$1(8,`dd`),QD(9),Pc()(),yi$1(10,`div`)(11,`dt`),QD(12),Pc(),yi$1(13,`dd`),QD(14),Pc()(),yi$1(15,`div`)(16,`dt`),QD(17),Pc(),yi$1(18,`dd`),QD(19),Pc()(),yi$1(20,`div`)(21,`dt`),QD(22),Pc(),yi$1(23,`dd`),QD(24),Pc()()(),yi$1(25,`div`,29)(26,`button`,22),qp(`click`,function(){iu(t);let i=gD(2);return su(i.restart())}),QD(27),Pc()()}if(e&2){let t=gD(),o=gD(),i=nw(0);Pv(),lh(i.campaignTitle),Pv(2),lh(i.campaignText),Pv(),Fp(`aria-label`,i.finalStats),Pv(3),lh(i.finalScore),Pv(2),lh(t.score),Pv(3),lh(i.finalTime),Pv(2),lh(o.timeText(t.seconds)),Pv(3),lh(i.finalCoins),Pv(2),lh(t.coins),Pv(3),lh(i.finalDeaths),Pv(2),lh(t.deaths),Pv(3),lh(i.retry)}}function ro(e,n){if(e&1){let t=fD();yi$1(0,`strong`,27),QD(1),Pc(),yi$1(2,`p`),QD(3),Pc(),yi$1(4,`div`,29)(5,`button`,22),qp(`click`,function(){iu(t);let i=gD(2);return su(i.restart())}),QD(6),Pc()()}if(e&2){gD(2);let t=nw(0);Pv(),lh(t.gameOver),Pv(2),lh(t.gameOverText),Pv(3),lh(t.retry)}}function lo(e,n){if(e&1&&(yi$1(0,`p`,28),QD(1),Pc()),e&2){gD(3);let t=nw(0);Pv(),lh(t.newInfinite)}}function co(e,n){if(e&1){let t=fD();yi$1(0,`strong`,27),QD(1),Pc(),yi$1(2,`p`),QD(3),Pc(),eD(4,lo,2,1,`p`,28),yi$1(5,`div`,29)(6,`button`,22),qp(`click`,function(){iu(t);let i=gD(2);return su(i.newScenario())}),QD(7),Pc(),yi$1(8,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.restart())}),QD(9),Pc()()}if(e&2){let t=gD();gD();let o=nw(0);Pv(),lh(o.gameOver),Pv(2),lh(o.infiniteOver(t.distance,t.score)),Pv(),nD(t.newRecord?4:-1),Pv(3),lh(o.newScenario),Pv(2),lh(o.retry)}}function po(e,n){if(e&1&&(yi$1(0,`p`,26),QD(1),Pc()),e&2){gD(2);let t=nw(0);Pv(),lh(t.assistedNote)}}function mo(e,n){if(e&1&&(yi$1(0,`div`,8),eD(1,ao,10,6)(2,so,28,12)(3,ro,7,3)(4,co,10,5),eD(5,po,2,1,`p`,26),Pc()),e&2){let t,o=n;gD();let i=nw(0);Fp(`aria-label`,o.kind===`level`?i.levelComplete:o.kind===`campaign`?i.campaignTitle:i.gameOver),Pv(),nD((t=o.kind)===`level`?1:t===`campaign`?2:t===`lost`?3:t===`infinite`?4:-1),Pv(4),nD(o.assisted?5:-1)}}function ho(e,n){if(e&1&&(yi$1(0,`span`),QD(1),Pc()),e&2){gD(2);let t=nw(1);Pv(),lh(t.paused)}}function uo(e,n){if(e&1&&(yi$1(0,`span`),QD(1),Pc()),e&2){let t=gD(2);Pv(),lh(t.levelLabel())}}function fo(e,n){if(e&1){let t=fD();yi$1(0,`div`,33),eD(1,ho,2,1,`span`)(2,uo,2,1,`span`),yi$1(3,`button`,34),qp(`click`,function(i){return iu(t),gD().start(),su(i.stopPropagation())}),QD(4),Pc()()}if(e&2){let t=gD(),o=nw(1);th(`px-overlay-dev`,t.devMode()),Pv(),nD(t.phase()===`paused`?1:t.devMode()?-1:2),Pv(3),Bc(` `,t.phase()===`paused`?o.resume:o.start,` `)}}function go(e,n){if(e&1){let t=fD();yi$1(0,`button`,31),qp(`click`,function(){iu(t);let i=gD();return su(i.pause())}),QD(1),Pc()}if(e&2){gD();let t=nw(1);Pv(),lh(t.pause)}}function xo(e,n){if(e&1){let t=fD();yi$1(0,`button`,31),qp(`click`,function(){iu(t);let i=gD();return su(i.start())}),QD(1),Pc()}if(e&2){let t=gD(),o=nw(1);Pv(),lh(t.phase()===`paused`?o.resume:o.start)}}function yo(e,n){if(e&1&&(yi$1(0,`span`,45),QD(1),Pc()),e&2){gD(4);let t=nw(0);Pv(),Bc(`✓ `,t.completedMark)}}function vo(e,n){if(e&1&&(yi$1(0,`span`,46),QD(1),Pc()),e&2){gD(4);let t=nw(0);Pv(),lh(t.locked)}}function bo(e,n){if(e&1&&(yi$1(0,`li`),QD(1),Pc()),e&2){let t=n.$implicit,o=gD(4);Pv(),lh(o.i18n.t(t))}}function wo(e,n){if(e&1){let t=fD();yi$1(0,`li`,41)(1,`div`,42)(2,`span`,43),QD(3),Pc(),yi$1(4,`span`,44),QD(5),Pc(),eD(6,yo,2,1,`span`,45)(7,vo,2,1,`span`,46),Pc(),yi$1(8,`ul`,47),iD(9,bo,2,1,`li`,null,rD),Pc(),yi$1(11,`p`,48),QD(12),Pc(),yi$1(13,`button`,49),qp(`click`,function(){let i=iu(t).$implicit,a=gD(3);return su(a.playLevel(i.index))}),QD(14),Pc()()}if(e&2){let t=n.$implicit;gD(2);let o=nw(0),i=gD(),a=nw(0),r=t.index<o.unlocked,s=o.completed.includes(t.level.id);th(`px-current`,t.index===i.levelIndex())(`px-locked`,!r),Pv(3),lh(t.level.id),Pv(2),lh(i.i18n.t(t.level.name)),Pv(),nD(s?6:r?-1:7),Pv(3),sD(t.level.mechanics),Pv(3),fh(` `,a.bestScore,`: `,o.bestScore[t.level.id]??a.none,` · `,a.bestTime,`: `,i.timeText(o.bestTime[t.level.id]),` `),Pv(),jp(`disabled`,!r||i.phase()===`running`),Fp(`aria-label`,a.play+` `+t.level.id+` `+i.i18n.t(t.level.name)),Pv(),Bc(` `,a.play,` `)}}function _o(e,n){if(e&1&&(yi$1(0,`section`,38)(1,`h3`),QD(2),Pc(),yi$1(3,`ul`),iD(4,wo,15,14,`li`,40,Zi),Pc()()),e&2){let t=n.$implicit,o=gD(2),i=nw(0);Fp(`data-theme`,t.theme)(`aria-label`,i.world(t.number)+` — `+o.worldName(t.theme)),Pv(2),uh(``,i.world(t.number),` · `,o.worldName(t.theme)),Pv(2),sD(t.levels)}}function ko(e,n){if(e&1){let t=fD();yi$1(0,`p`,50),QD(1),Pc(),yi$1(2,`div`,20)(3,`button`,22),qp(`click`,function(){iu(t);let i=gD(2);return su(i.resetProgress())}),QD(4),Pc(),yi$1(5,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.confirmReset.set(!1))}),QD(6),Pc()()}if(e&2){gD(2);let t=nw(0);Pv(),lh(t.resetConfirm),Pv(3),lh(t.confirm),Pv(2),lh(t.cancel)}}function So(e,n){if(e&1){let t=fD();yi$1(0,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.confirmReset.set(!0))}),QD(1),Pc()}if(e&2){gD(2);let t=nw(0);Pv(),lh(t.resetProgress)}}function Co(e,n){if(e&1&&(gh(0),yi$1(1,`section`,24)(2,`header`,35)(3,`h2`),QD(4),Pc(),yi$1(5,`p`),QD(6),Pc(),yi$1(7,`p`,36),QD(8),Pc()(),yi$1(9,`div`,37),iD(10,_o,6,4,`section`,38,Ji),Pc(),yi$1(12,`div`,39),eD(13,ko,7,3)(14,So,2,1,`button`,21),Pc()()),e&2){let t=gD(),o=nw(0),i=tw(t.progress());Pv(),Fp(`aria-label`,o.selectTitle),Pv(3),lh(o.selectTitle),Pv(2),lh(o.selectIntro),Pv(2),lh(o.progressSummary(i.completed.length,t.levels.length,i.totalCoins)),Pv(2),sD(t.worlds()),Pv(3),nD(t.confirmReset()?13:14)}}function Eo(e,n){if(e&1){let t=fD();yi$1(0,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.pause())}),QD(1),Pc()}if(e&2){gD(2);let t=nw(1);Pv(),lh(t.pause)}}function Io(e,n){if(e&1){let t=fD();yi$1(0,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.start())}),QD(1),Pc()}if(e&2){let t=gD(2),o=nw(1);Pv(),lh(t.phase()===`paused`?o.resume:o.start)}}function Mo(e,n){if(e&1&&(yi$1(0,`p`,66),QD(1),Pc()),e&2){gD(3);let t=nw(0);Pv(),lh(t.seedInvalid)}}function To(e,n){if(e&1&&(yi$1(0,`p`,67),QD(1),Pc()),e&2){gD(3);let t=nw(0);Pv(),lh(t.seedNote)}}function Po(e,n){if(e&1){let t=fD();yi$1(0,`div`,57)(1,`label`,63),QD(2),Pc(),yi$1(3,`div`,64)(4,`input`,65),qp(`input`,function(i){iu(t);let a=gD(2);return su(a.seedInput.set(i.target.value))})(`keydown.enter`,function(){iu(t);let i=gD(2);return su(i.applySeed())}),Pc(),yi$1(5,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.applySeed())}),QD(6),Pc()(),eD(7,Mo,2,1,`p`,66)(8,To,2,1,`p`,67),yi$1(9,`button`,31),qp(`click`,function(){iu(t);let i=gD(2);return su(i.newScenario())}),QD(10),Pc()()}if(e&2){let t=gD(2),o=nw(0);Pv(2),lh(o.seedLabel),Pv(2),jp(`value`,t.seedInput()),Fp(`aria-invalid`,t.seedError())(`aria-describedby`,t.seedError()?`px-seed-error`:`px-seed-note`),Pv(2),lh(o.applySeed),Pv(),nD(t.seedError()?7:8),Pv(3),lh(o.newScenario)}}function Lo(e,n){if(e&1&&(yi$1(0,`p`,26),QD(1),Pc()),e&2){gD(2);let t=nw(0);Pv(),lh(t.assistedNote)}}function Oo(e,n){if(e&1){let t=fD();yi$1(0,`li`)(1,`label`)(2,`input`,68),qp(`change`,function(){let i=iu(t).$implicit,a=gD(2);return su(a.toggleOverlay(i))}),Pc(),QD(3),Pc()()}if(e&2){let t=n.$implicit,o=gD(2),i=nw(0);Pv(2),jp(`checked`,o.overlays()[t]),Pv(),Bc(` `,i.overlay[t],` `)}}function Ro(e,n){if(e&1&&(yi$1(0,`span`,69),QD(1),Pc()),e&2){let t=n.$implicit;gD(3);let o=nw(0);Pv(),uh(``,o.power[t.kind],` (`,t.seconds,` s)`)}}function Ao(e,n){if(e&1&&QD(0),e&2){gD(3);let t=nw(0);Bc(` `,t.none,` `)}}function No(e,n){if(e&1&&(yi$1(0,`section`,53)(1,`h3`),QD(2),Pc(),yi$1(3,`dl`,59)(4,`div`)(5,`dt`),QD(6),Pc(),yi$1(7,`dd`),QD(8),Pc()(),yi$1(9,`div`)(10,`dt`),QD(11),Pc(),yi$1(12,`dd`),QD(13),Pc()(),yi$1(14,`div`)(15,`dt`),QD(16),Pc(),yi$1(17,`dd`),QD(18),Pc()(),yi$1(19,`div`)(20,`dt`),QD(21),Pc(),yi$1(22,`dd`),QD(23),Pc()(),yi$1(24,`div`)(25,`dt`),QD(26),Pc(),yi$1(27,`dd`),QD(28),Pc()(),yi$1(29,`div`)(30,`dt`),QD(31),Pc(),yi$1(32,`dd`),QD(33),Pc()(),yi$1(34,`div`)(35,`dt`),QD(36),Pc(),yi$1(37,`dd`),QD(38),Pc()(),yi$1(39,`div`)(40,`dt`),QD(41),Pc(),yi$1(42,`dd`),QD(43),Pc()()(),yi$1(44,`p`,61),QD(45),Pc(),yi$1(46,`p`,61),QD(47),iD(48,Ro,2,2,`span`,69,Qi,!1,Ao,1,1),Pc()()),e&2){let t=n;gD(2);let o=nw(0);Pv(2),lh(o.physics),Pv(4),lh(o.phys.position),Pv(2),lh(t.position),Pv(3),lh(o.phys.velocity),Pv(2),lh(t.velocity),Pv(3),lh(o.phys.acceleration),Pv(2),lh(t.acceleration),Pv(3),lh(o.phys.ground),Pv(2),lh(t.ground?o.yes:o.no),Pv(3),lh(o.phys.surface),Pv(2),lh(o.surfaces[t.surface]),Pv(3),lh(o.phys.coyote),Pv(2),lh(t.coyote),Pv(3),lh(o.phys.buffer),Pv(2),lh(t.buffer),Pv(3),lh(o.phys.jumping),Pv(2),lh(t.jumping?o.yes:o.no),Pv(2),uh(``,o.phys.forces,`: `,t.forces),Pv(2),Bc(` `,o.phys.powers,`: `),Pv(),sD(t.powers)}}function jo(e,n){if(e&1&&(yi$1(0,`div`)(1,`dt`),QD(2),Pc(),yi$1(3,`dd`),QD(4),Pc()()),e&2){let t=n.$implicit;Pv(2),lh(t[0]),Pv(2),lh(t[1])}}function Do(e,n){if(e&1&&(yi$1(0,`p`,61),QD(1),Pc(),yi$1(2,`dl`,59),iD(3,jo,5,2,`div`,null,eo),Pc()),e&2){let t=n;Pv(),lh(t.label),Pv(2),sD(t.rows)}}function Bo(e,n){if(e&1&&(yi$1(0,`p`,56),QD(1),Pc()),e&2){gD(2);let t=nw(0);Pv(),lh(t.inspectNone)}}function Vo(e,n){if(e&1&&(yi$1(0,`p`,61)(1,`strong`),QD(2),Pc(),QD(3),Pc()),e&2){let t=gD(2);Pv(2),lh(n),Pv(),Bc(` — `,t.bossInfo())}}function Ho(e,n){if(e&1&&(yi$1(0,`tr`)(1,`th`,73),QD(2),Pc(),yi$1(3,`td`),QD(4),Pc(),yi$1(5,`td`),QD(6),Pc(),yi$1(7,`td`),QD(8),Pc(),yi$1(9,`td`),QD(10),Pc(),yi$1(11,`td`),QD(12),Pc(),yi$1(13,`td`),QD(14),Pc()()),e&2){let t=n.$implicit;gD(3);let o=nw(0);Pv(2),Bc(`#`,t.id),Pv(2),lh(o.enemy[t.kind]),Pv(2),lh(o.enemyState[t.state]),Pv(2),lh(t.region),Pv(2),lh(t.detect),Pv(2),lh(t.target),Pv(2),lh(t.history||o.none)}}function Go(e,n){if(e&1&&(yi$1(0,`div`,62)(1,`table`,70)(2,`caption`,71),QD(3),Pc(),yi$1(4,`thead`)(5,`tr`)(6,`th`,72),QD(7),Pc(),yi$1(8,`th`,72),QD(9),Pc(),yi$1(10,`th`,72),QD(11),Pc(),yi$1(12,`th`,72),QD(13),Pc(),yi$1(14,`th`,72),QD(15),Pc(),yi$1(16,`th`,72),QD(17),Pc(),yi$1(18,`th`,72),QD(19),Pc()()(),yi$1(20,`tbody`),iD(21,Ho,15,7,`tr`,null,to),Pc()()()),e&2){let t=gD(2),o=nw(0);Fp(`aria-label`,o.aiCaption),Pv(3),lh(o.aiCaption),Pv(4),lh(o.col.id),Pv(2),lh(o.col.strategy),Pv(2),lh(o.col.state),Pv(2),lh(o.col.region),Pv(2),lh(o.col.detect),Pv(2),lh(o.col.target),Pv(2),lh(o.col.history),Pv(2),sD(t.enemyRows())}}function $o(e,n){if(e&1&&(yi$1(0,`p`,56),QD(1),Pc()),e&2){gD(2);let t=nw(0);Pv(),lh(t.noEnemies)}}function Fo(e,n){if(e&1&&(yi$1(0,`tr`)(1,`th`,73),QD(2),Pc(),yi$1(3,`td`),QD(4),Pc(),yi$1(5,`td`),QD(6),Pc(),yi$1(7,`td`),QD(8),Pc(),yi$1(9,`td`),QD(10),Pc(),yi$1(11,`td`),QD(12),Pc(),yi$1(13,`td`),QD(14),Pc()()),e&2){let t=n.$implicit;gD(3);let o=nw(0);th(`px-rejected`,!t.accepted),Pv(2),lh(o.segment[t.kind]),Pv(2),uh(``,t.c0,`–`,t.c1),Pv(2),lh(t.params),Pv(2),lh(t.attempt||o.none),Pv(2),lh(t.accepted?`✓ `+o.acceptedMark:`✗ `+o.reason[t.reason]),Pv(2),lh(t.nodes||o.none),Pv(2),lh(t.simulations||o.none)}}function Wo(e,n){if(e&1&&(yi$1(0,`section`,60)(1,`h3`),QD(2),Pc(),yi$1(3,`dl`,74)(4,`div`)(5,`dt`),QD(6),Pc(),yi$1(7,`dd`),QD(8),Pc()(),yi$1(9,`div`)(10,`dt`),QD(11),Pc(),yi$1(12,`dd`),QD(13),Pc()(),yi$1(14,`div`)(15,`dt`),QD(16),Pc(),yi$1(17,`dd`),QD(18),Pc()(),yi$1(19,`div`)(20,`dt`),QD(21),Pc(),yi$1(22,`dd`),QD(23),Pc()(),yi$1(24,`div`)(25,`dt`),QD(26),Pc(),yi$1(27,`dd`),QD(28),Pc()(),yi$1(29,`div`)(30,`dt`),QD(31),Pc(),yi$1(32,`dd`),QD(33),Pc()(),yi$1(34,`div`)(35,`dt`),QD(36),Pc(),yi$1(37,`dd`),QD(38),Pc()(),yi$1(39,`div`)(40,`dt`),QD(41),Pc(),yi$1(42,`dd`),QD(43),Pc()(),yi$1(44,`div`)(45,`dt`),QD(46),Pc(),yi$1(47,`dd`),QD(48),Pc()(),yi$1(49,`div`)(50,`dt`),QD(51),Pc(),yi$1(52,`dd`),QD(53),Pc()(),yi$1(54,`div`)(55,`dt`),QD(56),Pc(),yi$1(57,`dd`),QD(58),Pc()(),yi$1(59,`div`)(60,`dt`),QD(61),Pc(),yi$1(62,`dd`),QD(63),Pc()(),yi$1(64,`div`)(65,`dt`),QD(66),Pc(),yi$1(67,`dd`),QD(68),Pc()()(),yi$1(69,`div`,62)(70,`table`,70)(71,`caption`,71),QD(72),Pc(),yi$1(73,`thead`)(74,`tr`)(75,`th`,72),QD(76),Pc(),yi$1(77,`th`,72),QD(78),Pc(),yi$1(79,`th`,72),QD(80),Pc(),yi$1(81,`th`,72),QD(82),Pc(),yi$1(83,`th`,72),QD(84),Pc(),yi$1(85,`th`,72),QD(86),Pc(),yi$1(87,`th`,72),QD(88),Pc()()(),yi$1(89,`tbody`),iD(90,Fo,15,10,`tr`,75,rD),Pc()()()()),e&2){let t=n;gD(2);let o=nw(0);Pv(2),lh(o.procedural),Pv(4),lh(o.proc.seed),Pv(2),lh(t.seed),Pv(3),lh(o.proc.chunk),Pv(2),lh(t.chunk),Pv(3),lh(o.proc.difficulty),Pv(2),lh(t.difficulty),Pv(3),lh(o.proc.accepted),Pv(2),lh(t.accepted),Pv(3),lh(o.proc.rejected),Pv(2),lh(t.rejected),Pv(3),lh(o.proc.attempts),Pv(2),lh(t.attempts),Pv(3),lh(o.proc.fallbacks),Pv(2),lh(t.fallbacks),Pv(3),lh(o.proc.generation),Pv(2),lh(t.generationMs),Pv(3),lh(o.proc.validation),Pv(2),lh(t.validationMs),Pv(3),lh(o.proc.nodes),Pv(2),uh(``,t.reachable,` / `,t.nodes),Pv(3),lh(o.proc.path),Pv(2),lh(t.path),Pv(3),lh(o.proc.simulations),Pv(2),lh(t.simulations),Pv(3),lh(o.proc.generated),Pv(2),uh(``,t.generated,` / `,t.unloaded),Pv(),Fp(`aria-label`,o.segmentsCaption),Pv(3),lh(o.segmentsCaption),Pv(4),lh(o.segCol.kind),Pv(2),lh(o.segCol.cols),Pv(2),lh(o.segCol.params),Pv(2),lh(o.segCol.attempt),Pv(2),lh(o.segCol.result),Pv(2),lh(o.segCol.nodes),Pv(2),lh(o.segCol.sims),Pv(2),sD(t.segments)}}function Xo(e,n){if(e&1&&(yi$1(0,`section`,60)(1,`h3`),QD(2),Pc(),yi$1(3,`dl`,74)(4,`div`)(5,`dt`),QD(6),Pc(),yi$1(7,`dd`),QD(8),Pc()(),yi$1(9,`div`)(10,`dt`),QD(11),Pc(),yi$1(12,`dd`),QD(13),Pc()(),yi$1(14,`div`)(15,`dt`),QD(16),Pc(),yi$1(17,`dd`),QD(18),Pc()(),yi$1(19,`div`)(20,`dt`),QD(21),Pc(),yi$1(22,`dd`),QD(23),Pc()(),yi$1(24,`div`)(25,`dt`),QD(26),Pc(),yi$1(27,`dd`),QD(28),Pc()(),yi$1(29,`div`)(30,`dt`),QD(31),Pc(),yi$1(32,`dd`),QD(33),Pc()()()()),e&2){let t=n;gD(2);let o=nw(0);Pv(2),lh(o.levelGraph),Pv(4),lh(o.proc.exit),Pv(2),lh(t.exitReachable?o.yes:o.no),Pv(3),lh(o.proc.lever),Pv(2),lh(t.usedLever?o.yes:o.no),Pv(3),lh(o.proc.nodes),Pv(2),uh(``,t.reachableNodes,` / `,t.nodes),Pv(3),lh(o.proc.path),Pv(2),lh(t.path.length),Pv(3),lh(o.proc.simulations),Pv(2),lh(t.simulations),Pv(3),lh(o.proc.validation),Pv(2),lh(t.ms.toFixed(1))}}function Yo(e,n){if(e&1){let t=fD();yi$1(0,`section`,25)(1,`header`,51)(2,`h2`),QD(3),Pc(),yi$1(4,`p`),QD(5),Pc()(),yi$1(6,`div`,52)(7,`section`,53)(8,`h3`),QD(9),Pc(),yi$1(10,`div`,20),eD(11,Eo,2,1,`button`,21)(12,Io,2,1,`button`,21),yi$1(13,`button`,49),qp(`click`,function(){iu(t);let i=gD();return su(i.stepOnce())}),QD(14),Pc()(),yi$1(15,`app-option-picker`,54),qp(`valueChange`,function(i){iu(t);let a=gD();return su(a.setSpeed(i))}),Pc(),yi$1(16,`div`,55)(17,`button`,31),qp(`click`,function(){iu(t);let i=gD();return su(i.toggleCulling())}),QD(18),Pc(),yi$1(19,`button`,31),qp(`click`,function(){iu(t);let i=gD();return su(i.toggleZoom())}),QD(20),Pc()(),yi$1(21,`p`,56),QD(22),Pc(),eD(23,Po,11,7,`div`,57),eD(24,Lo,2,1,`p`,26),Pc(),yi$1(25,`section`,53)(26,`h3`),QD(27),Pc(),yi$1(28,`ul`,58),iD(29,Oo,4,2,`li`,null,oD),Pc()(),yi$1(31,`section`,53)(32,`h3`),QD(33),Pc(),yi$1(34,`dl`,59)(35,`div`)(36,`dt`),QD(37),Pc(),yi$1(38,`dd`),QD(39),Pc()(),yi$1(40,`div`)(41,`dt`),QD(42),Pc(),yi$1(43,`dd`),QD(44),Pc()(),yi$1(45,`div`)(46,`dt`),QD(47),Pc(),yi$1(48,`dd`),QD(49),Pc()(),yi$1(50,`div`)(51,`dt`),QD(52),Pc(),yi$1(53,`dd`),QD(54),Pc()(),yi$1(55,`div`)(56,`dt`),QD(57),Pc(),yi$1(58,`dd`),QD(59),Pc()(),yi$1(60,`div`)(61,`dt`),QD(62),Pc(),yi$1(63,`dd`),QD(64),Pc()(),yi$1(65,`div`)(66,`dt`),QD(67),Pc(),yi$1(68,`dd`),QD(69),Pc()(),yi$1(70,`div`)(71,`dt`),QD(72),Pc(),yi$1(73,`dd`),QD(74),Pc()(),yi$1(75,`div`)(76,`dt`),QD(77),Pc(),yi$1(78,`dd`),QD(79),Pc()(),yi$1(80,`div`)(81,`dt`),QD(82),Pc(),yi$1(83,`dd`),QD(84),Pc()(),yi$1(85,`div`)(86,`dt`),QD(87),Pc(),yi$1(88,`dd`),QD(89),Pc()(),yi$1(90,`div`)(91,`dt`),QD(92),Pc(),yi$1(93,`dd`),QD(94),Pc()(),yi$1(95,`div`)(96,`dt`),QD(97),Pc(),yi$1(98,`dd`),QD(99),Pc()()(),yi$1(100,`p`,56),QD(101),Pc()(),eD(102,No,51,21,`section`,53),yi$1(103,`section`,53)(104,`h3`),QD(105),Pc(),eD(106,Do,5,1)(107,Bo,2,1,`p`,56),yi$1(108,`p`,56),QD(109),Pc()()(),yi$1(110,`section`,60)(111,`h3`),QD(112),Pc(),eD(113,Vo,4,2,`p`,61),eD(114,Go,23,9,`div`,62)(115,$o,2,1,`p`,56),Pc(),eD(116,Wo,92,38,`section`,60),eD(117,Xo,34,14,`section`,60),Pc()}if(e&2){let t,o,i,a,r,s=gD(),c=nw(0),u=s.perf();Fp(`aria-label`,c.devTitle),Pv(3),lh(c.devTitle),Pv(2),lh(c.devIntro),Pv(4),lh(c.execution),Pv(2),nD(s.phase()===`running`?11:s.phase()!==`over`?12:-1),Pv(2),jp(`disabled`,s.phase()===`running`||s.phase()===`over`),Pv(),Bc(` `,c.step,` `),Pv(),jp(`label`,c.speed)(`options`,s.speedOptions)(`value`,s.speedKey()),Pv(2),Fp(`aria-pressed`,s.culling()),Pv(),uh(` `,c.culling,`: `,s.culling()?c.cullingOn:c.cullingOff,` `),Pv(),Fp(`aria-pressed`,s.zoomOut()),Pv(),lh(c.zoomOut),Pv(2),lh(c.cullingNote),Pv(),nD(s.mode()===`infinite`?23:-1),Pv(),nD(s.assisted()?24:-1),Pv(3),lh(c.overlays),Pv(2),sD(s.overlayKeys),Pv(4),lh(c.performance),Pv(4),lh(c.perf.fps),Pv(2),lh(u.fps),Pv(3),lh(c.perf.update),Pv(2),lh(u.updateMs),Pv(3),lh(c.perf.render),Pv(2),lh(u.renderMs),Pv(3),lh(c.perf.physics),Pv(2),lh(u.physicsMs),Pv(3),lh(c.perf.ai),Pv(2),lh(u.aiMs),Pv(3),lh(c.perf.entities),Pv(2),lh(u.entities),Pv(3),lh(c.perf.active),Pv(2),uh(``,u.active,` / `,u.inactive),Pv(3),lh(c.perf.tiles),Pv(2),lh(u.tilesDrawn),Pv(3),lh(c.perf.culled),Pv(2),lh(u.tilesCulled),Pv(3),lh(c.perf.chunks),Pv(2),lh(u.chunks),Pv(3),lh(c.perf.checks),Pv(2),lh(u.checks),Pv(3),lh(c.perf.mapBytes),Pv(2),lh(u.mapBytes),Pv(3),lh(c.perf.memory),Pv(2),lh(u.memory??c.unavailable),Pv(2),lh(c.perfNote),Pv(),nD((t=s.physics())?102:-1,t),Pv(3),lh(c.inspect),Pv(),nD((o=s.inspected())?106:107,o),Pv(3),lh(c.inspectHint),Pv(3),lh(c.aiPanel),Pv(),nD((i=s.bossName())?113:-1,i),Pv(),nD(s.enemyRows().length?114:115),Pv(2),nD((a=s.proc())?116:-1,a),Pv(),nD((r=s.levelReport())?117:-1,r)}}var re=`pixel-expedition`;var On=[`campaign`,`infinite`];var Ko=250;var Rn=1e3;var An=4294967295;var zo={hitboxes:!0,vectors:!0,contacts:!1,trajectory:!0,grid:!1,chunks:!0,ai:!0,graph:!1};var Uo=e=>{let n=e;return typeof n==`object`&&n!==null&&typeof n.dev==`boolean`&&typeof n.culling==`boolean`&&typeof n.overlays==`object`&&n.overlays!==null&&St.every(t=>typeof n.overlays[t]==`boolean`)};var Nn={fps:0,updateMs:`0.000`,renderMs:`0.000`,physicsMs:`0.000`,aiMs:`0.000`,entities:0,active:0,inactive:0,tilesDrawn:0,tilesCulled:0,chunks:0,checks:0,memory:null,mapBytes:0};var Rs=(()=>{class e extends k$1{constructor(){super(...arguments),this.records=D$1(D$2),this.i18n=D$1(T),this.rng=u,this.content=ln,this.snippets=Ln,this.t=M$1(rn),this.pg=k(),this.levels=G,this.themes=gt,this.overlayKeys=St,this.viewW=384,this.viewH=224,this.settings=this.records.load(re,`settings`,Uo,{dev:!1,overlays:E({},zo),culling:!0}),this.progress=$o$1(this.records.load(re,`progress`,vn,yt)),this.mode=$o$1(this.records.preference(re,`mode`,On,`campaign`)),this.levelIndex=$o$1(Math.min(this.progress().unlocked,G.length)-1),this.seed=$o$1(this.randomSeed()),this.customSeed=$o$1(!1),this.seedInput=$o$1(String(this.seed())),this.seedError=$o$1(!1),this.devMode=$o$1(this.settings.dev),this.overlays=$o$1(E({},this.settings.overlays)),this.culling=$o$1(this.settings.culling),this.zoomOut=$o$1(!1),this.speed=$o$1(`1`),this.assisted=$o$1(!1),this.result=$o$1(null),this.confirmReset=$o$1(!1),this.selection=$o$1(null),this.world=this.createWorld(),this.hud=$o$1(this.readHud()),this.perf=$o$1(Nn),this.physics=$o$1(null),this.enemyRows=$o$1([]),this.bossInfo=$o$1(null),this.bossName=$o$1(null),this.proc=$o$1(null),this.levelReport=$o$1(null),this.inspected=$o$1(null),this.canvas=AP(`canvas`),this.board=AP.required(`board`),this.held={left:!1,right:!1,jump:!1},this.touchHeld={left:!1,right:!1,jump:!1},this.jumpQueued=!1,this.frame=0,this.lastPanel=0,this.window=this.emptyWindow(),this.lastRender={tilesDrawn:0,tilesCulled:0,entitiesDrawn:0,entitiesCulled:0},this.reportCache=new Map,this.modeOptions=fw(()=>On.map(t=>({value:t,label:this.t().modes[t]}))),this.speedOptions=Zt.map(t=>({value:t,label:`${t}\xD7`})),this.currentLevel=fw(()=>G[this.levelIndex()]),this.levelLabel=fw(()=>this.mode()===`infinite`?this.t().modes.infinite:`${this.currentLevel().id} \xB7 ${this.i18n.t(this.currentLevel().name)}`),this.worlds=fw(()=>gt.map((t,o)=>({theme:t,number:o+1,levels:G.map((i,a)=>({level:i,index:a})).filter(i=>i.level.theme===t)}))),this.stats=fw(()=>{let t=this.t(),o=this.hud();if(this.mode()===`infinite`)return[{label:t.stats.score,value:o.score},{label:t.stats.best,value:this.progress().infiniteBest?.score??0},{label:t.stats.distance,value:o.distance},{label:t.stats.lives,value:o.lives},{label:t.stats.coins,value:o.coins},{label:t.stats.time,value:c(o.seconds*1e3)}];let i=this.currentLevel().id;return[{label:t.stats.level,value:i},{label:t.stats.score,value:o.score},{label:t.stats.best,value:this.progress().bestScore[i]??0},{label:t.stats.lives,value:o.lives},{label:t.stats.coins,value:o.coins},{label:t.stats.time,value:c(o.seconds*1e3)}]}),this.status=fw(()=>{let t=this.t();switch(this.phase()){case`ready`:return t.ready;case`paused`:return this.pg().pausedHint;case`over`:return this.result()?.kind===`level`||this.result()?.kind===`campaign`?t.completeStatus:t.overStatus;default:{let o=this.hud().phase;return o===`dying`?t.dying:o===`complete`?t.completeStatus:t.playing}}})}ngAfterViewInit(){this.render()}setMode(t){this.mode.set(t),this.records.savePreference(re,`mode`,t),this.reset()}playLevel(t){t>=this.progress().unlocked||(this.levelIndex.set(t),this.mode()!==`campaign`&&(this.mode.set(`campaign`),this.records.savePreference(re,`mode`,`campaign`)),this.restart())}nextLevel(){this.playLevel(Math.min(G.length-1,this.levelIndex()+1))}applySeed(){let t=this.seedInput().trim(),o=Number(t);if(!/^\d+$/.test(t)||o>An){this.seedError.set(!0);return}this.seedError.set(!1),this.seed.set(o),this.customSeed.set(!0),this.restart()}newScenario(){this.seed.set(this.randomSeed()),this.seedInput.set(String(this.seed())),this.customSeed.set(!1),this.seedError.set(!1),this.restart()}toggleDev(){this.devMode.update(t=>!t),this.saveSettings(),this.lastPanel=0,this.refreshPanels(performance.now(),!0),this.render()}toggleOverlay(t){this.overlays.update(o=>F(E({},o),{[t]:!o[t]})),this.saveSettings(),t===`graph`&&this.refreshPanels(performance.now(),!0),this.render()}toggleCulling(){this.culling.update(t=>!t),this.saveSettings(),this.window=this.emptyWindow(),this.render()}toggleZoom(){this.zoomOut.update(t=>!t),this.zoomOut()&&this.assisted.set(!0),this.render()}setSpeed(t){this.speed.set(t),t!==`1`&&this.assisted.set(!0)}stepOnce(){this.phase()===`running`||this.phase()===`over`||(this.assisted.set(!0),this.update(),this.refreshPanels(performance.now(),!0),this.render())}inspectAt(t){if(!this.devMode()||this.phase()===`running`)return;let o=this.canvas()?.nativeElement;if(!o)return;let i=o.getBoundingClientRect(),a=this.zoomOut()?.5:1,r=this.world.camera,s=(t.clientX-i.left)/i.width*384,c=(t.clientY-i.top)/i.height*224,u=r.x+r.w/2+(s-192)/a,g=r.y+r.h/2+(c-112)/a,x=this.world.entityAt(u,g);this.selection.set(x===null?null:x.type===`enemy`?{type:`enemy`,id:x.enemy.id}:x.type===`platform`?{type:`platform`,id:x.platform.id}:{type:x.type}),this.refreshPanels(performance.now(),!0),this.render()}resetProgress(){this.records.remove(re,`progress`),this.records.removeBest(re,`infinite`),this.progress.set(yt),this.confirmReset.set(!1),this.levelIndex.set(0),this.reset()}onKeydown(t){let o=t.key,i=o.toLowerCase();if(o===`ArrowLeft`||i===`a`)this.held.left=!0;else if(o===`ArrowRight`||i===`d`)this.held.right=!0;else if(o===`ArrowUp`||o===` `||i===`w`)t.repeat||(this.jumpQueued=!0),this.held.jump=!0,(this.phase()===`ready`||this.phase()===`paused`)&&this.start();else if(o===`Escape`||i===`p`)this.togglePause();else if(o===`Enter`){if(this.phase()===`over`)return;this.phase()!==`running`&&this.start()}else return;t.preventDefault()}onKeyup(t){let o=t.key,i=o.toLowerCase();o===`ArrowLeft`||i===`a`?this.held.left=!1:o===`ArrowRight`||i===`d`?this.held.right=!1:(o===`ArrowUp`||o===` `||i===`w`)&&(this.held.jump=!1)}releaseAll(){this.held.left=this.held.right=this.held.jump=!1,this.touchHeld.left=this.touchHeld.right=this.touchHeld.jump=!1}press(t,o){o.preventDefault(),o.currentTarget.setPointerCapture?.(o.pointerId),this.touchHeld[t]=!0,t===`jump`&&(this.jumpQueued=!0),(this.phase()===`ready`||this.phase()===`paused`)&&this.start()}release(t){this.touchHeld[t]=!1}pause(){super.pause(),this.releaseAll(),this.refreshPanels(performance.now(),!0)}interval(){return 1e3/60/Math.min(1,Number(this.speed()))}resetState(){this.result.set(null),this.selection.set(null),this.assisted.set(this.speed()!==`1`||this.zoomOut()||this.mode()===`infinite`&&this.customSeed()),this.releaseAll(),this.jumpQueued=!1,this.world=this.createWorld(),this.hud.set(this.readHud()),this.window=this.emptyWindow(),this.refreshPanels(performance.now(),!0)}update(){let t=this.speed()===`2`?2:1,o=performance.now(),i=0,a=0,r=0;for(let c=0;c<t&&this.world.phase!==`over`;c++)this.world.step(this.input()),this.jumpQueued=!1,i+=this.world.metrics.physicsMs,a+=this.world.metrics.aiMs,r=this.world.metrics.collisionChecks;let s=this.window;s.updateMs+=performance.now()-o,s.updates+=t,s.physicsMs+=i,s.aiMs+=a,s.checks=r,this.syncHud(),this.world.phase===`over`&&this.phase()!==`over`&&this.finish()}render(){let t=this.canvas()?.nativeElement;if(!t)return;let o=performance.now(),i=this.devMode(),a=this.overlays(),r={overlays:i?a:null,culling:this.culling(),zoomOut:this.zoomOut(),reduceMotion:this.a11y.reduceMotion(),frame:this.frame++,trajectory:i&&a.trajectory?this.predictJump():null,graph:i&&a.graph?this.graphData():null,selected:i?this.selectedRect():null};this.lastRender=Pn(t,this.world,r);let s=performance.now();this.window.renderMs+=s-o,this.window.frames++,this.phase()===`running`&&this.refreshPanels(s)}input(){return this.phase()!==`running`&&!this.stepping()?hn:{left:this.held.left||this.touchHeld.left,right:this.held.right||this.touchHeld.right,jump:this.held.jump||this.touchHeld.jump,jumpPressed:this.jumpQueued}}stepping(){return this.devMode()&&this.phase()===`paused`}finish(){this.end();let t=this.world,o=this.assisted();if(this.mode()===`infinite`){let r={distance:t.distance,score:t.score,seed:t.seed},s=wn(this.progress(),r,o,t.stats.coins);this.saveProgress(s.progress);let c=!o&&this.records.submit(re,`infinite`,t.score,`max`)&&s.newRecord;this.result.set({kind:`infinite`,distance:t.distance,score:t.score,newRecord:c,assisted:o});return}if(t.outcome!==`won`){this.result.set({kind:`lost`,assisted:o});return}let i=this.levelIndex(),a=bn(this.progress(),i,{score:t.score,seconds:t.seconds,coins:t.stats.coins,deaths:t.stats.deaths},o);if(this.saveProgress(a.progress),a.campaignFinished&&a.progress.finalStats){let r=a.progress.finalStats;this.result.set({kind:`campaign`,score:r.score,seconds:r.seconds,coins:r.coins,deaths:r.deaths,assisted:o});return}this.result.set({kind:`level`,score:t.score,seconds:t.seconds,bonus:t.timeBonus,newScore:a.newScore,newTime:a.newTime,assisted:o,last:i===G.length-1})}createWorld(){return this.mode()===`infinite`?new Be({mode:`infinite`,seed:this.seed()}):new Be({mode:`campaign`,level:G[this.levelIndex()]})}syncHud(){let t=this.hud(),o=this.world;(t.score!==o.score||t.lives!==o.lives||t.coins!==o.stats.coins||t.seconds!==o.seconds||t.distance!==o.distance||t.phase!==o.phase)&&this.hud.set(this.readHud())}readHud(){let t=this.world;return{score:t.score,lives:t.lives,coins:t.stats.coins,seconds:t.seconds,distance:t.distance,phase:t.phase}}predictJump(){let t=this.world.player,o=this.input(),i=t.body.onGround;return gn(t,this.world.collision,a=>({left:o.left,right:o.right,jump:i?!0:o.jump,jumpPressed:i&&a===0}),90)}graphData(){let t=this.world;if(t.streamer){let i=t.streamer.chunks.get(Math.floor(t.player.body.x/16/P));return i?{graph:i.graph,path:i.path,reachable:i.reachable,offsetCol:i.index*P}:null}let o=this.report();return{graph:o.graph,path:o.path,reachable:o.reachable,offsetCol:0}}report(){let t=this.levelIndex(),o=this.reportCache.get(t);return o||(o=Sn(qe(G[t])),this.reportCache.set(t,o)),o}selectedEntity(){let t=this.selection(),o=this.world;if(!t)return null;if(t.type===`player`)return{label:`player`,body:o.player.body};if(t.type===`boss`)return o.boss?{label:`boss`,body:o.boss.body}:null;if(t.type===`enemy`){let a=o.enemies.find(r=>r.id===t.id);return a?{label:`enemy`,body:a.body,enemy:a}:null}let i=o.platforms.find(a=>a.id===t.id);return i?{label:`platform`,body:i}:null}selectedRect(){let t=this.selectedEntity();return t?{x:t.body.x,y:t.body.y,w:t.body.w,h:t.body.h}:null}refreshPanels(t,o=!1){if(!this.devMode()||!o&&t-this.lastPanel<Ko)return;this.lastPanel=t;let i=this.t(),a=this.world,r=a.player,s=r.body,c=y=>y.toFixed(1);this.physics.set({position:`${c(s.x)}, ${c(s.y)}`,velocity:`${c(s.vx)}, ${c(s.vy)}`,acceleration:`${c(r.ax)}, ${c(r.ay)}`,ground:s.onGround,surface:s.onGround?s.platform?`platform`:s.ground===8?`ice`:`normal`:`air`,coyote:r.coyote,buffer:r.buffer,jumping:r.jumping,forces:`${r.forces.gravity} / ${c(r.forces.input)} / ${c(r.forces.friction)} / ${c(r.forces.wind)}`,powers:[...r.power.shield?[{kind:`shield`,seconds:`∞`}]:[],...[`superJump`,`speed`,`invincibility`].filter(y=>r.power[y]>0).map(y=>({kind:y,seconds:(r.power[y]/60).toFixed(1)}))]});let u=s.x;this.enemyRows.set(a.enemies.filter(y=>Math.abs(y.body.x-u)<=384).slice(0,12).map(y=>({id:y.id,kind:y.kind,state:y.state,region:`${Math.round(y.region.min)}\u2013${Math.round(y.region.max)}`,detect:Math.round(y.detect),target:y.target?`${Math.round(y.target.x)}, ${Math.round(y.target.y)}`:i.none,history:y.history.slice(0,3).map(v=>`${i.enemyState[v.to]}@${v.tick}`).join(` · `)})));let g=a.boss;if(this.bossName.set(g?i.boss[g.def.id]:null),this.bossInfo.set(g?`${i.bossState[g.state]} \xB7 ${i.bossRow(g.stage+1,g.def.stages.length,g.hp,J(g).attacks[g.attackIndex])}`:null),a.streamer){let y=Math.floor(s.x/16/P),v=a.streamer.chunks.get(y);this.proc.set(v?{seed:a.seed,chunk:y,difficulty:v.difficulty.toFixed(2),accepted:v.accepted,rejected:v.rejected,attempts:v.attempts,fallbacks:v.fallbacks,generationMs:v.generationMs.toFixed(2),validationMs:v.validationMs.toFixed(2),reachable:v.reachable.size,nodes:v.graph.nodes.length,path:v.path.length,generated:a.streamer.generated,unloaded:a.streamer.unloadedTotal,simulations:v.segments.reduce((_,S)=>_+S.simulations,0)+v.graph.simulations,segments:v.segments}:null),this.levelReport.set(null)}else this.proc.set(null),this.levelReport.set(this.overlays().graph||o?this.report():this.levelReport());this.inspected.set(this.describeSelection());let x=this.window,b=t-x.start;if(b>=Rn||this.perf()===Nn||this.phase()!==`running`){let y=Math.max(b,1)/1e3,v=performance.memory;this.perf.set({fps:Math.round(x.frames/y),updateMs:(x.updates?x.updateMs/x.updates:0).toFixed(3),renderMs:(x.frames?x.renderMs/x.frames:0).toFixed(3),physicsMs:(x.updates?x.physicsMs/x.updates:0).toFixed(3),aiMs:(x.updates?x.aiMs/x.updates:0).toFixed(3),entities:a.enemies.length+a.projectiles.length+a.platforms.length+(a.boss?1:0)+1,active:a.metrics.activeEnemies,inactive:a.metrics.inactiveEnemies,tilesDrawn:this.lastRender.tilesDrawn,tilesCulled:this.lastRender.tilesCulled,chunks:a.streamer?a.streamer.chunks.size:0,checks:x.checks||a.metrics.collisionChecks,memory:v?(v.usedJSHeapSize/1048576).toFixed(1):null,mapBytes:a.streamer?a.streamer.map.bytes():a.map.rows*a.map.cols}),b>=Rn&&(this.window=this.emptyWindow(t))}}describeSelection(){let t=this.selectedEntity();if(!t)return null;let o=this.t(),i=t.body,a=[[o.phys.position,`${i.x.toFixed(1)}, ${i.y.toFixed(1)}`],[`w × h`,`${i.w} \xD7 ${i.h}`]];if(`vx`in i&&a.push([o.phys.velocity,`${i.vx.toFixed(1)}, ${i.vy.toFixed(1)}`]),`onGround`in i&&a.push([o.phys.ground,i.onGround?o.yes:o.no]),t.label===`enemy`&&`enemy`in t){let r=t.enemy;a.push([o.col.strategy,o.enemy[r.kind]],[o.col.state,o.enemyState[r.state]],[o.col.detect,String(Math.round(r.detect))],[o.col.region,`${Math.round(r.region.min)}\u2013${Math.round(r.region.max)}`])}if(t.label===`boss`&&this.world.boss){let r=this.world.boss;a.push([o.col.state,o.bossState[r.state]],[`hp`,String(r.hp)])}return{label:o.entity[t.label],rows:a}}emptyWindow(t=performance.now()){return{start:t,frames:0,renderMs:0,updates:0,updateMs:0,physicsMs:0,aiMs:0,checks:0}}randomSeed(){return Math.floor(this.rng()*An)}saveProgress(t){this.progress.set(t),this.records.save(re,`progress`,t)}saveSettings(){this.records.save(re,`settings`,{dev:this.devMode(),overlays:this.overlays(),culling:this.culling()})}timeText(t){return t===void 0?this.t().none:c(t*1e3)}worldName(t){return this.t().worlds[t]}speedKey(){return this.speed()}static{this.ɵfac=(()=>{let t;return function(i){return(t||(t=ey(e)))(i||e)}})()}static{this.ɵcmp=sI({type:e,selectors:[[`app-pixel-expedition`]],viewQuery:function(o,i){o&1&&Zp(i.canvas,Ui,5)(i.board,qi,5),o&2&&wD(2)},features:[Dp],decls:40,vars:32,consts:[[`board`,``],[`canvas`,``],[`game`,`pixel-expedition`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`px-hint`,1,`pg-focus`,`px-board`,3,`keydown`,`keyup`,`blur`],[`aria-hidden`,`true`,1,`pg-canvas`,3,`click`],[`role`,`dialog`,`aria-modal`,`false`,1,`pg-overlay`,`px-result`],[1,`pg-overlay`,3,`px-overlay-dev`],[`id`,`px-hint`,1,`pg-hint`,`pg-desktop`],[1,`pg-touch`,`px-touch`],[1,`px-pad`],[`type`,`button`,1,`px-key`,3,`pointerdown`,`pointerup`,`pointercancel`,`lostpointercapture`,`contextmenu`],[1,`px-pad`,`px-pad-mid`],[`type`,`button`,1,`px-key`,`px-key-small`,3,`click`],[`type`,`button`,1,`px-key`,`px-key-jump`,3,`pointerdown`,`pointerup`,`pointercancel`,`lostpointercapture`,`contextmenu`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`,`disabled`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`px-dev-toggle`,3,`click`],[1,`px-levels`],[1,`px-dev`],[1,`px-assisted`],[1,`px-result-title`],[1,`px-badge`],[1,`px-actions`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`px-final`],[1,`pg-overlay`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`,3,`click`],[1,`px-levels-head`],[1,`px-progress`],[1,`px-worlds`],[1,`px-world`],[1,`px-reset`],[1,`px-level`,3,`px-current`,`px-locked`],[1,`px-level`],[1,`px-level-head`],[1,`px-level-id`],[1,`px-level-name`],[1,`px-tag`],[1,`px-tag`,`px-tag-locked`],[1,`px-mechanics`],[1,`px-level-best`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`role`,`alert`],[1,`px-dev-head`],[1,`px-dev-grid`],[1,`px-card`],[3,`valueChange`,`label`,`options`,`value`],[1,`px-switches`],[1,`pg-hint`],[1,`px-seed`],[1,`px-checks`],[1,`px-perf`],[1,`px-card`,`px-wide`],[1,`px-mono`],[`tabindex`,`0`,`role`,`region`,1,`px-table-wrap`],[`for`,`px-seed-input`],[1,`px-seed-row`],[`id`,`px-seed-input`,`type`,`text`,`inputmode`,`numeric`,`autocomplete`,`off`,3,`input`,`keydown.enter`,`value`],[`id`,`px-seed-error`,1,`px-error`],[`id`,`px-seed-note`,1,`pg-hint`],[`type`,`checkbox`,3,`change`,`checked`],[1,`px-power`],[1,`px-table`],[1,`visually-hidden`],[`scope`,`col`],[`scope`,`row`],[1,`px-perf`,`px-perf-wide`],[3,`px-rejected`]],template:function(o,i){if(o&1&&(gh(0)(1),yi$1(2,`app-game-page`,2)(3,`div`,3)(4,`div`,4)(5,`p`,5),QD(6),Pc(),yi$1(7,`div`,6,0),qp(`keydown`,function(r){return i.onKeydown(r)})(`keyup`,function(r){return i.onKeyup(r)})(`blur`,function(){return i.releaseAll()}),yi$1(9,`canvas`,7,1),qp(`click`,function(r){return i.inspectAt(r)}),Pc(),eD(11,mo,6,3,`div`,8)(12,fo,5,4,`div`,9),Pc(),yi$1(13,`p`,10),QD(14),Pc(),yi$1(15,`div`,11)(16,`div`,12)(17,`button`,13),qp(`pointerdown`,function(r){return i.press(`left`,r)})(`pointerup`,function(){return i.release(`left`)})(`pointercancel`,function(){return i.release(`left`)})(`lostpointercapture`,function(){return i.release(`left`)})(`contextmenu`,function(r){return r.preventDefault()}),QD(18,` ◀ `),Pc(),yi$1(19,`button`,13),qp(`pointerdown`,function(r){return i.press(`right`,r)})(`pointerup`,function(){return i.release(`right`)})(`pointercancel`,function(){return i.release(`right`)})(`lostpointercapture`,function(){return i.release(`right`)})(`contextmenu`,function(r){return r.preventDefault()}),QD(20,` ▶ `),Pc()(),yi$1(21,`div`,14)(22,`button`,15),qp(`click`,function(){return i.togglePause()}),QD(23),Pc(),yi$1(24,`button`,15),qp(`click`,function(){return i.restart()}),QD(25,`↺`),Pc()(),yi$1(26,`button`,16),qp(`pointerdown`,function(r){return i.press(`jump`,r)})(`pointerup`,function(){return i.release(`jump`)})(`pointercancel`,function(){return i.release(`jump`)})(`lostpointercapture`,function(){return i.release(`jump`)})(`contextmenu`,function(r){return r.preventDefault()}),QD(27,` ▲ `),Pc()()(),yi$1(28,`aside`,17)(29,`app-option-picker`,18),qp(`valueChange`,function(r){return i.setMode(r)}),Pc(),Vp(30,`app-game-stats`,19),yi$1(31,`div`,20),eD(32,go,2,1,`button`,21)(33,xo,2,1,`button`,21),yi$1(34,`button`,22),qp(`click`,function(){return i.restart()}),QD(35),Pc()(),yi$1(36,`button`,23),qp(`click`,function(){return i.toggleDev()}),QD(37),Pc()()(),eD(38,Co,15,6,`section`,24),eD(39,Yo,118,57,`section`,25),Pc()),o&2){let a,r=tw(i.t());Pv();let s=tw(i.pg()),c=i.hud();Pv(),jp(`content`,i.content)(`snippets`,i.snippets),Pv(4),lh(i.status()),Pv(),Fp(`aria-label`,r.canvas(i.levelLabel(),c.score,c.lives,c.coins)),Pv(2),eh(`cursor`,i.devMode()&&i.phase()!==`running`?`crosshair`:null)(`aspect-ratio`,i.viewW+` / `+i.viewH),Pv(2),nD((a=i.result())?11:i.phase()===`ready`||i.phase()===`paused`?12:-1,a),Pv(3),lh(s.focusHint),Pv(3),Fp(`aria-label`,r.touch.left),Pv(2),Fp(`aria-label`,r.touch.right),Pv(3),Fp(`aria-label`,i.phase()===`running`?s.pause:s.resume),Pv(),Bc(` `,i.phase()===`running`?`II`:`▶`,` `),Pv(),Fp(`aria-label`,s.restart),Pv(2),Fp(`aria-label`,r.touch.jump),Pv(2),Fp(`aria-label`,s.controlsLabel),Pv(),jp(`label`,r.modeLabel)(`options`,i.modeOptions())(`value`,i.mode())(`disabled`,i.phase()===`running`),Pv(),jp(`items`,i.stats()),Pv(2),nD(i.phase()===`running`?32:i.phase()!==`over`?33:-1),Pv(3),lh(s.restart),Pv(),th(`pg-btn-active`,i.devMode()),Fp(`aria-pressed`,i.devMode()),Pv(),Bc(` </> `,i.devMode()?r.devOff:r.devOn,` `),Pv(),nD(i.mode()===`campaign`?38:-1),Pv(),nD(i.devMode()?39:-1)}},dependencies:[Ke$1,y,He],styles:[`.px-board[_ngcontent-%COMP%], .px-touch[_ngcontent-%COMP%]{width:min(100%,768px)}.px-board[_ngcontent-%COMP%]{position:relative;touch-action:none}.px-board[_ngcontent-%COMP%]   .pg-canvas[_ngcontent-%COMP%]{width:100%;image-rendering:pixelated}.px-board[_ngcontent-%COMP%]   .px-overlay-dev[_ngcontent-%COMP%]{inset:auto 8px 8px auto;grid-auto-flow:column;padding:6px 8px;border:1px solid var(--%NS%border);background:var(--%NS%surface);-webkit-backdrop-filter:none;backdrop-filter:none;font-size:.85rem}.px-result[_ngcontent-%COMP%]{align-content:center;gap:8px;padding:16px;text-align:center}.px-result[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-card[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-reset[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-levels-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-dev-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-level-best[_ngcontent-%COMP%], .px-mechanics[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%], .px-final[_ngcontent-%COMP%], .px-assisted[_ngcontent-%COMP%]{margin:0}.px-result[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{max-width:46ch}.px-result-title[_ngcontent-%COMP%], .px-levels-head[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%], .px-dev-head[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{margin:0 0 4px;font:700 1.05rem var(--%NS%font-mono);color:var(--%NS%heading)}.px-badge[_ngcontent-%COMP%], .px-level-id[_ngcontent-%COMP%], .px-tag[_ngcontent-%COMP%]{font:700 .85rem var(--%NS%font-mono);color:var(--%NS%accent)}.px-actions[_ngcontent-%COMP%], .px-switches[_ngcontent-%COMP%], .px-pad[_ngcontent-%COMP%], .px-seed-row[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:8px}.px-actions[_ngcontent-%COMP%], .px-pad-mid[_ngcontent-%COMP%]{justify-content:center}.px-final[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;text-align:left}.px-perf-wide[_ngcontent-%COMP%]{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.px-final[_ngcontent-%COMP%]   div[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{display:grid;gap:2px}.px-final[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%], .px-mechanics[_ngcontent-%COMP%], .px-level-best[_ngcontent-%COMP%], .px-levels-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-dev-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .px-table[_ngcontent-%COMP%]   thead[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .px-tag-locked[_ngcontent-%COMP%], .px-rejected[_ngcontent-%COMP%] > *[_ngcontent-%COMP%]{font-size:.8rem;color:var(--%NS%text-soft)}.px-final[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:600 .95rem var(--%NS%font-mono);color:var(--%NS%heading)}.px-final[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%], .px-perf[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%], .px-mono[_ngcontent-%COMP%]{overflow-wrap:anywhere}.px-assisted[_ngcontent-%COMP%], .px-error[_ngcontent-%COMP%]{padding:6px 10px;border-left:3px solid var(--%NS%warning);color:var(--%NS%heading);font-size:.85rem}.px-touch[_ngcontent-%COMP%]{grid-template-columns:auto 1fr auto;align-items:center;gap:8px;user-select:none;-webkit-user-select:none}.px-key[_ngcontent-%COMP%]{display:grid;place-items:center;width:clamp(48px,16vw,64px);aspect-ratio:1;border:1px solid var(--%NS%accent-border);border-radius:16px;background:var(--%NS%accent-soft);color:var(--%NS%accent);font-size:1.3rem;font-weight:800;touch-action:none;cursor:pointer}.px-key[_ngcontent-%COMP%]:active{background:var(--%NS%accent);color:var(--%NS%surface)}.px-key-small[_ngcontent-%COMP%]{width:44px}.px-key-jump[_ngcontent-%COMP%]{width:clamp(56px,20vw,76px);border-radius:50%}.px-progress[_ngcontent-%COMP%], .px-level-best[_ngcontent-%COMP%], .px-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%], .px-seed[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono)}.px-levels[_ngcontent-%COMP%], .px-dev[_ngcontent-%COMP%], .px-reset[_ngcontent-%COMP%], .px-seed[_ngcontent-%COMP%], .px-world[_ngcontent-%COMP%], .px-world[_ngcontent-%COMP%] > ul[_ngcontent-%COMP%], .px-level[_ngcontent-%COMP%], .px-card[_ngcontent-%COMP%], .px-checks[_ngcontent-%COMP%]{display:grid;align-content:start;gap:10px}.px-levels[_ngcontent-%COMP%], .px-dev[_ngcontent-%COMP%]{gap:16px;margin-top:24px}.px-worlds[_ngcontent-%COMP%], .px-dev-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:16px}.px-world[_ngcontent-%COMP%], .px-dev[_ngcontent-%COMP%], .px-card[_ngcontent-%COMP%], .px-level[_ngcontent-%COMP%]{min-width:0;padding:14px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-lg);background:var(--%NS%surface)}.px-card[_ngcontent-%COMP%], .px-level[_ngcontent-%COMP%]{padding:10px;border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2)}.px-dev[_ngcontent-%COMP%]{border:1px dashed var(--%NS%accent-border)}.px-world[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%], .px-card[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%], .px-seed[_ngcontent-%COMP%]   label[_ngcontent-%COMP%]{margin:0;font:600 .8rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%heading)}.px-world[_ngcontent-%COMP%] > ul[_ngcontent-%COMP%], .px-checks[_ngcontent-%COMP%]{margin:0;padding:0;list-style:none}.px-level.px-current[_ngcontent-%COMP%]{border-color:var(--%NS%accent-border);box-shadow:inset 3px 0 0 var(--%NS%accent)}.px-level.px-locked[_ngcontent-%COMP%]{border-style:dashed;background:var(--%NS%surface)}.px-level-head[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 8px}.px-level-name[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading)}.px-tag[_ngcontent-%COMP%]{margin-left:auto;font-size:.72rem}.px-mechanics[_ngcontent-%COMP%]{padding-left:18px}.px-level[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%], .px-seed[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%], .px-reset[_ngcontent-%COMP%]{justify-self:start}.px-seed[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{flex:1;min-width:0;padding:6px 10px;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface);color:var(--%NS%text)}.px-checks[_ngcontent-%COMP%]   label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;cursor:pointer}.px-checks[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:18px;height:18px;flex:none;accent-color:var(--%NS%accent)}.px-power[_ngcontent-%COMP%]{margin-right:8px}.px-table-wrap[_ngcontent-%COMP%]{overflow-x:auto}.px-table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;font-size:.85rem}.px-table[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .px-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:6px 8px;border-bottom:1px solid var(--%NS%border);text-align:left;white-space:nowrap}@media(pointer:coarse),(max-width:860px){.px-touch[_ngcontent-%COMP%]{display:grid}}`]})}}return e})();export{Rs as PixelExpeditionComponent};