import{n as E,r as F$1}from"./chunk-DOsPjs8E.js";import{At as Uc,Dn as jc,Hn as ow,Ht as YD,I as Ih,It as Vp,Kn as ph,Mn as lD,N as Hp,Nn as lI,Nt as Vc,Or as zp,P as Hv,S as Ei,Sn as iD,Vn as oh,Yt as au,Zn as rD,_n as gD,bn as gw,br as yD,bt as SP,en as cD,g as Ce,ht as Qp,i as $p,in as cu,j as Hc,k as HD,m as Bp,mn as fh,qt as aD,r as $o,tr as sD,v as D$1,w as Eu,wn as iw}from"./chunk-D_vgKT9M.js";import{y as E$1}from"./main-V4TEW4B2.js";import{a as R,c as k,o as S,s as T}from"./chunk-BVNriT65.js";import{n as _e}from"./chunk-b2ifR8Bz.js";import{n as c,t as a}from"./chunk-NC_SJR3f.js";import{n as o}from"./chunk-Cn_8gSSZ.js";var et=(i,t)=>t.y;function tt(i,t){if(i&1&&(Eu(),$p(0,`line`,3),Vc(1,`text`,4),YD(2),Hc()),i&2){let e=t.$implicit,n=yD();Vp(`x1`,n.pad.l)(`x2`,n.w-n.pad.r)(`y1`,e.y)(`y2`,e.y),Hv(),Vp(`x`,n.pad.l-5)(`y`,e.y+3),Hv(),fh(e.label)}}function nt(i,t){if(i&1&&(Eu(),$p(0,`path`,2)),i&2){let e=yD();Vp(`d`,e.path())}}function at(i,t){if(i&1&&(Eu(),Vc(0,`text`,5),YD(1),Hc(),Vc(2,`text`,6),YD(3),Hc()),i&2){let e=t,n=yD();Vp(`x`,n.pad.l)(`y`,n.h-5),Hv(),fh(e[0]),Hv(),Vp(`x`,n.w-n.pad.r)(`y`,n.h-5),Hv(),fh(e[1])}}function it(i,t){if(i&1&&(Eu(),$p(0,`line`,7)(1,`circle`,8),Vc(2,`g`),$p(3,`rect`,9),Vc(4,`text`,10),YD(5),Hc(),Vc(6,`text`,11),YD(7),Hc()()),i&2){let e=t,n=yD();Vp(`x1`,e.x)(`x2`,e.x)(`y1`,n.pad.t)(`y2`,n.h-n.pad.b),Hv(),Vp(`cx`,e.x)(`cy`,e.y),Hv(),Vp(`transform`,`translate(`+e.tx+`,`+(n.pad.t+2)+`)`),Hv(3),fh(e.time),Hv(2),fh(e.value)}}var Y=320;var le=120;var D={l:34,r:10,t:12,b:20};function st(i){if(!(i>0))return 1;let t=Math.pow(10,Math.floor(Math.log10(i))),e=i/t;return(e<=1?1:e<=2?2:e<=5?5:10)*t}var ze=(()=>{class i{constructor(){this.title=SP.required(),this.times=SP.required(),this.values=SP.required(),this.format=SP.required(),this.timeLabel=SP.required(),this.summaryLabel=SP.required(),this.w=Y,this.h=le,this.pad=D,this.hovered=$o(null),this.max=gw(()=>st(Math.max(0,...this.values())*1.05)),this.path=gw(()=>{let e=this.values();return e.length<2?``:e.map((n,a)=>`${a?`L`:`M`}${this.x(a).toFixed(1)},${this.y(n).toFixed(1)}`).join(` `)}),this.grid=gw(()=>[0,.5,1].map(e=>({y:this.y(this.max()*e),label:this.format()(this.max()*e)}))),this.xLabels=gw(()=>{let e=this.times();return e.length>=2?[this.timeLabel()(e[0]),this.timeLabel()(e[e.length-1])]:null}),this.summary=gw(()=>{let e=this.values();return this.summaryLabel()(e.length?this.format()(e[e.length-1]):`—`)}),this.point=gw(()=>{let e=this.hovered(),n=this.values();if(e===null||e>=n.length)return null;let a=this.x(e);return{x:a,y:this.y(n[e]),tx:a+102>Y?a-102:a+6,time:this.timeLabel()(this.times()[e]),value:this.format()(n[e])}})}x(e){let n=this.values().length;return D.l+(n<=1?0:e/(n-1)*(Y-D.l-D.r))}y(e){return le-D.b-e/this.max()*(le-D.t-D.b)}hover(e){let n=this.values().length;if(n<2)return;let a=e.currentTarget.getBoundingClientRect(),o=(e.clientX-a.left)/a.width*Y,d=Math.round((o-D.l)/(Y-D.l-D.r)*(n-1));this.hovered.set(Math.max(0,Math.min(n-1,d)))}static{this.ɵfac=function(n){return new(n||i)}}static{this.ɵcmp=lI({type:i,selectors:[[`app-arch-chart`]],inputs:{title:[1,`title`],times:[1,`times`],values:[1,`values`],format:[1,`format`],timeLabel:[1,`timeLabel`],summaryLabel:[1,`summaryLabel`]},decls:9,vars:6,consts:[[1,`ac`],[`role`,`img`,3,`pointermove`,`pointerleave`],[1,`ac-line`],[1,`ac-grid`],[1,`ac-tick`,`ac-y`],[1,`ac-tick`],[1,`ac-tick`,`ac-end`],[1,`ac-cross`],[`r`,`4`,1,`ac-pt`],[`x`,`0`,`y`,`0`,`width`,`96`,`height`,`30`,`rx`,`4`,1,`ac-tip`],[`x`,`6`,`y`,`12`,1,`ac-tip-t`],[`x`,`6`,`y`,`25`,1,`ac-tip-v`]],template:function(n,a){if(n&1&&(Vc(0,`figure`,0)(1,`figcaption`),YD(2),Hc(),Eu(),Vc(3,`svg`,1),Qp(`pointermove`,function(d){return a.hover(d)})(`pointerleave`,function(){return a.hovered.set(null)}),cD(4,tt,3,7,null,null,et),rD(6,nt,1,1,`:svg:path`,2),rD(7,at,4,6),rD(8,it,8,9),Hc()()),n&2){let o,d;Hv(2),fh(a.title()),Hv(),Vp(`viewBox`,`0 0 `+a.w+` `+a.h)(`aria-label`,a.summary()),Hv(),lD(a.grid()),Hv(2),iD(a.path()?6:-1),Hv(),iD((o=a.xLabels())?7:-1,o),Hv(),iD((d=a.point())?8:-1,d)}},styles:[`.ac[_ngcontent-%COMP%]{margin:0;min-width:0}figcaption[_ngcontent-%COMP%]{margin-bottom:4px;font-size:.8rem;font-weight:600;color:var(--%NS%heading)}svg[_ngcontent-%COMP%]{display:block;width:100%;height:auto;touch-action:pan-y}.ac-grid[_ngcontent-%COMP%]{stroke:var(--%NS%border);stroke-width:1}.ac-tick[_ngcontent-%COMP%]{font:9.5px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.ac-y[_ngcontent-%COMP%], .ac-end[_ngcontent-%COMP%]{text-anchor:end}.ac-line[_ngcontent-%COMP%]{fill:none;stroke:var(--%NS%accent);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ac-cross[_ngcontent-%COMP%]{stroke:var(--%NS%text-soft);stroke-width:1;stroke-dasharray:3 3}.ac-pt[_ngcontent-%COMP%]{fill:var(--%NS%accent);stroke:var(--%NS%surface);stroke-width:2}.ac-tip[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:var(--%NS%border-strong)}.ac-tip-t[_ngcontent-%COMP%]{font:9.5px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.ac-tip-v[_ngcontent-%COMP%]{font:700 11px var(--%NS%font-mono);fill:var(--%NS%heading)}`]})}}return i})();var ot=(i,t)=>t.key;var Be=(i,t)=>t.id;function rt(i,t){if(i&1&&(Eu(),$p(0,`line`,7)),i&2){let e=t.$implicit;oh(`ad-async`,e.async),Vp(`x1`,e.x1)(`y1`,e.y1)(`x2`,e.x2)(`y2`,e.y2)}}function ct(i,t){if(i&1&&(Eu(),Vc(0,`g`),$p(1,`rect`,8),Vc(2,`text`,9),YD(3),Hc()()),i&2){let e=t;HD(`ad-cb ad-cb-`+e.state),Vp(`transform`,e.transform),Hv(3),fh(e.text)}}function lt(i,t){if(i&1&&(Eu(),Vc(0,`text`,12),YD(1),Hc()),i&2){let e=t.$implicit,n=t.$index,a=yD().$implicit;Vp(`y`,a.labelY+n*15),Hv(),fh(e)}}function dt(i,t){if(i&1&&(Eu(),Vc(0,`text`,13),YD(1),Hc()),i&2){let e=yD().$implicit,n=yD();Vp(`y`,n.boxH/2-10),Hv(),fh(e.status)}}function ut(i,t){if(i&1&&(Eu(),$p(0,`rect`,14)(1,`rect`,15)),i&2){let e=yD().$implicit,n=yD();Vp(`x`,-n.boxW/2+8)(`y`,n.boxH/2-5)(`width`,n.boxW-16),Hv(),HD(`ad-load `+e.loadClass),Vp(`x`,-n.boxW/2+8)(`y`,n.boxH/2-5)(`width`,(n.boxW-16)*e.load)}}function pt(i,t){i&1&&(Eu(),$p(0,`path`,17))}function ht(i,t){if(i&1&&(Eu(),Vc(0,`g`),$p(1,`circle`,16),rD(2,pt,1,0,`:svg:path`,17),Hc()),i&2){let e=t.$implicit;HD(`ad-inst `+e.cls),Vp(`transform`,e.transform),Hv(2),iD(e.cls===`down`?2:-1)}}function mt(i,t){if(i&1&&(Eu(),Vc(0,`g`),$p(1,`rect`,10),Vc(2,`text`,11),YD(3),Hc(),cD(4,lt,2,2,`:svg:text`,12,sD),rD(6,dt,2,2,`:svg:text`,13),rD(7,ut,2,8),cD(8,ht,3,4,`:svg:g`,5,sD),Hc()),i&2){let e=t.$implicit,n=yD();HD(`ad-node ad-`+e.kind),Vp(`transform`,e.transform),Hv(),Vp(`x`,-n.boxW/2)(`y`,-n.boxH/2)(`width`,n.boxW)(`height`,n.boxH),Hv(),Vp(`y`,-n.boxH/2+14),Hv(),fh(e.kindLabel),Hv(),lD(e.lines),Hv(2),iD(e.status?6:-1),Hv(),iD(e.load!==null?7:-1),Hv(),lD(e.instances)}}function gt(i,t){if(i&1&&(Eu(),$p(0,`circle`,18)),i&2){let e=t.$implicit;HD(`ad-dot ad-dot-`+e.kind),Vp(`cx`,e.x)(`cy`,e.y)}}var de=172;var ue=128;var $e=136;var ae=74;var je=24;function ft(i,t=19){if(i.length<=t)return[i];let e=i.split(` `),n=``;for(;e.length&&(n+` `+e[0]).trim().length<=t;)n=(n+` `+e.shift()).trim();let a=e.join(` `);return[n||i.slice(0,t),a.length>t?a.slice(0,t-1)+`…`:a].filter(Boolean)}var Ue=(()=>{class i{constructor(){this.nodes=SP.required(),this.edges=SP.required(),this.dots=SP([]),this.breaker=SP(null),this.label=SP.required(),this.boxW=$e,this.boxH=ae,this.width=gw(()=>(Math.max(0,...this.nodes().map(e=>e.x))+1)*de),this.minY=gw(()=>Math.min(...this.nodes().map(e=>e.y))),this.height=gw(()=>(Math.max(0,...this.nodes().map(e=>e.y))-this.minY()+1)*ue+je),this.centers=gw(()=>new Map(this.nodes().map(e=>[e.id,{x:e.x*de+de/2,y:(e.y-this.minY())*ue+ue/2+je-10}]))),this.boxes=gw(()=>this.nodes().map(e=>{let n=this.centers().get(e.id),a=ft(e.label),o=e.view?.instances.length??0;return F$1(E({},e),{lines:a,labelY:a.length>1?-8:0,transform:`translate(${n.x},${n.y})`,loadClass:(e.load??0)>=.9?`hot`:(e.load??0)>=.7?`warn`:`ok`,instances:o>1||e.view?.instances.some(d=>!d.alive)?e.view.instances.map((d,p)=>({transform:`translate(${(p-(o-1)/2)*14},${ae/2+12})`,cls:d.alive?d.draining?`draining`:d.warming?`warming`:`active`:`down`})):[]})})),this.edgeLines=gw(()=>this.edges().map(e=>{let n=this.centers().get(e.from),a=this.centers().get(e.to),[o,d]=this.clip(n,a),[p,f]=this.clip(a,n);return{key:`${e.from}-${e.to}`,x1:o,y1:d,x2:p,y2:f,async:e.async}})),this.badge=gw(()=>{let e=this.breaker();if(!e)return null;let n=this.centers().get(e.from),a=this.centers().get(e.to);return!n||!a?null:{transform:`translate(${(n.x+a.x)/2},${Math.min(n.y,a.y)-ae/2-14})`,state:e.state,text:e.text}}),this.routes=gw(()=>{let e=this.nodes().map(d=>d.id),n=new Map(e.map((d,p)=>[d,p])),a$1=e.map(()=>[]);for(let d of this.edges()){let p=n.get(d.from),f=n.get(d.to);a$1[p].push(f),a$1[f].push(p)}let o=new Map;return(d,p)=>{let f=d+`>`+p;if(!o.has(f)){let g=n.get(d),C=n.get(p),j=g===void 0||C===void 0?[]:a(c(g,W=>a$1[W],C).parent,g,C).map(W=>e[W]);j.length<2&&(j=[d,p]);let ye=this.centers();o.set(f,j.slice(1).map((W,Ze)=>{let ve=ye.get(j[Ze]),xe=ye.get(W),[ke,_e]=this.clip(ve,xe),[we,Ce]=this.clip(xe,ve);return{x1:ke,y1:_e,x2:we,y2:Ce,len:Math.hypot(we-ke,Ce-_e)}}))}return o.get(f)}}),this.dotPoints=gw(()=>{let e=this.routes();return this.dots().flatMap(n=>{if(!this.centers().has(n.from)||!this.centers().has(n.to))return[];let a=e(n.from,n.to),o=n.progress*a.reduce((d,p)=>d+p.len,0);for(let d of a){if(o<=d.len||d===a[a.length-1]){let p=d.len?Math.min(1,o/d.len):0;return[{id:n.id,kind:n.kind,x:d.x1+(d.x2-d.x1)*p,y:d.y1+(d.y2-d.y1)*p}]}o-=d.len}return[]})})}clip(e,n){let a=n.x-e.x,o=n.y-e.y,d=a?$e/2/Math.abs(a):1/0,p=o?ae/2/Math.abs(o):1/0,f=Math.min(d,p)+.04;return[e.x+a*f,e.y+o*f]}static{this.ɵfac=function(n){return new(n||i)}}static{this.ɵcmp=lI({type:i,selectors:[[`app-arch-diagram`]],inputs:{nodes:[1,`nodes`],edges:[1,`edges`],dots:[1,`dots`],breaker:[1,`breaker`],label:[1,`label`]},decls:12,vars:4,consts:[[1,`ad-scroll`],[`role`,`img`,1,`ad-svg`],[`id`,`ad-arrow`,`viewBox`,`0 0 10 10`,`refX`,`9`,`refY`,`5`,`markerWidth`,`7`,`markerHeight`,`7`,`orient`,`auto-start-reverse`],[`d`,`M0,0 L10,5 L0,10 z`,1,`ad-arrowhead`],[`marker-end`,`url(#ad-arrow)`,1,`ad-edge`,3,`ad-async`],[3,`class`],[`r`,`4.5`,3,`class`],[`marker-end`,`url(#ad-arrow)`,1,`ad-edge`],[`x`,`-42`,`y`,`-11`,`width`,`84`,`height`,`22`,`rx`,`11`],[`dy`,`4`],[`rx`,`10`,1,`ad-box`],[1,`ad-kind`],[1,`ad-label`],[1,`ad-status`],[`height`,`3`,`rx`,`1.5`,1,`ad-track`],[`height`,`3`,`rx`,`1.5`],[`r`,`5`],[`d`,`M-3,-3 L3,3 M3,-3 L-3,3`],[`r`,`4.5`]],template:function(n,a){if(n&1&&(Vc(0,`div`,0),Eu(),Vc(1,`svg`,1)(2,`defs`)(3,`marker`,2),$p(4,`path`,3),Hc()(),cD(5,rt,1,6,`:svg:line`,4,ot),rD(7,ct,4,4,`:svg:g`,5),cD(8,mt,10,11,`:svg:g`,5,Be),cD(10,gt,1,4,`:svg:circle`,6,Be),Hc()()),n&2){let o;Hv(),Vp(`viewBox`,`0 0 `+a.width()+` `+a.height())(`width`,a.width())(`aria-label`,a.label()),Hv(4),lD(a.edgeLines()),Hv(2),iD((o=a.badge())?7:-1,o),Hv(),lD(a.boxes()),Hv(2),lD(a.dotPoints())}},styles:[`[_nghost-%COMP%]{display:block}.ad-scroll[_ngcontent-%COMP%]{overflow-x:auto;padding:4px 0}.ad-svg[_ngcontent-%COMP%]{display:block;max-width:100%;height:auto;margin:auto}.ad-edge[_ngcontent-%COMP%]{stroke:var(--%NS%border-strong);stroke-width:2}.ad-async[_ngcontent-%COMP%]{stroke-dasharray:6 5}.ad-arrowhead[_ngcontent-%COMP%]{fill:var(--%NS%border-strong)}.ad-box[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:var(--%NS%border-strong);stroke-width:2}.ad-client[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-frontend[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-bff[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#0284c7}.ad-gateway[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-lb[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#7c3aed}.ad-service[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-worker[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:var(--%NS%accent)}.ad-db[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-cache[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#059669}.ad-broker[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%], .ad-queue[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#d97706}.ad-external[_ngcontent-%COMP%]   .ad-box[_ngcontent-%COMP%]{stroke:#be123c;stroke-dasharray:6 4}text[_ngcontent-%COMP%]{text-anchor:middle;fill:var(--%NS%heading)}.ad-kind[_ngcontent-%COMP%]{font:600 9.5px var(--%NS%font-mono);text-transform:uppercase;letter-spacing:.06em;fill:var(--%NS%text-soft)}.ad-label[_ngcontent-%COMP%]{font-size:12px;font-weight:700}.ad-status[_ngcontent-%COMP%]{font:10.5px var(--%NS%font-mono);fill:var(--%NS%text)}.ad-track[_ngcontent-%COMP%]{fill:var(--%NS%border)}.ad-load.ok[_ngcontent-%COMP%]{fill:#16a34a}.ad-load.warn[_ngcontent-%COMP%]{fill:#d97706}.ad-load.hot[_ngcontent-%COMP%]{fill:#dc2626}.ad-inst[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%accent);stroke:var(--%NS%accent);stroke-width:1.5}.ad-inst.warming[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface)}.ad-inst.draining[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke-dasharray:2 2}.ad-inst.down[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:#dc2626}.ad-inst[_ngcontent-%COMP%]   path[_ngcontent-%COMP%]{stroke:#dc2626;stroke-width:1.5}.ad-cb[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke-width:2}.ad-cb[_ngcontent-%COMP%]   text[_ngcontent-%COMP%]{font:700 10.5px var(--%NS%font-mono)}.ad-cb-closed[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#dcfce7;stroke:#16a34a}.ad-cb-open[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#fee2e2;stroke:#dc2626}.ad-cb-half-open[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:#fef3c7;stroke:#d97706}.ad-cb[_ngcontent-%COMP%]   text[_ngcontent-%COMP%]{fill:#111827}.ad-dot[_ngcontent-%COMP%]{stroke:var(--%NS%surface);stroke-width:1.5}.ad-dot-request[_ngcontent-%COMP%]{fill:#2563eb}.ad-dot-async[_ngcontent-%COMP%]{fill:#d97706}.ad-dot-ok[_ngcontent-%COMP%]{fill:#16a34a}.ad-dot-fallback[_ngcontent-%COMP%]{fill:#ca8a04}.ad-dot-error[_ngcontent-%COMP%], .ad-dot-rejected[_ngcontent-%COMP%], .ad-dot-timeout[_ngcontent-%COMP%]{fill:#dc2626}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-request[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-request[_ngcontent-%COMP%]{fill:#60a5fa}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-ok[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-ok[_ngcontent-%COMP%]{fill:#4ade80}html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-error[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-error[_ngcontent-%COMP%], html[data-bs-theme="dark"][_nghost-%COMP%]   .ad-dot-rejected[_ngcontent-%COMP%], html[data-bs-theme="dark"]   [_nghost-%COMP%]   .ad-dot-rejected[_ngcontent-%COMP%]{fill:#f87171}`]})}}return i})();var Ve={"dot-route":{file:`src/app/engineering-playground/labs/architecture-lab/arch-diagram.component.ts`,code:`/**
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
}`}};var F=(i,t)=>({pt:i,en:t});var pe=i=>(i/1e3).toFixed(1);var He=i=>pe(i).replace(`.`,`,`);var Ge={"pt-BR":{banner:`Simulação educacional: nenhum servidor real é chamado. Requisições, filas, falhas e métricas vêm de um modelo de eventos discretos executado no seu navegador.`,scenario:`Cenário`,lessonsTitle:`O que observar`,play:`Iniciar`,pause:`Pausar`,resume:`Continuar`,reset:`Reiniciar simulação`,speed:`Velocidade`,speedValue:i=>`${String(i).replace(`.`,`,`)}\xD7`,clock:i=>`Tempo simulado: ${He(i)} s`,paused:`pausado`,reducedMotion:`Movimento reduzido: o tráfego animado fica oculto; métricas e diagrama continuam atualizando.`,settings:`Parâmetros`,focusOf:i=>`Os ajustes de servi\xE7o valem para: ${i}`,rps:`Requisições por segundo`,latency:`Latência média do serviço (ms)`,failure:`Probabilidade de falha (%)`,instances:`Instâncias`,capacity:`Capacidade por instância (simultâneas)`,queueSize:`Fila máxima por instância`,timeout:`Timeout do cliente (ms)`,lb:`Estratégia de balanceamento`,lbNames:{"round-robin":`Round-robin`,"least-connections":`Least connections`,random:`Aleatória`},features:`Mecanismos`,breakerOn:`Circuit Breaker ativo`,retryOn:`Retry ativo`,jitterOn:`Jitter no backoff`,autoscaleOn:`Autoescala ativa`,actions:`Falhas`,kill:`Derrubar uma instância`,recover:`Recuperar instância`,diagram:`Diagrama da arquitetura`,diagramLabel:(i,t)=>`Diagrama do cen\xE1rio ${i} com ${t} componentes. Os n\xFAmeros de cada componente est\xE3o na tabela a seguir.`,kinds:{client:`cliente`,frontend:`frontend`,gateway:`API gateway`,bff:`BFF`,lb:`balanceador`,service:`serviço`,db:`banco de dados`,cache:`cache`,broker:`broker`,queue:`fila`,worker:`consumidor`,external:`serviço externo`},util:i=>`uso ${i}%`,queueShort:i=>`fila ${i}`,messages:i=>i===1?`1 mensagem`:`${i} mensagens`,hit:i=>`acertos ${i}%`,breakerStates:{closed:`fechado`,open:`aberto`,"half-open":`meio-aberto`},breakerBadge:i=>`CB ${i}`,legendTitle:`Legenda do tráfego`,legend:{request:`requisição`,async:`mensagem assíncrona`,ok:`resposta ok`,fallback:`fallback`,error:`erro / rejeição`},instanceLegend:`Instâncias: cheia = ativa · vazada = aquecendo · tracejada = drenando · × = fora do ar`,tableTitle:`Componentes`,colComponent:`Componente`,colInstances:`Instâncias`,colUtil:`Utilização`,colBusy:`Em atendimento`,colQueue:`Na fila`,colServed:`Atendidas`,instancesCell:(i,t,e)=>`${i}/${t}${e?` (${e} aquecendo)`:``}`,dashboard:`Métricas (janela dos últimos 5 s simulados)`,throughput:`Vazão`,perSecond:i=>`${i} req/s`,successRate:`Sucesso`,p50:`Latência p50`,p95:`Latência p95`,p99:`Latência p99`,inflight:`Em andamento`,attempts:`Tentativas por segundo`,retries:`Retentativas (total)`,cacheHit:`Taxa de acerto do cache`,breaker:`Circuit Breaker`,backlog:`Backlog da fila`,asyncDone:`Mensagens processadas`,asyncP95:`p95 ponta a ponta (assíncrono)`,totalStarted:`Requisições geradas`,outcomes:{ok:`Sucesso`,fallback:`Fallback (degradado)`,error:`Erro`,timeout:`Timeout`,rejected:`Rejeitada (fila cheia)`},outcomesTitle:`Resultados na janela`,byTypeTitle:`Por tipo de requisição`,colType:`Tipo`,colOk:`Sucesso`,colFallback:`Fallback`,colFailed:`Falhas`,none:`—`,charts:`Últimos 60 s simulados`,chartThroughput:`Vazão (req/s)`,chartP95:`Latência p95 (ms)`,chartErrors:`Taxa de falha (%)`,chartLabel:(i,t)=>`${i}: valor mais recente ${t}`,chartData:`Dados dos gráficos`,colTime:`Tempo (s)`,colInstancesShort:`Instâncias`,noData:`Sem dados ainda: inicie a simulação.`,log:`Eventos`,logEmpty:`Nenhum evento relevante ainda.`,event:(i,t)=>{let e=`[${He(i.t)} s]`;switch(i.kind){case`breaker`:return`${e} Circuit Breaker ${i.state===`open`?`ABRIU: chamadas vão direto para o fallback`:i.state===`half-open`?`em MEIO-ABERTO: deixando passar chamadas de teste`:`FECHOU: dependência recuperada`}`;case`instance-down`:return`${e} Inst\xE2ncia de ${t(i.station)} caiu (${i.instances} ativas)`;case`instance-up`:return`${e} Inst\xE2ncia de ${t(i.station)} voltou e est\xE1 aquecendo`;case`scale-out`:return`${e} Autoescala: +1 inst\xE2ncia em ${t(i.station)} (total ${i.instances}, aquecendo)`;case`scale-in`:return`${e} Autoescala: \u22121 inst\xE2ncia em ${t(i.station)} (drenando; restam ${i.instances})`;case`warm`:return`${e} Nova inst\xE2ncia de ${t(i.station)} pronta para receber tr\xE1fego`;case`queue-full`:return`${e} Fila de ${t(i.station)} cheia: requisi\xE7\xF5es rejeitadas (503)`;case`settings`:return`${e} Par\xE2metros alterados`}}},en:{banner:`Educational simulation: no real server is called. Requests, queues, failures and metrics come from a discrete-event model running in your browser.`,scenario:`Scenario`,lessonsTitle:`What to watch`,play:`Start`,pause:`Pause`,resume:`Resume`,reset:`Restart simulation`,speed:`Speed`,speedValue:i=>`${i}\xD7`,clock:i=>`Simulated time: ${pe(i)} s`,paused:`paused`,reducedMotion:`Reduced motion: animated traffic is hidden; metrics and the diagram keep updating.`,settings:`Parameters`,focusOf:i=>`Service settings apply to: ${i}`,rps:`Requests per second`,latency:`Mean service latency (ms)`,failure:`Failure probability (%)`,instances:`Instances`,capacity:`Capacity per instance (concurrent)`,queueSize:`Max queue per instance`,timeout:`Client timeout (ms)`,lb:`Balancing strategy`,lbNames:{"round-robin":`Round-robin`,"least-connections":`Least connections`,random:`Random`},features:`Mechanisms`,breakerOn:`Circuit Breaker on`,retryOn:`Retry on`,jitterOn:`Backoff jitter`,autoscaleOn:`Autoscaling on`,actions:`Failures`,kill:`Take an instance down`,recover:`Recover instance`,diagram:`Architecture diagram`,diagramLabel:(i,t)=>`Diagram of the ${i} scenario with ${t} components. Each component's numbers are in the table below.`,kinds:{client:`client`,frontend:`frontend`,gateway:`API gateway`,bff:`BFF`,lb:`load balancer`,service:`service`,db:`database`,cache:`cache`,broker:`broker`,queue:`queue`,worker:`consumer`,external:`external service`},util:i=>`util ${i}%`,queueShort:i=>`queue ${i}`,messages:i=>i===1?`1 message`:`${i} messages`,hit:i=>`hits ${i}%`,breakerStates:{closed:`closed`,open:`open`,"half-open":`half-open`},breakerBadge:i=>`CB ${i}`,legendTitle:`Traffic legend`,legend:{request:`request`,async:`async message`,ok:`ok response`,fallback:`fallback`,error:`error / rejection`},instanceLegend:`Instances: filled = active · hollow = warming up · dashed = draining · × = down`,tableTitle:`Components`,colComponent:`Component`,colInstances:`Instances`,colUtil:`Utilization`,colBusy:`In service`,colQueue:`Queued`,colServed:`Served`,instancesCell:(i,t,e)=>`${i}/${t}${e?` (${e} warming up)`:``}`,dashboard:`Metrics (window of the last 5 simulated seconds)`,throughput:`Throughput`,perSecond:i=>`${i} req/s`,successRate:`Success`,p50:`p50 latency`,p95:`p95 latency`,p99:`p99 latency`,inflight:`In flight`,attempts:`Attempts per second`,retries:`Retries (total)`,cacheHit:`Cache hit ratio`,breaker:`Circuit Breaker`,backlog:`Queue backlog`,asyncDone:`Messages processed`,asyncP95:`End-to-end p95 (async)`,totalStarted:`Requests generated`,outcomes:{ok:`Success`,fallback:`Fallback (degraded)`,error:`Error`,timeout:`Timeout`,rejected:`Rejected (queue full)`},outcomesTitle:`Outcomes in the window`,byTypeTitle:`Per request type`,colType:`Type`,colOk:`Success`,colFallback:`Fallback`,colFailed:`Failures`,none:`—`,charts:`Last 60 simulated seconds`,chartThroughput:`Throughput (req/s)`,chartP95:`p95 latency (ms)`,chartErrors:`Failure rate (%)`,chartLabel:(i,t)=>`${i}: latest value ${t}`,chartData:`Chart data`,colTime:`Time (s)`,colInstancesShort:`Instances`,noData:`No data yet: start the simulation.`,log:`Events`,logEmpty:`No relevant events yet.`,event:(i,t)=>{let e=`[${pe(i.t)} s]`;switch(i.kind){case`breaker`:return`${e} Circuit Breaker ${i.state===`open`?`OPENED: calls go straight to the fallback`:i.state===`half-open`?`is HALF-OPEN: letting trial calls through`:`CLOSED: dependency recovered`}`;case`instance-down`:return`${e} An instance of ${t(i.station)} went down (${i.instances} active)`;case`instance-up`:return`${e} An instance of ${t(i.station)} came back and is warming up`;case`scale-out`:return`${e} Autoscaling: +1 instance on ${t(i.station)} (total ${i.instances}, warming up)`;case`scale-in`:return`${e} Autoscaling: \u22121 instance on ${t(i.station)} (draining; ${i.instances} left)`;case`warm`:return`${e} New instance of ${t(i.station)} ready for traffic`;case`queue-full`:return`${e} ${t(i.station)} queue full: requests rejected (503)`;case`settings`:return`${e} Parameters changed`}}}};var We={steps:[F(`Escolha um cenário e leia "O que observar".`,`Pick a scenario and read "What to watch".`),F(`Inicie a simulação. Cada ponto que se move é uma requisição simulada de verdade, indo ou voltando entre componentes.`,`Start the simulation. Every moving dot is an actual simulated request, going to or coming back from a component.`),F(`Mude os parâmetros (taxa, latência, falhas, instâncias, fila, timeout, balanceamento) e derrube instâncias para provocar falhas.`,`Change the parameters (rate, latency, failures, instances, queue, timeout, balancing) and take instances down to cause failures.`),F(`Acompanhe as métricas, os gráficos e o log de eventos. Use câmera lenta para ver o tráfego e velocidades maiores para ver tendências.`,`Follow the metrics, charts and event log. Use slow motion to watch traffic and higher speeds to see trends.`)],concepts:[{title:F(`Simulação de eventos discretos`,`Discrete-event simulation`),text:F(`O relógio salta de evento em evento (chegada, fim de atendimento, timeout, retentativa), guardados num heap. É o mesmo princípio de simuladores de redes e de filas.`,`The clock jumps from event to event (arrival, service completion, timeout, retry), kept in a heap. It is the same principle used by network and queueing simulators.`)},{title:F(`Teoria das filas na prática`,`Queueing theory in practice`),text:F(`Cada componente é um servidor com N instâncias × C atendimentos e fila limitada. Perto de 100% de utilização a espera cresce de forma não linear — por isso o p95 piora antes do p50.`,`Each component is a server with N instances × C slots and a bounded queue. Near 100% utilization waiting time grows non-linearly — which is why p95 degrades before p50.`)},{title:F(`Métricas a partir de eventos`,`Metrics from events`),text:F(`Vazão, percentis, taxa de erro, acerto de cache e backlog são calculados das conclusões registradas na janela dos últimos 5 s simulados — como um sistema de observabilidade faria.`,`Throughput, percentiles, error rate, cache hits and backlog are computed from the completions recorded in the last 5 simulated seconds — as an observability system would.`)},{title:F(`Resiliência`,`Resilience`),text:F(`Timeout, retry com backoff exponencial e jitter, Circuit Breaker (fechado/aberto/meio-aberto), fallback, rejeição por fila cheia e autoescala com aquecimento e drenagem.`,`Timeouts, retries with exponential backoff and jitter, Circuit Breaker (closed/open/half-open), fallback, queue-full rejection and autoscaling with warm-up and draining.`)}],realVsSimulated:F(`Tudo neste laboratório é simulado: não existem servidores, rede ou banco de dados. O que é real é o modelo: chegadas de Poisson, tempos de serviço log-normais, filas por instância, balanceamento, cache LRU com TTL, Circuit Breaker e autoescala implementados em TypeScript e executados no navegador. Os números ilustram tendências; não são medições de nenhum produto.`,`Everything in this lab is simulated: there are no servers, network or database. What is real is the model: Poisson arrivals, log-normal service times, per-instance queues, load balancing, an LRU cache with TTL, a Circuit Breaker and autoscaling, implemented in TypeScript and run in the browser. The numbers illustrate trends; they are not measurements of any product.`)};var h=(i,t)=>({pt:i,en:t});var w=(i,t,e,n,a,o)=>({id:i,kind:t,label:e,x:n,y:a,station:o?E({instances:1,capacity:10,latency:10,failure:0,queueSize:50},o):void 0});var B=(i=1)=>w(`client`,`client`,h(`Clientes`,`Clients`),0,i);var $=(i,t,e,n=h(`Banco de dados`,`Database`),a=12)=>w(i,`db`,n,t,e,{capacity:30,latency:a,queueSize:100});var G=[{id:`monolith`,name:h(`Monólito`,`Monolith`),summary:h(`Uma única aplicação com todos os módulos, replicada em 2 instâncias, sobre um banco compartilhado. Simples de implantar e depurar; escala e falha como um bloco só.`,`A single application holding every module, replicated in 2 instances over a shared database. Simple to deploy and debug; it scales and fails as one block.`),lessons:[h(`Aumente a taxa de requisições: quando a utilização passa de ~80%, as filas crescem e o p95 dispara bem antes do p50.`,`Raise the request rate: once utilization passes ~80%, queues build up and p95 explodes long before p50.`),h(`Derrube uma instância: toda a aplicação perde metade da capacidade, não só um módulo.`,`Take an instance down: the whole application loses half its capacity, not just one module.`)],nodes:[B(),w(`frontend`,`frontend`,h(`Frontend (SPA)`,`Frontend (SPA)`),1,1,{capacity:100,latency:4,queueSize:200}),w(`app`,`service`,h(`Monólito`,`Monolith`),2,1,{instances:2,capacity:4,latency:80,failure:.01,queueSize:20}),$(`db`,3,1)],edges:[[`client`,`frontend`,`sync`],[`frontend`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`page`,label:h(`Páginas e compras`,`Pages and purchases`),weight:1,plan:[{type:`call`,station:`frontend`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:40,timeout:2e3},network:30},{id:`microservices`,name:h(`Microsserviços com BFF e API Gateway`,`Microservices with BFF and API Gateway`),summary:h(`O BFF adapta as respostas para a web; o API Gateway roteia para serviços independentes, cada um com seu banco. Navegação e checkout seguem caminhos diferentes.`,`The BFF shapes responses for the web; the API Gateway routes to independent services, each with its own database. Browsing and checkout follow different paths.`),lessons:[h(`Suba a falha do serviço de pagamentos para 50%: só o checkout é afetado; a navegação continua saudável (isolamento de falhas).`,`Raise the payments failure rate to 50%: only checkout is affected; browsing stays healthy (fault isolation).`),h(`Cada salto de rede soma latência: o checkout atravessa mais serviços e tem p95 maior.`,`Every network hop adds latency: checkout crosses more services and has a higher p95.`)],nodes:[B(),w(`bff`,`bff`,h(`BFF Web`,`Web BFF`),1,1,{instances:2,capacity:30,latency:8,queueSize:100}),w(`gateway`,`gateway`,h(`API Gateway`,`API Gateway`),2,1,{capacity:80,latency:4,queueSize:200}),w(`catalog`,`service`,h(`Serviço de catálogo`,`Catalog service`),3,0,{instances:2,capacity:6,latency:40,queueSize:30}),$(`catalog-db`,4,0,h(`Banco do catálogo`,`Catalog DB`),10),w(`orders`,`service`,h(`Serviço de pedidos`,`Orders service`),3,2,{instances:2,capacity:4,latency:50,queueSize:30}),w(`payments`,`service`,h(`Serviço de pagamentos`,`Payments service`),4,2,{instances:2,capacity:4,latency:80,failure:.02,queueSize:30}),$(`orders-db`,5,2,h(`Banco de pedidos`,`Orders DB`),15)],edges:[[`client`,`bff`,`sync`],[`bff`,`gateway`,`sync`],[`gateway`,`catalog`,`sync`],[`catalog`,`catalog-db`,`sync`],[`gateway`,`orders`,`sync`],[`orders`,`payments`,`sync`],[`payments`,`orders-db`,`sync`]],requestTypes:[{id:`browse`,label:h(`Navegação`,`Browsing`),weight:7,plan:[{type:`call`,station:`bff`},{type:`call`,station:`gateway`},{type:`call`,station:`catalog`},{type:`call`,station:`catalog-db`}]},{id:`checkout`,label:h(`Checkout`,`Checkout`),weight:3,plan:[{type:`call`,station:`bff`},{type:`call`,station:`gateway`},{type:`call`,station:`orders`},{type:`call`,station:`payments`},{type:`call`,station:`orders-db`}]}],focus:`payments`,defaults:{rps:50,timeout:2e3},network:25},{id:`load-balancer`,name:h(`Load Balancer`,`Load Balancer`),summary:h(`Três instâncias atrás de um balanceador; a terceira está degradada (3× mais lenta). A estratégia de balanceamento decide quanto tráfego cai nela.`,`Three instances behind a load balancer; the third one is degraded (3× slower). The balancing strategy decides how much traffic lands on it.`),lessons:[h(`Com round-robin, 1/3 das requisições espera na fila do nó lento: veja o p95/p99.`,`With round-robin, 1/3 of the requests wait in the slow node's queue: watch p95/p99.`),h(`Troque para least-connections: o nó lento recebe menos tráfego porque acumula conexões.`,`Switch to least-connections: the slow node gets less traffic because it piles up connections.`)],nodes:[B(),w(`lb`,`lb`,h(`Load Balancer`,`Load Balancer`),1,1,{capacity:1e3,latency:1,queueSize:1e3}),w(`app`,`service`,h(`Aplicação`,`Application`),2,1,{instances:3,capacity:4,latency:60,queueSize:40,slowFactors:[1,1,3]}),$(`db`,3,1)],edges:[[`client`,`lb`,`sync`],[`lb`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`request`,label:h(`Requisições`,`Requests`),weight:1,plan:[{type:`call`,station:`lb`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:90,timeout:2e3},network:25},{id:`circuit-breaker`,name:h(`Circuit Breaker`,`Circuit Breaker`),summary:h(`O serviço de pedidos chama uma API externa de frete que está falhando devagar (cada falha leva ~8× a latência normal). Um Circuit Breaker protege a chamada e responde com um fallback.`,`The orders service calls an external shipping API that is failing slowly (each failure takes ~8× the normal latency). A Circuit Breaker guards the call and answers with a fallback.`),lessons:[h(`Com o breaker aberto, as respostas viram fallback rápido em vez de esperar a API lenta: o p95 cai e os timeouts somem.`,`With the breaker open, responses become fast fallbacks instead of waiting on the slow API: p95 drops and timeouts disappear.`),h(`Desligue o breaker para comparar; depois reduza a falha da API e veja o half-open fechar o circuito.`,`Turn the breaker off to compare; then lower the API failure rate and watch half-open close the circuit.`)],nodes:[B(),w(`svc`,`service`,h(`Serviço de pedidos`,`Orders service`),1,1,{instances:2,capacity:20,latency:20,queueSize:60}),w(`external`,`external`,h(`API de frete (externa)`,`Shipping API (external)`),2,1,{capacity:12,latency:120,failure:.6,failSlow:8,queueSize:60})],edges:[[`client`,`svc`,`sync`],[`svc`,`external`,`sync`]],requestTypes:[{id:`quote`,label:h(`Cotação de frete`,`Shipping quote`),weight:1,plan:[{type:`call`,station:`svc`},{type:`breaker`,until:3},{type:`call`,station:`external`}]}],focus:`external`,defaults:{rps:20,timeout:1500},breaker:{window:20,minCalls:10,threshold:.5,openMs:5e3,halfOpenCalls:3},network:30},{id:`event-driven`,name:h(`Arquitetura orientada a eventos`,`Event-driven architecture`),summary:h(`A API grava o pedido como evento no broker e responde na hora; consumidores processam a fila de forma assíncrona. O cliente não espera o processamento pesado.`,`The API writes the order as an event to the broker and answers right away; consumers process the queue asynchronously. The client does not wait for the heavy work.`),lessons:[h(`A latência do cliente fica baixa mesmo com consumidores lentos; o custo aparece como backlog na fila.`,`Client latency stays low even with slow consumers; the cost shows up as queue backlog.`),h(`Suba a taxa acima da vazão dos consumidores (instâncias × capacidade ÷ latência) e veja o backlog crescer; adicione instâncias para drenar.`,`Push the rate above consumer throughput (instances × capacity ÷ latency) and watch the backlog grow; add instances to drain it.`)],nodes:[B(),w(`api`,`service`,h(`API de pedidos`,`Orders API`),1,1,{instances:2,capacity:10,latency:30,queueSize:50}),w(`broker`,`broker`,h(`Broker (tópico)`,`Broker (topic)`),2,1,{capacity:100,latency:5,queueSize:500}),{id:`queue`,kind:`queue`,label:h(`Fila de mensagens`,`Message queue`),x:3,y:1,mirrorQueueOf:`workers`},w(`workers`,`worker`,h(`Consumidores`,`Consumers`),4,1,{instances:2,capacity:2,latency:200,queueSize:5e3}),$(`db`,5,1)],edges:[[`client`,`api`,`sync`],[`api`,`broker`,`sync`],[`broker`,`queue`,`async`],[`queue`,`workers`,`async`],[`workers`,`db`,`sync`]],requestTypes:[{id:`order`,label:h(`Novo pedido`,`New order`),weight:1,plan:[{type:`call`,station:`api`},{type:`publish`,station:`broker`,asyncPlan:`process`}]}],asyncPlans:{process:[{type:`call`,station:`workers`},{type:`call`,station:`db`}]},focus:`workers`,defaults:{rps:15,timeout:2e3},network:30},{id:`cache-aside`,name:h(`Cache aside`,`Cache aside`),summary:h(`A aplicação consulta o cache primeiro; no miss, lê do banco e grava no cache (LRU, 150 chaves, TTL de 30 s). As chaves seguem uma distribuição Zipf: poucas são muito populares.`,`The application checks the cache first; on a miss it reads from the database and writes to the cache (LRU, 150 keys, 30 s TTL). Keys follow a Zipf distribution: a few are very popular.`),lessons:[h(`No início o cache está frio: quase tudo vai ao banco. A taxa de acerto sobe e a carga no banco cai.`,`At first the cache is cold: almost everything hits the database. The hit ratio climbs and database load drops.`),h(`Deixe o banco lento (latência alta): o p50 continua baixo (acertos) e o p95 mostra os misses.`,`Make the database slow (high latency): p50 stays low (hits) while p95 shows the misses.`)],nodes:[B(),w(`api`,`service`,h(`API de produtos`,`Products API`),1,1,{instances:2,capacity:10,latency:15,queueSize:50}),w(`cache`,`cache`,h(`Cache em memória`,`In-memory cache`),2,0,{capacity:200,latency:2,queueSize:500}),$(`db`,2,2,h(`Banco de dados`,`Database`),60)],edges:[[`client`,`api`,`sync`],[`api`,`cache`,`sync`],[`api`,`db`,`sync`]],requestTypes:[{id:`read`,label:h(`Leitura de produto`,`Product read`),weight:1,plan:[{type:`call`,station:`api`},{type:`cache`,station:`cache`,skipTo:4},{type:`call`,station:`db`},{type:`fill`,station:`cache`}]}],focus:`db`,defaults:{rps:60,timeout:2e3},cache:{capacity:150,ttl:3e4,keys:1e3},network:25},{id:`retry-backoff`,name:h(`Retry com backoff exponencial`,`Retry with exponential backoff`),summary:h(`O cliente repete chamadas que falharam até 4 tentativas, esperando 100 ms, 200 ms, 400 ms… com jitter aleatório. O serviço falha em 30% das chamadas.`,`The client retries failed calls up to 4 attempts, waiting 100 ms, 200 ms, 400 ms… with random jitter. The service fails 30% of calls.`),lessons:[h(`Com retry, a taxa de sucesso sobe de ~70% para ~99%, mas as tentativas por segundo passam da taxa de requisições (amplificação de carga).`,`With retries, success rises from ~70% to ~99%, but attempts per second exceed the request rate (load amplification).`),h(`Suba a taxa até saturar o serviço: as retentativas pioram a fila (retry storm). Sem jitter, as tentativas chegam sincronizadas.`,`Raise the rate until the service saturates: retries make the queue worse (retry storm). Without jitter, attempts arrive in sync.`)],nodes:[B(),w(`svc`,`service`,h(`Serviço instável`,`Flaky service`),1,1,{instances:2,capacity:4,latency:50,failure:.3,queueSize:20}),$(`db`,2,1)],edges:[[`client`,`svc`,`sync`],[`svc`,`db`,`sync`]],requestTypes:[{id:`call`,label:h(`Chamadas`,`Calls`),weight:1,plan:[{type:`call`,station:`svc`},{type:`call`,station:`db`}]}],focus:`svc`,defaults:{rps:40,timeout:3e3},retry:{maxAttempts:4,baseDelay:100,jitter:!0},network:25},{id:`autoscaling`,name:h(`Escalabilidade horizontal`,`Horizontal scaling`),summary:h(`Um autoescalador observa a utilização da aplicação a cada segundo: acima de 75% por 3 s adiciona uma instância (que leva 3 s para aquecer); abaixo de 30% por 6 s remove uma, drenando antes.`,`An autoscaler checks application utilization every second: above 75% for 3 s it adds an instance (which takes 3 s to warm up); below 30% for 6 s it removes one, draining it first.`),lessons:[h(`Suba a taxa para 150 req/s: a fila cresce enquanto as novas instâncias aquecem, depois a latência volta ao normal.`,`Raise the rate to 150 req/s: the queue grows while new instances warm up, then latency returns to normal.`),h(`Baixe a taxa: o autoescalador remove instâncias aos poucos para não oscilar.`,`Lower the rate: the autoscaler removes instances gradually to avoid flapping.`)],nodes:[B(),w(`lb`,`lb`,h(`Load Balancer`,`Load Balancer`),1,1,{capacity:1e3,latency:1,queueSize:1e3}),w(`app`,`service`,h(`Aplicação`,`Application`),2,1,{instances:1,capacity:4,latency:80,queueSize:40}),$(`db`,3,1)],edges:[[`client`,`lb`,`sync`],[`lb`,`app`,`sync`],[`app`,`db`,`sync`]],requestTypes:[{id:`request`,label:h(`Requisições`,`Requests`),weight:1,plan:[{type:`call`,station:`lb`},{type:`call`,station:`app`},{type:`call`,station:`db`}]}],focus:`app`,defaults:{rps:30,timeout:2500},autoscale:{min:1,max:8,high:.75,low:.3,upChecks:3,downChecks:6,warmup:3e3},network:25}];function he(i){let t=i.nodes.find(e=>e.id===i.focus).station;return{rps:i.defaults.rps,timeout:i.defaults.timeout,latency:t.latency,failure:t.failure,instances:t.instances,capacity:t.capacity,queueSize:t.queueSize,lb:`round-robin`}}function Qe(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Ke(i,t){let n=Math.max(1e-9,t()),a=t(),o=Math.sqrt(-2*Math.log(n))*Math.cos(2*Math.PI*a);return i*Math.exp(.5*o-.25/2)}function me(i,t){return-Math.log(1-t())/i*1e3}function J(i,t){if(!i.length)return NaN;let e=Math.ceil(t/100*i.length);return i[Math.min(i.length-1,Math.max(0,e-1))]}var ie=class{constructor(t){this.policy=t,this.state=`closed`,this.results=[],this.openedAt=0,this.trials=0,this.trialSuccesses=0}allow(t){return this.state===`open`&&t-this.openedAt>=this.policy.openMs&&(this.state=`half-open`,this.trials=0,this.trialSuccesses=0),this.state===`closed`?!0:this.state===`half-open`&&this.trials<this.policy.halfOpenCalls?(this.trials++,!0):!1}record(t,e){if(this.state===`half-open`)return t?++this.trialSuccesses>=this.policy.halfOpenCalls?(this.state=`closed`,this.results=[],`closed`):null:this.open(e);if(this.state!==`closed`)return null;this.results.push(t),this.results.length>this.policy.window&&this.results.shift();let n=this.results.filter(a=>!a).length;return this.results.length>=this.policy.minCalls&&n/this.results.length>=this.policy.threshold?this.open(e):null}get failureRate(){return this.results.length?this.results.filter(t=>!t).length/this.results.length:0}open(t){return this.state=`open`,this.openedAt=t,this.results=[],`open`}};var se=class{constructor(t,e){this.capacity=t,this.ttl=e,this.entries=new Map,this.hits=0,this.misses=0}get(t,e){let n=this.entries.get(t);return n===void 0||n<=e?(n!==void 0&&this.entries.delete(t),this.misses++,!1):(this.entries.delete(t),this.entries.set(t,n),this.hits++,!0)}set(t,e){this.entries.delete(t),this.entries.set(t,e+this.ttl),this.entries.size>this.capacity&&this.entries.delete(this.entries.keys().next().value)}get size(){return this.entries.size}};function Xe(i,t=1.1){let e=[],n=0;for(let a=1;a<=i;a++)e.push(n+=1/Math.pow(a,t));return a=>{let o=a()*n,d=0,p=e.length-1;for(;d<p;){let f=d+p>>1;e[f]<o?d=f+1:p=f}return d}}var ge=[`round-robin`,`least-connections`,`random`];var Z=[`ok`,`fallback`,`error`,`timeout`,`rejected`];var fe=5e3;var vt=60;var xt=40;var Ye=80;var oe=class{constructor(t,e,n=42){this.scenario=t,this.now=0,this.seq=0,this.heap=[],this.stations=new Map,this.reqs=new Set,this.transit=new Map,this.nextId=1,this.features={breaker:!0,retry:!0,jitter:!0,autoscale:!0},this.doneT=[],this.doneLatency=[],this.doneOutcome=[],this.doneType=[],this.asyncT=[],this.asyncLatency=[],this.attemptsT=[],this.totals={ok:0,fallback:0,error:0,timeout:0,rejected:0},this.started=0,this.retries=0,this.asyncDone=0,this.asyncFailed=0,this.series=[],this.events=[],this.upStreak=0,this.downStreak=0,this.random=Qe(n),this.settings=E({},e);for(let a of t.nodes){if(!a.station)continue;let o=E({},a.station),d={id:a.id,spec:o,instances:[],rr:0,served:0,busyArea:0,lastChange:0,utilization:0,lastQueueFullEvent:-1/0};for(let p=0;p<o.instances;p++)d.instances.push(this.newInstance(d,0));this.stations.set(a.id,d)}this.breaker=t.breaker?new ie(t.breaker):null,this.cache=t.cache?new se(t.cache.capacity,t.cache.ttl):null,this.sampleKey=t.cache?Xe(t.cache.keys):null,this.apply(e,{initial:!0}),this.push({t:me(this.settings.rps,this.random),seq:0,kind:`arrival`}),this.push({t:1e3,seq:0,kind:`second`})}advance(t){let e=this.now+t,n=2e5;for(;this.heap.length&&this.heap[0].t<=e&&n-->0;){let a=this.pop();this.account(a.t),this.now=a.t,this.handle(a)}this.account(e),this.now=e}apply(t,e={}){let n=e.initial||t.instances!==this.settings.instances;this.settings=E({},t);let a=this.stations.get(this.scenario.focus);if(a){a.spec.latency=t.latency,a.spec.failure=t.failure,a.spec.capacity=t.capacity,a.spec.queueSize=t.queueSize;let o=n?a.instances.filter(d=>!d.draining):[];if(n)for(let d=o.length;d<t.instances;d++)a.instances.push(this.newInstance(a,this.now));if(n)for(let d=o.length-1;d>=t.instances;d--)o[d].draining=!0;this.reap(a)}e.log&&this.log({t:this.now,kind:`settings`})}get currentSettings(){return E({},this.settings)}killInstance(){let t=this.stations.get(this.scenario.focus),e=t?.instances.find(n=>n.alive&&!n.draining);if(!t||!e)return!1;e.alive=!1;for(let n of[...e.busy,...e.queue])n.cancelled=!0,this.fail(n.req,`error`);return e.busy=[],e.queue=[],this.log({t:this.now,kind:`instance-down`,station:t.id,instances:this.aliveCount(t)}),!0}recoverInstance(){let t=this.stations.get(this.scenario.focus),e=t?.instances.find(n=>!n.alive);return!t||!e?!1:(e.alive=!0,e.warmUntil=this.now+(this.scenario.autoscale?.warmup??1e3),this.log({t:this.now,kind:`instance-up`,station:t.id,instances:this.aliveCount(t)}),!0)}handle(t){switch(t.kind){case`arrival`:this.arrive(),this.push({t:this.now+me(this.settings.rps,this.random),seq:0,kind:`arrival`});break;case`hop`:t.token===t.req.token&&!t.req.done&&this.runHop(t.req);break;case`done`:this.finishJob(t.job);break;case`timeout`:t.req.done||this.complete(t.req,`timeout`);break;case`retry`:t.token===t.req.token&&!t.req.done&&(t.req.attempt++,t.req.hop=0,this.attemptsT.push(this.now),this.travel(t.req,`client`,this.firstStation(t.req.plan)));break;case`second`:this.everySecond(),this.push({t:this.now+1e3,seq:0,kind:`second`})}}arrive(){let t=this.pickType(),e={id:this.nextId++,type:t.id,plan:t.plan,hop:0,start:this.now,attempt:1,token:0,done:!1,async:!1,key:this.sampleKey?this.sampleKey(this.random):0,breakerUntil:-1,at:`client`};this.reqs.add(e),this.started++,this.attemptsT.push(this.now),this.push({t:this.now+this.settings.timeout,seq:0,kind:`timeout`,req:e,token:-1}),this.travel(e,`client`,this.firstStation(e.plan))}pickType(){let t=this.scenario.requestTypes,e=this.random()*t.reduce((n,a)=>n+a.weight,0);for(let n of t)if((e-=n.weight)<=0)return n;return t[t.length-1]}firstStation(t){let e=t.find(n=>n.type!==`breaker`);return e&&`station`in e?e.station:`client`}travel(t,e,n,a=t.async?`async`:`request`){let o=this.now+this.scenario.network;e!==n&&this.addTransit(t.id,e,n,a,o),this.push({t:o,seq:0,kind:`hop`,req:t,token:t.token})}addTransit(t,e,n,a,o){this.transit.size>=Ye*4||this.transit.set(t*4+this.seq++%4,{from:e,to:n,start:this.now,end:o,kind:a})}runHop(t){t.breakerUntil>=0&&t.hop>=t.breakerUntil&&(this.breakerResult(!0),t.breakerUntil=-1);let e=t.plan[t.hop];if(!e)return this.complete(t,`ok`);switch(e.type){case`breaker`:let n=this.breaker?.state,a=!this.breaker||!this.features.breaker||this.breaker.allow(this.now);return this.breaker&&this.breaker.state!==n&&this.log({t:this.now,kind:`breaker`,state:this.breaker.state}),a?(t.breakerUntil=this.breaker&&this.features.breaker?e.until:-1,this.next(t)):this.complete(t,`fallback`);case`fill`:return this.cache?.set(t.key,this.now),this.next(t);default:return this.enqueue(t,this.stations.get(e.station))}}next(t){let e=t.at;t.hop++;let n=t.plan[t.hop];n&&`station`in n&&n.type!==`fill`?this.travel(t,e,n.station):this.runHop(t)}enqueue(t,e){t.at=e.id;let n=this.choose(e,this.multi(e)?this.settings.lb:`round-robin`);if(!n)return this.fail(t,`rejected`);let a={req:t,token:t.token,station:e,instance:n,cancelled:!1,failing:!1};n.busy.length<e.spec.capacity?this.start(a):n.queue.length<e.spec.queueSize?n.queue.push(a):(this.now-e.lastQueueFullEvent>1e3&&(e.lastQueueFullEvent=this.now,this.log({t:this.now,kind:`queue-full`,station:e.id})),this.fail(t,`rejected`))}choose(t,e){let n=t.instances.filter(a=>a.alive&&!a.draining&&a.warmUntil<=this.now);if(!n.length)return null;switch(e){case`least-connections`:return n.reduce((a,o)=>o.busy.length+o.queue.length<a.busy.length+a.queue.length?o:a);case`random`:return n[Math.floor(this.random()*n.length)];default:return n[t.rr++%n.length]}}multi(t){return t.instances.length>1}start(t){t.instance.busy.push(t);let e=this.random()<t.station.spec.failure,n=e&&t.station.spec.failSlow?t.station.spec.failSlow:1,a=Ke(t.station.spec.latency*t.instance.slow*n,this.random);t.failing=e,this.push({t:this.now+a,seq:0,kind:`done`,job:t})}finishJob(t){if(t.cancelled)return;let e=t.instance,n=e.busy.indexOf(t);for(n>=0&&e.busy.splice(n,1),t.station.served++;e.queue.length&&e.busy.length<t.station.spec.capacity;){let d=e.queue.shift();d.cancelled||this.start(d)}this.reap(t.station);let a=t.req;if(t.cancelled||t.token!==a.token||a.done)return;if(t.failing)return this.fail(a,`error`);let o=a.plan[a.hop];if(o?.type===`cache`)return this.cache?.get(a.key,this.now)&&(a.hop=o.skipTo-1),this.next(a);if(o?.type===`publish`)return this.spawnAsync(o.asyncPlan,t.station.id),this.next(a);this.next(a)}spawnAsync(t,e){let n=this.scenario.asyncPlans?.[t];if(!n)return;let a={id:this.nextId++,type:t,plan:n,hop:0,start:this.now,attempt:1,token:0,done:!1,async:!0,key:0,breakerUntil:-1,at:e};this.reqs.add(a);let o=this.scenario.nodes.find(d=>d.mirrorQueueOf===this.firstStation(n));o&&(this.addTransit(a.id,e,o.id,`async`,this.now+this.scenario.network),a.at=o.id),this.travel(a,a.at,this.firstStation(n))}fail(t,e){if(t.done)return;if(t.breakerUntil>=0&&t.hop<t.breakerUntil)return this.breakerResult(!1),this.complete(t,`fallback`);let n=this.scenario.retry;if(n&&this.features.retry&&!t.async&&t.attempt<n.maxAttempts){let a=n.baseDelay*Math.pow(2,t.attempt-1),o=n.jitter&&this.features.jitter?this.random()*a:a;t.token++,this.retries++,this.addTransit(t.id,t.at,`client`,`error`,this.now+this.scenario.network),this.push({t:this.now+o,seq:0,kind:`retry`,req:t,token:t.token});return}this.complete(t,e)}breakerResult(t){let e=this.breaker?.record(t,this.now);e&&this.log({t:this.now,kind:`breaker`,state:e})}complete(t,e){if(t.done=!0,t.token++,this.reqs.delete(t),t.async){if(e!==`ok`){this.asyncFailed++;return}this.asyncDone++,this.asyncT.push(this.now),this.asyncLatency.push(this.now-t.start);return}this.totals[e]++,this.doneT.push(this.now),this.doneLatency.push(this.now-t.start),this.doneOutcome.push(e),this.doneType.push(t.type),e!==`timeout`&&this.addTransit(t.id,t.at,`client`,e,this.now+this.scenario.network)}newInstance(t,e){let n=t.instances.length;return{id:n,busy:[],queue:[],alive:!0,warmUntil:e,draining:!1,slow:t.spec.slowFactors?.[n]??1}}reap(t){t.instances=t.instances.filter(e=>!(e.draining&&e.busy.length===0&&e.queue.length===0))}aliveCount(t){return t.instances.filter(e=>e.alive&&!e.draining).length}account(t){for(let e of this.stations.values()){let n=0;for(let a of e.instances)n+=a.busy.length;e.busyArea+=n*(t-e.lastChange),e.lastChange=t}}everySecond(){for(let n of this.stations.values()){let a=n.instances.filter(o=>o.alive&&!o.draining&&o.warmUntil<=this.now).length*n.spec.capacity;n.utilization=a?Math.min(1,n.busyArea/(a*1e3)):0,n.busyArea=0}this.autoscale(),this.trim();let t=this.metrics(),e=this.stations.get(this.scenario.focus);this.series.push({t:this.now,throughput:t.throughput,p95:Number.isFinite(t.p95)?t.p95:0,errorRate:t.errorRate,inflight:t.inflight,instances:this.aliveCount(e),queue:e.instances.reduce((n,a)=>n+a.queue.length,0)}),this.series.length>vt&&this.series.shift()}autoscale(){let t=this.scenario.autoscale,e=this.stations.get(this.scenario.focus);if(!t||!e||!this.features.autoscale)return;let n=e.instances.filter(o=>o.alive&&!o.draining);for(let o of n)o.warmUntil>0&&o.warmUntil<=this.now&&(o.warmUntil=0,this.log({t:this.now,kind:`warm`,station:e.id,instances:n.length}));let a=n.some(o=>o.warmUntil>this.now);this.upStreak=e.utilization>t.high?this.upStreak+1:0,this.downStreak=e.utilization<t.low?this.downStreak+1:0,this.upStreak>=t.upChecks&&n.length<t.max&&!a?(e.instances.push(this.newInstance(e,this.now+t.warmup)),this.upStreak=0,this.log({t:this.now,kind:`scale-out`,station:e.id,instances:n.length+1})):this.downStreak>=t.downChecks&&n.length>Math.max(t.min,this.settings.instances)&&(n[n.length-1].draining=!0,this.downStreak=0,this.reap(e),this.log({t:this.now,kind:`scale-in`,station:e.id,instances:n.length-1}))}trim(){let t=this.now-fe,e=0;for(;e<this.doneT.length&&this.doneT[e]<t;)e++;this.doneT.splice(0,e),this.doneLatency.splice(0,e),this.doneOutcome.splice(0,e),this.doneType.splice(0,e);let n=0;for(;n<this.asyncT.length&&this.asyncT[n]<t;)n++;this.asyncT.splice(0,n),this.asyncLatency.splice(0,n);let a=0;for(;a<this.attemptsT.length&&this.attemptsT[a]<t;)a++;this.attemptsT.splice(0,a);for(let[o,d]of this.transit)d.end<=this.now&&this.transit.delete(o)}log(t){this.events.unshift(t),this.events.length>xt&&this.events.pop()}metrics(){let t=this.now-fe,e=Math.min(fe,Math.max(1,this.now))/1e3,n={ok:0,fallback:0,error:0,timeout:0,rejected:0},a=[],o={};for(let g of this.scenario.requestTypes)o[g.id]={ok:0,fallback:0,failed:0};for(let g=this.doneT.length-1;g>=0&&this.doneT[g]>=t;g--){let C=this.doneOutcome[g];n[C]++;let j=o[this.doneType[g]];j&&j[C===`ok`?`ok`:C===`fallback`?`fallback`:`failed`]++,(this.doneOutcome[g]===`ok`||this.doneOutcome[g]===`fallback`)&&a.push(this.doneLatency[g])}a.sort((g,C)=>g-C);let d=Z.reduce((g,C)=>g+n[C],0),p=this.asyncLatency.filter((g,C)=>this.asyncT[C]>=t).sort((g,C)=>g-C),f=this.cache?this.cache.hits+this.cache.misses:0;return{t:this.now,throughput:d/e,p50:J(a,50),p95:J(a,95),p99:J(a,99),errorRate:d?(n.error+n.timeout+n.rejected)/d:0,window:n,totals:E({},this.totals),started:this.started,inflight:[...this.reqs].filter(g=>!g.async).length,retries:this.retries,attemptsPerSecond:this.attemptsT.filter(g=>g>=t).length/e,asyncDone:this.asyncDone,asyncFailed:this.asyncFailed,backlog:[...this.reqs].filter(g=>g.async).length,asyncP95:J(p,95),cacheHitRatio:this.cache&&f?this.cache.hits/f:this.cache?0:null,breaker:this.breaker&&this.features.breaker?this.breaker.state:null,byType:o}}stationView(t){let e=this.stations.get(t);if(!e)return null;let n=e.instances.map(a=>({alive:a.alive,warming:a.alive&&a.warmUntil>this.now,draining:a.draining,busy:a.busy.length,queue:a.queue.length}));return{instances:n,busy:n.reduce((a,o)=>a+o.busy,0),capacity:e.spec.capacity*e.instances.filter(a=>a.alive&&!a.draining).length,queue:n.reduce((a,o)=>a+o.queue,0),utilization:e.utilization,served:e.served}}dots(){let t=[];for(let[e,n]of this.transit)if(!(n.end<=this.now||n.start>this.now)&&(t.push({id:e,from:n.from,to:n.to,progress:(this.now-n.start)/(n.end-n.start),kind:n.kind}),t.length>=Ye))break;return t}push(t){t.seq=this.seq++;let e=this.heap;e.push(t);let n=e.length-1;for(;n>0;){let a=n-1>>1;if(this.before(e[a],t))break;e[n]=e[a],n=a}e[n]=t}pop(){let t=this.heap;if(!t.length)return;let e=t[0],n=t.pop();if(t.length){let a=0;for(;;){let o=2*a+1,d=o+1,p=a,f=g=>g<t.length&&this.before(t[g],p===a?n:t[p]);if(f(o)&&(p=o),f(d)&&(p=d),p===a)break;t[a]=t[p],a=p}t[a]=n}return e}before(t,e){return t.t<e.t||t.t===e.t&&t.seq<e.seq}};var Je=(i,t)=>t.id;var kt=(i,t)=>t.label;var _t=(i,t)=>t.t;function wt(i,t){if(i&1&&(Ei(0,`option`,5),YD(1),jc()),i&2){let e=t.$implicit,n=t.$index,a=yD(),o=iw(1);Hp(`value`,e.id)(`selected`,e.id===o.id),Hv(),ph(``,n+1,`. `,a.i18n.t(e.name))}}function Ct(i,t){if(i&1&&(Ei(0,`li`),YD(1),jc()),i&2){let e=t.$implicit,n=yD();Hv(),fh(n.i18n.t(e))}}function St(i,t){if(i&1&&(Ei(0,`option`,5),YD(1),jc()),i&2){let e=t.$implicit,n=yD(),a=iw(0);Hp(`value`,e)(`selected`,e===n.speed()),Hv(),fh(a.speedValue(e))}}function Mt(i,t){if(i&1&&(Ei(0,`p`,17),YD(1),jc()),i&2){yD();let e=iw(0);Hv(),fh(e.reducedMotion)}}function qt(i,t){if(i&1&&(Ei(0,`li`),Bp(1,`i`,38),YD(2),jc()),i&2){yD();let e=iw(0);Hv(2),fh(e.legend.async)}}function Tt(i,t){if(i&1&&(Ei(0,`li`),Bp(1,`i`,39),YD(2),jc()),i&2){yD();let e=iw(0);Hv(2),fh(e.legend.fallback)}}function Pt(i,t){if(i&1&&(Ei(0,`p`,17),YD(1),jc()),i&2){yD();let e=iw(0);Hv(),fh(e.instanceLegend)}}function Et(i,t){if(i&1&&(Ei(0,`tr`)(1,`th`,40),YD(2),jc(),Ei(3,`td`),YD(4),jc(),Ei(5,`td`),YD(6),jc(),Ei(7,`td`),YD(8),jc(),Ei(9,`td`),YD(10),jc(),Ei(11,`td`),YD(12),jc()()),i&2){let e=t,n=yD().$implicit,a=yD();Hv(2),fh(n.label),Hv(2),fh(a.instancesCell(e)),Hv(2),fh(a.pct(e.utilization)),Hv(2),fh(e.busy),Hv(2),fh(e.queue),Hv(2),fh(e.served)}}function Ot(i,t){if(i&1&&rD(0,Et,13,6,`tr`),i&2){let e,n=t.$implicit;iD((e=n.view)?0:-1,e)}}function It(i,t){if(i&1&&(Ei(0,`div`)(1,`dt`),YD(2),jc(),Ei(3,`dd`),YD(4),jc()(),Ei(5,`div`)(6,`dt`),YD(7),jc(),Ei(8,`dd`),YD(9),jc()()),i&2){let e=yD(2),n=iw(0),a=iw(3);Hv(2),fh(n.attempts),Hv(2),fh(e.fmt(a.attemptsPerSecond)),Hv(3),fh(n.retries),Hv(2),fh(e.fmt(a.retries,0))}}function At(i,t){if(i&1&&(Ei(0,`div`)(1,`dt`),YD(2),jc(),Ei(3,`dd`),YD(4),jc()()),i&2){let e=yD(2),n=iw(0),a=iw(3);Hv(2),fh(n.cacheHit),Hv(2),fh(e.pct(a.cacheHitRatio))}}function Lt(i,t){if(i&1&&(Ei(0,`div`)(1,`dt`),YD(2),jc(),Ei(3,`dd`),YD(4),jc()()),i&2){yD(2);let e=iw(0),n=iw(3);Hv(2),fh(e.breaker),Hv(),HD(`al-cb-`+n.breaker),Hv(),fh(e.breakerStates[n.breaker])}}function Nt(i,t){if(i&1&&(Ei(0,`div`)(1,`dt`),YD(2),jc(),Ei(3,`dd`),YD(4),jc()(),Ei(5,`div`)(6,`dt`),YD(7),jc(),Ei(8,`dd`),YD(9),jc()(),Ei(10,`div`)(11,`dt`),YD(12),jc(),Ei(13,`dd`),YD(14),jc()()),i&2){let e=yD(2),n=iw(0),a=iw(3);Hv(2),fh(n.backlog),Hv(2),fh(e.fmt(a.backlog,0)),Hv(3),fh(n.asyncDone),Hv(2),fh(e.fmt(a.asyncDone,0)),Hv(3),fh(n.asyncP95),Hv(2),fh(e.ms(a.asyncP95))}}function Ft(i,t){if(i&1&&(Ei(0,`li`)(1,`span`),YD(2),jc(),Ei(3,`strong`),YD(4),jc()()),i&2){let e=t.$implicit;yD(2);let n=iw(0),a=iw(3);HD(`al-o-`+e),Hv(2),fh(n.outcomes[e]),Hv(2),fh(a.window[e])}}function Dt(i,t){if(i&1&&(Ei(0,`tr`)(1,`th`,40),YD(2),jc(),Ei(3,`td`),YD(4),jc(),Ei(5,`td`),YD(6),jc(),Ei(7,`td`),YD(8),jc()()),i&2){let e=t.$implicit;Hv(2),fh(e.label),Hv(2),fh(e.ok),Hv(2),fh(e.fallback),Hv(2),fh(e.failed)}}function Rt(i,t){if(i&1&&(Ei(0,`h3`,8),YD(1),jc(),Ei(2,`div`,24)(3,`table`,25)(4,`thead`)(5,`tr`)(6,`th`,26),YD(7),jc(),Ei(8,`th`,26),YD(9),jc(),Ei(10,`th`,26),YD(11),jc(),Ei(12,`th`,26),YD(13),jc()()(),Ei(14,`tbody`),cD(15,Dt,9,4,`tr`,null,kt),jc()()()),i&2){let e=yD(2),n=iw(0);Hv(),fh(n.byTypeTitle),Hv(),Vp(`aria-label`,n.byTypeTitle),Hv(5),fh(n.colType),Hv(2),fh(n.colOk),Hv(2),fh(n.colFallback),Hv(2),fh(n.colFailed),Hv(2),lD(e.typeRows())}}function zt(i,t){if(i&1&&(Ei(0,`dl`,41)(1,`div`)(2,`dt`),YD(3),jc(),Ei(4,`dd`),YD(5),jc()(),Ei(6,`div`)(7,`dt`),YD(8),jc(),Ei(9,`dd`),YD(10),jc()(),Ei(11,`div`)(12,`dt`),YD(13),jc(),Ei(14,`dd`),YD(15),jc()(),Ei(16,`div`)(17,`dt`),YD(18),jc(),Ei(19,`dd`),YD(20),jc()(),Ei(21,`div`)(22,`dt`),YD(23),jc(),Ei(24,`dd`),YD(25),jc()(),Ei(26,`div`)(27,`dt`),YD(28),jc(),Ei(29,`dd`),YD(30),jc()(),rD(31,It,10,4),rD(32,At,5,2,`div`),rD(33,Lt,5,4,`div`),rD(34,Nt,15,6),Ei(35,`div`)(36,`dt`),YD(37),jc(),Ei(38,`dd`),YD(39),jc()()(),Ei(40,`h3`,8),YD(41),jc(),Ei(42,`ul`,42),cD(43,Ft,5,4,`li`,43,aD),jc(),rD(45,Rt,17,6)),i&2){let e=yD(),n=iw(0),a=iw(1),o=iw(3);Hv(3),fh(n.throughput),Hv(2),fh(n.perSecond(e.fmt(o.throughput))),Hv(3),fh(n.successRate),Hv(2),fh(e.successRate(o)),Hv(3),fh(n.p50),Hv(2),fh(e.ms(o.p50)),Hv(3),fh(n.p95),Hv(2),fh(e.ms(o.p95)),Hv(3),fh(n.p99),Hv(2),fh(e.ms(o.p99)),Hv(3),fh(n.inflight),Hv(2),fh(e.fmt(o.inflight,0)),Hv(),iD(a.retry?31:-1),Hv(),iD(o.cacheHitRatio!==null?32:-1),Hv(),iD(o.breaker?33:-1),Hv(),iD(a.asyncPlans?34:-1),Hv(3),fh(n.totalStarted),Hv(2),fh(e.fmt(o.started,0)),Hv(2),fh(n.outcomesTitle),Hv(2),lD(e.outcomes),Hv(2),iD(e.typeRows().length?45:-1)}}function Bt(i,t){if(i&1&&(Ei(0,`tr`)(1,`td`),YD(2),jc(),Ei(3,`td`),YD(4),jc(),Ei(5,`td`),YD(6),jc(),Ei(7,`td`),YD(8),jc(),Ei(9,`td`),YD(10),jc()()),i&2){let e=t.$implicit,n=yD(2);Hv(2),fh(n.fmt(e.t/1e3,0)),Hv(2),fh(n.fmt(e.throughput)),Hv(2),fh(n.fmt(e.p95,0)),Hv(2),fh(n.fmt(e.errorRate*100)),Hv(2),fh(e.instances)}}function $t(i,t){if(i&1&&(Ei(0,`div`,44),Bp(1,`app-arch-chart`,45)(2,`app-arch-chart`,45)(3,`app-arch-chart`,45),jc(),Ei(4,`details`,23)(5,`summary`),YD(6),jc(),Ei(7,`div`,46)(8,`table`,25)(9,`thead`)(10,`tr`)(11,`th`,26),YD(12),jc(),Ei(13,`th`,26),YD(14),jc(),Ei(15,`th`,26),YD(16),jc(),Ei(17,`th`,26),YD(18),jc(),Ei(19,`th`,26),YD(20),jc()()(),Ei(21,`tbody`),cD(22,Bt,11,5,`tr`,null,_t),jc()()()()),i&2){let e=yD(),n=iw(0);Hv(),Hp(`title`,n.chartThroughput)(`times`,e.chartTimes())(`values`,e.throughputSeries())(`format`,e.fmtRate)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelThroughput),Hv(),Hp(`title`,n.chartP95)(`times`,e.chartTimes())(`values`,e.p95Series())(`format`,e.fmtMs)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelP95),Hv(),Hp(`title`,n.chartErrors)(`times`,e.chartTimes())(`values`,e.errorSeries())(`format`,e.fmtPct)(`timeLabel`,e.timeLabel)(`summaryLabel`,e.labelErrors),Hv(3),fh(n.chartData),Hv(),Vp(`aria-label`,n.chartData),Hv(5),fh(n.colTime),Hv(2),fh(n.chartThroughput),Hv(2),fh(n.chartP95),Hv(2),fh(n.chartErrors),Hv(2),fh(n.colInstancesShort),Hv(2),lD(e.series())}}function jt(i,t){if(i&1&&(Ei(0,`p`,17),YD(1),jc()),i&2){yD();let e=iw(0);Hv(),fh(e.noData)}}function Ut(i,t){if(i&1&&(Ei(0,`li`),YD(1),jc()),i&2){let e=t.$implicit,n=yD(2),a=iw(0);Hv(),fh(a.event(e,n.eventName))}}function Vt(i,t){if(i&1&&(Ei(0,`ol`),cD(1,Ut,2,1,`li`,null,sD),jc()),i&2){let e=yD();Hv(),lD(e.events())}}function Ht(i,t){if(i&1&&(Ei(0,`p`,17),YD(1),jc()),i&2){yD();let e=iw(0);Hv(),fh(e.logEmpty)}}function Gt(i,t){if(i&1&&(Ei(0,`option`,5),YD(1),jc()),i&2){let e=t.$implicit;yD();let n=iw(0),a=iw(2);Hp(`value`,e)(`selected`,e===a.lb),Hv(),fh(n.lbNames[e])}}function Wt(i,t){if(i&1){let e=gD();Ei(0,`label`)(1,`input`,47),zp(`change`,function(a){au(e);let o=yD(2);return cu(o.setFeature(`breaker`,a.target.checked))}),jc(),YD(2),jc()}if(i&2){let e=yD(2),n=iw(0);Hv(),Hp(`checked`,e.features().breaker),Hv(),Uc(` `,n.breakerOn)}}function Qt(i,t){if(i&1){let e=gD();Ei(0,`label`)(1,`input`,47),zp(`change`,function(a){au(e);let o=yD(2);return cu(o.setFeature(`retry`,a.target.checked))}),jc(),YD(2),jc(),Ei(3,`label`)(4,`input`,47),zp(`change`,function(a){au(e);let o=yD(2);return cu(o.setFeature(`jitter`,a.target.checked))}),jc(),YD(5),jc()}if(i&2){let e=yD(2),n=iw(0);Hv(),Hp(`checked`,e.features().retry),Hv(),Uc(` `,n.retryOn),Hv(2),Hp(`checked`,e.features().jitter),Hv(),Uc(` `,n.jitterOn)}}function Kt(i,t){if(i&1){let e=gD();Ei(0,`label`)(1,`input`,47),zp(`change`,function(a){au(e);let o=yD(2);return cu(o.setFeature(`autoscale`,a.target.checked))}),jc(),YD(2),jc()}if(i&2){let e=yD(2),n=iw(0);Hv(),Hp(`checked`,e.features().autoscale),Hv(),Uc(` `,n.autoscaleOn)}}function Xt(i,t){if(i&1&&(Ei(0,`fieldset`,36)(1,`legend`),YD(2),jc(),rD(3,Wt,3,2,`label`),rD(4,Qt,6,4),rD(5,Kt,3,2,`label`),jc()),i&2){yD();let e=iw(0),n=iw(1);Hv(2),fh(e.features),Hv(),iD(n.breaker?3:-1),Hv(),iD(n.retry?4:-1),Hv(),iD(n.autoscale?5:-1)}}var re=`architecture`;var be=[.1,.25,.5,1,2,5];var Yt=200;var Jt=100;var Nn=(()=>{class i{constructor(){this.i18n=D$1(E$1),this.storage=D$1(S),this.t=R(Ge),this.guide=We,this.snippets=Ve,this.scenarios=G,this.speeds=be,this.strategies=ge,this.outcomes=Z,this.reducedMotion=o(),this.code=[{id:`sim-engine`,title:{pt:`Motor de eventos discretos`,en:`Discrete-event engine`}},{id:`sim-hops`,title:{pt:`Caminho da requisição`,en:`Request path`}},{id:`sim-station`,title:{pt:`Estação: balanceamento, fila e rejeição`,en:`Station: balancing, queue and rejection`}},{id:`sim-failure`,title:{pt:`Falha, fallback e retry com backoff`,en:`Failure, fallback and retry with backoff`}},{id:`circuit-breaker`,title:{pt:`Circuit Breaker`,en:`Circuit Breaker`}},{id:`lru-cache`,title:{pt:`Cache LRU com TTL`,en:`LRU cache with TTL`}},{id:`autoscale`,title:{pt:`Autoescala`,en:`Autoscaling`}},{id:`metrics`,title:{pt:`Métricas a partir de eventos`,en:`Metrics from events`}},{id:`scenarios`,title:{pt:`Cenários`,en:`Scenarios`}},{id:`sim-loop`,title:{pt:`Laço de animação`,en:`Animation loop`}},{id:`dot-route`,title:{pt:`Rota do tráfego animado (BFS)`,en:`Animated traffic route (BFS)`}}],this.scenarioId=$o(this.storage.read(re,`scenario`,k(G.map(e=>e.id)),G[0].id)),this.scenario=gw(()=>G.find(e=>e.id===this.scenarioId())??G[0]),this.speed=$o(this.storage.read(re,`speed`,e=>T(e)&&be.includes(e),.25)),this.settings=$o(he(this.scenario())),this.features=$o({breaker:!0,retry:!0,jitter:!0,autoscale:!0}),this.running=$o(!1),this.started=$o(!1),this.clock=$o(0),this.metrics=$o(null),this.series=$o([]),this.events=$o([]),this.dots=$o([]),this.nodes=$o([]),this.canKill=$o(!1),this.canRecover=$o(!1),this.raf=0,this.lastFrame=0,this.lastRefresh=0,this.focusName=gw(()=>this.nodeName(this.scenario().focus)),this.edges=gw(()=>this.scenario().edges.map(([e,n,a])=>({from:e,to:n,async:a===`async`}))),this.multiInstance=gw(()=>this.nodes().some(e=>(e.view?.instances.length??0)>1)),this.breakerBadge=gw(()=>{let e=this.metrics(),n=this.scenario();if(!e?.breaker||!n.breaker)return null;let a=n.requestTypes[0].plan,o=a.findIndex(f=>f.type===`breaker`),d=a[o-1],p=a[o+1];return!d||!p||!(`station`in d)||!(`station`in p)?null:{from:d.station,to:p.station,state:e.breaker,text:this.t().breakerBadge(this.t().breakerStates[e.breaker])}}),this.chartTimes=gw(()=>this.series().map(e=>e.t)),this.typeRows=gw(()=>{let e=this.metrics();return!e||this.scenario().requestTypes.length<2?[]:this.scenario().requestTypes.map(n=>E({label:this.i18n.t(n.label)},e.byType[n.id]))}),this.eventName=e=>this.nodeName(e),this.fmtRate=e=>this.adaptive(e),this.fmtMs=e=>this.adaptive(e),this.fmtPct=e=>this.adaptive(e)+`%`,this.timeLabel=e=>`${this.fmt(e/1e3,0)} s`,this.labelThroughput=e=>this.t().chartLabel(this.t().chartThroughput,e),this.labelP95=e=>this.t().chartLabel(this.t().chartP95,e),this.labelErrors=e=>this.t().chartLabel(this.t().chartErrors,e),this.throughputSeries=gw(()=>this.series().map(e=>e.throughput)),this.p95Series=gw(()=>this.series().map(e=>e.p95)),this.errorSeries=gw(()=>this.series().map(e=>e.errorRate*100)),D$1(Ce).onDestroy(()=>this.stop()),this.build()}build(){this.sim=new oe(this.scenario(),this.settings()),Object.assign(this.sim.features,this.features()),this.started.set(!1),this.dots.set([]),this.refresh()}toggle(){this.running()?this.stop():this.play()}play(){this.running()||typeof requestAnimationFrame>`u`||(this.running.set(!0),this.started.set(!0),this.lastFrame=performance.now(),this.raf=requestAnimationFrame(e=>this.frame(e)))}stop(){this.running.set(!1),this.raf&&typeof cancelAnimationFrame<`u`&&cancelAnimationFrame(this.raf),this.raf=0}reset(){this.stop(),this.build()}frame(e){let n=Math.min(Jt,Math.max(0,e-this.lastFrame));this.lastFrame=e,this.sim.advance(n*this.speed()),this.reducedMotion||this.dots.set(this.sim.dots()),e-this.lastRefresh>=Yt&&(this.lastRefresh=e,this.refresh()),this.running()&&(this.raf=requestAnimationFrame(a=>this.frame(a)))}refresh(){let e=this.sim,n=this.t(),a=e.metrics();this.metrics.set(a),this.clock.set(e.now),this.series.set([...e.series]),this.events.set([...e.events]);let o=a.backlog;this.nodes.set(this.scenario().nodes.map(p=>{let f=e.stationView(p.id),g=``,C=null;return p.kind===`client`?g=n.perSecond(this.fmt(this.settings().rps,0)):p.mirrorQueueOf?(g=n.messages(o),C=Math.min(1,o/200)):p.kind===`cache`&&a.cacheHitRatio!==null?(g=n.hit(Math.round(a.cacheHitRatio*100)),C=f?.utilization??0):f&&(g=`${n.util(Math.round(f.utilization*100))} \xB7 ${n.queueShort(f.queue)}`,C=f.utilization),{id:p.id,kind:p.kind,kindLabel:n.kinds[p.kind],label:this.i18n.t(p.label),x:p.x,y:p.y,view:f,status:g,load:C}}));let d=e.stationView(this.scenario().focus);this.canKill.set(!!d?.instances.some(p=>p.alive&&!p.draining)),this.canRecover.set(!!d?.instances.some(p=>!p.alive))}selectScenario(e){this.scenarioId.set(e),this.storage.write(re,`scenario`,e),this.settings.set(he(this.scenario()));let n=this.running();this.reset(),n&&this.play()}setSpeed(e){let n=Number(e);be.includes(n)&&(this.speed.set(n),this.storage.write(re,`speed`,n))}set(e,n,a=1,o=!1){let d=Number(n.target.value);Number.isFinite(d)&&(this.settings.update(p=>F$1(E({},p),{[e]:d/a})),this.sim.apply(this.settings(),{log:o}),this.refresh())}setLb(e){ge.includes(e)&&(this.settings.update(n=>F$1(E({},n),{lb:e})),this.sim.apply(this.settings(),{log:!0}),this.refresh())}setFeature(e,n){this.features.update(a=>F$1(E({},a),{[e]:n})),this.sim.features[e]=n,this.refresh()}kill(){this.sim.killInstance(),this.refresh()}recover(){this.sim.recoverInstance(),this.refresh()}nodeName(e){let n=this.scenario().nodes.find(a=>a.id===e);return n?this.i18n.t(n.label):e}fmt(e,n=1){return Number.isFinite(e)?e.toLocaleString(this.i18n.lang()===`en`?`en-US`:`pt-BR`,{maximumFractionDigits:n,minimumFractionDigits:n}):this.t().none}ms(e){return Number.isFinite(e)?`${this.fmt(e,0)} ms`:this.t().none}pct(e){return`${this.fmt(e*100,1)}%`}adaptive(e){return this.fmt(e,Math.abs(e)<10&&e%1!==0?1:0)}instancesCell(e){let n=e.instances.filter(o=>o.alive&&!o.draining&&!o.warming).length,a=e.instances.filter(o=>o.warming).length;return this.t().instancesCell(n,e.instances.length,a)}successRate(e){let n=Z.reduce((a,o)=>a+e.window[o],0);return n?this.pct((e.window.ok+e.window.fallback)/n):this.t().none}static{this.ɵfac=function(n){return new(n||i)}}static{this.ɵcmp=lI({type:i,selectors:[[`app-architecture-lab`]],decls:147,vars:77,consts:[[`lab`,`architecture`,3,`guide`,`code`,`snippets`],[`role`,`note`,1,`al-banner`],[`aria-labelledby`,`al-scenario-title`,1,`lab-panel`,`al-intro`],[1,`lab-field`],[3,`change`],[3,`value`,`selected`],[`id`,`al-scenario-title`,1,`lab-h`],[1,`al-text`],[1,`lab-h`],[1,`al-lessons`],[1,`lab-layout`],[1,`lab-panel`],[1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`lab-field`,`al-inline`],[1,`al-clock`],[1,`lab-note`],[3,`nodes`,`edges`,`dots`,`breaker`,`label`],[1,`al-legend`],[1,`al-sw`,`al-request`],[1,`al-sw`,`al-ok`],[1,`al-sw`,`al-error`],[1,`al-det`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`],[1,`lab-table`],[`scope`,`col`],[`role`,`log`,`aria-live`,`polite`,`tabindex`,`0`,1,`al-log`],[1,`lab-panel`,`al-side`],[`type`,`range`,`min`,`1`,`max`,`300`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`1000`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`0`,`max`,`100`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`8`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`1`,`max`,`50`,`step`,`1`,3,`input`,`change`,`value`],[`type`,`range`,`min`,`0`,`step`,`1`,3,`input`,`change`,`max`,`value`],[`type`,`range`,`min`,`200`,`max`,`10000`,`step`,`100`,3,`input`,`change`,`value`],[1,`al-fs`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[1,`al-sw`,`al-async`],[1,`al-sw`,`al-fallback`],[`scope`,`row`],[1,`al-tiles`],[1,`al-outcomes`],[3,`class`],[1,`al-charts`],[3,`title`,`times`,`values`,`format`,`timeLabel`,`summaryLabel`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`,`al-data`],[`type`,`checkbox`,3,`change`,`checked`]],template:function(n,a){if(n&1&&(Ih(0)(1)(2)(3),Ei(4,`app-lab-page`,0)(5,`p`,1)(6,`strong`),YD(7,`⚠`),jc(),YD(8),jc(),Ei(9,`section`,2)(10,`label`,3),YD(11),Ei(12,`select`,4),zp(`change`,function(d){return a.selectScenario(d.target.value)}),cD(13,wt,2,4,`option`,5,Je),jc()(),Ei(15,`h2`,6),YD(16),jc(),Ei(17,`p`,7),YD(18),jc(),Ei(19,`h3`,8),YD(20),jc(),Ei(21,`ul`,9),cD(22,Ct,2,1,`li`,null,sD),jc()(),Ei(24,`div`,10)(25,`section`,11)(26,`div`,12)(27,`button`,13),zp(`click`,function(){return a.toggle()}),YD(28),jc(),Ei(29,`button`,14),zp(`click`,function(){return a.reset()}),YD(30),jc(),Ei(31,`label`,15),YD(32),Ei(33,`select`,4),zp(`change`,function(d){return a.setSpeed(d.target.value)}),cD(34,St,2,3,`option`,5,aD),jc()(),Ei(36,`span`,16),YD(37),jc()(),rD(38,Mt,2,1,`p`,17),Bp(39,`app-arch-diagram`,18),Ei(40,`ul`,19)(41,`li`),Bp(42,`i`,20),YD(43),jc(),rD(44,qt,3,1,`li`),Ei(45,`li`),Bp(46,`i`,21),YD(47),jc(),rD(48,Tt,3,1,`li`),Ei(49,`li`),Bp(50,`i`,22),YD(51),jc()(),rD(52,Pt,2,1,`p`,17),Ei(53,`details`,23)(54,`summary`),YD(55),jc(),Ei(56,`div`,24)(57,`table`,25)(58,`thead`)(59,`tr`)(60,`th`,26),YD(61),jc(),Ei(62,`th`,26),YD(63),jc(),Ei(64,`th`,26),YD(65),jc(),Ei(66,`th`,26),YD(67),jc(),Ei(68,`th`,26),YD(69),jc(),Ei(70,`th`,26),YD(71),jc()()(),Ei(72,`tbody`),cD(73,Ot,1,1,null,null,Je),jc()()()(),Ei(75,`h2`,8),YD(76),jc(),rD(77,zt,46,20),Ei(78,`h3`,8),YD(79),jc(),rD(80,$t,24,25)(81,jt,2,1,`p`,17),Ei(82,`h3`,8),YD(83),jc(),Ei(84,`div`,27),rD(85,Vt,3,0,`ol`)(86,Ht,2,1,`p`,17),jc()(),Ei(87,`aside`,28)(88,`h2`,8),YD(89),jc(),Ei(90,`p`,17),YD(91),jc(),Ei(92,`label`,3)(93,`span`),YD(94),Ei(95,`output`),YD(96),jc()(),Ei(97,`input`,29),zp(`input`,function(d){return a.set(`rps`,d)})(`change`,function(d){return a.set(`rps`,d,1,!0)}),jc()(),Ei(98,`label`,3)(99,`span`),YD(100),Ei(101,`output`),YD(102),jc()(),Ei(103,`input`,30),zp(`input`,function(d){return a.set(`latency`,d)})(`change`,function(d){return a.set(`latency`,d,1,!0)}),jc()(),Ei(104,`label`,3)(105,`span`),YD(106),Ei(107,`output`),YD(108),jc()(),Ei(109,`input`,31),zp(`input`,function(d){return a.set(`failure`,d,100)})(`change`,function(d){return a.set(`failure`,d,100,!0)}),jc()(),Ei(110,`label`,3)(111,`span`),YD(112),Ei(113,`output`),YD(114),jc()(),Ei(115,`input`,32),zp(`input`,function(d){return a.set(`instances`,d)})(`change`,function(d){return a.set(`instances`,d,1,!0)}),jc()(),Ei(116,`label`,3)(117,`span`),YD(118),Ei(119,`output`),YD(120),jc()(),Ei(121,`input`,33),zp(`input`,function(d){return a.set(`capacity`,d)})(`change`,function(d){return a.set(`capacity`,d,1,!0)}),jc()(),Ei(122,`label`,3)(123,`span`),YD(124),Ei(125,`output`),YD(126),jc()(),Ei(127,`input`,34),zp(`input`,function(d){return a.set(`queueSize`,d)})(`change`,function(d){return a.set(`queueSize`,d,1,!0)}),jc()(),Ei(128,`label`,3)(129,`span`),YD(130),Ei(131,`output`),YD(132),jc()(),Ei(133,`input`,35),zp(`input`,function(d){return a.set(`timeout`,d)})(`change`,function(d){return a.set(`timeout`,d,1,!0)}),jc()(),Ei(134,`label`,3),YD(135),Ei(136,`select`,4),zp(`change`,function(d){return a.setLb(d.target.value)}),cD(137,Gt,2,3,`option`,5,aD),jc()(),rD(139,Xt,6,4,`fieldset`,36),Ei(140,`fieldset`,36)(141,`legend`),YD(142),jc(),Ei(143,`button`,37),zp(`click`,function(){return a.kill()}),YD(144),jc(),Ei(145,`button`,37),zp(`click`,function(){return a.recover()}),YD(146),jc()()()()()),n&2){let o=ow(a.t());Hv();let d=ow(a.scenario());Hv();let p=ow(a.settings());Hv();let f=ow(a.metrics());Hv(),Hp(`guide`,a.guide)(`code`,a.code)(`snippets`,a.snippets),Hv(4),Uc(` `,o.banner),Hv(3),Uc(` `,o.scenario,` `),Hv(2),lD(a.scenarios),Hv(3),fh(a.i18n.t(d.name)),Hv(2),fh(a.i18n.t(d.summary)),Hv(2),fh(o.lessonsTitle),Hv(2),lD(d.lessons),Hv(3),Vp(`aria-label`,o.diagram),Hv(3),fh(a.running()?o.pause:a.started()?o.resume:o.play),Hv(2),fh(o.reset),Hv(2),Uc(` `,o.speed,` `),Hv(2),lD(a.speeds),Hv(3),ph(``,o.clock(a.clock()),``,a.running()?``:` · `+o.paused),Hv(),iD(a.reducedMotion?38:-1),Hv(),Hp(`nodes`,a.nodes())(`edges`,a.edges())(`dots`,a.dots())(`breaker`,a.breakerBadge())(`label`,o.diagramLabel(a.i18n.t(d.name),d.nodes.length)),Hv(),Vp(`aria-label`,o.legendTitle),Hv(3),fh(o.legend.request),Hv(),iD(d.asyncPlans?44:-1),Hv(3),fh(o.legend.ok),Hv(),iD(d.breaker?48:-1),Hv(3),fh(o.legend.error),Hv(),iD(a.multiInstance()?52:-1),Hv(3),fh(o.tableTitle),Hv(),Vp(`aria-label`,o.tableTitle),Hv(5),fh(o.colComponent),Hv(2),fh(o.colInstances),Hv(2),fh(o.colUtil),Hv(2),fh(o.colBusy),Hv(2),fh(o.colQueue),Hv(2),fh(o.colServed),Hv(2),lD(a.nodes()),Hv(3),fh(o.dashboard),Hv(),iD(f?77:-1),Hv(2),fh(o.charts),Hv(),iD(a.series().length>=2?80:81),Hv(3),fh(o.log),Hv(),Vp(`aria-label`,o.log),Hv(),iD(a.events().length?85:86),Hv(4),fh(o.settings),Hv(2),fh(o.focusOf(a.focusName())),Hv(3),Uc(``,o.rps,`: `),Hv(2),fh(p.rps),Hv(),Hp(`value`,p.rps),Hv(3),Uc(``,o.latency,`: `),Hv(2),fh(p.latency),Hv(),Hp(`value`,p.latency),Hv(3),Uc(``,o.failure,`: `),Hv(2),fh(a.fmt(p.failure*100,0)),Hv(),Hp(`value`,p.failure*100),Hv(3),Uc(``,o.instances,`: `),Hv(2),fh(p.instances),Hv(),Hp(`value`,p.instances),Hv(3),Uc(``,o.capacity,`: `),Hv(2),fh(p.capacity),Hv(),Hp(`value`,p.capacity),Hv(3),Uc(``,o.queueSize,`: `),Hv(2),fh(p.queueSize),Hv(),Hp(`max`,p.queueSize>500?5e3:500)(`value`,p.queueSize),Hv(3),Uc(``,o.timeout,`: `),Hv(2),fh(p.timeout),Hv(),Hp(`value`,p.timeout),Hv(2),Uc(` `,o.lb,` `),Hv(2),lD(a.strategies),Hv(2),iD(d.breaker||d.retry||d.autoscale?139:-1),Hv(3),fh(o.actions),Hv(),Hp(`disabled`,!a.canKill()),Hv(),fh(o.kill),Hv(),Hp(`disabled`,!a.canRecover()),Hv(),fh(o.recover)}},dependencies:[_e,Ue,ze],styles:[`.al-banner[_ngcontent-%COMP%]{margin:0 0 16px;padding:12px 16px;border:1px solid var(--%NS%warning);border-left-width:5px;border-radius:var(--%NS%radius);background:var(--%NS%warning-soft);color:var(--%NS%heading);font-size:.92rem}.al-intro[_ngcontent-%COMP%]{margin-bottom:20px}.al-intro[_ngcontent-%COMP%]   .lab-field[_ngcontent-%COMP%]{max-width:28rem}.al-intro[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{margin:0}.al-text[_ngcontent-%COMP%]{margin:0;font-size:.95rem;line-height:1.55}.al-lessons[_ngcontent-%COMP%]{margin:0;padding-left:20px;font-size:.9rem;line-height:1.5}.al-inline[_ngcontent-%COMP%]{display:flex;flex-direction:row;align-items:center;gap:8px}.al-clock[_ngcontent-%COMP%]{font:.8rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.al-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:.8rem;color:var(--%NS%text-soft)}.al-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.al-sw[_ngcontent-%COMP%]{width:10px;height:10px;border-radius:50%}.al-request[_ngcontent-%COMP%]{background:#2563eb}.al-async[_ngcontent-%COMP%]{background:#d97706}.al-ok[_ngcontent-%COMP%]{background:#16a34a}.al-fallback[_ngcontent-%COMP%]{background:#ca8a04}.al-error[_ngcontent-%COMP%]{background:#dc2626}.al-det[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:8px 12px}.al-det[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading);cursor:pointer}.al-det[_ngcontent-%COMP%] > *[_ngcontent-%COMP%] + *[_ngcontent-%COMP%]{margin-top:8px}.al-data[_ngcontent-%COMP%]{max-height:18rem}.al-tiles[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:0}.al-tiles[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{padding:8px 10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);background:var(--%NS%surface-2)}.al-tiles[_ngcontent-%COMP%]   dt[_ngcontent-%COMP%]{font-size:.72rem;color:var(--%NS%text-soft)}.al-tiles[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:700 1rem var(--%NS%font-mono);color:var(--%NS%heading)}.al-cb-open[_ngcontent-%COMP%]{color:var(--%NS%danger)!important}.al-cb-half-open[_ngcontent-%COMP%]{color:var(--%NS%warning)!important}.al-cb-closed[_ngcontent-%COMP%]{color:var(--%NS%success)!important}.al-outcomes[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;font-size:.82rem}.al-outcomes[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;gap:6px;padding:4px 10px;border:1px solid var(--%NS%border);border-left:4px solid var(--%NS%border-strong);border-radius:6px}.al-o-ok[_ngcontent-%COMP%]{border-left-color:#16a34a!important}.al-o-fallback[_ngcontent-%COMP%]{border-left-color:#ca8a04!important}.al-o-error[_ngcontent-%COMP%], .al-o-timeout[_ngcontent-%COMP%], .al-o-rejected[_ngcontent-%COMP%]{border-left-color:#dc2626!important}.al-charts[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.al-log[_ngcontent-%COMP%]{max-height:14rem;overflow:auto;border-radius:var(--%NS%radius)}.al-log[_ngcontent-%COMP%]:focus-visible, .lab-scroll[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.al-log[_ngcontent-%COMP%]   ol[_ngcontent-%COMP%]{display:grid;gap:4px;margin:0;padding:0;list-style:none;font:.78rem/1.45 var(--%NS%font-mono)}.al-log[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.al-side[_ngcontent-%COMP%]   input[type=range][_ngcontent-%COMP%]{width:100%;accent-color:var(--%NS%accent)}.al-side[_ngcontent-%COMP%]   output[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono);font-weight:700;color:var(--%NS%heading)}.al-fs[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:10px 12px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius)}.al-fs[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{float:none;width:auto;margin:0;padding:0 4px;font-size:.95rem;font-weight:600;color:var(--%NS%heading)}.al-fs[_ngcontent-%COMP%]   label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;font-size:.88rem}.al-fs[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}`]})}}return i})();export{Nn as ArchitectureLabComponent};