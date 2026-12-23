import{c as M,n as G$1,t as F}from"./chunk-C32wltt9.js";import{$n as rh,A as Ei,B as Hc,Bt as Vc,Dr as yw,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,S as D$1,Sr as xi,U as Hp,Ut as Vp,Wt as Wc,X as Jp,br as xP,bt as RP,cr as uI,d as Bc,en as aD,g as Bv,gn as fh,h as Bp,in as bD,kr as zp,l as BD,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,r as $p,rr as sw,rt as Mr,sn as cD,sr as uD,v as Ce,w as Dh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E}from"./main-OX5SE5H4.js";import"./chunk-B5TA-HWa.js";import{n as v}from"./chunk-D8z7MCwy.js";import{n as at$1,t as $}from"./chunk-a16THD5p.js";import{t as c}from"./chunk-BsT-ESt5.js";import{i as g,n as d,t as c$1}from"./chunk-Dk8FW0gT.js";import{t as T$1}from"./chunk-Dl7ELTkV.js";import{i as g$1,n as S,s as v$1,t as I}from"./chunk-BjLsmNFF.js";import{t as de$1}from"./chunk-DUSW5qN4.js";var N=(e,a,t,n,r)=>({name:e,what:a,why:t,when:n,snippet:r});var le={"array-map":N(c(`Array × Map`,`Array vs. Map`),c(`Busca registros por id. Metade das buscas não encontra nada.`,`Looks up records by id. Half of the lookups find nothing.`),c(`Array.find compara item a item, O(n). Map.get calcula o hash e vai direto, O(1) em média.`,`Array.find compares item by item, O(n). Map.get computes the hash and goes straight there, O(1) on average.`),c(`Com poucas dezenas de itens a diferença não importa. Montar o Map tem custo: compensa quando há várias buscas.`,`With a few dozen items the difference does not matter. Building the Map has a cost: it pays off when there are many lookups.`),`array-map`),"array-set":N(c(`Array × Set`,`Array vs. Set`),c(`Verifica se um valor existe na coleção.`,`Checks whether a value exists in the collection.`),c(`includes percorre o array; has consulta uma tabela hash.`,`includes walks the array; has queries a hash table.`),c(`Use Set para verificar presença muitas vezes. Para listas curtas, includes é simples e suficiente.`,`Use Set to check presence many times. For short lists, includes is simple and good enough.`),`array-map`),search:N(c(`Busca linear × binária`,`Linear vs. binary search`),c(`Procura números em um vetor. A ordenação aparece separada, em Preparo.`,`Searches numbers in an array. Sorting is shown separately, under Preparation.`),c(`A binária descarta metade do vetor a cada comparação, O(log n), mas exige dados ordenados.`,`Binary search discards half of the array at each comparison, O(log n), but needs sorted data.`),c(`Para uma única busca, ordenar custa mais do que procurar item a item.`,`For a single search, sorting costs more than looking item by item.`),`binary`),workers:N(c(`Thread principal × Workers`,`Main thread vs. Workers`),c(`Processa o mesmo vetor na thread principal ou dividido entre Web Workers, com a comunicação incluída.`,`Processes the same array on the main thread or split between Web Workers, communication included.`),c(`Workers usam outros núcleos e deixam a interface livre. Criar e conversar com eles tem custo.`,`Workers use other cores and keep the interface free. Creating and talking to them has a cost.`),c(`Compensa quando o processamento é bem maior do que a comunicação. Tente custo 1 com poucos registros.`,`It pays off when processing is much larger than communication. Try cost 1 with few records.`),`workers`),memo:N(c(`Memoização`,`Memoization`),c(`Chama uma função cara com argumentos repetidos.`,`Calls an expensive function with repeated arguments.`),c(`O resultado de cada argumento é guardado e reutilizado.`,`The result for each argument is stored and reused.`),c(`Só serve para funções puras. Com argumentos quase sempre diferentes, sobra o custo de guardar.`,`Only works for pure functions. When arguments are almost always different, only the storage cost remains.`),`memoize`),virtual:N(c(`Renderização × Virtual Scroll`,`Rendering vs. Virtual Scroll`),c(`Mostra uma lista longa e rola até o meio, com componentes Angular na área de teste.`,`Shows a long list and scrolls to the middle, with Angular components in the test area.`),c(`O Virtual Scroll cria só as linhas visíveis: o custo depende da altura da tela, não do total.`,`Virtual Scroll creates only the visible rows: the cost depends on the screen height, not on the total.`),c(`Para até algumas centenas de linhas, a lista comum é mais simples e permite buscar na página.`,`For up to a few hundred rows, a plain list is simpler and allows find in page.`),`virtual-scroll`),track:N(c(`track em listas`,`track in lists`),c(`A lista recebe objetos novos com os mesmos ids, como numa nova resposta da API.`,`The list receives new objects with the same ids, as in a new API response.`),c(`Com identidade estável, o Angular reaproveita os elementos; sem ela, recria todos.`,`With stable identity, Angular reuses the elements; without it, it recreates all of them.`),c(`Use sempre um id único. Recriar também perde foco, seleção e animações.`,`Always use a unique id. Recreating also loses focus, selection and animations.`),`track`),events:N(c(`Debounce × Throttle`,`Debounce vs. Throttle`),c(`Dispara eventos reais em intervalos fixos e conta quantas vezes cada versão executa.`,`Fires real events at fixed intervals and counts how many times each version runs.`),c(`Debounce espera os eventos pararem. Throttle executa em ritmo fixo enquanto eles chegam.`,`Debounce waits for the events to stop. Throttle runs at a fixed pace while they arrive.`),c(`Debounce: busca enquanto digita. Throttle: rolagem, redimensionamento e arrastar.`,`Debounce: search while typing. Throttle: scrolling, resizing and dragging.`),`debounce-throttle`),cache:N(c(`Cache com limite`,`Bounded cache`),c(`Acessos concentrados em poucas chaves (distribuição Zipf), com cache LRU de capacidade limitada.`,`Accesses concentrated on a few keys (Zipf distribution), with an LRU cache of limited capacity.`),c(`Um cache pequeno já atende boa parte dos acessos, porque poucas chaves são muito usadas.`,`A small cache already serves many of the accesses, because a few keys are heavily used.`),c(`Dados mudam: todo cache precisa de uma regra de validade.`,`Data changes: every cache needs a validity rule.`),`lru`),onpush:N(c(`Detecção de mudanças`,`Change detection`),c(`Muda um número no componente pai e verifica quantos filhos são avaliados.`,`Changes a number in the parent component and checks how many children are evaluated.`),c(`Com Eager, todos os filhos são verificados. Com OnPush, só os que tiveram uma entrada ou signal alterado.`,`With Eager, every child is checked. With OnPush, only those whose input or signal changed.`),c(`No Angular 22, OnPush já é o padrão para novos componentes.`,`In Angular 22, OnPush is already the default for new components.`),`change-detection`),batch:N(c(`Processamento em lotes`,`Batch processing`),c(`Processa a mesma carga de uma vez ou em lotes. Compara o maior bloqueio da tela.`,`Processes the same load at once or in batches. Compares the longest time the screen is blocked.`),c(`Entre os lotes, o navegador atende cliques e atualiza a tela. O tempo total costuma aumentar.`,`Between batches, the browser handles clicks and updates the screen. The total time usually increases.`),c(`Acima de 50 ms, um bloqueio já é percebido (Long Task). Para cargas maiores, prefira um worker.`,`Above 50 ms, a block is already noticeable (Long Task). For larger loads, prefer a worker.`),`batching`),dom:N(c(`Atualização do DOM`,`DOM updates`),c(`Insere elementos um a um, lendo o layout a cada passo, ou todos juntos.`,`Inserts elements one by one, reading layout at each step, or all together.`),c(`Ler medidas logo após escrever obriga o navegador a recalcular o layout a cada item.`,`Reading measurements right after writing forces the browser to recompute layout for each item.`),c(`Agrupe escritas e deixe as leituras para antes ou depois.`,`Group writes and keep the reads for before or after.`),`dom`)};var de={"pt-BR":{experiments:`Experimentos`,run:`Executar benchmark`,cancel:`Cancelar`,running:`Medindo`,cancelled:`Medição cancelada. Nada foi registrado.`,failed:`O experimento falhou neste navegador.`,noWorkers:`Este navegador não oferece Web Workers.`,defaults:`Restaurar padrões`,stage:`Área de teste`,stageNote:`Os elementos reais do experimento aparecem aqui durante a medição.`,result:`Resultado`,empty:`Execute para medir neste dispositivo. Nenhum número é pré-definido.`,faster:(e,a)=>`${e} foi ${a}\xD7 mais r\xE1pido neste dispositivo.`,same:`As versões ficaram equivalentes: a diferença está dentro da variação normal.`,fewer:(e,a)=>`${e} reduziu em ${a}% a medida comparada.`,more:e=>`${e} n\xE3o trouxe ganho nesta configura\xE7\xE3o.`,version:`Versão`,median:`Mediana`,mean:`Média`,p95:`p95`,total:`Total medido`,ops:`Operações/s`,variation:`Variação`,diff:`Diferença`,base:`base`,perSample:`Execuções por amostra`,samples:(e,a)=>`${e} amostras por vers\xE3o, depois de ${a} rodadas de aquecimento descartadas.`,chart:`Mediana por versão; cada ponto é uma amostra`,chartLabel:(e,a)=>`${e}: ${a}`,prep:`Preparo (fora da comparação)`,prepNames:{index:`Montar o índice`,sort:`Ordenar o vetor`,spawn:`Criar os workers`},extras:{nodes:`Elementos no DOM`,created:`Linhas criadas ou movidas`,calls:`Execuções da função`,delay:`Atraso da última execução (ms)`,hits:`Acertos do cache (%)`,checks:`Filhos verificados`,longest:`Maior bloqueio (ms)`},operations:`Operações por execução`,longTasks:`Long Tasks (> 50 ms)`,unavailable:`não informado pelo navegador`,frames:`Quadros perdidos (estimativa)`,elapsed:`Duração do teste`,consistent:`As versões processaram os mesmos dados e chegaram ao mesmo resultado.`,inconsistent:`As versões chegaram a resultados diferentes: desconsidere esta medição.`,noisy:`As amostras variaram mais de 30%. Feche outras abas, aumente as repetições e meça de novo.`,disclaimer:`Valores medidos agora, neste dispositivo e navegador. Não são universais: hardware, bateria, outras abas e versão do navegador mudam o resultado.`,memory:`Memória não é medida: as APIs confiáveis exigem uma página isolada, o que não está disponível aqui.`,about:`Entenda o experimento`,what:`O que é medido`,why:`Por que acontece`,when:`Quando usar`,code:`Código do experimento`,history:`Histórico neste navegador`,when2:`Quando`,config:`Configuração`,clear:`Apagar histórico`,noHistory:`As medições deste experimento aparecem aqui.`,notSaved:`Não foi possível salvar o histórico neste navegador.`},en:{experiments:`Experiments`,run:`Run benchmark`,cancel:`Cancel`,running:`Measuring`,cancelled:`Measurement cancelled. Nothing was recorded.`,failed:`The experiment failed in this browser.`,noWorkers:`This browser does not support Web Workers.`,defaults:`Restore defaults`,stage:`Test area`,stageNote:`The experiment's real elements show up here during the measurement.`,result:`Result`,empty:`Run it to measure on this device. No number is predefined.`,faster:(e,a)=>`${e} was ${a}\xD7 faster on this device.`,same:`The versions were equivalent: the difference is within normal variation.`,fewer:(e,a)=>`${e} reduced the compared measure by ${a}%.`,more:e=>`${e} brought no gain with this configuration.`,version:`Version`,median:`Median`,mean:`Mean`,p95:`p95`,total:`Total measured`,ops:`Operations/s`,variation:`Variation`,diff:`Difference`,base:`baseline`,perSample:`Executions per sample`,samples:(e,a)=>`${e} samples per version, after ${a} discarded warm-up rounds.`,chart:`Median per version; each dot is a sample`,chartLabel:(e,a)=>`${e}: ${a}`,prep:`Preparation (outside the comparison)`,prepNames:{index:`Build the index`,sort:`Sort the array`,spawn:`Create the workers`},extras:{nodes:`Elements in the DOM`,created:`Rows created or moved`,calls:`Function executions`,delay:`Delay of the last execution (ms)`,hits:`Cache hits (%)`,checks:`Children checked`,longest:`Longest block (ms)`},operations:`Operations per execution`,longTasks:`Long Tasks (> 50 ms)`,unavailable:`not reported by the browser`,frames:`Dropped frames (estimate)`,elapsed:`Test duration`,consistent:`The versions processed the same data and reached the same result.`,inconsistent:`The versions reached different results: disregard this measurement.`,noisy:`The samples varied by more than 30%. Close other tabs, increase the repetitions and measure again.`,disclaimer:`Values measured just now, on this device and browser. They are not universal: hardware, battery, other tabs and browser version change the result.`,memory:`Memory is not measured: reliable APIs require an isolated page, which is not available here.`,about:`Understand the experiment`,what:`What is measured`,why:`Why it happens`,when:`When to use it`,code:`Experiment code`,history:`History in this browser`,when2:`When`,config:`Configuration`,clear:`Delete history`,noHistory:`Measurements of this experiment show up here.`,notSaved:`The history could not be saved in this browser.`}};var Ke={steps:[c(`Escolha um experimento e ajuste os registros, as operações e as repetições.`,`Pick an experiment and adjust the records, operations and repetitions.`),c(`Execute. A tela continua respondendo entre as amostras, e você pode cancelar.`,`Run it. The screen keeps responding between samples, and you can cancel.`),c(`Compare a mediana, o p95 e a variação, não só um número.`,`Compare the median, the p95 and the variation, not just one number.`),c(`Mude o tamanho dos dados: algumas otimizações só compensam em escala.`,`Change the data size: some optimizations only pay off at scale.`)],concepts:[{title:c(`Aquecimento`,`Warm-up`),text:c(`O motor JavaScript compila o código enquanto ele roda. As primeiras execuções são descartadas para não distorcer a comparação.`,`The JavaScript engine compiles code as it runs. The first executions are discarded so they do not distort the comparison.`)},{title:c(`Mediana e p95`,`Median and p95`),text:c(`A mediana representa o caso típico e ignora pausas isoladas. O p95 mostra o quanto os piores casos pesam.`,`The median represents the typical case and ignores isolated pauses. The p95 shows how much the worst cases weigh.`)},{title:c(`Ordem alternada`,`Alternating order`),text:c(`As versões se revezam a cada repetição, para que aquecimento do processador ou outras abas afetem todas.`,`The versions take turns at each repetition, so processor heat or other tabs affect all of them.`)},{title:c(`Precisão do relógio`,`Clock precision`),text:c(`Navegadores arredondam performance.now() por segurança. Operações muito rápidas são repetidas até somar um tempo mensurável.`,`Browsers round performance.now() for security. Very fast operations are repeated until they add up to a measurable time.`)}],realVsSimulated:c(`Todos os tempos são medidos neste dispositivo com performance.now(): não há resultado pronto nem sorteado. Os dados dos testes são gerados por uma semente fixa, iguais para as versões comparadas. Long Tasks vêm do PerformanceObserver quando o navegador oferece; os quadros perdidos são estimados pelos intervalos de requestAnimationFrame. Microbenchmarks isolam uma operação e não preveem o desempenho de uma aplicação inteira.`,`All times are measured on this device with performance.now(): there are no ready-made or random results. Test data is generated from a fixed seed, the same for the compared versions. Long Tasks come from PerformanceObserver when the browser offers it; dropped frames are estimated from requestAnimationFrame intervals. Microbenchmarks isolate one operation and do not predict the performance of a whole application.`)};var St=(e,a)=>a.name;function Pt(e,a){if(e&1&&$p(0,`i`),e&2){let t=a.$implicit;rh(`left`,t,`%`)}}function It(e,a){if(e&1&&(Hc(0,`div`,0)(1,`span`,1),KD(2),Bc(),Hc(3,`span`,2),KD(4),Bc(),Hc(5,`span`,3),$p(6,`span`,4),lD(7,Pt,1,2,`i`,5,aD),Bc()()),e&2){let t=a.$implicit,n=vD();Vp(`aria-label`,n.t().chartLabel(t.name,t.label)),Bv(2),fh(t.name),Bv(2),fh(t.label),Bv(2),rh(`width`,t.width,`%`),Bv(),uD(t.dots)}}var Je=(()=>{class e{constructor(){this.t=v(de),this.rows=xP.required(),this.scaled=yw(()=>{let t=Math.max(...this.rows().flatMap(n=>[n.value,...[...n.samples].sort((r,i)=>r-i).slice(0,Math.ceil(n.samples.length*.95))]),Number.MIN_VALUE);return this.rows().map(n=>G$1(F({},n),{width:n.value/t*100,dots:n.samples.filter(r=>r<=t).map(r=>r/t*100)}))})}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-chart`]],inputs:{rows:[1,`rows`]},decls:2,vars:0,consts:[[`role`,`img`,1,`bc-row`],[1,`bc-name`],[1,`bc-value`],[1,`bc-track`],[1,`bc-bar`],[3,`left`]],template:function(n,r){n&1&&lD(0,It,9,5,`div`,0,St),n&2&&uD(r.scaled())},styles:[`[_nghost-%COMP%]{display:grid;gap:12px}.bc-row[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;font-size:.88rem}.bc-name[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading)}.bc-value[_ngcontent-%COMP%]{font:700 .88rem var(--%NS%font-mono);color:var(--%NS%heading)}.bc-track[_ngcontent-%COMP%]{position:relative;flex:0 0 100%;height:16px;border-bottom:1px solid var(--%NS%border)}.bc-bar[_ngcontent-%COMP%]{position:absolute;inset:2px auto 2px 0;min-width:2px;border-radius:0 4px 4px 0;background:var(--%NS%accent)}i[_ngcontent-%COMP%]{position:absolute;top:4px;width:8px;height:8px;margin-left:-4px;border:2px solid var(--%NS%surface);border-radius:50%;background:var(--%NS%accent-2);box-sizing:content-box;translate:0 -2px}`]})}}return e})();function pe(e,a){let t=0;for(let n=0;n<e.length;n++){let r=e[n];for(let i=0;i<a*20;i++)r=(r*1103515245+12345)%2147483648;t+=r%1e3}return t}function Ze(e){let a=new Map;return t=>{let n=a.get(t);if(n!==void 0)return n;let r=e(t);return a.set(t,r),r}}var me=class{constructor(a){this.capacity=a,this.map=new Map,this.hits=0,this.misses=0}get(a,t){let n=this.map.get(a);if(n!==void 0)return this.hits++,this.map.delete(a),this.map.set(a,n),n;this.misses++;let r=t(a);return this.map.set(a,r),this.map.size>this.capacity&&this.map.delete(this.map.keys().next().value),r}};function et(e,a){let t=0,n=e.length-1;for(;t<=n;){let r=t+n>>1;if(e[r]===a)return r;e[r]<a?t=r+1:n=r-1}return-1}function tt(e,a){for(let t=0;t<e.length;t++)if(e[t]===a)return t;return-1}function nt(e,a){let t;return{call:()=>{clearTimeout(t),t=setTimeout(e,a)},cancel:()=>clearTimeout(t)}}function at(e,a){let t=-1/0,n,r=()=>{t=performance.now(),n=void 0,e()};return{call:()=>{let i=a-(performance.now()-t);i<=0?(clearTimeout(n),r()):n??=setTimeout(r,i)},cancel:()=>clearTimeout(n)}}function rt(e,a,t,n,r=4){return{from:Math.max(0,Math.min(n,Math.floor(e/t)-r)),to:Math.min(n,Math.ceil((e+a)/t)+r)}}var Te=(e,a)=>a.id;function Ot(e,a){if(e&1&&(Hc(0,`div`,0)(1,`span`),KD(2),Bc(),Hc(3,`span`),KD(4),Bc(),Hc(5,`span`),KD(6),Bc()()),e&2){let t=a.$implicit;Bv(2),fh(t.id),Bv(2),fh(t.name),Bv(2),fh(t.value)}}function At(e,a){if(e&1&&(Hc(0,`div`,0)(1,`span`),KD(2),Bc(),Hc(3,`span`),KD(4),Bc(),Hc(5,`span`),KD(6),Bc()()),e&2){let t=a.$implicit;Bv(2),fh(t.id),Bv(2),fh(t.name),Bv(2),fh(t.value)}}var he=`[_nghost-%COMP%]{display:block}.bv-row[_ngcontent-%COMP%]{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--%NS%font-mono)}`;function Dt(e,a){if(e&1&&(Hc(0,`div`,0)(1,`span`),KD(2),Bc(),Hc(3,`span`),KD(4),Bc(),Hc(5,`span`),KD(6),Bc()()),e&2){let t=a.$implicit;Bv(2),fh(t.id),Bv(2),fh(t.name),Bv(2),fh(t.value)}}function Lt(e,a){if(e&1&&(Hc(0,`div`,0)(1,`span`),KD(2),Bc(),Hc(3,`span`),KD(4),Bc(),Hc(5,`span`),KD(6),Bc()()),e&2){let t=a.$implicit;Bv(2),fh(t.id),Bv(2),fh(t.name),Bv(2),fh(t.value)}}function Rt(e,a){e&1&&Bp(0,`app-bench-eager-child`)}function Ft(e,a){e&1&&Bp(0,`app-bench-onpush-child`)}var ue=28;var Nt=280;var ot=(()=>{class e{constructor(){this.rows=$o([])}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-full-list`]],decls:2,vars:0,consts:[[1,`bv-row`]],template:function(n,r){n&1&&lD(0,Ot,7,3,`div`,0,Te),n&2&&uD(r.rows())},styles:[he]})}}return e})();var it=(()=>{class e{constructor(){this.rowHeight=ue,this.rows=$o([]),this.scrollTop=$o(0),this.range=yw(()=>rt(this.scrollTop(),Nt,ue,this.rows().length)),this.visible=yw(()=>this.rows().slice(this.range().from,this.range().to))}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-virtual-list`]],decls:4,vars:4,consts:[[1,`bv-row`]],template:function(n,r){n&1&&(Hc(0,`div`)(1,`div`),lD(2,At,7,3,`div`,0,Te),Bc()()),n&2&&(rh(`height`,r.rows().length*r.rowHeight,`px`),Bv(),rh(`transform`,`translateY(`+r.range().from*r.rowHeight+`px)`),Bv(),uD(r.visible()))},styles:[he]})}}return e})();var st=(()=>{class e{constructor(){this.rows=$o([])}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-track-identity`]],decls:2,vars:0,consts:[[1,`bv-row`]],template:function(n,r){n&1&&lD(0,Dt,7,3,`div`,0,cD),n&2&&uD(r.rows())},styles:[he]})}}return e})();var ct=(()=>{class e{constructor(){this.rows=$o([])}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-track-id`]],decls:2,vars:0,consts:[[1,`bv-row`]],template:function(n,r){n&1&&lD(0,Lt,7,3,`div`,0,Te),n&2&&uD(r.rows())},styles:[he]})}}return e})();var fe={count:0};var lt=e=>{fe.count++;let a=e;for(let t=0;t<40;t++)a=(a*31+7)%9973;return a};var $t=(()=>{class e{compute(){return lt(1)}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-eager-child`]],decls:2,vars:1,template:function(n,r){n&1&&(Hc(0,`span`),KD(1),Bc()),n&2&&(Bv(),fh(r.compute()))},encapsulation:2,changeDetection:1})}}return e})();var qt=(()=>{class e{compute(){return lt(1)}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-onpush-child`]],decls:2,vars:1,template:function(n,r){n&1&&(Hc(0,`span`),KD(1),Bc()),n&2&&(Bv(),fh(r.compute()))},encapsulation:2})}}return e})();var dt=(()=>{class e{constructor(){this.items=$o([]),this.tick=$o(0)}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-eager-parent`]],decls:4,vars:1,template:function(n,r){n&1&&(Ei(0,`b`),KD(1),Vc(),lD(2,Rt,1,0,`app-bench-eager-child`,null,cD)),n&2&&(Bv(),fh(r.tick()),Bv(),uD(r.items()))},dependencies:[$t],encapsulation:2})}}return e})();var mt=(()=>{class e{constructor(){this.items=$o([]),this.tick=$o(0)}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-bench-onpush-parent`]],decls:4,vars:1,template:function(n,r){n&1&&(Ei(0,`b`),KD(1),Vc(),lD(2,Ft,1,0,`app-bench-onpush-child`,null,cD)),n&2&&(Bv(),fh(r.tick()),Bv(),uD(r.items()))},dependencies:[qt],encapsulation:2})}}return e})();function Me(e){if(!e.length)return{runs:0,total:0,mean:0,median:0,p95:0,min:0,max:0,variation:0};let a=[...e].sort((u,h)=>u-h),t=a.reduce((u,h)=>u+h,0),n=t/a.length,r=a.length>>1,i=a.length%2?a[r]:(a[r-1]+a[r])/2,s=Math.sqrt(a.reduce((u,h)=>u+(h-n)**2,0)/a.length);return{runs:a.length,total:t,mean:n,median:i,p95:g(a,95),min:a[0],max:a[a.length-1],variation:n?s/n*100:0}}var pt=(e,a)=>a>0?e*1e3/a:0;var Se=(e,a)=>e>0?(a-e)/e*100:null;function ut(e,a){return e.reduce((t,n)=>t+Math.max(0,Math.round(n/a)-1),0)}var Wt=4;var zt=5e4;var Pe=()=>new Promise(e=>setTimeout(e,0));var ht=e=>[...e].sort((a,t)=>a-t)[e.length>>1];function Vt(){if(typeof PerformanceObserver>`u`||!PerformanceObserver.supportedEntryTypes?.includes(`longtask`))return{stop:()=>null};let e=0,a=new PerformanceObserver(t=>e+=t.getEntries().length);return a.observe({type:`longtask`}),{stop:()=>(e+=a.takeRecords().length,a.disconnect(),e)}}function jt(){return new Promise(e=>{let a=[],t=0,n=setTimeout(()=>(cancelAnimationFrame(t),e(1e3/60)),400),r=i=>{if(a.push(i),a.length<8)return void(t=requestAnimationFrame(r));clearTimeout(n),e(Math.max(4,ht(a.slice(1).map((s,u)=>s-a[u]))))};t=requestAnimationFrame(r)})}function Bt(e){let a=[],t=0,n=requestAnimationFrame(function r(i){t&&a.push(i-t),t=i,n=requestAnimationFrame(r)});return{stop:()=>(cancelAnimationFrame(n),ut(a,e))}}function ft(e,a){return M(this,null,function*(){let{signal:t,warmup:n}=a,r=yield jt(),i=performance.now(),s=Vt(),u=Bt(r),h=e.variants.map(b=>({id:b.id,samples:[],extras:[],checksum:0})),_=e.variants.map(()=>1),P=(b,w)=>M(null,null,function*(){yield b.before?.();let k=0,y=performance.now();for(let O=0;O<w;O++){let Q=b.run();k=typeof Q==`number`?Q:yield Q}return{ms:(performance.now()-y)/w,value:k}}),z=!1;try{let b=n+a.repetitions;for(let w=0;w<b;w++){let k=w%2?[...e.variants.keys()].reverse():[...e.variants.keys()];for(let y of k){t.throwIfAborted();let O=e.variants[y],{ms:Q,value:kt}=yield P(O,_[y]);w<n?e.once||(_[y]=Math.min(zt,Math.max(1,Math.ceil(Wt/Math.max(1e-4,Q))))):(h[y].samples.push(Q),h[y].checksum=kt,O.extra&&h[y].extras.push(O.extra())),O.after?.(),a.onProgress?.((w*e.variants.length+k.indexOf(y)+1)/(b*e.variants.length)),yield Pe()}}t.throwIfAborted(),z=!0}finally{z||(s.stop(),u.stop()),e.dispose?.()}return{prep:e.prep,variants:h.map((b,w)=>({id:b.id,iterations:_[w],samples:b.samples,checksum:b.checksum,extra:Object.fromEntries(Object.keys(b.extras[0]??{}).map(k=>[k,ht(b.extras.map(y=>y[k]))]))})),operations:e.operations,warmup:n,longTasks:s.stop(),droppedFrames:u.stop(),elapsedMs:performance.now()-i,consistent:h.every(b=>b.checksum===h[0].checksum)}})}var De=[`array-map`,`array-set`,`search`,`workers`,`memo`,`virtual`,`track`,`events`,`cache`,`onpush`,`batch`,`dom`];var T=(e,a,t,n,r)=>({id:e,label:c(a,t),options:n,value:r});var U=(e,a)=>T(`records`,`Registros`,`Records`,e,a);var te=(e,a)=>T(`operations`,`Operações`,`Operations`,e,a);var gt=T(`complexity`,`Complexidade dos dados (1 número, 2 texto curto, 3 texto longo)`,`Data complexity (1 number, 2 short text, 3 long text)`,[1,2,3],2);var X=T(`repetitions`,`Repetições`,`Repetitions`,[5,10,20,40],10);var vt=(e,a)=>a===1?e:a===2?`k${e}`:`${`registro-`.repeat(8)}${e}`;function Ie(e){let a=c$1(42);return{all:Array.from({length:e.records},(r,i)=>vt(i,e.complexity)),wanted:Array.from({length:e.operations},(r,i)=>vt(Math.floor(a()*e.records)+(i%2?e.records:0),e.complexity))}}var Oe=(e,a,t)=>{let n=performance.now(),r=t();return a.push({id:e,ms:performance.now()-n}),r};function Ht(e,a){let t=c$1(a);for(let n=e.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[e[n],e[r]]=[e[r],e[n]]}return e}function ge(e){let a=e+1;for(let t=0;t<2e3;t++)a=a*48271%2147483647;return a%1e3}var Ae=(e,a=0)=>Array.from({length:e},(t,n)=>({id:n,name:`Item ${n}`,value:(n*37+a)%1e3}));var Ut=e=>e.querySelectorAll(`*`).length;function ve(e,a){let t=e.views.createComponent(a);return e.el.appendChild(t.location.nativeElement),t}var G=e=>e.offsetHeight;function xt(e,a,t,n,r){let i;return{id:e,before:()=>{i=ve(a,t),i.changeDetectorRef.detectChanges()},run:()=>(i.instance.rows.set(n),i.changeDetectorRef.detectChanges(),G(a.el),r?.(i),n.length),extra:()=>({nodes:Ut(a.el)}),after:()=>i.destroy()}}function bt(e,a,t,n){let r,i,s=0,u=0,h=P=>u+=P.reduce((z,b)=>z+[...b.addedNodes].filter(w=>w.nodeType===Node.ELEMENT_NODE).length,0),_=[];return{id:e,before:()=>{r=ve(a,t),r.instance.rows.set(Ae(n)),r.changeDetectorRef.detectChanges(),G(a.el);let P=Ae(n,++s);_=[...P.slice(1),P[0]],u=0,i=new MutationObserver(h),i.observe(r.location.nativeElement,{childList:!0})},run:()=>(r.instance.rows.set(_),r.changeDetectorRef.detectChanges(),G(a.el),n),extra:()=>(h(i.takeRecords()),{created:u}),after:()=>{i.disconnect(),r.destroy()}}}var Xt=()=>new Worker(new URL(`worker-FUAO4E6W.js`,import.meta.url),{type:`module`});var yt=(e,a,t)=>new Promise((n,r)=>{e.onmessage=({data:i})=>n(i),e.onerror=i=>r(new Error(i.message||`worker`)),t.addEventListener(`abort`,()=>r(t.reason),{once:!0}),e.postMessage(a,[a.values.buffer])});function Gt(n,r){return M(this,arguments,function*(e,a,t=Xt){let i=[],s=c$1(7),u=Float64Array.from({length:e.records},()=>Math.floor(s()*1e6)),h=e.workers,_=Math.ceil(u.length/h),P=Array.from({length:h},(k,y)=>u.slice(y*_,(y+1)*_)),z=performance.now(),b=Array.from({length:h},t),w=()=>b.forEach(k=>k.terminate());return a.addEventListener(`abort`,w,{once:!0}),yield Promise.all(b.map(k=>yt(k,{values:new Float64Array(1),complexity:1},a))),i.push({id:`spawn`,ms:performance.now()-z}),{prep:i,operations:u.length,once:!0,dispose:w,variants:[{id:`main`,run:()=>pe(u,e.complexity)},{id:`workers`,run:()=>M(null,null,function*(){let k=yield Promise.all(P.map((y,O)=>yt(b[O],{values:y,complexity:e.complexity},a)));return k.forEach((y,O)=>P[O]=y.values),k.reduce((y,O)=>y+O.sum,0)})}]}})}function Qt(e,a){let t={},n=0,r=null,i=()=>new Promise((u,h)=>{let _=new EventTarget,P=[`plain`,`debounce`,`throttle`].map(w=>{let k=t[w]={calls:0,last:0},y=()=>{k.calls++,k.last=performance.now()};return w===`plain`?{call:y,cancel:()=>{}}:w===`debounce`?nt(y,e.wait):at(y,e.wait)});for(let w of P)_.addEventListener(`input`,w.call);let z=0,b=setInterval(()=>{_.dispatchEvent(new Event(`input`)),n=performance.now(),!(++z<e.events)&&(clearInterval(b),setTimeout(u,e.wait+50))},e.interval);a.addEventListener(`abort`,()=>{clearInterval(b),P.forEach(w=>w.cancel()),h(a.reason)})}),s=u=>({id:u,run:()=>M(null,null,function*(){return yield r??=i(),e.events}),extra:()=>({calls:t[u].calls,delay:Math.max(0,t[u].last-n)})});return{prep:[],operations:e.events,once:!0,variants:[`plain`,`debounce`,`throttle`].map(s)}}function Kt(e){let a=c$1(3),t=Float64Array.from({length:e.records},()=>Math.floor(a()*1e6)),n=e.batch,r={sync:0,batched:0};return{prep:[],operations:t.length,once:!0,variants:[{id:`sync`,run:()=>{let i=performance.now(),s=pe(t,1);return r.sync=performance.now()-i,s},extra:()=>({longest:r.sync})},{id:`batched`,run:()=>M(null,null,function*(){let i=0;r.batched=0;for(let s=0;s<t.length;s+=n){let u=performance.now();i+=pe(t.subarray(s,s+n),1),r.batched=Math.max(r.batched,performance.now()-u),yield Pe()}return i}),extra:()=>({longest:r.batched})}]}}function Yt(e,a){let t=e.elements,n=i=>{let s=document.createElement(`div`);return s.textContent=`Item ${i}`,s},r=()=>a.el.replaceChildren();return{prep:[],operations:t,once:!0,dispose:r,variants:[{id:`single`,before:r,run:()=>{for(let i=0;i<t;i++)a.el.appendChild(n(i)),G(a.el);return a.el.childElementCount}},{id:`grouped`,before:r,run:()=>{let i=document.createDocumentFragment();for(let s=0;s<t;s++)i.appendChild(n(s));return a.el.appendChild(i),G(a.el),a.el.childElementCount}}]}}var x=(e,a,t)=>({id:e,name:c(a,t)});var ne={"array-map":{id:`array-map`,params:[U([100,1e3,1e4,5e4],1e4),te([10,100,500],100),gt,X],variants:[x(`array`,`Array.find`,`Array.find`),x(`map`,`Map.get`,`Map.get`)],primary:{key:`time`},setup:e=>{let a=[],{all:t,wanted:n}=Ie(e),r=t.map((s,u)=>({id:s,value:u})),i=Oe(`index`,a,()=>new Map(r.map(s=>[s.id,s])));return{prep:a,operations:n.length,variants:[{id:`array`,run:()=>n.reduce((s,u)=>s+(r.find(h=>h.id===u)?.value??1),0)},{id:`map`,run:()=>n.reduce((s,u)=>s+(i.get(u)?.value??1),0)}]}}},"array-set":{id:`array-set`,params:[U([100,1e3,1e4,5e4],1e4),te([10,100,500],100),gt,X],variants:[x(`array`,`Array.includes`,`Array.includes`),x(`set`,`Set.has`,`Set.has`)],primary:{key:`time`},setup:e=>{let a=[],{all:t,wanted:n}=Ie(e),r=Oe(`index`,a,()=>new Set(t));return{prep:a,operations:n.length,variants:[{id:`array`,run:()=>n.reduce((i,s)=>i+(t.includes(s)?1:0),0)},{id:`set`,run:()=>n.reduce((i,s)=>i+(r.has(s)?1:0),0)}]}}},search:{id:`search`,params:[U([100,1e3,1e4,1e5],1e4),te([10,100,500],100),X],variants:[x(`linear`,`Busca linear (sem ordenar)`,`Linear search (unsorted)`),x(`binary`,`Busca binária (ordenado)`,`Binary search (sorted)`)],primary:{key:`time`},setup:e=>{let a=[],{all:t,wanted:n}=Ie(G$1(F({},e),{complexity:1})),r=Ht(t,5),i=Oe(`sort`,a,()=>[...r].sort((s,u)=>s-u));return{prep:a,operations:n.length,variants:[{id:`linear`,run:()=>n.reduce((s,u)=>s+(tt(r,u)>=0?1:0),0)},{id:`binary`,run:()=>n.reduce((s,u)=>s+(et(i,u)>=0?1:0),0)}]}}},workers:{id:`workers`,params:[U([1e4,5e4,2e5],5e4),T(`complexity`,`Custo por item`,`Cost per item`,[1,5,10],5),T(`workers`,`Workers`,`Workers`,[2,4,8],4),X],variants:[x(`main`,`Thread principal`,`Main thread`),x(`workers`,`Web Workers`,`Web Workers`)],primary:{key:`time`},setup:(e,a,t)=>Gt(e,t)},memo:{id:`memo`,params:[te([100,500,2e3],500),T(`distinct`,`Argumentos distintos`,`Distinct arguments`,[1,10,50,500],50),X],variants:[x(`plain`,`Sem memoização`,`Without memoization`),x(`memo`,`Com memoização`,`With memoization`)],primary:{key:`time`},setup:e=>{let a=c$1(11),t=Array.from({length:e.operations},()=>Math.floor(a()*e.distinct));return{prep:[],operations:t.length,variants:[{id:`plain`,run:()=>t.reduce((n,r)=>n+ge(r),0)},{id:`memo`,run:()=>{let n=Ze(ge);return t.reduce((r,i)=>r+n(i),0)}}]}}},virtual:{id:`virtual`,usesStage:!0,params:[U([100,1e3,5e3,1e4],5e3),T(`repetitions`,`Repetições`,`Repetitions`,[5,10,20],5)],variants:[x(`full`,`Todas as linhas`,`All rows`),x(`virtual`,`Virtual Scroll`,`Virtual Scroll`)],primary:{key:`time`},setup:(e,a)=>{let t=Ae(e.records),n=Math.floor(t.length/2)*ue;return{prep:[],operations:t.length,once:!0,variants:[xt(`full`,a,ot,t,()=>{a.el.scrollTop=n,G(a.el)}),xt(`virtual`,a,it,t,r=>{a.el.scrollTop=n,r.instance.scrollTop.set(n),r.changeDetectorRef.detectChanges(),G(a.el)})]}}},track:{id:`track`,usesStage:!0,params:[U([100,500,1e3,2e3],1e3),T(`repetitions`,`Repetições`,`Repetitions`,[5,10,20],10)],variants:[x(`object`,`track linha (objeto novo)`,`track row (new object)`),x(`id`,`track linha.id`,`track row.id`)],primary:{key:`time`},setup:(e,a)=>({prep:[],operations:e.records,once:!0,variants:[bt(`object`,a,st,e.records),bt(`id`,a,ct,e.records)]})},events:{id:`events`,params:[T(`events`,`Eventos`,`Events`,[20,50,100],50),T(`interval`,`Intervalo entre eventos (ms)`,`Interval between events (ms)`,[10,20,30],20),T(`wait`,`Espera (ms)`,`Wait (ms)`,[50,100,200],100)],variants:[x(`plain`,`Sem controle`,`No control`),x(`debounce`,`Debounce`,`Debounce`),x(`throttle`,`Throttle`,`Throttle`)],primary:{key:`calls`},fixedRuns:{repetitions:1,warmup:0},setup:(e,a,t)=>Qt(e,t)},cache:{id:`cache`,params:[te([100,500,2e3],500),T(`distinct`,`Chaves distintas`,`Distinct keys`,[50,200,1e3],200),T(`capacity`,`Capacidade do cache`,`Cache capacity`,[10,50,200],50),X],variants:[x(`none`,`Sem cache`,`No cache`),x(`cache`,`Cache LRU`,`LRU cache`)],primary:{key:`time`},setup:e=>{let a=c$1(13),t=d(e.distinct),n=Array.from({length:e.operations},()=>t(a)),r=0;return{prep:[],operations:n.length,variants:[{id:`none`,run:()=>n.reduce((i,s)=>i+ge(s),0),extra:()=>({hits:0})},{id:`cache`,run:()=>{let i=new me(e.capacity),s=n.reduce((u,h)=>u+i.get(h,ge),0);return r=i.hits/n.length*100,s},extra:()=>({hits:r})}]}}},onpush:{id:`onpush`,usesStage:!0,params:[T(`children`,`Componentes filhos`,`Child components`,[50,200,500,1e3],500),X],variants:[x(`eager`,`Eager (verifica sempre)`,`Eager (always checks)`),x(`onpush`,`OnPush`,`OnPush`)],primary:{key:`time`},setup:(e,a)=>{let t=Array.from({length:e.children},(u,h)=>h),n=[ve(a,dt),ve(a,mt)];for(let u of n)u.instance.items.set(t),u.changeDetectorRef.detectChanges();let r=0,i=0,s=(u,h)=>({id:u,run:()=>(fe.count=0,h.instance.tick.set(++r),h.changeDetectorRef.detectChanges(),i=fe.count,t.length),extra:()=>({checks:i})});return{prep:[],operations:t.length,dispose:()=>n.forEach(u=>u.destroy()),variants:[s(`eager`,n[0]),s(`onpush`,n[1])]}}},batch:{id:`batch`,params:[U([1e5,3e5,1e6],3e5),T(`batch`,`Tamanho do lote`,`Batch size`,[5e3,2e4,5e4],2e4),T(`repetitions`,`Repetições`,`Repetitions`,[5,10],5)],variants:[x(`sync`,`De uma vez`,`All at once`),x(`batched`,`Em lotes`,`In batches`)],primary:{key:`longest`},setup:e=>Kt(e)},dom:{id:`dom`,usesStage:!0,params:[T(`elements`,`Elementos`,`Elements`,[100,500,1e3,2e3],500),T(`repetitions`,`Repetições`,`Repetitions`,[5,10,20],10)],variants:[x(`single`,`Um a um, lendo o layout`,`One by one, reading layout`),x(`grouped`,`Agrupado (DocumentFragment)`,`Grouped (DocumentFragment)`)],primary:{key:`time`},setup:(e,a)=>Yt(e,a)}};function xe(e,a){return Object.fromEntries(e.params.map(t=>[t.id,t.options.includes(a[t.id])?a[t.id]:t.value]))}var wt={"virtual-scroll":{file:`src/app/engineering-playground/labs/performance-lab/bench-views.component.ts`,code:`/** Virtual Scroll: um espa\xE7ador mant\xE9m a altura total, e s\xF3 as linhas vis\xEDveis existem no DOM */
@Component({
  selector: 'app-bench-virtual-list',
  template: \`
    <div [style.height.px]="rows().length * rowHeight">
      <div [style.transform]="'translateY(' + range().from * rowHeight + 'px)'">
        @for (r of visible(); track r.id) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}
      </div>
    </div>
  \`,
  styles: \`:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VirtualListComponent {
  readonly rowHeight = ROW_HEIGHT;
  readonly rows = signal<Row[]>([]);
  readonly scrollTop = signal(0);
  readonly range = computed(() => visibleRange(this.scrollTop(), VIEWPORT, ROW_HEIGHT, this.rows().length));
  readonly visible = computed(() => this.rows().slice(this.range().from, this.range().to));
}`},track:{file:`src/app/engineering-playground/labs/performance-lab/bench-views.component.ts`,code:`@Component({
  selector: 'app-bench-track-identity',
  template: \`@for (r of rows(); track r) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}\`,
  styles: \`:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Acompanha pelo objeto: se a API devolve objetos novos, tudo \xE9 recriado */
export class TrackObjectComponent {
  readonly rows = signal<Row[]>([]);
}

@Component({
  selector: 'app-bench-track-id',
  template: \`@for (r of rows(); track r.id) {<div class="bv-row"><span>{{ r.id }}</span><span>{{ r.name }}</span><span>{{ r.value }}</span></div>}\`,
  styles: \`:host{display:block}.bv-row{display:flex;justify-content:space-between;gap:8px;height:28px;padding:0 8px;font:13px/28px var(--font-mono)}\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Acompanha pelo id: os elementos existentes s\xE3o reaproveitados */
export class TrackIdComponent {
  readonly rows = signal<Row[]>([]);
}`},"change-detection":{file:`src/app/engineering-playground/labs/performance-lab/bench-views.component.ts`,code:`@Component({
  selector: 'app-bench-eager-child',
  template: \`<span>{{ compute() }}</span>\`,
  changeDetection: ChangeDetectionStrategy.Eager, // verificado em todo ciclo
})
export class EagerChildComponent {
  compute(): number {
    return work(1);
  }
}

@Component({
  selector: 'app-bench-onpush-child',
  template: \`<span>{{ compute() }}</span>\`,
  changeDetection: ChangeDetectionStrategy.OnPush, // s\xF3 quando uma entrada ou signal muda
})
export class OnPushChildComponent {
  compute(): number {
    return work(1);
  }
}`},workers:{file:`src/app/engineering-playground/labs/performance-lab/experiments.ts`,code:`const createWorker = (): Worker => new Worker(new URL('./perf.worker', import.meta.url), { type: 'module' });

const send = (worker: Worker, request: PerfRequest, signal: AbortSignal): Promise<PerfResponse> =>
  new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<PerfResponse>) => resolve(data);
    worker.onerror = (e) => reject(new Error(e.message || 'worker'));
    signal.addEventListener('abort', () => reject(signal.reason), { once: true }); // worker encerrado n\xE3o responde
    // O buffer \xE9 transferido, sem c\xF3pia: a thread principal perde o acesso at\xE9 a resposta
    worker.postMessage(request, [request.values.buffer]);
  });

export async function workerSetup(c: Config, signal: AbortSignal, factory: () => Worker = createWorker): Promise<Setup> {
  const prep: Setup['prep'] = [];
  const random = rng(7);
  const values = Float64Array.from({ length: c['records'] }, () => Math.floor(random() * 1e6));
  const n = c['workers'];
  const size = Math.ceil(values.length / n);
  const parts = Array.from({ length: n }, (_, i) => values.slice(i * size, (i + 1) * size));
  const t0 = performance.now();
  const pool = Array.from({ length: n }, factory);
  const dispose = () => pool.forEach((w) => w.terminate());
  signal.addEventListener('abort', dispose, { once: true });
  // Aguarda cada worker responder: carregar o script faz parte do custo de cria\xE7\xE3o
  await Promise.all(pool.map((w) => send(w, { values: new Float64Array(1), complexity: 1 }, signal)));
  prep.push({ id: 'spawn', ms: performance.now() - t0 });
  return {
    prep,
    operations: values.length,
    once: true,
    dispose,
    variants: [
      { id: 'main', run: () => crunch(values, c['complexity']) },
      {
        id: 'workers',
        run: async () => {
          const replies = await Promise.all(parts.map((part, i) => send(pool[i], { values: part, complexity: c['complexity'] }, signal)));
          replies.forEach((r, i) => (parts[i] = r.values));
          return replies.reduce((s, r) => s + r.sum, 0);
        },
      },
    ],
  };
}`},events:{file:`src/app/engineering-playground/labs/performance-lab/experiments.ts`,code:`/** Eventos reais em intervalos fixos; as tr\xEAs vers\xF5es recebem exatamente os mesmos */
function eventsSetup(c: Config, signal: AbortSignal): Setup {
  const counts: Record<string, { calls: number; last: number }> = {};
  let lastEvent = 0;
  let played: Promise<void> | null = null;

  const play = () =>
    new Promise<void>((resolve, reject) => {
      const target = new EventTarget();
      const handlers = (['plain', 'debounce', 'throttle'] as const).map((id) => {
        const state = (counts[id] = { calls: 0, last: 0 });
        const fn = () => {
          state.calls++;
          state.last = performance.now();
        };
        return id === 'plain' ? { call: fn, cancel: () => {} } : id === 'debounce' ? debounce(fn, c['wait']) : throttle(fn, c['wait']);
      });
      for (const h of handlers) target.addEventListener('input', h.call);
      let sent = 0;
      const timer = setInterval(() => {
        target.dispatchEvent(new Event('input'));
        lastEvent = performance.now();
        if (++sent < c['events']) return;
        clearInterval(timer);
        // Espera a \xFAltima execu\xE7\xE3o agendada
        setTimeout(resolve, c['wait'] + 50);
      }, c['interval']);
      signal.addEventListener('abort', () => {
        clearInterval(timer);
        handlers.forEach((h) => h.cancel());
        reject(signal.reason);
      });
    });

  const variant = (id: string): Variant => ({
    id,
    run: async () => {
      await (played ??= play());
      return c['events'];
    },
    extra: () => ({ calls: counts[id].calls, delay: Math.max(0, counts[id].last - lastEvent) }),
  });
  return { prep: [], operations: c['events'], once: true, variants: ['plain', 'debounce', 'throttle'].map(variant) };
}`},batching:{file:`src/app/engineering-playground/labs/performance-lab/experiments.ts`,code:`/** Mesma carga, de uma vez ou em lotes que devolvem o controle ao navegador */
function batchSetup(c: Config): Setup {
  const random = rng(3);
  const values = Float64Array.from({ length: c['records'] }, () => Math.floor(random() * 1e6));
  const size = c['batch'];
  const longest = { sync: 0, batched: 0 };
  return {
    prep: [],
    operations: values.length,
    once: true,
    variants: [
      {
        id: 'sync',
        run: () => {
          const t0 = performance.now();
          const sum = crunch(values, 1);
          longest.sync = performance.now() - t0;
          return sum;
        },
        extra: () => ({ longest: longest.sync }),
      },
      {
        id: 'batched',
        run: async () => {
          let sum = 0;
          longest.batched = 0;
          for (let from = 0; from < values.length; from += size) {
            const t0 = performance.now();
            sum += crunch(values.subarray(from, from + size), 1);
            longest.batched = Math.max(longest.batched, performance.now() - t0);
            await yieldToMain(); // a tela atualiza e os cliques s\xE3o atendidos
          }
          return sum;
        },
        extra: () => ({ longest: longest.batched }),
      },
    ],
  };
}`},dom:{file:`src/app/engineering-playground/labs/performance-lab/experiments.ts`,code:`/** Escrever e ler layout a cada item, ou montar tudo fora da p\xE1gina e inserir uma vez */
function domSetup(c: Config, stage: Stage): Setup {
  const n = c['elements'];
  const item = (i: number) => {
    const el = document.createElement('div');
    el.textContent = \`Item \${i}\`;
    return el;
  };
  const clear = () => stage.el.replaceChildren();
  return {
    prep: [],
    operations: n,
    once: true,
    dispose: clear,
    variants: [
      {
        id: 'single',
        before: clear,
        run: () => {
          for (let i = 0; i < n; i++) {
            stage.el.appendChild(item(i));
            flushLayout(stage.el); // leitura no meio das escritas: o layout \xE9 refeito a cada item
          }
          return stage.el.childElementCount;
        },
      },
      {
        id: 'grouped',
        before: clear,
        run: () => {
          const fragment = document.createDocumentFragment();
          for (let i = 0; i < n; i++) fragment.appendChild(item(i));
          stage.el.appendChild(fragment);
          flushLayout(stage.el);
          return stage.el.childElementCount;
        },
      },
    ],
  };
}`},"array-map":{file:`src/app/engineering-playground/labs/performance-lab/experiments.ts`,code:`setup: (c) => {
  const prep: Setup['prep'] = [];
  const { all, wanted } = keys(c);
  const records = all.map((id, value) => ({ id, value }));
  const index = timed('index', prep, () => new Map(records.map((r) => [r.id, r])));
  return {
    prep,
    operations: wanted.length,
    variants: [
      { id: 'array', run: () => wanted.reduce<number>((s, id) => s + (records.find((r) => r.id === id)?.value ?? 1), 0) },
      { id: 'map', run: () => wanted.reduce<number>((s, id) => s + (index.get(id)?.value ?? 1), 0) },
    ],
  };
},`},memoize:{file:`src/app/engineering-playground/labs/performance-lab/perf.core.ts`,code:`export function memoize<A, R>(fn: (arg: A) => R): (arg: A) => R {
  const cache = new Map<A, R>();
  return (arg) => {
    const hit = cache.get(arg);
    if (hit !== undefined) return hit;
    const value = fn(arg);
    cache.set(arg, value);
    return value;
  };
}`},lru:{file:`src/app/engineering-playground/labs/performance-lab/perf.core.ts`,code:`/** Cache com limite: ao encher, descarta o item usado h\xE1 mais tempo */
export class BoundedCache<K, V> {
  private readonly map = new Map<K, V>();
  hits = 0;
  misses = 0;

  constructor(private readonly capacity: number) {}

  get(key: K, load: (key: K) => V): V {
    const found = this.map.get(key);
    if (found !== undefined) {
      this.hits++;
      this.map.delete(key);
      this.map.set(key, found); // volta para o fim: usado agora
      return found;
    }
    this.misses++;
    const value = load(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value!);
    return value;
  }
}`},binary:{file:`src/app/engineering-playground/labs/performance-lab/perf.core.ts`,code:`export function binarySearch<T>(sorted: readonly T[], target: T): number {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`},"debounce-throttle":{file:`src/app/engineering-playground/labs/performance-lab/perf.core.ts`,code:`export interface Limited {
  call: () => void;
  cancel: () => void;
}

/** Executa s\xF3 depois de \`wait\` ms sem novos eventos (busca enquanto digita) */
export function debounce(fn: () => void, wait: number): Limited {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    call: () => {
      clearTimeout(timer);
      timer = setTimeout(fn, wait);
    },
    cancel: () => clearTimeout(timer),
  };
}

/** Executa no m\xE1ximo uma vez a cada \`wait\` ms, com a \xFAltima chamada garantida (rolagem, arrastar) */
export function throttle(fn: () => void, wait: number): Limited {
  let last = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fire = () => {
    last = performance.now();
    timer = undefined;
    fn();
  };
  return {
    call: () => {
      const rest = wait - (performance.now() - last);
      if (rest <= 0) {
        clearTimeout(timer);
        fire();
      } else timer ??= setTimeout(fire, rest);
    },
    cancel: () => clearTimeout(timer),
  };
}`},runner:{file:`src/app/engineering-playground/labs/performance-lab/runner.ts`,code:`/**
 * Executa as vers\xF5es alternadas, repeti\xE7\xE3o a repeti\xE7\xE3o: se o dispositivo esquentar ou ficar
 * ocupado, o efeito atinge todas. As primeiras rodadas aquecem o compilador JIT e s\xE3o descartadas.
 */
export async function runBenchmark(setup: Setup, options: RunOptions): Promise<BenchResult> {
  const { signal, warmup } = options;
  const interval = await frameInterval();
  const started = performance.now();
  const longTasks = watchLongTasks();
  const frames = watchFrames(interval);
  const results = setup.variants.map((v) => ({ id: v.id, samples: [] as number[], extras: [] as Record<string, number>[], checksum: 0 }));
  const iterations = setup.variants.map(() => 1);

  const sample = async (v: Variant, times: number): Promise<{ ms: number; value: number }> => {
    await v.before?.();
    let value = 0;
    const t0 = performance.now();
    for (let i = 0; i < times; i++) {
      const out = v.run();
      value = typeof out === 'number' ? out : await out;
    }
    return { ms: (performance.now() - t0) / times, value };
  };

  let completed = false;
  try {
    const rounds = warmup + options.repetitions;
    for (let round = 0; round < rounds; round++) {
      const order = round % 2 ? [...setup.variants.keys()].reverse() : [...setup.variants.keys()];
      for (const i of order) {
        signal.throwIfAborted();
        const v = setup.variants[i];
        const { ms, value } = await sample(v, iterations[i]);
        if (round < warmup) {
          // Durante o aquecimento, calibra quantas execu\xE7\xF5es somam um tempo mensur\xE1vel
          if (!setup.once) iterations[i] = Math.min(MAX_ITERATIONS, Math.max(1, Math.ceil(MIN_SAMPLE_MS / Math.max(0.0001, ms))));
        } else {
          results[i].samples.push(ms);
          results[i].checksum = value;
          if (v.extra) results[i].extras.push(v.extra());
        }
        v.after?.();
        options.onProgress?.((round * setup.variants.length + order.indexOf(i) + 1) / (rounds * setup.variants.length));
        await yieldToMain();
      }
    }
    signal.throwIfAborted();
    completed = true;
  } finally {
    if (!completed) {
      longTasks.stop();
      frames.stop();
    }
    setup.dispose?.();
  }
  return {
    prep: setup.prep,
    variants: results.map((r, i) => ({ id: r.id, iterations: iterations[i], samples: r.samples, checksum: r.checksum, extra: Object.fromEntries(Object.keys(r.extras[0] ?? {}).map((k) => [k, median(r.extras.map((e) => e[k]))])) })),
    operations: setup.operations,
    warmup,
    longTasks: longTasks.stop(),
    droppedFrames: frames.stop(),
    elapsedMs: performance.now() - started,
    consistent: results.every((r) => r.checksum === results[0].checksum),
  };
}`},stats:{file:`src/app/engineering-playground/labs/performance-lab/stats.ts`,code:`/** Resumo das amostras (ms). A mediana \xE9 o n\xFAmero principal: resiste a pausas isoladas */
export function summarize(samples: readonly number[]): Stats {
  if (!samples.length) return { runs: 0, total: 0, mean: 0, median: 0, p95: 0, min: 0, max: 0, variation: 0 };
  const sorted = [...samples].sort((a, b) => a - b);
  const total = sorted.reduce((s, x) => s + x, 0);
  const mean = total / sorted.length;
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const deviation = Math.sqrt(sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / sorted.length);
  return { runs: sorted.length, total, mean, median, p95: percentile(sorted, 95), min: sorted[0], max: sorted[sorted.length - 1], variation: mean ? (deviation / mean) * 100 : 0 };
}

export const opsPerSecond = (operations: number, medianMs: number): number => (medianMs > 0 ? (operations * 1000) / medianMs : 0);

/** Diferen\xE7a percentual de \`value\` em rela\xE7\xE3o \xE0 base (negativo = menor) */
export const difference = (base: number, value: number): number | null => (base > 0 ? ((value - base) / base) * 100 : null);`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
 * Reprodutor de passos: aplica, no ritmo escolhido, os passos j\xE1 calculados por um algoritmo real.
 * Executar, pausar, continuar, avan\xE7ar um passo, reiniciar e velocidade. O tempo de anima\xE7\xE3o \xE9
 * medido \xE0 parte (s\xF3 enquanto toca), separado do tempo do algoritmo.
 */
export class StepPlayer {
  readonly index = signal(0);
  readonly total = signal(0);
  readonly playing = signal(false);
  /** Passos por segundo */
  readonly speed = signal(30);
  readonly animationMs = signal(0);
  readonly done = computed(() => this.total() > 0 && this.index() >= this.total());
  readonly started = computed(() => this.index() > 0);

  private frame = 0;
  private last = 0;
  private carry = 0;

  constructor(
    /** Aplica o passo de n\xFAmero i (0-based) */
    private readonly apply: (i: number) => void,
    destroyRef: DestroyRef,
    private readonly onFinish: () => void = () => {},
  ) {
    destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Novo conjunto de passos (o estado visual deve ser restaurado por quem chama) */
  load(total: number): void {
    this.pause();
    this.total.set(total);
    this.index.set(0);
    this.animationMs.set(0);
    this.carry = 0;
  }

  play(): void {
    if (this.playing() || this.done()) return;
    if (prefersReducedMotion()) return this.finish();
    this.playing.set(true);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - this.last, 250);
      this.last = now;
      this.animationMs.update((ms) => ms + dt);
      this.carry += (dt * this.speed()) / 1000;
      while (this.carry >= 1 && this.index() < this.total()) {
        this.carry--;
        this.step();
      }
      if (this.done()) {
        this.playing.set(false);
        this.onFinish();
        return;
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }

  /** Avan\xE7a um passo (pausa a reprodu\xE7\xE3o) */
  stepOnce(): void {
    this.pause();
    this.step();
    if (this.done()) this.onFinish();
  }

  /** Aplica todos os passos restantes de uma vez */
  finish(): void {
    this.pause();
    while (this.index() < this.total()) this.step();
    this.onFinish();
  }

  private step(): void {
    const i = this.index();
    if (i >= this.total()) return;
    this.apply(i);
    this.index.set(i + 1);
  }
}`}};var _t=[`stage`];var D=(e,a)=>a.id;var Jt=(e,a)=>a[0];var Zt=(e,a)=>a.at;function en(e,a){if(e&1){let t=mD();Ei(0,`button`,24),zp(`click`,function(){let r=cu(t).$implicit,i=vD();return lu(i.select(r))}),KD(1),Vc()}if(e&2){let t=a.$implicit,n=vD();oh(`lab-on`,t===n.id()),Vp(`aria-pressed`,t===n.id()),Bv(),fh(n.i18n.t(n.info[t].name))}}function tn(e,a){if(e&1&&(Ei(0,`option`,26),KD(1),Vc()),e&2){let t=a.$implicit,n=vD().$implicit,r=vD();Hp(`value`,t)(`selected`,t===r.config()[n.id]),Bv(),fh(r.num(t,0))}}function nn(e,a){if(e&1){let t=mD();Ei(0,`label`,11),KD(1),Ei(2,`select`,25),zp(`change`,function(r){let i=cu(t).$implicit,s=vD();return lu(s.setParam(i.id,r.target.value))}),lD(3,tn,2,3,`option`,26,cD),Vc()()}if(e&2){let t=a.$implicit,n=vD();Bv(),Wc(``,n.i18n.t(t.label),` `),Bv(),Hp(`disabled`,n.status()===`running`),Bv(),uD(t.options)}}function an(e,a){if(e&1&&Bp(0,`progress`,14),e&2){let t=vD(),n=aw(0);Hp(`value`,t.progress()),Vp(`aria-label`,n.running)}}function rn(e,a){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.failed)}}function on(e,a){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.noWorkers)}}function sn(e,a){if(e&1&&(Ei(0,`p`),KD(1),Vc()),e&2){let t=a.$implicit;BD(t.ok?`lab-ok`:`lab-note pf-neutral`),Bv(),fh(t.text)}}function cn(e,a){if(e&1&&(Ei(0,`th`,33),KD(1),Vc()),e&2){let t=a.$implicit;Bv(),fh(t.name)}}function ln(e,a){if(e&1&&(Ei(0,`td`)(1,`strong`),KD(2),Vc()()),e&2){let t=a.$implicit,n=vD(2);Bv(2),fh(n.percent(t.diff))}}function dn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD().$index,r=vD(2);Bv(),fh(r.num(t.extra[n][1],1))}}function mn(e,a){if(e&1&&(Ei(0,`tr`)(1,`th`,34),KD(2),Vc(),lD(3,dn,2,1,`td`,null,D),Vc()),e&2){let t=a.$implicit,n=vD(2),r=aw(0);Bv(2),fh(r.extras[t[0]]),Bv(),uD(n.rows())}}function pn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.time(t.stats.median))}}function un(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.time(t.stats.mean))}}function hn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.time(t.stats.p95))}}function fn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.time(t.stats.total*t.iterations))}}function gn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.num(t.iterations,0))}}function vn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),fh(n.num(t.ops,0))}}function xn(e,a){if(e&1&&(Ei(0,`td`),KD(1),Vc()),e&2){let t=a.$implicit,n=vD(3);Bv(),Wc(`±`,n.num(t.stats.variation,1),`%`)}}function bn(e,a){if(e&1&&(Ei(0,`tr`)(1,`th`,34),KD(2),Vc(),lD(3,pn,2,1,`td`,null,D),Vc(),Ei(5,`tr`)(6,`th`,34),KD(7),Vc(),lD(8,un,2,1,`td`,null,D),Vc(),Ei(10,`tr`)(11,`th`,34),KD(12),Vc(),lD(13,hn,2,1,`td`,null,D),Vc(),Ei(15,`tr`)(16,`th`,34),KD(17),Vc(),lD(18,fn,2,1,`td`,null,D),Vc(),Ei(20,`tr`)(21,`th`,34),KD(22),Vc(),lD(23,gn,2,1,`td`,null,D),Vc(),Ei(25,`tr`)(26,`th`,34),KD(27),Vc(),lD(28,vn,2,1,`td`,null,D),Vc(),Ei(30,`tr`)(31,`th`,34),KD(32),Vc(),lD(33,xn,2,1,`td`,null,D),Vc()),e&2){let t=vD(2),n=aw(0);Bv(2),fh(n.median),Bv(),uD(t.rows()),Bv(4),fh(n.mean),Bv(),uD(t.rows()),Bv(4),fh(n.p95),Bv(),uD(t.rows()),Bv(4),fh(n.total),Bv(),uD(t.rows()),Bv(4),fh(n.perSample),Bv(),uD(t.rows()),Bv(4),fh(n.ops),Bv(),uD(t.rows()),Bv(4),fh(n.variation),Bv(),uD(t.rows())}}function yn(e,a){if(e&1&&(Ei(0,`div`)(1,`dt`),KD(2),Vc(),Ei(3,`dd`),KD(4),Vc()()),e&2){let t=a.$implicit,n=vD(3),r=aw(0);Bv(2),fh(r.prepNames[t.id]),Bv(2),fh(n.time(t.ms))}}function wn(e,a){if(e&1&&(Ei(0,`h3`,29),KD(1),Vc(),Ei(2,`dl`,35),lD(3,yn,5,2,`div`,null,D),Vc()),e&2){let t=vD();vD();let n=aw(0);Bv(),fh(n.prep),Bv(2),uD(t.prep)}}function _n(e,a){if(e&1&&(Ei(0,`p`,17),KD(1),Vc()),e&2){let t=vD(),n=vD(),r=aw(0);Bv(),fh(r.samples(n.rows()[0].stats.runs,t.warmup))}}function Cn(e,a){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD(2);let t=aw(0);Bv(),fh(t.noisy)}}function En(e,a){if(e&1&&(Ei(0,`div`,27),lD(1,sn,2,3,`p`,28,aD),Vc(),Ei(3,`h3`,29),KD(4),Vc(),Bp(5,`app-bench-chart`,30),Ei(6,`div`,31)(7,`table`,32)(8,`thead`)(9,`tr`)(10,`th`,33),KD(11),Vc(),lD(12,cn,2,1,`th`,33,D),Vc()(),Ei(14,`tbody`)(15,`tr`)(16,`th`,34),KD(17),Vc(),lD(18,ln,3,1,`td`,null,D),Vc(),lD(20,mn,5,1,`tr`,null,Jt),oD(22,bn,35,7),Vc()()(),oD(23,wn,5,1),Ei(24,`dl`,35)(25,`div`)(26,`dt`),KD(27),Vc(),Ei(28,`dd`),KD(29),Vc()(),Ei(30,`div`)(31,`dt`),KD(32),Vc(),Ei(33,`dd`),KD(34),Vc()(),Ei(35,`div`)(36,`dt`),KD(37),Vc(),Ei(38,`dd`),KD(39),Vc()(),Ei(40,`div`)(41,`dt`),KD(42),Vc(),Ei(43,`dd`),KD(44),Vc()()(),oD(45,_n,2,1,`p`,17),Ei(46,`p`),KD(47),Vc(),oD(48,Cn,2,1,`p`,16),Ei(49,`p`,17)(50,`strong`),KD(51),Vc(),KD(52),Vc()),e&2){let t=a,n=vD(),r=aw(0),i=aw(1);Bv(),uD(n.verdict()),Bv(3),fh(n.isTime()?r.chart:r.extras[i.primary.key]),Bv(),Hp(`rows`,n.chart()),Bv(),Vp(`aria-label`,r.result),Bv(5),fh(r.version),Bv(),uD(n.rows()),Bv(5),fh(r.diff),Bv(),uD(n.rows()),Bv(2),uD(n.rows()[0].extra),Bv(2),sD(n.id()!==`events`?22:-1),Bv(),sD(t.prep.length?23:-1),Bv(4),fh(r.operations),Bv(2),fh(n.num(t.operations,0)),Bv(3),fh(r.longTasks),Bv(2),fh(t.longTasks??r.unavailable),Bv(3),fh(r.frames),Bv(2),fh(t.droppedFrames),Bv(3),fh(r.elapsed),Bv(2),Wc(``,n.num(t.elapsedMs/1e3,1),` s`),Bv(),sD(n.id()!==`events`?45:-1),Bv(),BD(t.consistent?`lab-note`:`lab-error`),Bv(),fh(t.consistent?r.consistent:r.inconsistent),Bv(),sD(n.noisy()?48:-1),Bv(3),fh(r.disclaimer),Bv(),Wc(` `,r.memory)}}function kn(e,a){if(e&1&&(Ei(0,`p`,17),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.empty)}}function Tn(e,a){if(e&1&&(Ei(0,`span`,36)(1,`span`),KD(2),Vc(),Ei(3,`strong`),KD(4),Vc()()),e&2){let t=a.$implicit,n=a.$index,r=vD().$implicit,i=vD(2);Bv(2),fh(i.i18n.t(t.name)),Bv(2),fh(i.primaryLabel(r.values[n]))}}function Mn(e,a){if(e&1&&(Ei(0,`li`)(1,`span`,17),KD(2),Vc(),lD(3,Tn,5,2,`span`,36,D),Vc()),e&2){let t=a.$implicit,n=vD(2),r=aw(1);Bv(2),ph(``,n.when(t.at),` · `,n.configText(t.config)),Bv(),uD(r.variants)}}function Sn(e,a){if(e&1&&(Ei(0,`ol`,20),lD(1,Mn,5,2,`li`,null,Zt),Vc()),e&2){let t=vD();Bv(),uD(t.past())}}function Pn(e,a){if(e&1&&(Ei(0,`p`,17),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.noHistory)}}function In(e,a){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.notSaved)}}function On(e,a){if(e&1){let t=mD();Ei(0,`button`,24),zp(`click`,function(){cu(t);let r=vD();return lu(r.clearHistory())}),KD(1),Vc()}if(e&2){vD();let t=aw(0);Bv(),fh(t.clear)}}var J=`performance`;var Ct=60;var An=3;var Et=e=>v$1(e)&&Object.values(e).every(a=>Number.isFinite(a));var Dn=e=>v$1(e)&&S(De)(e.experiment)&&Number.isFinite(e.at)&&Et(e.config)&&Array.isArray(e.values)&&e.values.length===ne[e.experiment].variants.length&&e.values.every(a=>Number.isFinite(a));var ka=(()=>{class e{constructor(){this.i18n=D$1(E),this.storage=D$1(g$1),this.destroyRef=D$1(Ce),this.stageEl=RP(`stage`,{read:Mr}),this.stageViews=RP(`stage`,{read:xi}),this.t=v(de),this.guide=Ke,this.experiments=De,this.info=le,this.snippets=wt,this.id=$o(`array-map`),this.experiment=yw(()=>ne[this.id()]),this.config=$o(xe(ne[`array-map`],{})),this.status=$o(`idle`),this.progress=$o(0),this.result=$o(null),this.history=$o(this.storage.read(J,`history`,I(Dn,Ct),[])),this.saveFailed=$o(!1),this.needsWorkers=yw(()=>this.id()===`workers`&&typeof Worker>`u`),this.control=null,this.codeRefs=yw(()=>[{id:le[this.id()].snippet,title:le[this.id()].name}]),this.engineRefs=[{id:`runner`,title:c(`Executor: alternância, aquecimento e calibração`,`Runner: alternation, warm-up and calibration`)},{id:`stats`,title:c(`Estatísticas`,`Statistics`)}],this.rows=yw(()=>{let t=this.result();if(!t)return[];let n=this.experiment().primary.key,r=this.experiment().variants,i=t.variants.map(s=>({v:s,stats:Me(s.samples),primary:n===`time`?Me(s.samples).median:s.extra[n]}));return i.map(({v:s,stats:u,primary:h},_)=>({id:s.id,name:this.i18n.t(r[_].name),stats:u,primary:h,iterations:s.iterations,extra:Object.entries(s.extra),samples:s.samples,ops:pt(t.operations,u.median),diff:_?Se(i[0].primary,h):null}))}),this.isTime=yw(()=>this.experiment().primary.key===`time`),this.chart=yw(()=>this.rows().map(t=>({name:t.name,value:t.primary,label:this.primaryLabel(t.primary),samples:this.isTime()?t.samples:[]}))),this.noisy=yw(()=>this.isTime()&&this.rows().some(t=>t.stats.variation>30)),this.verdict=yw(()=>{let t=this.rows();if(t.length<2)return null;let n=this.t();if(!this.isTime())return t.slice(1).map(_=>{let P=Se(t[0].primary,_.primary);return P!==null&&P<-1?{ok:!0,text:n.fewer(_.name,this.num(-P,0))}:{ok:!1,text:n.more(_.name)}});let[r,i]=t,[s,u]=r.primary<=i.primary?[r,i]:[i,r],h=s.primary>0?u.primary/s.primary:1;return[h<1.1?{ok:!1,text:n.same}:{ok:s===i,text:n.faster(s.name,this.num(h,h<10?1:0))}]}),this.past=yw(()=>this.history().filter(t=>t.experiment===this.id()).slice(0,8)),this.quick=new $({title:c(`Array × Map em 10 mil registros`,`Array vs. Map with 10 thousand records`),intro:c(`Uma medição real no seu dispositivo: 100 buscas por id em cada estrutura.`,`A real measurement on your device: 100 lookups by id in each structure.`),steps:[{text:c(`Os dois recebem os mesmos 10 mil registros e as mesmas 100 buscas.`,`Both receive the same 10 thousand records and the same 100 lookups.`),run:()=>this.select(`array-map`,!1),hot:`setup`,ms:6500},{text:c(`Medindo agora: as primeiras rodadas são descartadas, e as versões se alternam.`,`Measuring now: the first rounds are discarded, and the versions alternate.`),run:()=>this.run(!1),hot:`result`,ms:6e3},{text:c(`Barras: a mediana de cada versão. Pontos: cada amostra medida.`,`Bars: the median of each version. Dots: each measured sample.`),hot:`result`,ms:8e3},{text:c(`Montar o Map também custa: o tempo aparece em Preparo, fora da comparação.`,`Building the Map has a cost too: the time shows under Preparation, outside the comparison.`),hot:`result`,ms:8e3}],conclusion:c(`O array é percorrido item a item; o Map calcula o hash e vai direto. A diferença cresce com os dados: experimente 100 registros e compare.`,`The array is walked item by item; the Map computes the hash and goes straight there. The gap grows with the data: try 100 records and compare.`)},this.destroyRef,()=>this.cancel()),this.destroyRef.onDestroy(()=>this.cancel())}select(t,n=!0){this.cancel(),this.id.set(t);let r=n?this.storage.read(J,`config:${t}`,Et,{}):{};this.config.set(xe(ne[t],r)),this.clearResult()}setParam(t,n){this.config.set(xe(this.experiment(),G$1(F({},this.config()),{[t]:Number(n)}))),this.storage.write(J,`config:${this.id()}`,this.config()),this.clearResult()}restore(){this.storage.remove(J,`config:${this.id()}`),this.select(this.id(),!1)}clearResult(){this.result.set(null),this.status.set(`idle`),this.progress.set(0)}cancel(){this.control?.abort()}run(t=!0){return M(this,null,function*(){if(this.status()===`running`||this.needsWorkers())return;let n=this.control=new AbortController,r=this.experiment(),i=this.config();this.result.set(null),this.progress.set(0),this.status.set(`running`);try{let s=yield r.setup(i,this.stage(),n.signal),u=r.fixedRuns??{repetitions:i.repetitions,warmup:An},h=yield ft(s,G$1(F({},u),{signal:n.signal,onProgress:_=>this.control===n&&this.progress.set(_)}));if(n.signal.aborted)return;this.result.set(h),this.status.set(`idle`),t&&this.remember(r.id,i)}catch(s){this.control===n&&this.status()===`running`&&this.status.set(n.signal.aborted?`cancelled`:`failed`)}})}stage(){let t=this.stageEl()?.nativeElement,n=this.stageViews();return!t||!n?null:(t.replaceChildren(),t.scrollTop=0,{el:t,views:n})}remember(t,n){this.history.update(r=>[{experiment:t,at:Date.now(),config:n,values:this.rows().map(i=>i.primary)},...r].slice(0,Ct)),this.saveFailed.set(!this.storage.write(J,`history`,this.history()))}clearHistory(){this.history.set([]),this.storage.remove(J,`history`)}num(t,n=2){return t.toLocaleString(this.i18n.lang(),{maximumFractionDigits:n})}time(t){return t>0&&t<.1?`${this.num(t*1e3,2)} \xB5s`:`${this.num(t,t<10?2:1)} ms`}primaryLabel(t){let n=this.experiment().primary.key;return n===`time`||n===`longest`?this.time(t):this.num(t,0)}percent(t){return t===null?this.t().base:`${t>0?`+`:``}${this.num(t,1)}%`}when(t){return new Intl.DateTimeFormat(this.i18n.lang(),{dateStyle:`short`,timeStyle:`short`}).format(t)}configText(t){return this.experiment().params.map(n=>this.num(t[n.id]??n.value,0)).join(` · `)}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-performance-lab`]],viewQuery:function(n,r){n&1&&Jp(r.stageEl,_t,5,Mr)(r.stageViews,_t,5,xi),n&2&&bD(2)},decls:63,vars:44,consts:[[`stage`,``],[`lab`,`performance`,3,`guide`,`code`,`snippets`],[3,`demo`],[1,`lab-layout`],[1,`pf-main`],[1,`lab-panel`],[1,`lab-h`],[`role`,`group`,1,`pf-chips`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`lab-on`],[1,`pf-lead`],[1,`lab-row`],[1,`lab-field`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`max`,`1`,3,`value`],[`role`,`status`,1,`lab-note`],[1,`lab-error`],[1,`lab-note`],[`tabindex`,`0`,`role`,`region`,1,`pf-stage`],[1,`pf-info`],[1,`pf-history`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[1,`lab-details`,`pf-code`],[3,`refs`,`snippets`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[3,`change`,`disabled`],[3,`value`,`selected`],[`aria-live`,`polite`],[3,`class`],[1,`lab-sub`],[3,`rows`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`],[1,`lab-table`],[`scope`,`col`],[`scope`,`row`],[1,`lab-stats`],[1,`pf-line`]],template:function(n,r){if(n&1&&(Dh(0)(1),Ei(2,`app-lab-page`,1),Bp(3,`app-quick-demo`,2),Ei(4,`div`,3)(5,`div`,4)(6,`section`,5)(7,`h2`,6),KD(8),Vc(),Ei(9,`div`,7),lD(10,en,2,4,`button`,8,cD),Vc(),Ei(12,`p`,9),KD(13),Vc(),Ei(14,`div`,10),lD(15,nn,5,2,`label`,11,D),Vc(),Ei(17,`div`,10)(18,`button`,12),zp(`click`,function(){return r.status()===`running`?r.cancel():r.run()}),KD(19),Vc(),Ei(20,`button`,13),zp(`click`,function(){return r.restore()}),KD(21),Vc()(),oD(22,an,1,2,`progress`,14),Ei(23,`p`,15),KD(24),Vc(),oD(25,rn,2,1,`p`,16),oD(26,on,2,1,`p`,16),Vc(),Ei(27,`section`,5)(28,`h2`,6),KD(29),Vc(),oD(30,En,53,22)(31,kn,2,1,`p`,17),Vc(),Ei(32,`section`,5)(33,`h2`,6),KD(34),Vc(),Ei(35,`p`,17),KD(36),Vc(),Bp(37,`div`,18,0),Vc()(),Ei(39,`aside`,5)(40,`h2`,6),KD(41),Vc(),Ei(42,`dl`,19)(43,`div`)(44,`dt`),KD(45),Vc(),Ei(46,`dd`),KD(47),Vc()(),Ei(48,`div`)(49,`dt`),KD(50),Vc(),Ei(51,`dd`),KD(52),Vc()()(),Ei(53,`h2`,6),KD(54),Vc(),oD(55,Sn,3,0,`ol`,20)(56,Pn,2,1,`p`,17),oD(57,In,2,1,`p`,16),oD(58,On,2,1,`button`,21),Vc()(),Ei(59,`details`,22)(60,`summary`),KD(61),Vc(),Bp(62,`app-lab-code`,23),Vc()()),n&2){let i,s=sw(r.t());Bv();let u=sw(r.experiment()),h=r.info[r.id()];Bv(),Hp(`guide`,r.guide)(`code`,r.engineRefs)(`snippets`,r.snippets),Bv(),Hp(`demo`,r.quick),Bv(3),oh(`lab-hot`,r.quick.hot()===`setup`),Vp(`aria-label`,s.experiments),Bv(2),fh(s.experiments),Bv(),Vp(`aria-label`,s.experiments),Bv(),uD(r.experiments),Bv(3),fh(r.i18n.t(h.what)),Bv(2),uD(u.params),Bv(3),Hp(`disabled`,r.needsWorkers()),Bv(),fh(r.status()===`running`?s.cancel:s.run),Bv(),Hp(`disabled`,r.status()===`running`),Bv(),fh(s.defaults),Bv(),sD(r.status()===`running`?22:-1),Bv(2),fh(r.status()===`running`?s.running+`…`:r.status()===`cancelled`?s.cancelled:``),Bv(),sD(r.status()===`failed`?25:-1),Bv(),sD(r.needsWorkers()?26:-1),Bv(),oh(`lab-hot`,r.quick.hot()===`result`),Vp(`aria-label`,s.result),Bv(2),fh(s.result),Bv(),sD((i=r.result())?30:31,i),Bv(2),oh(`pf-hidden`,!u.usesStage),Vp(`aria-label`,s.stage),Bv(2),fh(s.stage),Bv(2),fh(s.stageNote),Bv(),Vp(`aria-label`,s.stage),Bv(2),Vp(`aria-label`,s.about),Bv(2),fh(s.about),Bv(4),fh(s.why),Bv(2),fh(r.i18n.t(h.why)),Bv(3),fh(s.when),Bv(2),fh(r.i18n.t(h.when)),Bv(2),fh(s.history),Bv(),sD(r.past().length?55:56),Bv(2),sD(r.saveFailed()?57:-1),Bv(),sD(r.history().length?58:-1),Bv(3),fh(s.code),Bv(),Hp(`refs`,r.codeRefs())(`snippets`,r.snippets)}},dependencies:[de$1,T$1,at$1,Je],styles:[`.pf-main[_ngcontent-%COMP%]{display:grid;gap:20px;min-width:0}.pf-chips[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px}.pf-chips[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{min-height:36px;padding:5px 12px;font-size:.86rem}.pf-lead[_ngcontent-%COMP%]{margin:0;font-size:.95rem}.lab-field[_ngcontent-%COMP%]{max-width:260px}progress[_ngcontent-%COMP%]{width:100%;height:10px;accent-color:var(--%NS%accent)}.pf-neutral[_ngcontent-%COMP%]{padding:8px 12px;border-left:3px solid var(--%NS%border-strong);background:var(--%NS%surface-2)}.pf-hidden[_ngcontent-%COMP%]{display:none}.pf-stage[_ngcontent-%COMP%]{height:280px;overflow:auto;border:1px dashed var(--%NS%border-strong);border-radius:8px;contain:strict}.pf-info[_ngcontent-%COMP%]{display:grid;gap:10px;margin:0;font-size:.9rem}.pf-info[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%]{font-weight:700;color:var(--%NS%heading)}.pf-info[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0}.pf-history[_ngcontent-%COMP%]{display:grid;gap:10px;margin:0;padding:0;list-style:none;font-size:.84rem}.pf-history[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:grid;gap:2px;padding-bottom:8px;border-bottom:1px solid var(--%NS%border)}.pf-line[_ngcontent-%COMP%]{display:flex;justify-content:space-between;gap:10px}.pf-code[_ngcontent-%COMP%]{margin-top:20px}`]})}}return e})();export{ka as PerformanceLabComponent};