import{c as K$1,n as E$1,r as F}from"./chunk-DOsPjs8E.js";import{$ as Op,A as Hp,B as Kl,D as GI,Et as Wp,It as ZE,Kn as uD,L as JD,Ln as rD,Lt as ZI,M as I,N as IP,Nt as Yp,On as oh,Pn as qI,R as Jl,V as Lp,Vt as _D,Xt as ch,Zn as uu,_n as kp,_r as yp,a as Ac,at as QI,ct as Rc,et as PD,h as Cv,ir as wP,mn as ih,o as BD,rt as Pp,sn as fi,t as $D,tn as eD,u as Bp,ur as xc,ut as Sc,w as Fo,yn as lu,yr as zI,yt as UI,zt as Zp}from"./chunk-BSGbicUe.js";import"./main-Y7JUT75M.js";import{t as y}from"./chunk-jBW4pabJ.js";import{a as k,n as D,r as M}from"./chunk-Bvpcw5UM.js";import{a as o,c as dt$1,l as mt$1,s as bt$1}from"./chunk-CRjpGQDq.js";import{i as k$1,n as P$1,t as H}from"./chunk-By0P7CDK.js";var ie=(n,o)=>o.label;var St=(n,o)=>o.text;function kt(n,o){if(n&1&&(xc(0,`li`),lu(),xc(1,`svg`,4),Pp(2,`line`,5),Ac(),PD(3),Ac()),n&2){let e=o.$implicit;Cv(2),_D(`ec-s`+e.slot),Op(`stroke-dasharray`,e.dashed?`4 3`:null),Cv(),oh(e.label)}}function Mt(n,o){if(n&1&&(xc(0,`ul`,2),QI(1,kt,4,4,`li`,null,ie),Ac()),n&2){let e=rD();Cv(),ZI(e.series())}}function Tt(n,o){if(n&1&&(xc(0,`p`,3),PD(1),Ac()),n&2){let e=rD();Cv(),oh(e.emptyText())}}function Nt(n,o){if(n&1&&(lu(),Pp(0,`line`,15),xc(1,`text`,8),PD(2),Ac()),n&2){let e=o.$implicit,t=rD(2),i=$D(0);Op(`x1`,t.pad.left)(`x2`,t.width-t.pad.right)(`y1`,i.y(e))(`y2`,i.y(e)),Cv(),Op(`x`,t.pad.left-6)(`y`,i.y(e)+3),Cv(),oh(t.formatValue(e))}}function Et(n,o){if(n&1&&(lu(),Pp(0,`path`)(1,`circle`,16)),n&2){let e=o.$implicit,t=rD(2),i=$D(0);_D(`ec-line ec-s`+e.slot),Op(`d`,t.path(e.values))(`stroke-dasharray`,e.dashed?`5 4`:null);let r=e.values.length-1;Cv(),_D(`ec-dot ec-f`+e.slot),Op(`cx`,i.x(r))(`cy`,i.y(e.values[r]))}}function At(n,o){if(n&1&&(lu(),xc(0,`text`,9),PD(1),Ac()),n&2){let e=o.$implicit,t=rD(2);Op(`x`,t.width-t.pad.right+6)(`y`,e.y+3),Cv(),oh(e.text)}}function Ot(n,o){if(n&1&&(lu(),Pp(0,`circle`,19)),n&2){let e=o.$implicit;rD(2);let t=$D(11);rD();let i=$D(0);_D(`ec-dot ec-f`+e.slot),Op(`cx`,i.x(t))(`cy`,i.y(e.values[t]))}}function Ft(n,o){if(n&1&&(lu(),Pp(0,`line`,17),QI(1,Ot,1,4,`:svg:circle`,18,ie)),n&2){rD();let e=$D(11),t=rD(),i=$D(0);Op(`x1`,i.x(e))(`x2`,i.x(e))(`y1`,t.pad.top)(`y2`,t.height-t.pad.bottom),Cv(),ZI(t.series())}}function It(n,o){if(n&1&&(xc(0,`span`),lu(),xc(1,`svg`,20),Pp(2,`line`,21),Ac(),uu(),xc(3,`strong`),PD(4),Ac(),PD(5),Ac()),n&2){let e=o.$implicit;rD(2);let t=$D(11),i=rD();Cv(2),_D(`ec-s`+e.slot),Cv(2),oh(i.formatValue(e.values[t])),Cv(),Rc(` `,e.label)}}function Pt(n,o){if(n&1&&(xc(0,`span`),PD(1),Ac(),QI(2,It,6,4,`span`,null,ie)),n&2){rD();let e=$D(11),t=rD();Cv(),ih(``,t.xLabel(),` `,t.labels()[e]),Cv(),ZI(t.series())}}function Lt(n,o){if(n&1&&(xc(0,`span`,11),PD(1),Ac()),n&2){let e=rD(2);Cv(),oh(e.hint())}}function Dt(n,o){if(n&1&&(xc(0,`th`,14),PD(1),Ac()),n&2){let e=o.$implicit;Cv(),oh(e.label)}}function Rt(n,o){if(n&1&&(xc(0,`td`),PD(1),Ac()),n&2){let e=o.$implicit,t=rD().$index,i=rD(2);Cv(),oh(i.formatValue(e.values[t]))}}function Vt(n,o){if(n&1&&(xc(0,`tr`)(1,`th`,22),PD(2),Ac(),QI(3,Rt,2,1,`td`,null,ie),Ac()),n&2){let e=o.$implicit,t=rD(2);Cv(2),oh(e),Cv(),ZI(t.series())}}function Gt(n,o){if(n&1){let e=eD();lu(),xc(0,`svg`,6),Bp(`pointermove`,function(i){Kl(e);let r=rD();return Jl(r.pointer(i))})(`pointerleave`,function(){Kl(e);let i=rD();return Jl(i.hover.set(null))})(`keydown`,function(i){Kl(e);let r=rD();return Jl(r.key(i))})(`blur`,function(){Kl(e);let i=rD();return Jl(i.hover.set(null))}),QI(1,Nt,3,7,null,null,zI),xc(3,`text`,7),PD(4),Ac(),xc(5,`text`,8),PD(6),Ac(),QI(7,Et,2,8,null,null,ie),QI(9,At,2,3,`:svg:text`,9,St),ch(11),UI(12,Ft,3,4),Ac(),uu(),xc(13,`p`,10),UI(14,Pt,4,2)(15,Lt,2,1,`span`,11),Ac(),xc(16,`details`,12)(17,`summary`),PD(18),Ac(),xc(19,`div`,13)(20,`table`)(21,`thead`)(22,`tr`)(23,`th`,14),PD(24),Ac(),QI(25,Dt,2,1,`th`,14,ie),Ac()(),xc(27,`tbody`),QI(28,Vt,5,1,`tr`,null,GI),Ac()()()()}if(n&2){let e=rD(),t=$D(0);Op(`viewBox`,`0 0 `+e.width+` `+e.height)(`aria-label`,e.summary()),Cv(),ZI(t.ticks),Cv(2),Op(`x`,e.pad.left)(`y`,e.height-6),Cv(),ih(``,e.xLabel(),` `,e.first()),Cv(),Op(`x`,e.width-e.pad.right)(`y`,e.height-6),Cv(),oh(e.last()),Cv(),ZI(e.series()),Cv(2),ZI(e.endLabels()),Cv(2);let i=BD(e.hover());Cv(),qI(i!==null?12:-1),Cv(2),qI(i!==null?14:15),Cv(4),oh(e.tableLabel()),Cv(),Op(`aria-label`,e.title()),Cv(5),oh(e.xLabel()),Cv(),ZI(e.series()),Cv(3),ZI(e.labels())}}var he=340;var Ze=170;var X={left:44,right:64,top:12,bottom:26};function Bt(n){if(n<=0)return 1;let o=Math.pow(10,Math.floor(Math.log10(n)));for(let e of[1,2,5,10])if(e*o>=n)return e*o;return 10*o}var ge=n=>Math.abs(n)>=100?Math.round(n).toString():n.toFixed(Math.abs(n)>=10?1:2);var tt=(()=>{class n{constructor(){this.title=IP.required(),this.series=IP.required(),this.labels=IP.required(),this.xLabel=IP(``),this.emptyText=IP(``),this.tableLabel=IP(``),this.hint=IP(``),this.width=he,this.height=Ze,this.pad=X,this.hover=Fo(null),this.count=JD(()=>this.labels().length),this.first=JD(()=>this.labels()[0]??``),this.last=JD(()=>this.labels()[this.count()-1]??``),this.scales=JD(()=>{let e=this.count(),t=Bt(Math.max(0,...this.series().flatMap(s=>s.values))),i=he-X.left-X.right,r=Ze-X.top-X.bottom;return{max:t,ticks:[0,t/2,t],x:s=>X.left+(e<=1?i/2:s/(e-1)*i),y:s=>X.top+r-Math.max(0,s)/t*r}}),this.endLabels=JD(()=>{let e=this.scales(),t=this.count()-1,i=this.series().length===1,r=this.series().map(s=>({text:i?ge(s.values[t]):`${ge(s.values[t])} ${s.label}`,y:e.y(s.values[t])}));r.sort((s,m)=>s.y-m.y);for(let s=1;s<r.length;s++)r[s].y-r[s-1].y<11&&(r[s].y=r[s-1].y+11);return r}),this.summary=JD(()=>{let e=this.count()-1,t=this.series().map(i=>`${i.label}: ${ge(i.values[e])}`);return`${this.title()}. ${this.xLabel()} ${this.first()}\u2013${this.last()}. ${t.join(`; `)}.`})}formatValue(e){return ge(e)}path(e){let t=this.scales();return e.map((i,r)=>`${r?`L`:`M`}${t.x(r).toFixed(1)},${t.y(i).toFixed(1)}`).join(``)}pointer(e){let i=e.currentTarget.getBoundingClientRect(),r=(e.clientX-i.left)/i.width*he,s=this.count(),m=(r-X.left)/(he-X.left-X.right);this.hover.set(Math.max(0,Math.min(s-1,Math.round(m*(s-1)))))}key(e){let t=this.count(),i=this.hover()??t-1,r={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:t-1};e.key in r&&(e.preventDefault(),this.hover.set(Math.max(0,Math.min(t-1,r[e.key]))))}static{this.ɵfac=function(t){return new(t||n)}}static{this.ɵcmp=ZE({type:n,selectors:[[`app-evolution-chart`]],inputs:{title:[1,`title`],series:[1,`series`],labels:[1,`labels`],xLabel:[1,`xLabel`],emptyText:[1,`emptyText`],tableLabel:[1,`tableLabel`],hint:[1,`hint`]},decls:7,vars:4,consts:[[1,`ec`],[1,`ec-title`],[1,`ec-legend`],[1,`ec-empty`],[`width`,`18`,`height`,`6`,`aria-hidden`,`true`],[`x1`,`0`,`y1`,`3`,`x2`,`18`,`y2`,`3`],[`role`,`img`,`tabindex`,`0`,1,`ec-plot`,3,`pointermove`,`pointerleave`,`keydown`,`blur`],[1,`ec-axis`],[`text-anchor`,`end`,1,`ec-axis`],[1,`ec-end`],[`aria-live`,`polite`,1,`ec-readout`],[1,`ec-hint`],[1,`ec-table`],[`tabindex`,`0`,`role`,`region`,1,`ec-table-wrap`],[`scope`,`col`],[1,`ec-grid`],[`r`,`3`],[1,`ec-cross`],[`r`,`4`,3,`class`],[`r`,`4`],[`width`,`12`,`height`,`4`,`aria-hidden`,`true`],[`x1`,`0`,`y1`,`2`,`x2`,`12`,`y2`,`2`],[`scope`,`row`]],template:function(t,i){t&1&&(ch(0),xc(1,`figure`,0)(2,`figcaption`,1),PD(3),Ac(),UI(4,Mt,3,0,`ul`,2),UI(5,Tt,2,1,`p`,3)(6,Gt,30,15),Ac()),t&2&&(BD(i.scales()),Cv(3),oh(i.title()),Cv(),qI(i.series().length>1?4:-1),Cv(),qI(i.count()===0?5:6))},styles:[`.ec[_ngcontent-%COMP%]{--%NS%s1: #257de0;--%NS%s2: #f47230;display:grid;gap:6px;margin:0;min-width:0}[data-bs-theme="dark"][_nghost-%COMP%]   .ec[_ngcontent-%COMP%], [data-bs-theme="dark"]   [_nghost-%COMP%]   .ec[_ngcontent-%COMP%]{--%NS%s1: #338ced;--%NS%s2: #e76624}.ec-title[_ngcontent-%COMP%]{font:600 .8rem var(--%NS%font-mono);letter-spacing:.04em;text-transform:uppercase;color:var(--%NS%heading)}.ec-legend[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0;padding:0;list-style:none;font-size:.8rem;color:var(--%NS%text)}.ec-legend[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:6px}.ec-plot[_ngcontent-%COMP%]{width:100%;height:auto;overflow:visible;border-radius:var(--%NS%radius-sm);touch-action:pan-y}.ec-plot[_ngcontent-%COMP%]:focus-visible{outline:2px solid var(--%NS%accent);outline-offset:2px}.ec-grid[_ngcontent-%COMP%]{stroke:var(--%NS%border);stroke-width:1}.ec-axis[_ngcontent-%COMP%], .ec-end[_ngcontent-%COMP%]{font:500 9px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.ec-end[_ngcontent-%COMP%]{fill:var(--%NS%heading)}.ec-line[_ngcontent-%COMP%]{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ec-s1[_ngcontent-%COMP%]{stroke:var(--%NS%s1);stroke-width:2}.ec-s2[_ngcontent-%COMP%]{stroke:var(--%NS%s2);stroke-width:2}.ec-f1[_ngcontent-%COMP%]{fill:var(--%NS%s1);stroke:var(--%NS%surface);stroke-width:2}.ec-f2[_ngcontent-%COMP%]{fill:var(--%NS%s2);stroke:var(--%NS%surface);stroke-width:2}.ec-cross[_ngcontent-%COMP%]{stroke:var(--%NS%text-soft);stroke-width:1}.ec-readout[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:4px 12px;min-height:1.4em;margin:0;font-size:.8rem;color:var(--%NS%text-soft)}.ec-readout[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:4px}.ec-readout[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading);font-family:var(--%NS%font-mono)}.ec-empty[_ngcontent-%COMP%]{margin:0;padding:24px 8px;text-align:center;color:var(--%NS%text-soft);font-size:.85rem}.ec-table[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{cursor:pointer;font-size:.8rem;color:var(--%NS%accent)}.ec-table-wrap[_ngcontent-%COMP%]{max-height:200px;overflow:auto}.ec-table[_ngcontent-%COMP%]   table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;font:.78rem var(--%NS%font-mono)}.ec-table[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .ec-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:3px 6px;border-bottom:1px solid var(--%NS%border);text-align:right}`]})}}return n})();var fe=.016666666666666666;var A={width:360,height:560};var P={gravity:1500,flapVelocity:-420,maxFall:600,gliderX:90,radius:12,minFlapTicks:9};var E={width:60,spacing:220,gapStart:170,gapMin:120,gapShrink:1.5,speedStart:150,speedMax:230,speedStep:2,margin:60,maxShift:170};var z=[5,8,1];var Y=z[0]*z[1]+z[1]+z[1]*z[2]+z[2];var ve=.5;var ke=4;var nt={survivalPerSecond:1,distancePerPixel:.01,perObstacle:25,alignment:5};var Me={population:100,mutationRate:.1,mutationStrength:.5,elitism:.05,selection:`tournament`,tournamentSize:3,maxGenerations:100,generationObstacleLimit:60,generationSecondsLimit:120,seed:2026};var ce={population:{min:10,max:300,integer:!0},mutationRate:{min:0,max:1,integer:!1},mutationStrength:{min:0,max:2,integer:!1},elitism:{min:0,max:.5,integer:!1},tournamentSize:{min:2,max:10,integer:!0},maxGenerations:{min:0,max:1e3,integer:!0},generationObstacleLimit:{min:1,max:500,integer:!0},generationSecondsLimit:{min:5,max:600,integer:!0},seed:{min:0,max:4294967295,integer:!0}};var xe=[`seed`];function pe(n){if(typeof n!=`object`||n===null)return!1;let o=n;return o.selection!==`tournament`&&o.selection!==`roulette`?!1:Object.keys(ce).every(e=>{let t=o[e],i=ce[e];return typeof t==`number`&&Number.isFinite(t)&&t>=i.min&&t<=i.max&&(!i.integer||Number.isInteger(t))})}var it=[1,2,5,10,20];function ot(n,o,e,t,i,r,s,m){for(let _=0;_<e;_++){let C=r[s+_],W=o+_*t;for(let R=0;R<t;R++)C+=n[W+R]*i[R];m[_]=C}return m}var Ht=n=>1/(1+Math.exp(-n)),[oe,q,be]=z,O={w1:0,b1:oe*q,w2:oe*q+q,b2:oe*q+q+q*be},$=class n{constructor(o){if(this.genome=o,this.hidden=new Float64Array(q),this.output=new Float64Array(be),o.length!==Y)throw new Error(`Genoma com ${o.length} par\xE2metros (esperado ${Y})`)}static random(o){let e=new Float64Array(Y),t=Math.sqrt(6/(oe+q)),i=Math.sqrt(6/(q+be));for(let r=O.w1;r<O.b1;r++)e[r]=(o()*2-1)*t;for(let r=O.w2;r<O.b2;r++)e[r]=(o()*2-1)*i;return new n(e)}forward(o){let e=this.genome;ot(e,O.w1,q,oe,o,e,O.b1,this.hidden);for(let t=0;t<q;t++)this.hidden[t]=Math.tanh(this.hidden[t]);return ot(e,O.w2,be,q,this.hidden,e,O.b2,this.output),this.output[0]=Ht(this.output[0]),this.output[0]}decide(o){return this.forward(o)>ve}clone(){return new n(new Float64Array(this.genome))}serialize(){let o=Array.from(this.genome);return{weights:[o.slice(O.w1,O.b1),o.slice(O.w2,O.b2)],biases:[o.slice(O.b1,O.w2),o.slice(O.b2)]}}static deserialize(o){let e=new Float64Array(Y);return e.set(o.weights[0],O.w1),e.set(o.biases[0],O.b1),e.set(o.weights[1],O.w2),e.set(o.biases[1],O.b2),new n(e)}},at=(n,o,e)=>n[O.w1+o*oe+e],rt=(n,o)=>n[O.w2+o];function zt(n,o){if(n&1&&(lu(),Pp(0,`line`)),n&2){let e=o.$implicit;_D(e.positive?`nv-pos`:`nv-neg`),Op(`x1`,e.x1)(`y1`,e.y1)(`x2`,e.x2)(`y2`,e.y2)(`stroke-width`,e.width)(`stroke-opacity`,e.opacity)}}function Wt(n,o){if(n&1&&(lu(),Pp(0,`circle`,11),xc(1,`text`,12),PD(2),Ac(),xc(3,`text`,5),PD(4),Ac()),n&2){let e=o.$implicit,t=o.$index,i=rD(),r=$D(0);Op(`cx`,i.columns[0])(`cy`,e)(`fill-opacity`,i.activity(r?.inputs?.[t])),Cv(),Op(`x`,i.columns[0]-18)(`y`,e+3),Cv(),oh(i.inputLabels()[t]),Cv(),Op(`x`,i.columns[0])(`y`,e+3),Cv(),oh(i.value(r?.inputs?.[t]))}}function Ut(n,o){if(n&1&&(lu(),Pp(0,`circle`,3)),n&2){let e=o.$implicit,t=o.$index,i=rD(),r=$D(0);Op(`cx`,i.columns[1])(`cy`,e)(`fill-opacity`,i.activity(r?.hidden?.[t]))}}var $t=340;var Te=250;var ue=[100,205,292];var st=n=>Array.from({length:n},(o,e)=>22+(Te-44)*(e+.5)/n);var lt=(()=>{class n{constructor(){this.snapshot=IP(null),this.inputLabels=IP.required(),this.outputLabel=IP.required(),this.positiveLabel=IP.required(),this.negativeLabel=IP.required(),this.description=IP.required(),this.width=$t,this.height=Te,this.columns=ue,this.inputRows=st(z[0]),this.hiddenRows=st(z[1]),this.outputRow=Te/2,this.flap=JD(()=>(this.snapshot()?.output??0)>ve),this.summary=JD(()=>{let e=this.snapshot();return e?`${this.description()} ${this.outputLabel()}: ${e.output.toFixed(2)}.`:this.description()}),this.edges=JD(()=>{let e=this.snapshot()?.genome;if(!e)return[];let t=[],i=(r,s,m,_,C)=>t.push({x1:r,y1:s,x2:m,y2:_,positive:C>=0,width:.5+Math.min(4,Math.abs(C)*1.5),opacity:.25+Math.min(.7,Math.abs(C)*.35)});return this.hiddenRows.forEach((r,s)=>{this.inputRows.forEach((m,_)=>i(ue[0],m,ue[1],r,at(e,s,_))),i(ue[1],r,ue[2],this.outputRow,rt(e,s))}),t},{equal:(e,t)=>e.length===t.length&&e.every((i,r)=>i.width===t[r].width&&i.positive===t[r].positive)})}activity(e){return e===void 0?.1:.12+Math.min(1,Math.abs(e))*.8}value(e){return e===void 0?``:e.toFixed(1)}static{this.ɵfac=function(t){return new(t||n)}}static{this.ɵcmp=ZE({type:n,selectors:[[`app-network-view`]],inputs:{snapshot:[1,`snapshot`],inputLabels:[1,`inputLabels`],outputLabel:[1,`outputLabel`],positiveLabel:[1,`positiveLabel`],negativeLabel:[1,`negativeLabel`],description:[1,`description`]},decls:23,vars:16,consts:[[1,`nv`],[`role`,`img`],[3,`class`],[`r`,`9`,1,`nv-node`],[`r`,`16`],[`text-anchor`,`middle`,1,`nv-value`],[`text-anchor`,`middle`,1,`nv-label`,`nv-strong`],[1,`nv-legend`],[`width`,`16`,`height`,`4`,`aria-hidden`,`true`],[`x1`,`0`,`y1`,`2`,`x2`,`16`,`y2`,`2`,`stroke-width`,`2`,1,`nv-pos`],[`x1`,`0`,`y1`,`2`,`x2`,`16`,`y2`,`2`,`stroke-width`,`2`,1,`nv-neg`],[`r`,`11`,1,`nv-node`],[`text-anchor`,`end`,1,`nv-label`]],template:function(t,i){if(t&1&&(ch(0),xc(1,`figure`,0),lu(),xc(2,`svg`,1),QI(3,zt,1,8,`:svg:line`,2,GI),QI(5,Wt,5,9,null,null,GI),QI(7,Ut,1,3,`:svg:circle`,3,GI),Pp(9,`circle`,4),xc(10,`text`,5),PD(11),Ac(),xc(12,`text`,6),PD(13),Ac()(),uu(),xc(14,`figcaption`,7)(15,`span`),lu(),xc(16,`svg`,8),Pp(17,`line`,9),Ac(),PD(18),Ac(),uu(),xc(19,`span`),lu(),xc(20,`svg`,8),Pp(21,`line`,10),Ac(),PD(22),Ac()()()),t&2){let r=BD(i.snapshot());Cv(2),Op(`viewBox`,`0 0 `+i.width+` `+i.height)(`aria-label`,i.summary()),Cv(),ZI(i.edges()),Cv(2),ZI(i.inputRows),Cv(2),ZI(i.hiddenRows),Cv(2),_D(`nv-node nv-out`+(i.flap()?` nv-on`:``)),Op(`cx`,i.columns[2])(`cy`,i.outputRow)(`fill-opacity`,r?.2+r.output*.8:.1),Cv(),Op(`x`,i.columns[2])(`y`,i.outputRow+3),Cv(),oh(r?r.output.toFixed(2):`—`),Cv(),Op(`x`,i.columns[2])(`y`,i.outputRow+32),Cv(),oh(i.outputLabel()),Cv(5),oh(i.positiveLabel()),Cv(4),oh(i.negativeLabel())}},styles:[`.nv[_ngcontent-%COMP%]{--%NS%pos: #257de0;--%NS%neg: #ec4647;margin:0;display:grid;gap:4px}[data-bs-theme="dark"][_nghost-%COMP%]   .nv[_ngcontent-%COMP%], [data-bs-theme="dark"]   [_nghost-%COMP%]   .nv[_ngcontent-%COMP%]{--%NS%pos: #338ced;--%NS%neg: #eb6263}svg[_ngcontent-%COMP%]{width:100%;height:auto}.nv-pos[_ngcontent-%COMP%]{stroke:var(--%NS%pos)}.nv-neg[_ngcontent-%COMP%]{stroke:var(--%NS%neg)}.nv-node[_ngcontent-%COMP%]{fill:var(--%NS%accent);stroke:var(--%NS%border-strong);stroke-width:1.5}.nv-out.nv-on[_ngcontent-%COMP%]{stroke:var(--%NS%accent);stroke-width:3}.nv-label[_ngcontent-%COMP%]{font:500 9px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.nv-strong[_ngcontent-%COMP%]{fill:var(--%NS%heading);font-weight:700}.nv-value[_ngcontent-%COMP%]{font:600 7.5px var(--%NS%font-mono);fill:var(--%NS%heading)}.nv-legend[_ngcontent-%COMP%]{display:flex;gap:14px;font-size:.78rem;color:var(--%NS%text-soft)}.nv-legend[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{white-space:nowrap;display:inline-flex;align-items:center;gap:6px}`]})}}return n})();function dt(n,o){let e=nt,t=1-Math.min(1,n.gapError/A.height);return e.survivalPerSecond*(n.ticks/o)+e.distancePerPixel*n.distance+e.perObstacle*n.obstacles+e.alignment*t}function qt(n,o,e){let t=Math.floor(e()*n.length);for(let i=1;i<o;i++){let r=Math.floor(e()*n.length);n[r]>n[t]&&(t=r)}return t}function Yt(n,o){let e=0;for(let i of n)Number.isFinite(i)&&i>0&&(e+=i);if(e<=0)return Math.floor(o()*n.length);let t=o()*e;for(let i=0;i<n.length;i++){let r=n[i];if(!(!Number.isFinite(r)||r<=0)&&(t-=r,t<0))return i}for(let i=n.length-1;i>=0;i--)if(Number.isFinite(n[i])&&n[i]>0)return i;return n.length-1}function jt(n,o,e){let t=new Float64Array(n.length);for(let i=0;i<n.length;i++)t[i]=e()<.5?n[i]:o[i];return t}function Xt(n){let o=0;for(;o===0;)o=n();let e=n();return Math.sqrt(-2*Math.log(o))*Math.cos(2*Math.PI*e)}function Jt(n,o,e,t){for(let i=0;i<n.length;i++){if(t()>=o)continue;let r=n[i]+Xt(t)*e;n[i]=Number.isFinite(r)?Math.max(-ke,Math.min(ke,r)):0}return n}function ct(n,o,e,t,i=n.length){let r=o.map((C,W)=>W).sort((C,W)=>o[W]-o[C]||C-W),s=Math.min(i,Math.max(e.elitism>0?1:0,Math.round(i*e.elitism))),m=r.slice(0,s).map(C=>new Float64Array(n[C])),_=()=>e.selection===`tournament`?qt(o,e.tournamentSize,t):Yt(o,t);for(;m.length<i;){let C=jt(n[_()],n[_()],t);m.push(Jt(C,e.mutationRate,e.mutationStrength,t))}return m}function pt(n){let o=n.length;if(o<2)return 0;let e=0;for(let t=0;t<Y;t++){let i=0;for(let s of n)i+=s[t];i/=o;let r=0;for(let s of n)r+=(s[t]-i)**2;e+=Math.sqrt(r/o)}return e/Y}function Ne(n,o){let e=(n^Math.imul(o+1,2654435761))>>>0;return e=Math.imul(e^e>>>16,2246822507)>>>0,(e^e>>>13)>>>0}var _e=class{constructor(o){this.rng=o,this.obstacles=[],this.distance=0,this.passed=0,this.ticks=0,this.created=0,this.lastCenter=A.height/2,this.spawn(A.width+40)}get speed(){return Math.min(E.speedMax,E.speedStart+E.speedStep*this.passed)}get next(){let o=P.gliderX-P.radius;return this.obstacles.find(e=>e.x+E.width>=o)??this.obstacles[this.obstacles.length-1]}step(){let o=this.speed*fe;this.ticks++,this.distance+=o;for(let t of this.obstacles)t.x-=o,!t.passed&&t.x+E.width<P.gliderX-P.radius&&(t.passed=!0,this.passed++);for(;this.obstacles.length&&this.obstacles[0].x+E.width<-10;)this.obstacles.shift();let e=this.obstacles[this.obstacles.length-1];e.x<=A.width-E.spacing&&this.spawn(e.x+E.spacing)}spawn(o){let e=Math.max(E.gapMin,E.gapStart-E.gapShrink*this.created),t=E.margin+e/2,i=A.height-E.margin-e/2,r=Math.max(t,this.lastCenter-E.maxShift),s=Math.min(i,this.lastCenter+E.maxShift),m=r+this.rng.next()*(s-r);this.lastCenter=m,this.obstacles.push({x:o,gapTop:m-e/2,gapBottom:m+e/2,index:this.created++,passed:!1})}};function ut(n,o){let e=P.radius;if(o-e<0||o+e>A.height)return!0;let t=P.gliderX;for(let i of n.obstacles){if(i.x>t+e||i.x+E.width<t-e)continue;let s=t-Math.max(i.x,Math.min(t,i.x+E.width));if(o<i.gapTop+e){let m=o-Math.min(o,i.gapTop);if(s*s+m*m<e*e)return!0}if(o>i.gapBottom-e){let m=Math.max(o,i.gapBottom)-o;if(s*s+m*m<e*e)return!0}}return!1}function Ee(n,o,e,t){let i=n.next;return t[0]=o/A.height*2-1,t[1]=Math.max(-1,Math.min(1,e/P.maxFall)),t[2]=Math.max(0,Math.min(1,(i.x+E.width-P.gliderX)/A.width)),t[3]=(i.gapTop-o)/A.height,t[4]=(i.gapBottom-o)/A.height,t}function mt(n,o){let e=!1;return o&&n.cooldown<=0&&(n.vy=P.flapVelocity,n.cooldown=P.minFlapTicks,e=!0),n.vy=Math.min(P.maxFall,n.vy+P.gravity*fe),n.y+=n.vy*fe,n.cooldown>0&&n.cooldown--,e}var ee=class{constructor(o$1,e){this.count=o$1,this.inputs=new Float64Array(5),this.body={y:0,vy:0,cooldown:0},this.world=new _e(new o(e)),this.y=new Float64Array(o$1).fill(A.height/2),this.vy=new Float64Array(o$1),this.cooldown=new Float64Array(o$1),this.alive=new Uint8Array(o$1).fill(1),this.flapTick=new Int32Array(o$1).fill(-100),this.deathTicks=new Int32Array(o$1),this.deathDistance=new Float64Array(o$1),this.deathObstacles=new Int32Array(o$1),this.gapError=new Float64Array(o$1),this.aliveCount=o$1}step(o){let e=this.world;e.step();let t=this.body;for(let i=0;i<this.count;i++){if(!this.alive[i])continue;let r=o(i,Ee(e,this.y[i],this.vy[i],this.inputs));t.y=this.y[i],t.vy=this.vy[i],t.cooldown=this.cooldown[i],mt(t,r)&&(this.flapTick[i]=e.ticks),this.y[i]=t.y,this.vy[i]=t.vy,this.cooldown[i]=t.cooldown,ut(e,t.y)&&this.kill(i)}}kill(o){if(!this.alive[o])return;let e=this.world,t=e.next;this.alive[o]=0,this.aliveCount--,this.deathTicks[o]=e.ticks,this.deathDistance[o]=e.distance,this.deathObstacles[o]=e.passed,this.gapError[o]=Math.abs(this.y[o]-(t.gapTop+t.gapBottom)/2)}sensors(o,e=new Float64Array(5)){return Ee(this.world,this.y[o],this.vy[o],e)}};var Kt=n=>(n^1540483477)>>>0;var K=class{constructor(o$2,e){this.generation=1,this.history=[],this.best=null,this.done=!1,this.config=E$1({},o$2),this.rng=new o(Kt(o$2.seed)),this.random=()=>this.rng.next(),e?(this.config=E$1({},e.config),this.generation=e.generation,this.population=e.population.map(t=>Float64Array.from(t)),this.history=e.history.map(t=>E$1({},t)),this.best=e.best&&F(E$1({},e.best),{genome:[...e.best.genome]}),this.rng.state=e.rngState,this.done=e.done):this.population=Array.from({length:o$2.population},()=>$.random(this.random).genome),this.networks=this.population.map(t=>new $(t)),this.flock=new ee(this.population.length,Ne(this.config.seed,this.generation))}updateConfig(o){for(let e of xe)if(o[e]!==this.config[e])throw new Error(`${e} exige reiniciar o treino`);this.config=E$1({},o),this.config.maxGenerations>0&&this.generation>this.config.maxGenerations?this.done=!0:this.done&&(this.config.maxGenerations===0||this.generation<=this.config.maxGenerations)&&(this.done=!1)}get generationOver(){let{flock:o,config:e}=this;return o.aliveCount===0||o.world.passed>=e.generationObstacleLimit||o.world.ticks>=e.generationSecondsLimit*60}tick(){if(this.done)return null;let o=this.networks;return this.flock.step((e,t)=>o[e].decide(t)),this.generationOver?this.evolve():null}runGeneration(){if(this.done)return null;for(;;){let o=this.tick();if(o)return o}}get leader(){let o=this.flock.alive;for(let e=0;e<o.length;e++)if(o[e])return e;return 0}snapshot(){return{config:E$1({},this.config),generation:this.generation,population:this.population.map(o=>Array.from(o)),history:this.history.map(o=>E$1({},o)),best:this.best&&F(E$1({},this.best),{genome:[...this.best.genome]}),rngState:this.rng.state,done:this.done}}evolve(){let o=this.flock;for(let s=0;s<o.count;s++)o.kill(s);let e=[],t=0,i=0;for(let s=0;s<o.count;s++)e.push(dt({ticks:o.deathTicks[s],distance:o.deathDistance[s],obstacles:o.deathObstacles[s],gapError:o.gapError[s]},60)),i+=o.deathObstacles[s],e[s]>e[t]&&(t=s);let r={generation:this.generation,bestFitness:e[t],meanFitness:e.reduce((s,m)=>s+m,0)/e.length,bestScore:Math.max(...o.deathObstacles),meanObstacles:i/o.count,diversity:pt(this.population),ticks:o.world.ticks};return this.history.push(r),(!this.best||r.bestFitness>this.best.fitness)&&(this.best={genome:Array.from(this.population[t]),fitness:r.bestFitness,score:o.deathObstacles[t],generation:this.generation}),this.population=ct(this.population,e,this.config,this.random,this.config.population),this.networks=this.population.map(s=>new $(s)),this.generation++,this.config.maxGenerations>0&&this.generation>this.config.maxGenerations&&(this.done=!0),this.flock=new ee(this.population.length,Ne(this.config.seed,this.generation)),r}};var Ce=class{constructor(o){if(this.onMessage=o,this.worker=null,this.fallback=null,this.running=!1,!(typeof Worker>`u`))try{this.worker=new Worker(new URL(`worker-46DLIOSD.js`,import.meta.url),{type:`module`}),this.worker.onmessage=({data:e})=>this.receive(e),this.worker.onerror=()=>{this.worker?.terminate(),this.worker=null}}catch(e){this.worker=null}}get usesWorker(){return this.worker!==null}get active(){return this.running}start(o){this.running=!0,this.worker?this.post({type:`start`,snapshot:o}):(this.fallback=new K(o.config,o),this.timer=setTimeout(()=>this.fallbackLoop(),0))}stop(){if(this.running){if(this.worker)this.post({type:`stop`});else if(this.fallback){clearTimeout(this.timer);let o=this.fallback.snapshot();this.fallback=null,this.receive({type:`stopped`,snapshot:o})}}}destroy(){clearTimeout(this.timer),this.worker?.terminate(),this.worker=null,this.fallback=null,this.running=!1}post(o){this.worker?.postMessage(o)}receive(o){o.type!==`progress`&&(this.running=!1),this.onMessage(o)}fallbackLoop(){let o=this.fallback;if(!o)return;let e=o.runGeneration();if(e&&this.receive({type:`progress`,stats:e,snapshot:o.snapshot()}),!e||o.done){this.fallback=null,this.receive({type:`finished`,snapshot:o.snapshot()});return}this.timer=setTimeout(()=>this.fallbackLoop(),0)}};var ht={"pt-BR":{canvas:(n,o)=>`Tela do Voo Neural, modo ${n}. Portais ultrapassados: ${o}.`,mode:`Modo`,modes:{classic:`Clássico`,training:`Treinar IA`,demo:`Demonstração`},ready:{classic:`Pressione Iniciar, Espaço ou toque na tela para voar.`,training:`Pressione Iniciar para treinar uma população de redes neurais.`,demo:`Pressione Iniciar para ver a melhor rede voar.`},running:{classic:`Em voo`,training:`Treinando`,demo:`Demonstração em andamento`},classicOver:`O planador colidiu. Fim de voo!`,trainingDone:`Treino concluído: número máximo de gerações atingido.`,demoOver:n=>`A rede colidiu ap\xF3s ${n} portais.`,demoLimit:n=>`A rede chegou ao limite da demonstra\xE7\xE3o: ${n} portais.`,overMessage:n=>n===1?`Você passou por 1 portal.`:`Voc\xEA passou por ${n} portais.`,noNetwork:`Ainda não há rede treinada. Treine no modo “Treinar IA” ou importe um arquivo JSON no Modo Desenvolvedor.`,networkSource:`Rede em uso`,sources:{trained:`Melhor do treino atual`,saved:`Salva neste navegador`,imported:`Importada`},flap:`Impulsionar`,stats:{score:`Portais`,best:`Recorde`,generation:`Geração`,alive:`Vivos`,bestFitness:`Melhor aptidão`,bestScore:`Melhor (portais)`,humanBest:`Recorde humano`,aiBest:`Melhor da IA (demo)`,speed:`Velocidade`},devOn:`Ativar Modo Desenvolvedor`,devOff:`Desativar Modo Desenvolvedor`,devTitle:`Modo Desenvolvedor`,devIntro:`Rede neural, sensores e evolução medidos em tempo real neste navegador.`,training:`Treino`,step:`Avançar 1 tick`,nextGeneration:`Concluir geração`,restartTraining:`Reiniciar treino`,speed:`Velocidade da simulação`,accelerated:`Modo acelerado`,acceleratedOn:`Ativar modo acelerado`,acceleratedOff:`Voltar ao modo visual`,acceleratedMessage:n=>`Modo acelerado \xB7 gera\xE7\xE3o ${n}`,acceleratedNote:n=>n?`Gerações completas sem desenho, em um Web Worker: a interface continua responsiva.`:`Web Worker indisponível: as gerações rodam na thread principal, uma por vez.`,display:`Exibição`,showAll:`Mostrar todos os agentes`,sensors:`Mostrar sensores`,hitboxes:`Mostrar hitboxes`,agent:`Agente em destaque`,followBest:`Seguir o melhor vivo`,agentNumber:`Número do agente`,previous:`Anterior`,next:`Próximo`,leaderNote:`O melhor vivo é o primeiro sobrevivente na ordem da população, em que a elite da geração anterior vem primeiro.`,dead:`fora de voo`,network:`Rede neural ao vivo`,networkDescription:`Rede de 5 entradas, 8 neurônios ocultos com tanh e 1 saída com sigmoide.`,inputs:[`Altura`,`Vel. vertical`,`Dist. portal`,`Até o topo`,`Até a base`],output:`Impulsionar`,positive:`Peso positivo`,negative:`Peso negativo`,sensorsTitle:`Sensores (entradas normalizadas)`,charts:`Evolução`,chartFitness:`Aptidão por geração`,chartScore:`Portais por geração`,chartDiversity:`Diversidade genética`,bestSeries:`Melhor`,meanSeries:`Média`,diversitySeries:`Desvio-padrão médio dos genes`,generationAxis:`Geração`,chartEmpty:`Os gráficos aparecem ao fim da primeira geração.`,chartTable:`Ver dados em tabela`,chartHint:`Passe o mouse ou use as setas para ler os valores.`,diversityNote:`Diversidade = média, nos 57 genes, do desvio-padrão de cada gene na população.`,config:`Configuração do algoritmo genético`,configField:{population:`População`,mutationRate:`Taxa de mutação`,mutationStrength:`Intensidade da mutação`,elitism:`Elitismo (fração)`,selection:`Seleção`,tournamentSize:`Tamanho do torneio`,maxGenerations:`Máximo de gerações (0 = sem limite)`,generationObstacleLimit:`Limite de portais por geração`,generationSecondsLimit:`Limite de tempo por geração (s)`,seed:`Semente`},selection:{tournament:`Torneio`,roulette:`Roleta`},apply:`Aplicar configuração`,restoreDefaults:`Restaurar padrões`,applied:`Configuração aplicada: vale a partir da próxima geração.`,invalidConfig:`Há valores fora das faixas permitidas.`,restartNeeded:`Mudar a semente exige reiniciar o treino (o progresso atual será descartado).`,confirmRestart:`Reiniciar com a nova semente`,cancel:`Cancelar`,files:`Melhor rede`,bestInfo:(n,o,e)=>`Aptid\xE3o ${n.toFixed(1)} \xB7 ${o} portais \xB7 gera\xE7\xE3o ${e}`,noBest:`Nenhuma rede treinada ou carregada ainda.`,save:`Salvar no navegador`,load:`Carregar rede salva`,export:`Exportar JSON`,import:`Importar JSON`,saved:`Rede salva neste navegador.`,loaded:`Rede salva carregada para a demonstração.`,nothingSaved:`Não há rede salva neste navegador.`,imported:`Rede importada com sucesso. Use o modo Demonstração para vê-la voar.`,importError:{size:`Arquivo grande demais (limite de 100 KB).`,json:`O arquivo não é um JSON válido.`,format:`O arquivo não é uma rede do Voo Neural.`,version:`Versão do formato não suportada.`,architecture:`Arquitetura diferente de 5 → 8 → 1 (tanh, sigmoide).`,dimensions:`Quantidade de pesos ou vieses incorreta.`,values:`Há pesos inválidos (não numéricos, infinitos ou grandes demais).`,metadata:`Metadados ausentes ou inválidos (configuração, aptidão, geração, semente ou data).`},comparison:`Humano × IA`,comparisonText:(n,o)=>`Recorde humano: ${n} portais \xB7 melhor demonstra\xE7\xE3o da IA: ${o} portais.`},en:{canvas:(n,o)=>`Neural Flight screen, ${n} mode. Gates passed: ${o}.`,mode:`Mode`,modes:{classic:`Classic`,training:`Train AI`,demo:`Demo`},ready:{classic:`Press Start, Space or tap the screen to fly.`,training:`Press Start to train a population of neural networks.`,demo:`Press Start to watch the best network fly.`},running:{classic:`Flying`,training:`Training`,demo:`Demo running`},classicOver:`The glider crashed. Flight over!`,trainingDone:`Training complete: maximum number of generations reached.`,demoOver:n=>`The network crashed after ${n} gates.`,demoLimit:n=>`The network reached the demo limit: ${n} gates.`,overMessage:n=>n===1?`You passed 1 gate.`:`You passed ${n} gates.`,noNetwork:`There is no trained network yet. Train one in “Train AI” mode or import a JSON file in Developer Mode.`,networkSource:`Network in use`,sources:{trained:`Best from current training`,saved:`Saved in this browser`,imported:`Imported`},flap:`Boost`,stats:{score:`Gates`,best:`Best`,generation:`Generation`,alive:`Alive`,bestFitness:`Best fitness`,bestScore:`Best (gates)`,humanBest:`Human record`,aiBest:`AI best (demo)`,speed:`Speed`},devOn:`Turn on Developer Mode`,devOff:`Turn off Developer Mode`,devTitle:`Developer Mode`,devIntro:`Neural network, sensors and evolution measured in real time in this browser.`,training:`Training`,step:`Advance 1 tick`,nextGeneration:`Finish generation`,restartTraining:`Restart training`,speed:`Simulation speed`,accelerated:`Accelerated mode`,acceleratedOn:`Turn on accelerated mode`,acceleratedOff:`Back to visual mode`,acceleratedMessage:n=>`Accelerated mode \xB7 generation ${n}`,acceleratedNote:n=>n?`Full generations without drawing, in a Web Worker: the interface stays responsive.`:`Web Worker unavailable: generations run on the main thread, one at a time.`,display:`Display`,showAll:`Show every agent`,sensors:`Show sensors`,hitboxes:`Show hitboxes`,agent:`Highlighted agent`,followBest:`Follow the best alive`,agentNumber:`Agent number`,previous:`Previous`,next:`Next`,leaderNote:`The best alive is the first survivor in population order, where the previous generation elite comes first.`,dead:`out of flight`,network:`Live neural network`,networkDescription:`Network with 5 inputs, 8 hidden neurons with tanh and 1 output with sigmoid.`,inputs:[`Height`,`Vert. speed`,`Gate dist.`,`To top`,`To bottom`],output:`Boost`,positive:`Positive weight`,negative:`Negative weight`,sensorsTitle:`Sensors (normalized inputs)`,charts:`Evolution`,chartFitness:`Fitness per generation`,chartScore:`Gates per generation`,chartDiversity:`Genetic diversity`,bestSeries:`Best`,meanSeries:`Mean`,diversitySeries:`Mean gene standard deviation`,generationAxis:`Generation`,chartEmpty:`Charts appear when the first generation ends.`,chartTable:`View data as a table`,chartHint:`Hover or use the arrow keys to read the values.`,diversityNote:`Diversity = mean, over the 57 genes, of each gene’s standard deviation across the population.`,config:`Genetic algorithm settings`,configField:{population:`Population`,mutationRate:`Mutation rate`,mutationStrength:`Mutation strength`,elitism:`Elitism (fraction)`,selection:`Selection`,tournamentSize:`Tournament size`,maxGenerations:`Max generations (0 = no limit)`,generationObstacleLimit:`Gate limit per generation`,generationSecondsLimit:`Time limit per generation (s)`,seed:`Seed`},selection:{tournament:`Tournament`,roulette:`Roulette`},apply:`Apply settings`,restoreDefaults:`Restore defaults`,applied:`Settings applied: they take effect from the next generation.`,invalidConfig:`Some values are outside the allowed ranges.`,restartNeeded:`Changing the seed requires restarting training (current progress will be discarded).`,confirmRestart:`Restart with the new seed`,cancel:`Cancel`,files:`Best network`,bestInfo:(n,o,e)=>`Fitness ${n.toFixed(1)} \xB7 ${o} gates \xB7 generation ${e}`,noBest:`No network trained or loaded yet.`,save:`Save in browser`,load:`Load saved network`,export:`Export JSON`,import:`Import JSON`,saved:`Network saved in this browser.`,loaded:`Saved network loaded for the demo.`,nothingSaved:`There is no network saved in this browser.`,imported:`Network imported successfully. Use Demo mode to watch it fly.`,importError:{size:`File too large (100 KB limit).`,json:`The file is not valid JSON.`,format:`The file is not a Neural Flight network.`,version:`Unsupported format version.`,architecture:`Architecture differs from 5 → 8 → 1 (tanh, sigmoid).`,dimensions:`Wrong number of weights or biases.`,values:`Some weights are invalid (non-numeric, infinite or too large).`,metadata:`Missing or invalid metadata (settings, fitness, generation, seed or date).`},comparison:`Human × AI`,comparisonText:(n,o)=>`Human record: ${n} gates \xB7 best AI demo: ${o} gates.`}};var gt={instructions:{steps:[{pt:`Clássico: mantenha o planador no ar e passe pelas aberturas dos portais de energia. A velocidade aumenta e as aberturas diminuem a cada portal.`,en:`Classic: keep the glider in the air and fly through the openings of the energy gates. Speed increases and openings shrink with every gate.`},{pt:`Treinar IA: 100 redes neurais voam ao mesmo tempo pelos mesmos portais. Ao fim de cada geração, as mais aptas são selecionadas, cruzadas e mutadas.`,en:`Train AI: 100 neural networks fly at the same time through the same gates. At the end of each generation, the fittest are selected, crossed over and mutated.`},{pt:`Demonstração: a melhor rede (do treino, salva ou importada) voa sozinha, sem ser alterada. Compare com o seu recorde.`,en:`Demo: the best network (trained, saved or imported) flies on its own without being changed. Compare it with your record.`},{pt:`No Modo Desenvolvedor: sensores, rede ao vivo, gráficos da evolução, configuração do algoritmo genético, modo acelerado e exportação/importação da rede.`,en:`In Developer Mode: sensors, live network, evolution charts, genetic algorithm settings, accelerated mode and network export/import.`}],controls:[{keys:{pt:`Espaço, seta para cima, W ou clique/toque`,en:`Space, up arrow, W or click/tap`},action:{pt:`Impulsionar o planador (modo Clássico)`,en:`Boost the glider (Classic mode)`}},{keys:{pt:`P ou Esc`,en:`P or Esc`},action:{pt:`Pausar e continuar`,en:`Pause and resume`}},{keys:{pt:`Enter`,en:`Enter`},action:{pt:`Iniciar ou recomeçar`,en:`Start or restart`}}]},behind:{objective:{pt:`Demonstrar neuroevolução implementada do zero: redes neurais pequenas cujos pesos são ajustados por um algoritmo genético, sem retropropagação, sem bibliotecas de aprendizado de máquina e com resultados reproduzíveis pela semente.`,en:`Show neuroevolution implemented from scratch: small neural networks whose weights are tuned by a genetic algorithm, with no backpropagation, no machine learning libraries and results reproducible from the seed.`},technologies:[`Angular`,`TypeScript`,`Canvas 2D`,`SVG`,`Web Worker`,`Typed Arrays`,`Signals`,`localStorage`],algorithms:[{pt:`Rede neural 5 → 8 → 1 (tanh na camada oculta, sigmoide na saída; saída > 0,5 = impulso), com inicialização Xavier e intervalo mínimo entre impulsos.`,en:`5 → 8 → 1 neural network (tanh hidden layer, sigmoid output; output > 0.5 = boost), with Xavier initialization and a minimum interval between boosts.`},{pt:`Aptidão = 1 · tempo (s) + 0,01 · distância (px) + 25 · portais + 5 · alinhamento com a abertura, com pesos centralizados na configuração.`,en:`Fitness = 1 · time (s) + 0.01 · distance (px) + 25 · gates + 5 · alignment with the opening, with weights centralized in the configuration.`},{pt:`Seleção por torneio (padrão) ou roleta (aptidões negativas ou inválidas contam como zero; soma zero = escolha uniforme).`,en:`Tournament selection (default) or roulette (negative or invalid fitness counts as zero; zero sum = uniform choice).`},{pt:`Cruzamento uniforme, mutação gaussiana (Box-Muller) com taxa, intensidade e limite de ±4, e elitismo de 5% sem mutação.`,en:`Uniform crossover, Gaussian mutation (Box-Muller) with rate, strength and a ±4 clamp, and 5% elitism without mutation.`},{pt:`Física com passo fixo de 1/60 s (Euler semi-implícito) e colisão círculo × retângulo.`,en:`Physics with a fixed 1/60 s step (semi-implicit Euler) and circle × rectangle collision.`},{pt:`Gerador Mulberry32 com dois fluxos separados: obstáculos (derivado da semente e da geração) e evolução. Nenhum Math.random na lógica reproduzível.`,en:`Mulberry32 generator with two separate streams: obstacles (derived from the seed and the generation) and evolution. No Math.random in reproducible logic.`}],dataStructures:[{pt:`Genoma como Float64Array de 57 parâmetros (pesos e vieses das duas camadas).`,en:`Genome as a 57-parameter Float64Array (weights and biases of both layers).`},{pt:`Agentes em estrutura de arrays (SoA): posição, velocidade, estado e resultado em arrays tipados.`,en:`Agents as a structure of arrays (SoA): position, velocity, state and outcome in typed arrays.`},{pt:`Histórico de gerações (aptidão, portais, diversidade) usado pelos gráficos.`,en:`Generation history (fitness, gates, diversity) used by the charts.`},{pt:`Snapshot serializável do treino (população, histórico, estado do gerador) para mover o treino ao Web Worker e de volta.`,en:`Serializable training snapshot (population, history, generator state) to move training to the Web Worker and back.`}],challenges:[{pt:`Garantir que todos os agentes de uma geração enfrentem os mesmos portais: o mundo não depende dos agentes e tem fluxo aleatório próprio.`,en:`Making every agent in a generation face the same gates: the world does not depend on the agents and has its own random stream.`},{pt:`Resultado idêntico no modo visual e no acelerado: como a simulação é determinística, o Web Worker recomeça a geração atual a partir do snapshot e chega ao mesmo resultado (verificado em teste).`,en:`Identical results in visual and accelerated modes: since the simulation is deterministic, the Web Worker restarts the current generation from the snapshot and reaches the same result (verified in a test).`},{pt:`Importar redes com segurança: JSON.parse (nunca eval), limite de 100 KB e validação de formato, versão, arquitetura, dimensões, tipos e valores finitos.`,en:`Importing networks safely: JSON.parse (never eval), a 100 KB limit and validation of format, version, architecture, dimensions, types and finite values.`},{pt:`Não sobrecarregar o Angular: a rede ao vivo e os painéis são atualizados cerca de 10 vezes por segundo, e os gráficos só ao fim de cada geração.`,en:`Not overloading Angular: the live network and panels update about 10 times per second, and the charts only when a generation ends.`}],architecture:{pt:`Módulos puros e testáveis: config (física, GA e aptidão), world (portais, colisão, sensores, física), network (rede e operações matriciais), genetics (aptidão, seleção, cruzamento, mutação, diversidade), simulation (agentes SoA e ciclo de gerações), serializer (exportação/importação) e worker/accelerator (modo acelerado). O componente Angular escolhe o modo, liga entradas e game loop e desenha em Canvas; rede e gráficos são componentes SVG.`,en:`Pure, testable modules: config (physics, GA and fitness), world (gates, collision, sensors, physics), network (network and matrix operations), genetics (fitness, selection, crossover, mutation, diversity), simulation (SoA agents and generation cycle), serializer (export/import) and worker/accelerator (accelerated mode). The Angular component picks the mode, wires inputs and the game loop and draws on Canvas; the network and charts are SVG components.`},complexity:[{operation:{pt:`Forward de uma rede`,en:`Network forward pass`},cost:`O(5·8 + 8·1) = O(1)`},{operation:{pt:`Um tick do treino`,en:`One training tick`},cost:`O(P), P = população`},{operation:{pt:`Nova geração`,en:`New generation`},cost:`O(P log P + P·G), G = 57 genes`},{operation:{pt:`Diversidade`,en:`Diversity`},cost:`O(P·G)`},{operation:{pt:`Validação da importação`,en:`Import validation`},cost:`O(G)`}],snippets:[{id:`network`,title:{pt:`Rede neural 5 → 8 → 1`,en:`5 → 8 → 1 neural network`}},{id:`matrix`,title:{pt:`Matriz × vetor e sigmoide`,en:`Matrix × vector and sigmoid`}},{id:`sensors`,title:{pt:`Sensores normalizados`,en:`Normalized sensors`}},{id:`fitness-weights`,title:{pt:`Fórmula da aptidão`,en:`Fitness formula`}},{id:`fitness`,title:{pt:`Cálculo da aptidão`,en:`Fitness computation`}},{id:`selection`,title:{pt:`Seleção por torneio e roleta`,en:`Tournament and roulette selection`}},{id:`crossover`,title:{pt:`Cruzamento uniforme`,en:`Uniform crossover`}},{id:`mutation`,title:{pt:`Mutação gaussiana`,en:`Gaussian mutation`}},{id:`next-generation`,title:{pt:`Nova geração com elitismo`,en:`New generation with elitism`}},{id:`diversity`,title:{pt:`Métrica de diversidade`,en:`Diversity metric`}},{id:`trainer`,title:{pt:`Ciclo de gerações`,en:`Generation cycle`}},{id:`flock`,title:{pt:`Agentes em arrays tipados (SoA)`,en:`Agents in typed arrays (SoA)`}},{id:`world`,title:{pt:`Mundo compartilhado`,en:`Shared world`}},{id:`glider-physics`,title:{pt:`Física de passo fixo`,en:`Fixed-step physics`}},{id:`collision`,title:{pt:`Colisão círculo × retângulo`,en:`Circle × rectangle collision`}},{id:`worker`,title:{pt:`Web Worker do modo acelerado`,en:`Accelerated mode Web Worker`}},{id:`import-validation`,title:{pt:`Importação segura`,en:`Safe import`}},{id:`seeded-random`,title:{pt:`Gerador com semente (core/random.ts)`,en:`Seeded generator (core/random.ts)`}},{id:`physics-config`,title:{pt:`Constantes de física e portais`,en:`Physics and gate constants`}}],limitations:[{pt:`A rede vê só o próximo portal: não planeja dois portais à frente, e mudanças bruscas de altura entre portais seguidos ainda derrubam agentes.`,en:`The network only sees the next gate: it does not plan two gates ahead, and sharp height changes between consecutive gates still bring agents down.`},{pt:`A aptidão é medida em um único percurso por geração; uma rede pode ter sorte em um percurso e ir pior em outro.`,en:`Fitness is measured on a single course per generation; a network may get lucky on one course and do worse on another.`},{pt:`Não há checkpoints do treino completo: somente a melhor rede é salva no navegador (o treino recomeça ao recarregar a página).`,en:`There are no full training checkpoints: only the best network is saved in the browser (training starts over when the page reloads).`}],note:{pt:`Aqui não há IA generativa nem APIs externas: rede neural e algoritmo genético são código TypeScript próprio, executado no seu navegador. Nenhum dado é enviado a servidores.`,en:`There is no generative AI or external API here: the neural network and the genetic algorithm are custom TypeScript code running in your browser. No data is sent to servers.`}}};var en={sky:`--surface`,sky2:`--surface-2`,gate:`--accent-2`,gateEdge:`--accent`,glider:`--accent`,other:`--text-soft`,text:`--heading`,grid:`--border`,warning:`--warning`};var Ae=[`#e5484d`,`#12a594`,`#f5a524`];function vt(n,o,e,t){let{width:i,height:r}=A,s=H(n,i,r);if(!s)return;let m=P$1(n,en),_=o.world,C=s.createLinearGradient(0,0,0,r);C.addColorStop(0,m.sky2),C.addColorStop(1,m.sky),s.fillStyle=C,s.fillRect(0,0,i,r),s.strokeStyle=m.grid,s.lineWidth=1;let W=t?0:_.distance*.3%80;s.beginPath();for(let M=-W;M<i;M+=80)s.moveTo(M,0),s.lineTo(M,r);s.stroke();for(let M of _.obstacles)tn(s,M.x,M.gapTop,M.gapBottom,m);if(e.showAll){s.globalAlpha=.35;for(let M=0;M<o.count;M++)!o.alive[M]||M===e.highlight||ft(s,o.y[M],o.vy[M],m.other,!1);s.globalAlpha=1}let R=e.highlight;if(R>=0&&R<o.count&&(e.sensors&&o.alive[R]&&nn(s,o,R),s.globalAlpha=o.alive[R]?1:.4,ft(s,o.y[R],o.vy[R],m.glider,!t&&_.ticks-o.flapTick[R]<8),s.globalAlpha=1),e.hitboxes){s.strokeStyle=m.warning,s.setLineDash([3,3]);for(let M=0;M<o.count;M++)!o.alive[M]||!e.showAll&&M!==R||(s.beginPath(),s.arc(P.gliderX,o.y[M],P.radius,0,Math.PI*2),s.stroke());s.setLineDash([])}s.fillStyle=m.text,s.font=`700 40px Inter, system-ui, sans-serif`,s.textAlign=`center`,s.textBaseline=`top`,s.fillText(String(_.passed),i/2,18),e.message&&(s.fillStyle=m.sky,s.globalAlpha=.85,s.fillRect(0,r/2-40,i,80),s.globalAlpha=1,s.fillStyle=m.text,s.font=`600 16px Inter, system-ui, sans-serif`,s.textBaseline=`middle`,s.fillText(e.message,i/2,r/2,i-24))}function tn(n,o,e,t,i){let r=E.width;n.fillStyle=i.gate,n.globalAlpha=.85,n.beginPath(),n.roundRect(o,-10,r,e+10,[0,0,10,10]),n.roundRect(o,t,r,A.height-t+10,[10,10,0,0]),n.fill(),n.globalAlpha=1,n.strokeStyle=i.sky,n.lineWidth=2,n.beginPath();for(let s=e-24;s>0;s-=24)n.moveTo(o+8,s),n.lineTo(o+r-8,s);for(let s=t+24;s<A.height;s+=24)n.moveTo(o+8,s),n.lineTo(o+r-8,s);n.stroke(),n.strokeStyle=i.gateEdge,n.lineWidth=4,n.beginPath(),n.moveTo(o+4,e-2),n.lineTo(o+r-4,e-2),n.moveTo(o+4,t+2),n.lineTo(o+r-4,t+2),n.stroke()}function ft(n,o,e,t,i){let r=Math.max(-.5,Math.min(.9,e/700));n.save(),n.translate(P.gliderX,o),n.rotate(r),n.fillStyle=t,n.beginPath(),n.moveTo(16,0),n.lineTo(-14,-10),n.lineTo(-8,0),n.lineTo(-14,10),n.closePath(),n.fill(),n.strokeStyle=`rgba(255,255,255,0.7)`,n.lineWidth=1.5,n.beginPath(),n.moveTo(16,0),n.lineTo(-8,0),n.stroke(),i&&(n.strokeStyle=t,n.lineWidth=2,n.beginPath(),n.moveTo(-18,6),n.lineTo(-26,12),n.moveTo(-18,-6),n.lineTo(-26,-12),n.stroke()),n.restore()}function nn(n,o,e){let t=o.world.next,i=P.gliderX,r=o.y[e],s=t.x+E.width;n.lineWidth=2,n.setLineDash([5,4]);let m=[[s,r,Ae[2]],[s,t.gapTop,Ae[0]],[s,t.gapBottom,Ae[1]]];for(let[_,C,W]of m)n.strokeStyle=W,n.beginPath(),n.moveTo(i,r),n.lineTo(_,C),n.stroke(),n.fillStyle=W,n.beginPath(),n.arc(_,C,4,0,Math.PI*2),n.fill();n.setLineDash([])}var xt=`neural-flight-network`;var bt=1;var on=102400;var an=1e3;var _t=[`tanh`,`sigmoid`];function wt(n,o){let{weights:e,biases:t}=n.serialize();return{format:xt,version:bt,architecture:{layers:[...z],activations:[..._t]},weights:e,biases:t,config:E$1({},o.config),fitness:o.fitness,score:o.score,generation:o.generation,seed:o.config.seed,date:o.date.toISOString()}}var Oe=n=>typeof n==`number`&&Number.isFinite(n);var ae=(n,o)=>Array.isArray(n)&&n.length===o;function Fe(n){if(new Blob([n]).size>on)return{ok:!1,error:`size`};let o;try{o=JSON.parse(n)}catch(M){return{ok:!1,error:`json`}}if(typeof o!=`object`||o===null||Array.isArray(o))return{ok:!1,error:`format`};let e=o;if(e.format!==xt)return{ok:!1,error:`format`};if(e.version!==bt)return{ok:!1,error:`version`};let t=e.architecture;if(!t||JSON.stringify(t.layers)!==JSON.stringify(z)||JSON.stringify(t.activations)!==JSON.stringify(_t))return{ok:!1,error:`architecture`};let[i,r,s]=z,m=e.weights,_=e.biases;if(!ae(m,2)||!ae(_,2)||!ae(m[0],i*r)||!ae(m[1],r*s)||!ae(_[0],r)||!ae(_[1],s))return{ok:!1,error:`dimensions`};let C=[...m.flat(),..._.flat()];if(C.length!==Y)return{ok:!1,error:`dimensions`};if(!C.every(M=>Oe(M)&&Math.abs(M)<=an))return{ok:!1,error:`values`};if(!(pe(e.config)&&Oe(e.fitness)&&Oe(e.score)&&Number.isInteger(e.generation)&&e.generation>=0&&Number.isInteger(e.seed)&&typeof e.date==`string`&&!Number.isNaN(Date.parse(e.date))))return{ok:!1,error:`metadata`};return{ok:!0,file:e,network:$.deserialize({weights:m,biases:_})}}var Ct={"physics-config":{file:`src/app/playground/games/neural-flight/neural-flight.config.ts`,code:`export const WORLD = {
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
}`}};var rn=[`canvas`];var sn=[`board`];function ln(n,o){if(n&1&&(fi(0,`span`),PD(1),Sc()),n&2){rD(2);let e=$D(1);Cv(),oh(e.paused)}}function dn(n,o){if(n&1&&(fi(0,`span`,24),PD(1),Sc()),n&2){rD(2);let e=$D(0);Cv(),oh(e.noNetwork)}}function cn(n,o){if(n&1){let e=eD();fi(0,`button`,26),Hp(`click`,function(i){return Kl(e),rD(2).start(),Jl(i.stopPropagation())}),PD(1),Sc()}if(n&2){let e=rD(2),t=$D(1);Cv(),Rc(` `,e.phase()===`paused`?t.resume:t.start,` `)}}function pn(n,o){if(n&1&&(fi(0,`div`,23),UI(1,ln,2,1,`span`),UI(2,dn,2,1,`span`,24)(3,cn,2,1,`button`,25),Sc()),n&2){let e=rD(),t=$D(2);Yp(`nf-overlay-dev`,e.devMode()&&e.phase()===`paused`),Cv(),qI(e.phase()===`paused`?1:-1),Cv(),qI(t===`demo`&&!e.demoAvailable()?2:3)}}function un(n,o){if(n&1){let e=eD();fi(0,`button`,27),Hp(`click`,function(){Kl(e);let i=rD();return Jl(i.flap())}),PD(1),Sc()}if(n&2){rD();let e=$D(0);Cv(),oh(e.flap)}}function mn(n,o){if(n&1&&(fi(0,`p`,28),PD(1),fi(2,`strong`),PD(3),Sc()()),n&2){rD(2);let e=$D(0);Cv(),Rc(``,e.networkSource,`: `),Cv(2),oh(e.sources[o])}}function hn(n,o){if(n&1&&(UI(0,mn,4,2,`p`,28),fi(1,`p`,28),PD(2),Sc()),n&2){let e,t=rD(),i=$D(0);qI((e=t.demoSource())?0:-1,e),Cv(2),oh(i.comparisonText(t.humanBest(),t.aiBest()))}}function gn(n,o){if(n&1){let e=eD();fi(0,`app-option-picker`,29),Hp(`valueChange`,function(i){Kl(e);let r=rD();return Jl(r.setSpeed(i))}),Sc()}if(n&2){let e=rD(),t=$D(0);kp(`label`,t.speed)(`options`,e.speedOptions)(`value`,e.speedKey())(`disabled`,e.accelerated())}}function fn(n,o){if(n&1){let e=eD();fi(0,`button`,30),Hp(`click`,function(){Kl(e);let i=rD();return Jl(i.pause())}),PD(1),Sc()}if(n&2){rD();let e=$D(1);Cv(),oh(e.pause)}}function vn(n,o){if(n&1){let e=eD();fi(0,`button`,31),Hp(`click`,function(){Kl(e);let i=rD();return Jl(i.start())}),PD(1),Sc()}if(n&2){let e=rD(),t=$D(1),i=$D(2);kp(`disabled`,i===`demo`&&!e.demoAvailable()),Cv(),Rc(` `,e.phase()===`paused`?t.resume:t.start,` `)}}function xn(n,o){if(n&1){let e=eD();fi(0,`button`,32),Hp(`click`,function(){Kl(e);let i=rD();return Jl(i.restartTraining())}),PD(1),Sc()}if(n&2){rD();let e=$D(0);Cv(),oh(e.restartTraining)}}function bn(n,o){if(n&1){let e=eD();fi(0,`button`,33),Hp(`click`,function(){Kl(e);let i=rD();return Jl(i.restart())}),PD(1),Sc()}if(n&2){let e=rD(),t=$D(1),i=$D(2);kp(`disabled`,i===`demo`&&!e.demoAvailable()),Cv(),oh(t.restart)}}function _n(n,o){if(n&1&&(fi(0,`section`,36)(1,`h3`),PD(2),Sc(),Lp(3,`app-network-view`,40),Sc()),n&2){let e=rD(2),t=$D(0);Cv(2),oh(t.network),Cv(),kp(`snapshot`,e.network())(`inputLabels`,t.inputs)(`outputLabel`,t.output)(`positiveLabel`,t.positive)(`negativeLabel`,t.negative)(`description`,t.networkDescription)}}function wn(n,o){if(n&1&&(fi(0,`div`)(1,`dt`),PD(2),Sc(),fi(3,`dd`),PD(4),Sc()()),n&2){let e=o.$implicit,t=o.$index;rD(2);let i=$D(0);Cv(2),oh(i.inputs[t]),Cv(2),oh(e.toFixed(3))}}function Cn(n,o){if(n&1){let e=eD();fi(0,`li`)(1,`label`)(2,`input`,39),Hp(`change`,function(){Kl(e);let i=rD(2);return Jl(i.toggleDisplay(`showAll`))}),Sc(),PD(3),Sc()()}if(n&2){let e=rD(2),t=$D(0);Cv(2),kp(`checked`,e.showAll()),Cv(),Rc(` `,t.showAll)}}function yn(n,o){if(n&1){let e=eD();fi(0,`button`,31),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.finishGeneration())}),PD(1),Sc()}if(n&2){let e=rD(3),t=$D(0);kp(`disabled`,e.phase()===`running`||e.phase()===`over`||e.accelerated()),Cv(),Rc(` `,t.nextGeneration,` `)}}function Sn(n,o){if(n&1&&(fi(0,`p`,41),PD(1),Sc()),n&2){let e=rD(4),t=$D(0);Cv(),ih(`#`,e.highlight()+1,`: `,t.dead)}}function kn(n,o){if(n&1){let e=eD();fi(0,`button`,31),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.toggleAccelerated())}),PD(1),Sc(),fi(2,`p`,41),PD(3),Sc(),fi(4,`fieldset`,42)(5,`legend`),PD(6),Sc(),fi(7,`label`,43)(8,`input`,39),Hp(`change`,function(){Kl(e);let i=rD(3);return Jl(i.follow())}),Sc(),PD(9),Sc(),fi(10,`div`,44)(11,`button`,30),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.selectAgent(i.highlight()-1))}),PD(12),Sc(),fi(13,`label`,45)(14,`span`,46),PD(15),Sc(),fi(16,`input`,47),Hp(`change`,function(i){Kl(e);let r=rD(3);return Jl(r.selectAgent(i.target.valueAsNumber-1))}),Sc()(),fi(17,`button`,30),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.selectAgent(i.highlight()+1))}),PD(18),Sc()(),UI(19,Sn,2,2,`p`,41),fi(20,`p`,41),PD(21),Sc()()}if(n&2){let e=rD(3),t=$D(0);Yp(`pg-btn-active`,e.accelerated()),kp(`disabled`,e.phase()===`over`),Op(`aria-pressed`,e.accelerated()),Cv(),Rc(` `,e.accelerated()?t.acceleratedOff:t.acceleratedOn,` `),Cv(2),oh(t.acceleratedNote(e.usesWorker())),Cv(3),oh(t.agent),Cv(2),kp(`checked`,e.selected()===null),Cv(),Rc(` `,t.followBest),Cv(3),oh(t.previous),Cv(3),oh(t.agentNumber),Cv(),kp(`max`,e.hud().population)(`value`,e.highlight()+1),Cv(2),oh(t.next),Cv(),qI(e.highlightAlive()?-1:19),Cv(2),oh(t.leaderNote)}}function Mn(n,o){if(n&1){let e=eD();fi(0,`section`,36)(1,`h3`),PD(2),Sc(),fi(3,`div`,15)(4,`button`,31),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.stepOnce())}),PD(5),Sc(),UI(6,yn,2,2,`button`,17),Sc(),UI(7,kn,22,16),Sc()}if(n&2){let e=rD(2),t=$D(0),i=$D(2);Cv(2),oh(t.training),Cv(2),kp(`disabled`,e.phase()===`running`||e.phase()===`over`||e.accelerated()),Cv(),Rc(` `,t.step,` `),Cv(),qI(i===`training`?6:-1),Cv(),qI(i===`training`?7:-1)}}function Tn(n,o){if(n&1){let e=eD();fi(0,`label`,51)(1,`span`),PD(2),Sc(),fi(3,`input`,55),Hp(`input`,function(i){let r=Kl(e).$implicit,s=rD(3);return Jl(s.updateDraft(r,i.target.value))}),Sc()()}if(n&2){let e=o.$implicit;rD();let t=$D(12),i=rD(2),r=$D(0);Cv(2),oh(r.configField[e]),Cv(),kp(`min`,i.limits[e].min)(`max`,i.limits[e].max)(`step`,i.limits[e].integer?1:.01)(`value`,t[e])}}function Nn(n,o){if(n&1&&(fi(0,`p`,52),PD(1),Sc()),n&2){rD(3);let e=$D(0);Cv(),oh(e.applied)}}function En(n,o){if(n&1&&(fi(0,`p`,53),PD(1),Sc()),n&2){rD(3);let e=$D(0);Cv(),oh(e.invalidConfig)}}function An(n,o){if(n&1){let e=eD();fi(0,`div`,54)(1,`p`),PD(2),Sc(),fi(3,`div`,15)(4,`button`,32),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.confirmRestart())}),PD(5),Sc(),fi(6,`button`,30),Hp(`click`,function(){Kl(e);let i=rD(3);return Jl(i.cancelRestart())}),PD(7),Sc()()()}if(n&2){rD(3);let e=$D(0);Cv(2),oh(e.restartNeeded),Cv(3),oh(e.confirmRestart),Cv(2),oh(e.cancel)}}function On(n,o){if(n&1){let e=eD();fi(0,`section`,36)(1,`h3`),PD(2),Sc(),fi(3,`div`,48),Lp(4,`app-evolution-chart`,49)(5,`app-evolution-chart`,49)(6,`app-evolution-chart`,49),Sc(),fi(7,`p`,41),PD(8),Sc()(),fi(9,`section`,36)(10,`h3`),PD(11),Sc(),ch(12),fi(13,`div`,50),QI(14,Tn,4,5,`label`,51,zI),fi(16,`app-option-picker`,12),Hp(`valueChange`,function(i){Kl(e);let r=rD(2);return Jl(r.updateDraft(`selection`,i))}),Sc()(),fi(17,`div`,15)(18,`button`,33),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.applyConfig())}),PD(19),Sc(),fi(20,`button`,30),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.restoreDefaults())}),PD(21),Sc()(),UI(22,Nn,2,1,`p`,52)(23,En,2,1,`p`,53)(24,An,8,3,`div`,54),Sc()}if(n&2){let e,t=rD(2),i=$D(0);Cv(2),oh(i.charts),Cv(2),kp(`title`,i.chartFitness)(`series`,t.fitnessSeries())(`labels`,t.generations())(`xLabel`,i.generationAxis)(`emptyText`,i.chartEmpty)(`tableLabel`,i.chartTable)(`hint`,i.chartHint),Cv(),kp(`title`,i.chartScore)(`series`,t.scoreSeries())(`labels`,t.generations())(`xLabel`,i.generationAxis)(`emptyText`,i.chartEmpty)(`tableLabel`,i.chartTable)(`hint`,i.chartHint),Cv(),kp(`title`,i.chartDiversity)(`series`,t.diversitySeries())(`labels`,t.generations())(`xLabel`,i.generationAxis)(`emptyText`,i.chartEmpty)(`tableLabel`,i.chartTable)(`hint`,i.chartHint),Cv(2),oh(i.diversityNote),Cv(3),oh(i.config),Cv();let r=BD(t.draft());Cv(2),ZI(t.configKeys),Cv(2),kp(`label`,i.configField.selection)(`options`,t.selectionOptions())(`value`,r.selection),Cv(2),kp(`disabled`,t.accelerated()),Cv(),oh(i.apply),Cv(2),oh(i.restoreDefaults),Cv(),qI((e=t.configMessage())===`applied`?22:e===`invalid`?23:e===`restart`?24:-1)}}function Fn(n,o){if(n&1&&(fi(0,`p`)(1,`strong`),PD(2),Sc(),PD(3),Sc()),n&2){let e=o;rD(3);let t=$D(0);Cv(2),oh(t.sources[e.source]),Cv(),Rc(` — `,t.bestInfo(e.fitness,e.score,e.generation),` `)}}function In(n,o){if(n&1&&(fi(0,`p`,41),PD(1),Sc()),n&2){rD(3);let e=$D(0);Cv(),oh(e.noBest)}}function Pn(n,o){if(n&1&&(fi(0,`p`,59),PD(1),Sc()),n&2){let e=rD(3);Yp(`nf-error`,e.fileError()),Op(`role`,e.fileError()?`alert`:`status`),Cv(),oh(o)}}function Ln(n,o){if(n&1){let e=eD();fi(0,`section`,36)(1,`h3`),PD(2),Sc(),UI(3,Fn,4,2,`p`)(4,In,2,1,`p`,41),fi(5,`div`,15)(6,`button`,31),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.saveBest())}),PD(7),Sc(),fi(8,`button`,30),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.loadSaved())}),PD(9),Sc(),fi(10,`button`,31),Hp(`click`,function(){Kl(e);let i=rD(2);return Jl(i.exportBest())}),PD(11),Sc(),fi(12,`label`,56),PD(13),fi(14,`input`,57),Hp(`change`,function(i){Kl(e);let r=rD(2);return Jl(r.importFile(i))}),Sc()()(),UI(15,Pn,2,4,`p`,58),Sc()}if(n&2){let e,t,i=rD(2),r=$D(0);Cv(2),oh(r.files),Cv(),qI((e=i.fileInfo())?3:4,e),Cv(3),kp(`disabled`,!i.hasBest()),Cv(),oh(r.save),Cv(2),oh(r.load),Cv(),kp(`disabled`,!i.hasBest()),Cv(),oh(r.export),Cv(2),Rc(` `,r.import,` `),Cv(2),qI((t=i.fileMessage())?15:-1,t)}}function Dn(n,o){if(n&1){let e=eD();fi(0,`section`,21)(1,`header`,34)(2,`h2`),PD(3),Sc(),fi(4,`p`),PD(5),Sc()(),fi(6,`div`,35),UI(7,_n,4,7,`section`,36),fi(8,`section`,36)(9,`h3`),PD(10),Sc(),fi(11,`dl`,37),QI(12,wn,5,2,`div`,null,GI),Sc(),fi(14,`h3`),PD(15),Sc(),fi(16,`ul`,38),UI(17,Cn,4,2,`li`),fi(18,`li`)(19,`label`)(20,`input`,39),Hp(`change`,function(){Kl(e);let i=rD();return Jl(i.toggleDisplay(`sensors`))}),Sc(),PD(21),Sc()(),fi(22,`li`)(23,`label`)(24,`input`,39),Hp(`change`,function(){Kl(e);let i=rD();return Jl(i.toggleDisplay(`hitboxes`))}),Sc(),PD(25),Sc()()()(),UI(26,Mn,8,5,`section`,36),Sc(),UI(27,On,25,32),UI(28,Ln,16,9,`section`,36),Sc()}if(n&2){let e=rD(),t=$D(0),i=$D(2);Op(`aria-label`,t.devTitle),Cv(3),oh(t.devTitle),Cv(2),oh(t.devIntro),Cv(2),qI(i!==`classic`?7:-1),Cv(3),oh(t.sensorsTitle),Cv(2),ZI(e.sensorValues()),Cv(3),oh(t.display),Cv(2),qI(i===`training`?17:-1),Cv(3),kp(`checked`,e.showSensors()),Cv(),Rc(` `,t.sensors),Cv(3),kp(`checked`,e.showHitboxes()),Cv(),Rc(` `,t.hitboxes),Cv(),qI(i!==`classic`?26:-1),Cv(),qI(i===`training`?27:-1),Cv(),qI(i!==`classic`?28:-1)}}var B=`neural-flight`;var yt=[`classic`,`training`,`demo`];var Ie=300;var Rn=100;var Vn=n=>{let o=n;return typeof o==`object`&&o!==null&&[`dev`,`showAll`,`sensors`,`hitboxes`].every(e=>typeof o[e]==`boolean`)};var Pe=n=>Fe(JSON.stringify(n??null)).ok;var Le=()=>Math.floor(Math.random()*2**32);var Bi=(()=>{class n extends k$1{constructor(){super(),this.records=I(D),this.content=gt,this.snippets=Ct,this.t=M(ht),this.pg=k(),this.width=A.width,this.height=A.height,this.limits=ce,this.configKeys=Object.keys(ce),this.display=this.records.load(B,`display`,Vn,{dev:!0,showAll:!0,sensors:!0,hitboxes:!1}),this.mode=Fo(this.records.preference(B,`mode`,yt,`classic`)),this.devMode=Fo(this.display.dev),this.showAll=Fo(this.display.showAll),this.showSensors=Fo(this.display.sensors),this.showHitboxes=Fo(this.display.hitboxes),this.speed=Fo(1),this.accelerated=Fo(!1),this.config=Fo(this.records.load(B,`config`,pe,Me)),this.draft=Fo(E$1({},this.config())),this.configMessage=Fo(null),this.fileMessage=Fo(null),this.fileError=Fo(!1),this.selected=Fo(null),this.hud=Fo({score:0,generation:1,alive:0,population:0}),this.history=Fo([]),this.network=Fo(null),this.sensorValues=Fo([]),this.bestInfo=Fo(null),this.demoSource=Fo(null),this.endMessage=Fo(``),this.showResult=Fo(!1),this.newRecord=Fo(!1),this.humanBest=Fo(this.records.best(B,`classic`)?.value??0),this.aiBest=Fo(this.records.best(B,`ai-demo`)?.value??0),this.trainer=null,this.classic=new ee(1,Le()),this.demo=null,this.demoNetwork=null,this.importedFile=null,this.flapQueued=!1,this.accelerator=null,this.lastPanel=0,this.canvas=wP(`canvas`),this.board=wP.required(`board`),this.modeOptions=JD(()=>yt.map(e=>({value:e,label:this.t().modes[e]}))),this.speedOptions=it.map(e=>({value:`${e}`,label:`${e}\xD7`})),this.selectionOptions=JD(()=>[{value:`tournament`,label:this.t().selection.tournament},{value:`roulette`,label:this.t().selection.roulette}]),this.usesWorker=Fo(typeof Worker<`u`),this.stats=JD(()=>{let e=this.t(),t=this.hud(),i=this.bestInfo();switch(this.mode()){case`classic`:return[{label:e.stats.score,value:t.score},{label:e.stats.best,value:this.humanBest()}];case`training`:return[{label:e.stats.generation,value:t.generation},{label:e.stats.alive,value:`${t.alive}/${t.population}`},{label:e.stats.score,value:t.score},{label:e.stats.bestScore,value:i?.score??0},{label:e.stats.bestFitness,value:i?i.fitness.toFixed(1):`0`}];case`demo`:return[{label:e.stats.score,value:t.score},{label:e.stats.aiBest,value:this.aiBest()},{label:e.stats.humanBest,value:this.humanBest()}]}}),this.status=JD(()=>{let e=this.t(),t=this.mode();switch(this.phase()){case`ready`:return t===`demo`&&!this.demoAvailable()?e.noNetwork:e.ready[t];case`paused`:return this.pg().pausedHint.replace(` P `,` P/Esc `);case`over`:return this.endMessage();default:return e.running[t]}}),this.demoAvailable=Fo(!1),this.fitnessSeries=JD(()=>{let e=this.history(),t=this.t();return[{label:t.bestSeries,slot:1,values:e.map(i=>i.bestFitness)},{label:t.meanSeries,slot:2,dashed:!0,values:e.map(i=>i.meanFitness)}]}),this.scoreSeries=JD(()=>{let e=this.history(),t=this.t();return[{label:t.bestSeries,slot:1,values:e.map(i=>i.bestScore)},{label:t.meanSeries,slot:2,dashed:!0,values:e.map(i=>i.meanObstacles)}]}),this.diversitySeries=JD(()=>[{label:this.t().diversitySeries,slot:1,values:this.history().map(e=>e.diversity)}]),this.generations=JD(()=>this.history().map(e=>e.generation)),this.hasBest=JD(()=>this.bestInfo()!==null||this.demoSource()===`imported`||this.demoSource()===`saved`),this.fileInfo=JD(()=>{let e=this.demoSource(),t=this.bestInfo();return(e===`imported`||e===`saved`)&&this.importedFile?{source:e,fitness:this.importedFile.fitness,score:this.importedFile.score,generation:this.importedFile.generation}:t?E$1({source:`trained`},t):null}),this.refreshDemoAvailability()}ngAfterViewInit(){this.render()}ngOnDestroy(){super.ngOnDestroy(),this.accelerator?.destroy(),this.accelerator=null}setMode(e){this.stopAccelerated(),this.mode.set(e),this.records.savePreference(B,`mode`,e),this.reset()}toggleDev(){this.devMode.update(e=>!e),this.saveDisplay(),this.refreshPanels(!0)}toggleDisplay(e){(e===`showAll`?this.showAll:e===`sensors`?this.showSensors:this.showHitboxes).update(i=>!i),this.saveDisplay(),this.render()}speedKey(){return`${this.speed()}`}setSpeed(e){this.speed.set(Number(e))}follow(){this.selected.set(null),this.refreshPanels(!0)}selectAgent(e){let t=this.currentFlock().count;Number.isFinite(e)&&(this.selected.set((Math.round(e)%t+t)%t),this.refreshPanels(!0))}highlight(){let e=this.selected();return this.mode()!==`training`?0:e??this.trainer?.leader??0}flap(){this.mode()!==`classic`||this.phase()===`over`||(this.flapQueued=!0,this.phase()!==`running`&&this.start())}onKeydown(e){let t=e.key;t===` `||t===`ArrowUp`||t===`w`||t===`W`?(e.preventDefault(),this.mode()===`classic`?this.flap():t===` `&&this.togglePause()):t===`p`||t===`P`||t===`Escape`?(e.preventDefault(),this.togglePause()):t===`Enter`&&(e.preventDefault(),this.phase()===`over`?this.restart():this.phase()!==`running`&&this.start())}onPointerDown(e){this.mode()!==`classic`||e.target.closest(`button`)||(e.preventDefault(),this.flap())}start(){if(this.mode()===`demo`&&!this.prepareDemo()){this.render();return}this.mode()===`training`&&this.accelerated()||super.start()}pause(){super.pause(),this.refreshPanels(!0)}stepOnce(){this.phase()===`running`||this.accelerated()||this.phase()===`ready`&&this.mode()===`demo`&&!this.prepareDemo()||(this.update(),this.render(),this.refreshPanels(!0))}finishGeneration(){if(this.mode()!==`training`||this.accelerated())return;let e=this.ensureTrainer(),t=e.runGeneration();t&&this.onGeneration(t),e.done&&this.completeTraining(),this.render(),this.refreshPanels(!0)}restartTraining(e=this.config()){this.stopAccelerated(),this.loop.stop(),this.config.set(E$1({},e)),this.records.save(B,`config`,e),this.trainer=new K(e),this.history.set([]),this.bestInfo.set(null),this.selected.set(null),this.phase.set(`ready`),this.refreshPanels(!0),this.render()}toggleAccelerated(){if(this.accelerated()){this.stopAccelerated();return}let e=this.ensureTrainer();e.done||(this.loop.stop(),this.phase()===`running`&&this.phase.set(`paused`),this.accelerator??=new Ce(t=>this.onAccelerator(t)),this.usesWorker.set(this.accelerator.usesWorker),this.accelerated.set(!0),this.accelerator.start(e.snapshot()),this.render())}updateDraft(e,t){this.draft.update(i=>F(E$1({},i),{[e]:e===`selection`?t:Number(t)})),this.configMessage.set(null)}restoreDefaults(){this.draft.set(E$1({},Me)),this.configMessage.set(null)}applyConfig(){let e=this.draft();if(!pe(e)){this.configMessage.set(`invalid`);return}if(this.trainer&&xe.some(t=>e[t]!==this.trainer.config[t])){this.configMessage.set(`restart`);return}this.config.set(E$1({},e)),this.records.save(B,`config`,e),this.trainer?.updateConfig(e),this.configMessage.set(`applied`)}confirmRestart(){this.configMessage.set(null),this.restartTraining(this.draft())}cancelRestart(){this.configMessage.set(null)}saveBest(){let e=this.bestFile();e&&(this.records.save(B,`best-network`,e),this.notify(this.t().saved,!1),this.refreshDemoAvailability())}loadSaved(){let e=this.records.load(B,`best-network`,Pe,null);if(!e){this.notify(this.t().nothingSaved,!0);return}this.importedFile=e,this.demoSource.set(`saved`),this.demoAvailable.set(!0),this.notify(this.t().loaded,!1)}exportBest(){let e=this.bestFile();if(!e)return;let t=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),i=URL.createObjectURL(t),r=document.createElement(`a`);r.href=i,r.download=`neural-flight-g${e.generation}.json`,r.click(),setTimeout(()=>URL.revokeObjectURL(i))}importFile(e){return K$1(this,null,function*(){let t=e.target,i=t.files?.[0];if(t.value=``,!i)return;let r=this.t(),s=i.size>102400?{ok:!1,error:`size`}:Fe(yield i.text());if(!s.ok){this.notify(r.importError[s.error],!0);return}this.importedFile=s.file,this.demoSource.set(`imported`),this.demoAvailable.set(!0),this.notify(r.imported,!1)})}interval(){return 1e3/60}resetState(){this.showResult.set(!1),this.newRecord.set(!1),this.flapQueued=!1,this.classic=new ee(1,Le()),this.demo=null,this.endMessage.set(``),this.lastPanel=0,this.refreshPanels(!0)}update(){switch(this.mode()){case`classic`:this.classic.step(()=>{let e=this.flapQueued;return this.flapQueued=!1,e}),this.classic.aliveCount||this.finishClassic();break;case`training`:{let e=this.ensureTrainer();for(let t=0;t<this.speed()&&!e.done;t++){let i=e.tick();i&&this.onGeneration(i)}e.done&&this.completeTraining();break}case`demo`:{let e=this.demo,t=this.demoNetwork;if(!e||!t)return;for(let i=0;i<this.speed()&&e.aliveCount&&e.world.passed<300;i++)e.step((r,s)=>t.decide(s));(!e.aliveCount||e.world.passed>=300)&&this.finishDemo();break}}}render(){let e=this.canvas()?.nativeElement;if(!e)return;let t=this.currentFlock(),i=this.mode();vt(e,t,{highlight:this.highlight(),showAll:i===`training`&&this.showAll(),sensors:this.devMode()&&this.showSensors(),hitboxes:this.devMode()&&this.showHitboxes(),message:this.accelerated()?this.t().acceleratedMessage(this.trainer?.generation??1):void 0},this.a11y.reduceMotion()),this.refreshPanels(!1)}currentFlock(){switch(this.mode()){case`training`:return this.ensureTrainer().flock;case`demo`:return this.demo??this.classic;default:return this.classic}}ensureTrainer(){return this.trainer||(this.trainer=new K(this.config())),this.trainer}onGeneration(e){this.history.update(t=>[...t,e]),this.syncBest()}syncBest(){let e=this.trainer?.best;if(!e)return;let t=this.bestInfo();t&&t.fitness===e.fitness&&t.generation===e.generation||(this.bestInfo.set({fitness:e.fitness,score:e.score,generation:e.generation}),this.demoAvailable.set(!0))}completeTraining(){this.endMessage.set(this.t().trainingDone),this.end()}onAccelerator(e){if(e.type===`progress`){this.trainer=new K(e.snapshot.config,e.snapshot),this.onGeneration(e.stats),this.hud.set(this.readHud()),this.render();return}this.restoreTrainer(e.snapshot),this.accelerated.set(!1),e.type===`finished`&&this.trainer?.done&&this.completeTraining(),this.render(),this.refreshPanels(!0)}restoreTrainer(e){this.trainer=new K(e.config,e),this.syncBest()}stopAccelerated(){this.accelerated()&&this.accelerator?.stop()}finishClassic(){let e=this.classic.world.passed;this.endMessage.set(this.t().classicOver),this.end(),this.records.recordGame(B,!1,`classic`),e>0&&this.records.submit(B,`classic`,e,`max`)&&(this.newRecord.set(!0),this.humanBest.set(e)),this.showResult.set(!0)}finishDemo(){let e=this.demo?.world.passed??0;this.endMessage.set(e>=300?this.t().demoLimit(e):this.t().demoOver(e)),this.end(),e>0&&this.records.submit(B,`ai-demo`,e,`max`)&&this.aiBest.set(e)}prepareDemo(){if(this.demo&&this.demoNetwork)return!0;let e=this.resolveDemoNetwork();return e?(this.demoNetwork=e.clone(),this.demo=new ee(1,Le()),!0):!1}resolveDemoNetwork(){let e=this.demoSource();if((e===`imported`||e===`saved`)&&this.importedFile)return $.deserialize(this.importedFile);let t=this.trainer?.best;if(t)return this.demoSource.set(`trained`),new $(Float64Array.from(t.genome));let i=this.records.load(B,`best-network`,Pe,null);return i?(this.importedFile=i,this.demoSource.set(`saved`),$.deserialize(i)):null}refreshDemoAvailability(){this.demoAvailable.set(!!this.trainer?.best||!!this.importedFile||this.records.load(B,`best-network`,Pe,null)!==null)}bestFile(){let e=this.demoSource();if((e===`imported`||e===`saved`)&&this.importedFile)return this.importedFile;let t=this.trainer?.best;return t?wt(new $(Float64Array.from(t.genome)),{config:this.trainer.config,fitness:t.fitness,score:t.score,generation:t.generation,date:new Date}):null}notify(e,t){this.fileMessage.set(e),this.fileError.set(t)}readHud(){let e=this.currentFlock();return{score:e.world.passed,generation:this.trainer?.generation??1,alive:e.aliveCount,population:e.count}}refreshPanels(e){let t=performance.now();if(!e&&t-this.lastPanel<Rn)return;this.lastPanel=t;let i=this.readHud(),r=this.hud();if((i.score!==r.score||i.generation!==r.generation||i.alive!==r.alive||i.population!==r.population)&&this.hud.set(i),!this.devMode())return;let s=this.currentFlock(),m=this.highlight(),_=s.sensors(m);this.sensorValues.set(Array.from(_));let C=this.mode()===`training`?this.trainer?.networks[m]:this.mode()===`demo`?this.demoNetwork:null;if(!C){this.network.set(null);return}let W=C.forward(_);this.network.set({genome:C.genome,inputs:Float64Array.from(_),hidden:Float64Array.from(C.hidden),output:W})}saveDisplay(){this.records.save(B,`display`,{dev:this.devMode(),showAll:this.showAll(),sensors:this.showSensors(),hitboxes:this.showHitboxes()})}highlightAlive(){return!!this.currentFlock().alive[this.highlight()]}static{this.ɵfac=function(t){return new(t||n)}}static{this.ɵcmp=ZE({type:n,selectors:[[`app-neural-flight`]],viewQuery:function(t,i){t&1&&Wp(i.canvas,rn,5)(i.board,sn,5),t&2&&uD(2)},features:[yp],decls:30,vars:29,consts:[[`board`,``],[`canvas`,``],[`game`,`neural-flight`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`nf-hint`,1,`pg-focus`,`nf-board`,3,`keydown`,`pointerdown`],[`aria-hidden`,`true`,1,`pg-canvas`],[1,`pg-overlay`,3,`nf-overlay-dev`],[`id`,`nf-hint`,1,`pg-hint`,`pg-desktop`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,`nf-flap`,`pg-touch`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`],[3,`items`],[3,`label`,`options`,`value`,`disabled`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`nf-dev-toggle`,3,`click`],[`id`,`nf-dev`,1,`nf-dev`],[`kind`,`lose`,3,`playAgain`,`closed`,`open`,`message`,`newRecord`],[1,`pg-overlay`],[1,`nf-overlay-text`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,`tabindex`,`-1`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,`nf-flap`,`pg-touch`,3,`click`],[1,`nf-note`],[3,`valueChange`,`label`,`options`,`value`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[1,`nf-dev-head`],[1,`nf-grid`],[1,`nf-card`],[1,`nf-sensors`],[1,`nf-checks`],[`type`,`checkbox`,3,`change`,`checked`],[3,`snapshot`,`inputLabels`,`outputLabel`,`positiveLabel`,`negativeLabel`,`description`],[1,`pg-hint`],[1,`nf-agent`],[1,`nf-inline`],[1,`nf-agent-row`],[1,`nf-number`],[1,`visually-hidden`],[`type`,`number`,`min`,`1`,3,`change`,`max`,`value`],[1,`nf-charts`],[3,`title`,`series`,`labels`,`xLabel`,`emptyText`,`tableLabel`,`hint`],[1,`nf-config`],[1,`nf-field`],[`role`,`status`,1,`nf-msg`],[`role`,`alert`,1,`nf-msg`,`nf-error`],[`role`,`alert`,1,`nf-msg`,`nf-warn`],[`type`,`number`,3,`input`,`min`,`max`,`step`,`value`],[1,`btn-x`,`btn-ghost-x`,`nf-file`],[`type`,`file`,`accept`,`application/json,.json`,1,`visually-hidden`,3,`change`],[1,`nf-msg`,3,`nf-error`],[1,`nf-msg`]],template:function(t,i){if(t&1&&(ch(0)(1)(2),fi(3,`app-game-page`,2)(4,`div`,3)(5,`div`,4)(6,`p`,5),PD(7),Sc(),fi(8,`div`,6,0),Hp(`keydown`,function(s){return i.onKeydown(s)})(`pointerdown`,function(s){return i.onPointerDown(s)}),Lp(10,`canvas`,7,1),UI(12,pn,4,4,`div`,8),Sc(),fi(13,`p`,9),PD(14),Sc(),UI(15,un,2,1,`button`,10),Sc(),fi(16,`aside`,11)(17,`app-option-picker`,12),Hp(`valueChange`,function(s){return i.setMode(s)}),Sc(),Lp(18,`app-game-stats`,13),UI(19,hn,3,2),UI(20,gn,1,4,`app-option-picker`,14),fi(21,`div`,15),UI(22,fn,2,1,`button`,16)(23,vn,2,2,`button`,17),UI(24,xn,2,1,`button`,18)(25,bn,2,2,`button`,19),Sc(),fi(26,`button`,20),Hp(`click`,function(){return i.toggleDev()}),PD(27),Sc()()(),UI(28,Dn,29,14,`section`,21),fi(29,`app-result-dialog`,22),Hp(`playAgain`,function(){return i.restart()})(`closed`,function(){return i.showResult.set(!1)}),Sc()()),t&2){let r=BD(i.t());Cv();let s=BD(i.pg());Cv();let m=BD(i.mode());Cv(),kp(`content`,i.content)(`snippets`,i.snippets),Cv(4),oh(i.status()),Cv(),Op(`aria-label`,r.canvas(r.modes[m],i.hud().score)),Cv(2),Zp(`aspect-ratio`,i.width+` / `+i.height),Cv(2),qI((i.phase()===`ready`||i.phase()===`paused`)&&!i.accelerated()?12:-1),Cv(2),oh(s.focusHint),Cv(),qI(m===`classic`?15:-1),Cv(),Op(`aria-label`,s.controlsLabel),Cv(),kp(`label`,r.mode)(`options`,i.modeOptions())(`value`,m),Cv(),kp(`items`,i.stats()),Cv(),qI(m===`demo`?19:-1),Cv(),qI(m!==`classic`?20:-1),Cv(2),qI(i.phase()===`running`?22:i.phase()!==`over`&&!i.accelerated()?23:-1),Cv(2),qI(m===`training`?24:25),Cv(2),Yp(`pg-btn-active`,i.devMode()),Op(`aria-pressed`,i.devMode()),Cv(),Rc(` </> `,i.devMode()?r.devOff:r.devOn,` `),Cv(),qI(i.devMode()?28:-1),Cv(),kp(`open`,i.showResult())(`message`,r.overMessage(i.hud().score))(`newRecord`,i.newRecord())}},dependencies:[dt$1,y,mt$1,bt$1,lt,tt],styles:[`.nf-board[_ngcontent-%COMP%]{position:relative;width:min(100%,380px);touch-action:manipulation;-webkit-user-select:none;user-select:none}.nf-board[_ngcontent-%COMP%]   .pg-canvas[_ngcontent-%COMP%]{width:100%}.nf-board[_ngcontent-%COMP%]   .pg-overlay.nf-overlay-dev[_ngcontent-%COMP%]{inset:auto 8px 8px auto;grid-auto-flow:column;padding:6px 8px;border:1px solid var(--%NS%border);background:color-mix(in srgb,var(--%NS%surface) 92%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none;font-size:.85rem}.nf-overlay-text[_ngcontent-%COMP%]{max-width:280px;font-weight:600}.nf-flap[_ngcontent-%COMP%]{width:min(100%,380px);min-height:56px}.nf-note[_ngcontent-%COMP%]{margin:0;font-size:.88rem;color:var(--%NS%text)}.nf-dev-toggle[_ngcontent-%COMP%]{font-family:var(--%NS%font-mono)}.nf-dev[_ngcontent-%COMP%]{display:grid;gap:16px;margin-top:24px;padding:18px;border:1px dashed var(--%NS%accent-border);border-radius:var(--%NS%radius-lg);background:var(--%NS%surface)}.nf-dev-head[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{margin:0 0 4px;font:700 1.05rem var(--%NS%font-mono);color:var(--%NS%heading)}.nf-dev-head[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;color:var(--%NS%text-soft)}.nf-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.nf-card[_ngcontent-%COMP%]{display:grid;align-content:start;gap:12px;min-width:0;padding:14px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2)}.nf-card[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{margin:0;font:600 .8rem var(--%NS%font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--%NS%heading)}.nf-card[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.nf-sensors[_ngcontent-%COMP%]{display:grid;gap:4px;margin:0}.nf-sensors[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{display:flex;justify-content:space-between;gap:8px;font-size:.85rem}.nf-sensors[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;font:600 .85rem var(--%NS%font-mono);color:var(--%NS%heading)}.nf-checks[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.nf-checks[_ngcontent-%COMP%]   label[_ngcontent-%COMP%], .nf-inline[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;cursor:pointer}.nf-checks[_ngcontent-%COMP%]   input[_ngcontent-%COMP%], .nf-inline[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:18px;height:18px;accent-color:var(--%NS%accent)}.nf-agent[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);min-width:0}.nf-agent[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{float:none;width:auto;margin:0;padding:0 4px;font:500 .75rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%text-soft)}.nf-agent-row[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.nf-number[_ngcontent-%COMP%]   input[_ngcontent-%COMP%], .nf-field[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:100%;min-width:0;padding:6px 8px;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface);color:var(--%NS%heading);font:.9rem var(--%NS%font-mono)}.nf-number[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:80px}.nf-charts[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}.nf-config[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;align-items:end}.nf-field[_ngcontent-%COMP%]{display:grid;gap:4px;font-size:.82rem;color:var(--%NS%text)}.nf-msg[_ngcontent-%COMP%]{padding:8px 10px;border-radius:var(--%NS%radius-sm);border:1px solid var(--%NS%accent-border);font-size:.88rem;color:var(--%NS%heading)}.nf-warn[_ngcontent-%COMP%], .nf-error[_ngcontent-%COMP%]{border-color:var(--%NS%warning)}.nf-warn[_ngcontent-%COMP%]{display:grid;gap:8px}.nf-file[_ngcontent-%COMP%]{position:relative;cursor:pointer}.nf-file[_ngcontent-%COMP%]:focus-within{outline:2px solid var(--%NS%accent);outline-offset:2px}`]})}}return n})();export{Bi as NeuralFlightComponent};