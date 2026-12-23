import{n as G,t as F}from"./chunk-C32wltt9.js";import{An as hD,Dt as Qv,Ir as zc,Jt as XD,K as Jp,Kn as lh,Kt as Wp,L as Go,M as Gc,Mn as hu,Mr as yh,Nt as TD,Qt as Yc,R as Gp,S as Ew,St as Pw,Tn as gD,Xn as mD,Yn as lw,Zn as mI,ar as qc,br as vh,cr as qp,d as Ce,h as D$1,kn as gu,kr as yD,ln as _u,on as _h,p as Ci,rr as pD,wr as xD,xn as dD,xr as vw,z as HP,zr as zp}from"./chunk-DFDmrXhy.js";import{x as E}from"./main-MBD3Y5SN.js";import{n as o}from"./chunk-CVEPUH0n.js";import{n as v}from"./chunk-BeN1nbEO.js";import{a as o$1,i as g,n as d,o as p,r as f,s as u,t as c}from"./chunk-Dk8FW0gT.js";import"./chunk-DKZxhnYg.js";import{a as h$1,o as m,r as d$1}from"./chunk-BOokSdaj.js";import{t as de$1}from"./chunk-DlSfrqJp.js";import{n as c$1,t as a}from"./chunk-NC_SJR3f.js";import{t as V}from"./chunk-DcPUcovw.js";var Xe=(i,t)=>t.key;var De=(i,t)=>t.id;function Ye(i,t){if(i&1&&(_u(),zp(0,`line`,7)),i&2){let e=t.$implicit;lh(`ad-async`,e.async),Wp(`x1`,e.x1)(`y1`,e.y1)(`x2`,e.x2)(`y2`,e.y2)}}function Je(i,t){if(i&1&&(_u(),Gc(0,`g`),zp(1,`rect`,8),Gc(2,`text`,9),lw(3),zc()()),i&2){let e=t;XD(`ad-cb ad-cb-`+e.state),Wp(`transform`,e.transform),Qv(3),yh(e.text)}}function Ze(i,t){if(i&1&&(_u(),Gc(0,`text`,12),lw(1),zc()),i&2){let e=t.$implicit,n=t.$index,a=xD().$implicit;Wp(`y`,a.labelY+n*15),Qv(),yh(e)}}function et(i,t){if(i&1&&(_u(),Gc(0,`text`,13),lw(1),zc()),i&2){let e=xD().$implicit,n=xD();Wp(`y`,n.boxH/2-10),Qv(),yh(e.status)}}function tt(i,t){if(i&1&&(_u(),zp(0,`rect`,14)(1,`rect`,15)),i&2){let e=xD().$implicit,n=xD();Wp(`x`,-n.boxW/2+8)(`y`,n.boxH/2-5)(`width`,n.boxW-16),Qv(),XD(`ad-load `+e.loadClass),Wp(`x`,-n.boxW/2+8)(`y`,n.boxH/2-5)(`width`,(n.boxW-16)*e.load)}}function nt(i,t){i&1&&(_u(),zp(0,`path`,17))}function at(i,t){if(i&1&&(_u(),Gc(0,`g`),zp(1,`circle`,16),dD(2,nt,1,0,`:svg:path`,17),zc()),i&2){let e=t.$implicit;XD(`ad-inst `+e.cls),Wp(`transform`,e.transform),Qv(2),pD(e.cls===`down`?2:-1)}}function it(i,t){if(i&1&&(_u(),Gc(0,`g`),zp(1,`rect`,10),Gc(2,`text`,11),lw(3),zc(),mD(4,Ze,2,2,`:svg:text`,12,hD),dD(6,et,2,2,`:svg:text`,13),dD(7,tt,2,8),mD(8,at,3,4,`:svg:g`,5,hD),zc()),i&2){let e=t.$implicit,n=xD();XD(`ad-node ad-`+e.kind),Wp(`transform`,e.transform),Qv(),Wp(`x`,-n.boxW/2)(`y`,-n.boxH/2)(`width`,n.boxW)(`height`,n.boxH),Qv(),Wp(`y`,-n.boxH/2+14),Qv(),yh(e.kindLabel),Qv(),yD(e.lines),Qv(2),pD(e.status?6:-1),Qv(),pD(e.load!==null?7:-1),Qv(),yD(e.instances)}}function st(i,t){if(i&1&&(_u(),zp(0,`circle`,18)),i&2){let e=t.$implicit;XD(`ad-dot ad-dot-`+e.kind),Wp(`cx`,e.x)(`cy`,e.y)}}var oe=172;var re=128;var Be=136;var te=74;var ze=24;function ot(i,t=19){if(i.length<=t)return[i];let e=i.split(` `),n=``;for(;e.length&&(n+` `+e[0]).trim().length<=t;)n=(n+` `+e.shift()).trim();let a=e.join(` `);return[n||i.slice(0,t),a.length>t?a.slice(0,t-1)+`…`:a].filter(Boolean)}var $e=(()=>{class i{constructor(){this.nodes=HP.required(),this.edges=HP.required(),this.dots=HP([]),this.breaker=HP(null),this.label=HP.required(),this.boxW=Be,this.boxH=te,this.width=Pw(()=>(Math.max(0,...this.nodes().map(e=>e.x))+1)*oe),this.minY=Pw(()=>Math.min(...this.nodes().map(e=>e.y))),this.height=Pw(()=>(Math.max(0,...this.nodes().map(e=>e.y))-this.minY()+1)*re+ze),this.centers=Pw(()=>new Map(this.nodes().map(e=>[e.id,{x:e.x*oe+oe/2,y:(e.y-this.minY())*re+re/2+ze-10}]))),this.boxes=Pw(()=>this.nodes().map(e=>{let n=this.centers().get(e.id),a=ot(e.label),o=e.view?.instances.length??0;return G(F({},e),{lines:a,labelY:a.length>1?-8:0,transform:`translate(${n.x},${n.y})`,loadClass:(e.load??0)>=.9?`hot`:(e.load??0)>=.7?`warn`:`ok`,instances:o>1||e.view?.instances.some(d=>!d.alive)?e.view.instances.map((d,p)=>({transform:`translate(${(p-(o-1)/2)*14},${te/2+12})`,cls:d.alive?d.draining?`draining`:d.warming?`warming`:`active`:`down`})):[]})})),this.edgeLines=Pw(()=>this.edges().map(e=>{let n=this.centers().get(e.from),a=this.centers().get(e.to),[o,d]=this.clip(n,a),[p,b]=this.clip(a,n);return{key:`${e.from}-${e.to}`,x1:o,y1:d,x2:p,y2:b,async:e.async}})),this.badge=Pw(()=>{let e=this.breaker();if(!e)return null;let n=this.centers().get(e.from),a=this.centers().get(e.to);return!n||!a?null:{transform:`translate(${(n.x+a.x)/2},${Math.min(n.y,a.y)-te/2-14})`,state:e.state,text:e.text}}),this.routes=Pw(()=>{let e=this.nodes().map(d=>d.id),n=new Map(e.map((d,p)=>[d,p])),a$1=e.map(()=>[]);for(let d of this.edges()){let p=n.get(d.from),b=n.get(d.to);a$1[p].push(b),a$1[b].push(p)}let o=new Map;return(d,p)=>{let b=d+`>`+p;if(!o.has(b)){let g=n.get(d),_=n.get(p),z=g===void 0||_===void 0?[]:a(c$1(g,V=>a$1[V],_).parent,g,_).map(V=>e[V]);z.length<2&&(z=[d,p]);let he=this.centers();o.set(b,z.slice(1).map((V,Qe)=>{let me=he.get(z[Qe]),ge=he.get(V),[fe,be]=this.clip(me,ge),[ye,ve]=this.clip(ge,me);return{x1:fe,y1:be,x2:ye,y2:ve,len:Math.hypot(ye-fe,ve-be)}}))}return o.get(b)}}),this.dotPoints=Pw(()=>{let e=this.routes();return this.dots().flatMap(n=>{if(!this.centers().has(n.from)||!this.centers().has(n.to))return[];let a=e(n.from,n.to),o=n.progress*a.reduce((d,p)=>d+p.len,0);for(let d of a){if(o<=d.len||d===a[a.length-1]){let p=d.len?Math.min(1,o/d.len):0;return[{id:n.id,kind:n.kind,x:d.x1+(d.x2-d.x1)*p,y:d.y1+(d.y2-d.y1)*p}]}o-=d.len}return[]})})}clip(e,n){let a=n.x-e.x,o=n.y-e.y,d=a?Be/2/Math.abs(a):1/0,p=o?te/2/Math.abs(o):1/0,b=Math.min(d,p)+.04;return[e.x+a*b,e.y+o*b]}static{this.ɵfac=function(n){return new(n||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-arch-diagram`]],inputs:{nodes:[1,`nodes`],edges:[1,`edges`],dots:[1,`dots`],breaker:[1,`breaker`],label:[1,`label`]},decls:12,vars:4,consts:[[1,`ad-scroll`],[`role`,`img`,1,`ad-svg`],[`id`,`ad-arrow`,`viewBox`,`0 0 10 10`,`refX`,`9`,`refY`,`5`,`markerWidth`,`7`,`markerHeight`,`7`,`orient`,`auto-start-reverse`],[`d`,`M0,0 L10,5 L0,10 z`,1,`ad-arrowhead`],[`marker-end`,`url(#ad-arrow)`,1,`ad-edge`,3,`ad-async`],[3,`class`],[`r`,`4.5`,3,`class`],[`marker-end`,`url(#ad-arrow)`,1,`ad-edge`],[`x`,`-42`,`y`,`-11`,`width`,`84`,`height`,`22`,`rx`,`11`],[`dy`,`4`],[`rx`,`10`,1,`ad-box`],[1,`ad-kind`],[1,`ad-label`],[1,`ad-status`],[`height`,`3`,`rx`,`1.5`,1,`ad-track`],[`height`,`3`,`rx`,`1.5`],[`r`,`5`],[`d`,`M-3,-3 L3,3 M3,-3 L-3,3`],[`r`,`4.5`]],template:function(n,a){if(n&1&&(Gc(0,`div`,0),_u(),Gc(1,`svg`,1)(2,`defs`)(3,`marker`,2),zp(4,`path`,3),zc()(),mD(5,Ye,1,6,`:svg:line`,4,Xe),dD(7,Je,4,4,`:svg:g`,5),mD(8,it,10,11,`:svg:g`,5,De),mD(10,st,1,4,`:svg:circle`,6,De),zc()()),n&2){let o;Qv(),Wp(`viewBox`,`0 0 `+a.width()+` `+a.height())(`width`,a.width())(`aria-label`,a.label()),Qv(4),yD(a.edgeLines()),Qv(2),pD((o=a.badge())?7:-1,o),Qv(),yD(a.boxes()),Qv(2),yD(a.dotPoints())}},styles:[`[_nghost-%COMP%]{display:block}.ad-scroll[_ngcontent-%COMP%]{overflow-x:auto;padding:4px 0}.ad-svg[_ngcontent-%COMP%]{display:block;max-width:100%;height:auto;margin:auto}.ad-edge[_ngcontent-%COMP%]{stroke:var(--%NS%border-strong);stroke-width:2}.ad-async[_ngcontent-%COMP%]{stroke-dasharray:6 5}.ad-arrowhead[_ngcontent-%COMP%]{fill:var(--%NS%border-strong)}.ad-box[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:var(--%NS%border-strong);stroke-width:2}.ad-client[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-frontend[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-bff[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#0284c7}.ad-gateway[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-lb[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#7c3aed}.ad-service[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-worker[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:var(--%NS%accent)}.ad-db[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-cache[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#059669}.ad-broker[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-queue[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#d97706}.ad-external[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#be123c;stroke-dasharray:6 4}text[_ngcontent-%COMP%]{text-anchor:middle;fill:var(--%NS%heading)}.ad-kind[_ngcontent-%COMP%]{font:600 9.5px var(--%NS%font-mono);text-transform:uppercase;letter-spacing:.06em;fill:var(--%NS%text-soft)}.ad-label[_ngcontent-%COMP%]{font-size:12px;font-weight:700}.ad-status[_ngcontent-%COMP%]{font:10.5px var(--%NS%font-mono);fill:var(--%NS%text)}.ad-track[_ngcontent-%COMP%]{fill:var(--%NS%border)}.ad-load.ok[_ngcontent-%COMP%]{fill:#16a34a}.ad-load.warn[_ngcontent-%COMP%]{fill:#d97706}.ad-load.hot[_ngcontent-%COMP%]{fill:#dc2626}.ad-inst[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%accent);stroke:var(--%NS%accent);stroke-width:1.5}.ad-inst.warming[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface)}.ad-inst.draining[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke-dasharray:2 2}.ad-inst.down[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:#dc2626}.ad-inst[_ngcontent-%COMP%]   path[_ngcontent-%COMP%]{stroke:#dc2626;stroke-width:1.5}.ad-cb[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke-width:2}.ad-cb[_ngcontent-%COMP%]   text[_ngcontent-%COMP%]{font:700 10.5px var(--%NS%font-mono)}.ad-cb-closed[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#dcfce7;stroke:#16a34a}.ad-cb-open[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#fee2e2;stroke:#dc2626}.ad-cb-half-open[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#fef3c7;stroke:#d97706}.ad-cb[_ngcontent-%COMP%]   text[_ngcontent-%COMP%]{fill:#111827}.ad-dot[_ngcontent-%COMP%]{stroke:var(--%NS%surface);stroke-width:1.5}.ad-dot-request[_ngcontent-%COMP%]{fill:#2563eb}.ad-dot-async[_ngcontent-%COMP%]{fill:#d97706}.ad-dot-ok[_ngcontent-%COMP%]{fill:#16a34a}.ad-dot-fallback[_ngcontent-%COMP%]{fill:#ca8a04}.ad-dot-error[_ngcontent-%COMP%], .ad-dot-rejected[_ngcontent-%COMP%], .ad-dot-timeout[_ngcontent-%COMP%]{fill:#dc2626}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-request[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-request[_ngcontent-%COMP%]{fill:#60a5fa}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-ok[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-ok[_ngcontent-%COMP%]{fill:#4ade80}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-error[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-error[_ngcontent-%COMP%], html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-rejected[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-rejected[_ngcontent-%COMP%]{fill:#f87171}`]})}}return i})();var je={"dot-route":{file:`src/app/engineering-playground/labs/architecture-lab/arch-diagram.component.ts`,code:`/**
 * Rota visual entre dois n\xF3s: respostas voltam ao cliente atravessando os componentes do
 * caminho. A rota \xE9 o menor caminho no grafo de arestas (o mesmo BFS do Algorithm Lab),
 * e cada trecho vai de borda a borda das caixas.
 */
private readonly routes = computed(() => {
  const ids = this.nodes().map((n) => n.id);
  const index = new Map(ids.map((id, i) => [id, i]));
  const adj: number[][] = ids.map(() => []);
  for (const e of this.edges()) {
    const a = index.get(e.from)!;
    const b = index.get(e.to)!;
    adj[a].push(b);
    adj[b].push(a);
  }
  const cache = new Map<string, { x1: number; y1: number; x2: number; y2: number; len: number }[]>();
  return (from: string, to: string) => {
    const key = from + '>' + to;
    if (!cache.has(key)) {
      const s = index.get(from);
      const g = index.get(to);
      let hops = s === undefined || g === undefined ? [] : pathTo(bfs(s, (v) => adj[v], g).parent, s, g).map((i) => ids[i]);
      if (hops.length < 2) hops = [from, to];
      const centers = this.centers();
      cache.set(
        key,
        hops.slice(1).map((id, i) => {
          const a = centers.get(hops[i])!;
          const b = centers.get(id)!;
          const [x1, y1] = this.clip(a, b);
          const [x2, y2] = this.clip(b, a);
          return { x1, y1, x2, y2, len: Math.hypot(x2 - x1, y2 - y1) };
        }),
      );
    }
    return cache.get(key)!;
  };
});

readonly dotPoints = computed(() => {
  const route = this.routes();
  return this.dots().flatMap((d) => {
    if (!this.centers().has(d.from) || !this.centers().has(d.to)) return [];
    const segs = route(d.from, d.to);
    let rest = d.progress * segs.reduce((s, x) => s + x.len, 0);
    for (const g of segs) {
      if (rest <= g.len || g === segs[segs.length - 1]) {
        const f = g.len ? Math.min(1, rest / g.len) : 0;
        return [{ id: d.id, kind: d.kind, x: g.x1 + (g.x2 - g.x1) * f, y: g.y1 + (g.y2 - g.y1) * f }];
      }
      rest -= g.len;
    }
    return [];
  });
});`},"sim-loop":{file:`src/app/engineering-playground/labs/architecture-lab/architecture-lab.component.ts`,code:`/** Um quadro: avan\xE7a o rel\xF3gio simulado (tempo real \xD7 velocidade) e atualiza a tela */
private frame(ts: number): void {
  const dt = Math.min(MAX_FRAME_MS, Math.max(0, ts - this.lastFrame));
  this.lastFrame = ts;
  this.sim.advance(dt * this.speed());
  if (!this.reducedMotion) this.dots.set(this.sim.dots());
  if (ts - this.lastRefresh >= REFRESH_MS) {
    this.lastRefresh = ts;
    this.refresh();
  }
  if (this.running()) this.raf = requestAnimationFrame((t) => this.frame(t));
}`},scenarios:{file:`src/app/engineering-playground/labs/architecture-lab/scenarios.ts`,code:`export const SCENARIOS: Scenario[] = [
  {
    id: 'monolith',
    name: t('Mon\xF3lito', 'Monolith'),
    summary: t(
      'Uma \xFAnica aplica\xE7\xE3o com todos os m\xF3dulos, replicada em 2 inst\xE2ncias, sobre um banco compartilhado. Simples de implantar e depurar; escala e falha como um bloco s\xF3.',
      'A single application holding every module, replicated in 2 instances over a shared database. Simple to deploy and debug; it scales and fails as one block.',
    ),
    lessons: [
      t('Aumente a taxa de requisi\xE7\xF5es: quando a utiliza\xE7\xE3o passa de ~80%, as filas crescem e o p95 dispara bem antes do p50.', 'Raise the request rate: once utilization passes ~80%, queues build up and p95 explodes long before p50.'),
      t('Derrube uma inst\xE2ncia: toda a aplica\xE7\xE3o perde metade da capacidade, n\xE3o s\xF3 um m\xF3dulo.', 'Take an instance down: the whole application loses half its capacity, not just one module.'),
    ],
    nodes: [
      CLIENT(),
      node('frontend', 'frontend', t('Frontend (SPA)', 'Frontend (SPA)'), 1, 1, { capacity: 100, latency: 4, queueSize: 200 }),
      node('app', 'service', t('Mon\xF3lito', 'Monolith'), 2, 1, { instances: 2, capacity: 4, latency: 80, failure: 0.01, queueSize: 20 }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'frontend', 'sync'],
      ['frontend', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [
      { id: 'page', label: t('P\xE1ginas e compras', 'Pages and purchases'), weight: 1, plan: [{ type: 'call', station: 'frontend' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] },
    ],
    focus: 'app',
    defaults: { rps: 40, timeout: 2000 },
    network: 30,
  },
  {
    id: 'microservices',
    name: t('Microsservi\xE7os com BFF e API Gateway', 'Microservices with BFF and API Gateway'),
    summary: t(
      'O BFF adapta as respostas para a web; o API Gateway roteia para servi\xE7os independentes, cada um com seu banco. Navega\xE7\xE3o e checkout seguem caminhos diferentes.',
      'The BFF shapes responses for the web; the API Gateway routes to independent services, each with its own database. Browsing and checkout follow different paths.',
    ),
    lessons: [
      t('Suba a falha do servi\xE7o de pagamentos para 50%: s\xF3 o checkout \xE9 afetado; a navega\xE7\xE3o continua saud\xE1vel (isolamento de falhas).', 'Raise the payments failure rate to 50%: only checkout is affected; browsing stays healthy (fault isolation).'),
      t('Cada salto de rede soma lat\xEAncia: o checkout atravessa mais servi\xE7os e tem p95 maior.', 'Every network hop adds latency: checkout crosses more services and has a higher p95.'),
    ],
    nodes: [
      CLIENT(),
      node('bff', 'bff', t('BFF Web', 'Web BFF'), 1, 1, { instances: 2, capacity: 30, latency: 8, queueSize: 100 }),
      node('gateway', 'gateway', t('API Gateway', 'API Gateway'), 2, 1, { capacity: 80, latency: 4, queueSize: 200 }),
      node('catalog', 'service', t('Servi\xE7o de cat\xE1logo', 'Catalog service'), 3, 0, { instances: 2, capacity: 6, latency: 40, queueSize: 30 }),
      DB('catalog-db', 4, 0, t('Banco do cat\xE1logo', 'Catalog DB'), 10),
      node('orders', 'service', t('Servi\xE7o de pedidos', 'Orders service'), 3, 2, { instances: 2, capacity: 4, latency: 50, queueSize: 30 }),
      node('payments', 'service', t('Servi\xE7o de pagamentos', 'Payments service'), 4, 2, { instances: 2, capacity: 4, latency: 80, failure: 0.02, queueSize: 30 }),
      DB('orders-db', 5, 2, t('Banco de pedidos', 'Orders DB'), 15),
    ],
    edges: [
      ['client', 'bff', 'sync'],
      ['bff', 'gateway', 'sync'],
      ['gateway', 'catalog', 'sync'],
      ['catalog', 'catalog-db', 'sync'],
      ['gateway', 'orders', 'sync'],
      ['orders', 'payments', 'sync'],
      ['payments', 'orders-db', 'sync'],
    ],
    requestTypes: [
      {
        id: 'browse',
        label: t('Navega\xE7\xE3o', 'Browsing'),
        weight: 7,
        plan: [{ type: 'call', station: 'bff' }, { type: 'call', station: 'gateway' }, { type: 'call', station: 'catalog' }, { type: 'call', station: 'catalog-db' }],
      },
      {
        id: 'checkout',
        label: t('Checkout', 'Checkout'),
        weight: 3,
        plan: [
          { type: 'call', station: 'bff' },
          { type: 'call', station: 'gateway' },
          { type: 'call', station: 'orders' },
          { type: 'call', station: 'payments' },
          { type: 'call', station: 'orders-db' },
        ],
      },
    ],
    focus: 'payments',
    defaults: { rps: 50, timeout: 2000 },
    network: 25,
  },
  {
    id: 'load-balancer',
    name: t('Load Balancer', 'Load Balancer'),
    summary: t(
      'Tr\xEAs inst\xE2ncias atr\xE1s de um balanceador; a terceira est\xE1 degradada (3\xD7 mais lenta). A estrat\xE9gia de balanceamento decide quanto tr\xE1fego cai nela.',
      'Three instances behind a load balancer; the third one is degraded (3\xD7 slower). The balancing strategy decides how much traffic lands on it.',
    ),
    lessons: [
      t('Com round-robin, 1/3 das requisi\xE7\xF5es espera na fila do n\xF3 lento: veja o p95/p99.', 'With round-robin, 1/3 of the requests wait in the slow node\\'s queue: watch p95/p99.'),
      t('Troque para least-connections: o n\xF3 lento recebe menos tr\xE1fego porque acumula conex\xF5es.', 'Switch to least-connections: the slow node gets less traffic because it piles up connections.'),
    ],
    nodes: [
      CLIENT(),
      node('lb', 'lb', t('Load Balancer', 'Load Balancer'), 1, 1, { capacity: 1000, latency: 1, queueSize: 1000 }),
      node('app', 'service', t('Aplica\xE7\xE3o', 'Application'), 2, 1, { instances: 3, capacity: 4, latency: 60, queueSize: 40, slowFactors: [1, 1, 3] }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'lb', 'sync'],
      ['lb', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'request', label: t('Requisi\xE7\xF5es', 'Requests'), weight: 1, plan: [{ type: 'call', station: 'lb' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] }],
    focus: 'app',
    defaults: { rps: 90, timeout: 2000 },
    network: 25,
  },
  {
    id: 'circuit-breaker',
    name: t('Circuit Breaker', 'Circuit Breaker'),
    summary: t(
      'O servi\xE7o de pedidos chama uma API externa de frete que est\xE1 falhando devagar (cada falha leva ~8\xD7 a lat\xEAncia normal). Um Circuit Breaker protege a chamada e responde com um fallback.',
      'The orders service calls an external shipping API that is failing slowly (each failure takes ~8\xD7 the normal latency). A Circuit Breaker guards the call and answers with a fallback.',
    ),
    lessons: [
      t('Com o breaker aberto, as respostas viram fallback r\xE1pido em vez de esperar a API lenta: o p95 cai e os timeouts somem.', 'With the breaker open, responses become fast fallbacks instead of waiting on the slow API: p95 drops and timeouts disappear.'),
      t('Desligue o breaker para comparar; depois reduza a falha da API e veja o half-open fechar o circuito.', 'Turn the breaker off to compare; then lower the API failure rate and watch half-open close the circuit.'),
    ],
    nodes: [
      CLIENT(),
      node('svc', 'service', t('Servi\xE7o de pedidos', 'Orders service'), 1, 1, { instances: 2, capacity: 20, latency: 20, queueSize: 60 }),
      node('external', 'external', t('API de frete (externa)', 'Shipping API (external)'), 2, 1, { capacity: 12, latency: 120, failure: 0.6, failSlow: 8, queueSize: 60 }),
    ],
    edges: [
      ['client', 'svc', 'sync'],
      ['svc', 'external', 'sync'],
    ],
    requestTypes: [
      {
        id: 'quote',
        label: t('Cota\xE7\xE3o de frete', 'Shipping quote'),
        weight: 1,
        plan: [{ type: 'call', station: 'svc' }, { type: 'breaker', until: 3 }, { type: 'call', station: 'external' }],
      },
    ],
    focus: 'external',
    defaults: { rps: 20, timeout: 1500 },
    breaker: { window: 20, minCalls: 10, threshold: 0.5, openMs: 5000, halfOpenCalls: 3 },
    network: 30,
  },
  {
    id: 'event-driven',
    name: t('Arquitetura orientada a eventos', 'Event-driven architecture'),
    summary: t(
      'A API grava o pedido como evento no broker e responde na hora; consumidores processam a fila de forma ass\xEDncrona. O cliente n\xE3o espera o processamento pesado.',
      'The API writes the order as an event to the broker and answers right away; consumers process the queue asynchronously. The client does not wait for the heavy work.',
    ),
    lessons: [
      t('A lat\xEAncia do cliente fica baixa mesmo com consumidores lentos; o custo aparece como backlog na fila.', 'Client latency stays low even with slow consumers; the cost shows up as queue backlog.'),
      t('Suba a taxa acima da vaz\xE3o dos consumidores (inst\xE2ncias \xD7 capacidade \xF7 lat\xEAncia) e veja o backlog crescer; adicione inst\xE2ncias para drenar.', 'Push the rate above consumer throughput (instances \xD7 capacity \xF7 latency) and watch the backlog grow; add instances to drain it.'),
    ],
    nodes: [
      CLIENT(),
      node('api', 'service', t('API de pedidos', 'Orders API'), 1, 1, { instances: 2, capacity: 10, latency: 30, queueSize: 50 }),
      node('broker', 'broker', t('Broker (t\xF3pico)', 'Broker (topic)'), 2, 1, { capacity: 100, latency: 5, queueSize: 500 }),
      { id: 'queue', kind: 'queue', label: t('Fila de mensagens', 'Message queue'), x: 3, y: 1, mirrorQueueOf: 'workers' },
      node('workers', 'worker', t('Consumidores', 'Consumers'), 4, 1, { instances: 2, capacity: 2, latency: 200, queueSize: 5000 }),
      DB('db', 5, 1),
    ],
    edges: [
      ['client', 'api', 'sync'],
      ['api', 'broker', 'sync'],
      ['broker', 'queue', 'async'],
      ['queue', 'workers', 'async'],
      ['workers', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'order', label: t('Novo pedido', 'New order'), weight: 1, plan: [{ type: 'call', station: 'api' }, { type: 'publish', station: 'broker', asyncPlan: 'process' }] }],
    asyncPlans: { process: [{ type: 'call', station: 'workers' }, { type: 'call', station: 'db' }] },
    focus: 'workers',
    defaults: { rps: 15, timeout: 2000 },
    network: 30,
  },
  {
    id: 'cache-aside',
    name: t('Cache aside', 'Cache aside'),
    summary: t(
      'A aplica\xE7\xE3o consulta o cache primeiro; no miss, l\xEA do banco e grava no cache (LRU, 150 chaves, TTL de 30 s). As chaves seguem uma distribui\xE7\xE3o Zipf: poucas s\xE3o muito populares.',
      'The application checks the cache first; on a miss it reads from the database and writes to the cache (LRU, 150 keys, 30 s TTL). Keys follow a Zipf distribution: a few are very popular.',
    ),
    lessons: [
      t('No in\xEDcio o cache est\xE1 frio: quase tudo vai ao banco. A taxa de acerto sobe e a carga no banco cai.', 'At first the cache is cold: almost everything hits the database. The hit ratio climbs and database load drops.'),
      t('Deixe o banco lento (lat\xEAncia alta): o p50 continua baixo (acertos) e o p95 mostra os misses.', 'Make the database slow (high latency): p50 stays low (hits) while p95 shows the misses.'),
    ],
    nodes: [
      CLIENT(),
      node('api', 'service', t('API de produtos', 'Products API'), 1, 1, { instances: 2, capacity: 10, latency: 15, queueSize: 50 }),
      node('cache', 'cache', t('Cache em mem\xF3ria', 'In-memory cache'), 2, 0, { capacity: 200, latency: 2, queueSize: 500 }),
      DB('db', 2, 2, t('Banco de dados', 'Database'), 60),
    ],
    edges: [
      ['client', 'api', 'sync'],
      ['api', 'cache', 'sync'],
      ['api', 'db', 'sync'],
    ],
    requestTypes: [
      {
        id: 'read',
        label: t('Leitura de produto', 'Product read'),
        weight: 1,
        plan: [{ type: 'call', station: 'api' }, { type: 'cache', station: 'cache', skipTo: 4 }, { type: 'call', station: 'db' }, { type: 'fill', station: 'cache' }],
      },
    ],
    focus: 'db',
    defaults: { rps: 60, timeout: 2000 },
    cache: { capacity: 150, ttl: 30000, keys: 1000 },
    network: 25,
  },
  {
    id: 'retry-backoff',
    name: t('Retry com backoff exponencial', 'Retry with exponential backoff'),
    summary: t(
      'O cliente repete chamadas que falharam at\xE9 4 tentativas, esperando 100 ms, 200 ms, 400 ms\u2026 com jitter aleat\xF3rio. O servi\xE7o falha em 30% das chamadas.',
      'The client retries failed calls up to 4 attempts, waiting 100 ms, 200 ms, 400 ms\u2026 with random jitter. The service fails 30% of calls.',
    ),
    lessons: [
      t('Com retry, a taxa de sucesso sobe de ~70% para ~99%, mas as tentativas por segundo passam da taxa de requisi\xE7\xF5es (amplifica\xE7\xE3o de carga).', 'With retries, success rises from ~70% to ~99%, but attempts per second exceed the request rate (load amplification).'),
      t('Suba a taxa at\xE9 saturar o servi\xE7o: as retentativas pioram a fila (retry storm). Sem jitter, as tentativas chegam sincronizadas.', 'Raise the rate until the service saturates: retries make the queue worse (retry storm). Without jitter, attempts arrive in sync.'),
    ],
    nodes: [
      CLIENT(),
      node('svc', 'service', t('Servi\xE7o inst\xE1vel', 'Flaky service'), 1, 1, { instances: 2, capacity: 4, latency: 50, failure: 0.3, queueSize: 20 }),
      DB('db', 2, 1),
    ],
    edges: [
      ['client', 'svc', 'sync'],
      ['svc', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'call', label: t('Chamadas', 'Calls'), weight: 1, plan: [{ type: 'call', station: 'svc' }, { type: 'call', station: 'db' }] }],
    focus: 'svc',
    defaults: { rps: 40, timeout: 3000 },
    retry: { maxAttempts: 4, baseDelay: 100, jitter: true },
    network: 25,
  },
  {
    id: 'autoscaling',
    name: t('Escalabilidade horizontal', 'Horizontal scaling'),
    summary: t(
      'Um autoescalador observa a utiliza\xE7\xE3o da aplica\xE7\xE3o a cada segundo: acima de 75% por 3 s adiciona uma inst\xE2ncia (que leva 3 s para aquecer); abaixo de 30% por 6 s remove uma, drenando antes.',
      'An autoscaler checks application utilization every second: above 75% for 3 s it adds an instance (which takes 3 s to warm up); below 30% for 6 s it removes one, draining it first.',
    ),
    lessons: [
      t('Suba a taxa para 150 req/s: a fila cresce enquanto as novas inst\xE2ncias aquecem, depois a lat\xEAncia volta ao normal.', 'Raise the rate to 150 req/s: the queue grows while new instances warm up, then latency returns to normal.'),
      t('Baixe a taxa: o autoescalador remove inst\xE2ncias aos poucos para n\xE3o oscilar.', 'Lower the rate: the autoscaler removes instances gradually to avoid flapping.'),
    ],
    nodes: [
      CLIENT(),
      node('lb', 'lb', t('Load Balancer', 'Load Balancer'), 1, 1, { capacity: 1000, latency: 1, queueSize: 1000 }),
      node('app', 'service', t('Aplica\xE7\xE3o', 'Application'), 2, 1, { instances: 1, capacity: 4, latency: 80, queueSize: 40 }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'lb', 'sync'],
      ['lb', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'request', label: t('Requisi\xE7\xF5es', 'Requests'), weight: 1, plan: [{ type: 'call', station: 'lb' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] }],
    focus: 'app',
    defaults: { rps: 30, timeout: 2500 },
    autoscale: { min: 1, max: 8, high: 0.75, low: 0.3, upChecks: 3, downChecks: 6, warmup: 3000 },
    network: 25,
  },
];`},"sim-engine":{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/**
 * Simula\xE7\xE3o de eventos discretos: um heap de eventos ordenado pelo tempo simulado. Chegadas
 * seguem um processo de Poisson; cada esta\xE7\xE3o tem N inst\xE2ncias com C atendimentos simult\xE2neos e
 * fila pr\xF3pria; o tempo de servi\xE7o tem cauda longa (log-normal). M\xE9tricas, gr\xE1ficos e o log s\xE3o
 * calculados a partir dos eventos registrados \u2014 nada \xE9 sorteado s\xF3 para a tela.
 */
export class Simulation {
  now = 0;
  private seq = 0;
  private heap: Ev[] = [];
  private readonly random: () => number;
  private readonly stations = new Map<string, Station>();
  private readonly reqs = new Set<Req>();
  private readonly transit = new Map<number, { from: string; to: string; start: number; end: number; kind: Dot['kind'] }>();
  private nextId = 1;
  private settings: Settings;
  readonly breaker: CircuitBreaker | null;
  readonly cache: LruCache | null;
  private readonly sampleKey: ((r: () => number) => number) | null;
  features = { breaker: true, retry: true, jitter: true, autoscale: true };

  // Registro de conclus\xF5es (janela deslizante)
  private doneT: number[] = [];
  private doneLatency: number[] = [];
  private doneOutcome: Outcome[] = [];
  private doneType: string[] = [];
  private asyncT: number[] = [];
  private asyncLatency: number[] = [];
  private attemptsT: number[] = [];
  readonly totals: Record<Outcome, number> = { ok: 0, fallback: 0, error: 0, timeout: 0, rejected: 0 };
  started = 0;
  retries = 0;
  asyncDone = 0;
  asyncFailed = 0;
  readonly series: SeriesPoint[] = [];
  readonly events: SimEvent[] = [];
  private upStreak = 0;
  private downStreak = 0;

  constructor(
    readonly scenario: Scenario,
    settings: Settings,
    seed = 42,
  ) {
    this.random = rng(seed);
    this.settings = { ...settings };
    for (const n of scenario.nodes) {
      if (!n.station) continue;
      const spec = { ...n.station };
      const st: Station = { id: n.id, spec, instances: [], rr: 0, served: 0, busyArea: 0, lastChange: 0, utilization: 0, lastQueueFullEvent: -Infinity };
      for (let i = 0; i < spec.instances; i++) st.instances.push(this.newInstance(st, 0));
      this.stations.set(n.id, st);
    }
    this.breaker = scenario.breaker ? new CircuitBreaker(scenario.breaker) : null;
    this.cache = scenario.cache ? new LruCache(scenario.cache.capacity, scenario.cache.ttl) : null;
    this.sampleKey = scenario.cache ? zipfSampler(scenario.cache.keys) : null;
    this.apply(settings, { initial: true });
    this.push({ t: nextArrival(this.settings.rps, this.random), seq: 0, kind: 'arrival' });
    this.push({ t: 1000, seq: 0, kind: 'second' });
  }

  /** Avan\xE7a o rel\xF3gio simulado em \`dt\` ms processando todos os eventos at\xE9 l\xE1 */
  advance(dt: number): void {
    const end = this.now + dt;
    let guard = 200_000;
    while (this.heap.length && this.heap[0].t <= end && guard-- > 0) {
      const ev = this.pop()!;
      this.account(ev.t);
      this.now = ev.t;
      this.handle(ev);
    }
    this.account(end);
    this.now = end;
  }`},"sim-hops":{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/** Executa o passo atual da requisi\xE7\xE3o */
private runHop(req: Req): void {
  if (req.breakerUntil >= 0 && req.hop >= req.breakerUntil) {
    this.breakerResult(true);
    req.breakerUntil = -1;
  }
  const hop = req.plan[req.hop];
  if (!hop) return this.complete(req, 'ok');
  switch (hop.type) {
    case 'breaker':
      const before = this.breaker?.state;
      const allowed = !this.breaker || !this.features.breaker || this.breaker.allow(this.now);
      if (this.breaker && this.breaker.state !== before) this.log({ t: this.now, kind: 'breaker', state: this.breaker.state });
      if (allowed) {
        req.breakerUntil = this.breaker && this.features.breaker ? hop.until : -1;
        return this.next(req);
      }
      // Circuito aberto: falha r\xE1pida com resposta degradada, sem chamar o servi\xE7o
      return this.complete(req, 'fallback');
    case 'fill':
      this.cache?.set(req.key, this.now);
      return this.next(req);
    default:
      return this.enqueue(req, this.stations.get(hop.station)!);
  }
}

private next(req: Req): void {
  const from = req.at;
  req.hop++;
  const hop = req.plan[req.hop];
  if (hop && 'station' in hop && hop.type !== 'fill') this.travel(req, from, hop.station);
  else this.runHop(req);
}`},"sim-station":{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/** Escolhe a inst\xE2ncia (balanceador), atende, enfileira ou rejeita */
private enqueue(req: Req, st: Station): void {
  req.at = st.id;
  const inst = this.choose(st, this.multi(st) ? this.settings.lb : 'round-robin');
  if (!inst) return this.fail(req, 'rejected');
  const job: Job = { req, token: req.token, station: st, instance: inst, cancelled: false, failing: false };
  if (inst.busy.length < st.spec.capacity) this.start(job);
  else if (inst.queue.length < st.spec.queueSize) inst.queue.push(job);
  else {
    if (this.now - st.lastQueueFullEvent > 1000) {
      st.lastQueueFullEvent = this.now;
      this.log({ t: this.now, kind: 'queue-full', station: st.id });
    }
    this.fail(req, 'rejected');
  }
}

private choose(st: Station, strategy: LbStrategy): Instance | null {
  const ready = st.instances.filter((i) => i.alive && !i.draining && i.warmUntil <= this.now);
  if (!ready.length) return null;
  switch (strategy) {
    case 'least-connections':
      return ready.reduce((best, i) => (i.busy.length + i.queue.length < best.busy.length + best.queue.length ? i : best));
    case 'random':
      return ready[Math.floor(this.random() * ready.length)];
    default:
      return ready[st.rr++ % ready.length];
  }
}`},"sim-failure":{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/** Falha de um passo: breaker \u2192 fallback; pol\xEDtica de retry \u2192 nova tentativa com backoff */
private fail(req: Req, cause: Outcome): void {
  if (req.done) return;
  if (req.breakerUntil >= 0 && req.hop < req.breakerUntil) {
    this.breakerResult(false);
    return this.complete(req, 'fallback');
  }
  const policy = this.scenario.retry;
  if (policy && this.features.retry && !req.async && req.attempt < policy.maxAttempts) {
    const exp = policy.baseDelay * Math.pow(2, req.attempt - 1);
    const delay = policy.jitter && this.features.jitter ? this.random() * exp : exp;
    req.token++;
    this.retries++;
    this.addTransit(req.id, req.at, 'client', 'error', this.now + this.scenario.network);
    this.push({ t: this.now + delay, seq: 0, kind: 'retry', req, token: req.token });
    return;
  }
  this.complete(req, cause);
}`},autoscale:{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/** Autoescala horizontal pela utiliza\xE7\xE3o m\xE9dia do \xFAltimo segundo, com aquecimento e drenagem */
private autoscale(): void {
  const policy = this.scenario.autoscale;
  const st = this.stations.get(this.scenario.focus);
  if (!policy || !st || !this.features.autoscale) return;
  const active = st.instances.filter((i) => i.alive && !i.draining);
  for (const i of active) {
    if (i.warmUntil > 0 && i.warmUntil <= this.now) {
      i.warmUntil = 0;
      this.log({ t: this.now, kind: 'warm', station: st.id, instances: active.length });
    }
  }
  const warming = active.some((i) => i.warmUntil > this.now);
  this.upStreak = st.utilization > policy.high ? this.upStreak + 1 : 0;
  this.downStreak = st.utilization < policy.low ? this.downStreak + 1 : 0;
  if (this.upStreak >= policy.upChecks && active.length < policy.max && !warming) {
    st.instances.push(this.newInstance(st, this.now + policy.warmup));
    this.upStreak = 0;
    this.log({ t: this.now, kind: 'scale-out', station: st.id, instances: active.length + 1 });
  } else if (this.downStreak >= policy.downChecks && active.length > Math.max(policy.min, this.settings.instances)) {
    active[active.length - 1].draining = true;
    this.downStreak = 0;
    this.reap(st);
    this.log({ t: this.now, kind: 'scale-in', station: st.id, instances: active.length - 1 });
  }
}`},metrics:{file:`src/app/engineering-playground/labs/architecture-lab/sim.engine.ts`,code:`/** M\xE9tricas da janela dos \xFAltimos 5 s simulados, derivadas apenas dos eventos registrados */
metrics(): Metrics {
  const cut = this.now - WINDOW_MS;
  const span = Math.min(WINDOW_MS, Math.max(1, this.now)) / 1000;
  const window = { ok: 0, fallback: 0, error: 0, timeout: 0, rejected: 0 } as Record<Outcome, number>;
  const lat: number[] = [];
  const byType: Metrics['byType'] = {};
  for (const rt of this.scenario.requestTypes) byType[rt.id] = { ok: 0, fallback: 0, failed: 0 };
  for (let i = this.doneT.length - 1; i >= 0 && this.doneT[i] >= cut; i--) {
    const o = this.doneOutcome[i];
    window[o]++;
    const bt = byType[this.doneType[i]];
    if (bt) bt[o === 'ok' ? 'ok' : o === 'fallback' ? 'fallback' : 'failed']++;
    if (this.doneOutcome[i] === 'ok' || this.doneOutcome[i] === 'fallback') lat.push(this.doneLatency[i]);
  }
  lat.sort((a, b) => a - b);
  const count = OUTCOMES.reduce((s, o) => s + window[o], 0);
  const asyncLat = this.asyncLatency.filter((_, i) => this.asyncT[i] >= cut).sort((a, b) => a - b);
  const lookups = this.cache ? this.cache.hits + this.cache.misses : 0;
  return {
    t: this.now,
    throughput: count / span,
    p50: percentile(lat, 50),
    p95: percentile(lat, 95),
    p99: percentile(lat, 99),
    errorRate: count ? (window.error + window.timeout + window.rejected) / count : 0,
    window,
    totals: { ...this.totals },
    started: this.started,
    inflight: [...this.reqs].filter((r) => !r.async).length,
    retries: this.retries,
    attemptsPerSecond: this.attemptsT.filter((t) => t >= cut).length / span,
    asyncDone: this.asyncDone,
    asyncFailed: this.asyncFailed,
    backlog: [...this.reqs].filter((r) => r.async).length,
    asyncP95: percentile(asyncLat, 95),
    cacheHitRatio: this.cache && lookups ? this.cache.hits / lookups : this.cache ? 0 : null,
    breaker: this.breaker && this.features.breaker ? this.breaker.state : null,
    byType,
  };
}`},"circuit-breaker":{file:`src/app/engineering-playground/labs/architecture-lab/sim.parts.ts`,code:`/**
 * Circuit Breaker com janela deslizante das \xFAltimas N chamadas.
 * closed \u2192 open quando a taxa de falha passa do limite (com volume m\xEDnimo);
 * open \u2192 half-open ap\xF3s \`openMs\`; half-open deixa passar algumas chamadas de teste:
 * todas bem-sucedidas fecham o circuito, qualquer falha o reabre.
 */
export class CircuitBreaker {
  state: BreakerState = 'closed';
  private results: boolean[] = [];
  private openedAt = 0;
  private trials = 0;
  private trialSuccesses = 0;

  constructor(private readonly policy: BreakerPolicy) {}

  /** Pode chamar o servi\xE7o protegido agora? (avan\xE7a open \u2192 half-open pelo rel\xF3gio) */
  allow(now: number): boolean {
    if (this.state === 'open' && now - this.openedAt >= this.policy.openMs) {
      this.state = 'half-open';
      this.trials = 0;
      this.trialSuccesses = 0;
    }
    if (this.state === 'closed') return true;
    if (this.state === 'half-open' && this.trials < this.policy.halfOpenCalls) {
      this.trials++;
      return true;
    }
    return false;
  }

  /** Registra o resultado de uma chamada que passou pelo breaker; devolve o novo estado se mudou */
  record(ok: boolean, now: number): BreakerState | null {
    if (this.state === 'half-open') {
      if (!ok) return this.open(now);
      if (++this.trialSuccesses >= this.policy.halfOpenCalls) {
        this.state = 'closed';
        this.results = [];
        return 'closed';
      }
      return null;
    }
    if (this.state !== 'closed') return null;
    this.results.push(ok);
    if (this.results.length > this.policy.window) this.results.shift();
    const failures = this.results.filter((r) => !r).length;
    if (this.results.length >= this.policy.minCalls && failures / this.results.length >= this.policy.threshold) return this.open(now);
    return null;
  }

  get failureRate(): number {
    return this.results.length ? this.results.filter((r) => !r).length / this.results.length : 0;
  }

  private open(now: number): BreakerState {
    this.state = 'open';
    this.openedAt = now;
    this.results = [];
    return 'open';
  }
}`},"lru-cache":{file:`src/app/engineering-playground/labs/architecture-lab/sim.parts.ts`,code:`/**
 * Cache LRU com TTL usando a ordem de inser\xE7\xE3o do Map: ler uma chave a move para o fim;
 * ao estourar a capacidade, a primeira chave (a menos usada recentemente) sai.
 */
export class LruCache {
  private readonly entries = new Map<number, number>();
  hits = 0;
  misses = 0;

  constructor(
    private readonly capacity: number,
    private readonly ttl: number,
  ) {}

  get(key: number, now: number): boolean {
    const expires = this.entries.get(key);
    if (expires === undefined || expires <= now) {
      if (expires !== undefined) this.entries.delete(key);
      this.misses++;
      return false;
    }
    this.entries.delete(key);
    this.entries.set(key, expires);
    this.hits++;
    return true;
  }

  set(key: number, now: number): void {
    this.entries.delete(key);
    this.entries.set(key, now + this.ttl);
    if (this.entries.size > this.capacity) this.entries.delete(this.entries.keys().next().value!);
  }

  /** Invalida\xE7\xE3o expl\xEDcita (ex.: ap\xF3s uma escrita) */
  delete(key: number): void {
    this.entries.delete(key);
  }

  get size(): number {
    return this.entries.size;
  }
}`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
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
}`}};var O=(i,t)=>({pt:i,en:t});var ce=i=>(i/1e3).toFixed(1);var Ue=i=>ce(i).replace(`.`,`,`);var He={"pt-BR":{banner:`Simulação educacional: nenhum servidor real é chamado. Requisições, filas, falhas e métricas vêm de um modelo de eventos discretos executado no seu navegador.`,scenario:`Cenário`,lessonsTitle:`O que observar`,play:`Iniciar`,pause:`Pausar`,resume:`Continuar`,reset:`Reiniciar simulação`,speed:`Velocidade`,speedValue:i=>`${String(i).replace(`.`,`,`)}\xD7`,clock:i=>`Tempo simulado: ${Ue(i)} s`,paused:`pausado`,reducedMotion:`Movimento reduzido: o tráfego animado fica oculto; métricas e diagrama continuam atualizando.`,settings:`Parâmetros`,focusOf:i=>`Os ajustes de servi\xE7o valem para: ${i}`,rps:`Requisições por segundo`,latency:`Latência média do serviço (ms)`,failure:`Probabilidade de falha (%)`,instances:`Instâncias`,capacity:`Capacidade por instância (simultâneas)`,queueSize:`Fila máxima por instância`,timeout:`Timeout do cliente (ms)`,lb:`Estratégia de balanceamento`,lbNames:{"round-robin":`Round-robin`,"least-connections":`Least connections`,random:`Aleatória`},features:`Mecanismos`,breakerOn:`Circuit Breaker ativo`,retryOn:`Retry ativo`,jitterOn:`Jitter no backoff`,autoscaleOn:`Autoescala ativa`,actions:`Falhas`,kill:`Derrubar uma instância`,recover:`Recuperar instância`,diagram:`Diagrama da arquitetura`,diagramLabel:(i,t)=>`Diagrama do cen\xE1rio ${i} com ${t} componentes. Os n\xFAmeros de cada componente est\xE3o na tabela a seguir.`,kinds:{client:`cliente`,frontend:`frontend`,gateway:`API gateway`,bff:`BFF`,lb:`balanceador`,service:`serviço`,db:`banco de dados`,cache:`cache`,broker:`broker`,queue:`fila`,worker:`consumidor`,external:`serviço externo`},util:i=>`uso ${i}%`,queueShort:i=>`fila ${i}`,messages:i=>i===1?`1 mensagem`:`${i} mensagens`,hit:i=>`acertos ${i}%`,breakerStates:{closed:`fechado`,open:`aberto`,"half-open":`meio-aberto`},breakerBadge:i=>`CB ${i}`,legendTitle:`Legenda do tráfego`,legend:{request:`requisição`,async:`mensagem assíncrona`,ok:`resposta ok`,fallback:`fallback`,error:`erro / rejeição`},instanceLegend:`Instâncias: cheia = ativa · vazada = aquecendo · tracejada = drenando · × = fora do ar`,tableTitle:`Componentes`,colComponent:`Componente`,colInstances:`Instâncias`,colUtil:`Utilização`,colBusy:`Em atendimento`,colQueue:`Na fila`,colServed:`Atendidas`,instancesCell:(i,t,e)=>`${i}/${t}${e?` (${e} aquecendo)`:``}`,dashboard:`Métricas (janela dos últimos 5 s simulados)`,throughput:`Vazão`,perSecond:i=>`${i} req/s`,successRate:`Sucesso`,p50:`Latência p50`,p95:`Latência p95`,p99:`Latência p99`,inflight:`Em andamento`,attempts:`Tentativas por segundo`,retries:`Retentativas (total)`,cacheHit:`Taxa de acerto do cache`,breaker:`Circuit Breaker`,backlog:`Backlog da fila`,asyncDone:`Mensagens processadas`,asyncP95:`p95 ponta a ponta (assíncrono)`,totalStarted:`Requisições geradas`,outcomes:{ok:`Sucesso`,fallback:`Fallback (degradado)`,error:`Erro`,timeout:`Timeout`,rejected:`Rejeitada (fila cheia)`},outcomesTitle:`Resultados na janela`,byTypeTitle:`Por tipo de requisição`,colType:`Tipo`,colOk:`Sucesso`,colFallback:`Fallback`,colFailed:`Falhas`,none:`—`,charts:`Últimos 60 s simulados`,chartThroughput:`Vazão (req/s)`,chartP95:`Latência p95 (ms)`,chartErrors:`Taxa de falha (%)`,chartLabel:(i,t)=>`${i}: valor mais recente ${t}`,chartData:`Dados dos gráficos`,colTime:`Tempo (s)`,colInstancesShort:`Instâncias`,noData:`Sem dados ainda: inicie a simulação.`,log:`Eventos`,logEmpty:`Nenhum evento relevante ainda.`,event:(i,t)=>{let e=`[${Ue(i.t)} s]`;switch(i.kind){case`breaker`:return`${e} Circuit Breaker ${i.state===`open`?`ABRIU: chamadas vão direto para o fallback`:i.state===`half-open`?`em MEIO-ABERTO: deixando passar chamadas de teste`:`FECHOU: dependência recuperada`}`;case`instance-down`:return`${e} Inst\xE2ncia de ${t(i.station)} caiu (${i.instances} ativas)`;case`instance-up`:return`${e} Inst\xE2ncia de ${t(i.station)} voltou e est\xE1 aquecendo`;case`scale-out`:return`${e} Autoescala: +1 inst\xE2ncia em ${t(i.station)} (total ${i.instances}, aquecendo)`;case`scale-in`:return`${e} Autoescala: \u22121 inst\xE2ncia em ${t(i.station)} (drenando; restam ${i.instances})`;case`warm`:return`${e} Nova inst\xE2ncia de ${t(i.station)} pronta para receber tr\xE1fego`;case`queue-full`:return`${e} Fila de ${t(i.station)} cheia: requisi\xE7\xF5es rejeitadas (503)`;case`settings`:return`${e} Par\xE2metros alterados`}}},en:{banner:`Educational simulation: no real server is called. Requests, queues, failures and metrics come from a discrete-event model running in your browser.`,scenario:`Scenario`,lessonsTitle:`What to watch`,play:`Start`,pause:`Pause`,resume:`Resume`,reset:`Restart simulation`,speed:`Speed`,speedValue:i=>`${i}\xD7`,clock:i=>`Simulated time: ${ce(i)} s`,paused:`paused`,reducedMotion:`Reduced motion: animated traffic is hidden; metrics and the diagram keep updating.`,settings:`Parameters`,focusOf:i=>`Service settings apply to: ${i}`,rps:`Requests per second`,latency:`Mean service latency (ms)`,failure:`Failure probability (%)`,instances:`Instances`,capacity:`Capacity per instance (concurrent)`,queueSize:`Max queue per instance`,timeout:`Client timeout (ms)`,lb:`Balancing strategy`,lbNames:{"round-robin":`Round-robin`,"least-connections":`Least connections`,random:`Random`},features:`Mechanisms`,breakerOn:`Circuit Breaker on`,retryOn:`Retry on`,jitterOn:`Backoff jitter`,autoscaleOn:`Autoscaling on`,actions:`Failures`,kill:`Take an instance down`,recover:`Recover instance`,diagram:`Architecture diagram`,diagramLabel:(i,t)=>`Diagram of the ${i} scenario with ${t} components. Each component's numbers are in the table below.`,kinds:{client:`client`,frontend:`frontend`,gateway:`API gateway`,bff:`BFF`,lb:`load balancer`,service:`service`,db:`database`,cache:`cache`,broker:`broker`,queue:`queue`,worker:`consumer`,external:`external service`},util:i=>`util ${i}%`,queueShort:i=>`queue ${i}`,messages:i=>i===1?`1 message`:`${i} messages`,hit:i=>`hits ${i}%`,breakerStates:{closed:`closed`,open:`open`,"half-open":`half-open`},breakerBadge:i=>`CB ${i}`,legendTitle:`Traffic legend`,legend:{request:`request`,async:`async message`,ok:`ok response`,fallback:`fallback`,error:`error / rejection`},instanceLegend:`Instances: filled = active · hollow = warming up · dashed = draining · × = down`,tableTitle:`Components`,colComponent:`Component`,colInstances:`Instances`,colUtil:`Utilization`,colBusy:`In service`,colQueue:`Queued`,colServed:`Served`,instancesCell:(i,t,e)=>`${i}/${t}${e?` (${e} warming up)`:``}`,dashboard:`Metrics (window of the last 5 simulated seconds)`,throughput:`Throughput`,perSecond:i=>`${i} req/s`,successRate:`Success`,p50:`p50 latency`,p95:`p95 latency`,p99:`p99 latency`,inflight:`In flight`,attempts:`Attempts per second`,retries:`Retries (total)`,cacheHit:`Cache hit ratio`,breaker:`Circuit Breaker`,backlog:`Queue backlog`,asyncDone:`Messages processed`,asyncP95:`End-to-end p95 (async)`,totalStarted:`Requests generated`,outcomes:{ok:`Success`,fallback:`Fallback (degraded)`,error:`Error`,timeout:`Timeout`,rejected:`Rejected (queue full)`},outcomesTitle:`Outcomes in the window`,byTypeTitle:`Per request type`,colType:`Type`,colOk:`Success`,colFallback:`Fallback`,colFailed:`Failures`,none:`—`,charts:`Last 60 simulated seconds`,chartThroughput:`Throughput (req/s)`,chartP95:`p95 latency (ms)`,chartErrors:`Failure rate (%)`,chartLabel:(i,t)=>`${i}: latest value ${t}`,chartData:`Chart data`,colTime:`Time (s)`,colInstancesShort:`Instances`,noData:`No data yet: start the simulation.`,log:`Events`,logEmpty:`No relevant events yet.`,event:(i,t)=>{let e=`[${ce(i.t)} s]`;switch(i.kind){case`breaker`:return`${e} Circuit Breaker ${i.state===`open`?`OPENED: calls go straight to the fallback`:i.state===`half-open`?`is HALF-OPEN: letting trial calls through`:`CLOSED: dependency recovered`}`;case`instance-down`:return`${e} An instance of ${t(i.station)} went down (${i.instances} active)`;case`instance-up`:return`${e} An instance of ${t(i.station)} came back and is warming up`;case`scale-out`:return`${e} Autoscaling: +1 instance on ${t(i.station)} (total ${i.instances}, warming up)`;case`scale-in`:return`${e} Autoscaling: \u22121 instance on ${t(i.station)} (draining; ${i.instances} left)`;case`warm`:return`${e} New instance of ${t(i.station)} ready for traffic`;case`queue-full`:return`${e} ${t(i.station)} queue full: requests rejected (503)`;case`settings`:return`${e} Parameters changed`}}}};var Ve={steps:[O(`Escolha um cenário e leia "O que observar".`,`Pick a scenario and read "What to watch".`),O(`Inicie a simulação. Cada ponto que se move é uma requisição simulada de verdade, indo ou voltando entre componentes.`,`Start the simulation. Every moving dot is an actual simulated request, going to or coming back from a component.`),O(`Mude os parâmetros (taxa, latência, falhas, instâncias, fila, timeout, balanceamento) e derrube instâncias para provocar falhas.`,`Change the parameters (rate, latency, failures, instances, queue, timeout, balancing) and take instances down to cause failures.`),O(`Acompanhe as métricas, os gráficos e o log de eventos. Use câmera lenta para ver o tráfego e velocidades maiores para ver tendências.`,`Follow the metrics, charts and event log. Use slow motion to watch traffic and higher speeds to see trends.`)],concepts:[{title:O(`Simulação de eventos discretos`,`Discrete-event simulation`),text:O(`O relógio salta de evento em evento (chegada, fim de atendimento, timeout, retentativa), guardados num heap. É o mesmo princípio de simuladores de redes e de filas.`,`The clock jumps from event to event (arrival, service completion, timeout, retry), kept in a heap. It is the same principle used by network and queueing simulators.`)},{title:O(`Teoria das filas na prática`,`Queueing theory in practice`),text:O(`Cada componente é um servidor com N instâncias × C atendimentos e fila limitada. Perto de 100% de utilização a espera cresce de forma não linear — por isso o p95 piora antes do p50.`,`Each component is a server with N instances × C slots and a bounded queue. Near 100% utilization waiting time grows non-linearly — which is why p95 degrades before p50.`)},{title:O(`Métricas a partir de eventos`,`Metrics from events`),text:O(`Vazão, percentis, taxa de erro, acerto de cache e backlog são calculados das conclusões registradas na janela dos últimos 5 s simulados — como um sistema de observabilidade faria.`,`Throughput, percentiles, error rate, cache hits and backlog are computed from the completions recorded in the last 5 simulated seconds — as an observability system would.`)},{title:O(`Resiliência`,`Resilience`),text:O(`Timeout, retry com backoff exponencial e jitter, Circuit Breaker (fechado/aberto/meio-aberto), fallback, rejeição por fila cheia e autoescala com aquecimento e drenagem.`,`Timeouts, retries with exponential backoff and jitter, Circuit Breaker (closed/open/half-open), fallback, queue-full rejection and autoscaling with warm-up and draining.`)}],realVsSimulated:O(`Tudo neste laboratório é simulado: não existem servidores, rede ou banco de dados. O que é real é o modelo: chegadas de Poisson, tempos de serviço log-normais, filas por instância, balanceamento, cache LRU com TTL, Circuit Breaker e autoescala implementados em TypeScript e executados no navegador. Os números ilustram tendências; não são medições de nenhum produto.`,`Everything in this lab is simulated: there are no servers, network or database. What is real is the model: Poisson arrivals, log-normal service times, per-instance queues, load balancing, an LRU cache with TTL, a Circuit Breaker and autoscaling, implemented in TypeScript and run in the browser. The numbers illustrate trends; they are not measurements of any product.`)};var h=(i,t)=>({pt:i,en:t});var w=(i,t,e,n,a,o)=>({id:i,kind:t,label:e,x:n,y:a,station:o?F({instances:1,capacity:10,latency:10,failure:0,queueSize:50},o):void 0});var D=(i=1)=>w(`client`,`client`,h(`Clientes`,`Clients`),0,i);var B=(i,t,e,n=h(`Banco de dados`,`Database`),a=12)=>w(i,`db`,n,t,e,{capacity:30,latency:a,queueSize:100});var H=[{id:`monolith`,name:h(`Monólito`,`Monolith`),summary:h(`Uma única aplicação com todos os módulos, replicada em 2 instâncias, sobre um banco compartilhado. Simples de implantar e depurar; escala e falha como um bloco só.`,`A single application holding every module, replicated in 2 instances over a shared database. Simple to deploy and debug; it scales and fails as one block.`),lessons:[h(`Aumente a taxa de requisições: quando a utilização passa de ~80%, as filas crescem e o p95 dispara bem antes do p50.`,`Raise the request rate: once utilization passes ~80%, queues build up and p95 explodes long before p50.`),h(`Derrube uma instância: toda a aplicação perde metade da capacidade, não só um módulo.`,`Take an instance down: the whole application loses half its capacity, not just one module.`)],nodes:[D(),w(`frontend`,`frontend`,h(`Frontend (SPA)`,`Frontend (SPA)`),1,1,{capacity:100,latency:4,queueSize:200}),w(`app`,`service`,h(`Monólito`,`Monolith`),2,1,{instances:2,capacity:4,latency:80,failure:.01,queueSize:20}),B(`db`,3,1)],edges:[[`client`,`frontend`,`sync`],[`frontend`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`page`,label:h(`Páginas e compras`,`Pages and purchases`),weight:1,plan:[{type:`call`,station:`frontend`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:40,timeout:2e3},network:30},{id:`microservices`,name:h(`Microsserviços com BFF e API Gateway`,`Microservices with BFF and API Gateway`),summary:h(`O BFF adapta as respostas para a web; o API Gateway roteia para serviços independentes, cada um com seu banco. Navegação e checkout seguem caminhos diferentes.`,`The BFF shapes responses for the web; the API Gateway routes to independent services, each with its own database. Browsing and checkout follow different paths.`),lessons:[h(`Suba a falha do serviço de pagamentos para 50%: só o checkout é afetado; a navegação continua saudável (isolamento de falhas).`,`Raise the payments failure rate to 50%: only checkout is affected; browsing stays healthy (fault isolation).`),h(`Cada salto de rede soma latência: o checkout atravessa mais serviços e tem p95 maior.`,`Every network hop adds latency: checkout crosses more services and has a higher p95.`)],nodes:[D(),w(`bff`,`bff`,h(`BFF Web`,`Web BFF`),1,1,{instances:2,capacity:30,latency:8,queueSize:100}),w(`gateway`,`gateway`,h(`API Gateway`,`API Gateway`),2,1,{capacity:80,latency:4,queueSize:200}),w(`catalog`,`service`,h(`Serviço de catálogo`,`Catalog service`),3,0,{instances:2,capacity:6,latency:40,queueSize:30}),B(`catalog-db`,4,0,h(`Banco do catálogo`,`Catalog DB`),10),w(`orders`,`service`,h(`Serviço de pedidos`,`Orders service`),3,2,{instances:2,capacity:4,latency:50,queueSize:30}),w(`payments`,`service`,h(`Serviço de pagamentos`,`Payments service`),4,2,{instances:2,capacity:4,latency:80,failure:.02,queueSize:30}),B(`orders-db`,5,2,h(`Banco de pedidos`,`Orders DB`),15)],edges:[[`client`,`bff`,`sync`],[`bff`,`gateway`,`sync`],[`gateway`,`catalog`,`sync`],[`catalog`,`catalog-db`,`sync`],[`gateway`,`orders`,`sync`],[`orders`,`payments`,`sync`],[`payments`,`orders-db`,`sync`]],requestTypes:[{id:`browse`,label:h(`Navegação`,`Browsing`),weight:7,plan:[{type:`call`,station:`bff`},{type:`call`,station:`gateway`},{type:`call`,station:`catalog`},{type:`call`,station:`catalog-db`}]},{id:`checkout`,label:h(`Checkout`,`Checkout`),weight:3,plan:[{type:`call`,station:`bff`},{type:`call`,station:`gateway`},{type:`call`,station:`orders`},{type:`call`,station:`payments`},{type:`call`,station:`orders-db`}]}],focus:`payments`,defaults:{rps:50,timeout:2e3},network:25},{id:`load-balancer`,name:h(`Load Balancer`,`Load Balancer`),summary:h(`Três instâncias atrás de um balanceador; a terceira está degradada (3× mais lenta). A estratégia de balanceamento decide quanto tráfego cai nela.`,`Three instances behind a load balancer; the third one is degraded (3× slower). The balancing strategy decides how much traffic lands on it.`),lessons:[h(`Com round-robin, 1/3 das requisições espera na fila do nó lento: veja o p95/p99.`,`With round-robin, 1/3 of the requests wait in the slow node's queue: watch p95/p99.`),h(`Troque para least-connections: o nó lento recebe menos tráfego porque acumula conexões.`,`Switch to least-connections: the slow node gets less traffic because it piles up connections.`)],nodes:[D(),w(`lb`,`lb`,h(`Load Balancer`,`Load Balancer`),1,1,{capacity:1e3,latency:1,queueSize:1e3}),w(`app`,`service`,h(`Aplicação`,`Application`),2,1,{instances:3,capacity:4,latency:60,queueSize:40,slowFactors:[1,1,3]}),B(`db`,3,1)],edges:[[`client`,`lb`,`sync`],[`lb`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`request`,label:h(`Requisições`,`Requests`),weight:1,plan:[{type:`call`,station:`lb`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:90,timeout:2e3},network:25},{id:`circuit-breaker`,name:h(`Circuit Breaker`,`Circuit Breaker`),summary:h(`O serviço de pedidos chama uma API externa de frete que está falhando devagar (cada falha leva ~8× a latência normal). Um Circuit Breaker protege a chamada e responde com um fallback.`,`The orders service calls an external shipping API that is failing slowly (each failure takes ~8× the normal latency). A Circuit Breaker guards the call and answers with a fallback.`),lessons:[h(`Com o breaker aberto, as respostas viram fallback rápido em vez de esperar a API lenta: o p95 cai e os timeouts somem.`,`With the breaker open, responses become fast fallbacks instead of waiting on the slow API: p95 drops and timeouts disappear.`),h(`Desligue o breaker para comparar; depois reduza a falha da API e veja o half-open fechar o circuito.`,`Turn the breaker off to compare; then lower the API failure rate and watch half-open close the circuit.`)],nodes:[D(),w(`svc`,`service`,h(`Serviço de pedidos`,`Orders service`),1,1,{instances:2,capacity:20,latency:20,queueSize:60}),w(`external`,`external`,h(`API de frete (externa)`,`Shipping API (external)`),2,1,{capacity:12,latency:120,failure:.6,failSlow:8,queueSize:60})],edges:[[`client`,`svc`,`sync`],[`svc`,`external`,`sync`]],requestTypes:[{id:`quote`,label:h(`Cotação de frete`,`Shipping quote`),weight:1,plan:[{type:`call`,station:`svc`},{type:`breaker`,until:3},{type:`call`,station:`external`}]}],focus:`external`,defaults:{rps:20,timeout:1500},breaker:{window:20,minCalls:10,threshold:.5,openMs:5e3,halfOpenCalls:3},network:30},{id:`event-driven`,name:h(`Arquitetura orientada a eventos`,`Event-driven architecture`),summary:h(`A API grava o pedido como evento no broker e responde na hora; consumidores processam a fila de forma assíncrona. O cliente não espera o processamento pesado.`,`The API writes the order as an event to the broker and answers right away; consumers process the queue asynchronously. The client does not wait for the heavy work.`),lessons:[h(`A latência do cliente fica baixa mesmo com consumidores lentos; o custo aparece como backlog na fila.`,`Client latency stays low even with slow consumers; the cost shows up as queue backlog.`),h(`Suba a taxa acima da vazão dos consumidores (instâncias × capacidade ÷ latência) e veja o backlog crescer; adicione instâncias para drenar.`,`Push the rate above consumer throughput (instances × capacity ÷ latency) and watch the backlog grow; add instances to drain it.`)],nodes:[D(),w(`api`,`service`,h(`API de pedidos`,`Orders API`),1,1,{instances:2,capacity:10,latency:30,queueSize:50}),w(`broker`,`broker`,h(`Broker (tópico)`,`Broker (topic)`),2,1,{capacity:100,latency:5,queueSize:500}),{id:`queue`,kind:`queue`,label:h(`Fila de mensagens`,`Message queue`),x:3,y:1,mirrorQueueOf:`workers`},w(`workers`,`worker`,h(`Consumidores`,`Consumers`),4,1,{instances:2,capacity:2,latency:200,queueSize:5e3}),B(`db`,5,1)],edges:[[`client`,`api`,`sync`],[`api`,`broker`,`sync`],[`broker`,`queue`,`async`],[`queue`,`workers`,`async`],[`workers`,`db`,`sync`]],requestTypes:[{id:`order`,label:h(`Novo pedido`,`New order`),weight:1,plan:[{type:`call`,station:`api`},{type:`publish`,station:`broker`,asyncPlan:`process`}]}],asyncPlans:{process:[{type:`call`,station:`workers`},{type:`call`,station:`db`}]},focus:`workers`,defaults:{rps:15,timeout:2e3},network:30},{id:`cache-aside`,name:h(`Cache aside`,`Cache aside`),summary:h(`A aplicação consulta o cache primeiro; no miss, lê do banco e grava no cache (LRU, 150 chaves, TTL de 30 s). As chaves seguem uma distribuição Zipf: poucas são muito populares.`,`The application checks the cache first; on a miss it reads from the database and writes to the cache (LRU, 150 keys, 30 s TTL). Keys follow a Zipf distribution: a few are very popular.`),lessons:[h(`No início o cache está frio: quase tudo vai ao banco. A taxa de acerto sobe e a carga no banco cai.`,`At first the cache is cold: almost everything hits the database. The hit ratio climbs and database load drops.`),h(`Deixe o banco lento (latência alta): o p50 continua baixo (acertos) e o p95 mostra os misses.`,`Make the database slow (high latency): p50 stays low (hits) while p95 shows the misses.`)],nodes:[D(),w(`api`,`service`,h(`API de produtos`,`Products API`),1,1,{instances:2,capacity:10,latency:15,queueSize:50}),w(`cache`,`cache`,h(`Cache em memória`,`In-memory cache`),2,0,{capacity:200,latency:2,queueSize:500}),B(`db`,2,2,h(`Banco de dados`,`Database`),60)],edges:[[`client`,`api`,`sync`],[`api`,`cache`,`sync`],[`api`,`db`,`sync`]],requestTypes:[{id:`read`,label:h(`Leitura de produto`,`Product read`),weight:1,plan:[{type:`call`,station:`api`},{type:`cache`,station:`cache`,skipTo:4},{type:`call`,station:`db`},{type:`fill`,station:`cache`}]}],focus:`db`,defaults:{rps:60,timeout:2e3},cache:{capacity:150,ttl:3e4,keys:1e3},network:25},{id:`retry-backoff`,name:h(`Retry com backoff exponencial`,`Retry with exponential backoff`),summary:h(`O cliente repete chamadas que falharam até 4 tentativas, esperando 100 ms, 200 ms, 400 ms… com jitter aleatório. O serviço falha em 30% das chamadas.`,`The client retries failed calls up to 4 attempts, waiting 100 ms, 200 ms, 400 ms… with random jitter. The service fails 30% of calls.`),lessons:[h(`Com retry, a taxa de sucesso sobe de ~70% para ~99%, mas as tentativas por segundo passam da taxa de requisições (amplificação de carga).`,`With retries, success rises from ~70% to ~99%, but attempts per second exceed the request rate (load amplification).`),h(`Suba a taxa até saturar o serviço: as retentativas pioram a fila (retry storm). Sem jitter, as tentativas chegam sincronizadas.`,`Raise the rate until the service saturates: retries make the queue worse (retry storm). Without jitter, attempts arrive in sync.`)],nodes:[D(),w(`svc`,`service`,h(`Serviço instável`,`Flaky service`),1,1,{instances:2,capacity:4,latency:50,failure:.3,queueSize:20}),B(`db`,2,1)],edges:[[`client`,`svc`,`sync`],[`svc`,`db`,`sync`]],requestTypes:[{id:`call`,label:h(`Chamadas`,`Calls`),weight:1,plan:[{type:`call`,station:`svc`},{type:`call`,station:`db`}]}],focus:`svc`,defaults:{rps:40,timeout:3e3},retry:{maxAttempts:4,baseDelay:100,jitter:!0},network:25},{id:`autoscaling`,name:h(`Escalabilidade horizontal`,`Horizontal scaling`),summary:h(`Um autoescalador observa a utilização da aplicação a cada segundo: acima de 75% por 3 s adiciona uma instância (que leva 3 s para aquecer); abaixo de 30% por 6 s remove uma, drenando antes.`,`An autoscaler checks application utilization every second: above 75% for 3 s it adds an instance (which takes 3 s to warm up); below 30% for 6 s it removes one, draining it first.`),lessons:[h(`Suba a taxa para 150 req/s: a fila cresce enquanto as novas instâncias aquecem, depois a latência volta ao normal.`,`Raise the rate to 150 req/s: the queue grows while new instances warm up, then latency returns to normal.`),h(`Baixe a taxa: o autoescalador remove instâncias aos poucos para não oscilar.`,`Lower the rate: the autoscaler removes instances gradually to avoid flapping.`)],nodes:[D(),w(`lb`,`lb`,h(`Load Balancer`,`Load Balancer`),1,1,{capacity:1e3,latency:1,queueSize:1e3}),w(`app`,`service`,h(`Aplicação`,`Application`),2,1,{instances:1,capacity:4,latency:80,queueSize:40}),B(`db`,3,1)],edges:[[`client`,`lb`,`sync`],[`lb`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`request`,label:h(`Requisições`,`Requests`),weight:1,plan:[{type:`call`,station:`lb`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:30,timeout:2500},autoscale:{min:1,max:8,high:.75,low:.3,upChecks:3,downChecks:6,warmup:3e3},network:25}];function le(i){let t=i.nodes.find(e=>e.id===i.focus).station;return{rps:i.defaults.rps,timeout:i.defaults.timeout,latency:t.latency,failure:t.failure,instances:t.instances,capacity:t.capacity,queueSize:t.queueSize,lb:`round-robin`}}var de=[`round-robin`,`least-connections`,`random`];var X=[`ok`,`fallback`,`error`,`timeout`,`rejected`];var ue=5e3;var lt=60;var dt=40;var We=80;var ne=class{constructor(t,e,n=42){this.scenario=t,this.now=0,this.seq=0,this.heap=[],this.stations=new Map,this.reqs=new Set,this.transit=new Map,this.nextId=1,this.features={breaker:!0,retry:!0,jitter:!0,autoscale:!0},this.doneT=[],this.doneLatency=[],this.doneOutcome=[],this.doneType=[],this.asyncT=[],this.asyncLatency=[],this.attemptsT=[],this.totals={ok:0,fallback:0,error:0,timeout:0,rejected:0},this.started=0,this.retries=0,this.asyncDone=0,this.asyncFailed=0,this.series=[],this.events=[],this.upStreak=0,this.downStreak=0,this.random=c(n),this.settings=F({},e);for(let a of t.nodes){if(!a.station)continue;let o=F({},a.station),d={id:a.id,spec:o,instances:[],rr:0,served:0,busyArea:0,lastChange:0,utilization:0,lastQueueFullEvent:-1/0};for(let p=0;p<o.instances;p++)d.instances.push(this.newInstance(d,0));this.stations.set(a.id,d)}this.breaker=t.breaker?new u(t.breaker):null,this.cache=t.cache?new o$1(t.cache.capacity,t.cache.ttl):null,this.sampleKey=t.cache?d(t.cache.keys):null,this.apply(e,{initial:!0}),this.push({t:f(this.settings.rps,this.random),seq:0,kind:`arrival`}),this.push({t:1e3,seq:0,kind:`second`})}advance(t){let e=this.now+t,n=2e5;for(;this.heap.length&&this.heap[0].t<=e&&n-->0;){let a=this.pop();this.account(a.t),this.now=a.t,this.handle(a)}this.account(e),this.now=e}apply(t,e={}){let n=e.initial||t.instances!==this.settings.instances;this.settings=F({},t);let a=this.stations.get(this.scenario.focus);if(a){a.spec.latency=t.latency,a.spec.failure=t.failure,a.spec.capacity=t.capacity,a.spec.queueSize=t.queueSize;let o=n?a.instances.filter(d=>!d.draining):[];if(n)for(let d=o.length;d<t.instances;d++)a.instances.push(this.newInstance(a,this.now));if(n)for(let d=o.length-1;d>=t.instances;d--)o[d].draining=!0;this.reap(a)}e.log&&this.log({t:this.now,kind:`settings`})}get currentSettings(){return F({},this.settings)}killInstance(){let t=this.stations.get(this.scenario.focus),e=t?.instances.find(n=>n.alive&&!n.draining);if(!t||!e)return!1;e.alive=!1;for(let n of[...e.busy,...e.queue])n.cancelled=!0,this.fail(n.req,`error`);return e.busy=[],e.queue=[],this.log({t:this.now,kind:`instance-down`,station:t.id,instances:this.aliveCount(t)}),!0}recoverInstance(){let t=this.stations.get(this.scenario.focus),e=t?.instances.find(n=>!n.alive);return!t||!e?!1:(e.alive=!0,e.warmUntil=this.now+(this.scenario.autoscale?.warmup??1e3),this.log({t:this.now,kind:`instance-up`,station:t.id,instances:this.aliveCount(t)}),!0)}handle(t){switch(t.kind){case`arrival`:this.arrive(),this.push({t:this.now+f(this.settings.rps,this.random),seq:0,kind:`arrival`});break;case`hop`:t.token===t.req.token&&!t.req.done&&this.runHop(t.req);break;case`done`:this.finishJob(t.job);break;case`timeout`:t.req.done||this.complete(t.req,`timeout`);break;case`retry`:t.token===t.req.token&&!t.req.done&&(t.req.attempt++,t.req.hop=0,this.attemptsT.push(this.now),this.travel(t.req,`client`,this.firstStation(t.req.plan)));break;case`second`:this.everySecond(),this.push({t:this.now+1e3,seq:0,kind:`second`})}}arrive(){let t=this.pickType(),e={id:this.nextId++,type:t.id,plan:t.plan,hop:0,start:this.now,attempt:1,token:0,done:!1,async:!1,key:this.sampleKey?this.sampleKey(this.random):0,breakerUntil:-1,at:`client`};this.reqs.add(e),this.started++,this.attemptsT.push(this.now),this.push({t:this.now+this.settings.timeout,seq:0,kind:`timeout`,req:e,token:-1}),this.travel(e,`client`,this.firstStation(e.plan))}pickType(){let t=this.scenario.requestTypes,e=this.random()*t.reduce((n,a)=>n+a.weight,0);for(let n of t)if((e-=n.weight)<=0)return n;return t[t.length-1]}firstStation(t){let e=t.find(n=>n.type!==`breaker`);return e&&`station`in e?e.station:`client`}travel(t,e,n,a=t.async?`async`:`request`){let o=this.now+this.scenario.network;e!==n&&this.addTransit(t.id,e,n,a,o),this.push({t:o,seq:0,kind:`hop`,req:t,token:t.token})}addTransit(t,e,n,a,o){this.transit.size>=We*4||this.transit.set(t*4+this.seq++%4,{from:e,to:n,start:this.now,end:o,kind:a})}runHop(t){t.breakerUntil>=0&&t.hop>=t.breakerUntil&&(this.breakerResult(!0),t.breakerUntil=-1);let e=t.plan[t.hop];if(!e)return this.complete(t,`ok`);switch(e.type){case`breaker`:let n=this.breaker?.state,a=!this.breaker||!this.features.breaker||this.breaker.allow(this.now);return this.breaker&&this.breaker.state!==n&&this.log({t:this.now,kind:`breaker`,state:this.breaker.state}),a?(t.breakerUntil=this.breaker&&this.features.breaker?e.until:-1,this.next(t)):this.complete(t,`fallback`);case`fill`:return this.cache?.set(t.key,this.now),this.next(t);default:return this.enqueue(t,this.stations.get(e.station))}}next(t){let e=t.at;t.hop++;let n=t.plan[t.hop];n&&`station`in n&&n.type!==`fill`?this.travel(t,e,n.station):this.runHop(t)}enqueue(t,e){t.at=e.id;let n=this.choose(e,this.multi(e)?this.settings.lb:`round-robin`);if(!n)return this.fail(t,`rejected`);let a={req:t,token:t.token,station:e,instance:n,cancelled:!1,failing:!1};n.busy.length<e.spec.capacity?this.start(a):n.queue.length<e.spec.queueSize?n.queue.push(a):(this.now-e.lastQueueFullEvent>1e3&&(e.lastQueueFullEvent=this.now,this.log({t:this.now,kind:`queue-full`,station:e.id})),this.fail(t,`rejected`))}choose(t,e){let n=t.instances.filter(a=>a.alive&&!a.draining&&a.warmUntil<=this.now);if(!n.length)return null;switch(e){case`least-connections`:return n.reduce((a,o)=>o.busy.length+o.queue.length<a.busy.length+a.queue.length?o:a);case`random`:return n[Math.floor(this.random()*n.length)];default:return n[t.rr++%n.length]}}multi(t){return t.instances.length>1}start(t){t.instance.busy.push(t);let e=this.random()<t.station.spec.failure,n=e&&t.station.spec.failSlow?t.station.spec.failSlow:1,a=p(t.station.spec.latency*t.instance.slow*n,this.random);t.failing=e,this.push({t:this.now+a,seq:0,kind:`done`,job:t})}finishJob(t){if(t.cancelled)return;let e=t.instance,n=e.busy.indexOf(t);for(n>=0&&e.busy.splice(n,1),t.station.served++;e.queue.length&&e.busy.length<t.station.spec.capacity;){let d=e.queue.shift();d.cancelled||this.start(d)}this.reap(t.station);let a=t.req;if(t.cancelled||t.token!==a.token||a.done)return;if(t.failing)return this.fail(a,`error`);let o=a.plan[a.hop];if(o?.type===`cache`)return this.cache?.get(a.key,this.now)&&(a.hop=o.skipTo-1),this.next(a);if(o?.type===`publish`)return this.spawnAsync(o.asyncPlan,t.station.id),this.next(a);this.next(a)}spawnAsync(t,e){let n=this.scenario.asyncPlans?.[t];if(!n)return;let a={id:this.nextId++,type:t,plan:n,hop:0,start:this.now,attempt:1,token:0,done:!1,async:!0,key:0,breakerUntil:-1,at:e};this.reqs.add(a);let o=this.scenario.nodes.find(d=>d.mirrorQueueOf===this.firstStation(n));o&&(this.addTransit(a.id,e,o.id,`async`,this.now+this.scenario.network),a.at=o.id),this.travel(a,a.at,this.firstStation(n))}fail(t,e){if(t.done)return;if(t.breakerUntil>=0&&t.hop<t.breakerUntil)return this.breakerResult(!1),this.complete(t,`fallback`);let n=this.scenario.retry;if(n&&this.features.retry&&!t.async&&t.attempt<n.maxAttempts){let a=n.baseDelay*Math.pow(2,t.attempt-1),o=n.jitter&&this.features.jitter?this.random()*a:a;t.token++,this.retries++,this.addTransit(t.id,t.at,`client`,`error`,this.now+this.scenario.network),this.push({t:this.now+o,seq:0,kind:`retry`,req:t,token:t.token});return}this.complete(t,e)}breakerResult(t){let e=this.breaker?.record(t,this.now);e&&this.log({t:this.now,kind:`breaker`,state:e})}complete(t,e){if(t.done=!0,t.token++,this.reqs.delete(t),t.async){if(e!==`ok`){this.asyncFailed++;return}this.asyncDone++,this.asyncT.push(this.now),this.asyncLatency.push(this.now-t.start);return}this.totals[e]++,this.doneT.push(this.now),this.doneLatency.push(this.now-t.start),this.doneOutcome.push(e),this.doneType.push(t.type),e!==`timeout`&&this.addTransit(t.id,t.at,`client`,e,this.now+this.scenario.network)}newInstance(t,e){let n=t.instances.length;return{id:n,busy:[],queue:[],alive:!0,warmUntil:e,draining:!1,slow:t.spec.slowFactors?.[n]??1}}reap(t){t.instances=t.instances.filter(e=>!(e.draining&&e.busy.length===0&&e.queue.length===0))}aliveCount(t){return t.instances.filter(e=>e.alive&&!e.draining).length}account(t){for(let e of this.stations.values()){let n=0;for(let a of e.instances)n+=a.busy.length;e.busyArea+=n*(t-e.lastChange),e.lastChange=t}}everySecond(){for(let n of this.stations.values()){let a=n.instances.filter(o=>o.alive&&!o.draining&&o.warmUntil<=this.now).length*n.spec.capacity;n.utilization=a?Math.min(1,n.busyArea/(a*1e3)):0,n.busyArea=0}this.autoscale(),this.trim();let t=this.metrics(),e=this.stations.get(this.scenario.focus);this.series.push({t:this.now,throughput:t.throughput,p95:Number.isFinite(t.p95)?t.p95:0,errorRate:t.errorRate,inflight:t.inflight,instances:this.aliveCount(e),queue:e.instances.reduce((n,a)=>n+a.queue.length,0)}),this.series.length>lt&&this.series.shift()}autoscale(){let t=this.scenario.autoscale,e=this.stations.get(this.scenario.focus);if(!t||!e||!this.features.autoscale)return;let n=e.instances.filter(o=>o.alive&&!o.draining);for(let o of n)o.warmUntil>0&&o.warmUntil<=this.now&&(o.warmUntil=0,this.log({t:this.now,kind:`warm`,station:e.id,instances:n.length}));let a=n.some(o=>o.warmUntil>this.now);this.upStreak=e.utilization>t.high?this.upStreak+1:0,this.downStreak=e.utilization<t.low?this.downStreak+1:0,this.upStreak>=t.upChecks&&n.length<t.max&&!a?(e.instances.push(this.newInstance(e,this.now+t.warmup)),this.upStreak=0,this.log({t:this.now,kind:`scale-out`,station:e.id,instances:n.length+1})):this.downStreak>=t.downChecks&&n.length>Math.max(t.min,this.settings.instances)&&(n[n.length-1].draining=!0,this.downStreak=0,this.reap(e),this.log({t:this.now,kind:`scale-in`,station:e.id,instances:n.length-1}))}trim(){let t=this.now-ue,e=0;for(;e<this.doneT.length&&this.doneT[e]<t;)e++;this.doneT.splice(0,e),this.doneLatency.splice(0,e),this.doneOutcome.splice(0,e),this.doneType.splice(0,e);let n=0;for(;n<this.asyncT.length&&this.asyncT[n]<t;)n++;this.asyncT.splice(0,n),this.asyncLatency.splice(0,n);let a=0;for(;a<this.attemptsT.length&&this.attemptsT[a]<t;)a++;this.attemptsT.splice(0,a);for(let[o,d]of this.transit)d.end<=this.now&&this.transit.delete(o)}log(t){this.events.unshift(t),this.events.length>dt&&this.events.pop()}metrics(){let t=this.now-ue,e=Math.min(ue,Math.max(1,this.now))/1e3,n={ok:0,fallback:0,error:0,timeout:0,rejected:0},a=[],o={};for(let g of this.scenario.requestTypes)o[g.id]={ok:0,fallback:0,failed:0};for(let g=this.doneT.length-1;g>=0&&this.doneT[g]>=t;g--){let _=this.doneOutcome[g];n[_]++;let z=o[this.doneType[g]];z&&z[_===`ok`?`ok`:_===`fallback`?`fallback`:`failed`]++,(this.doneOutcome[g]===`ok`||this.doneOutcome[g]===`fallback`)&&a.push(this.doneLatency[g])}a.sort((g,_)=>g-_);let d=X.reduce((g,_)=>g+n[_],0),p=this.asyncLatency.filter((g,_)=>this.asyncT[_]>=t).sort((g,_)=>g-_),b=this.cache?this.cache.hits+this.cache.misses:0;return{t:this.now,throughput:d/e,p50:g(a,50),p95:g(a,95),p99:g(a,99),errorRate:d?(n.error+n.timeout+n.rejected)/d:0,window:n,totals:F({},this.totals),started:this.started,inflight:[...this.reqs].filter(g=>!g.async).length,retries:this.retries,attemptsPerSecond:this.attemptsT.filter(g=>g>=t).length/e,asyncDone:this.asyncDone,asyncFailed:this.asyncFailed,backlog:[...this.reqs].filter(g=>g.async).length,asyncP95:g(p,95),cacheHitRatio:this.cache&&b?this.cache.hits/b:this.cache?0:null,breaker:this.breaker&&this.features.breaker?this.breaker.state:null,byType:o}}stationView(t){let e=this.stations.get(t);if(!e)return null;let n=e.instances.map(a=>({alive:a.alive,warming:a.alive&&a.warmUntil>this.now,draining:a.draining,busy:a.busy.length,queue:a.queue.length}));return{instances:n,busy:n.reduce((a,o)=>a+o.busy,0),capacity:e.spec.capacity*e.instances.filter(a=>a.alive&&!a.draining).length,queue:n.reduce((a,o)=>a+o.queue,0),utilization:e.utilization,served:e.served}}dots(){let t=[];for(let[e,n]of this.transit)if(!(n.end<=this.now||n.start>this.now)&&(t.push({id:e,from:n.from,to:n.to,progress:(this.now-n.start)/(n.end-n.start),kind:n.kind}),t.length>=We))break;return t}push(t){t.seq=this.seq++;let e=this.heap;e.push(t);let n=e.length-1;for(;n>0;){let a=n-1>>1;if(this.before(e[a],t))break;e[n]=e[a],n=a}e[n]=t}pop(){let t=this.heap;if(!t.length)return;let e=t[0],n=t.pop();if(t.length){let a=0;for(;;){let o=2*a+1,d=o+1,p=a,b=g=>g<t.length&&this.before(t[g],p===a?n:t[p]);if(b(o)&&(p=o),b(d)&&(p=d),p===a)break;t[a]=t[p],a=p}t[a]=n}return e}before(t,e){return t.t<e.t||t.t===e.t&&t.seq<e.seq}};var Ge=(i,t)=>t.id;var ut=(i,t)=>t.label;var pt=(i,t)=>t.t;function ht(i,t){if(i&1&&(Ci(0,`option`,5),lw(1),qc()),i&2){let e=t.$implicit,n=t.$index,a=xD(),o=Ew(1);qp(`value`,e.id)(`selected`,e.id===o.id),Qv(),vh(``,n+1,`. `,a.i18n.t(e.name))}}function mt(i,t){if(i&1&&(Ci(0,`li`),lw(1),qc()),i&2){let e=t.$implicit,n=xD();Qv(),yh(n.i18n.t(e))}}function gt(i,t){if(i&1&&(Ci(0,`option`,5),lw(1),qc()),i&2){let e=t.$implicit,n=xD(),a=Ew(0);qp(`value`,e)(`selected`,e===n.speed()),Qv(),yh(a.speedValue(e))}}function ft(i,t){if(i&1&&(Ci(0,`p`,17),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.reducedMotion)}}function bt(i,t){if(i&1&&(Ci(0,`li`),Gp(1,`i`,38),lw(2),qc()),i&2){xD();let e=Ew(0);Qv(2),yh(e.legend.async)}}function yt(i,t){if(i&1&&(Ci(0,`li`),Gp(1,`i`,39),lw(2),qc()),i&2){xD();let e=Ew(0);Qv(2),yh(e.legend.fallback)}}function vt(i,t){if(i&1&&(Ci(0,`p`,17),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.instanceLegend)}}function xt(i,t){if(i&1&&(Ci(0,`tr`)(1,`th`,40),lw(2),qc(),Ci(3,`td`),lw(4),qc(),Ci(5,`td`),lw(6),qc(),Ci(7,`td`),lw(8),qc(),Ci(9,`td`),lw(10),qc(),Ci(11,`td`),lw(12),qc()()),i&2){let e=t,n=xD().$implicit,a=xD();Qv(2),yh(n.label),Qv(2),yh(a.instancesCell(e)),Qv(2),yh(a.pct(e.utilization)),Qv(2),yh(e.busy),Qv(2),yh(e.queue),Qv(2),yh(e.served)}}function kt(i,t){if(i&1&&dD(0,xt,13,6,`tr`),i&2){let e,n=t.$implicit;pD((e=n.view)?0:-1,e)}}function wt(i,t){if(i&1&&(Ci(0,`div`)(1,`dt`),lw(2),qc(),Ci(3,`dd`),lw(4),qc()(),Ci(5,`div`)(6,`dt`),lw(7),qc(),Ci(8,`dd`),lw(9),qc()()),i&2){let e=xD(2),n=Ew(0),a=Ew(3);Qv(2),yh(n.attempts),Qv(2),yh(e.fmt(a.attemptsPerSecond)),Qv(3),yh(n.retries),Qv(2),yh(e.fmt(a.retries,0))}}function _t(i,t){if(i&1&&(Ci(0,`div`)(1,`dt`),lw(2),qc(),Ci(3,`dd`),lw(4),qc()()),i&2){let e=xD(2),n=Ew(0),a=Ew(3);Qv(2),yh(n.cacheHit),Qv(2),yh(e.pct(a.cacheHitRatio))}}function Ct(i,t){if(i&1&&(Ci(0,`div`)(1,`dt`),lw(2),qc(),Ci(3,`dd`),lw(4),qc()()),i&2){xD(2);let e=Ew(0),n=Ew(3);Qv(2),yh(e.breaker),Qv(),XD(`al-cb-`+n.breaker),Qv(),yh(e.breakerStates[n.breaker])}}function St(i,t){if(i&1&&(Ci(0,`div`)(1,`dt`),lw(2),qc(),Ci(3,`dd`),lw(4),qc()(),Ci(5,`div`)(6,`dt`),lw(7),qc(),Ci(8,`dd`),lw(9),qc()(),Ci(10,`div`)(11,`dt`),lw(12),qc(),Ci(13,`dd`),lw(14),qc()()),i&2){let e=xD(2),n=Ew(0),a=Ew(3);Qv(2),yh(n.backlog),Qv(2),yh(e.fmt(a.backlog,0)),Qv(3),yh(n.asyncDone),Qv(2),yh(e.fmt(a.asyncDone,0)),Qv(3),yh(n.asyncP95),Qv(2),yh(e.ms(a.asyncP95))}}function Mt(i,t){if(i&1&&(Ci(0,`li`)(1,`span`),lw(2),qc(),Ci(3,`strong`),lw(4),qc()()),i&2){let e=t.$implicit;xD(2);let n=Ew(0),a=Ew(3);XD(`al-o-`+e),Qv(2),yh(n.outcomes[e]),Qv(2),yh(a.window[e])}}function qt(i,t){if(i&1&&(Ci(0,`tr`)(1,`th`,40),lw(2),qc(),Ci(3,`td`),lw(4),qc(),Ci(5,`td`),lw(6),qc(),Ci(7,`td`),lw(8),qc()()),i&2){let e=t.$implicit;Qv(2),yh(e.label),Qv(2),yh(e.ok),Qv(2),yh(e.fallback),Qv(2),yh(e.failed)}}function Tt(i,t){if(i&1&&(Ci(0,`h3`,8),lw(1),qc(),Ci(2,`div`,24)(3,`table`,25)(4,`thead`)(5,`tr`)(6,`th`,26),lw(7),qc(),Ci(8,`th`,26),lw(9),qc(),Ci(10,`th`,26),lw(11),qc(),Ci(12,`th`,26),lw(13),qc()()(),Ci(14,`tbody`),mD(15,qt,9,4,`tr`,null,ut),qc()()()),i&2){let e=xD(2),n=Ew(0);Qv(),yh(n.byTypeTitle),Qv(),Wp(`aria-label`,n.byTypeTitle),Qv(5),yh(n.colType),Qv(2),yh(n.colOk),Qv(2),yh(n.colFallback),Qv(2),yh(n.colFailed),Qv(2),yD(e.typeRows())}}function Pt(i,t){if(i&1&&(Ci(0,`dl`,41)(1,`div`)(2,`dt`),lw(3),qc(),Ci(4,`dd`),lw(5),qc()(),Ci(6,`div`)(7,`dt`),lw(8),qc(),Ci(9,`dd`),lw(10),qc()(),Ci(11,`div`)(12,`dt`),lw(13),qc(),Ci(14,`dd`),lw(15),qc()(),Ci(16,`div`)(17,`dt`),lw(18),qc(),Ci(19,`dd`),lw(20),qc()(),Ci(21,`div`)(22,`dt`),lw(23),qc(),Ci(24,`dd`),lw(25),qc()(),Ci(26,`div`)(27,`dt`),lw(28),qc(),Ci(29,`dd`),lw(30),qc()(),dD(31,wt,10,4),dD(32,_t,5,2,`div`),dD(33,Ct,5,4,`div`),dD(34,St,15,6),Ci(35,`div`)(36,`dt`),lw(37),qc(),Ci(38,`dd`),lw(39),qc()()(),Ci(40,`h3`,8),lw(41),qc(),Ci(42,`ul`,42),mD(43,Mt,5,4,`li`,43,gD),qc(),dD(45,Tt,17,6)),i&2){let e=xD(),n=Ew(0),a=Ew(1),o=Ew(3);Qv(3),yh(n.throughput),Qv(2),yh(n.perSecond(e.fmt(o.throughput))),Qv(3),yh(n.successRate),Qv(2),yh(e.successRate(o)),Qv(3),yh(n.p50),Qv(2),yh(e.ms(o.p50)),Qv(3),yh(n.p95),Qv(2),yh(e.ms(o.p95)),Qv(3),yh(n.p99),Qv(2),yh(e.ms(o.p99)),Qv(3),yh(n.inflight),Qv(2),yh(e.fmt(o.inflight,0)),Qv(),pD(a.retry?31:-1),Qv(),pD(o.cacheHitRatio!==null?32:-1),Qv(),pD(o.breaker?33:-1),Qv(),pD(a.asyncPlans?34:-1),Qv(3),yh(n.totalStarted),Qv(2),yh(e.fmt(o.started,0)),Qv(2),yh(n.outcomesTitle),Qv(2),yD(e.outcomes),Qv(2),pD(e.typeRows().length?45:-1)}}function Et(i,t){if(i&1&&(Ci(0,`tr`)(1,`td`),lw(2),qc(),Ci(3,`td`),lw(4),qc(),Ci(5,`td`),lw(6),qc(),Ci(7,`td`),lw(8),qc(),Ci(9,`td`),lw(10),qc()()),i&2){let e=t.$implicit,n=xD(2);Qv(2),yh(n.fmt(e.t/1e3,0)),Qv(2),yh(n.fmt(e.throughput)),Qv(2),yh(n.fmt(e.p95,0)),Qv(2),yh(n.fmt(e.errorRate*100)),Qv(2),yh(e.instances)}}function Ot(i,t){if(i&1&&(Ci(0,`div`,44),Gp(1,`app-arch-chart`,45)(2,`app-arch-chart`,45)(3,`app-arch-chart`,45),qc(),Ci(4,`details`,23)(5,`summary`),lw(6),qc(),Ci(7,`div`,46)(8,`table`,25)(9,`thead`)(10,`tr`)(11,`th`,26),lw(12),qc(),Ci(13,`th`,26),lw(14),qc(),Ci(15,`th`,26),lw(16),qc(),Ci(17,`th`,26),lw(18),qc(),Ci(19,`th`,26),lw(20),qc()()(),Ci(21,`tbody`),mD(22,Et,11,5,`tr`,null,pt),qc()()()()),i&2){let e=xD(),n=Ew(0);Qv(),qp(`title`,n.chartThroughput)(`times`,e.chartTimes())(`values`,e.throughputSeries())(`format`,e.fmtRate)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelThroughput),Qv(),qp(`title`,n.chartP95)(`times`,e.chartTimes())(`values`,e.p95Series())(`format`,e.fmtMs)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelP95),Qv(),qp(`title`,n.chartErrors)(`times`,e.chartTimes())(`values`,e.errorSeries())(`format`,e.fmtPct)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelErrors),Qv(3),yh(n.chartData),Qv(),Wp(`aria-label`,n.chartData),Qv(5),yh(n.colTime),Qv(2),yh(n.chartThroughput),Qv(2),yh(n.chartP95),Qv(2),yh(n.chartErrors),Qv(2),yh(n.colInstancesShort),Qv(2),yD(e.series())}}function It(i,t){if(i&1&&(Ci(0,`p`,17),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.noData)}}function At(i,t){if(i&1&&(Ci(0,`li`),lw(1),qc()),i&2){let e=t.$implicit,n=xD(2),a=Ew(0);Qv(),yh(a.event(e,n.eventName))}}function Lt(i,t){if(i&1&&(Ci(0,`ol`),mD(1,At,2,1,`li`,null,hD),qc()),i&2){let e=xD();Qv(),yD(e.events())}}function Nt(i,t){if(i&1&&(Ci(0,`p`,17),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.logEmpty)}}function Ft(i,t){if(i&1&&(Ci(0,`option`,5),lw(1),qc()),i&2){let e=t.$implicit;xD();let n=Ew(0),a=Ew(2);qp(`value`,e)(`selected`,e===a.lb),Qv(),yh(n.lbNames[e])}}function Rt(i,t){if(i&1){let e=TD();Ci(0,`label`)(1,`input`,47),Jp(`change`,function(a){hu(e);let o=xD(2);return gu(o.setFeature(`breaker`,a.target.checked))}),qc(),lw(2),qc()}if(i&2){let e=xD(2),n=Ew(0);Qv(),qp(`checked`,e.features().breaker),Qv(),Yc(` `,n.breakerOn)}}function Dt(i,t){if(i&1){let e=TD();Ci(0,`label`)(1,`input`,47),Jp(`change`,function(a){hu(e);let o=xD(2);return gu(o.setFeature(`retry`,a.target.checked))}),qc(),lw(2),qc(),Ci(3,`label`)(4,`input`,47),Jp(`change`,function(a){hu(e);let o=xD(2);return gu(o.setFeature(`jitter`,a.target.checked))}),qc(),lw(5),qc()}if(i&2){let e=xD(2),n=Ew(0);Qv(),qp(`checked`,e.features().retry),Qv(),Yc(` `,n.retryOn),Qv(2),qp(`checked`,e.features().jitter),Qv(),Yc(` `,n.jitterOn)}}function Bt(i,t){if(i&1){let e=TD();Ci(0,`label`)(1,`input`,47),Jp(`change`,function(a){hu(e);let o=xD(2);return gu(o.setFeature(`autoscale`,a.target.checked))}),qc(),lw(2),qc()}if(i&2){let e=xD(2),n=Ew(0);Qv(),qp(`checked`,e.features().autoscale),Qv(),Yc(` `,n.autoscaleOn)}}function zt(i,t){if(i&1&&(Ci(0,`fieldset`,36)(1,`legend`),lw(2),qc(),dD(3,Rt,3,2,`label`),dD(4,Dt,6,4),dD(5,Bt,3,2,`label`),qc()),i&2){xD();let e=Ew(0),n=Ew(1);Qv(2),yh(e.features),Qv(),pD(n.breaker?3:-1),Qv(),pD(n.retry?4:-1),Qv(),pD(n.autoscale?5:-1)}}var ae=`architecture`;var pe=[.1,.25,.5,1,2,5];var $t=200;var jt=100;var xn=(()=>{class i{constructor(){this.i18n=D$1(E),this.storage=D$1(h$1),this.t=v(He),this.guide=Ve,this.snippets=je,this.scenarios=H,this.speeds=pe,this.strategies=de,this.outcomes=X,this.reducedMotion=o(),this.code=[{id:`sim-engine`,title:{pt:`Motor de eventos discretos`,en:`Discrete-event engine`}},{id:`sim-hops`,title:{pt:`Caminho da requisição`,en:`Request path`}},{id:`sim-station`,title:{pt:`Estação: balanceamento, fila e rejeição`,en:`Station: balancing, queue and rejection`}},{id:`sim-failure`,title:{pt:`Falha, fallback e retry com backoff`,en:`Failure, fallback and retry with backoff`}},{id:`circuit-breaker`,title:{pt:`Circuit Breaker`,en:`Circuit Breaker`}},{id:`lru-cache`,title:{pt:`Cache LRU com TTL`,en:`LRU cache with TTL`}},{id:`autoscale`,title:{pt:`Autoescala`,en:`Autoscaling`}},{id:`metrics`,title:{pt:`Métricas a partir de eventos`,en:`Metrics from events`}},{id:`scenarios`,title:{pt:`Cenários`,en:`Scenarios`}},{id:`sim-loop`,title:{pt:`Laço de animação`,en:`Animation loop`}},{id:`dot-route`,title:{pt:`Rota do tráfego animado (BFS)`,en:`Animated traffic route (BFS)`}}],this.scenarioId=Go(this.storage.read(ae,`scenario`,d$1(H.map(e=>e.id)),H[0].id)),this.scenario=Pw(()=>H.find(e=>e.id===this.scenarioId())??H[0]),this.speed=Go(this.storage.read(ae,`speed`,e=>m(e)&&pe.includes(e),.25)),this.settings=Go(le(this.scenario())),this.features=Go({breaker:!0,retry:!0,jitter:!0,autoscale:!0}),this.running=Go(!1),this.started=Go(!1),this.clock=Go(0),this.metrics=Go(null),this.series=Go([]),this.events=Go([]),this.dots=Go([]),this.nodes=Go([]),this.canKill=Go(!1),this.canRecover=Go(!1),this.raf=0,this.lastFrame=0,this.lastRefresh=0,this.focusName=Pw(()=>this.nodeName(this.scenario().focus)),this.edges=Pw(()=>this.scenario().edges.map(([e,n,a])=>({from:e,to:n,async:a===`async`}))),this.multiInstance=Pw(()=>this.nodes().some(e=>(e.view?.instances.length??0)>1)),this.breakerBadge=Pw(()=>{let e=this.metrics(),n=this.scenario();if(!e?.breaker||!n.breaker)return null;let a=n.requestTypes[0].plan,o=a.findIndex(b=>b.type===`breaker`),d=a[o-1],p=a[o+1];return!d||!p||!(`station`in d)||!(`station`in p)?null:{from:d.station,to:p.station,state:e.breaker,text:this.t().breakerBadge(this.t().breakerStates[e.breaker])}}),this.chartTimes=Pw(()=>this.series().map(e=>e.t)),this.typeRows=Pw(()=>{let e=this.metrics();return!e||this.scenario().requestTypes.length<2?[]:this.scenario().requestTypes.map(n=>F({label:this.i18n.t(n.label)},e.byType[n.id]))}),this.eventName=e=>this.nodeName(e),this.fmtRate=e=>this.adaptive(e),this.fmtMs=e=>this.adaptive(e),this.fmtPct=e=>this.adaptive(e)+`%`,this.timeLabel=e=>`${this.fmt(e/1e3,0)} s`,this.labelThroughput=e=>this.t().chartLabel(this.t().chartThroughput,e),this.labelP95=e=>this.t().chartLabel(this.t().chartP95,e),this.labelErrors=e=>this.t().chartLabel(this.t().chartErrors,e),this.throughputSeries=Pw(()=>this.series().map(e=>e.throughput)),this.p95Series=Pw(()=>this.series().map(e=>e.p95)),this.errorSeries=Pw(()=>this.series().map(e=>e.errorRate*100)),D$1(Ce).onDestroy(()=>this.stop()),this.build()}build(){this.sim=new ne(this.scenario(),this.settings()),Object.assign(this.sim.features,this.features()),this.started.set(!1),this.dots.set([]),this.refresh()}toggle(){this.running()?this.stop():this.play()}play(){this.running()||typeof requestAnimationFrame>`u`||(this.running.set(!0),this.started.set(!0),this.lastFrame=performance.now(),this.raf=requestAnimationFrame(e=>this.frame(e)))}stop(){this.running.set(!1),this.raf&&typeof cancelAnimationFrame<`u`&&cancelAnimationFrame(this.raf),this.raf=0}reset(){this.stop(),this.build()}frame(e){let n=Math.min(jt,Math.max(0,e-this.lastFrame));this.lastFrame=e,this.sim.advance(n*this.speed()),this.reducedMotion||this.dots.set(this.sim.dots()),e-this.lastRefresh>=$t&&(this.lastRefresh=e,this.refresh()),this.running()&&(this.raf=requestAnimationFrame(a=>this.frame(a)))}refresh(){let e=this.sim,n=this.t(),a=e.metrics();this.metrics.set(a),this.clock.set(e.now),this.series.set([...e.series]),this.events.set([...e.events]);let o=a.backlog;this.nodes.set(this.scenario().nodes.map(p=>{let b=e.stationView(p.id),g=``,_=null;return p.kind===`client`?g=n.perSecond(this.fmt(this.settings().rps,0)):p.mirrorQueueOf?(g=n.messages(o),_=Math.min(1,o/200)):p.kind===`cache`&&a.cacheHitRatio!==null?(g=n.hit(Math.round(a.cacheHitRatio*100)),_=b?.utilization??0):b&&(g=`${n.util(Math.round(b.utilization*100))} \xB7 ${n.queueShort(b.queue)}`,_=b.utilization),{id:p.id,kind:p.kind,kindLabel:n.kinds[p.kind],label:this.i18n.t(p.label),x:p.x,y:p.y,view:b,status:g,load:_}}));let d=e.stationView(this.scenario().focus);this.canKill.set(!!d?.instances.some(p=>p.alive&&!p.draining)),this.canRecover.set(!!d?.instances.some(p=>!p.alive))}selectScenario(e){this.scenarioId.set(e),this.storage.write(ae,`scenario`,e),this.settings.set(le(this.scenario()));let n=this.running();this.reset(),n&&this.play()}setSpeed(e){let n=Number(e);pe.includes(n)&&(this.speed.set(n),this.storage.write(ae,`speed`,n))}set(e,n,a=1,o=!1){let d=Number(n.target.value);Number.isFinite(d)&&(this.settings.update(p=>G(F({},p),{[e]:d/a})),this.sim.apply(this.settings(),{log:o}),this.refresh())}setLb(e){de.includes(e)&&(this.settings.update(n=>G(F({},n),{lb:e})),this.sim.apply(this.settings(),{log:!0}),this.refresh())}setFeature(e,n){this.features.update(a=>G(F({},a),{[e]:n})),this.sim.features[e]=n,this.refresh()}kill(){this.sim.killInstance(),this.refresh()}recover(){this.sim.recoverInstance(),this.refresh()}nodeName(e){let n=this.scenario().nodes.find(a=>a.id===e);return n?this.i18n.t(n.label):e}fmt(e,n=1){return Number.isFinite(e)?e.toLocaleString(this.i18n.lang()===`en`?`en-US`:`pt-BR`,{maximumFractionDigits:n,minimumFractionDigits:n}):this.t().none}ms(e){return Number.isFinite(e)?`${this.fmt(e,0)} ms`:this.t().none}pct(e){return`${this.fmt(e*100,1)}%`}adaptive(e){return this.fmt(e,Math.abs(e)<10&&e%1!==0?1:0)}instancesCell(e){let n=e.instances.filter(o=>o.alive&&!o.draining&&!o.warming).length,a=e.instances.filter(o=>o.warming).length;return this.t().instancesCell(n,e.instances.length,a)}successRate(e){let n=X.reduce((a,o)=>a+e.window[o],0);return n?this.pct((e.window.ok+e.window.fallback)/n):this.t().none}static{this.ɵfac=function(n){return new(n||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-architecture-lab`]],decls:147,vars:77,consts:[[`lab`,`architecture`,3,`guide`,`code`,`snippets`],[`role`,`note`,1,`al-banner`],[`aria-labelledby`,`al-scenario-title`,1,`lab-panel`,`al-intro`],[1,`lab-field`],[3,`change`],[3,`value`,`selected`],[`id`,`al-scenario-title`,1,`lab-h`],[1,`al-text`],[1,`lab-h`],[1,`al-lessons`],[1,`lab-layout`],[1,`lab-panel`],[1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`lab-field`,`al-inline`],[1,`al-clock`],[1,`lab-note`],[3,`nodes`,`edges`,`dots`,`breaker`,`label`],[1,`al-legend`],[1,`al-sw`,`al-request`],[1,`al-sw`,`al-ok`],[1,`al-sw`,`al-error`],[1,`al-det`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`],[1,`lab-table`],[`scope`,`col`],[`role`,`log`,`aria-live`,`polite`,`tabindex`,`0`,1,`al-log`],[1,`lab-panel`,`al-side`],[`type`,`range`,`min`,`1`,`max`,`300`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`1000`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`0`,`max`,`100`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`8`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`50`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`0`,`step`,`1`,3,`input`,`change`,`max`,`value`],[`type`,`range`,`min`,`200`,`max`,`10000`,`step`,`100`,3,`input`,`change`,`value`],[1,`al-fs`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[1,`al-sw`,`al-async`],[1,`al-sw`,`al-fallback`],[`scope`,`row`],[1,`al-tiles`],[1,`al-outcomes`],[3,`class`],[1,`al-charts`],[3,`title`,`times`,`values`,`format`,`timeLabel`,`summaryLabel`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`,`al-data`],[`type`,`checkbox`,3,`change`,`checked`]],template:function(n,a){if(n&1&&(_h(0)(1)(2)(3),Ci(4,`app-lab-page`,0)(5,`p`,1)(6,`strong`),lw(7,`⚠`),qc(),lw(8),qc(),Ci(9,`section`,2)(10,`label`,3),lw(11),Ci(12,`select`,4),Jp(`change`,function(d){return a.selectScenario(d.target.value)}),mD(13,ht,2,4,`option`,5,Ge),qc()(),Ci(15,`h2`,6),lw(16),qc(),Ci(17,`p`,7),lw(18),qc(),Ci(19,`h3`,8),lw(20),qc(),Ci(21,`ul`,9),mD(22,mt,2,1,`li`,null,hD),qc()(),Ci(24,`div`,10)(25,`section`,11)(26,`div`,12)(27,`button`,13),Jp(`click`,function(){return a.toggle()}),lw(28),qc(),Ci(29,`button`,14),Jp(`click`,function(){return a.reset()}),lw(30),qc(),Ci(31,`label`,15),lw(32),Ci(33,`select`,4),Jp(`change`,function(d){return a.setSpeed(d.target.value)}),mD(34,gt,2,3,`option`,5,gD),qc()(),Ci(36,`span`,16),lw(37),qc()(),dD(38,ft,2,1,`p`,17),Gp(39,`app-arch-diagram`,18),Ci(40,`ul`,19)(41,`li`),Gp(42,`i`,20),lw(43),qc(),dD(44,bt,3,1,`li`),Ci(45,`li`),Gp(46,`i`,21),lw(47),qc(),dD(48,yt,3,1,`li`),Ci(49,`li`),Gp(50,`i`,22),lw(51),qc()(),dD(52,vt,2,1,`p`,17),Ci(53,`details`,23)(54,`summary`),lw(55),qc(),Ci(56,`div`,24)(57,`table`,25)(58,`thead`)(59,`tr`)(60,`th`,26),lw(61),qc(),Ci(62,`th`,26),lw(63),qc(),Ci(64,`th`,26),lw(65),qc(),Ci(66,`th`,26),lw(67),qc(),Ci(68,`th`,26),lw(69),qc(),Ci(70,`th`,26),lw(71),qc()()(),Ci(72,`tbody`),mD(73,kt,1,1,null,null,Ge),qc()()()(),Ci(75,`h2`,8),lw(76),qc(),dD(77,Pt,46,20),Ci(78,`h3`,8),lw(79),qc(),dD(80,Ot,24,25)(81,It,2,1,`p`,17),Ci(82,`h3`,8),lw(83),qc(),Ci(84,`div`,27),dD(85,Lt,3,0,`ol`)(86,Nt,2,1,`p`,17),qc()(),Ci(87,`aside`,28)(88,`h2`,8),lw(89),qc(),Ci(90,`p`,17),lw(91),qc(),Ci(92,`label`,3)(93,`span`),lw(94),Ci(95,`output`),lw(96),qc()(),Ci(97,`input`,29),Jp(`input`,function(d){return a.set(`rps`,d)})(`change`,function(d){return a.set(`rps`,d,1,!0)}),qc()(),Ci(98,`label`,3)(99,`span`),lw(100),Ci(101,`output`),lw(102),qc()(),Ci(103,`input`,30),Jp(`input`,function(d){return a.set(`latency`,d)})(`change`,function(d){return a.set(`latency`,d,1,!0)}),qc()(),Ci(104,`label`,3)(105,`span`),lw(106),Ci(107,`output`),lw(108),qc()(),Ci(109,`input`,31),Jp(`input`,function(d){return a.set(`failure`,d,100)})(`change`,function(d){return a.set(`failure`,d,100,!0)}),qc()(),Ci(110,`label`,3)(111,`span`),lw(112),Ci(113,`output`),lw(114),qc()(),Ci(115,`input`,32),Jp(`input`,function(d){return a.set(`instances`,d)})(`change`,function(d){return a.set(`instances`,d,1,!0)}),qc()(),Ci(116,`label`,3)(117,`span`),lw(118),Ci(119,`output`),lw(120),qc()(),Ci(121,`input`,33),Jp(`input`,function(d){return a.set(`capacity`,d)})(`change`,function(d){return a.set(`capacity`,d,1,!0)}),qc()(),Ci(122,`label`,3)(123,`span`),lw(124),Ci(125,`output`),lw(126),qc()(),Ci(127,`input`,34),Jp(`input`,function(d){return a.set(`queueSize`,d)})(`change`,function(d){return a.set(`queueSize`,d,1,!0)}),qc()(),Ci(128,`label`,3)(129,`span`),lw(130),Ci(131,`output`),lw(132),qc()(),Ci(133,`input`,35),Jp(`input`,function(d){return a.set(`timeout`,d)})(`change`,function(d){return a.set(`timeout`,d,1,!0)}),qc()(),Ci(134,`label`,3),lw(135),Ci(136,`select`,4),Jp(`change`,function(d){return a.setLb(d.target.value)}),mD(137,Ft,2,3,`option`,5,gD),qc()(),dD(139,zt,6,4,`fieldset`,36),Ci(140,`fieldset`,36)(141,`legend`),lw(142),qc(),Ci(143,`button`,37),Jp(`click`,function(){return a.kill()}),lw(144),qc(),Ci(145,`button`,37),Jp(`click`,function(){return a.recover()}),lw(146),qc()()()()()),n&2){let o=vw(a.t());Qv();let d=vw(a.scenario());Qv();let p=vw(a.settings());Qv();let b=vw(a.metrics());Qv(),qp(`guide`,a.guide)(`code`,a.code)(`snippets`,a.snippets),Qv(4),Yc(` `,o.banner),Qv(3),Yc(` `,o.scenario,` `),Qv(2),yD(a.scenarios),Qv(3),yh(a.i18n.t(d.name)),Qv(2),yh(a.i18n.t(d.summary)),Qv(2),yh(o.lessonsTitle),Qv(2),yD(d.lessons),Qv(3),Wp(`aria-label`,o.diagram),Qv(3),yh(a.running()?o.pause:a.started()?o.resume:o.play),Qv(2),yh(o.reset),Qv(2),Yc(` `,o.speed,` `),Qv(2),yD(a.speeds),Qv(3),vh(``,o.clock(a.clock()),``,a.running()?``:` · `+o.paused),Qv(),pD(a.reducedMotion?38:-1),Qv(),qp(`nodes`,a.nodes())(`edges`,a.edges())(`dots`,a.dots())(`breaker`,a.breakerBadge())(`label`,o.diagramLabel(a.i18n.t(d.name),d.nodes.length)),Qv(),Wp(`aria-label`,o.legendTitle),Qv(3),yh(o.legend.request),Qv(),pD(d.asyncPlans?44:-1),Qv(3),yh(o.legend.ok),Qv(),pD(d.breaker?48:-1),Qv(3),yh(o.legend.error),Qv(),pD(a.multiInstance()?52:-1),Qv(3),yh(o.tableTitle),Qv(),Wp(`aria-label`,o.tableTitle),Qv(5),yh(o.colComponent),Qv(2),yh(o.colInstances),Qv(2),yh(o.colUtil),Qv(2),yh(o.colBusy),Qv(2),yh(o.colQueue),Qv(2),yh(o.colServed),Qv(2),yD(a.nodes()),Qv(3),yh(o.dashboard),Qv(),pD(b?77:-1),Qv(2),yh(o.charts),Qv(),pD(a.series().length>=2?80:81),Qv(3),yh(o.log),Qv(),Wp(`aria-label`,o.log),Qv(),pD(a.events().length?85:86),Qv(4),yh(o.settings),Qv(2),yh(o.focusOf(a.focusName())),Qv(3),Yc(``,o.rps,`: `),Qv(2),yh(p.rps),Qv(),qp(`value`,p.rps),Qv(3),Yc(``,o.latency,`: `),Qv(2),yh(p.latency),Qv(),qp(`value`,p.latency),Qv(3),Yc(``,o.failure,`: `),Qv(2),yh(a.fmt(p.failure*100,0)),Qv(),qp(`value`,p.failure*100),Qv(3),Yc(``,o.instances,`: `),Qv(2),yh(p.instances),Qv(),qp(`value`,p.instances),Qv(3),Yc(``,o.capacity,`: `),Qv(2),yh(p.capacity),Qv(),qp(`value`,p.capacity),Qv(3),Yc(``,o.queueSize,`: `),Qv(2),yh(p.queueSize),Qv(),qp(`max`,p.queueSize>500?5e3:500)(`value`,p.queueSize),Qv(3),Yc(``,o.timeout,`: `),Qv(2),yh(p.timeout),Qv(),qp(`value`,p.timeout),Qv(2),Yc(` `,o.lb,` `),Qv(2),yD(a.strategies),Qv(2),pD(d.breaker||d.retry||d.autoscale?139:-1),Qv(3),yh(o.actions),Qv(),qp(`disabled`,!a.canKill()),Qv(),yh(o.kill),Qv(),qp(`disabled`,!a.canRecover()),Qv(),yh(o.recover)}},dependencies:[de$1,$e,V],styles:[`.al-banner[_ngcontent-%COMP%]{margin:0 0 16px;padding:12px 16px;border:1px solid var(--%NS%warning);border-left-width:5px;border-radius:var(--%NS%radius);background:var(--%NS%warning-soft);color:var(--%NS%heading);font-size:.92rem}.al-intro[_ngcontent-%COMP%]{margin-bottom:20px}.al-intro[_ngcontent-%COMP%]   .lab-field[_ngcontent-%COMP%]{max-width:28rem}.al-intro[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{margin:0}.al-text[_ngcontent-%COMP%]{margin:0;font-size:.95rem;line-height:1.55}.al-lessons[_ngcontent-%COMP%]{margin:0;padding-left:20px;font-size:.9rem;line-height:1.5}.al-inline[_ngcontent-%COMP%]{display:flex;flex-direction:row;align-items:center;gap:8px}.al-clock[_ngcontent-%COMP%]{font:.8rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.al-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:.8rem;color:var(--%NS%text-soft)}.al-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.al-sw[_ngcontent-%COMP%]{width:10px;height:10px;border-radius:50%}.al-request[_ngcontent-%COMP%]{background:#2563eb}.al-async[_ngcontent-%COMP%]{background:#d97706}.al-ok[_ngcontent-%COMP%]{background:#16a34a}.al-fallback[_ngcontent-%COMP%]{background:#ca8a04}.al-error[_ngcontent-%COMP%]{background:#dc2626}.al-det[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:8px 12px}.al-det[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading);cursor:pointer}.al-det[_ngcontent-%COMP%] > *[_ngcontent-%COMP%] + *[_ngcontent-%COMP%]{margin-top:8px}.al-data[_ngcontent-%COMP%]{max-height:18rem}.al-tiles[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:0}.al-tiles[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{padding:8px 10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);background:var(--%NS%surface-2)}.al-tiles[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%]{font-size:.72rem;color:var(--%NS%text-soft)}.al-tiles[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:700 1rem var(--%NS%font-mono);color:var(--%NS%heading)}.al-cb-open[_ngcontent-%COMP%]{color:var(--%NS%danger)!important}.al-cb-half-open[_ngcontent-%COMP%]{color:var(--%NS%warning)!important}.al-cb-closed[_ngcontent-%COMP%]{color:var(--%NS%success)!important}.al-outcomes[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;font-size:.82rem}.al-outcomes[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;gap:6px;padding:4px 10px;border:1px solid var(--%NS%border);border-left:4px solid var(--%NS%border-strong);border-radius:6px}.al-o-ok[_ngcontent-%COMP%]{border-left-color:#16a34a!important}.al-o-fallback[_ngcontent-%COMP%]{border-left-color:#ca8a04!important}.al-o-error[_ngcontent-%COMP%], .al-o-timeout[_ngcontent-%COMP%], .al-o-rejected[_ngcontent-%COMP%]{border-left-color:#dc2626!important}.al-charts[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.al-log[_ngcontent-%COMP%]{max-height:14rem;overflow:auto;border-radius:var(--%NS%radius)}.al-log[_ngcontent-%COMP%]:focus-visible, .lab-scroll[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.al-log[_ngcontent-%COMP%]   ol[_ngcontent-%COMP%]{display:grid;gap:4px;margin:0;padding:0;list-style:none;font:.78rem/1.45 var(--%NS%font-mono)}.al-log[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.al-side[_ngcontent-%COMP%]   input[type=range][_ngcontent-%COMP%]{width:100%;accent-color:var(--%NS%accent)}.al-side[_ngcontent-%COMP%]   output[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono);font-weight:700;color:var(--%NS%heading)}.al-fs[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:10px 12px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius)}.al-fs[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{float:none;width:auto;margin:0;padding:0 4px;font-size:.95rem;font-weight:600;color:var(--%NS%heading)}.al-fs[_ngcontent-%COMP%]   label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;font-size:.88rem}.al-fs[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}`]})}}return i})();export{xn as ArchitectureLabComponent};