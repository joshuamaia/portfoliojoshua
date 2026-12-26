import{c as M$1,n as G$1,t as F}from"./chunk-C32wltt9.js";import{$n as qc,An as hD,Ar as yD,B as Go,Br as zp,Cn as fD,H as HP,I as Gc,Ir as zc,Jt as Xp,Kn as mD,Mn as hu,N as Fw,Nn as jD,Sn as ew,T as Ew,Tn as gD,Tt as Qp,V as Gp,Wn as lh,Xn as oh,Xt as Yc,_r as uw,f as CD,ft as Nu,g as Ci,hr as uh,i as AD,jr as yI,jt as Sp,kn as gu,nn as Zv,nr as qp,on as _u,q as Iw,t as $P,ut as Nh,vr as vD,w as Eh,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import"./main-CLCTYVE5.js";import{t as y}from"./chunk-C-qUBhnS.js";import{a as k$1,n as D$1,r as M$2}from"./chunk-C1NpiFS5.js";import{t as B}from"./chunk-DeQnaNw3.js";import{a as o,c as Rt$1,s as Gt$1}from"./chunk-INhfhTxT.js";import{t as v}from"./chunk-C-2EYl5M.js";import{i as k$2,n as P,t as H$1}from"./chunk-CDlS15Lh.js";import{t as dt$1}from"./chunk-DJNCbHxD.js";var le=.016666666666666666;var T={width:360,height:560};var M={gravity:1500,flapVelocity:-420,maxFall:600,gliderX:90,radius:12,minFlapTicks:9};var k={width:60,spacing:220,gapStart:170,gapMin:120,gapShrink:1.5,speedStart:150,speedMax:230,speedStep:2,margin:60,maxShift:170};var L=[5,8,1];var H=L[0]*L[1]+L[1]+L[1]*L[2]+L[2];var de=.5;var xe=4;var Je={survivalPerSecond:1,distancePerPixel:.01,perObstacle:25,alignment:5};var _e={population:100,mutationRate:.1,mutationStrength:.5,elitism:.05,selection:`tournament`,tournamentSize:3,maxGenerations:100,generationObstacleLimit:60,generationSecondsLimit:120,seed:2026};var oe={population:{min:10,max:300,integer:!0},mutationRate:{min:0,max:1,integer:!1},mutationStrength:{min:0,max:2,integer:!1},elitism:{min:0,max:.5,integer:!1},tournamentSize:{min:2,max:10,integer:!0},maxGenerations:{min:0,max:1e3,integer:!0},generationObstacleLimit:{min:1,max:500,integer:!0},generationSecondsLimit:{min:5,max:600,integer:!0},seed:{min:0,max:4294967295,integer:!0}};var ce=[`seed`];function ae(i){if(typeof i!=`object`||i===null)return!1;let o=i;return o.selection!==`tournament`&&o.selection!==`roulette`?!1:Object.keys(oe).every(e=>{let t=o[e],n=oe[e];return typeof t==`number`&&Number.isFinite(t)&&t>=n.min&&t<=n.max&&(!n.integer||Number.isInteger(t))})}var Ke=[1,2,5,10,20];function Qe(i,o,e,t,n,a,s,u){for(let f=0;f<e;f++){let v=a[s+f],D=o+f*t;for(let F=0;F<t;F++)v+=i[D+F]*n[F];u[f]=v}return u}var bt=i=>1/(1+Math.exp(-i)),[Q,G,pe]=L,N={w1:0,b1:Q*G,w2:Q*G+G,b2:Q*G+G+G*pe},V=class i{constructor(o){if(this.genome=o,this.hidden=new Float64Array(G),this.output=new Float64Array(pe),o.length!==H)throw new Error(`Genoma com ${o.length} par\xE2metros (esperado ${H})`)}static random(o){let e=new Float64Array(H),t=Math.sqrt(6/(Q+G)),n=Math.sqrt(6/(G+pe));for(let a=N.w1;a<N.b1;a++)e[a]=(o()*2-1)*t;for(let a=N.w2;a<N.b2;a++)e[a]=(o()*2-1)*n;return new i(e)}forward(o){let e=this.genome;Qe(e,N.w1,G,Q,o,e,N.b1,this.hidden);for(let t=0;t<G;t++)this.hidden[t]=Math.tanh(this.hidden[t]);return Qe(e,N.w2,pe,G,this.hidden,e,N.b2,this.output),this.output[0]=bt(this.output[0]),this.output[0]}decide(o){return this.forward(o)>de}clone(){return new i(new Float64Array(this.genome))}serialize(){let o=Array.from(this.genome);return{weights:[o.slice(N.w1,N.b1),o.slice(N.w2,N.b2)],biases:[o.slice(N.b1,N.w2),o.slice(N.b2)]}}static deserialize(o){let e=new Float64Array(H);return e.set(o.weights[0],N.w1),e.set(o.biases[0],N.b1),e.set(o.weights[1],N.w2),e.set(o.biases[1],N.b2),new i(e)}},Ze=(i,o,e)=>i[N.w1+o*Q+e],et=(i,o)=>i[N.w2+o];function _t(i,o){if(i&1&&(_u(),Qp(0,`line`)),i&2){let e=o.$implicit;ew(e.positive?`nv-pos`:`nv-neg`),qp(`x1`,e.x1)(`y1`,e.y1)(`x2`,e.x2)(`y2`,e.y2)(`stroke-width`,e.width)(`stroke-opacity`,e.opacity)}}function wt(i,o){if(i&1&&(_u(),Qp(0,`circle`,11),Gc(1,`text`,12),uw(2),zc(),Gc(3,`text`,5),uw(4),zc()),i&2){let e=o.$implicit,t=o.$index,n=AD(),a=Iw(0);qp(`cx`,n.columns[0])(`cy`,e)(`fill-opacity`,n.activity(a?.inputs?.[t])),Zv(),qp(`x`,n.columns[0]-18)(`y`,e+3),Zv(),vh(n.inputLabels()[t]),Zv(),qp(`x`,n.columns[0])(`y`,e+3),Zv(),vh(n.value(a?.inputs?.[t]))}}function yt(i,o){if(i&1&&(_u(),Qp(0,`circle`,3)),i&2){let e=o.$implicit,t=o.$index,n=AD(),a=Iw(0);qp(`cx`,n.columns[1])(`cy`,e)(`fill-opacity`,n.activity(a?.hidden?.[t]))}}var Ct=340;var we=250;var re=[100,205,292];var tt=i=>Array.from({length:i},(o,e)=>22+(we-44)*(e+.5)/i);var nt=(()=>{class i{constructor(){this.snapshot=HP(null),this.inputLabels=HP.required(),this.outputLabel=HP.required(),this.positiveLabel=HP.required(),this.negativeLabel=HP.required(),this.description=HP.required(),this.width=Ct,this.height=we,this.columns=re,this.inputRows=tt(L[0]),this.hiddenRows=tt(L[1]),this.outputRow=we/2,this.flap=Fw(()=>(this.snapshot()?.output??0)>de),this.summary=Fw(()=>{let e=this.snapshot();return e?`${this.description()} ${this.outputLabel()}: ${e.output.toFixed(2)}.`:this.description()}),this.edges=Fw(()=>{let e=this.snapshot()?.genome;if(!e)return[];let t=[],n=(a,s,u,f,v)=>t.push({x1:a,y1:s,x2:u,y2:f,positive:v>=0,width:.5+Math.min(4,Math.abs(v)*1.5),opacity:.25+Math.min(.7,Math.abs(v)*.35)});return this.hiddenRows.forEach((a,s)=>{this.inputRows.forEach((u,f)=>n(re[0],u,re[1],a,Ze(e,s,f))),n(re[1],a,re[2],this.outputRow,et(e,s))}),t},{equal:(e,t)=>e.length===t.length&&e.every((n,a)=>n.width===t[a].width&&n.positive===t[a].positive)})}activity(e){return e===void 0?.1:.12+Math.min(1,Math.abs(e))*.8}value(e){return e===void 0?``:e.toFixed(1)}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-network-view`]],inputs:{snapshot:[1,`snapshot`],inputLabels:[1,`inputLabels`],outputLabel:[1,`outputLabel`],positiveLabel:[1,`positiveLabel`],negativeLabel:[1,`negativeLabel`],description:[1,`description`]},decls:23,vars:16,consts:[[1,`nv`],[`role`,`img`],[3,`class`],[`r`,`9`,1,`nv-node`],[`r`,`16`],[`text-anchor`,`middle`,1,`nv-value`],[`text-anchor`,`middle`,1,`nv-label`,`nv-strong`],[1,`nv-legend`],[`width`,`16`,`height`,`4`,`aria-hidden`,`true`],[`x1`,`0`,`y1`,`2`,`x2`,`16`,`y2`,`2`,`stroke-width`,`2`,1,`nv-pos`],[`x1`,`0`,`y1`,`2`,`x2`,`16`,`y2`,`2`,`stroke-width`,`2`,1,`nv-neg`],[`r`,`11`,1,`nv-node`],[`text-anchor`,`end`,1,`nv-label`]],template:function(t,n){if(t&1&&(Nh(0),Gc(1,`figure`,0),_u(),Gc(2,`svg`,1),yD(3,_t,1,8,`:svg:line`,2,gD),yD(5,wt,5,9,null,null,gD),yD(7,yt,1,3,`:svg:circle`,3,gD),Qp(9,`circle`,4),Gc(10,`text`,5),uw(11),zc(),Gc(12,`text`,6),uw(13),zc()(),Nu(),Gc(14,`figcaption`,7)(15,`span`),_u(),Gc(16,`svg`,8),Qp(17,`line`,9),zc(),uw(18),zc(),Nu(),Gc(19,`span`),_u(),Gc(20,`svg`,8),Qp(21,`line`,10),zc(),uw(22),zc()()()),t&2){let a=Ew(n.snapshot());Zv(2),qp(`viewBox`,`0 0 `+n.width+` `+n.height)(`aria-label`,n.summary()),Zv(),vD(n.edges()),Zv(2),vD(n.inputRows),Zv(2),vD(n.hiddenRows),Zv(2),ew(`nv-node nv-out`+(n.flap()?` nv-on`:``)),qp(`cx`,n.columns[2])(`cy`,n.outputRow)(`fill-opacity`,a?.2+a.output*.8:.1),Zv(),qp(`x`,n.columns[2])(`y`,n.outputRow+3),Zv(),vh(a?a.output.toFixed(2):`—`),Zv(),qp(`x`,n.columns[2])(`y`,n.outputRow+32),Zv(),vh(n.outputLabel()),Zv(5),vh(n.positiveLabel()),Zv(4),vh(n.negativeLabel())}},styles:[`.nv[_ngcontent-%COMP%]{--%NS%pos: #257de0;--%NS%neg: #ec4647;margin:0;display:grid;gap:4px}[data-bs-theme="dark"][_nghost-%COMP%]   .nv[_ngcontent-%COMP%], [data-bs-theme="dark"]   [_nghost-%COMP%]   .nv[_ngcontent-%COMP%]{--%NS%pos: #338ced;--%NS%neg: #eb6263}svg[_ngcontent-%COMP%]{width:100%;height:auto}.nv-pos[_ngcontent-%COMP%]{stroke:var(--%NS%pos)}.nv-neg[_ngcontent-%COMP%]{stroke:var(--%NS%neg)}.nv-node[_ngcontent-%COMP%]{fill:var(--%NS%accent);stroke:var(--%NS%border-strong);stroke-width:1.5}.nv-out.nv-on[_ngcontent-%COMP%]{stroke:var(--%NS%accent);stroke-width:3}.nv-label[_ngcontent-%COMP%]{font:500 9px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.nv-strong[_ngcontent-%COMP%]{fill:var(--%NS%heading);font-weight:700}.nv-value[_ngcontent-%COMP%]{font:600 7.5px var(--%NS%font-mono);fill:var(--%NS%heading)}.nv-legend[_ngcontent-%COMP%]{display:flex;gap:14px;font-size:.78rem;color:var(--%NS%text-soft)}.nv-legend[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{white-space:nowrap;display:inline-flex;align-items:center;gap:6px}`]})}}return i})();function it(i,o){let e=Je,t=1-Math.min(1,i.gapError/T.height);return e.survivalPerSecond*(i.ticks/o)+e.distancePerPixel*i.distance+e.perObstacle*i.obstacles+e.alignment*t}function St(i,o,e){let t=Math.floor(e()*i.length);for(let n=1;n<o;n++){let a=Math.floor(e()*i.length);i[a]>i[t]&&(t=a)}return t}function kt(i,o){let e=0;for(let n of i)Number.isFinite(n)&&n>0&&(e+=n);if(e<=0)return Math.floor(o()*i.length);let t=o()*e;for(let n=0;n<i.length;n++){let a=i[n];if(!(!Number.isFinite(a)||a<=0)&&(t-=a,t<0))return n}for(let n=i.length-1;n>=0;n--)if(Number.isFinite(i[n])&&i[n]>0)return n;return i.length-1}function Tt(i,o,e){let t=new Float64Array(i.length);for(let n=0;n<i.length;n++)t[n]=e()<.5?i[n]:o[n];return t}function Nt(i){let o=0;for(;o===0;)o=i();let e=i();return Math.sqrt(-2*Math.log(o))*Math.cos(2*Math.PI*e)}function At(i,o,e,t){for(let n=0;n<i.length;n++){if(t()>=o)continue;let a=i[n]+Nt(t)*e;i[n]=Number.isFinite(a)?Math.max(-xe,Math.min(xe,a)):0}return i}function ot(i,o,e,t,n=i.length){let a=o.map((v,D)=>D).sort((v,D)=>o[D]-o[v]||v-D),s=Math.min(n,Math.max(e.elitism>0?1:0,Math.round(n*e.elitism))),u=a.slice(0,s).map(v=>new Float64Array(i[v])),f=()=>e.selection===`tournament`?St(o,e.tournamentSize,t):kt(o,t);for(;u.length<n;){let v=Tt(i[f()],i[f()],t);u.push(At(v,e.mutationRate,e.mutationStrength,t))}return u}function at(i){let o=i.length;if(o<2)return 0;let e=0;for(let t=0;t<H;t++){let n=0;for(let s of i)n+=s[t];n/=o;let a=0;for(let s of i)a+=(s[t]-n)**2;e+=Math.sqrt(a/o)}return e/H}function ye(i,o){let e=(i^Math.imul(o+1,2654435761))>>>0;return e=Math.imul(e^e>>>16,2246822507)>>>0,(e^e>>>13)>>>0}var ue=class{constructor(o){this.rng=o,this.obstacles=[],this.distance=0,this.passed=0,this.ticks=0,this.created=0,this.lastCenter=T.height/2,this.spawn(T.width+40)}get speed(){return Math.min(k.speedMax,k.speedStart+k.speedStep*this.passed)}get next(){let o=M.gliderX-M.radius;return this.obstacles.find(e=>e.x+k.width>=o)??this.obstacles[this.obstacles.length-1]}step(){let o=this.speed*le;this.ticks++,this.distance+=o;for(let t of this.obstacles)t.x-=o,!t.passed&&t.x+k.width<M.gliderX-M.radius&&(t.passed=!0,this.passed++);for(;this.obstacles.length&&this.obstacles[0].x+k.width<-10;)this.obstacles.shift();let e=this.obstacles[this.obstacles.length-1];e.x<=T.width-k.spacing&&this.spawn(e.x+k.spacing)}spawn(o){let e=Math.max(k.gapMin,k.gapStart-k.gapShrink*this.created),t=k.margin+e/2,n=T.height-k.margin-e/2,a=Math.max(t,this.lastCenter-k.maxShift),s=Math.min(n,this.lastCenter+k.maxShift),u=a+this.rng.next()*(s-a);this.lastCenter=u,this.obstacles.push({x:o,gapTop:u-e/2,gapBottom:u+e/2,index:this.created++,passed:!1})}};function rt(i,o){let e=M.radius;if(o-e<0||o+e>T.height)return!0;let t=M.gliderX;for(let n of i.obstacles){if(n.x>t+e||n.x+k.width<t-e)continue;let s=t-Math.max(n.x,Math.min(t,n.x+k.width));if(o<n.gapTop+e){let u=o-Math.min(o,n.gapTop);if(s*s+u*u<e*e)return!0}if(o>n.gapBottom-e){let u=Math.max(o,n.gapBottom)-o;if(s*s+u*u<e*e)return!0}}return!1}function Ce(i,o,e,t){let n=i.next;return t[0]=o/T.height*2-1,t[1]=Math.max(-1,Math.min(1,e/M.maxFall)),t[2]=Math.max(0,Math.min(1,(n.x+k.width-M.gliderX)/T.width)),t[3]=(n.gapTop-o)/T.height,t[4]=(n.gapBottom-o)/T.height,t}function st(i,o){let e=!1;return o&&i.cooldown<=0&&(i.vy=M.flapVelocity,i.cooldown=M.minFlapTicks,e=!0),i.vy=Math.min(M.maxFall,i.vy+M.gravity*le),i.y+=i.vy*le,i.cooldown>0&&i.cooldown--,e}var U=class{constructor(o$1,e){this.count=o$1,this.inputs=new Float64Array(5),this.body={y:0,vy:0,cooldown:0},this.world=new ue(new o(e)),this.y=new Float64Array(o$1).fill(T.height/2),this.vy=new Float64Array(o$1),this.cooldown=new Float64Array(o$1),this.alive=new Uint8Array(o$1).fill(1),this.flapTick=new Int32Array(o$1).fill(-100),this.deathTicks=new Int32Array(o$1),this.deathDistance=new Float64Array(o$1),this.deathObstacles=new Int32Array(o$1),this.gapError=new Float64Array(o$1),this.aliveCount=o$1}step(o){let e=this.world;e.step();let t=this.body;for(let n=0;n<this.count;n++){if(!this.alive[n])continue;let a=o(n,Ce(e,this.y[n],this.vy[n],this.inputs));t.y=this.y[n],t.vy=this.vy[n],t.cooldown=this.cooldown[n],st(t,a)&&(this.flapTick[n]=e.ticks),this.y[n]=t.y,this.vy[n]=t.vy,this.cooldown[n]=t.cooldown,rt(e,t.y)&&this.kill(n)}}kill(o){if(!this.alive[o])return;let e=this.world,t=e.next;this.alive[o]=0,this.aliveCount--,this.deathTicks[o]=e.ticks,this.deathDistance[o]=e.distance,this.deathObstacles[o]=e.passed,this.gapError[o]=Math.abs(this.y[o]-(t.gapTop+t.gapBottom)/2)}sensors(o,e=new Float64Array(5)){return Ce(this.world,this.y[o],this.vy[o],e)}};var Mt=i=>(i^1540483477)>>>0;var W=class{constructor(o$2,e){this.generation=1,this.history=[],this.best=null,this.done=!1,this.config=F({},o$2),this.rng=new o(Mt(o$2.seed)),this.random=()=>this.rng.next(),e?(this.config=F({},e.config),this.generation=e.generation,this.population=e.population.map(t=>Float64Array.from(t)),this.history=e.history.map(t=>F({},t)),this.best=e.best&&G$1(F({},e.best),{genome:[...e.best.genome]}),this.rng.state=e.rngState,this.done=e.done):this.population=Array.from({length:o$2.population},()=>V.random(this.random).genome),this.networks=this.population.map(t=>new V(t)),this.flock=new U(this.population.length,ye(this.config.seed,this.generation))}updateConfig(o){for(let e of ce)if(o[e]!==this.config[e])throw new Error(`${e} exige reiniciar o treino`);this.config=F({},o),this.config.maxGenerations>0&&this.generation>this.config.maxGenerations?this.done=!0:this.done&&(this.config.maxGenerations===0||this.generation<=this.config.maxGenerations)&&(this.done=!1)}get generationOver(){let{flock:o,config:e}=this;return o.aliveCount===0||o.world.passed>=e.generationObstacleLimit||o.world.ticks>=e.generationSecondsLimit*60}tick(){if(this.done)return null;let o=this.networks;return this.flock.step((e,t)=>o[e].decide(t)),this.generationOver?this.evolve():null}runGeneration(){if(this.done)return null;for(;;){let o=this.tick();if(o)return o}}get leader(){let o=this.flock.alive;for(let e=0;e<o.length;e++)if(o[e])return e;return 0}snapshot(){return{config:F({},this.config),generation:this.generation,population:this.population.map(o=>Array.from(o)),history:this.history.map(o=>F({},o)),best:this.best&&G$1(F({},this.best),{genome:[...this.best.genome]}),rngState:this.rng.state,done:this.done}}evolve(){let o=this.flock;for(let s=0;s<o.count;s++)o.kill(s);let e=[],t=0,n=0;for(let s=0;s<o.count;s++)e.push(it({ticks:o.deathTicks[s],distance:o.deathDistance[s],obstacles:o.deathObstacles[s],gapError:o.gapError[s]},60)),n+=o.deathObstacles[s],e[s]>e[t]&&(t=s);let a={generation:this.generation,bestFitness:e[t],meanFitness:e.reduce((s,u)=>s+u,0)/e.length,bestScore:Math.max(...o.deathObstacles),meanObstacles:n/o.count,diversity:at(this.population),ticks:o.world.ticks};return this.history.push(a),(!this.best||a.bestFitness>this.best.fitness)&&(this.best={genome:Array.from(this.population[t]),fitness:a.bestFitness,score:o.deathObstacles[t],generation:this.generation}),this.population=ot(this.population,e,this.config,this.random,this.config.population),this.networks=this.population.map(s=>new V(s)),this.generation++,this.config.maxGenerations>0&&this.generation>this.config.maxGenerations&&(this.done=!0),this.flock=new U(this.population.length,ye(this.config.seed,this.generation)),a}};var me=class{constructor(o){if(this.onMessage=o,this.worker=null,this.fallback=null,this.running=!1,!(typeof Worker>`u`))try{this.worker=new Worker(new URL(`worker-46DLIOSD.js`,import.meta.url),{type:`module`}),this.worker.onmessage=({data:e})=>this.receive(e),this.worker.onerror=()=>{this.worker?.terminate(),this.worker=null}}catch(e){this.worker=null}}get usesWorker(){return this.worker!==null}get active(){return this.running}start(o){this.running=!0,this.worker?this.post({type:`start`,snapshot:o}):(this.fallback=new W(o.config,o),this.timer=setTimeout(()=>this.fallbackLoop(),0))}stop(){if(this.running){if(this.worker)this.post({type:`stop`});else if(this.fallback){clearTimeout(this.timer);let o=this.fallback.snapshot();this.fallback=null,this.receive({type:`stopped`,snapshot:o})}}}destroy(){clearTimeout(this.timer),this.worker?.terminate(),this.worker=null,this.fallback=null,this.running=!1}post(o){this.worker?.postMessage(o)}receive(o){o.type!==`progress`&&(this.running=!1),this.onMessage(o)}fallbackLoop(){let o=this.fallback;if(!o)return;let e=o.runGeneration();if(e&&this.receive({type:`progress`,stats:e,snapshot:o.snapshot()}),!e||o.done){this.fallback=null,this.receive({type:`finished`,snapshot:o.snapshot()});return}this.timer=setTimeout(()=>this.fallbackLoop(),0)}};var lt={"pt-BR":{canvas:(i,o)=>`Tela do Voo Neural, modo ${i}. Portais ultrapassados: ${o}.`,mode:`Modo`,modes:{classic:`Clássico`,training:`Treinar IA`,demo:`Demonstração`},ready:{classic:`Pressione Iniciar, Espaço ou toque na tela para voar.`,training:`Pressione Iniciar para treinar uma população de redes neurais.`,demo:`Pressione Iniciar para ver a melhor rede voar.`},running:{classic:`Em voo`,training:`Treinando`,demo:`Demonstração em andamento`},classicOver:`O planador colidiu. Fim de voo!`,trainingDone:`Treino concluído: número máximo de gerações atingido.`,demoOver:i=>`A rede colidiu ap\xF3s ${i} portais.`,demoLimit:i=>`A rede chegou ao limite da demonstra\xE7\xE3o: ${i} portais.`,overMessage:i=>i===1?`Você passou por 1 portal.`:`Voc\xEA passou por ${i} portais.`,noNetwork:`Ainda não há rede treinada. Treine no modo “Treinar IA” ou importe um arquivo JSON no Modo Desenvolvedor.`,networkSource:`Rede em uso`,sources:{trained:`Melhor do treino atual`,saved:`Salva neste navegador`,imported:`Importada`},flap:`Impulsionar`,stats:{score:`Portais`,best:`Recorde`,generation:`Geração`,alive:`Vivos`,bestFitness:`Melhor aptidão`,bestScore:`Melhor (portais)`,humanBest:`Recorde humano`,aiBest:`Melhor da IA (demo)`,speed:`Velocidade`},devOn:`Ativar Modo Desenvolvedor`,devOff:`Desativar Modo Desenvolvedor`,devTitle:`Modo Desenvolvedor`,devIntro:`Rede neural, sensores e evolução medidos em tempo real neste navegador.`,training:`Treino`,step:`Avançar 1 tick`,nextGeneration:`Concluir geração`,restartTraining:`Reiniciar treino`,speed:`Velocidade da simulação`,accelerated:`Modo acelerado`,acceleratedOn:`Ativar modo acelerado`,acceleratedOff:`Voltar ao modo visual`,acceleratedMessage:i=>`Modo acelerado \xB7 gera\xE7\xE3o ${i}`,acceleratedNote:i=>i?`Gerações completas sem desenho, em um Web Worker: a interface continua responsiva.`:`Web Worker indisponível: as gerações rodam na thread principal, uma por vez.`,display:`Exibição`,showAll:`Mostrar todos os agentes`,sensors:`Mostrar sensores`,hitboxes:`Mostrar hitboxes`,agent:`Agente em destaque`,followBest:`Seguir o melhor vivo`,agentNumber:`Número do agente`,previous:`Anterior`,next:`Próximo`,leaderNote:`O melhor vivo é o primeiro sobrevivente na ordem da população, em que a elite da geração anterior vem primeiro.`,dead:`fora de voo`,network:`Rede neural ao vivo`,networkDescription:`Rede de 5 entradas, 8 neurônios ocultos com tanh e 1 saída com sigmoide.`,inputs:[`Altura`,`Vel. vertical`,`Dist. portal`,`Até o topo`,`Até a base`],output:`Impulsionar`,positive:`Peso positivo`,negative:`Peso negativo`,sensorsTitle:`Sensores (entradas normalizadas)`,charts:`Evolução`,chartFitness:`Aptidão por geração`,chartScore:`Portais por geração`,chartDiversity:`Diversidade genética`,bestSeries:`Melhor`,meanSeries:`Média`,diversitySeries:`Desvio-padrão médio dos genes`,generationAxis:`Geração`,chartEmpty:`Os gráficos aparecem ao fim da primeira geração.`,chartTable:`Ver dados em tabela`,chartHint:`Passe o mouse ou use as setas para ler os valores.`,diversityNote:`Diversidade = média, nos 57 genes, do desvio-padrão de cada gene na população.`,config:`Configuração do algoritmo genético`,configField:{population:`População`,mutationRate:`Taxa de mutação`,mutationStrength:`Intensidade da mutação`,elitism:`Elitismo (fração)`,selection:`Seleção`,tournamentSize:`Tamanho do torneio`,maxGenerations:`Máximo de gerações (0 = sem limite)`,generationObstacleLimit:`Limite de portais por geração`,generationSecondsLimit:`Limite de tempo por geração (s)`,seed:`Semente`},selection:{tournament:`Torneio`,roulette:`Roleta`},apply:`Aplicar configuração`,restoreDefaults:`Restaurar padrões`,applied:`Configuração aplicada: vale a partir da próxima geração.`,invalidConfig:`Há valores fora das faixas permitidas.`,restartNeeded:`Mudar a semente exige reiniciar o treino (o progresso atual será descartado).`,confirmRestart:`Reiniciar com a nova semente`,cancel:`Cancelar`,files:`Melhor rede`,bestInfo:(i,o,e)=>`Aptid\xE3o ${i.toFixed(1)} \xB7 ${o} portais \xB7 gera\xE7\xE3o ${e}`,noBest:`Nenhuma rede treinada ou carregada ainda.`,save:`Salvar no navegador`,load:`Carregar rede salva`,export:`Exportar JSON`,import:`Importar JSON`,saved:`Rede salva neste navegador.`,loaded:`Rede salva carregada para a demonstração.`,nothingSaved:`Não há rede salva neste navegador.`,imported:`Rede importada com sucesso. Use o modo Demonstração para vê-la voar.`,importError:{size:`Arquivo grande demais (limite de 100 KB).`,json:`O arquivo não é um JSON válido.`,format:`O arquivo não é uma rede do Voo Neural.`,version:`Versão do formato não suportada.`,architecture:`Arquitetura diferente de 5 → 8 → 1 (tanh, sigmoide).`,dimensions:`Quantidade de pesos ou vieses incorreta.`,values:`Há pesos inválidos (não numéricos, infinitos ou grandes demais).`,metadata:`Metadados ausentes ou inválidos (configuração, aptidão, geração, semente ou data).`},comparison:`Humano × IA`,comparisonText:(i,o)=>`Recorde humano: ${i} portais \xB7 melhor demonstra\xE7\xE3o da IA: ${o} portais.`},en:{canvas:(i,o)=>`Neural Flight screen, ${i} mode. Gates passed: ${o}.`,mode:`Mode`,modes:{classic:`Classic`,training:`Train AI`,demo:`Demo`},ready:{classic:`Press Start, Space or tap the screen to fly.`,training:`Press Start to train a population of neural networks.`,demo:`Press Start to watch the best network fly.`},running:{classic:`Flying`,training:`Training`,demo:`Demo running`},classicOver:`The glider crashed. Flight over!`,trainingDone:`Training complete: maximum number of generations reached.`,demoOver:i=>`The network crashed after ${i} gates.`,demoLimit:i=>`The network reached the demo limit: ${i} gates.`,overMessage:i=>i===1?`You passed 1 gate.`:`You passed ${i} gates.`,noNetwork:`There is no trained network yet. Train one in “Train AI” mode or import a JSON file in Developer Mode.`,networkSource:`Network in use`,sources:{trained:`Best from current training`,saved:`Saved in this browser`,imported:`Imported`},flap:`Boost`,stats:{score:`Gates`,best:`Best`,generation:`Generation`,alive:`Alive`,bestFitness:`Best fitness`,bestScore:`Best (gates)`,humanBest:`Human record`,aiBest:`AI best (demo)`,speed:`Speed`},devOn:`Turn on Developer Mode`,devOff:`Turn off Developer Mode`,devTitle:`Developer Mode`,devIntro:`Neural network, sensors and evolution measured in real time in this browser.`,training:`Training`,step:`Advance 1 tick`,nextGeneration:`Finish generation`,restartTraining:`Restart training`,speed:`Simulation speed`,accelerated:`Accelerated mode`,acceleratedOn:`Turn on accelerated mode`,acceleratedOff:`Back to visual mode`,acceleratedMessage:i=>`Accelerated mode \xB7 generation ${i}`,acceleratedNote:i=>i?`Full generations without drawing, in a Web Worker: the interface stays responsive.`:`Web Worker unavailable: generations run on the main thread, one at a time.`,display:`Display`,showAll:`Show every agent`,sensors:`Show sensors`,hitboxes:`Show hitboxes`,agent:`Highlighted agent`,followBest:`Follow the best alive`,agentNumber:`Agent number`,previous:`Previous`,next:`Next`,leaderNote:`The best alive is the first survivor in population order, where the previous generation elite comes first.`,dead:`out of flight`,network:`Live neural network`,networkDescription:`Network with 5 inputs, 8 hidden neurons with tanh and 1 output with sigmoid.`,inputs:[`Height`,`Vert. speed`,`Gate dist.`,`To top`,`To bottom`],output:`Boost`,positive:`Positive weight`,negative:`Negative weight`,sensorsTitle:`Sensors (normalized inputs)`,charts:`Evolution`,chartFitness:`Fitness per generation`,chartScore:`Gates per generation`,chartDiversity:`Genetic diversity`,bestSeries:`Best`,meanSeries:`Mean`,diversitySeries:`Mean gene standard deviation`,generationAxis:`Generation`,chartEmpty:`Charts appear when the first generation ends.`,chartTable:`View data as a table`,chartHint:`Hover or use the arrow keys to read the values.`,diversityNote:`Diversity = mean, over the 57 genes, of each gene’s standard deviation across the population.`,config:`Genetic algorithm settings`,configField:{population:`Population`,mutationRate:`Mutation rate`,mutationStrength:`Mutation strength`,elitism:`Elitism (fraction)`,selection:`Selection`,tournamentSize:`Tournament size`,maxGenerations:`Max generations (0 = no limit)`,generationObstacleLimit:`Gate limit per generation`,generationSecondsLimit:`Time limit per generation (s)`,seed:`Seed`},selection:{tournament:`Tournament`,roulette:`Roulette`},apply:`Apply settings`,restoreDefaults:`Restore defaults`,applied:`Settings applied: they take effect from the next generation.`,invalidConfig:`Some values are outside the allowed ranges.`,restartNeeded:`Changing the seed requires restarting training (current progress will be discarded).`,confirmRestart:`Restart with the new seed`,cancel:`Cancel`,files:`Best network`,bestInfo:(i,o,e)=>`Fitness ${i.toFixed(1)} \xB7 ${o} gates \xB7 generation ${e}`,noBest:`No network trained or loaded yet.`,save:`Save in browser`,load:`Load saved network`,export:`Export JSON`,import:`Import JSON`,saved:`Network saved in this browser.`,loaded:`Saved network loaded for the demo.`,nothingSaved:`There is no network saved in this browser.`,imported:`Network imported successfully. Use Demo mode to watch it fly.`,importError:{size:`File too large (100 KB limit).`,json:`The file is not valid JSON.`,format:`The file is not a Neural Flight network.`,version:`Unsupported format version.`,architecture:`Architecture differs from 5 → 8 → 1 (tanh, sigmoid).`,dimensions:`Wrong number of weights or biases.`,values:`Some weights are invalid (non-numeric, infinite or too large).`,metadata:`Missing or invalid metadata (settings, fitness, generation, seed or date).`},comparison:`Human × AI`,comparisonText:(i,o)=>`Human record: ${i} gates \xB7 best AI demo: ${o} gates.`}};var dt={instructions:{steps:[{pt:`Clássico: mantenha o planador no ar e passe pelas aberturas dos portais de energia. A velocidade aumenta e as aberturas diminuem a cada portal.`,en:`Classic: keep the glider in the air and fly through the openings of the energy gates. Speed increases and openings shrink with every gate.`},{pt:`Treinar IA: 100 redes neurais voam ao mesmo tempo pelos mesmos portais. Ao fim de cada geração, as mais aptas são selecionadas, cruzadas e mutadas.`,en:`Train AI: 100 neural networks fly at the same time through the same gates. At the end of each generation, the fittest are selected, crossed over and mutated.`},{pt:`Demonstração: a melhor rede (do treino, salva ou importada) voa sozinha, sem ser alterada. Compare com o seu recorde.`,en:`Demo: the best network (trained, saved or imported) flies on its own without being changed. Compare it with your record.`},{pt:`No Modo Desenvolvedor: sensores, rede ao vivo, gráficos da evolução, configuração do algoritmo genético, modo acelerado e exportação/importação da rede.`,en:`In Developer Mode: sensors, live network, evolution charts, genetic algorithm settings, accelerated mode and network export/import.`}],controls:[{keys:{pt:`Espaço, seta para cima, W ou clique/toque`,en:`Space, up arrow, W or click/tap`},action:{pt:`Impulsionar o planador (modo Clássico)`,en:`Boost the glider (Classic mode)`}},{keys:{pt:`P ou Esc`,en:`P or Esc`},action:{pt:`Pausar e continuar`,en:`Pause and resume`}},{keys:{pt:`Enter`,en:`Enter`},action:{pt:`Iniciar ou recomeçar`,en:`Start or restart`}}]},behind:{objective:{pt:`Demonstrar neuroevolução implementada do zero: redes neurais pequenas cujos pesos são ajustados por um algoritmo genético, sem retropropagação, sem bibliotecas de aprendizado de máquina e com resultados reproduzíveis pela semente.`,en:`Show neuroevolution implemented from scratch: small neural networks whose weights are tuned by a genetic algorithm, with no backpropagation, no machine learning libraries and results reproducible from the seed.`},technologies:[`Angular`,`TypeScript`,`Canvas 2D`,`SVG`,`Web Worker`,`Typed Arrays`,`Signals`,`localStorage`],algorithms:[{pt:`Rede neural 5 → 8 → 1 (tanh na camada oculta, sigmoide na saída; saída > 0,5 = impulso), com inicialização Xavier e intervalo mínimo entre impulsos.`,en:`5 → 8 → 1 neural network (tanh hidden layer, sigmoid output; output > 0.5 = boost), with Xavier initialization and a minimum interval between boosts.`},{pt:`Aptidão = 1 · tempo (s) + 0,01 · distância (px) + 25 · portais + 5 · alinhamento com a abertura, com pesos centralizados na configuração.`,en:`Fitness = 1 · time (s) + 0.01 · distance (px) + 25 · gates + 5 · alignment with the opening, with weights centralized in the configuration.`},{pt:`Seleção por torneio (padrão) ou roleta (aptidões negativas ou inválidas contam como zero; soma zero = escolha uniforme).`,en:`Tournament selection (default) or roulette (negative or invalid fitness counts as zero; zero sum = uniform choice).`},{pt:`Cruzamento uniforme, mutação gaussiana (Box-Muller) com taxa, intensidade e limite de ±4, e elitismo de 5% sem mutação.`,en:`Uniform crossover, Gaussian mutation (Box-Muller) with rate, strength and a ±4 clamp, and 5% elitism without mutation.`},{pt:`Física com passo fixo de 1/60 s (Euler semi-implícito) e colisão círculo × retângulo.`,en:`Physics with a fixed 1/60 s step (semi-implicit Euler) and circle × rectangle collision.`},{pt:`Gerador Mulberry32 com dois fluxos separados: obstáculos (derivado da semente e da geração) e evolução. Nenhum Math.random na lógica reproduzível.`,en:`Mulberry32 generator with two separate streams: obstacles (derived from the seed and the generation) and evolution. No Math.random in reproducible logic.`}],dataStructures:[{pt:`Genoma como Float64Array de 57 parâmetros (pesos e vieses das duas camadas).`,en:`Genome as a 57-parameter Float64Array (weights and biases of both layers).`},{pt:`Agentes em estrutura de arrays (SoA): posição, velocidade, estado e resultado em arrays tipados.`,en:`Agents as a structure of arrays (SoA): position, velocity, state and outcome in typed arrays.`},{pt:`Histórico de gerações (aptidão, portais, diversidade) usado pelos gráficos.`,en:`Generation history (fitness, gates, diversity) used by the charts.`},{pt:`Snapshot serializável do treino (população, histórico, estado do gerador) para mover o treino ao Web Worker e de volta.`,en:`Serializable training snapshot (population, history, generator state) to move training to the Web Worker and back.`}],challenges:[{pt:`Garantir que todos os agentes de uma geração enfrentem os mesmos portais: o mundo não depende dos agentes e tem fluxo aleatório próprio.`,en:`Making every agent in a generation face the same gates: the world does not depend on the agents and has its own random stream.`},{pt:`Resultado idêntico no modo visual e no acelerado: como a simulação é determinística, o Web Worker recomeça a geração atual a partir do snapshot e chega ao mesmo resultado (verificado em teste).`,en:`Identical results in visual and accelerated modes: since the simulation is deterministic, the Web Worker restarts the current generation from the snapshot and reaches the same result (verified in a test).`},{pt:`Importar redes com segurança: JSON.parse (nunca eval), limite de 100 KB e validação de formato, versão, arquitetura, dimensões, tipos e valores finitos.`,en:`Importing networks safely: JSON.parse (never eval), a 100 KB limit and validation of format, version, architecture, dimensions, types and finite values.`},{pt:`Não sobrecarregar o Angular: a rede ao vivo e os painéis são atualizados cerca de 10 vezes por segundo, e os gráficos só ao fim de cada geração.`,en:`Not overloading Angular: the live network and panels update about 10 times per second, and the charts only when a generation ends.`}],architecture:{pt:`Módulos puros e testáveis: config (física, GA e aptidão), world (portais, colisão, sensores, física), network (rede e operações matriciais), genetics (aptidão, seleção, cruzamento, mutação, diversidade), simulation (agentes SoA e ciclo de gerações), serializer (exportação/importação) e worker/accelerator (modo acelerado). O componente Angular escolhe o modo, liga entradas e game loop e desenha em Canvas; rede e gráficos são componentes SVG.`,en:`Pure, testable modules: config (physics, GA and fitness), world (gates, collision, sensors, physics), network (network and matrix operations), genetics (fitness, selection, crossover, mutation, diversity), simulation (SoA agents and generation cycle), serializer (export/import) and worker/accelerator (accelerated mode). The Angular component picks the mode, wires inputs and the game loop and draws on Canvas; the network and charts are SVG components.`},complexity:[{operation:{pt:`Forward de uma rede`,en:`Network forward pass`},cost:`O(5·8 + 8·1) = O(1)`},{operation:{pt:`Um tick do treino`,en:`One training tick`},cost:`O(P), P = população`},{operation:{pt:`Nova geração`,en:`New generation`},cost:`O(P log P + P·G), G = 57 genes`},{operation:{pt:`Diversidade`,en:`Diversity`},cost:`O(P·G)`},{operation:{pt:`Validação da importação`,en:`Import validation`},cost:`O(G)`}],snippets:[{id:`network`,title:{pt:`Rede neural 5 → 8 → 1`,en:`5 → 8 → 1 neural network`}},{id:`matrix`,title:{pt:`Matriz × vetor e sigmoide`,en:`Matrix × vector and sigmoid`}},{id:`sensors`,title:{pt:`Sensores normalizados`,en:`Normalized sensors`}},{id:`fitness-weights`,title:{pt:`Fórmula da aptidão`,en:`Fitness formula`}},{id:`fitness`,title:{pt:`Cálculo da aptidão`,en:`Fitness computation`}},{id:`selection`,title:{pt:`Seleção por torneio e roleta`,en:`Tournament and roulette selection`}},{id:`crossover`,title:{pt:`Cruzamento uniforme`,en:`Uniform crossover`}},{id:`mutation`,title:{pt:`Mutação gaussiana`,en:`Gaussian mutation`}},{id:`next-generation`,title:{pt:`Nova geração com elitismo`,en:`New generation with elitism`}},{id:`diversity`,title:{pt:`Métrica de diversidade`,en:`Diversity metric`}},{id:`trainer`,title:{pt:`Ciclo de gerações`,en:`Generation cycle`}},{id:`flock`,title:{pt:`Agentes em arrays tipados (SoA)`,en:`Agents in typed arrays (SoA)`}},{id:`world`,title:{pt:`Mundo compartilhado`,en:`Shared world`}},{id:`glider-physics`,title:{pt:`Física de passo fixo`,en:`Fixed-step physics`}},{id:`collision`,title:{pt:`Colisão círculo × retângulo`,en:`Circle × rectangle collision`}},{id:`worker`,title:{pt:`Web Worker do modo acelerado`,en:`Accelerated mode Web Worker`}},{id:`import-validation`,title:{pt:`Importação segura`,en:`Safe import`}},{id:`seeded-random`,title:{pt:`Gerador com semente (core/random.ts)`,en:`Seeded generator (core/random.ts)`}},{id:`physics-config`,title:{pt:`Constantes de física e portais`,en:`Physics and gate constants`}}],limitations:[{pt:`A rede vê só o próximo portal: não planeja dois portais à frente, e mudanças bruscas de altura entre portais seguidos ainda derrubam agentes.`,en:`The network only sees the next gate: it does not plan two gates ahead, and sharp height changes between consecutive gates still bring agents down.`},{pt:`A aptidão é medida em um único percurso por geração; uma rede pode ter sorte em um percurso e ir pior em outro.`,en:`Fitness is measured on a single course per generation; a network may get lucky on one course and do worse on another.`},{pt:`Não há checkpoints do treino completo: somente a melhor rede é salva no navegador (o treino recomeça ao recarregar a página).`,en:`There are no full training checkpoints: only the best network is saved in the browser (training starts over when the page reloads).`}],note:{pt:`Aqui não há IA generativa nem APIs externas: rede neural e algoritmo genético são código TypeScript próprio, executado no seu navegador. Nenhum dado é enviado a servidores.`,en:`There is no generative AI or external API here: the neural network and the genetic algorithm are custom TypeScript code running in your browser. No data is sent to servers.`}}};var Ft={sky:`--surface`,sky2:`--surface-2`,gate:`--accent-2`,gateEdge:`--accent`,glider:`--accent`,other:`--text-soft`,text:`--heading`,grid:`--border`,warning:`--warning`};var Se=[`#e5484d`,`#12a594`,`#f5a524`];function pt(i,o,e,t){let{width:n,height:a}=T,s=H$1(i,n,a);if(!s)return;let u=P(i,Ft),f=o.world,v=s.createLinearGradient(0,0,0,a);v.addColorStop(0,u.sky2),v.addColorStop(1,u.sky),s.fillStyle=v,s.fillRect(0,0,n,a),s.strokeStyle=u.grid,s.lineWidth=1;let D=t?0:f.distance*.3%80;s.beginPath();for(let w=-D;w<n;w+=80)s.moveTo(w,0),s.lineTo(w,a);s.stroke();for(let w of f.obstacles)It(s,w.x,w.gapTop,w.gapBottom,u);if(e.showAll){s.globalAlpha=.35;for(let w=0;w<o.count;w++)!o.alive[w]||w===e.highlight||ct(s,o.y[w],o.vy[w],u.other,!1);s.globalAlpha=1}let F=e.highlight;if(F>=0&&F<o.count&&(e.sensors&&o.alive[F]&&Pt(s,o,F),s.globalAlpha=o.alive[F]?1:.4,ct(s,o.y[F],o.vy[F],u.glider,!t&&f.ticks-o.flapTick[F]<8),s.globalAlpha=1),e.hitboxes){s.strokeStyle=u.warning,s.setLineDash([3,3]);for(let w=0;w<o.count;w++)!o.alive[w]||!e.showAll&&w!==F||(s.beginPath(),s.arc(M.gliderX,o.y[w],M.radius,0,Math.PI*2),s.stroke());s.setLineDash([])}s.fillStyle=u.text,s.font=`700 40px Inter, system-ui, sans-serif`,s.textAlign=`center`,s.textBaseline=`top`,s.fillText(String(f.passed),n/2,18),e.message&&(s.fillStyle=u.sky,s.globalAlpha=.85,s.fillRect(0,a/2-40,n,80),s.globalAlpha=1,s.fillStyle=u.text,s.font=`600 16px Inter, system-ui, sans-serif`,s.textBaseline=`middle`,s.fillText(e.message,n/2,a/2,n-24))}function It(i,o,e,t,n){let a=k.width;i.fillStyle=n.gate,i.globalAlpha=.85,i.beginPath(),i.roundRect(o,-10,a,e+10,[0,0,10,10]),i.roundRect(o,t,a,T.height-t+10,[10,10,0,0]),i.fill(),i.globalAlpha=1,i.strokeStyle=n.sky,i.lineWidth=2,i.beginPath();for(let s=e-24;s>0;s-=24)i.moveTo(o+8,s),i.lineTo(o+a-8,s);for(let s=t+24;s<T.height;s+=24)i.moveTo(o+8,s),i.lineTo(o+a-8,s);i.stroke(),i.strokeStyle=n.gateEdge,i.lineWidth=4,i.beginPath(),i.moveTo(o+4,e-2),i.lineTo(o+a-4,e-2),i.moveTo(o+4,t+2),i.lineTo(o+a-4,t+2),i.stroke()}function ct(i,o,e,t,n){let a=Math.max(-.5,Math.min(.9,e/700));i.save(),i.translate(M.gliderX,o),i.rotate(a),i.fillStyle=t,i.beginPath(),i.moveTo(16,0),i.lineTo(-14,-10),i.lineTo(-8,0),i.lineTo(-14,10),i.closePath(),i.fill(),i.strokeStyle=`rgba(255,255,255,0.7)`,i.lineWidth=1.5,i.beginPath(),i.moveTo(16,0),i.lineTo(-8,0),i.stroke(),n&&(i.strokeStyle=t,i.lineWidth=2,i.beginPath(),i.moveTo(-18,6),i.lineTo(-26,12),i.moveTo(-18,-6),i.lineTo(-26,-12),i.stroke()),i.restore()}function Pt(i,o,e){let t=o.world.next,n=M.gliderX,a=o.y[e],s=t.x+k.width;i.lineWidth=2,i.setLineDash([5,4]);let u=[[s,a,Se[2]],[s,t.gapTop,Se[0]],[s,t.gapBottom,Se[1]]];for(let[f,v,D]of u)i.strokeStyle=D,i.beginPath(),i.moveTo(n,a),i.lineTo(f,v),i.stroke(),i.fillStyle=D,i.beginPath(),i.arc(f,v,4,0,Math.PI*2),i.fill();i.setLineDash([])}var ut=`neural-flight-network`;var ht=1;var Lt=102400;var Dt=1e3;var mt=[`tanh`,`sigmoid`];function gt(i,o){let{weights:e,biases:t}=i.serialize();return{format:ut,version:ht,architecture:{layers:[...L],activations:[...mt]},weights:e,biases:t,config:F({},o.config),fitness:o.fitness,score:o.score,generation:o.generation,seed:o.config.seed,date:o.date.toISOString()}}var ke=i=>typeof i==`number`&&Number.isFinite(i);var Z=(i,o)=>Array.isArray(i)&&i.length===o;function Te(i){if(new Blob([i]).size>Lt)return{ok:!1,error:`size`};let o;try{o=JSON.parse(i)}catch(w){return{ok:!1,error:`json`}}if(typeof o!=`object`||o===null||Array.isArray(o))return{ok:!1,error:`format`};let e=o;if(e.format!==ut)return{ok:!1,error:`format`};if(e.version!==ht)return{ok:!1,error:`version`};let t=e.architecture;if(!t||JSON.stringify(t.layers)!==JSON.stringify(L)||JSON.stringify(t.activations)!==JSON.stringify(mt))return{ok:!1,error:`architecture`};let[n,a,s]=L,u=e.weights,f=e.biases;if(!Z(u,2)||!Z(f,2)||!Z(u[0],n*a)||!Z(u[1],a*s)||!Z(f[0],a)||!Z(f[1],s))return{ok:!1,error:`dimensions`};let v=[...u.flat(),...f.flat()];if(v.length!==H)return{ok:!1,error:`dimensions`};if(!v.every(w=>ke(w)&&Math.abs(w)<=Dt))return{ok:!1,error:`values`};if(!(ae(e.config)&&ke(e.fitness)&&ke(e.score)&&Number.isInteger(e.generation)&&e.generation>=0&&Number.isInteger(e.seed)&&typeof e.date==`string`&&!Number.isNaN(Date.parse(e.date))))return{ok:!1,error:`metadata`};return{ok:!0,file:e,network:V.deserialize({weights:u,biases:f})}}var ft={"physics-config":{file:`src/app/playground/games/neural-flight/neural-flight.config.ts`,code:`export const WORLD = {
  width: 360,
  height: 560,
} as const;

export const PHYSICS = {
  /** Acelera\xE7\xE3o da gravidade (px/s\xB2) */
  gravity: 1500,
  /** Velocidade vertical aplicada pelo impulso (px/s, negativo = para cima) */
  flapVelocity: -420,
  /** Velocidade m\xE1xima de queda (px/s) */
  maxFall: 600,
  /** Posi\xE7\xE3o horizontal fixa dos planadores */
  gliderX: 90,
  /** Raio da hitbox circular */
  radius: 12,
  /** Intervalo m\xEDnimo entre dois impulsos (ticks): vale para humano e IA */
  minFlapTicks: 9,
} as const;

export const OBSTACLES = {
  width: 60,
  /** Dist\xE2ncia horizontal entre portais consecutivos */
  spacing: 220,
  gapStart: 170,
  gapMin: 120,
  /** Redu\xE7\xE3o da abertura a cada portal gerado (dificuldade progressiva) */
  gapShrink: 1.5,
  speedStart: 150,
  speedMax: 230,
  /** Aumento de velocidade a cada portal ultrapassado */
  speedStep: 2,
  /** Margem m\xEDnima entre a abertura e as bordas */
  margin: 60,
  /** Maior varia\xE7\xE3o vertical do centro da abertura entre portais seguidos */
  maxShift: 170,
} as const;`},"fitness-weights":{file:`src/app/playground/games/neural-flight/neural-flight.config.ts`,code:`/**
 * Aptid\xE3o de cada agente (calculada quando morre ou quando a gera\xE7\xE3o termina):
 *
 *   F = 1 \xB7 tempo (s) + 0,01 \xB7 dist\xE2ncia (px) + 25 \xB7 portais + 5 \xB7 alinhamento
 *
 * alinhamento = 1 \u2212 min(1, |y \u2212 centro da abertura| / altura do mundo), medido no fim:
 * d\xE1 um gradiente \xE0s primeiras gera\xE7\xF5es, quando ningu\xE9m passa por portal algum.
 */
export const FITNESS_WEIGHTS = {
  survivalPerSecond: 1,
  distancePerPixel: 0.01,
  perObstacle: 25,
  alignment: 5,
} as const;`},fitness:{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`export function fitness(outcome: AgentOutcome, ticksPerSecond: number): number {
  const w = FITNESS_WEIGHTS;
  const alignment = 1 - Math.min(1, outcome.gapError / WORLD.height);
  return (
    w.survivalPerSecond * (outcome.ticks / ticksPerSecond) +
    w.distancePerPixel * outcome.distance +
    w.perObstacle * outcome.obstacles +
    w.alignment * alignment
  );
}`},selection:{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`/** Torneio: sorteia k indiv\xEDduos (com reposi\xE7\xE3o) e escolhe o mais apto */
export function tournamentSelect(scores: readonly number[], size: number, random: Random): number {
  let best = Math.floor(random() * scores.length);
  for (let i = 1; i < size; i++) {
    const candidate = Math.floor(random() * scores.length);
    if (scores[candidate] > scores[best]) best = candidate;
  }
  return best;
}

/**
 * Roleta: probabilidade proporcional \xE0 aptid\xE3o. Valores negativos, NaN ou infinitos
 * contam como zero; se a soma for zero, a escolha \xE9 uniforme.
 */
export function rouletteSelect(scores: readonly number[], random: Random): number {
  let total = 0;
  for (const s of scores) if (Number.isFinite(s) && s > 0) total += s;
  if (total <= 0) return Math.floor(random() * scores.length);
  let ticket = random() * total;
  for (let i = 0; i < scores.length; i++) {
    const s = scores[i];
    if (!Number.isFinite(s) || s <= 0) continue;
    ticket -= s;
    if (ticket < 0) return i;
  }
  // Arredondamento de ponto flutuante: \xFAltimo indiv\xEDduo com aptid\xE3o positiva
  for (let i = scores.length - 1; i >= 0; i--) if (Number.isFinite(scores[i]) && scores[i] > 0) return i;
  return scores.length - 1;
}`},crossover:{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`/** Cruzamento uniforme: cada gene vem de um dos pais com probabilidade 1/2 */
export function uniformCrossover(a: Float64Array, b: Float64Array, random: Random): Float64Array {
  const child = new Float64Array(a.length);
  for (let i = 0; i < a.length; i++) child[i] = random() < 0.5 ? a[i] : b[i];
  return child;
}`},mutation:{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`/** Muta\xE7\xE3o gaussiana: cada gene, com probabilidade \`rate\`, recebe N(0, strength\xB2); resultado limitado e finito */
export function mutate(genome: Float64Array, rate: number, strength: number, random: Random): Float64Array {
  for (let i = 0; i < genome.length; i++) {
    if (random() >= rate) continue;
    const value = genome[i] + gaussian(random) * strength;
    genome[i] = Number.isFinite(value) ? Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, value)) : 0;
  }
  return genome;
}`},"next-generation":{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`/**
 * Nova popula\xE7\xE3o: elite (os melhores, sem muta\xE7\xE3o) + filhos de dois pais
 * selecionados, cruzados e mutados. O tamanho da popula\xE7\xE3o pode mudar aqui
 * (configura\xE7\xE3o aplicada na gera\xE7\xE3o seguinte).
 */
export function nextGeneration(population: readonly Float64Array[], scores: readonly number[], config: EvolutionConfig, random: Random, size = population.length): Float64Array[] {
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b);
  const eliteCount = Math.min(size, Math.max(config.elitism > 0 ? 1 : 0, Math.round(size * config.elitism)));
  const next: Float64Array[] = order.slice(0, eliteCount).map((i) => new Float64Array(population[i]));
  const select = () => (config.selection === 'tournament' ? tournamentSelect(scores, config.tournamentSize, random) : rouletteSelect(scores, random));
  while (next.length < size) {
    const child = uniformCrossover(population[select()], population[select()], random);
    next.push(mutate(child, config.mutationRate, config.mutationStrength, random));
  }
  return next;
}`},diversity:{file:`src/app/playground/games/neural-flight/neural-flight.genetics.ts`,code:`/**
 * Diversidade gen\xE9tica: m\xE9dia, sobre os 57 genes, do desvio-padr\xE3o populacional de cada gene.
 * 0 = popula\xE7\xE3o id\xEAntica; cresce com a dispers\xE3o dos pesos.
 */
export function diversity(population: readonly Float64Array[]): number {
  const n = population.length;
  if (n < 2) return 0;
  let total = 0;
  for (let g = 0; g < PARAMETER_COUNT; g++) {
    let mean = 0;
    for (const genome of population) mean += genome[g];
    mean /= n;
    let variance = 0;
    for (const genome of population) variance += (genome[g] - mean) ** 2;
    total += Math.sqrt(variance / n);
  }
  return total / PARAMETER_COUNT;
}`},matrix:{file:`src/app/playground/games/neural-flight/neural-flight.network.ts`,code:`/**
 * Multiplica\xE7\xE3o matriz \xD7 vetor com vi\xE9s: out = W \xB7 x + b.
 * W fica em um Float64Array linearizado por linhas (rows \xD7 cols), sem aloca\xE7\xE3o por chamada.
 */
export function matVecAdd(weights: Float64Array, offset: number, rows: number, cols: number, input: ArrayLike<number>, bias: Float64Array, biasOffset: number, out: Float64Array): Float64Array {
  for (let r = 0; r < rows; r++) {
    let sum = bias[biasOffset + r];
    const row = offset + r * cols;
    for (let c = 0; c < cols; c++) sum += weights[row + c] * input[c];
    out[r] = sum;
  }
  return out;
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));`},network:{file:`src/app/playground/games/neural-flight/neural-flight.network.ts`,code:`export class NeuralNetwork {
  /** Ativa\xE7\xF5es da \xFAltima avalia\xE7\xE3o (para a visualiza\xE7\xE3o ao vivo) */
  readonly hidden = new Float64Array(HIDDEN);
  readonly output = new Float64Array(OUTPUTS);

  constructor(readonly genome: Float64Array) {
    if (genome.length !== PARAMETER_COUNT) throw new Error(\`Genoma com \${genome.length} par\xE2metros (esperado \${PARAMETER_COUNT})\`);
  }

  /** Inicializa\xE7\xE3o de Xavier/Glorot uniforme: U(\u2212\u221A(6/(n_in+n_out)), +\u221A(6/(n_in+n_out))); vieses em zero */
  static random(random: Random): NeuralNetwork {
    const genome = new Float64Array(PARAMETER_COUNT);
    const limit1 = Math.sqrt(6 / (INPUTS + HIDDEN));
    const limit2 = Math.sqrt(6 / (HIDDEN + OUTPUTS));
    for (let i = LAYOUT.w1; i < LAYOUT.b1; i++) genome[i] = (random() * 2 - 1) * limit1;
    for (let i = LAYOUT.w2; i < LAYOUT.b2; i++) genome[i] = (random() * 2 - 1) * limit2;
    return new NeuralNetwork(genome);
  }

  /** Propaga\xE7\xE3o: tanh na camada oculta, sigmoide na sa\xEDda */
  forward(input: ArrayLike<number>): number {
    const g = this.genome;
    matVecAdd(g, LAYOUT.w1, HIDDEN, INPUTS, input, g, LAYOUT.b1, this.hidden);
    for (let i = 0; i < HIDDEN; i++) this.hidden[i] = Math.tanh(this.hidden[i]);
    matVecAdd(g, LAYOUT.w2, OUTPUTS, HIDDEN, this.hidden, g, LAYOUT.b2, this.output);
    this.output[0] = sigmoid(this.output[0]);
    return this.output[0];
  }

  /** Decis\xE3o: impulso quando a sa\xEDda passa do limiar */
  decide(input: ArrayLike<number>): boolean {
    return this.forward(input) > FLAP_THRESHOLD;
  }

  clone(): NeuralNetwork {
    return new NeuralNetwork(new Float64Array(this.genome));
  }

  /** Pesos e vieses por camada, como arrays simples (formato de exporta\xE7\xE3o) */
  serialize(): { weights: number[][]; biases: number[][] } {
    const g = Array.from(this.genome);
    return {
      weights: [g.slice(LAYOUT.w1, LAYOUT.b1), g.slice(LAYOUT.w2, LAYOUT.b2)],
      biases: [g.slice(LAYOUT.b1, LAYOUT.w2), g.slice(LAYOUT.b2)],
    };
  }

  static deserialize(data: { weights: number[][]; biases: number[][] }): NeuralNetwork {
    const genome = new Float64Array(PARAMETER_COUNT);
    genome.set(data.weights[0], LAYOUT.w1);
    genome.set(data.biases[0], LAYOUT.b1);
    genome.set(data.weights[1], LAYOUT.w2);
    genome.set(data.biases[1], LAYOUT.b2);
    return new NeuralNetwork(genome);
  }
}`},"import-validation":{file:`src/app/playground/games/neural-flight/neural-flight.serializer.ts`,code:`/**
 * Importa\xE7\xE3o segura: o texto \xE9 tratado s\xF3 como dados (JSON.parse, nunca eval).
 * Verifica tamanho, formato, vers\xE3o, arquitetura, dimens\xF5es, total de par\xE2metros,
 * tipos, valores finitos e metadados antes de criar a rede.
 */
export function parseNetworkFile(text: string): ImportResult {
  if (new Blob([text]).size > MAX_FILE_SIZE) return { ok: false, error: 'size' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'json' };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { ok: false, error: 'format' };
  const file = data as Record<string, unknown>;
  if (file['format'] !== FORMAT) return { ok: false, error: 'format' };
  if (file['version'] !== FORMAT_VERSION) return { ok: false, error: 'version' };

  const architecture = file['architecture'] as { layers?: unknown; activations?: unknown } | undefined;
  if (
    !architecture ||
    JSON.stringify(architecture.layers) !== JSON.stringify(ARCHITECTURE) ||
    JSON.stringify(architecture.activations) !== JSON.stringify(ACTIVATIONS)
  ) {
    return { ok: false, error: 'architecture' };
  }

  const [inputs, hidden, outputs] = ARCHITECTURE;
  const weights = file['weights'] as unknown[];
  const biases = file['biases'] as unknown[];
  if (
    !isNumberArray(weights, 2) ||
    !isNumberArray(biases, 2) ||
    !isNumberArray(weights[0], inputs * hidden) ||
    !isNumberArray(weights[1], hidden * outputs) ||
    !isNumberArray(biases[0], hidden) ||
    !isNumberArray(biases[1], outputs)
  ) {
    return { ok: false, error: 'dimensions' };
  }
  const values = [...(weights as unknown[][]).flat(), ...(biases as unknown[][]).flat()];
  if (values.length !== PARAMETER_COUNT) return { ok: false, error: 'dimensions' };
  if (!values.every((v) => isFiniteNumber(v) && Math.abs(v) <= MAX_ABS_WEIGHT)) return { ok: false, error: 'values' };

  const metadataOk =
    isValidConfig(file['config']) &&
    isFiniteNumber(file['fitness']) &&
    isFiniteNumber(file['score']) &&
    Number.isInteger(file['generation']) &&
    (file['generation'] as number) >= 0 &&
    Number.isInteger(file['seed']) &&
    typeof file['date'] === 'string' &&
    !Number.isNaN(Date.parse(file['date'] as string));
  if (!metadataOk) return { ok: false, error: 'metadata' };

  const network = NeuralNetwork.deserialize({ weights: weights as number[][], biases: biases as number[][] });
  return { ok: true, file: file as unknown as NetworkFile, network };
}`},flock:{file:`src/app/playground/games/neural-flight/neural-flight.simulation.ts`,code:`/**
 * Agentes de um mesmo mundo em estrutura de arrays (SoA): cada propriedade fica em um
 * array tipado, sem um objeto por agente. Usado no treino (100 agentes), na
 * demonstra\xE7\xE3o (1 rede) e no modo cl\xE1ssico (1 humano).
 */
export class Flock {
  readonly world: FlightWorld;
  readonly y: Float64Array;
  readonly vy: Float64Array;
  readonly cooldown: Float64Array;
  readonly alive: Uint8Array;
  /** \xDAltimo impulso (tick) de cada agente, para a anima\xE7\xE3o */
  readonly flapTick: Int32Array;
  readonly deathTicks: Int32Array;
  readonly deathDistance: Float64Array;
  readonly deathObstacles: Int32Array;
  readonly gapError: Float64Array;
  aliveCount: number;
  private readonly inputs = new Float64Array(5);
  private readonly body = { y: 0, vy: 0, cooldown: 0 };

  constructor(readonly count: number, seed: number) {
    this.world = new FlightWorld(new Mulberry32(seed));
    this.y = new Float64Array(count).fill(WORLD.height / 2);
    this.vy = new Float64Array(count);
    this.cooldown = new Float64Array(count);
    this.alive = new Uint8Array(count).fill(1);
    this.flapTick = new Int32Array(count).fill(-100);
    this.deathTicks = new Int32Array(count);
    this.deathDistance = new Float64Array(count);
    this.deathObstacles = new Int32Array(count);
    this.gapError = new Float64Array(count);
    this.aliveCount = count;
  }

  /** Um tick: o mundo avan\xE7a; cada agente vivo l\xEA os sensores, decide, integra a f\xEDsica e testa colis\xE3o */
  step(decide: (agent: number, inputs: Float64Array) => boolean): void {
    const world = this.world;
    world.step();
    const body = this.body;
    for (let i = 0; i < this.count; i++) {
      if (!this.alive[i]) continue;
      const flap = decide(i, sense(world, this.y[i], this.vy[i], this.inputs));
      body.y = this.y[i];
      body.vy = this.vy[i];
      body.cooldown = this.cooldown[i];
      if (integrate(body, flap)) this.flapTick[i] = world.ticks;
      this.y[i] = body.y;
      this.vy[i] = body.vy;
      this.cooldown[i] = body.cooldown;
      if (collides(world, body.y)) this.kill(i);
    }
  }

  /** Registra o resultado do agente (na morte ou no fim da gera\xE7\xE3o) */
  kill(i: number): void {
    if (!this.alive[i]) return;
    const world = this.world;
    const next = world.next;
    this.alive[i] = 0;
    this.aliveCount--;
    this.deathTicks[i] = world.ticks;
    this.deathDistance[i] = world.distance;
    this.deathObstacles[i] = world.passed;
    this.gapError[i] = Math.abs(this.y[i] - (next.gapTop + next.gapBottom) / 2);
  }

  /** Sensores do agente i no estado atual (visualiza\xE7\xE3o) */
  sensors(i: number, out = new Float64Array(5)): Float64Array {
    return sense(this.world, this.y[i], this.vy[i], out);
  }
}`},trainer:{file:`src/app/playground/games/neural-flight/neural-flight.simulation.ts`,code:`export class Trainer {
  config: EvolutionConfig;
  generation = 1;
  population: Float64Array[];
  networks: NeuralNetwork[];
  flock: Flock;
  history: GenerationStats[] = [];
  best: BestGenome | null = null;
  /** Treino atingiu o n\xFAmero m\xE1ximo de gera\xE7\xF5es */
  done = false;
  private readonly rng: Mulberry32;
  private readonly random: () => number;

  constructor(config: EvolutionConfig, snapshot?: TrainerSnapshot) {
    this.config = { ...config };
    this.rng = new Mulberry32(evolutionSeed(config.seed));
    this.random = () => this.rng.next();
    if (snapshot) {
      this.config = { ...snapshot.config };
      this.generation = snapshot.generation;
      this.population = snapshot.population.map((g) => Float64Array.from(g));
      this.history = snapshot.history.map((h) => ({ ...h }));
      this.best = snapshot.best && { ...snapshot.best, genome: [...snapshot.best.genome] };
      this.rng.state = snapshot.rngState;
      this.done = snapshot.done;
    } else {
      this.population = Array.from({ length: config.population }, () => NeuralNetwork.random(this.random).genome);
    }
    this.networks = this.population.map((g) => new NeuralNetwork(g));
    this.flock = new Flock(this.population.length, obstacleSeed(this.config.seed, this.generation));
  }

  /** Configura\xE7\xE3o sem rein\xEDcio (taxas, sele\xE7\xE3o, popula\xE7\xE3o, limites): vale a partir da pr\xF3xima gera\xE7\xE3o */
  updateConfig(config: EvolutionConfig): void {
    for (const key of RESTART_FIELDS) if (config[key] !== this.config[key]) throw new Error(\`\${key} exige reiniciar o treino\`);
    this.config = { ...config };
    if (this.config.maxGenerations > 0 && this.generation > this.config.maxGenerations) this.done = true;
    else if (this.done && (this.config.maxGenerations === 0 || this.generation <= this.config.maxGenerations)) this.done = false;
  }

  get generationOver(): boolean {
    const { flock, config } = this;
    return flock.aliveCount === 0 || flock.world.passed >= config.generationObstacleLimit || flock.world.ticks >= config.generationSecondsLimit * TICKS_PER_SECOND;
  }

  /** Um tick da gera\xE7\xE3o atual; ao terminar a gera\xE7\xE3o, evolui e devolve suas estat\xEDsticas */
  tick(): GenerationStats | null {
    if (this.done) return null;
    const networks = this.networks;
    this.flock.step((i, inputs) => networks[i].decide(inputs));
    return this.generationOver ? this.evolve() : null;
  }

  /** Completa a gera\xE7\xE3o atual sem renderiza\xE7\xE3o */
  runGeneration(): GenerationStats | null {
    if (this.done) return null;
    for (;;) {
      const stats = this.tick();
      if (stats) return stats;
    }
  }

  /** Primeiro agente vivo na ordem da popula\xE7\xE3o (elite da gera\xE7\xE3o anterior primeiro) */
  get leader(): number {
    const alive = this.flock.alive;
    for (let i = 0; i < alive.length; i++) if (alive[i]) return i;
    return 0;
  }

  snapshot(): TrainerSnapshot {
    return {
      config: { ...this.config },
      generation: this.generation,
      population: this.population.map((g) => Array.from(g)),
      history: this.history.map((h) => ({ ...h })),
      best: this.best && { ...this.best, genome: [...this.best.genome] },
      rngState: this.rng.state,
      done: this.done,
    };
  }

  private evolve(): GenerationStats {
    const flock = this.flock;
    for (let i = 0; i < flock.count; i++) flock.kill(i);
    const scores: number[] = [];
    let bestIndex = 0;
    let obstacles = 0;
    for (let i = 0; i < flock.count; i++) {
      scores.push(
        fitness({ ticks: flock.deathTicks[i], distance: flock.deathDistance[i], obstacles: flock.deathObstacles[i], gapError: flock.gapError[i] }, TICKS_PER_SECOND),
      );
      obstacles += flock.deathObstacles[i];
      if (scores[i] > scores[bestIndex]) bestIndex = i;
    }
    const stats: GenerationStats = {
      generation: this.generation,
      bestFitness: scores[bestIndex],
      meanFitness: scores.reduce((a, b) => a + b, 0) / scores.length,
      bestScore: Math.max(...flock.deathObstacles),
      meanObstacles: obstacles / flock.count,
      diversity: diversity(this.population),
      ticks: flock.world.ticks,
    };
    this.history.push(stats);
    if (!this.best || stats.bestFitness > this.best.fitness) {
      this.best = { genome: Array.from(this.population[bestIndex]), fitness: stats.bestFitness, score: flock.deathObstacles[bestIndex], generation: this.generation };
    }
    this.population = nextGeneration(this.population, scores, this.config, this.random, this.config.population);
    this.networks = this.population.map((g) => new NeuralNetwork(g));
    this.generation++;
    if (this.config.maxGenerations > 0 && this.generation > this.config.maxGenerations) this.done = true;
    this.flock = new Flock(this.population.length, obstacleSeed(this.config.seed, this.generation));
    return stats;
  }
}`},worker:{file:`src/app/playground/games/neural-flight/neural-flight.worker.ts`,code:`/**
 * Modo acelerado: gera\xE7\xF5es completas sem renderiza\xE7\xE3o, fora da thread principal.
 * Cada gera\xE7\xE3o roda em uma tarefa separada (setTimeout), assim o pedido de parada
 * \xE9 recebido entre duas gera\xE7\xF5es.
 */
let trainer: Trainer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const send = (message: AcceleratorResponse) => postMessage(message);

function loop(): void {
  if (!trainer) return;
  const stats = trainer.runGeneration();
  if (stats) send({ type: 'progress', stats, snapshot: trainer.snapshot() });
  if (!stats || trainer.done) {
    send({ type: 'finished', snapshot: trainer.snapshot() });
    trainer = null;
    return;
  }
  timer = setTimeout(loop, 0);
}

addEventListener('message', ({ data }: MessageEvent<AcceleratorRequest>) => {
  clearTimeout(timer);
  if (data.type === 'start') {
    trainer = new Trainer(data.snapshot.config, data.snapshot);
    timer = setTimeout(loop, 0);
  } else if (trainer) {
    send({ type: 'stopped', snapshot: trainer.snapshot() });
    trainer = null;
  }
});`},world:{file:`src/app/playground/games/neural-flight/neural-flight.world.ts`,code:`/**
 * Mundo compartilhado: os portais n\xE3o dependem dos agentes, ent\xE3o todos os agentes
 * de uma gera\xE7\xE3o enfrentam exatamente a mesma sequ\xEAncia (fluxo aleat\xF3rio pr\xF3prio).
 */
export class FlightWorld {
  readonly obstacles: Obstacle[] = [];
  /** Dist\xE2ncia percorrida (px) */
  distance = 0;
  /** Portais ultrapassados */
  passed = 0;
  ticks = 0;
  private created = 0;
  private lastCenter = WORLD.height / 2;

  constructor(private readonly rng: Mulberry32) {
    this.spawn(WORLD.width + 40);
  }

  get speed(): number {
    return Math.min(OBSTACLES.speedMax, OBSTACLES.speedStart + OBSTACLES.speedStep * this.passed);
  }

  /** Pr\xF3ximo portal \xE0 frente do planador (ainda n\xE3o totalmente ultrapassado) */
  get next(): Obstacle {
    const limit = PHYSICS.gliderX - PHYSICS.radius;
    return this.obstacles.find((o) => o.x + OBSTACLES.width >= limit) ?? this.obstacles[this.obstacles.length - 1];
  }

  step(): void {
    const dx = this.speed * DT;
    this.ticks++;
    this.distance += dx;
    for (const obstacle of this.obstacles) {
      obstacle.x -= dx;
      if (!obstacle.passed && obstacle.x + OBSTACLES.width < PHYSICS.gliderX - PHYSICS.radius) {
        obstacle.passed = true;
        this.passed++;
      }
    }
    while (this.obstacles.length && this.obstacles[0].x + OBSTACLES.width < -10) this.obstacles.shift();
    const last = this.obstacles[this.obstacles.length - 1];
    if (last.x <= WORLD.width - OBSTACLES.spacing) this.spawn(last.x + OBSTACLES.spacing);
  }

  private spawn(x: number): void {
    const gap = Math.max(OBSTACLES.gapMin, OBSTACLES.gapStart - OBSTACLES.gapShrink * this.created);
    const min = OBSTACLES.margin + gap / 2;
    const max = WORLD.height - OBSTACLES.margin - gap / 2;
    const low = Math.max(min, this.lastCenter - OBSTACLES.maxShift);
    const high = Math.min(max, this.lastCenter + OBSTACLES.maxShift);
    const center = low + this.rng.next() * (high - low);
    this.lastCenter = center;
    this.obstacles.push({ x, gapTop: center - gap / 2, gapBottom: center + gap / 2, index: this.created++, passed: false });
  }
}`},collision:{file:`src/app/playground/games/neural-flight/neural-flight.world.ts`,code:`/** C\xEDrculo \xD7 ret\xE2ngulos do portal (acima e abaixo da abertura) e bordas do mundo */
export function collides(world: FlightWorld, y: number): boolean {
  const r = PHYSICS.radius;
  if (y - r < 0 || y + r > WORLD.height) return true;
  const cx = PHYSICS.gliderX;
  for (const o of world.obstacles) {
    if (o.x > cx + r || o.x + OBSTACLES.width < cx - r) continue;
    // Ponto do portal mais pr\xF3ximo do centro do c\xEDrculo
    const nearestX = Math.max(o.x, Math.min(cx, o.x + OBSTACLES.width));
    const dx = cx - nearestX;
    if (y < o.gapTop + r) {
      const dy = y - Math.min(y, o.gapTop);
      if (dx * dx + dy * dy < r * r) return true;
    }
    if (y > o.gapBottom - r) {
      const dy = Math.max(y, o.gapBottom) - y;
      if (dx * dx + dy * dy < r * r) return true;
    }
  }
  return false;
}`},sensors:{file:`src/app/playground/games/neural-flight/neural-flight.world.ts`,code:`/**
 * As cinco entradas da rede, normalizadas para aproximadamente [-1, 1]:
 * altura, velocidade vertical, dist\xE2ncia at\xE9 o pr\xF3ximo portal e dist\xE2ncias
 * verticais at\xE9 o topo e a base da abertura.
 */
export function sense(world: FlightWorld, y: number, vy: number, out: Float64Array): Float64Array {
  const next = world.next;
  out[0] = (y / WORLD.height) * 2 - 1;
  out[1] = Math.max(-1, Math.min(1, vy / PHYSICS.maxFall));
  out[2] = Math.max(0, Math.min(1, (next.x + OBSTACLES.width - PHYSICS.gliderX) / WORLD.width));
  out[3] = (next.gapTop - y) / WORLD.height;
  out[4] = (next.gapBottom - y) / WORLD.height;
  return out;
}`},"glider-physics":{file:`src/app/playground/games/neural-flight/neural-flight.world.ts`,code:`/** Integra\xE7\xE3o de Euler semi-impl\xEDcita com passo fixo: impulso (se permitido), gravidade, limite de queda */
export function integrate(state: { y: number; vy: number; cooldown: number }, flap: boolean): boolean {
  let flapped = false;
  if (flap && state.cooldown <= 0) {
    state.vy = PHYSICS.flapVelocity;
    state.cooldown = PHYSICS.minFlapTicks;
    flapped = true;
  }
  state.vy = Math.min(PHYSICS.maxFall, state.vy + PHYSICS.gravity * DT);
  state.y += state.vy * DT;
  if (state.cooldown > 0) state.cooldown--;
  return flapped;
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
}`}};var Rt=[`canvas`];var Vt=[`board`];function Gt(i,o){if(i&1&&(Ci(0,`span`),uw(1),qc()),i&2){AD(2);let e=Iw(1);Zv(),vh(e.paused)}}function Bt(i,o){if(i&1&&(Ci(0,`span`,24),uw(1),qc()),i&2){AD(2);let e=Iw(0);Zv(),vh(e.noNetwork)}}function Ht(i,o){if(i&1){let e=CD();Ci(0,`button`,26),Xp(`click`,function(n){return hu(e),AD(2).start(),gu(n.stopPropagation())}),uw(1),qc()}if(i&2){let e=AD(2),t=Iw(1);Zv(),Yc(` `,e.phase()===`paused`?t.resume:t.start,` `)}}function zt(i,o){if(i&1&&(Ci(0,`div`,23),fD(1,Gt,2,1,`span`),fD(2,Bt,2,1,`span`,24)(3,Ht,2,1,`button`,25),qc()),i&2){let e=AD(),t=Iw(2);uh(`nf-overlay-dev`,e.devMode()&&e.phase()===`paused`),Zv(),hD(e.phase()===`paused`?1:-1),Zv(),hD(t===`demo`&&!e.demoAvailable()?2:3)}}function Wt(i,o){if(i&1){let e=CD();Ci(0,`button`,27),Xp(`click`,function(){hu(e);let n=AD();return gu(n.flap())}),uw(1),qc()}if(i&2){AD();let e=Iw(0);Zv(),vh(e.flap)}}function Ut(i,o){if(i&1&&(Ci(0,`p`,28),uw(1),Ci(2,`strong`),uw(3),qc()()),i&2){AD(2);let e=Iw(0);Zv(),Yc(``,e.networkSource,`: `),Zv(2),vh(e.sources[o])}}function $t(i,o){if(i&1&&(fD(0,Ut,4,2,`p`,28),Ci(1,`p`,28),uw(2),qc()),i&2){let e,t=AD(),n=Iw(0);hD((e=t.demoSource())?0:-1,e),Zv(2),vh(n.comparisonText(t.humanBest(),t.aiBest()))}}function qt(i,o){if(i&1){let e=CD();Ci(0,`app-option-picker`,29),Xp(`valueChange`,function(n){hu(e);let a=AD();return gu(a.setSpeed(n))}),qc()}if(i&2){let e=AD(),t=Iw(0);Gp(`label`,t.speed)(`options`,e.speedOptions)(`value`,e.speedKey())(`disabled`,e.accelerated())}}function Yt(i,o){if(i&1){let e=CD();Ci(0,`button`,30),Xp(`click`,function(){hu(e);let n=AD();return gu(n.pause())}),uw(1),qc()}if(i&2){AD();let e=Iw(1);Zv(),vh(e.pause)}}function jt(i,o){if(i&1){let e=CD();Ci(0,`button`,31),Xp(`click`,function(){hu(e);let n=AD();return gu(n.start())}),uw(1),qc()}if(i&2){let e=AD(),t=Iw(1),n=Iw(2);Gp(`disabled`,n===`demo`&&!e.demoAvailable()),Zv(),Yc(` `,e.phase()===`paused`?t.resume:t.start,` `)}}function Xt(i,o){if(i&1){let e=CD();Ci(0,`button`,32),Xp(`click`,function(){hu(e);let n=AD();return gu(n.restartTraining())}),uw(1),qc()}if(i&2){AD();let e=Iw(0);Zv(),vh(e.restartTraining)}}function Jt(i,o){if(i&1){let e=CD();Ci(0,`button`,33),Xp(`click`,function(){hu(e);let n=AD();return gu(n.restart())}),uw(1),qc()}if(i&2){let e=AD(),t=Iw(1),n=Iw(2);Gp(`disabled`,n===`demo`&&!e.demoAvailable()),Zv(),vh(t.restart)}}function Kt(i,o){if(i&1&&(Ci(0,`section`,36)(1,`h3`),uw(2),qc(),zp(3,`app-network-view`,40),qc()),i&2){let e=AD(2),t=Iw(0);Zv(2),vh(t.network),Zv(),Gp(`snapshot`,e.network())(`inputLabels`,t.inputs)(`outputLabel`,t.output)(`positiveLabel`,t.positive)(`negativeLabel`,t.negative)(`description`,t.networkDescription)}}function Qt(i,o){if(i&1&&(Ci(0,`div`)(1,`dt`),uw(2),qc(),Ci(3,`dd`),uw(4),qc()()),i&2){let e=o.$implicit,t=o.$index;AD(2);let n=Iw(0);Zv(2),vh(n.inputs[t]),Zv(2),vh(e.toFixed(3))}}function Zt(i,o){if(i&1){let e=CD();Ci(0,`li`)(1,`label`)(2,`input`,39),Xp(`change`,function(){hu(e);let n=AD(2);return gu(n.toggleDisplay(`showAll`))}),qc(),uw(3),qc()()}if(i&2){let e=AD(2),t=Iw(0);Zv(2),Gp(`checked`,e.showAll()),Zv(),Yc(` `,t.showAll)}}function en(i,o){if(i&1){let e=CD();Ci(0,`button`,31),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.finishGeneration())}),uw(1),qc()}if(i&2){let e=AD(3),t=Iw(0);Gp(`disabled`,e.phase()===`running`||e.phase()===`over`||e.accelerated()),Zv(),Yc(` `,t.nextGeneration,` `)}}function tn(i,o){if(i&1&&(Ci(0,`p`,41),uw(1),qc()),i&2){let e=AD(4),t=Iw(0);Zv(),Eh(`#`,e.highlight()+1,`: `,t.dead)}}function nn(i,o){if(i&1){let e=CD();Ci(0,`button`,31),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.toggleAccelerated())}),uw(1),qc(),Ci(2,`p`,41),uw(3),qc(),Ci(4,`fieldset`,42)(5,`legend`),uw(6),qc(),Ci(7,`label`,43)(8,`input`,39),Xp(`change`,function(){hu(e);let n=AD(3);return gu(n.follow())}),qc(),uw(9),qc(),Ci(10,`div`,44)(11,`button`,30),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.selectAgent(n.highlight()-1))}),uw(12),qc(),Ci(13,`label`,45)(14,`span`,46),uw(15),qc(),Ci(16,`input`,47),Xp(`change`,function(n){hu(e);let a=AD(3);return gu(a.selectAgent(n.target.valueAsNumber-1))}),qc()(),Ci(17,`button`,30),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.selectAgent(n.highlight()+1))}),uw(18),qc()(),fD(19,tn,2,2,`p`,41),Ci(20,`p`,41),uw(21),qc()()}if(i&2){let e=AD(3),t=Iw(0);uh(`pg-btn-active`,e.accelerated()),Gp(`disabled`,e.phase()===`over`),qp(`aria-pressed`,e.accelerated()),Zv(),Yc(` `,e.accelerated()?t.acceleratedOff:t.acceleratedOn,` `),Zv(2),vh(t.acceleratedNote(e.usesWorker())),Zv(3),vh(t.agent),Zv(2),Gp(`checked`,e.selected()===null),Zv(),Yc(` `,t.followBest),Zv(3),vh(t.previous),Zv(3),vh(t.agentNumber),Zv(),Gp(`max`,e.hud().population)(`numValue`,e.highlight()+1),Zv(2),vh(t.next),Zv(),hD(e.highlightAlive()?-1:19),Zv(2),vh(t.leaderNote)}}function on(i,o){if(i&1){let e=CD();Ci(0,`section`,36)(1,`h3`),uw(2),qc(),Ci(3,`div`,15)(4,`button`,31),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.stepOnce())}),uw(5),qc(),fD(6,en,2,2,`button`,17),qc(),fD(7,nn,22,16),qc()}if(i&2){let e=AD(2),t=Iw(0),n=Iw(2);Zv(2),vh(t.training),Zv(2),Gp(`disabled`,e.phase()===`running`||e.phase()===`over`||e.accelerated()),Zv(),Yc(` `,t.step,` `),Zv(),hD(n===`training`?6:-1),Zv(),hD(n===`training`?7:-1)}}function an(i,o){if(i&1){let e=CD();Ci(0,`label`,51)(1,`span`),uw(2),qc(),Ci(3,`input`,55),Xp(`input`,function(n){let a=hu(e).$implicit,s=AD(3);return gu(s.updateDraft(a,n.target.value))}),qc()()}if(i&2){let e=o.$implicit;AD();let t=Iw(12),n=AD(2),a=Iw(0);Zv(2),vh(a.configField[e]),Zv(),Gp(`min`,n.limits[e].min)(`max`,n.limits[e].max)(`step`,n.limits[e].integer?1:.01)(`numValue`,t[e])}}function rn(i,o){if(i&1&&(Ci(0,`p`,52),uw(1),qc()),i&2){AD(3);let e=Iw(0);Zv(),vh(e.applied)}}function sn(i,o){if(i&1&&(Ci(0,`p`,53),uw(1),qc()),i&2){AD(3);let e=Iw(0);Zv(),vh(e.invalidConfig)}}function ln(i,o){if(i&1){let e=CD();Ci(0,`div`,54)(1,`p`),uw(2),qc(),Ci(3,`div`,15)(4,`button`,32),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.confirmRestart())}),uw(5),qc(),Ci(6,`button`,30),Xp(`click`,function(){hu(e);let n=AD(3);return gu(n.cancelRestart())}),uw(7),qc()()()}if(i&2){AD(3);let e=Iw(0);Zv(2),vh(e.restartNeeded),Zv(3),vh(e.confirmRestart),Zv(2),vh(e.cancel)}}function dn(i,o){if(i&1){let e=CD();Ci(0,`section`,36)(1,`h3`),uw(2),qc(),Ci(3,`div`,48),zp(4,`app-evolution-chart`,49)(5,`app-evolution-chart`,49)(6,`app-evolution-chart`,49),qc(),Ci(7,`p`,41),uw(8),qc()(),Ci(9,`section`,36)(10,`h3`),uw(11),qc(),Nh(12),Ci(13,`div`,50),yD(14,an,4,5,`label`,51,mD),Ci(16,`app-option-picker`,12),Xp(`valueChange`,function(n){hu(e);let a=AD(2);return gu(a.updateDraft(`selection`,n))}),qc()(),Ci(17,`div`,15)(18,`button`,33),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.applyConfig())}),uw(19),qc(),Ci(20,`button`,30),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.restoreDefaults())}),uw(21),qc()(),fD(22,rn,2,1,`p`,52)(23,sn,2,1,`p`,53)(24,ln,8,3,`div`,54),qc()}if(i&2){let e,t=AD(2),n=Iw(0);Zv(2),vh(n.charts),Zv(2),Gp(`title`,n.chartFitness)(`series`,t.fitnessSeries())(`labels`,t.generations())(`xLabel`,n.generationAxis)(`emptyText`,n.chartEmpty)(`tableLabel`,n.chartTable)(`hint`,n.chartHint),Zv(),Gp(`title`,n.chartScore)(`series`,t.scoreSeries())(`labels`,t.generations())(`xLabel`,n.generationAxis)(`emptyText`,n.chartEmpty)(`tableLabel`,n.chartTable)(`hint`,n.chartHint),Zv(),Gp(`title`,n.chartDiversity)(`series`,t.diversitySeries())(`labels`,t.generations())(`xLabel`,n.generationAxis)(`emptyText`,n.chartEmpty)(`tableLabel`,n.chartTable)(`hint`,n.chartHint),Zv(2),vh(n.diversityNote),Zv(3),vh(n.config),Zv();let a=Ew(t.draft());Zv(2),vD(t.configKeys),Zv(2),Gp(`label`,n.configField.selection)(`options`,t.selectionOptions())(`value`,a.selection),Zv(2),Gp(`disabled`,t.accelerated()),Zv(),vh(n.apply),Zv(2),vh(n.restoreDefaults),Zv(),hD((e=t.configMessage())===`applied`?22:e===`invalid`?23:e===`restart`?24:-1)}}function cn(i,o){if(i&1&&(Ci(0,`p`)(1,`strong`),uw(2),qc(),uw(3),qc()),i&2){let e=o;AD(3);let t=Iw(0);Zv(2),vh(t.sources[e.source]),Zv(),Yc(` — `,t.bestInfo(e.fitness,e.score,e.generation),` `)}}function pn(i,o){if(i&1&&(Ci(0,`p`,41),uw(1),qc()),i&2){AD(3);let e=Iw(0);Zv(),vh(e.noBest)}}function un(i,o){if(i&1&&(Ci(0,`p`,59),uw(1),qc()),i&2){let e=AD(3);uh(`nf-error`,e.fileError()),qp(`role`,e.fileError()?`alert`:`status`),Zv(),vh(o)}}function hn(i,o){if(i&1){let e=CD();Ci(0,`section`,36)(1,`h3`),uw(2),qc(),fD(3,cn,4,2,`p`)(4,pn,2,1,`p`,41),Ci(5,`div`,15)(6,`button`,31),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.saveBest())}),uw(7),qc(),Ci(8,`button`,30),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.loadSaved())}),uw(9),qc(),Ci(10,`button`,31),Xp(`click`,function(){hu(e);let n=AD(2);return gu(n.exportBest())}),uw(11),qc(),Ci(12,`label`,56),uw(13),Ci(14,`input`,57),Xp(`change`,function(n){hu(e);let a=AD(2);return gu(a.importFile(n))}),qc()()(),fD(15,un,2,4,`p`,58),qc()}if(i&2){let e,t,n=AD(2),a=Iw(0);Zv(2),vh(a.files),Zv(),hD((e=n.fileInfo())?3:4,e),Zv(3),Gp(`disabled`,!n.hasBest()),Zv(),vh(a.save),Zv(2),vh(a.load),Zv(),Gp(`disabled`,!n.hasBest()),Zv(),vh(a.export),Zv(2),Yc(` `,a.import,` `),Zv(2),hD((t=n.fileMessage())?15:-1,t)}}function mn(i,o){if(i&1){let e=CD();Ci(0,`section`,21)(1,`header`,34)(2,`h2`),uw(3),qc(),Ci(4,`p`),uw(5),qc()(),Ci(6,`div`,35),fD(7,Kt,4,7,`section`,36),Ci(8,`section`,36)(9,`h3`),uw(10),qc(),Ci(11,`dl`,37),yD(12,Qt,5,2,`div`,null,gD),qc(),Ci(14,`h3`),uw(15),qc(),Ci(16,`ul`,38),fD(17,Zt,4,2,`li`),Ci(18,`li`)(19,`label`)(20,`input`,39),Xp(`change`,function(){hu(e);let n=AD();return gu(n.toggleDisplay(`sensors`))}),qc(),uw(21),qc()(),Ci(22,`li`)(23,`label`)(24,`input`,39),Xp(`change`,function(){hu(e);let n=AD();return gu(n.toggleDisplay(`hitboxes`))}),qc(),uw(25),qc()()()(),fD(26,on,8,5,`section`,36),qc(),fD(27,dn,25,32),fD(28,hn,16,9,`section`,36),qc()}if(i&2){let e=AD(),t=Iw(0),n=Iw(2);qp(`aria-label`,t.devTitle),Zv(3),vh(t.devTitle),Zv(2),vh(t.devIntro),Zv(2),hD(n!==`classic`?7:-1),Zv(3),vh(t.sensorsTitle),Zv(2),vD(e.sensorValues()),Zv(3),vh(t.display),Zv(2),hD(n===`training`?17:-1),Zv(3),Gp(`checked`,e.showSensors()),Zv(),Yc(` `,t.sensors),Zv(3),Gp(`checked`,e.showHitboxes()),Zv(),Yc(` `,t.hitboxes),Zv(),hD(n!==`classic`?26:-1),Zv(),hD(n===`training`?27:-1),Zv(),hD(n!==`classic`?28:-1)}}var I=`neural-flight`;var vt=[`classic`,`training`,`demo`];var Ne=300;var gn=100;var fn=i=>{let o=i;return typeof o==`object`&&o!==null&&[`dev`,`showAll`,`sensors`,`hitboxes`].every(e=>typeof o[e]==`boolean`)};var Ae=i=>Te(JSON.stringify(i??null)).ok;var Me=()=>Math.floor(Math.random()*2**32);var gi=(()=>{class i extends k$2{constructor(){super(),this.records=D(D$1),this.content=dt,this.snippets=ft,this.t=M$2(lt),this.pg=k$1(),this.width=T.width,this.height=T.height,this.limits=oe,this.configKeys=Object.keys(oe),this.display=this.records.load(I,`display`,fn,{dev:!0,showAll:!0,sensors:!0,hitboxes:!1}),this.mode=Go(this.records.preference(I,`mode`,vt,`classic`)),this.devMode=Go(this.display.dev),this.showAll=Go(this.display.showAll),this.showSensors=Go(this.display.sensors),this.showHitboxes=Go(this.display.hitboxes),this.speed=Go(1),this.accelerated=Go(!1),this.config=Go(this.records.load(I,`config`,ae,_e)),this.draft=Go(F({},this.config())),this.configMessage=Go(null),this.fileMessage=Go(null),this.fileError=Go(!1),this.selected=Go(null),this.hud=Go({score:0,generation:1,alive:0,population:0}),this.history=Go([]),this.network=Go(null),this.sensorValues=Go([]),this.bestInfo=Go(null),this.demoSource=Go(null),this.endMessage=Go(``),this.showResult=Go(!1),this.newRecord=Go(!1),this.humanBest=Go(this.records.best(I,`classic`)?.value??0),this.aiBest=Go(this.records.best(I,`ai-demo`)?.value??0),this.trainer=null,this.classic=new U(1,Me()),this.demo=null,this.demoNetwork=null,this.importedFile=null,this.flapQueued=!1,this.accelerator=null,this.lastPanel=0,this.canvas=$P(`canvas`),this.board=$P.required(`board`),this.modeOptions=Fw(()=>vt.map(e=>({value:e,label:this.t().modes[e]}))),this.speedOptions=Ke.map(e=>({value:`${e}`,label:`${e}\xD7`})),this.selectionOptions=Fw(()=>[{value:`tournament`,label:this.t().selection.tournament},{value:`roulette`,label:this.t().selection.roulette}]),this.usesWorker=Go(typeof Worker<`u`),this.stats=Fw(()=>{let e=this.t(),t=this.hud(),n=this.bestInfo();switch(this.mode()){case`classic`:return[{label:e.stats.score,value:t.score},{label:e.stats.best,value:this.humanBest()}];case`training`:return[{label:e.stats.generation,value:t.generation},{label:e.stats.alive,value:`${t.alive}/${t.population}`},{label:e.stats.score,value:t.score},{label:e.stats.bestScore,value:n?.score??0},{label:e.stats.bestFitness,value:n?n.fitness.toFixed(1):`0`}];case`demo`:return[{label:e.stats.score,value:t.score},{label:e.stats.aiBest,value:this.aiBest()},{label:e.stats.humanBest,value:this.humanBest()}]}}),this.status=Fw(()=>{let e=this.t(),t=this.mode();switch(this.phase()){case`ready`:return t===`demo`&&!this.demoAvailable()?e.noNetwork:e.ready[t];case`paused`:return this.pg().pausedHint.replace(` P `,` P/Esc `);case`over`:return this.endMessage();default:return e.running[t]}}),this.demoAvailable=Go(!1),this.fitnessSeries=Fw(()=>{let e=this.history(),t=this.t();return[{label:t.bestSeries,slot:1,values:e.map(n=>n.bestFitness)},{label:t.meanSeries,slot:2,dashed:!0,values:e.map(n=>n.meanFitness)}]}),this.scoreSeries=Fw(()=>{let e=this.history(),t=this.t();return[{label:t.bestSeries,slot:1,values:e.map(n=>n.bestScore)},{label:t.meanSeries,slot:2,dashed:!0,values:e.map(n=>n.meanObstacles)}]}),this.diversitySeries=Fw(()=>[{label:this.t().diversitySeries,slot:1,values:this.history().map(e=>e.diversity)}]),this.generations=Fw(()=>this.history().map(e=>e.generation)),this.hasBest=Fw(()=>this.bestInfo()!==null||this.demoSource()===`imported`||this.demoSource()===`saved`),this.fileInfo=Fw(()=>{let e=this.demoSource(),t=this.bestInfo();return(e===`imported`||e===`saved`)&&this.importedFile?{source:e,fitness:this.importedFile.fitness,score:this.importedFile.score,generation:this.importedFile.generation}:t?F({source:`trained`},t):null}),this.refreshDemoAvailability()}ngAfterViewInit(){this.render()}ngOnDestroy(){super.ngOnDestroy(),this.accelerator?.destroy(),this.accelerator=null}setMode(e){this.stopAccelerated(),this.mode.set(e),this.records.savePreference(I,`mode`,e),this.reset()}toggleDev(){this.devMode.update(e=>!e),this.saveDisplay(),this.refreshPanels(!0)}toggleDisplay(e){(e===`showAll`?this.showAll:e===`sensors`?this.showSensors:this.showHitboxes).update(n=>!n),this.saveDisplay(),this.render()}speedKey(){return`${this.speed()}`}setSpeed(e){this.speed.set(Number(e))}follow(){this.selected.set(null),this.refreshPanels(!0)}selectAgent(e){let t=this.currentFlock().count;Number.isFinite(e)&&(this.selected.set((Math.round(e)%t+t)%t),this.refreshPanels(!0))}highlight(){let e=this.selected();return this.mode()!==`training`?0:e??this.trainer?.leader??0}flap(){this.mode()!==`classic`||this.phase()===`over`||(this.flapQueued=!0,this.phase()!==`running`&&this.start())}onKeydown(e){let t=e.key;t===` `||t===`ArrowUp`||t===`w`||t===`W`?(e.preventDefault(),this.mode()===`classic`?this.flap():t===` `&&this.togglePause()):t===`p`||t===`P`||t===`Escape`?(e.preventDefault(),this.togglePause()):t===`Enter`&&(e.preventDefault(),this.phase()===`over`?this.restart():this.phase()!==`running`&&this.start())}onPointerDown(e){this.mode()!==`classic`||e.target.closest(`button`)||(e.preventDefault(),this.flap())}start(){if(this.mode()===`demo`&&!this.prepareDemo()){this.render();return}this.mode()===`training`&&this.accelerated()||super.start()}pause(){super.pause(),this.refreshPanels(!0)}stepOnce(){this.phase()===`running`||this.accelerated()||this.phase()===`ready`&&this.mode()===`demo`&&!this.prepareDemo()||(this.update(),this.render(),this.refreshPanels(!0))}finishGeneration(){if(this.mode()!==`training`||this.accelerated())return;let e=this.ensureTrainer(),t=e.runGeneration();t&&this.onGeneration(t),e.done&&this.completeTraining(),this.render(),this.refreshPanels(!0)}restartTraining(e=this.config()){this.stopAccelerated(),this.loop.stop(),this.config.set(F({},e)),this.records.save(I,`config`,e),this.trainer=new W(e),this.history.set([]),this.bestInfo.set(null),this.selected.set(null),this.phase.set(`ready`),this.refreshPanels(!0),this.render()}toggleAccelerated(){if(this.accelerated()){this.stopAccelerated();return}let e=this.ensureTrainer();e.done||(this.loop.stop(),this.phase()===`running`&&this.phase.set(`paused`),this.accelerator??=new me(t=>this.onAccelerator(t)),this.usesWorker.set(this.accelerator.usesWorker),this.accelerated.set(!0),this.accelerator.start(e.snapshot()),this.render())}updateDraft(e,t){this.draft.update(n=>G$1(F({},n),{[e]:e===`selection`?t:Number(t)})),this.configMessage.set(null)}restoreDefaults(){this.draft.set(F({},_e)),this.configMessage.set(null)}applyConfig(){let e=this.draft();if(!ae(e)){this.configMessage.set(`invalid`);return}if(this.trainer&&ce.some(t=>e[t]!==this.trainer.config[t])){this.configMessage.set(`restart`);return}this.config.set(F({},e)),this.records.save(I,`config`,e),this.trainer?.updateConfig(e),this.configMessage.set(`applied`)}confirmRestart(){this.configMessage.set(null),this.restartTraining(this.draft())}cancelRestart(){this.configMessage.set(null)}saveBest(){let e=this.bestFile();e&&(this.records.save(I,`best-network`,e),this.notify(this.t().saved,!1),this.refreshDemoAvailability())}loadSaved(){let e=this.records.load(I,`best-network`,Ae,null);if(!e){this.notify(this.t().nothingSaved,!0);return}this.importedFile=e,this.demoSource.set(`saved`),this.demoAvailable.set(!0),this.notify(this.t().loaded,!1)}exportBest(){let e=this.bestFile();if(!e)return;let t=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),n=URL.createObjectURL(t),a=document.createElement(`a`);a.href=n,a.download=`neural-flight-g${e.generation}.json`,a.click(),setTimeout(()=>URL.revokeObjectURL(n))}importFile(e){return M$1(this,null,function*(){let t=e.target,n=t.files?.[0];if(t.value=``,!n)return;let a=this.t(),s=n.size>102400?{ok:!1,error:`size`}:Te(yield n.text());if(!s.ok){this.notify(a.importError[s.error],!0);return}this.importedFile=s.file,this.demoSource.set(`imported`),this.demoAvailable.set(!0),this.notify(a.imported,!1)})}interval(){return 1e3/60}resetState(){this.showResult.set(!1),this.newRecord.set(!1),this.flapQueued=!1,this.classic=new U(1,Me()),this.demo=null,this.endMessage.set(``),this.lastPanel=0,this.refreshPanels(!0)}update(){switch(this.mode()){case`classic`:this.classic.step(()=>{let e=this.flapQueued;return this.flapQueued=!1,e}),this.classic.aliveCount||this.finishClassic();break;case`training`:{let e=this.ensureTrainer();for(let t=0;t<this.speed()&&!e.done;t++){let n=e.tick();n&&this.onGeneration(n)}e.done&&this.completeTraining();break}case`demo`:{let e=this.demo,t=this.demoNetwork;if(!e||!t)return;for(let n=0;n<this.speed()&&e.aliveCount&&e.world.passed<300;n++)e.step((a,s)=>t.decide(s));(!e.aliveCount||e.world.passed>=300)&&this.finishDemo();break}}}render(){let e=this.canvas()?.nativeElement;if(!e)return;let t=this.currentFlock(),n=this.mode();pt(e,t,{highlight:this.highlight(),showAll:n===`training`&&this.showAll(),sensors:this.devMode()&&this.showSensors(),hitboxes:this.devMode()&&this.showHitboxes(),message:this.accelerated()?this.t().acceleratedMessage(this.trainer?.generation??1):void 0},this.a11y.reduceMotion()),this.refreshPanels(!1)}currentFlock(){switch(this.mode()){case`training`:return this.ensureTrainer().flock;case`demo`:return this.demo??this.classic;default:return this.classic}}ensureTrainer(){return this.trainer||(this.trainer=new W(this.config())),this.trainer}onGeneration(e){this.history.update(t=>[...t,e]),this.syncBest()}syncBest(){let e=this.trainer?.best;if(!e)return;let t=this.bestInfo();t&&t.fitness===e.fitness&&t.generation===e.generation||(this.bestInfo.set({fitness:e.fitness,score:e.score,generation:e.generation}),this.demoAvailable.set(!0))}completeTraining(){this.endMessage.set(this.t().trainingDone),this.end()}onAccelerator(e){if(e.type===`progress`){this.trainer=new W(e.snapshot.config,e.snapshot),this.onGeneration(e.stats),this.hud.set(this.readHud()),this.render();return}this.restoreTrainer(e.snapshot),this.accelerated.set(!1),e.type===`finished`&&this.trainer?.done&&this.completeTraining(),this.render(),this.refreshPanels(!0)}restoreTrainer(e){this.trainer=new W(e.config,e),this.syncBest()}stopAccelerated(){this.accelerated()&&this.accelerator?.stop()}finishClassic(){let e=this.classic.world.passed;this.endMessage.set(this.t().classicOver),this.end(),this.records.recordGame(I,!1,`classic`),e>0&&this.records.submit(I,`classic`,e,`max`)&&(this.newRecord.set(!0),this.humanBest.set(e)),this.showResult.set(!0)}finishDemo(){let e=this.demo?.world.passed??0;this.endMessage.set(e>=300?this.t().demoLimit(e):this.t().demoOver(e)),this.end(),e>0&&this.records.submit(I,`ai-demo`,e,`max`)&&this.aiBest.set(e)}prepareDemo(){if(this.demo&&this.demoNetwork)return!0;let e=this.resolveDemoNetwork();return e?(this.demoNetwork=e.clone(),this.demo=new U(1,Me()),!0):!1}resolveDemoNetwork(){let e=this.demoSource();if((e===`imported`||e===`saved`)&&this.importedFile)return V.deserialize(this.importedFile);let t=this.trainer?.best;if(t)return this.demoSource.set(`trained`),new V(Float64Array.from(t.genome));let n=this.records.load(I,`best-network`,Ae,null);return n?(this.importedFile=n,this.demoSource.set(`saved`),V.deserialize(n)):null}refreshDemoAvailability(){this.demoAvailable.set(!!this.trainer?.best||!!this.importedFile||this.records.load(I,`best-network`,Ae,null)!==null)}bestFile(){let e=this.demoSource();if((e===`imported`||e===`saved`)&&this.importedFile)return this.importedFile;let t=this.trainer?.best;return t?gt(new V(Float64Array.from(t.genome)),{config:this.trainer.config,fitness:t.fitness,score:t.score,generation:t.generation,date:new Date}):null}notify(e,t){this.fileMessage.set(e),this.fileError.set(t)}readHud(){let e=this.currentFlock();return{score:e.world.passed,generation:this.trainer?.generation??1,alive:e.aliveCount,population:e.count}}refreshPanels(e){let t=performance.now();if(!e&&t-this.lastPanel<gn)return;this.lastPanel=t;let n=this.readHud(),a=this.hud();if((n.score!==a.score||n.generation!==a.generation||n.alive!==a.alive||n.population!==a.population)&&this.hud.set(n),!this.devMode())return;let s=this.currentFlock(),u=this.highlight(),f=s.sensors(u);this.sensorValues.set(Array.from(f));let v=this.mode()===`training`?this.trainer?.networks[u]:this.mode()===`demo`?this.demoNetwork:null;if(!v){this.network.set(null);return}let D=v.forward(f);this.network.set({genome:v.genome,inputs:Float64Array.from(f),hidden:Float64Array.from(v.hidden),output:D})}saveDisplay(){this.records.save(I,`display`,{dev:this.devMode(),showAll:this.showAll(),sensors:this.showSensors(),hitboxes:this.showHitboxes()})}highlightAlive(){return!!this.currentFlock().alive[this.highlight()]}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=yI({type:i,selectors:[[`app-neural-flight`]],viewQuery:function(t,n){t&1&&oh(n.canvas,Rt,5)(n.board,Vt,5),t&2&&jD(2)},features:[Sp],decls:30,vars:29,consts:[[`board`,``],[`canvas`,``],[`game`,`neural-flight`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`nf-hint`,1,`pg-focus`,`nf-board`,3,`keydown`,`pointerdown`],[`aria-hidden`,`true`,1,`pg-canvas`],[1,`pg-overlay`,3,`nf-overlay-dev`],[`id`,`nf-hint`,1,`pg-hint`,`pg-desktop`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,`nf-flap`,`pg-touch`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`],[3,`items`],[3,`label`,`options`,`value`,`disabled`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`nf-dev-toggle`,3,`click`],[`id`,`nf-dev`,1,`nf-dev`],[`kind`,`lose`,3,`playAgain`,`closed`,`open`,`message`,`newRecord`],[1,`pg-overlay`],[1,`nf-overlay-text`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,`nf-flap`,`pg-touch`,3,`click`],[1,`nf-note`],[3,`valueChange`,`label`,`options`,`value`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[1,`nf-dev-head`],[1,`nf-grid`],[1,`nf-card`],[1,`nf-sensors`],[1,`nf-checks`],[`type`,`checkbox`,3,`change`,`checked`],[3,`snapshot`,`inputLabels`,`outputLabel`,`positiveLabel`,`negativeLabel`,`description`],[1,`pg-hint`],[1,`nf-agent`],[1,`nf-inline`],[1,`nf-agent-row`],[1,`nf-number`],[1,`visually-hidden`],[`type`,`number`,`min`,`1`,3,`change`,`max`,`numValue`],[1,`nf-charts`],[3,`title`,`series`,`labels`,`xLabel`,`emptyText`,`tableLabel`,`hint`],[1,`nf-config`],[1,`nf-field`],[`role`,`status`,1,`nf-msg`],[`role`,`alert`,1,`nf-msg`,`nf-error`],[`role`,`alert`,1,`nf-msg`,`nf-warn`],[`type`,`number`,3,`input`,`min`,`max`,`step`,`numValue`],[1,`btn-x`,`btn-ghost-x`,`nf-file`],[`type`,`file`,`accept`,`application/json,.json`,1,`visually-hidden`,3,`change`],[1,`nf-msg`,3,`nf-error`],[1,`nf-msg`]],template:function(t,n){if(t&1&&(Nh(0)(1)(2),Ci(3,`app-game-page`,2)(4,`div`,3)(5,`div`,4)(6,`p`,5),uw(7),qc(),Ci(8,`div`,6,0),Xp(`keydown`,function(s){return n.onKeydown(s)})(`pointerdown`,function(s){return n.onPointerDown(s)}),zp(10,`canvas`,7,1),fD(12,zt,4,4,`div`,8),qc(),Ci(13,`p`,9),uw(14),qc(),fD(15,Wt,2,1,`button`,10),qc(),Ci(16,`aside`,11)(17,`app-option-picker`,12),Xp(`valueChange`,function(s){return n.setMode(s)}),qc(),zp(18,`app-game-stats`,13),fD(19,$t,3,2),fD(20,qt,1,4,`app-option-picker`,14),Ci(21,`div`,15),fD(22,Yt,2,1,`button`,16)(23,jt,2,2,`button`,17),fD(24,Xt,2,1,`button`,18)(25,Jt,2,2,`button`,19),qc(),Ci(26,`button`,20),Xp(`click`,function(){return n.toggleDev()}),uw(27),qc()()(),fD(28,mn,29,14,`section`,21),Ci(29,`app-result-dialog`,22),Xp(`playAgain`,function(){return n.restart()})(`closed`,function(){return n.showResult.set(!1)}),qc()()),t&2){let a=Ew(n.t());Zv();let s=Ew(n.pg());Zv();let u=Ew(n.mode());Zv(),Gp(`content`,n.content)(`snippets`,n.snippets),Zv(4),vh(n.status()),Zv(),qp(`aria-label`,a.canvas(a.modes[u],n.hud().score)),Zv(2),lh(`aspect-ratio`,n.width+` / `+n.height),Zv(2),hD((n.phase()===`ready`||n.phase()===`paused`)&&!n.accelerated()?12:-1),Zv(2),vh(s.focusHint),Zv(),hD(u===`classic`?15:-1),Zv(),qp(`aria-label`,s.controlsLabel),Zv(),Gp(`label`,a.mode)(`options`,n.modeOptions())(`value`,u),Zv(),Gp(`items`,n.stats()),Zv(),hD(u===`demo`?19:-1),Zv(),hD(u!==`classic`?20:-1),Zv(2),hD(n.phase()===`running`?22:n.phase()!==`over`&&!n.accelerated()?23:-1),Zv(2),hD(u===`training`?24:25),Zv(2),uh(`pg-btn-active`,n.devMode()),qp(`aria-pressed`,n.devMode()),Zv(),Yc(` </> `,n.devMode()?a.devOff:a.devOn,` `),Zv(),hD(n.devMode()?28:-1),Zv(),Gp(`open`,n.showResult())(`message`,a.overMessage(n.hud().score))(`newRecord`,n.newRecord())}},dependencies:[v,Gt$1,y,Rt$1,B,nt,dt$1],styles:[`.nf-board[_ngcontent-%COMP%]{position:relative;width:min(100%,380px);touch-action:manipulation;-webkit-user-select:none;user-select:none}.nf-board[_ngcontent-%COMP%]   .pg-canvas[_ngcontent-%COMP%]{width:100%}.nf-board[_ngcontent-%COMP%]   .pg-overlay.nf-overlay-dev[_ngcontent-%COMP%]{inset:auto 8px 8px auto;grid-auto-flow:column;padding:6px 8px;border:1px solid var(--%NS%border);background:color-mix(in srgb,var(--%NS%surface) 92%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none;font-size:.85rem}.nf-overlay-text[_ngcontent-%COMP%]{max-width:280px;font-weight:600}.nf-flap[_ngcontent-%COMP%]{width:min(100%,380px);min-height:56px}.nf-note[_ngcontent-%COMP%]{margin:0;font-size:.88rem;color:var(--%NS%text)}.nf-dev-toggle[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono)}.nf-dev[_ngcontent-%COMP%]{display:grid;gap:16px;margin-top:24px;padding:18px;border:1px dashed var(--%NS%accent-border);border-radius:var(--%NS%radius-lg);background:var(--%NS%surface)}.nf-dev-head[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{margin:0 0 4px;font:700 1.05rem var(--%NS%font-mono);color:var(--%NS%heading)}.nf-dev-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;color:var(--%NS%text-soft)}.nf-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.nf-card[_ngcontent-%COMP%]{display:grid;align-content:start;gap:12px;min-width:0;padding:14px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2)}.nf-card[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{margin:0;font:600 .8rem var(--%NS%font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--%NS%heading)}.nf-card[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.nf-sensors[_ngcontent-%COMP%]{display:grid;gap:4px;margin:0}.nf-sensors[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{display:flex;justify-content:space-between;gap:8px;font-size:.85rem}.nf-sensors[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:600 .85rem var(--%NS%font-mono);color:var(--%NS%heading)}.nf-checks[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.nf-checks[_ngcontent-%COMP%]   label[_ngcontent-%COMP%], .nf-inline[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;cursor:pointer}.nf-checks[_ngcontent-%COMP%]   input[_ngcontent-%COMP%], .nf-inline[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:18px;height:18px;accent-color:var(--%NS%accent)}.nf-agent[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);min-width:0}.nf-agent[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{float:none;width:auto;margin:0;padding:0 4px;font:500 .75rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%text-soft)}.nf-agent-row[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.nf-number[_ngcontent-%COMP%]   input[_ngcontent-%COMP%], .nf-field[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:100%;min-width:0;padding:6px 8px;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface);color:var(--%NS%heading);font:.9rem var(--%NS%font-mono)}.nf-number[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:80px}.nf-charts[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}.nf-config[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;align-items:end}.nf-field[_ngcontent-%COMP%]{display:grid;gap:4px;font-size:.82rem;color:var(--%NS%text)}.nf-msg[_ngcontent-%COMP%]{padding:8px 10px;border-radius:var(--%NS%radius-sm);border:1px solid var(--%NS%accent-border);font-size:.88rem;color:var(--%NS%heading)}.nf-warn[_ngcontent-%COMP%], .nf-error[_ngcontent-%COMP%]{border-color:var(--%NS%warning)}.nf-warn[_ngcontent-%COMP%]{display:grid;gap:8px}.nf-file[_ngcontent-%COMP%]{position:relative;cursor:pointer}.nf-file[_ngcontent-%COMP%]:focus-within{outline:2px solid var(--%NS%accent);outline-offset:2px}`]})}}return i})();export{gi as NeuralFlightComponent};