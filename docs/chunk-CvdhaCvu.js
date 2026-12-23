import{n as G,t as F}from"./chunk-C32wltt9.js";import{An as hD,Bt as VP,Dt as Qv,Er as xp,In as jD,Ir as zc,Jt as XD,K as Jp,Kn as lh,Kt as Wp,L as Go$1,M as Gc,Mn as hu,Mr as yh,Nt as TD,Qt as Yc,R as Gp,S as Ew,Sr as wh,St as Pw,Tn as gD,U as Ih,W as Iw,Xn as mD,Xt as Xp,Yn as lw,Zn as mI,ar as qc,br as vh,cr as qp,d as Ce,en as Yp,h as D,k as Fu,kn as gu,kr as yD,kt as Rw,ln as _u,lr as rh,on as _h,p as Ci$1,rn as Zp,rr as pD,t as $P,ut as Nu,vt as Ph,w as FD,wr as xD,x as Eh,xn as dD,xr as vw,y as Dw,yn as ch,z as HP,zr as zp}from"./chunk-DFDmrXhy.js";import{_ as Ei$1,x as E}from"./main-LDMN5LMD.js";import{t as dt$1}from"./chunk-BmY-GwN7.js";import{t as y}from"./chunk-CJdI10yY.js";import{a as k,n as D$1,r as M}from"./chunk-Dd_SA9FD.js";import{a as o,c as Rt$1,n as c,s as Gt$1}from"./chunk-CyuC7ddQ.js";var st=`M10 31h20a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 1-1.5 1.5h-21A1.5 1.5 0 0 1 8 34.5V33a2 2 0 0 1 2-2z`;var St={1:{body:[st,`M14 31c0-5 2-8.5 4.2-10.2a6 6 0 1 1 3.6 0C24 22.5 26 26 26 31z`],detail:[]},2:{body:[st,`M12 31c0-6 3-9 6-11.5-2.6.4-4.6 1.4-6.2 3.2L9 20.5c1.4-4.6 4.6-8.6 9-10.5l1.4-3.5 2.6 3.2C28 11.2 30 17 29 31z`],detail:[`M18.5 14.2h.01`,`M22.5 17.5c1.6 3.4 2 7.4 1.7 11`]},3:{body:[st,`M14.5 31c-2.4-3.2-3.2-6.4-2.6-9.6.8-4.2 4.2-8 8.1-10.6 3.9 2.6 7.3 6.4 8.1 10.6.6 3.2-.2 6.4-2.6 9.6z`,`M20 4.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z`],detail:[`M17 21.5l5.5-5.5`]},4:{body:[st,`M13 31l1.2-14h11.6L27 31z`,`M11 8h3.6v3H17V8h6v3h2.4V8H29v8.6H11z`],detail:[`M14.5 16.6h11`]},5:{body:[st,`M11 31L8.5 14.5l5.5 6 2.2-9.5 3.8 9 3.8-9 2.2 9.5 5.5-6L29 31z`],detail:[`M12 27h16`]},6:{body:[st,`M12.5 31c-2.8-4.6-3.4-8.6-.6-11 2.6-2.2 5.6-1.2 8.1 1.6 2.5-2.8 5.5-3.8 8.1-1.6 2.8 2.4 2.2 6.4-.6 11z`,`M18.8 4h2.4v3.2h3v2.4h-3V15h-2.4V9.6h-3V7.2h3z`],detail:[`M13 27h14`]}};var Pi=[`boardEl`];var Li=()=>[`pv`,`best`,`threat`,`pin`];function Ii(i,o){if(i&1&&(Gc(0,`li`),lw(1),zc()),i&2){let e=o.$implicit,t=xD();Qv(),yh(t.rankOf(e[0])+1)}}function Oi(i,o){i&1&&zp(0,`span`,15),i&2&&ch(`background`,o)}function Ni(i,o){i&1&&zp(0,`span`,12)}function Ai(i,o){if(i&1&&(_u(),zp(0,`path`,17)),i&2){let e=o.$implicit;Wp(`d`,e)}}function Fi(i,o){if(i&1&&(_u(),zp(0,`path`,18)),i&2){let e=o.$implicit;Wp(`d`,e)}}function Di(i,o){if(i&1&&(_u(),Gc(0,`svg`,16),mD(1,Ai,1,1,`:svg:path`,17,hD),mD(3,Fi,1,1,`:svg:path`,18,hD),zc()),i&2){let e=xD().$implicit,t=Ew(0),n=xD(2),a=n.shapeOf(t);ch(`transform`,n.pieceTransform(e)),lh(`cb-black`,t>=8)(`cb-anim`,n.anim()?.run&&n.anim()?.to===e)(`cb-lift`,n.drag()?.moved&&n.drag()?.from===e),Qv(),yD(a.body),Qv(2),yD(a.detail)}}function Ri(i,o){if(i&1&&zp(0,`span`),i&2){xD();let e=Ew(0);XD(e?`cb-ring`:`cb-dot`)}}function Vi(i,o){if(i&1&&(_h(0),Gc(1,`div`,10),dD(2,Oi,1,2,`span`,11),dD(3,Ni,1,0,`span`,12),dD(4,Di,5,8,`:svg:svg`,13),dD(5,Ri,1,2,`span`,14),zc()),i&2){let e,t=o.$implicit,n=xD(2),a=Ew(1),r=Ew(2),p=Ew(3),h=Ew(4),f=Ew(5),g=Ew(6),b=vw(a[t]);Qv(),lh(`cb-light`,n.isLight(t))(`cb-last`,h&&(h.from===t||h.to===t))(`cb-sel`,r===t)(`cb-check`,f===t)(`cb-cursor`,g===t),Yp(`id`,n.id+`-`+t),Wp(`aria-selected`,r===t)(`aria-label`,n.cellLabel(t)),Qv(),pD((e=n.heatStyle(t))?2:-1,e),Qv(),pD(n.attackedSet().has(t)?3:-1),Qv(),pD(b?4:-1),Qv(),pD(p.has(t)?5:-1)}}function qi(i,o){if(i&1&&(Gc(0,`div`,5),mD(1,Vi,6,18,`div`,9,gD),zc()),i&2){let e=o.$implicit;Qv(),yD(e)}}function Bi(i,o){if(i&1&&(_u(),Gc(0,`marker`,19),zp(1,`path`,20),zc()),i&2){let e=o.$implicit,t=xD(2);Yp(`id`,t.id+`-m-`+e),Qv(),XD(`cb-a-`+e)}}function Hi(i,o){if(i&1&&(_u(),zp(0,`line`)),i&2){let e=o.$implicit,t=xD(2),n=t.arrowPath(e);XD(`cb-arrow cb-a-`+e.kind),Wp(`x1`,n.x1)(`y1`,n.y1)(`x2`,n.x2)(`y2`,n.y2)(`marker-end`,e.kind===`pin`?null:`url(#`+t.id+`-m-`+e.kind+`)`)(`stroke-dasharray`,e.kind===`pin`?`2 1.4`:e.kind===`threat`?`3 1.2`:null)}}function Gi(i,o){if(i&1&&(_u(),Gc(0,`svg`,6)(1,`defs`),mD(2,Bi,2,3,`:svg:marker`,19,gD),zc(),mD(4,Hi,1,8,`:svg:line`,14,hD),zc()),i&2){let e=xD();Qv(2),yD(Iw(0,Li)),Qv(2),yD(e.arrows())}}function $i(i,o){if(i&1&&(_u(),zp(0,`path`,17)),i&2){let e=o.$implicit;Wp(`d`,e)}}function Wi(i,o){if(i&1&&(_u(),zp(0,`path`,18)),i&2){let e=o.$implicit;Wp(`d`,e)}}function zi(i,o){if(i&1){let e=TD();Gc(0,`button`,25),Xp(`click`,function(){let n=hu(e).$implicit,a=xD(2);return gu(a.choosePromotion(n))}),_u(),Gc(1,`svg`,16),mD(2,$i,1,1,`:svg:path`,17,hD),mD(4,Wi,1,1,`:svg:path`,18,hD),zc()()}if(i&2){let e=o.$implicit,t=xD(),n=xD(),a=Ew(0),r=Ew(1),p=n.shapeOf(e);Wp(`aria-label`,a.promoNames[e]),Qv(),lh(`cb-black`,r[t.from]>=8),Qv(),yD(p.body),Qv(2),yD(p.detail)}}function ji(i,o){if(i&1){let e=TD();Gc(0,`div`,21),Xp(`pointerdown`,function(n){return n.stopPropagation()})(`keydown.escape`,function(n){return hu(e),xD().cancelPromotion(),gu(n.stopPropagation())}),Gc(1,`p`),lw(2),zc(),Gc(3,`div`,22),mD(4,zi,6,3,`button`,23,gD),zc(),Gc(6,`button`,24),Xp(`click`,function(){hu(e);let n=xD();return gu(n.cancelPromotion())}),lw(7),zc()()}if(i&2){xD();let e=Ew(0);Wp(`aria-label`,e.promotion),Qv(2),yh(e.promotion),Qv(2),yD(o.options),Qv(3),yh(e.cancel)}}function Ui(i,o){if(i&1&&(Gc(0,`li`),lw(1),zc()),i&2){let e=o.$implicit,t=xD();Qv(),yh(t.squareName(e)[0])}}var Ki=`abcdefgh`;var On=i=>Ki[i&7]+((i>>3)+1);var Nn=(()=>{class i{constructor(){this.pieces=HP.required(),this.flipped=HP(!1),this.interactive=HP(!1),this.legal=HP([]),this.lastMove=HP(null),this.checkSquare=HP(null),this.arrows=HP([]),this.heat=HP(null),this.attacked=HP([]),this.text=HP.required(),this.move=VP(),this.boardEl=$P.required(`boardEl`),this.selected=Go$1(null),this.cursor=Go$1(12),this.promotion=Go$1(null),this.drag=Go$1(null),this.anim=Go$1(null),this.shapeOf=e=>St[e&7],this.rankOf=e=>e>>3,this.squareName=On,this.id=`cb-${Math.random().toString(36).slice(2,8)}`,this.order=Pw(()=>{let e=[];for(let t=0;t<8;t++)for(let n=0;n<8;n++){let a=this.flipped()?t:7-t,r=this.flipped()?7-n:n;e.push(a*8+r)}return e}),this.rows=Pw(()=>Array.from({length:8},(e,t)=>this.order().slice(t*8,t*8+8))),this.targets=Pw(()=>{let e=this.selected(),t=new Set;if(e===null)return t;for(let n of this.legal())n.from===e&&t.add(n.to);return t}),this.movable=Pw(()=>new Set(this.legal().map(e=>e.from))),this.attackedSet=Pw(()=>new Set(this.attacked())),this.heatMax=Pw(()=>Math.max(1,...(this.heat()??[0]).map(Math.abs))),Fu(()=>{let e=this.lastMove();Ph(()=>{if(this.selected.set(null),this.promotion.set(null),!e||this.drag()?.moved){this.anim.set(null);return}let[t,n]=this.coords(e.from),[a,r]=this.coords(e.to);this.anim.set({to:e.to,dx:t-a,dy:n-r,run:!1}),requestAnimationFrame(()=>requestAnimationFrame(()=>this.anim.update(p=>p&&G(F({},p),{run:!0}))))})}),Fu(()=>{this.pieces(),Ph(()=>{this.selected()!==null&&!this.movable().has(this.selected())&&this.selected.set(null)})})}coords(e){let t=e&7,n=e>>3;return this.flipped()?[7-t,n]:[t,7-n]}center(e){let[t,n]=this.coords(e);return[t*10+5,n*10+5]}pieceTransform(e){let t=this.drag();if(t&&t.from===e&&t.moved){let[a,r]=this.coords(e);return`translate(${t.x-(a+.5)*100}%, ${t.y-(r+.5)*100}%)`}let n=this.anim();return n&&n.to===e&&!n.run?`translate(${n.dx*100}%, ${n.dy*100}%)`:null}isLight(e){return((e&7)+(e>>3))%2===1}heatStyle(e){let t=this.heat();if(!t||!t[e])return null;let n=Math.min(.55,Math.abs(t[e])/this.heatMax()*.55);return t[e]>0?`rgba(37, 125, 224, ${n.toFixed(2)})`:`rgba(244, 114, 48, ${n.toFixed(2)})`}cellLabel(e){let t=this.text(),n=this.pieces()[e],a=[];this.selected()===e&&a.push(t.selected),this.targets().has(e)&&a.push(t.legalTarget);let r=this.lastMove();return r&&(r.from===e||r.to===e)&&a.push(t.lastMove),this.checkSquare()===e&&a.push(t.check),t.squareLabel(On(e),n?t.pieceName(n):null,a.join(`, `))}squareAt(e){let t=this.boardEl().nativeElement.getBoundingClientRect(),n=Math.floor((e.clientX-t.left)/t.width*8),a=Math.floor((e.clientY-t.top)/t.height*8);if(n<0||n>7||a<0||a>7)return null;let r=this.flipped()?7-n:n;return(this.flipped()?a:7-a)*8+r}onPointerDown(e){if(!this.interactive()||this.promotion()||e.button!==0)return;let t=this.squareAt(e);if(t===null)return;let n=this.selected();if(n!==null&&this.targets().has(t)){this.tryMove(n,t);return}if(this.movable().has(t)){this.selected.set(t),this.cursor.set(t);let a=this.boardEl().nativeElement.getBoundingClientRect();this.drag.set({from:t,x:(e.clientX-a.left)/a.width*800,y:(e.clientY-a.top)/a.height*800,moved:!1}),this.boardEl().nativeElement.setPointerCapture?.(e.pointerId),e.preventDefault()}else this.selected.set(null)}onPointerMove(e){let t=this.drag();if(!t)return;let n=this.boardEl().nativeElement.getBoundingClientRect(),a=(e.clientX-n.left)/n.width*800,r=(e.clientY-n.top)/n.height*800,p=t.moved||Math.hypot(a-t.x,r-t.y)>12;this.drag.set({from:t.from,x:p?a:t.x,y:p?r:t.y,moved:p})}onPointerUp(e){let t=this.drag();if(this.drag.set(null),!t||!t.moved)return;let n=this.squareAt(e);n!==null&&n!==t.from&&this.targets().has(n)&&this.tryMove(t.from,n,!0)}onKeydown(e){if(this.promotion())return;let t=this.cursor(),[n,a]=this.coords(t),r=(p,h)=>{let f=Math.max(0,Math.min(7,p)),g=Math.max(0,Math.min(7,h)),b=this.flipped()?7-f:f,v=this.flipped()?g:7-g;this.cursor.set(v*8+b)};switch(e.key){case`ArrowUp`:r(n,a-1);break;case`ArrowDown`:r(n,a+1);break;case`ArrowLeft`:r(n-1,a);break;case`ArrowRight`:r(n+1,a);break;case`Home`:r(0,a);break;case`End`:r(7,a);break;case`Enter`:case` `:{if(!this.interactive())return;let p=this.selected();p!==null&&this.targets().has(t)?this.tryMove(p,t):this.movable().has(t)?this.selected.set(p===t?null:t):this.selected.set(null);break}case`Escape`:if(this.selected()===null)return;this.selected.set(null);break;default:return}e.preventDefault()}tryMove(e,t,n=!1){let a=this.legal().filter(r=>r.from===e&&r.to===t).map(r=>r.promo);if(a.length){if(a.some(r=>r>0)){this.promotion.set({from:e,to:t,options:[5,4,3,2].filter(r=>a.includes(r))}),setTimeout(()=>this.boardEl().nativeElement.parentElement?.querySelector(`.cb-promo-btn`)?.focus());return}this.selected.set(null),n&&this.anim.set(null),this.move.emit({from:e,to:t,promo:0})}}choosePromotion(e){let t=this.promotion();t&&(this.promotion.set(null),this.selected.set(null),this.move.emit({from:t.from,to:t.to,promo:e}))}cancelPromotion(){this.promotion.set(null),this.selected.set(null),this.boardEl().nativeElement.focus()}arrowPath(e){let[t,n]=this.center(e.from),[a,r]=this.center(e.to),p=Math.hypot(a-t,r-n)||1,h=(p-3)/p;return{x1:t,y1:n,x2:t+(a-t)*h,y2:n+(r-n)*h}}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-chess-board`]],viewQuery:function(t,n){t&1&&rh(n.boardEl,Pi,5),t&2&&FD()},inputs:{pieces:[1,`pieces`],flipped:[1,`flipped`],interactive:[1,`interactive`],legal:[1,`legal`],lastMove:[1,`lastMove`],checkSquare:[1,`checkSquare`],arrows:[1,`arrows`],heat:[1,`heat`],attacked:[1,`attacked`],text:[1,`text`]},outputs:{move:`move`},decls:21,vars:11,consts:[[`boardEl`,``],[1,`cb-wrap`],[`aria-hidden`,`true`,1,`cb-ranks`],[1,`cb-frame`],[`tabindex`,`0`,`role`,`grid`,1,`cb`,3,`pointerdown`,`pointermove`,`pointerup`,`pointercancel`,`keydown`],[`role`,`row`,1,`cb-row`],[`viewBox`,`0 0 80 80`,`aria-hidden`,`true`,1,`cb-arrows`],[`role`,`dialog`,`aria-modal`,`true`,1,`cb-promo`],[`aria-hidden`,`true`,1,`cb-files`],[`role`,`gridcell`,1,`cb-sq`,3,`id`,`cb-light`,`cb-last`,`cb-sel`,`cb-check`,`cb-cursor`],[`role`,`gridcell`,1,`cb-sq`,3,`id`],[1,`cb-heat`,3,`background`],[1,`cb-attack`],[`viewBox`,`0 0 40 40`,`aria-hidden`,`true`,1,`cb-piece`,3,`cb-black`,`cb-anim`,`cb-lift`,`transform`],[3,`class`],[1,`cb-heat`],[`viewBox`,`0 0 40 40`,`aria-hidden`,`true`,1,`cb-piece`],[1,`cb-body`],[1,`cb-detail`],[`viewBox`,`0 0 10 10`,`refX`,`5`,`refY`,`5`,`markerWidth`,`3`,`markerHeight`,`3`,`orient`,`auto-start-reverse`,3,`id`],[`d`,`M0 0L10 5L0 10z`],[`role`,`dialog`,`aria-modal`,`true`,1,`cb-promo`,3,`pointerdown`,`keydown.escape`],[1,`cb-promo-row`],[`type`,`button`,1,`cb-promo-btn`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`cb-promo-btn`,3,`click`]],template:function(t,n){if(t&1&&(_h(0)(1)(2)(3)(4)(5)(6),Gc(7,`div`,1)(8,`ol`,2),mD(9,Ii,2,1,`li`,null,hD),zc(),Gc(11,`div`,3)(12,`div`,4,0),Xp(`pointerdown`,function(r){return n.onPointerDown(r)})(`pointermove`,function(r){return n.onPointerMove(r)})(`pointerup`,function(r){return n.onPointerUp(r)})(`pointercancel`,function(){return n.drag.set(null)})(`keydown`,function(r){return n.onKeydown(r)}),mD(14,qi,3,0,`div`,5,hD),zc(),dD(16,Gi,6,1,`:svg:svg`,6),dD(17,ji,8,3,`div`,7),zc(),Gc(18,`ol`,8),mD(19,Ui,2,1,`li`,null,gD),zc()()),t&2){let a,r=vw(n.text());Qv(),vw(n.pieces()),Qv(),vw(n.selected()),Qv(),vw(n.targets()),Qv(),vw(n.lastMove()),Qv(),vw(n.checkSquare()),Qv();let p=vw(n.cursor());Qv(3),yD(n.rows()),Qv(3),Wp(`aria-label`,r.board)(`aria-activedescendant`,n.id+`-`+p),Qv(2),yD(n.rows()),Qv(2),pD(n.arrows().length?16:-1),Qv(),pD((a=n.promotion())?17:-1,a),Qv(2),yD(n.rows()[7])}},styles:[`[_nghost-%COMP%]{display:block;width:100%}.cb-wrap[_ngcontent-%COMP%]{display:grid;grid-template-columns:auto 1fr;gap:2px 4px;width:100%}.cb-ranks[_ngcontent-%COMP%], .cb-files[_ngcontent-%COMP%]{display:grid;margin:0;padding:0;list-style:none;font:600 .7rem var(--%NS%font-mono);color:var(--%NS%text-soft);text-align:center}.cb-ranks[_ngcontent-%COMP%]{grid-template-rows:repeat(8,1fr);align-items:center}.cb-files[_ngcontent-%COMP%]{grid-column:2;grid-template-columns:repeat(8,1fr)}.cb-frame[_ngcontent-%COMP%]{position:relative;aspect-ratio:1}.cb[_ngcontent-%COMP%]{display:grid;grid-template-rows:repeat(8,1fr);height:100%;overflow:hidden;border-radius:var(--%NS%radius-sm);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}.cb[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.cb-row[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(8,1fr)}.cb-sq[_ngcontent-%COMP%]{position:relative;background:#a97f5b}.cb-light[_ngcontent-%COMP%]{background:#ecdcc0}.cb-last[_ngcontent-%COMP%]{background:#c8a646}.cb-light.cb-last[_ngcontent-%COMP%]{background:#eedc84}.cb-sel[_ngcontent-%COMP%], .cb-light.cb-sel[_ngcontent-%COMP%]{background:#8fb8e0}.cb-check[_ngcontent-%COMP%]{background:radial-gradient(circle,#ff5a4a 0 30%,#c8352a 75%)}.cb[_ngcontent-%COMP%]:focus-visible   .cb-cursor[_ngcontent-%COMP%]{box-shadow:inset 0 0 0 3px #1d4ed8,inset 0 0 0 5px #fff}.cb-heat[_ngcontent-%COMP%], .cb-attack[_ngcontent-%COMP%]{position:absolute;inset:0}.cb-attack[_ngcontent-%COMP%]{box-shadow:inset 0 0 0 2px #c0392b;background:repeating-linear-gradient(45deg,transparent 0 6px,rgba(192,57,43,.18) 6px 8px)}.cb-piece[_ngcontent-%COMP%]{position:absolute;inset:4%;width:92%;height:92%;z-index:2;pointer-events:none}.cb-body[_ngcontent-%COMP%]{fill:#f8f4ec;stroke:#24242a;stroke-width:1.6;stroke-linejoin:round}.cb-black[_ngcontent-%COMP%]   .cb-body[_ngcontent-%COMP%]{fill:#2a2a32;stroke:#0b0b0e}.cb-detail[_ngcontent-%COMP%]{fill:none;stroke:#24242a;stroke-width:1.8;stroke-linecap:round}.cb-black[_ngcontent-%COMP%]   .cb-detail[_ngcontent-%COMP%]{stroke:#ece8df}.cb-anim[_ngcontent-%COMP%]{transition:transform .18s ease-out}.cb-lift[_ngcontent-%COMP%]{z-index:5}.cb-dot[_ngcontent-%COMP%], .cb-ring[_ngcontent-%COMP%]{position:absolute;z-index:3;border-radius:50%}.cb-dot[_ngcontent-%COMP%]{inset:37%;background:#1818206b}.cb-ring[_ngcontent-%COMP%]{inset:3%;box-shadow:inset 0 0 0 4px #1818206b}.cb-arrows[_ngcontent-%COMP%]{position:absolute;inset:0;z-index:4;pointer-events:none}.cb-arrow[_ngcontent-%COMP%]{stroke-width:1.6;stroke-linecap:round;opacity:.85}.cb-a-pv[_ngcontent-%COMP%]{stroke:#1d6fd1;fill:#1d6fd1}.cb-a-best[_ngcontent-%COMP%]{stroke:#16864a;fill:#16864a}.cb-a-threat[_ngcontent-%COMP%]{stroke:#d9480f;fill:#d9480f}.cb-a-pin[_ngcontent-%COMP%]{stroke:#7c3aed;fill:#7c3aed}.cb-promo[_ngcontent-%COMP%]{position:absolute;inset:0;z-index:6;display:grid;place-content:center;justify-items:center;gap:10px;border-radius:var(--%NS%radius-sm);background:color-mix(in srgb,var(--%NS%surface) 90%,transparent);color:var(--%NS%heading);font-weight:600}.cb-promo[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.cb-promo-row[_ngcontent-%COMP%]{display:flex;gap:8px}.cb-promo-btn[_ngcontent-%COMP%]{position:relative;width:clamp(44px,12vw,64px);aspect-ratio:1;border:1px solid var(--%NS%border-strong);border-radius:12px;background:#ecdcc0;cursor:pointer}@media(prefers-reduced-motion:reduce){.cb-anim[_ngcontent-%COMP%]{transition:none}}`]})}}return i})();var T=0;var U=1;var $=i=>i&7;var ee=i=>i>>3;var re=(i,o)=>i|o<<3;var $e=1;var We=2;var ze=4;var je=8;var Se=1;var An=2;var Et=4;var rt=8;var lt=16;var ye=(i,o,e=0,t=0)=>i|o<<7|e<<14|t<<17;var te=i=>i&127;var X=i=>i>>7&127;var Pe=i=>i>>14&7;var Je=i=>i>>17;var ne=(i,o)=>o*16+i;var Q=i=>i&7;var oe=i=>i>>4;var be=i=>`abcdefgh`[Q(i)]+(oe(i)+1);function Mt(i){return/^[a-h][1-8]$/.test(i)?ne(i.charCodeAt(0)-97,i.charCodeAt(1)-49):-1}var Ee=Array.from({length:64},(i,o)=>ne(o&7,o>>3));var ct=[33,31,18,14,-14,-18,-31,-33];var et=[17,15,-15,-17];var tt=[16,1,-1,-16];var Xe=[17,16,15,1,-1,-15,-16,-17];function De(i){let o=Pe(i);return be(te(i))+be(X(i))+(o?` pnbrqk`[o]:``)}var Qi=new o(1592640741);var He=()=>Qi.next()*4294967296|0;var Pt=new Int32Array(2048);var Jt=new Int32Array(2048);for(let i=0;i<Pt.length;i++)Pt[i]=He(),Jt[i]=He();var Fn=He();var Dn=He();var Yt=Int32Array.from({length:16},He);var Xt=Int32Array.from({length:16},He);var wt=Int32Array.from({length:8},He);var Tt=Int32Array.from({length:8},He);var Ge=new Uint8Array(128).fill(15);Ge[ne(4,0)]=15&~($e|We);Ge[ne(7,0)]=15&~$e;Ge[ne(0,0)]=15&~We;Ge[ne(4,7)]=15&~(ze|je);Ge[ne(7,7)]=15&~ze;Ge[ne(0,7)]=15&~je;var Ye=2048;var Lt=class i{constructor(){this.board=new Int8Array(128),this.side=T,this.castling=0,this.ep=-1,this.halfmove=0,this.fullmove=1,this.kings=[-1,-1],this.hashHi=0,this.hashLo=0,this.ply=0,this.uMove=new Int32Array(Ye),this.uCaptured=new Int8Array(Ye),this.uCastling=new Int8Array(Ye),this.uEp=new Int16Array(Ye),this.uHalf=new Int32Array(Ye),this.uHashHi=new Int32Array(Ye),this.uHashLo=new Int32Array(Ye)}clone(){let o=new i;return o.board.set(this.board),o.side=this.side,o.castling=this.castling,o.ep=this.ep,o.halfmove=this.halfmove,o.fullmove=this.fullmove,o.kings[0]=this.kings[0],o.kings[1]=this.kings[1],o.hashHi=this.hashHi,o.hashLo=this.hashLo,o}get depth(){return this.ply}computeHash(){let o=0,e=0;for(let t of Ee){let n=this.board[t];n&&(o^=Pt[n*128+t],e^=Jt[n*128+t])}return this.side===U&&(o^=Fn,e^=Dn),o^=Yt[this.castling],e^=Xt[this.castling],this.ep>=0&&(o^=wt[Q(this.ep)],e^=Tt[Q(this.ep)]),[o,e]}refreshHash(){[this.hashHi,this.hashLo]=this.computeHash()}toggle(o,e){this.hashHi^=Pt[o*128+e],this.hashLo^=Jt[o*128+e]}make(o){let e=te(o),t=X(o),n=Je(o),a=this.board,r=a[e],p=this.side,h=this.ply++;this.uMove[h]=o,this.uCastling[h]=this.castling,this.uEp[h]=this.ep,this.uHalf[h]=this.halfmove,this.uHashHi[h]=this.hashHi,this.uHashLo[h]=this.hashLo;let f=0;if(n&Et){let v=t+(p===T?-16:16);f=a[v],this.toggle(f,v),a[v]=0}else a[t]&&(f=a[t],this.toggle(f,t));this.uCaptured[h]=f,this.toggle(r,e),a[e]=0;let g=n&lt?re(Pe(o),p):r;if(a[t]=g,this.toggle(g,t),n&rt){let v=re(4,p),[x,S]=t>e?[e+3,e+1]:[e-4,e-1];a[x]=0,a[S]=v,this.toggle(v,x),this.toggle(v,S)}$(r)===6&&(this.kings[p]=t),this.ep>=0&&(this.hashHi^=wt[Q(this.ep)],this.hashLo^=Tt[Q(this.ep)]),this.ep=n&An?e+t>>1:-1,this.ep>=0&&(this.hashHi^=wt[Q(this.ep)],this.hashLo^=Tt[Q(this.ep)]);let b=this.castling&Ge[e]&Ge[t];b!==this.castling&&(this.hashHi^=Yt[this.castling]^Yt[b],this.hashLo^=Xt[this.castling]^Xt[b],this.castling=b),this.halfmove=f||$(r)===1?0:this.halfmove+1,p===U&&this.fullmove++,this.side=p^1,this.hashHi^=Fn,this.hashLo^=Dn}unmake(){let o=--this.ply,e=this.uMove[o],t=te(e),n=X(e),a=Je(e),r=this.board;this.side=this.side^1;let p=this.side;p===U&&this.fullmove--;let h=a&lt?re(1,p):r[n];r[t]=h,r[n]=0;let f=this.uCaptured[o];if(a&Et?r[n+(p===T?-16:16)]=f:r[n]=f,a&rt){let[g,b]=n>t?[t+3,t+1]:[t-4,t-1];r[g]=r[b],r[b]=0}$(h)===6&&(this.kings[p]=t),this.castling=this.uCastling[o],this.ep=this.uEp[o],this.halfmove=this.uHalf[o],this.hashHi=this.uHashHi[o],this.hashLo=this.uHashLo[o]}isAttacked(o,e){let t=this.board,n=re(1,e);if(e===T){if((o-15&136)===0&&t[o-15]===n||(o-17&136)===0&&t[o-17]===n)return!0}else if((o+15&136)===0&&t[o+15]===n||(o+17&136)===0&&t[o+17]===n)return!0;let a=re(2,e);for(let g of ct){let b=o+g;if((b&136)===0&&t[b]===a)return!0}let r=re(6,e);for(let g of Xe){let b=o+g;if((b&136)===0&&t[b]===r)return!0}let p=re(3,e),h=re(4,e),f=re(5,e);for(let g of et)for(let b=o+g;(b&136)===0;b+=g){let v=t[b];if(v){if(v===p||v===f)return!0;break}}for(let g of tt)for(let b=o+g;(b&136)===0;b+=g){let v=t[b];if(v){if(v===h||v===f)return!0;break}}return!1}inCheck(o=this.side){return this.isAttacked(this.kings[o],o^1)}generatePseudo(o,e=!1){let t=this.board,n=this.side,a=n^1;for(let r=0;r<8;r++)for(let p=0;p<8;p++){let h=r*16+p,f=t[h];if(!f||ee(f)!==n)continue;let g=$(f);if(g===1){this.pawnMoves(h,n,o,e);continue}if(g===2||g===6){for(let v of g===2?ct:Xe){let x=h+v;if(x&136)continue;let S=t[x];S?ee(S)===a&&o.push(ye(h,x,0,Se)):e||o.push(ye(h,x))}g===6&&!e&&this.castleMoves(h,n,o);continue}let b=g===3?et:g===4?tt:Xe;for(let v of b)for(let x=h+v;(x&136)===0;x+=v){let S=t[x];if(!S){e||o.push(ye(h,x));continue}ee(S)===a&&o.push(ye(h,x,0,Se));break}}return o}pawnMoves(o,e,t,n){let a=this.board,r=e===T?16:-16,p=e===T?1:6,h=e===T?7:0,f=(b,v)=>{if(oe(b)===h)for(let x of[5,4,3,2])t.push(ye(o,b,x,v|lt));else t.push(ye(o,b,0,v))},g=o+r;if((g&136)===0&&!a[g]){(!n||oe(g)===h)&&f(g,0);let b=g+r;!n&&oe(o)===p&&!a[b]&&t.push(ye(o,b,0,An))}for(let b of[-1,1]){let v=g+b;if(v&136)continue;let x=a[v];x&&ee(x)!==e?f(v,Se):v===this.ep&&t.push(ye(o,v,0,Se|Et))}}castleMoves(o,e,t){let n=this.board,a=e^1,r=e===T?0:112;if(o!==r+4)return;let p=re(4,e),h=e===T?$e:ze,f=e===T?We:je;this.castling&(h|f)&&this.isAttacked(o,a)||(this.castling&h&&!n[r+5]&&!n[r+6]&&n[r+7]===p&&!this.isAttacked(r+5,a)&&!this.isAttacked(r+6,a)&&t.push(ye(o,r+6,0,rt)),this.castling&f&&!n[r+3]&&!n[r+2]&&!n[r+1]&&n[r]===p&&!this.isAttacked(r+3,a)&&!this.isAttacked(r+2,a)&&t.push(ye(o,r+2,0,rt)))}generateLegal(o=[],e=!1){let t=this.generatePseudo([],e),n=this.side;for(let a of t)this.make(a),this.isAttacked(this.kings[n],this.side)||o.push(a),this.unmake();return o}isLegal(o){let e=this.side;this.make(o);let t=!this.isAttacked(this.kings[e],this.side);return this.unmake(),t}hasLegalEp(){if(this.ep<0)return!1;let o=re(1,this.side),e=this.ep+(this.side===T?-16:16);for(let t of[e-1,e+1])if(!(t&136||this.board[t]!==o)&&this.isLegal(ye(t,this.ep,0,Se|Et)))return!0;return!1}repetitionKey(){let o=this.hashHi,e=this.hashLo;return this.ep>=0&&!this.hasLegalEp()&&(o^=wt[Q(this.ep)],e^=Tt[Q(this.ep)]),(o>>>0).toString(16).padStart(8,`0`)+(e>>>0).toString(16).padStart(8,`0`)}hashHex(){return(this.hashHi>>>0).toString(16).padStart(8,`0`)+(this.hashLo>>>0).toString(16).padStart(8,`0`)}findMove(o,e,t=0){for(let n of this.generateLegal())if(te(n)===o&&X(n)===e&&(Pe(n)===t||!t&&!Pe(n)))return n;return 0}fromUci(o){let e=Mt(o.slice(0,2)),t=Mt(o.slice(2,4)),n=o.length>4?` pnbrqk`.indexOf(o[4]):0;return e<0||t<0||n<0?0:this.findMove(e,t,n)}};var de=[0,100,320,330,500,900,0];var Rn={bishopPair:30,doubledPawn:-15,isolatedPawn:-12,passedMg:[0,5,10,15,25,40,60,0],passedEg:[0,10,20,35,60,90,130,0],rookOpenFile:20,rookSemiOpenFile:10,mobility:{2:[4,4],3:[5,5],4:[2,4],5:[1,2]},mobilityBaseline:{2:4,3:6,4:7,5:13},center:10,extendedCenter:4,shieldNear:12,shieldFar:6,shieldMissing:-14,phase:[0,0,1,1,2,4,0]};var Vn={1:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],2:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],3:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],4:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],5:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],6:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};var Zi=G(F({},Vn),{1:[0,0,0,0,0,0,0,0,80,80,80,80,80,80,80,80,50,50,50,50,50,50,50,50,30,30,30,30,30,30,30,30,15,15,15,15,15,15,15,15,5,5,5,5,5,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],6:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]});var Yi=(i,o)=>o===T?(7-oe(i))*8+Q(i):oe(i)*8+Q(i);var It={pst:!1,pawns:!1,bishopPair:!1,rooks:!1,mobility:!1,center:!1,kingSafety:!1};var we={pst:!0,pawns:!0,bishopPair:!0,rooks:!0,mobility:!0,center:!0,kingSafety:!0};var Xi=new Set([51,52,67,68]);var Ji=new Set([34,35,36,37,50,53,66,69,82,83,84,85]);function en(i,o=we){let e=i.board,t=Rn,n={material:[0,0],pst:[0,0],pawns:[0,0],bishopPair:[0,0],rooks:[0,0],mobility:[0,0],center:[0,0],kingSafety:[0,0]},a=[new Int8Array(8),new Int8Array(8)],r=[0,0],p=0;for(let b=0;b<8;b++)for(let v=0;v<8;v++){let x=b*16+v,S=e[x];if(!S)continue;let P=$(S),V=ee(S),A=V===T?1:-1;if(n.material[0]+=A*de[P],n.material[1]+=A*de[P],p+=t.phase[P],o.pst){let q=Yi(x,V);n.pst[0]+=A*Vn[P][q],n.pst[1]+=A*Zi[P][q]}if(P===1?a[V][v]++:P===3&&r[V]++,o.center&&P!==6&&(Xi.has(x)?n.center[0]+=A*t.center:Ji.has(x)&&(n.center[0]+=A*t.extendedCenter)),o.mobility&&P>=2&&P<=5){let q=eo(i,x,P,V)-t.mobilityBaseline[P],[ae,K]=t.mobility[P];n.mobility[0]+=A*q*ae,n.mobility[1]+=A*q*K}}if(o.bishopPair){for(let b of[T,U])if(r[b]>=2){let v=b===T?1:-1;n.bishopPair[0]+=v*t.bishopPair,n.bishopPair[1]+=v*t.bishopPair}}if(o.pawns||o.rooks)for(let b=0;b<8;b++)for(let v=0;v<8;v++){let x=b*16+v,S=e[x];if(!S)continue;let P=$(S),V=ee(S),A=V===T?1:-1,q=a[V],ae=a[V^1];if(o.pawns&&P===1){if(q[v]>1&&(n.pawns[0]+=A*t.doubledPawn/q[v]*(q[v]-1),n.pawns[1]+=A*t.doubledPawn/q[v]*(q[v]-1)),(v===0||!q[v-1])&&(v===7||!q[v+1])&&(n.pawns[0]+=A*t.isolatedPawn,n.pawns[1]+=A*t.isolatedPawn),to(i,x,V)){let K=V===T?b:7-b;n.pawns[0]+=A*t.passedMg[K],n.pawns[1]+=A*t.passedEg[K]}}else if(o.rooks&&P===4&&!q[v]){let K=ae[v]?t.rookSemiOpenFile:t.rookOpenFile;n.rooks[0]+=A*K,n.rooks[1]+=A*K}}if(o.kingSafety)for(let b of[T,U]){let v=b===T?1:-1;n.kingSafety[0]+=v*no(i,b)}let h=Math.min(24,p),f=([b,v])=>Math.round((b*h+v*(24-h))/24),g={material:f(n.material),pst:f(n.pst),pawns:f(n.pawns),bishopPair:f(n.bishopPair),rooks:f(n.rooks),mobility:f(n.mobility),center:f(n.center),kingSafety:f(n.kingSafety),phase:h,total:0};return g.total=g.material+g.pst+g.pawns+g.bishopPair+g.rooks+g.mobility+g.center+g.kingSafety,g}function dt(i,o=we){let e=en(i,o).total;return i.side===T?e:-e}function eo(i,o,e,t){let n=i.board,a=0;if(e===2){for(let p of ct){let h=o+p;!(h&136)&&(!n[h]||ee(n[h])!==t)&&a++}return a}let r=e===3?et:e===4?tt:Xe;for(let p of r)for(let h=o+p;(h&136)===0;h+=p){if(!n[h]){a++;continue}ee(n[h])!==t&&a++;break}return a}function to(i,o,e){let t=1|(e^1)<<3,n=e===T?16:-16,a=Q(o);for(let r=o+n;(r&136)===0;r+=n)for(let p of[-1,0,1]){let h=a+p;if(!(h<0||h>7)&&i.board[(r&112)+h]===t)return!1}return!0}function no(i,o){let e=i.kings[o],t=Rn,n=1|o<<3,a=o===T?16:-16,r=o===T?0:7;if(oe(e)!==r&&oe(e)!==r+(o===T?1:-1))return 0;let p=0;for(let h of[-1,0,1]){let f=Q(e)+h;if(f<0||f>7)continue;let g=e+a+h,b=g+a;(g&136)===0&&i.board[g]===n?p+=t.shieldNear:(b&136)===0&&i.board[b]===n?p+=t.shieldFar:p+=t.shieldMissing}return p}var tn=[``,``,`N`,`B`,`R`,`Q`,`K`];function Le(i,o,e=i.generateLegal()){let t=te(o),n=X(o),a=Je(o),r=$(i.board[t]),p;if(a&rt)p=n>t?`O-O`:`O-O-O`;else if(r===1){p=a&Se?`abcdefgh`[Q(t)]+`x`+be(n):be(n);let h=Pe(o);h&&(p+=`=`+tn[h])}else{let h=e.filter(g=>g!==o&&X(g)===n&&$(i.board[te(g)])===r).map(te),f=``;if(h.length){let g=h.some(v=>Q(v)===Q(t)),b=h.some(v=>oe(v)===oe(t));g?b?f=be(t):f=String(oe(t)+1):f=`abcdefgh`[Q(t)]}p=tn[r]+f+(a&Se?`x`:``)+be(n)}return i.make(o),i.inCheck()&&(p+=i.generateLegal().length?`+`:`#`),i.unmake(),p}function qn(i){let o=i.trim().replace(/[+#!?]+$/g,``).replace(/e\.p\.$/i,``).replace(/0/g,`O`);return o=o.replace(/^([a-h](?:x[a-h])?[18])([NBRQ])$/,`$1=$2`),o}function Bn(i,o){let e=qn(o);if(!e)return 0;let t=i.generateLegal(),n=0;for(let v of t)if(qn(Le(i,v,t))===e){if(n)return 0;n=v}if(n)return n;let a=/^([NBRQK])([a-h]?)([1-8]?)(x?)([a-h][1-8])$/.exec(e);if(!a)return 0;let[,r,p,h,,f]=a,g=tn.indexOf(r),b=t.filter(v=>{let x=te(v);return $(i.board[x])===g&&be(X(v))===f&&(!p||`abcdefgh`[Q(x)]===p)&&(!h||String(oe(x)+1)===h)});return b.length===1?b[0]:0}var Ot=class{constructor(o=4){this.age=1,this.used=0,this.probes=0,this.hits=0,this.stores=0,this.replacements=0,this.rejected=0,this.collisions=0;let e=Math.max(1024,Math.floor(o*1024*1024/19));this.size=2**Math.floor(Math.log2(e)),this.mask=this.size-1,this.keyHi=new Int32Array(this.size),this.keyLo=new Int32Array(this.size),this.moves=new Int32Array(this.size),this.scores=new Int32Array(this.size),this.depths=new Int8Array(this.size),this.bounds=new Uint8Array(this.size),this.ages=new Uint8Array(this.size)}newSearch(){this.age=this.age%255+1,this.probes=this.hits=this.stores=this.replacements=this.rejected=this.collisions=0}clear(){this.bounds.fill(0),this.ages.fill(0),this.used=0,this.newSearch()}probe(o,e){this.probes++;let t=e&this.mask;return this.bounds[t]===0?null:this.keyHi[t]!==o||this.keyLo[t]!==e?(this.collisions++,null):(this.hits++,{move:this.moves[t],score:this.scores[t],depth:this.depths[t],bound:this.bounds[t]})}store(o,e,t,n,a,r){let p=e&this.mask,h=this.bounds[p]!==0,f=h&&this.keyHi[p]===o&&this.keyLo[p]===e;if(h&&this.ages[p]===this.age&&t<this.depths[p]&&!(f&&a===1)){this.rejected++;return}h?f||this.replacements++:this.used++,this.keyHi[p]=o,this.keyLo[p]=e,this.moves[p]=r||(f?this.moves[p]:0),this.scores[p]=n,this.depths[p]=t,this.bounds[p]=a,this.ages[p]=this.age,this.stores++}stats(){return{entries:this.size,bytes:this.size*19,used:this.used,probes:this.probes,hits:this.hits,stores:this.stores,replacements:this.replacements,rejected:this.rejected,collisions:this.collisions}}};var it=1e5;var _e=it-1e3;var le=1e6;var nt=128;var Te={pv:!1,tt:!1,mvvLva:!1,promotions:!1,killers:!1,history:!1};var Ie={pv:!0,tt:!0,mvvLva:!0,promotions:!0,killers:!0,history:!0};var Hn={algorithm:`alphabeta`,maxDepth:4,timeMs:1e3,iterative:!1,quiescence:!1,qMaxDepth:8,useTT:!1,ordering:Te,features:we,randomness:0,timeManagement:!1,seed:1,treeDepth:0,treeLimit:1500,exactRoot:!1};var ft=class extends Error{};var io=i=>Math.abs(i)>_e?Math.sign(i)*Math.ceil((it-Math.abs(i))/2):null;var Re=class{constructor(){this.tt=null,this.ttMb=0,this.opts=Hn,this.deadline=0,this.started=0,this.stats={nodes:0,qnodes:0,cutoffs:0,firstMoveCutoffs:0,seldepth:0},this.killers=Array.from({length:nt},()=>[0,0]),this.history=new Int32Array(32768),this.pvTable=Array.from({length:nt},()=>new Int32Array(nt)),this.pvLength=new Int32Array(nt),this.prevPv=[],this.pathHi=[],this.pathLo=[],this.treeCount=0}ensureTT(o){return(!this.tt||this.ttMb!==o)&&(this.tt=new Ot(o),this.ttMb=o),this.tt}clearTables(){this.tt?.clear(),this.history.fill(0);for(let o of this.killers)o[0]=o[1]=0}search(o,e={},t=[],n,a=4){this.opts=F(F({},Hn),e);let r=this.opts;this.pos=o.clone(),this.started=performance.now(),this.deadline=this.started+r.timeMs,this.stats={nodes:0,qnodes:0,cutoffs:0,firstMoveCutoffs:0,seldepth:0},this.pathHi=t.map(f=>f[0]),this.pathLo=t.map(f=>f[1]),(!this.pathHi.length||this.pathHi[this.pathHi.length-1]!==o.hashHi)&&(this.pathHi.push(o.hashHi),this.pathLo.push(o.hashLo)),this.prevPv=[];for(let f of this.killers)f[0]=f[1]=0;for(let f=0;f<this.history.length;f++)this.history[f]>>=1;(r.useTT?this.ensureTT(a):null)?.newSearch();let h=this.pos.generateLegal();if(!h.length)throw new Error(`Sem lances legais: a partida já terminou`);switch(r.algorithm){case`random`:return this.finish(h[Math.floor(c(r.seed)()*h.length)],0,0,[],[],!1,!1,null);case`greedy`:return this.greedy(h);case`minimax`:return this.rootMinimax(h,n);default:return this.rootAlphaBeta(h,n)}}checkTime(){if((this.stats.nodes&1023)===0&&performance.now()>this.deadline)throw new ft}greedy(o){let e=c(this.opts.seed),t=this.pos,n=o[0],a=-le;for(let r of o){this.stats.nodes++,t.make(r);let p;t.generateLegal().length?p=-dt(t,this.opts.features)+Math.round((e()*2-1)*this.opts.randomness):p=t.inCheck()?it-1:0,t.unmake(),p>a&&(a=p,n=r)}return this.finish(n,a,1,[n],[],!1,!1,null)}minimax(o,e,t){if(this.stats.nodes++,this.checkTime(),e>this.stats.seldepth&&(this.stats.seldepth=e),this.pvLength[e]=0,e>0&&this.isDrawByRule())return 0;if(o===0)return dt(this.pos,this.opts.features);let n=this.pos.generateLegal();if(!n.length)return this.pos.inCheck()?-it+e:0;let a=-le;for(let r of n){let p=this.record(t,r,e,-le,le);this.push(r);let h=-this.minimax(o-1,e+1,p);this.pop(),p&&(p.score=h),h>a&&(a=h,this.updatePv(e,r))}return a}rootMinimax(o,e){let t=Math.max(1,this.opts.maxDepth),n=this.opts.iterative?1:t,a=[],r=0,p=0,h=[],f=0,g=null,b=!1,v=0,x=-le;for(let P=n;P<=t;P++){let V=this.newTree();g??=V;let A=0,q=-le;try{this.pvLength[0]=0;for(let K of o){let Fe=this.record(V,K,0,-le,le);this.push(K);let ue=-this.minimax(P-1,1,Fe);this.pop(),Fe&&(Fe.score=ue),ue>q&&(q=ue,A=K,this.updatePv(0,K)),!f&&ue>x&&(x=ue,v=K)}}catch(K){if(!(K instanceof ft))throw K;b=!0;break}f=P,r=A,p=q,h=this.currentPv(),g=V;let ae=this.iteration(P,q,h);if(a.push(ae),e?.(ae),Math.abs(q)>_e)break}let S=!1;return f||(S=!v,r=v||o[0],p=v?x:0,h=[r]),this.finish(r,p,f,h,a,b,S,g)}alphaBeta(o,e,t,n,a){let r=this.pos;if(o<=0)return this.opts.quiescence?this.quiesce(e,t,n,0):this.leaf(n);if(this.stats.nodes++,this.checkTime(),n>this.stats.seldepth&&(this.stats.seldepth=n),this.pvLength[n]=0,n>0&&this.isDrawByRule())return 0;if(n>=nt-1)return dt(r,this.opts.features);let p=this.opts.useTT?this.tt:null,h=0;if(p){let x=p.probe(r.hashHi,r.hashLo);if(x&&(h=x.move,n>0&&x.depth>=o)){let S=oo(x.score,n);if(x.bound===1||x.bound===2&&S>=t||x.bound===3&&S<=e)return S}}let f=r.generateLegal();if(!f.length)return r.inCheck()?-it+n:0;this.order(f,n,h);let g=e,b=-le,v=0;for(let x=0;x<f.length;x++){let S=f[x],P=this.record(a,S,n,e,t);this.push(S);let V=-this.alphaBeta(o-1,-t,-e,n+1,P);if(this.pop(),P&&(P.score=V),V>b&&(b=V,v=S),V>e&&(e=V,this.updatePv(n,S)),e>=t){this.stats.cutoffs++,x===0&&this.stats.firstMoveCutoffs++,P&&(P.cutoff=!0),a&&(a.pruned+=f.length-x-1),Je(S)&(Se|lt)||this.rememberQuiet(S,n,o);break}}if(p){let x=b<=g?3:b>=t?2:1;p.store(r.hashHi,r.hashLo,o,Gn(b,n),x,v)}return b}quiesce(o,e,t,n){this.stats.nodes++,this.stats.qnodes++,this.checkTime(),t>this.stats.seldepth&&(this.stats.seldepth=t),this.pvLength[t]=0;let a=dt(this.pos,this.opts.features);if(a>=e||(a>o&&(o=a),n>=this.opts.qMaxDepth||t>=nt-1))return a;let r=this.pos.generateLegal([],!0);this.orderCaptures(r);for(let p of r){this.push(p);let h=-this.quiesce(-e,-o,t+1,n+1);if(this.pop(),h>=e)return this.stats.cutoffs++,h;h>o&&(o=h)}return o}leaf(o){return this.stats.nodes++,o>this.stats.seldepth&&(this.stats.seldepth=o),this.pvLength[o]=0,dt(this.pos,this.opts.features)}rootAlphaBeta(o,e){let t=this.opts,n=t.iterative?1:Math.max(1,t.maxDepth),a=[],r=0,p=0,h=[],f=0,g=null,b=!1,v=0,x=-le,S=[];for(let A=n;A<=t.maxDepth;A++){let q=this.newTree(),ae=o.slice();this.order(ae,0,this.tt&&t.useTT?this.tt.probe(this.pos.hashHi,this.pos.hashLo)?.move??0:0);let K=-le,Fe=le,ue=0,xe=-le,ot=[];try{this.pvLength[0]=0;for(let ce=0;ce<ae.length;ce++){let Me=ae[ce],ht=this.record(q,Me,0,K,Fe);this.push(Me);let Ce=-this.alphaBeta(A-1,-Fe,t.exactRoot?le:-K,1,ht);this.pop(),ht&&(ht.score=Ce),ot.push([Me,Ce]),Ce>xe&&(xe=Ce,ue=Me),Ce>K&&(K=Ce,this.updatePv(0,Me)),Ce>x&&!f&&(x=Ce,v=Me)}}catch(ce){if(!(ce instanceof ft))throw ce;b=!0;break}f=A,S=ot,r=ue,p=xe,h=this.currentPv(),this.prevPv=h,g=q,this.tt&&t.useTT&&this.tt.store(this.pos.hashHi,this.pos.hashLo,A,Gn(xe,0),1,ue);let at=this.iteration(A,xe,h);if(a.push(at),e?.(at),Math.abs(xe)>_e||t.timeManagement&&performance.now()-this.started>t.timeMs*.5)break}let P=!1;if(!f)if(v)r=v,p=x,h=[v];else{let A=o.slice();this.order(A,0,0),r=A[0],p=0,h=[r],P=!0}let V=this.finish(r,p,f,h,a,b,P,g);if(t.exactRoot){let A=this.pos;V.rootMoves=S.sort((q,ae)=>ae[1]-q[1]).map(([q,ae])=>({uci:De(q),san:Le(A,q),score:ae}))}return V}order(o,e,t){let n=this.opts.ordering,a=this.pos.board,r=n.pv&&this.prevPv.length>e?this.prevPv[e]:0,p=this.killers[e]??[0,0],h=this.pos.side,f=new Map;for(let g of o){let b=0,v=Je(g);if(r&&g===r)b=4e6;else if(n.tt&&t&&g===t)b=3e6;else if(n.mvvLva&&v&Se)b=2e6+de[a[X(g)]?$(a[X(g)]):1]*10-de[$(a[te(g)])]/10;else n.promotions&&v&lt?b=19e5+de[Pe(g)]:n.killers&&g===p[0]?b=18e5:n.killers&&g===p[1]?b=17e5:n.history&&(b=this.history[h*16384+te(g)*128+X(g)]);f.set(g,b)}o.sort((g,b)=>f.get(b)-f.get(g))}orderCaptures(o){if(!this.opts.ordering.mvvLva)return;let e=this.pos.board,t=n=>{return de[e[X(n)]?$(e[X(n)]):1]*10-de[$(e[te(n)])]/10+(Pe(n)?de[Pe(n)]:0)};o.sort((n,a)=>t(a)-t(n))}rememberQuiet(o,e,t){let n=this.killers[e];n&&n[0]!==o&&(n[1]=n[0],n[0]=o);let a=this.pos.side*16384+te(o)*128+X(o);this.history[a]=Math.min(1e6,this.history[a]+t*t)}push(o){this.pos.make(o),this.pathHi.push(this.pos.hashHi),this.pathLo.push(this.pos.hashLo)}pop(){this.pos.unmake(),this.pathHi.pop(),this.pathLo.pop()}isDrawByRule(){let o=this.pos;if(o.halfmove>=100)return!(o.inCheck()&&!o.generateLegal().length);let e=this.pathHi.length-1,t=Math.max(0,e-o.halfmove);for(let n=e-2;n>=t;n-=2)if(this.pathHi[n]===o.hashHi&&this.pathLo[n]===o.hashLo)return!0;return!1}updatePv(o,e){let t=this.pvTable[o];t[0]=e;let n=this.pvTable[o+1],a=o+1<nt?this.pvLength[o+1]:0;for(let r=0;r<a;r++)t[r+1]=n[r];this.pvLength[o]=a+1}currentPv(){return Array.from(this.pvTable[0].subarray(0,this.pvLength[0]))}iteration(o,e,t){let n=this.opts.useTT&&this.tt?this.tt.stats():null;return{depth:o,score:e,nodes:this.stats.nodes,ms:performance.now()-this.started,pv:t.map(De),cutoffs:this.stats.cutoffs,ttHitRate:n&&n.probes?n.hits/n.probes:0}}newTree(){return this.treeCount=0,this.opts.treeDepth?{uci:``,san:``,ply:0,alpha:-le,beta:le,score:0,cutoff:!1,pruned:0,hidden:0,inPv:!0,children:[]}:null}record(o,e,t,n,a){if(!o)return null;if(t>=this.opts.treeDepth||this.treeCount>=this.opts.treeLimit)return o.hidden++,null;this.treeCount++;let r={uci:De(e),san:``,ply:t+1,alpha:n,beta:a,score:0,cutoff:!1,pruned:0,hidden:0,inPv:!1,children:[]};return o.children.push(r),r}finish(o,e,t,n,a,r,p,h){let f=performance.now()-this.started,g=this.pos;for(;g.depth>0;)g.unmake();let b=[];for(let x of n)b.push(Le(g,x)),g.make(x);for(;g.depth>0;)g.unmake();h&&ao(g,h,n.map(De));return{move:o,uci:De(o),san:Le(g,o),score:e,scoreWhite:g.side===T?e:-e,mateIn:io(e),depth:t,stats:F({},this.stats),ms:f,nps:f>0?Math.round(this.stats.nodes/(f/1e3)):0,pv:n.map(De),pvSan:b,iterations:a,tt:this.opts.useTT&&this.tt?this.tt.stats():null,aborted:r,fallback:p,tree:h,algorithm:this.opts.algorithm,rootMoves:[]}}};var Gn=(i,o)=>i>_e?i+o:i<-_e?i-o:i;var oo=(i,o)=>i>_e?i-o:i<-_e?i+o:i;function ao(i,o,e){let t=(n,a)=>{for(let r of n.children){let p=i.fromUci(r.uci);p&&(r.san=Le(i,p),r.inPv=a&&e[n.ply]===r.uci,i.make(p),t(r,r.inPv),i.unmake())}};t(o,!0)}function Ue(i){if(Math.abs(i)>_e){let e=Math.ceil((it-Math.abs(i))/2);return`#${i>0?``:`-`}${e}`}let o=i/100;return(o>0?`+`:o<0?`−`:``)+Math.abs(o).toFixed(2)}function $n(i){return i<=-9e5?`−∞`:i>=9e5?`+∞`:Ue(i)}var Wn=i=>Math.round(i).toLocaleString(`pt-BR`);var zn=i=>i>=100?Math.round(i).toString():i.toFixed(1);var jn=i=>i===null?`—`:`${(i*100).toFixed(1)}%`;function so(i,o){if(i&1&&(Gc(0,`p`,2),lw(1),zc()),i&2){let e=xD();Qv(),yh(e.emptyText())}}function ro(i,o){if(i&1&&(_u(),zp(0,`line`),Gc(1,`text`,7),lw(2),zc()),i&2){let e=o.$implicit,t=xD(2),n=Ew(0);XD(e===0?`ev-zero`:`ev-grid`),Wp(`x1`,t.pad.left)(`x2`,t.w-t.pad.right)(`y1`,n.y(e))(`y2`,n.y(e)),Qv(),Wp(`x`,t.pad.left-5)(`y`,n.y(e)+3),Qv(),yh(e===0?`0`:(e>0?`+`:`−`)+t.Math.abs(e/100))}}function lo(i,o){if(i&1&&(_u(),zp(0,`line`,11)(1,`circle`,12)),i&2){xD();let e=Ew(9),t=xD(),n=Ew(0);Wp(`x1`,n.x(e))(`x2`,n.x(e))(`y1`,t.pad.top)(`y2`,t.h-t.pad.bottom),Qv(),Wp(`cx`,n.x(e))(`cy`,n.y(t.clamp(t.points()[e].value)))}}function co(i,o){if(i&1&&(Gc(0,`span`),lw(1),Gc(2,`strong`),lw(3),zc()()),i&2){let e=o,t=xD(2);Qv(),Yc(``,t.points()[e].label,`: `),Qv(2),yh(t.fmt(t.points()[e].value))}}function po(i,o){if(i&1&&(Gc(0,`span`),lw(1),Gc(2,`strong`),lw(3),zc()()),i&2){let e=xD(2);Qv(),Yc(``,e.points()[0].label,`: `),Qv(2),yh(e.fmt(e.points()[0].value))}}function mo(i,o){if(i&1&&(Gc(0,`span`),lw(1),zc()),i&2){let e=xD(2);Qv(),yh(e.hint())}}function ho(i,o){if(i&1&&(Gc(0,`tr`)(1,`th`,13),lw(2),zc(),Gc(3,`td`),lw(4),zc()()),i&2){let e=o.$implicit,t=xD(2);Qv(2),yh(e.label),Qv(2),yh(t.fmt(e.value))}}function uo(i,o){if(i&1){let e=TD();_u(),Gc(0,`svg`,3),Xp(`pointermove`,function(n){hu(e);let a=xD();return gu(a.pointer(n))})(`pointerleave`,function(){hu(e);let n=xD();return gu(n.hover.set(null))})(`keydown`,function(n){hu(e);let a=xD();return gu(a.key(n))})(`blur`,function(){hu(e);let n=xD();return gu(n.hover.set(null))}),mD(1,ro,3,9,null,null,gD),zp(3,`path`,4)(4,`path`,5),Gc(5,`text`,6),lw(6),zc(),Gc(7,`text`,7),lw(8),zc(),_h(9),dD(10,lo,2,6),zc(),Nu(),Gc(11,`p`,8),dD(12,co,4,2,`span`)(13,po,4,2,`span`)(14,mo,2,1,`span`),zc(),Gc(15,`details`,9)(16,`summary`),lw(17),zc(),Gc(18,`div`,10)(19,`table`)(20,`tbody`),mD(21,ho,5,2,`tr`,null,hD),zc()()()()}if(i&2){let e,t=xD();Wp(`viewBox`,`0 0 `+t.w+` `+t.h)(`aria-label`,t.summary()),Qv(),yD(t.ticks),Qv(2),Wp(`d`,t.area()),Qv(),Wp(`d`,t.line()),Qv(),Wp(`x`,t.pad.left)(`y`,t.h-6),Qv(),yh(t.points()[0].label),Qv(),Wp(`x`,t.w-t.pad.right)(`y`,t.h-6),Qv(),yh(t.points()[t.points().length-1].label),Qv();let n=vw(t.hover());Qv(),pD(n!==null?10:-1),Qv(2),pD((e=t.hover())?12:t.hover()===0?13:14,e),Qv(5),yh(t.tableLabel()),Qv(),Wp(`aria-label`,t.title()),Qv(3),yD(t.points())}}var Nt=340;var Un=150;var Oe={left:40,right:12,top:10,bottom:22};var nn=1e3;var Kn=(()=>{class i{constructor(){this.title=HP.required(),this.points=HP.required(),this.emptyText=HP(``),this.tableLabel=HP(``),this.hint=HP(``),this.w=Nt,this.h=Un,this.pad=Oe,this.hover=Go$1(null),this.Math=Math,this.fmt=Ue,this.range=Pw(()=>{let e=Math.max(50,...this.points().map(t=>Math.abs(this.clamp(t.value))));return[100,200,500,1e3].find(t=>t>=e)??nn}),this.scales=Pw(()=>{let e=this.points().length,t=this.range(),n=Nt-Oe.left-Oe.right,a=Un-Oe.top-Oe.bottom;return{x:r=>Oe.left+(e<=1?n/2:r/(e-1)*n),y:r=>Oe.top+a/2-r/t*(a/2)}}),this.line=Pw(()=>{let e=this.scales();return this.points().map((t,n)=>`${n?`L`:`M`}${e.x(n).toFixed(1)},${e.y(this.clamp(t.value)).toFixed(1)}`).join(``)}),this.area=Pw(()=>{let e=this.scales(),t=this.points();return t.length?`${this.line()}L${e.x(t.length-1).toFixed(1)},${e.y(0).toFixed(1)}L${e.x(0).toFixed(1)},${e.y(0).toFixed(1)}Z`:``}),this.summary=Pw(()=>{let e=this.points(),t=e[e.length-1];return`${this.title()}: ${e.length} \xB7 ${t?`${t.label} ${Ue(t.value)}`:``}`})}get ticks(){let e=this.range();return[-e,0,e]}clamp(e){return Math.max(-nn,Math.min(nn,e))}pointer(e){let t=e.currentTarget.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*Nt,a=this.points().length,r=(n-Oe.left)/(Nt-Oe.left-Oe.right);this.hover.set(Math.max(0,Math.min(a-1,Math.round(r*(a-1)))))}key(e){let t=this.points().length,n=this.hover()??t-1,a={ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:t-1};e.key in a&&(e.preventDefault(),this.hover.set(Math.max(0,Math.min(t-1,a[e.key]))))}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-chess-eval-chart`]],inputs:{title:[1,`title`],points:[1,`points`],emptyText:[1,`emptyText`],tableLabel:[1,`tableLabel`],hint:[1,`hint`]},decls:6,vars:3,consts:[[1,`ev`],[1,`ev-title`],[1,`ev-empty`],[`role`,`img`,`tabindex`,`0`,1,`ev-plot`,3,`pointermove`,`pointerleave`,`keydown`,`blur`],[1,`ev-area`],[1,`ev-line`],[1,`ev-axis`],[`text-anchor`,`end`,1,`ev-axis`],[`aria-live`,`polite`,1,`ev-readout`],[1,`ev-table`],[`tabindex`,`0`,`role`,`region`,1,`ev-wrap`],[1,`ev-cross`],[`r`,`4`,1,`ev-dot`],[`scope`,`row`]],template:function(t,n){t&1&&(_h(0),Gc(1,`figure`,0)(2,`figcaption`,1),lw(3),zc(),dD(4,so,2,1,`p`,2)(5,uo,23,15),zc()),t&2&&(vw(n.scales()),Qv(3),yh(n.title()),Qv(),pD(n.points().length?5:4))},styles:[`.ev[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;min-width:0}.ev-title[_ngcontent-%COMP%]{font:600 .8rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%heading)}.ev-plot[_ngcontent-%COMP%]{width:100%;height:auto;touch-action:pan-y}.ev-plot[_ngcontent-%COMP%]:focus-visible{outline:2px solid var(--%NS%accent)}.ev-grid[_ngcontent-%COMP%]{stroke:var(--%NS%border)}.ev-zero[_ngcontent-%COMP%]{stroke:var(--%NS%text-soft)}.ev-axis[_ngcontent-%COMP%]{font:500 9px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.ev-line[_ngcontent-%COMP%]{fill:none;stroke:#257de0;stroke-width:2;stroke-linejoin:round}.ev-area[_ngcontent-%COMP%]{fill:#257de0;opacity:.14}.ev-cross[_ngcontent-%COMP%]{stroke:var(--%NS%text-soft)}.ev-dot[_ngcontent-%COMP%]{fill:#257de0;stroke:var(--%NS%surface);stroke-width:2}.ev-readout[_ngcontent-%COMP%], .ev-empty[_ngcontent-%COMP%]{margin:0;font-size:.8rem;color:var(--%NS%text-soft)}.ev-readout[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading);font-family:var(--%NS%font-mono)}.ev-table[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{cursor:pointer;font-size:.8rem;color:var(--%NS%accent)}.ev-wrap[_ngcontent-%COMP%]{max-height:180px;overflow:auto;font:.78rem var(--%NS%font-mono)}.ev-wrap[_ngcontent-%COMP%]   table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse}.ev-wrap[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .ev-wrap[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:2px 6px;border-bottom:1px solid var(--%NS%border);text-align:right}`]})}}return i})();var Qn=i=>({$implicit:i});function fo(i,o){if(i&1&&(Ci$1(0,`p`,2),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.empty)}}function vo(i,o){if(i&1&&(Ci$1(0,`option`,6),lw(1),qc()),i&2){let e=o.$implicit,t=xD(2);qp(`value`,e)(`selected`,e===t.depth()),Qv(),yh(e)}}function go(i,o){i&1&&Zp(0)}function bo(i,o){if(i&1){let e=TD();Ci$1(0,`p`,3),lw(1),qc(),Ci$1(2,`div`,4)(3,`label`),lw(4),Ci$1(5,`select`,5),Jp(`change`,function(n){hu(e);let a=xD();return gu(a.depth.set(+n.target.value))}),mD(6,vo,2,3,`option`,6,gD),qc()(),Ci$1(8,`label`)(9,`input`,7),Jp(`change`,function(n){hu(e);let a=xD();return gu(a.pvOnly.set(n.target.checked))}),qc(),lw(10),qc(),Ci$1(11,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.expandAll())}),lw(12),qc(),Ci$1(13,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.collapseAll())}),lw(14),qc()(),Ci$1(15,`ul`,9),xp(16,go,1,0,`ng-container`,10),qc(),Ci$1(17,`p`,11),lw(18),qc()}if(i&2){let e=xD(),t=jD(6),n=Ew(0),a=Ew(1);Qv(),yh(n.summary(e.stats().nodes,e.stats().cutoffs,e.stats().depth)),Qv(3),Yc(` `,n.depthFilter,` `),Qv(),qp(`value`,e.depth()),Qv(),yD(e.depthOptions()),Qv(3),qp(`checked`,e.pvOnly()),Qv(),Yc(` `,n.pvOnly),Qv(2),yh(n.expandAll),Qv(2),yh(n.collapseAll),Qv(),Wp(`aria-label`,n.title),Qv(),qp(`ngTemplateOutlet`,t)(`ngTemplateOutletContext`,Dw(11,Qn,a)),Qv(2),yh(n.note)}}function _o(i,o){if(i&1){let e=TD();Ci$1(0,`button`,23),Jp(`click`,function(){hu(e);let n=xD().$implicit,a=xD(2);return gu(a.toggle(n))}),lw(1),qc()}if(i&2){let e=xD().$implicit,t=Ew(0);xD(2);let n=Ew(0);Wp(`aria-label`,n.expand(e.san))(`aria-expanded`,t),Qv(),yh(t?`−`:`+`)}}function xo(i,o){i&1&&Gp(0,`span`,16)}function Co(i,o){if(i&1&&(Ci$1(0,`span`,20),lw(1),qc()),i&2){xD(3);let e=Ew(0);Qv(),Yc(`✂ `,e.cutoff)}}function ko(i,o){if(i&1&&(Ci$1(0,`span`,21),lw(1),qc()),i&2){let e=xD().$implicit;xD(2);let t=Ew(0);Qv(),yh(t.pruned(e.pruned))}}function yo(i,o){if(i&1&&(Ci$1(0,`span`,21),lw(1),qc()),i&2){let e=xD().$implicit;xD(2);let t=Ew(0);Qv(),yh(t.hidden(e.hidden))}}function So(i,o){i&1&&Zp(0)}function Eo(i,o){if(i&1&&(Ci$1(0,`ul`,22),xp(1,So,1,0,`ng-container`,10),qc()),i&2){let e=xD().$implicit;xD(2);let t=jD(6);Qv(),qp(`ngTemplateOutlet`,t)(`ngTemplateOutletContext`,Dw(2,Qn,e))}}function wo(i,o){if(i&1&&(_h(0),Ci$1(1,`li`,13)(2,`div`,14),dD(3,_o,2,3,`button`,15)(4,xo,1,0,`span`,16),Ci$1(5,`span`,17),lw(6),qc(),Ci$1(7,`span`,18),lw(8),qc(),Ci$1(9,`span`,19),lw(10),qc(),dD(11,Co,2,1,`span`,20),dD(12,ko,2,1,`span`,21),dD(13,yo,2,1,`span`,21),qc(),dD(14,Eo,2,4,`ul`,22),qc()),i&2){let e=o.$implicit,t=xD(2),n=Ew(0),a=e.children.length>0&&e.ply<t.depth(),r=vw(t.open().has(e));Qv(),lh(`ct-pv`,e.inPv),Wp(`aria-expanded`,a?r:null),Qv(2),pD(a?3:4),Qv(3),yh(e.san),Qv(2),yh(t.fmt(e.score)),Qv(),Wp(`title`,n.window),Qv(),vh(`[`,t.bound(e.alpha),`, `,t.bound(e.beta),`]`),Qv(),pD(e.cutoff?11:-1),Qv(),pD(e.pruned?12:-1),Qv(),pD(e.hidden?13:-1),Qv(),pD(a&&r?14:-1)}}function To(i,o){if(i&1&&mD(0,wo,15,14,`li`,12,hD),i&2){let e=o.$implicit,t=xD();yD(t.visible(e))}}var Zn=(()=>{class i{constructor(){this.tree=HP(null),this.text=HP.required(),this.depth=Go$1(2),this.pvOnly=Go$1(!1),this.open=Go$1(new Set),this.maxDepth=Pw(()=>{let e=0,t=a=>{e=Math.max(e,a.ply),a.children.forEach(t)},n=this.tree();return n&&t(n),e}),this.depthOptions=Pw(()=>Array.from({length:Math.max(1,this.maxDepth())},(e,t)=>t+1)),this.stats=Pw(()=>{let e=0,t=0,n=r=>{for(let p of r.children)e++,p.cutoff&&t++,n(p)},a=this.tree();return a&&n(a),{nodes:e,cutoffs:t,depth:this.maxDepth()}}),this.fmt=Ue,this.bound=$n,Fu(()=>{let e=this.tree(),t=new Set;for(let n=e?.children.find(a=>a.inPv);n;n=n.children.find(a=>a.inPv))t.add(n);this.open.set(t),this.depth.set(Math.max(1,this.maxDepth()))})}visible(e){return this.pvOnly()?e.children.filter(t=>t.inPv):e.children}toggle(e){let t=new Set(this.open());t.has(e)?t.delete(e):t.add(e),this.open.set(t)}expandAll(){let e=new Set,t=a=>a.children.forEach(r=>{r.children.length&&r.ply<this.depth()&&e.add(r),t(r)}),n=this.tree();n&&t(n),this.open.set(e)}collapseAll(){this.open.set(new Set)}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-chess-tree`]],inputs:{tree:[1,`tree`],text:[1,`text`]},decls:7,vars:3,consts:[[`nodes`,``],[1,`ct`],[1,`ct-empty`],[1,`ct-summary`],[1,`ct-tools`],[3,`change`,`value`],[3,`value`,`selected`],[`type`,`checkbox`,3,`change`,`checked`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`role`,`tree`,1,`ct-list`],[4,`ngTemplateOutlet`,`ngTemplateOutletContext`],[1,`ct-note`],[`role`,`treeitem`,3,`ct-pv`],[`role`,`treeitem`],[1,`ct-row`],[`type`,`button`,1,`ct-toggle`],[`aria-hidden`,`true`,1,`ct-toggle`],[1,`ct-san`],[1,`ct-score`],[1,`ct-win`],[1,`ct-cut`],[1,`ct-meta`],[`role`,`group`],[`type`,`button`,1,`ct-toggle`,3,`click`]],template:function(t,n){if(t&1&&(_h(0)(1),Ci$1(2,`div`,1),dD(3,fo,2,1,`p`,2)(4,bo,19,13),qc(),xp(5,To,2,0,`ng-template`,null,0,Rw)),t&2){vw(n.text()),Qv();let a=vw(n.tree());Qv(2),pD(!a||!a.children.length?3:4)}},dependencies:[Ei$1],styles:[`.ct[_ngcontent-%COMP%]{display:grid;gap:8px;min-width:0}.ct[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;font-size:.82rem;color:var(--%NS%text-soft)}.ct-tools[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:.85rem}.ct-tools[_ngcontent-%COMP%]   select[_ngcontent-%COMP%]{margin-left:4px;padding:2px 6px;border:1px solid var(--%NS%border-strong);border-radius:6px;background:var(--%NS%surface);color:var(--%NS%text)}.ct-list[_ngcontent-%COMP%], .ct-list[_ngcontent-%COMP%]   ul[_ngcontent-%COMP%]{margin:0;padding:0;list-style:none}.ct-list[_ngcontent-%COMP%]   ul[_ngcontent-%COMP%]{margin-left:14px;border-left:1px dashed var(--%NS%border-strong);padding-left:6px}.ct-list[_ngcontent-%COMP%]{max-height:420px;overflow:auto;font:.8rem var(--%NS%font-mono)}.ct-row[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;padding:2px 0}.ct-toggle[_ngcontent-%COMP%]{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;border:1px solid var(--%NS%border-strong);border-radius:4px;background:var(--%NS%surface);color:var(--%NS%heading);cursor:pointer}span.ct-toggle[_ngcontent-%COMP%]{border-color:transparent;background:none}.ct-san[_ngcontent-%COMP%]{min-width:4.5ch;font-weight:700;color:var(--%NS%heading)}.ct-pv[_ngcontent-%COMP%] > .ct-row[_ngcontent-%COMP%]   .ct-san[_ngcontent-%COMP%]{color:var(--%NS%accent);text-decoration:underline}.ct-score[_ngcontent-%COMP%]{min-width:6ch;color:var(--%NS%heading)}.ct-win[_ngcontent-%COMP%], .ct-meta[_ngcontent-%COMP%]{color:var(--%NS%text-soft)}.ct-cut[_ngcontent-%COMP%]{padding:0 4px;border:1px solid var(--%NS%warning);border-radius:4px;color:var(--%NS%heading)}`]})}}return i})();var At=`rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`;var Yn=` pnbrqk`;function pt(i){let o=i.trim().split(/\s+/);if(o.length!==6&&o.length!==4)return{ok:!1,error:`fields`};let[e,t,n,a,r=`0`,p=`1`]=o,h=e.split(`/`);if(h.length!==8)return{ok:!1,error:`ranks`};let f=new Lt,g=[0,0];for(let v=0;v<8;v++){let x=7-v,S=0;for(let P of h[v]){if(P>=`1`&&P<=`8`){S+=Number(P);continue}let V=Yn.indexOf(P.toLowerCase());if(V<=0)return{ok:!1,error:`piece-char`};if(S>7)return{ok:!1,error:`rank-length`};let A=P===P.toLowerCase()?U:T;if(V===1&&(x===0||x===7))return{ok:!1,error:`pawn-rank`};let q=ne(S,x);if(f.board[q]=re(V,A),g[A]++,V===6){if(f.kings[A]>=0)return{ok:!1,error:`kings`};f.kings[A]=q}S++}if(S!==8)return{ok:!1,error:`rank-length`}}if(f.kings[0]<0||f.kings[1]<0)return{ok:!1,error:`kings`};if(g[0]>16||g[1]>16)return{ok:!1,error:`too-many-pieces`};if(t!==`w`&&t!==`b`)return{ok:!1,error:`side`};if(f.side=t===`w`?T:U,!/^(-|K?Q?k?q?)$/.test(n)||n===``)return{ok:!1,error:`castling`};let b=[[`K`,$e,ne(4,0),ne(7,0)],[`Q`,We,ne(4,0),ne(0,0)],[`k`,ze,ne(4,7),ne(7,7)],[`q`,je,ne(4,7),ne(0,7)]];for(let[v,x,S,P]of b){if(!n.includes(v))continue;let V=v===`K`||v===`Q`?T:U;if(f.board[S]!==re(6,V)||f.board[P]!==re(4,V))return{ok:!1,error:`castling`};f.castling|=x}if(a!==`-`){let v=Mt(a),x=f.side===T?5:2,S=v+(f.side===T?-16:16),P=v+(f.side===T?16:-16);if(v<0||oe(v)!==x||f.board[v]||f.board[P]||f.board[S]!==re(1,f.side^1))return{ok:!1,error:`en-passant`};f.ep=v}return!/^\d+$/.test(r)||!/^\d+$/.test(p)||Number(p)<1?{ok:!1,error:`counters`}:(f.halfmove=Number(r),f.fullmove=Number(p),f.inCheck(f.side^1)?{ok:!1,error:`opponent-in-check`}:(f.refreshHash(),{ok:!0,position:f}))}function Ve(i){let o=[];for(let t=7;t>=0;t--){let n=``,a=0;for(let r=0;r<8;r++){let p=i.board[ne(r,t)];if(!p){a++;continue}a&&(n+=a),a=0;let h=Yn[$(p)];n+=ee(p)===T?h.toUpperCase():h}a&&(n+=a),o.push(n)}let e=``;return i.castling&$e&&(e+=`K`),i.castling&We&&(e+=`Q`),i.castling&ze&&(e+=`k`),i.castling&je&&(e+=`q`),[o.join(`/`),i.side===T?`w`:`b`,e||`-`,i.ep>=0?be(i.ep):`-`,i.halfmove,i.fullmove].join(` `)}function Ne(i){let o=pt(i);if(!o.ok)throw new Error(`FEN inv\xE1lida (${o.error}): ${i}`);return o.position}var Xn=i=>Q(i)+oe(i)&1;var ei=[`minimax`,`alphabeta`,`ordering`,`tt`,`iterative`];function Mo(i,o,e,t){let n=G(F({},Te),{mvvLva:!0,promotions:!0,killers:!0,history:!0}),a={features:we,quiescence:!1,maxDepth:o===`depth`?e:64,timeMs:o===`depth`?2e4:t,iterative:o===`time`};switch(i){case`minimax`:return G(F({},a),{algorithm:`minimax`,ordering:Te,useTT:!1});case`alphabeta`:return G(F({},a),{algorithm:`alphabeta`,ordering:Te,useTT:!1});case`ordering`:return G(F({},a),{algorithm:`alphabeta`,ordering:n,useTT:!1});case`tt`:return G(F({},a),{algorithm:`alphabeta`,ordering:G(F({},n),{tt:!0}),useTT:!0});case`iterative`:return G(F({},a),{algorithm:`alphabeta`,ordering:Ie,useTT:!0,iterative:!0,maxDepth:o===`depth`?e:64})}}function ti(i,o,e,t,n){let r=new Re().search(Ne(i),Mo(o,e,t,n),[],void 0,4);return{variant:o,mode:e,san:r.san,score:r.score,depth:r.depth,nodes:r.stats.nodes,cutoffs:r.stats.cutoffs,ms:r.ms,nps:r.nps,ttHitRate:Po(r.tt),aborted:r.aborted}}var Po=i=>i&&i.probes?i.hits/i.probes:null;var Ft={algorithm:`alphabeta`,maxDepth:3,timeMs:700,iterative:!0,quiescence:!0,qMaxDepth:8,useTT:!0,ordering:Ie,features:we};var Lo=[[`best`,10],[`good`,50],[`inaccuracy`,100],[`mistake`,250],[`blunder`,1/0]];var Jn=i=>i>_e?2e3:i<-_e?-2e3:Math.max(-2e3,Math.min(2e3,i));function Io(i,o){return o?`best`:Lo.find(([,e])=>i<=e)[0]}function ni(i,o,e,t,n=Ft){let a=Ne(o),r=a.fromUci(e);if(!r||!a.generateLegal().length)return null;let p=a.side===0?1:-1,h=i.search(a,n,t),f,g=h.pvSan;if(h.uci===e)f=h.score;else{let v=a.clone();v.make(r),v.generateLegal().length?f=-i.search(v,n,[...t,[v.hashHi,v.hashLo]]).score:(f=v.inCheck()?1e5:0,g=[])}let b=Math.max(0,Jn(h.score)-Jn(f));return{eval:p*f,bestEval:p*h.score,best:h.uci,bestSan:h.san||Le(a,h.move),pv:g,depth:h.depth,loss:b,classification:Io(b,h.uci===e)}}var Dt=[{minutes:0,increment:0},{minutes:1,increment:0},{minutes:3,increment:2},{minutes:5,increment:0},{minutes:10,increment:0},{minutes:15,increment:10},{minutes:30,increment:0}];var vt=i=>i.minutes?`${i.minutes}+${i.increment}`:`—`;function gt(i){return Number.isInteger(i.minutes)&&i.minutes>=0&&i.minutes<=180&&Number.isInteger(i.increment)&&i.increment>=0&&i.increment<=60}var mt=class{constructor(o,e=()=>performance.now()){this.control=o,this.now=e,this.turn=0,this.startedAt=null;let t=o.minutes*6e4;this.remaining=[t,t]}get enabled(){return this.control.minutes>0}get running(){return this.startedAt!==null}get side(){return this.turn}start(o){this.enabled&&(this.settle(),this.turn=o,this.startedAt=this.now())}press(){this.enabled&&(this.settle(),this.remaining[this.turn]>0&&(this.remaining[this.turn]+=this.control.increment*1e3),this.turn=this.turn^1,this.startedAt!==null&&(this.startedAt=this.now()))}pause(){this.settle(),this.startedAt=null}timeLeft(o){let e=this.remaining[o];return this.startedAt!==null&&o===this.turn&&(e-=this.now()-this.startedAt),Math.max(0,e)}flagged(){return this.enabled&&this.timeLeft(this.turn)<=0?this.turn:null}snapshot(){return{remaining:[this.timeLeft(0),this.timeLeft(1)],turn:this.turn}}restore(o){this.remaining[0]=Math.max(0,o.remaining[0]),this.remaining[1]=Math.max(0,o.remaining[1]),this.turn=o.turn,this.startedAt=null}settle(){if(this.startedAt===null)return;let o=this.now();this.remaining[this.turn]=Math.max(0,this.remaining[this.turn]-(o-this.startedAt)),this.startedAt=o}};function on(i){let o=Math.ceil(i/100)/10;if(o<10)return o.toFixed(1);let e=Math.ceil(i/1e3),t=Math.floor(e/3600),n=Math.floor(e%3600/60),a=String(e%60).padStart(2,`0`);return t?`${t}:${String(n).padStart(2,`0`)}:${a}`:`${n}:${a}`}var ii={"pt-BR":{white:`Brancas`,black:`Pretas`,whiteAdj:`branco`,blackAdj:`preto`,human:`Humano`,modeLabel:`Modo`,modes:{hvc:`Contra o computador`,hvh:`Humano × Humano`,cvc:`Computador × Computador`,analysis:`Análise`},levelLabel:`Dificuldade`,levels:{beginner:`Iniciante`,easy:`Fácil`,intermediate:`Intermediário`,advanced:`Avançado`,expert:`Especialista`,master:`Mestre`},levelHints:{beginner:`Lance legal aleatório.`,easy:`Olha um meio-lance: material com ruído (100 ms).`,intermediate:`Minimax de 2 meios-lances com tabelas peça-casa (250 ms).`,advanced:`Alfa-beta com ordenação, 3 meios-lances, mobilidade, centro e segurança do rei (500 ms).`,expert:`Alfa-beta + quiescência + tabela de transposição Zobrist, 4 meios-lances (1,5 s).`,master:`Aprofundamento iterativo, PV, killers, histórico e gerência de tempo (3 s). Os nomes descrevem a técnica; não são estimativas de Elo.`},colorLabel:`Suas peças`,colors:{white:`Brancas`,black:`Pretas`,random:`Sorteio`},speedLabel:`Velocidade`,speeds:{slow:`Lenta`,normal:`Normal`,fast:`Rápida`},step:`Avançar 1 lance`,cvcStats:{title:`Desempenho por lado (buscas desta partida)`,side:`Lado`,moves:`Lances`,avgMs:`ms médio`,avgNodes:`Nós médios`,avgDepth:`Profundidade média`,empty:`Aparece quando o computador joga.`},clockTitle:`Relógio (minutos + incremento)`,noClock:`Sem relógio`,customClock:`Personalizado`,minutes:`Minutos`,increment:`Incremento (s)`,applyClock:`Aplicar relógio`,customClockError:`Use de 1 a 180 minutos e incremento de 0 a 60 segundos.`,clockNote:`O relógio novo vale a partir da próxima partida. Ele usa tempo monotônico: trocar de aba não o congela.`,newGame:`Nova partida`,wins:`Vitórias`,draws:`Empates`,losses:`Derrotas`,whiteWins:`Vitórias brancas`,blackWins:`Vitórias pretas`,resetStats:`Zerar estatísticas`,assistedNote:`Motor ajustado no Modo Desenvolvedor: esta partida não entra nas estatísticas por dificuldade.`,devOn:`Ativar Modo Desenvolvedor`,devOff:`Desativar Modo Desenvolvedor`,turn:i=>`Vez das ${i}.`,turnCheck:i=>`Xeque! Vez das ${i}.`,thinking:i=>`O computador (${i}) est\xE1 pensando\u2026`,thinkingDepth:(i,o)=>`O computador (${i}) est\xE1 pensando\u2026 profundidade ${o} conclu\xEDda.`,viewingPast:`Vendo um lance anterior. Use ⏭ para voltar à posição atual.`,restoredStatus:`Partida restaurada. Faça um lance ou toque em Retomar.`,setupStatus:`Editor de posição: toque nas casas para colocar ou tirar a peça escolhida.`,result:(i,o)=>`Fim de partida: ${i} (${o}).`,reasons:{checkmate:`xeque-mate`,stalemate:`afogamento`,"dead-position":`posição morta: nenhum lado pode dar mate`,fivefold:`quíntupla repetição`,"seventy-five":`regra dos 75 lances`,threefold:`tripla repetição reivindicada`,"fifty-move":`regra dos 50 lances reivindicada`,agreement:`acordo`,timeout:`tempo esgotado`,"timeout-draw":`tempo esgotado, mas o adversário não pode dar mate`,resignation:`abandono`},boardLabel:`Tabuleiro. Setas movem o cursor, Enter ou Espaço seleciona e joga, Esc cancela.`,squareLabel:(i,o,e)=>`${i}: ${o??`vazia`}${e?` (${e})`:``}`,pieces:[``,`peão`,`cavalo`,`bispo`,`torre`,`dama`,`rei`],selectedState:`selecionada`,targetState:`destino possível`,lastMoveState:`último lance`,checkState:`rei em xeque`,promotion:`Promover o peão para:`,capturedLabel:i=>`Pe\xE7as capturadas pelas ${i}`,clockLabel:(i,o)=>`Rel\xF3gio das ${i}: ${o}`,evalBarLabel:i=>`Avalia\xE7\xE3o est\xE1tica: ${i} (positivo favorece as brancas)`,navLabel:`Navegação e ações`,nav:{first:`Início da partida`,prev:`Lance anterior`,next:`Próximo lance`,last:`Último lance`},flip:`Girar tabuleiro`,undo:`Desfazer`,resign:`Abandonar`,agreement:`Empate por acordo`,claimNow:{threefold:`Reivindicar empate (repetição)`,"fifty-move":`Reivindicar empate (50 lances)`},claimWithMove:`Anunciar lance e reivindicar`,claimArmedHint:`Faça o lance que pretende jogar: se a posição resultante repetir pela 3.ª vez ou completar 50 lances, o empate vale sem jogá-lo; senão, o lance é jogado normalmente.`,claimRejected:`Reivindicação incorreta: pela regra, o lance anunciado foi jogado.`,resume:`Retomar`,confirm:`Confirmar`,cancel:`Cancelar`,confirms:{"new-game":`Abandonar a partida em andamento e começar outra?`,"import-pgn":`Importar o PGN substitui o histórico atual. Continuar?`,"load-fen":`Carregar a FEN substitui o histórico atual. Continuar?`,"apply-setup":`Usar a posição editada substitui o histórico atual. Continuar?`,"delete-variation":`Apagar este lance e todos os seguintes desta linha?`,"clear-games":`Apagar todas as partidas salvas?`,"delete-game":`Apagar esta partida salva?`,"reset-stats":`Zerar as estatísticas de vitórias, derrotas e empates?`,agreement:`Os dois jogadores concordam com o empate?`,resign:`Abandonar a partida?`},historyTitle:`Lances`,historyNavHint:`Histórico de lances. Setas esquerda e direita navegam.`,noMoves:`Nenhum lance ainda.`,copyFen:`Copiar FEN`,copyPgn:`Copiar PGN`,downloadPgn:`Baixar PGN`,fenCopied:`FEN copiada.`,pgnCopied:`PGN copiado.`,copyFailed:`Não foi possível copiar: a área de transferência não está disponível.`,promote:`Tornar linha principal`,deleteFromHere:`Apagar a partir daqui`,comment:`Comentário`,saveComment:`Salvar comentário`,classes:{best:`Melhor`,good:`Bom`,inaccuracy:`Imprecisão`,mistake:`Erro`,blunder:`Erro grave`},classMarks:{best:`★`,good:`✓`,inaccuracy:`?!`,mistake:`?`,blunder:`??`},classNote:`Classificação feita pelo motor local deste projeto (profundidade limitada): é um julgamento aproximado, não uma verdade absoluta. Perda = diferença, em centipeões, entre o melhor lance encontrado e o lance jogado.`,engineError:`O motor encontrou um erro e foi reiniciado.`,analysisTitle:`Análise`,engineTitle:`Motor`,analyzePosition:`Analisar posição`,analyzeGame:`Analisar partida`,analyzingGame:(i,o)=>`Analisando lance ${i} de ${o}\u2026`,bestMoves:i=>`Melhores lances (profundidade ${i}, valores exatos)`,move:`Lance`,evalCol:`Avaliação`,pv:`Variante principal`,analysisNote:`Valores em peões do ponto de vista das brancas. Centipeões medem vantagem estimada; não são probabilidades de vitória.`,positionTitle:`Posição e importação`,loadFen:`Carregar FEN`,setupBoard:`Montar posição`,setupHint:`Escolha uma peça e toque nas casas. Tocar de novo com a mesma peça esvazia a casa.`,palette:`Peças para colocar`,sideToMove:`Lado a jogar`,castlingRights:`Roque`,castleNames:{K:`Brancas O-O`,Q:`Brancas O-O-O`,k:`Pretas O-O`,q:`Pretas O-O-O`},applySetup:`Usar posição`,clearBoard:`Esvaziar tabuleiro`,importPgn:`Importar PGN`,openFile:`Abrir arquivo .pgn`,pgnImported:i=>`PGN importado: ${i} lances (incluindo variantes).`,pgnSubset:`PGN suportado: tags, lances SAN, números de lance, comentários {…} e ;…, variantes ( ), NAGs ($n) e glifos (! ? !! ?? !? ?!). Só a primeira partida do arquivo é lida. O texto é apenas analisado, nunca executado; conteúdo inválido é rejeitado.`,pgnErrors:{"too-long":`Arquivo grande demais (limite de 200 mil caracteres).`,empty:`Nenhuma partida encontrada no texto.`,tag:`Tag PGN mal formada.`,fen:`A tag FEN do PGN é inválida.`,token:`Trecho não reconhecido no PGN.`,"illegal-move":`Lance ilegal ou ambíguo no PGN.`,variation:`Variante com parênteses desbalanceados.`,"too-many-moves":`Lances demais (limite de 4000).`},fenErrors:{fields:`A FEN deve ter 6 campos (ou 4, sem os contadores).`,ranks:`A FEN deve descrever 8 fileiras.`,"rank-length":`Uma fileira não soma 8 casas.`,"piece-char":`Caractere de peça desconhecido.`,kings:`Cada lado precisa de exatamente um rei.`,"pawn-rank":`Há peão na primeira ou na última fileira.`,side:`O lado a jogar deve ser w ou b.`,castling:`Direito de roque sem rei e torre nas casas iniciais.`,"en-passant":`Casa de en passant incoerente com a posição.`,counters:`Contadores de lances inválidos.`,"opponent-in-check":`O lado que não joga está em xeque: posição impossível.`,"too-many-pieces":`Mais de 16 peças de uma cor.`},analysisTable:`Análise lance a lance`,bestAlt:`Melhor alternativa`,evalBest:`Avaliação da melhor`,loss:`Perda (cp)`,classCol:`Classificação`,savedTitle:`Partidas salvas neste navegador`,noSavedGames:`Nenhuma partida concluída ainda. As 20 mais recentes ficam salvas aqui.`,date:`Data`,resultCol:`Resultado`,movesCol:`Lances`,actions:`Ações`,openInAnalysis:`Abrir na Análise`,deleteGame:i=>`Apagar partida de ${i}`,clearGames:`Apagar todas`,devTitle:`Modo Desenvolvedor`,devIntro:`Dados reais do motor que roda no seu navegador (Web Worker): busca, árvore de decisão, avaliação, tabela de transposição e comparação de algoritmos.`,searchTitle:`Última busca`,searchBy:`Quem buscou`,depthCol:`Profundidade`,nodesCol:`Nós`,qnodes:`quiescência`,timeCol:`Tempo`,nps:`nós/s`,cutoffsCol:`Cortes beta`,firstCut:`no 1.º lance`,ttCol:`Acertos na TT`,ttWrites:`Escritas na TT`,ttReplaced:`substituições`,ttRejected:`recusadas`,ttCollisions:`colisões`,flags:`Situação`,abortedFlag:`parou pelo tempo (vale a última profundidade concluída)`,completeFlag:`concluída`,fallbackFlag:`lance de reserva`,iterations:`Iterações`,noSearch:`O computador ainda não jogou nesta partida. Em Análise, use "Analisar posição".`,liveProgress:(i,o,e)=>`Em andamento: profundidade ${i} conclu\xEDda, ${o} n\xF3s, ${e} ms.`,workerNote:(i,o)=>`${i?`Motor em Web Worker`:`Sem suporte a Web Worker: motor na thread principal`}. Buscas canceladas com terminate(): ${o}.`,engineSettings:`Ajustes do motor`,budget:`Orçamento (ms)`,budgetFor:i=>`Or\xE7amento de tempo do n\xEDvel ${i}, em milissegundos`,ttSize:`Tamanho da tabela de transposição`,orderingTitle:`Ordenação de lances (quando o nível usa)`,ordering:{pv:`Variante principal`,tt:`Lance da TT`,mvvLva:`Capturas MVV-LVA`,promotions:`Promoções`,killers:`Lances killer`,history:`Histórico`},resetDev:`Restaurar padrões`,engineSettingsNote:`Ajustes valem para os próximos lances do computador. Partidas com o motor ajustado não contam nas estatísticas por dificuldade.`,evalTitle:`Avaliação estática`,evalTerms:{material:`Material`,pst:`Tabelas peça-casa`,pawns:`Estrutura de peões`,bishopPair:`Par de bispos`,rooks:`Torres em colunas abertas`,mobility:`Mobilidade`,center:`Centro`,kingSafety:`Segurança do rei`},phase:`Fase (24 = meio-jogo)`,total:`Total`,evalNote:`Valores em peões (100 cp = 1 peão), do ponto de vista das brancas, já interpolados pela fase. Não são probabilidades.`,overlaysTitle:`Camadas no tabuleiro`,overlays:{attacks:`Casas atacadas pelo adversário`,heatmap:`Mapa de controle (azul: brancas, laranja: pretas)`,pins:`Cravadas`,threats:`Ameaças contra o lado a jogar`,pv:`Variante principal da última busca`},stateTitle:`Estado da posição`,repKey:`Chave de repetição`,halfmove:`Meios-lances (regra dos 50)`,fullmove:`Lance`,legalCount:`Lances legais`,repetitionCount:`Ocorrências desta posição`,inCheck:`Em xeque`,yes:`sim`,no:`não`,treeTitle:`Árvore de decisão`,compareTitle:`Comparador de algoritmos`,compareIntro:`Roda cada variante na posição atual, com tabelas vazias e a mesma avaliação, sem quiescência.`,compareModeLabel:`Comparar por`,compareModes:{depth:`Profundidade fixa`,time:`Orçamento de tempo`},runCompare:`Comparar`,variantCol:`Variante`,variants:{minimax:`Minimax`,alphabeta:`Alfa-beta`,ordering:`Alfa-beta + ordenação`,tt:`Alfa-beta + ordenação + TT`,iterative:`Aprofundamento iterativo`},compareDepthNote:`Profundidade fixa: todas chegam ao mesmo valor; a diferença está nos nós visitados e no tempo. * = parou pelo limite de segurança de 20 s.`,compareTimeNote:`Orçamento de tempo: todas têm o mesmo tempo; compare a profundidade alcançada. Todas, inclusive o minimax, aprofundam iterativamente e valem pela última profundidade concluída.`,chartsTitle:`Gráficos da partida`,charts:{eval:`Avaliação das buscas`,evalGame:`Avaliação lance a lance`,time:`Tempo por lance (ms)`,nodes:`Nós por lance`,depth:`Profundidade concluída`,ttHit:`Acertos na TT (%)`,ply:`Meio-lance`,empty:`Os gráficos aparecem quando o computador joga.`,table:`Ver dados em tabela`,hint:`Passe o mouse ou use as setas para ler os valores.`},tree:{title:`Árvore de decisão da última busca`,empty:`Ative o Modo Desenvolvedor antes de o computador jogar (ou analise uma posição) para registrar a árvore.`,depthFilter:`Profundidade`,pvOnly:`Só a variante principal`,expandAll:`Expandir tudo`,collapseAll:`Recolher tudo`,cutoff:`corte`,pruned:i=>`${i} podado${i===1?``:`s`}`,hidden:i=>`${i} n\xE3o registrado${i===1?``:`s`}`,window:`Janela alfa-beta na entrada do nó`,expand:i=>`Expandir ou recolher ${i}`,summary:(i,o,e)=>`${i} n\xF3s registrados at\xE9 ${e} meios-lances, ${o} cortes.`,note:`Árvore real e amostrada: registra até 1500 nós dos 3 primeiros meios-lances da última profundidade concluída. Valores do ponto de vista de quem fez o lance.`}},en:{white:`White`,black:`Black`,whiteAdj:`white`,blackAdj:`black`,human:`Human`,modeLabel:`Mode`,modes:{hvc:`Against the computer`,hvh:`Human × Human`,cvc:`Computer × Computer`,analysis:`Analysis`},levelLabel:`Difficulty`,levels:{beginner:`Beginner`,easy:`Easy`,intermediate:`Intermediate`,advanced:`Advanced`,expert:`Expert`,master:`Master`},levelHints:{beginner:`Random legal move.`,easy:`Looks one ply ahead: material with noise (100 ms).`,intermediate:`2-ply minimax with piece-square tables (250 ms).`,advanced:`Alpha-beta with ordering, 3 plies, mobility, center and king safety (500 ms).`,expert:`Alpha-beta + quiescence + Zobrist transposition table, 4 plies (1.5 s).`,master:`Iterative deepening, PV, killers, history and time management (3 s). Names describe the technique; they are not Elo estimates.`},colorLabel:`Your pieces`,colors:{white:`White`,black:`Black`,random:`Random`},speedLabel:`Speed`,speeds:{slow:`Slow`,normal:`Normal`,fast:`Fast`},step:`Step 1 move`,cvcStats:{title:`Performance per side (searches in this game)`,side:`Side`,moves:`Moves`,avgMs:`Avg ms`,avgNodes:`Avg nodes`,avgDepth:`Avg depth`,empty:`Shown once the computer plays.`},clockTitle:`Clock (minutes + increment)`,noClock:`No clock`,customClock:`Custom`,minutes:`Minutes`,increment:`Increment (s)`,applyClock:`Apply clock`,customClockError:`Use 1 to 180 minutes and an increment of 0 to 60 seconds.`,clockNote:`A new clock applies from the next game. It uses monotonic time: switching tabs does not freeze it.`,newGame:`New game`,wins:`Wins`,draws:`Draws`,losses:`Losses`,whiteWins:`White wins`,blackWins:`Black wins`,resetStats:`Reset statistics`,assistedNote:`Engine adjusted in Developer Mode: this game does not count toward per-difficulty statistics.`,devOn:`Enable Developer Mode`,devOff:`Disable Developer Mode`,turn:i=>`${i} to move.`,turnCheck:i=>`Check! ${i} to move.`,thinking:i=>`The computer (${i}) is thinking\u2026`,thinkingDepth:(i,o)=>`The computer (${i}) is thinking\u2026 depth ${o} completed.`,viewingPast:`Viewing an earlier move. Use ⏭ to return to the current position.`,restoredStatus:`Game restored. Make a move or tap Resume.`,setupStatus:`Position editor: tap squares to place or remove the chosen piece.`,result:(i,o)=>`Game over: ${i} (${o}).`,reasons:{checkmate:`checkmate`,stalemate:`stalemate`,"dead-position":`dead position: neither side can mate`,fivefold:`fivefold repetition`,"seventy-five":`75-move rule`,threefold:`threefold repetition claimed`,"fifty-move":`50-move rule claimed`,agreement:`agreement`,timeout:`time out`,"timeout-draw":`time out, but the opponent cannot mate`,resignation:`resignation`},boardLabel:`Board. Arrow keys move the cursor, Enter or Space selects and moves, Esc cancels.`,squareLabel:(i,o,e)=>`${i}: ${o??`empty`}${e?` (${e})`:``}`,pieces:[``,`pawn`,`knight`,`bishop`,`rook`,`queen`,`king`],selectedState:`selected`,targetState:`possible destination`,lastMoveState:`last move`,checkState:`king in check`,promotion:`Promote the pawn to:`,capturedLabel:i=>`Pieces captured by ${i}`,clockLabel:(i,o)=>`${i} clock: ${o}`,evalBarLabel:i=>`Static evaluation: ${i} (positive favors White)`,navLabel:`Navigation and actions`,nav:{first:`Start of game`,prev:`Previous move`,next:`Next move`,last:`Last move`},flip:`Flip board`,undo:`Undo`,resign:`Resign`,agreement:`Draw by agreement`,claimNow:{threefold:`Claim draw (repetition)`,"fifty-move":`Claim draw (50 moves)`},claimWithMove:`Announce move and claim`,claimArmedHint:`Make the move you intend to play: if the resulting position repeats for the 3rd time or completes 50 moves, the draw stands without playing it; otherwise the move is played normally.`,claimRejected:`Incorrect claim: by the rules, the announced move was played.`,resume:`Resume`,confirm:`Confirm`,cancel:`Cancel`,confirms:{"new-game":`Abandon the current game and start another?`,"import-pgn":`Importing the PGN replaces the current history. Continue?`,"load-fen":`Loading the FEN replaces the current history. Continue?`,"apply-setup":`Using the edited position replaces the current history. Continue?`,"delete-variation":`Delete this move and every following move on this line?`,"clear-games":`Delete all saved games?`,"delete-game":`Delete this saved game?`,"reset-stats":`Reset win, loss and draw statistics?`,agreement:`Do both players agree to a draw?`,resign:`Resign the game?`},historyTitle:`Moves`,historyNavHint:`Move history. Left and right arrows navigate.`,noMoves:`No moves yet.`,copyFen:`Copy FEN`,copyPgn:`Copy PGN`,downloadPgn:`Download PGN`,fenCopied:`FEN copied.`,pgnCopied:`PGN copied.`,copyFailed:`Could not copy: the clipboard is not available.`,promote:`Make main line`,deleteFromHere:`Delete from here`,comment:`Comment`,saveComment:`Save comment`,classes:{best:`Best`,good:`Good`,inaccuracy:`Inaccuracy`,mistake:`Mistake`,blunder:`Blunder`},classMarks:{best:`★`,good:`✓`,inaccuracy:`?!`,mistake:`?`,blunder:`??`},classNote:`Classification by this project's local engine (limited depth): an approximate judgment, not absolute truth. Loss = difference, in centipawns, between the best move found and the move played.`,engineError:`The engine hit an error and was restarted.`,analysisTitle:`Analysis`,engineTitle:`Engine`,analyzePosition:`Analyze position`,analyzeGame:`Analyze game`,analyzingGame:(i,o)=>`Analyzing move ${i} of ${o}\u2026`,bestMoves:i=>`Best moves (depth ${i}, exact values)`,move:`Move`,evalCol:`Evaluation`,pv:`Principal variation`,analysisNote:`Values in pawns from White's point of view. Centipawns measure estimated advantage; they are not win probabilities.`,positionTitle:`Position and import`,loadFen:`Load FEN`,setupBoard:`Set up position`,setupHint:`Choose a piece and tap squares. Tapping again with the same piece empties the square.`,palette:`Pieces to place`,sideToMove:`Side to move`,castlingRights:`Castling`,castleNames:{K:`White O-O`,Q:`White O-O-O`,k:`Black O-O`,q:`Black O-O-O`},applySetup:`Use position`,clearBoard:`Clear board`,importPgn:`Import PGN`,openFile:`Open .pgn file`,pgnImported:i=>`PGN imported: ${i} moves (including variations).`,pgnSubset:`Supported PGN: tags, SAN moves, move numbers, {…} and ;… comments, ( ) variations, NAGs ($n) and glyphs (! ? !! ?? !? ?!). Only the first game in the file is read. The text is only parsed, never executed; invalid content is rejected.`,pgnErrors:{"too-long":`File too large (200,000 character limit).`,empty:`No game found in the text.`,tag:`Malformed PGN tag.`,fen:`The PGN's FEN tag is invalid.`,token:`Unrecognized text in the PGN.`,"illegal-move":`Illegal or ambiguous move in the PGN.`,variation:`Variation with unbalanced parentheses.`,"too-many-moves":`Too many moves (4,000 limit).`},fenErrors:{fields:`A FEN must have 6 fields (or 4, without the counters).`,ranks:`A FEN must describe 8 ranks.`,"rank-length":`A rank does not add up to 8 squares.`,"piece-char":`Unknown piece character.`,kings:`Each side needs exactly one king.`,"pawn-rank":`There is a pawn on the first or last rank.`,side:`Side to move must be w or b.`,castling:`Castling right without king and rook on their starting squares.`,"en-passant":`En passant square inconsistent with the position.`,counters:`Invalid move counters.`,"opponent-in-check":`The side not to move is in check: impossible position.`,"too-many-pieces":`More than 16 pieces of one color.`},analysisTable:`Move-by-move analysis`,bestAlt:`Best alternative`,evalBest:`Best move evaluation`,loss:`Loss (cp)`,classCol:`Classification`,savedTitle:`Games saved in this browser`,noSavedGames:`No finished games yet. The 20 most recent are saved here.`,date:`Date`,resultCol:`Result`,movesCol:`Moves`,actions:`Actions`,openInAnalysis:`Open in Analysis`,deleteGame:i=>`Delete game from ${i}`,clearGames:`Delete all`,devTitle:`Developer Mode`,devIntro:`Real data from the engine running in your browser (Web Worker): search, decision tree, evaluation, transposition table and algorithm comparison.`,searchTitle:`Last search`,searchBy:`Searched by`,depthCol:`Depth`,nodesCol:`Nodes`,qnodes:`quiescence`,timeCol:`Time`,nps:`nodes/s`,cutoffsCol:`Beta cutoffs`,firstCut:`on 1st move`,ttCol:`TT hits`,ttWrites:`TT writes`,ttReplaced:`replacements`,ttRejected:`rejected`,ttCollisions:`collisions`,flags:`Status`,abortedFlag:`stopped by time (the last completed depth stands)`,completeFlag:`completed`,fallbackFlag:`fallback move`,iterations:`Iterations`,noSearch:`The computer has not moved in this game yet. In Analysis, use "Analyze position".`,liveProgress:(i,o,e)=>`In progress: depth ${i} completed, ${o} nodes, ${e} ms.`,workerNote:(i,o)=>`${i?`Engine in a Web Worker`:`No Web Worker support: engine on the main thread`}. Searches cancelled with terminate(): ${o}.`,engineSettings:`Engine settings`,budget:`Budget (ms)`,budgetFor:i=>`${i} level time budget, in milliseconds`,ttSize:`Transposition table size`,orderingTitle:`Move ordering (when the level uses it)`,ordering:{pv:`Principal variation`,tt:`TT move`,mvvLva:`MVV-LVA captures`,promotions:`Promotions`,killers:`Killer moves`,history:`History`},resetDev:`Restore defaults`,engineSettingsNote:`Settings apply to the computer's next moves. Games with an adjusted engine do not count toward per-difficulty statistics.`,evalTitle:`Static evaluation`,evalTerms:{material:`Material`,pst:`Piece-square tables`,pawns:`Pawn structure`,bishopPair:`Bishop pair`,rooks:`Rooks on open files`,mobility:`Mobility`,center:`Center`,kingSafety:`King safety`},phase:`Phase (24 = middlegame)`,total:`Total`,evalNote:`Values in pawns (100 cp = 1 pawn), from White's point of view, already interpolated by phase. They are not probabilities.`,overlaysTitle:`Board layers`,overlays:{attacks:`Squares attacked by the opponent`,heatmap:`Control map (blue: White, orange: Black)`,pins:`Pins`,threats:`Threats against the side to move`,pv:`Principal variation of the last search`},stateTitle:`Position state`,repKey:`Repetition key`,halfmove:`Halfmoves (50-move rule)`,fullmove:`Move`,legalCount:`Legal moves`,repetitionCount:`Occurrences of this position`,inCheck:`In check`,yes:`yes`,no:`no`,treeTitle:`Decision tree`,compareTitle:`Algorithm comparator`,compareIntro:`Runs each variant on the current position, with empty tables and the same evaluation, without quiescence.`,compareModeLabel:`Compare by`,compareModes:{depth:`Fixed depth`,time:`Time budget`},runCompare:`Compare`,variantCol:`Variant`,variants:{minimax:`Minimax`,alphabeta:`Alpha-beta`,ordering:`Alpha-beta + ordering`,tt:`Alpha-beta + ordering + TT`,iterative:`Iterative deepening`},compareDepthNote:`Fixed depth: all reach the same value; the difference is in nodes visited and time. * = stopped by the 20 s safety limit.`,compareTimeNote:`Time budget: all get the same time; compare the depth reached. All of them, minimax included, deepen iteratively and count the last completed depth.`,chartsTitle:`Game charts`,charts:{eval:`Search evaluations`,evalGame:`Move-by-move evaluation`,time:`Time per move (ms)`,nodes:`Nodes per move`,depth:`Completed depth`,ttHit:`TT hits (%)`,ply:`Ply`,empty:`Charts appear once the computer plays.`,table:`View data as a table`,hint:`Hover or use the arrow keys to read the values.`},tree:{title:`Decision tree of the last search`,empty:`Enable Developer Mode before the computer moves (or analyze a position) to record the tree.`,depthFilter:`Depth`,pvOnly:`Principal variation only`,expandAll:`Expand all`,collapseAll:`Collapse all`,cutoff:`cutoff`,pruned:i=>`${i} pruned`,hidden:i=>`${i} not recorded`,window:`Alpha-beta window when the node was entered`,expand:i=>`Expand or collapse ${i}`,summary:(i,o,e)=>`${i} nodes recorded up to ${e} plies, ${o} cutoffs.`,note:`Real, sampled tree: records up to 1,500 nodes from the first 3 plies of the last completed depth. Values from the point of view of the player who moved.`}}};var oi={instructions:{steps:[{pt:`Escolha o modo: contra o computador (6 níveis), humano contra humano no mesmo aparelho, computador contra computador ou Análise.`,en:`Choose the mode: against the computer (6 levels), human against human on the same device, computer against computer, or Analysis.`},{pt:`Para jogar, toque na peça e depois no destino, ou arraste a peça. Os destinos legais aparecem marcados. Na promoção, escolha a peça.`,en:`To move, tap the piece and then the destination, or drag the piece. Legal destinations are marked. On promotion, choose the piece.`},{pt:`Todas as regras valem: roque, en passant, promoção, xeque, mate, afogamento, posição morta, repetição e regras dos 50/75 lances. Tripla repetição e 50 lances são reivindicados por botão (também com lance anunciado).`,en:`All rules apply: castling, en passant, promotion, check, mate, stalemate, dead position, repetition and the 50/75-move rules. Threefold repetition and 50 moves are claimed with a button (also with an announced move).`},{pt:`Em Análise: monte posições, importe FEN ou PGN, navegue pelos lances, crie variantes jogando a partir de qualquer ponto e peça a análise do motor.`,en:`In Analysis: set up positions, import FEN or PGN, navigate moves, create variations by playing from any point and ask the engine for analysis.`},{pt:`O Modo Desenvolvedor mostra a árvore de decisão real, a avaliação detalhada, a tabela de transposição e um comparador de algoritmos.`,en:`Developer Mode shows the real decision tree, the detailed evaluation, the transposition table and an algorithm comparator.`}],controls:[{keys:{pt:`Clique / toque`,en:`Click / tap`},action:{pt:`Selecionar a peça e o destino`,en:`Select the piece and the destination`}},{keys:{pt:`Arrastar`,en:`Drag`},action:{pt:`Mover a peça`,en:`Move the piece`}},{keys:{pt:`Setas (no tabuleiro)`,en:`Arrow keys (on the board)`},action:{pt:`Mover o cursor`,en:`Move the cursor`}},{keys:{pt:`Enter / Espaço`,en:`Enter / Space`},action:{pt:`Selecionar e jogar`,en:`Select and move`}},{keys:{pt:`Esc`,en:`Esc`},action:{pt:`Cancelar a seleção`,en:`Cancel the selection`}},{keys:{pt:`← / → (no histórico)`,en:`← / → (in the history)`},action:{pt:`Navegar pelos lances`,en:`Navigate moves`}}]},behind:{objective:{pt:`Implementar um xadrez completo e um motor de busca do zero, em TypeScript, rodando só no navegador: regras completas validadas por perft, seis níveis que diferem no algoritmo e ferramentas para enxergar por dentro como a busca decide.`,en:`Implement full chess and a search engine from scratch, in TypeScript, running only in the browser: complete rules validated by perft, six levels that differ in algorithm, and tools to see inside how the search decides.`},technologies:[`Angular`,`TypeScript`,`Web Worker`,`SVG`,`localStorage`],algorithms:[{pt:`Geração de lances em representação 0x88, com make/unmake e validação por perft (profundidades 1–5)`,en:`Move generation on a 0x88 board, with make/unmake and perft validation (depths 1–5)`},{pt:`Hash de Zobrist incremental de 64 bits (duas metades de 32)`,en:`Incremental 64-bit Zobrist hashing (two 32-bit halves)`},{pt:`Minimax e negamax com poda alfa-beta`,en:`Minimax and negamax with alpha-beta pruning`},{pt:`Busca de quiescência, aprofundamento iterativo e variante principal`,en:`Quiescence search, iterative deepening and principal variation`},{pt:`Ordenação: PV, TT, MVV-LVA, promoções, killers e histórico`,en:`Ordering: PV, TT, MVV-LVA, promotions, killers and history`},{pt:`Avaliação interpolada por fase (tapered eval)`,en:`Phase-interpolated (tapered) evaluation`}],dataStructures:[{pt:`Vetor 0x88 de 128 casas (Int8Array) e lances codificados em inteiros`,en:`128-square 0x88 array (Int8Array) and moves encoded as integers`},{pt:`Pilha de desfazer em vetores tipados (sem alocação por lance)`,en:`Undo stack in typed arrays (no allocation per move)`},{pt:`Tabela de transposição em vetores tipados com idade e política de substituição`,en:`Transposition table in typed arrays with age and a replacement policy`},{pt:`Árvore da partida com variantes (linha principal = primeiro filho)`,en:`Game tree with variations (main line = first child)`}],challenges:[{pt:`Acertar todos os casos especiais: en passant que expõe o rei na horizontal, roque através de casa atacada, promoção com captura. O perft das posições de referência encontra qualquer divergência.`,en:`Getting every special case right: en passant exposing the king along a rank, castling through an attacked square, capture-promotion. Perft on reference positions catches any divergence.`},{pt:`Distinguir os empates automáticos (quíntupla repetição, 75 lances, posição morta) dos reivindicados (tripla repetição, 50 lances), inclusive a reivindicação com lance anunciado, e a regra de tempo esgotado quando o adversário não pode dar mate.`,en:`Separating automatic draws (fivefold repetition, 75 moves, dead position) from claimed ones (threefold repetition, 50 moves), including the claim with an announced move, and the time-out rule when the opponent cannot mate.`},{pt:`Cancelar de verdade uma busca síncrona: o worker é encerrado com terminate() e recriado; cada requisição tem um id e respostas antigas são descartadas.`,en:`Truly cancelling a synchronous search: the worker is shut down with terminate() and recreated; each request has an id and stale responses are discarded.`},{pt:`Comparar algoritmos de forma justa: mesma avaliação, tabelas vazias, e modos separados para profundidade fixa e para orçamento de tempo.`,en:`Comparing algorithms fairly: same evaluation, empty tables, and separate modes for fixed depth and for a time budget.`}],architecture:{pt:`Regras e motor são TypeScript puro, sem DOM: tabuleiro 0x88 (board), FEN, SAN, PGN, regras de fim de partida, árvore da partida, avaliação, tabela de transposição e busca. A mesma implementação de regras serve a todos os modos e ao motor. O motor roda em um Web Worker com mensagens tipadas; o componente Angular cuida do tabuleiro em SVG (clique, arrasto, toque e teclado), relógio, modos, persistência e Modo Desenvolvedor.`,en:`Rules and engine are plain TypeScript with no DOM: 0x88 board, FEN, SAN, PGN, end-of-game rules, game tree, evaluation, transposition table and search. The same rules implementation serves every mode and the engine. The engine runs in a Web Worker with typed messages; the Angular component handles the SVG board (click, drag, touch and keyboard), clock, modes, persistence and Developer Mode.`},complexity:[{operation:{pt:`Gerar lances legais`,en:`Generate legal moves`},cost:`O(lances × custo de make/unmake)`},{operation:{pt:`Make / unmake`,en:`Make / unmake`},cost:`O(1)`},{operation:{pt:`Minimax`,en:`Minimax`},cost:`O(b^d)`},{operation:{pt:`Alfa-beta (ordenação ideal)`,en:`Alpha-beta (ideal ordering)`},cost:`O(b^(d/2))`},{operation:{pt:`Consulta à tabela de transposição`,en:`Transposition table lookup`},cost:`O(1)`}],snippets:[{id:`move-encoding`,title:{pt:`Lance em um inteiro`,en:`A move in one integer`}},{id:`zobrist`,title:{pt:`Chaves de Zobrist`,en:`Zobrist keys`}},{id:`make-unmake`,title:{pt:`Make / unmake com hash incremental`,en:`Make / unmake with incremental hashing`}},{id:`attacks`,title:{pt:`Casa atacada (0x88)`,en:`Attacked square (0x88)`}},{id:`move-generation`,title:{pt:`Geração de lances pseudolegais e legais`,en:`Pseudo-legal and legal move generation`}},{id:`perft`,title:{pt:`Perft`,en:`Perft`}},{id:`fen-parser`,title:{pt:`Leitura e validação de FEN`,en:`FEN parsing and validation`}},{id:`san`,title:{pt:`SAN com desambiguação`,en:`SAN with disambiguation`}},{id:`dead-position`,title:{pt:`Posição morta`,en:`Dead position`}},{id:`game-status`,title:{pt:`Fim de partida e reivindicações`,en:`Game end and claims`}},{id:`game-tree`,title:{pt:`Árvore da partida com variantes`,en:`Game tree with variations`}},{id:`pgn-parser`,title:{pt:`Importação de PGN`,en:`PGN import`}},{id:`eval-weights`,title:{pt:`Pesos da avaliação`,en:`Evaluation weights`}},{id:`evaluate`,title:{pt:`Avaliação interpolada por fase`,en:`Phase-interpolated evaluation`}},{id:`minimax`,title:{pt:`Minimax`,en:`Minimax`}},{id:`alpha-beta`,title:{pt:`Alfa-beta (negamax)`,en:`Alpha-beta (negamax)`}},{id:`quiescence`,title:{pt:`Busca de quiescência`,en:`Quiescence search`}},{id:`iterative-deepening`,title:{pt:`Aprofundamento iterativo`,en:`Iterative deepening`}},{id:`move-ordering`,title:{pt:`Ordenação de lances`,en:`Move ordering`}},{id:`transposition-table`,title:{pt:`Tabela de transposição`,en:`Transposition table`}},{id:`decision-tree`,title:{pt:`Registro da árvore de decisão`,en:`Recording the decision tree`}},{id:`levels`,title:{pt:`Os seis níveis`,en:`The six levels`}},{id:`comparator`,title:{pt:`Comparador de algoritmos`,en:`Algorithm comparator`}},{id:`move-analysis`,title:{pt:`Análise de um lance`,en:`Analyzing a move`}},{id:`worker`,title:{pt:`Motor no Web Worker`,en:`Engine in a Web Worker`}},{id:`engine-client`,title:{pt:`Requisições com id e cancelamento`,en:`Requests with ids and cancellation`}},{id:`chess-clock`,title:{pt:`Relógio monotônico`,en:`Monotonic clock`}},{id:`attack-map`,title:{pt:`Mapa de ataques e controle`,en:`Attack and control map`}},{id:`chess-stats`,title:{pt:`Estatísticas por modo e dificuldade`,en:`Statistics by mode and difficulty`}},{id:`chess-persistence`,title:{pt:`Validação dos dados salvos`,en:`Saved data validation`}}],limitations:[{pt:`O motor é educacional: profundidades modestas, avaliação simples e nenhum livro de aberturas ou tabela de finais. Os nomes dos níveis descrevem a técnica e não são estimativas de Elo.`,en:`The engine is educational: modest depths, a simple evaluation and no opening book or endgame tablebase. Level names describe the technique and are not Elo estimates.`},{pt:`A quiescência considera só capturas e promoções (sem xeques) e a busca não tem extensões de xeque: táticas além do horizonte podem passar despercebidas.`,en:`Quiescence considers only captures and promotions (no checks) and the search has no check extensions: tactics beyond the horizon may be missed.`},{pt:`A detecção de posição morta cobre os casos de material mínimo (rei sozinho, uma peça menor, bispos da mesma cor). Bloqueios de peões que impedem qualquer mate não são detectados; nesses casos a partida continua até outra regra encerrá-la.`,en:`Dead-position detection covers minimum-material cases (bare king, one minor piece, same-colored bishops). Pawn blockades that prevent any mate are not detected; the game then continues until another rule ends it.`},{pt:`Cancelar uma busca recria o worker, e a tabela de transposição recomeça vazia. Desfazer não devolve o tempo gasto no relógio.`,en:`Cancelling a search recreates the worker, and the transposition table restarts empty. Undo does not return time spent on the clock.`},{pt:`A classificação dos lances (melhor, imprecisão, erro…) é um julgamento do motor local, limitado em profundidade, não uma verdade absoluta.`,en:`Move classification (best, inaccuracy, mistake…) is a judgment of the local, depth-limited engine, not absolute truth.`}],note:{pt:`Sem bibliotecas de xadrez (nada de Chess.js, Chessboard.js ou Stockfish), sem servidor e sem APIs externas: regras, motor, peças em SVG e interface foram escritos para este projeto e rodam inteiramente no seu navegador.`,en:`No chess libraries (no Chess.js, Chessboard.js or Stockfish), no server and no external APIs: rules, engine, SVG pieces and interface were written for this project and run entirely in your browser.`}}};function ai(i,o,e,t,n){try{switch(o.type){case`search`:{let a=i.search(Ne(o.fen),o.options,o.history,r=>e({type:`progress`,id:o.id,info:r}),o.ttMb);e({type:`result`,id:o.id,result:a});return}case`compare`:{let a=[...o.variants],r=()=>{if(n())return;let p=a.shift();if(!p)return e({type:`done`,id:o.id});e({type:`compare-row`,id:o.id,row:ti(o.fen,p,o.mode,o.depth,o.timeMs)}),t(r)};r();return}case`analyze`:{let a=0,r=()=>{if(n())return;let p=o.items[a];if(!p)return e({type:`done`,id:o.id});let h=ni(i,p.fenBefore,p.uci,p.history,o.options);a++,e({type:`analysis`,id:o.id,nodeId:p.nodeId,analysis:h,index:a,total:o.items.length}),t(r)};r();return}case`clear`:i.clearTables(),e({type:`done`,id:o.id});return}}catch(a){e({type:`error`,id:o.id,message:a instanceof Error?a.message:String(a)})}}var Rt=class{constructor(o=typeof Worker<`u`){this.useWorker=o,this.worker=null,this.nextId=1,this.active=null,this.fallback=null,this.terminations=0,this.spawn()}get usesWorker(){return this.worker!==null}get busy(){return this.active!==null}spawn(){if(!this.useWorker){this.fallback??=new Re;return}try{this.worker=new Worker(new URL(`worker-GVQAHJN5.js`,import.meta.url),{type:`module`}),this.worker.onmessage=({data:o})=>this.receive(o),this.worker.onerror=()=>{this.worker?.terminate(),this.worker=null,this.fallback??=new Re;let o=this.active;this.active=null,o?.handler({type:`error`,id:o.id,message:`worker`})}}catch(o){this.worker=null,this.fallback=new Re}}request(o,e){this.cancel();let t=this.nextId++,n=G(F({},o),{id:t});if(this.active={id:t,handler:e},this.worker)this.worker.postMessage(n);else{let a=this.fallback??=new Re;this.fallbackTimer=setTimeout(()=>ai(a,n,r=>this.receive(r),r=>this.fallbackTimer=setTimeout(r,0),()=>this.active?.id!==t))}return t}cancel(){this.active&&(this.active=null,clearTimeout(this.fallbackTimer),this.worker&&(this.worker.terminate(),this.terminations++,this.worker=null,this.spawn()))}destroy(){this.active=null,clearTimeout(this.fallbackTimer),this.worker?.terminate(),this.worker=null,this.fallback=null}receive(o){let e=this.active;!e||o.id!==e.id||((o.type===`result`||o.type===`done`||o.type===`error`)&&(this.active=null),e.handler(o))}};var Ke=class{constructor(o=At){this.nextId=1;let e=Ne(o);this.startFen=Ve(e),this.root={id:0,parent:null,children:[],move:0,uci:``,san:``,fen:this.startFen,key:e.repetitionKey(),ply:0,comment:``,nags:[]},this.current=this.root}position(o=this.current){return Ne(o.fen)}play(o,e=this.current){let t=e.children.find(p=>p.move===o);if(t)return this.current=t;let n=Ne(e.fen),a=Le(n,o);n.make(o);let r={id:this.nextId++,parent:e,children:[],move:o,uci:De(o),san:a,fen:Ve(n),key:n.repetitionKey(),ply:e.ply+1,comment:``,nags:[]};return e.children.push(r),this.current=r}truncate(o){o.children.length=0,this.current=o}remove(o){if(!o.parent)return;let e=o.parent.children;e.splice(e.indexOf(o),1),this.isAncestor(o,this.current)&&(this.current=o.parent)}promote(o){if(!o.parent)return;let e=o.parent.children;e.splice(e.indexOf(o),1),e.unshift(o)}isAncestor(o,e){for(let t=e;t;t=t.parent)if(t===o)return!0;return!1}path(o=this.current){let e=[];for(let t=o;t;t=t.parent)e.unshift(t);return e}mainline(){let o=[];for(let e=this.root.children[0];e;e=e.children[0])o.push(e);return o}onMainline(o){for(let e=o;e.parent;e=e.parent)if(e.parent.children[0]!==e)return!1;return!0}repetitions(o=this.current){let e=0;for(let t=o;t;t=t.parent)t.key===o.key&&e++;return e}keys(o=this.current){return this.path(o).map(e=>e.key)}hashHistory(o=this.current){return this.path(o).map(e=>{let t=Ne(e.fen);return[t.hashHi,t.hashLo]})}find(o){let e=[this.root];for(;e.length;){let t=e.pop();if(t.id===o)return t;e.push(...t.children)}return null}count(){let o=0,e=[...this.root.children];for(;e.length;){let t=e.pop();o++,e.push(...t.children)}return o}};function Vt(i,o){let t=an(o)+i.ply-1,n=Math.floor(t/2)+1;return t%2===0?`${n}.`:`${n}...`}function an(i){let o=i.split(` `);return(Number(o[5]??1)-1)*2+(o[1]===`b`?1:0)}var ie=i=>(i>>4)*8+(i&7);var sn=i=>(i>>3)*16+(i&7);function qt(i,o,e){let t=i.board,n=[],a=e===T?[o-15,o-17]:[o+15,o+17];for(let r of a)!(r&136)&&t[r]===(1|e<<3)&&n.push(r);for(let r of ct){let p=o+r;!(p&136)&&t[p]===(2|e<<3)&&n.push(p)}for(let r of Xe){let p=o+r;!(p&136)&&t[p]===(6|e<<3)&&n.push(p)}for(let[r,p]of[[et,[3,5]],[tt,[4,5]]])for(let h of r)for(let f=o+h;(f&136)===0;f+=h){let g=t[f];if(g){ee(g)===e&&p.includes($(g))&&n.push(f);break}}return n}function si(i){let o=new Array(64).fill(0);for(let e of Ee)o[ie(e)]=qt(i,e,T).length-qt(i,e,U).length;return o}function ri(i,o){return Ee.filter(e=>i.isAttacked(e,o)).map(ie)}function li(i){let o=[];for(let e of[T,U]){let t=i.kings[e];for(let[n,a]of[[et,[3,5]],[tt,[4,5]]])for(let r of n){let p=-1;for(let h=t+r;(h&136)===0;h+=r){let f=i.board[h];if(f){if(ee(f)===e){if(p>=0)break;p=h;continue}p>=0&&a.includes($(f))&&o.push({from:ie(h),to:ie(t),pinned:ie(p)});break}}}}return o}function ci(i){let o=i.side,e=o^1,t=[];for(let n of Ee){let a=i.board[n];if(!a||ee(a)!==o||$(a)===6)continue;let r=qt(i,n,e);if(!r.length)continue;let p=qt(i,n,o).length>0,h=r.reduce((f,g)=>de[$(i.board[g])]<de[$(i.board[f])]?g:f);(!p||de[$(i.board[h])]<de[$(a)])&&t.push({from:ie(h),to:ie(n)})}return t}var Ao=[0,8,2,2,2,1,1];function di(i){let o=[new Array(7).fill(0),new Array(7).fill(0)],e=0;for(let n of Ee){let a=i.board[n];a&&(o[ee(a)][$(a)]++,e+=(ee(a)===T?1:-1)*de[$(a)])}let t=n=>{let a=[];for(let r=5;r>=1;r--)for(let p=o[n][r];p<Ao[r];p++)a.push(r|n<<3);return a};return{white:t(T),black:t(U),balance:e}}var fe=[`beginner`,`easy`,`intermediate`,`advanced`,`expert`,`master`];var bt={beginner:{algorithm:`random`,maxDepth:0,timeMs:0,iterative:!1,quiescence:!1,qMaxDepth:0,useTT:!1,ordering:Te,features:It,randomness:0,timeManagement:!1},easy:{algorithm:`greedy`,maxDepth:1,timeMs:100,iterative:!1,quiescence:!1,qMaxDepth:0,useTT:!1,ordering:Te,features:It,randomness:60,timeManagement:!1},intermediate:{algorithm:`minimax`,maxDepth:2,timeMs:250,iterative:!1,quiescence:!1,qMaxDepth:0,useTT:!1,ordering:Te,features:G(F({},It),{pst:!0}),randomness:0,timeManagement:!1},advanced:{algorithm:`alphabeta`,maxDepth:3,timeMs:500,iterative:!1,quiescence:!1,qMaxDepth:0,useTT:!1,ordering:G(F({},Te),{mvvLva:!0,promotions:!0}),features:G(F({},we),{pawns:!1,bishopPair:!1,rooks:!1}),randomness:0,timeManagement:!1},expert:{algorithm:`alphabeta`,maxDepth:4,timeMs:1500,iterative:!1,quiescence:!0,qMaxDepth:8,useTT:!0,ordering:G(F({},Te),{mvvLva:!0,promotions:!0,tt:!0}),features:we,randomness:0,timeManagement:!1},master:{algorithm:`alphabeta`,maxDepth:64,timeMs:3e3,iterative:!0,quiescence:!0,qMaxDepth:10,useTT:!0,ordering:Ie,features:we,randomness:0,timeManagement:!0}};function pi(i,o,e){return o===null?i:Math.max(50,Math.min(i,Math.floor(o/25+e*.75)))}var rn={maxLength:2e5,maxNodes:4e3,maxDepth:24};var mi={"!":1,"?":2,"!!":3,"??":4,"!?":5,"?!":6};var Fo=new Set([`1-0`,`0-1`,`1/2-1/2`,`*`]);function Bt(i){if(i.length>rn.maxLength)return{ok:!1,error:`too-long`,detail:String(i.length)};let o=new Map,e=0,t=i.replace(/\r\n?/g,`
`),n=()=>{for(;e<t.length&&/\s/.test(t[e]);)e++};for(;;){if(n(),t[e]===`%`){for(;e<t.length&&t[e]!==`
`;)e++;continue}if(t[e]!==`[`)break;let P=/^\[([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\s*\]/.exec(t.slice(e,e+4096));if(!P)return{ok:!1,error:`tag`,detail:t.slice(e,e+40)};o.set(P[1],P[2].replace(/\\(.)/g,`$1`)),e+=P[0].length}let a,r=o.get(`FEN`);if(r!==void 0){let P=pt(r);if(!P.ok)return{ok:!1,error:`fen`,detail:P.error};a=r}let p=new Ke(a),h=p.root,f=null,g=[],b=o.get(`Result`)??`*`,v=0,x=0,S=/\s*(?:(\{[^}]*\})|(;[^\n]*)|(\()|(\))|(\$\d{1,3})|(\d+\.(?:\.\.)?|\d+\.\.\.)|(1-0|0-1|1\/2-1\/2|\*)|([!?]{1,2})|((?:[A-Za-z]|0-0)[A-Za-z0-9=+#\-]*))/y;for(S.lastIndex=e;S.lastIndex<t.length;){let P=S.lastIndex;if(/^\s*$/.test(t.slice(P)))break;let V=S.exec(t);if(!V)return{ok:!1,error:`token`,detail:t.slice(P,P+20).trim()};let[,A,q,ae,K,Fe,,ue,xe,ot]=V,at=f??h;if(A!==void 0||q!==void 0){let ce=(A?A.slice(1,-1):q.slice(1)).trim();at.comment=at.comment?`${at.comment} ${ce}`:ce}else if(ae){if(!f||g.length>=rn.maxDepth)return{ok:!1,error:`variation`,detail:`(`};g.push({cursor:h,last:f}),h=f.parent,f=null}else if(K){let ce=g.pop();if(!ce)return{ok:!1,error:`variation`,detail:`)`};h=ce.cursor,f=ce.last}else if(Fe)f&&f.nags.push(Number(Fe.slice(1)));else if(xe){if(!f||!mi[xe])return{ok:!1,error:`token`,detail:xe};f.nags.push(mi[xe])}else if(ue){if(g.length)return{ok:!1,error:`variation`,detail:ue};b=ue;break}else if(ot){let Me=Bn(p.position(h),ot);if(!Me)return{ok:!1,error:`illegal-move`,detail:ot};let ht=h.children.some(Mi=>Mi.move===Me),Ce=p.play(Me,h);if(!ht&&++v>rn.maxNodes)return{ok:!1,error:`too-many-moves`,detail:String(v)};x++,h=Ce,f=Ce}}return g.length?{ok:!1,error:`variation`,detail:`(`}:!x&&!o.size?{ok:!1,error:`empty`,detail:``}:(Fo.has(b)||(b=`*`),p.current=p.root,{ok:!0,game:{tags:o,tree:p,result:b}})}var Do=[`Event`,`Site`,`Date`,`Round`,`White`,`Black`,`Result`];var Ro=i=>i.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`);var hi=i=>i.replace(/[{}]/g,``);function Ht(i,o,e){let t=new Map;for(let v of Do)t.set(v,o.get(v)??(v===`Result`?e:`?`));t.set(`Result`,e),i.startFen!==`rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`&&(t.set(`SetUp`,`1`),t.set(`FEN`,i.startFen));for(let[v,x]of o)t.has(v)||t.set(v,x);let n=[...t].map(([v,x])=>`[${v} "${Ro(x)}"]`).join(`
`),a=an(i.startFen),r=[],p=(v,x)=>{let S=a+v.ply-1;return S%2===0?`${Math.floor(S/2)+1}. `:x?`${Math.floor(S/2)+1}... `:``},h=(v,x)=>{r.push(p(v,x)+v.san+v.nags.map(S=>` $${S}`).join(``)),v.comment&&r.push(`{${hi(v.comment)}}`)},f=(v,x)=>{let[S,...P]=v.children;if(S){h(S,x);for(let V of P)r.push(`(`),h(V,!0),f(V,!!V.comment),r.push(`)`);f(S,P.length>0||!!S.comment)}};i.root.comment&&r.push(`{${hi(i.root.comment)}}`),f(i.root,!0),r.push(e);let g=[],b=``;for(let v of r){let x=v,S=!b||b.endsWith(`(`)||x===`)`?``:` `;b&&(b+S+x).length>80?(g.push(b),b=x):b+=S+x}return b&&g.push(b),`${n}

${g.join(`
`)}
`}var _t=[`hvc`,`hvh`,`cvc`,`analysis`];var dn=20;var ln=()=>({w:0,l:0,d:0});var pn={hvc:Object.fromEntries(fe.map(i=>[i,ln()])),hvh:ln(),cvc:ln()};var $t={budgets:Object.fromEntries(fe.map(i=>[i,bt[i].timeMs])),ttMb:4,ordering:Ie};var Ae=i=>typeof i==`object`&&i!==null;var Gt=i=>Number.isInteger(i)&&i>=0;var cn=i=>Ae(i)&&Gt(i.w)&&Gt(i.l)&&Gt(i.d);function ui(i){return Ae(i)&&Ae(i.hvc)&&fe.every(o=>cn(i.hvc[o]))&&cn(i.hvh)&&cn(i.cvc)}function fi(i){if(!Ae(i)||!Ae(i.budgets)||!Ae(i.ordering))return!1;let o=i.budgets,e=i.ordering;return fe.every(t=>Number.isInteger(o[t])&&o[t]>=0&&o[t]<=2e4)&&[1,4,16].includes(i.ttMb)&&Object.keys(Ie).every(t=>typeof e[t]==`boolean`)}var Vo=[`1-0`,`0-1`,`1/2-1/2`];function vi(i){return Array.isArray(i)&&i.length<=dn&&i.every(o=>Ae(o)&&typeof o.id==`string`&&typeof o.date==`string`&&_t.includes(o.mode)&&typeof o.white==`string`&&typeof o.black==`string`&&Vo.includes(o.result)&&typeof o.reason==`string`&&Gt(o.moves)&&typeof o.pgn==`string`&&o.pgn.length<=2e5)}function gi(i){if(!Ae(i))return!1;let o=i.clock,e=o===null||Ae(o)&&Array.isArray(o.remaining)&&o.remaining.length===2&&o.remaining.every(t=>Number.isFinite(t)&&t>=0)&&(o.turn===0||o.turn===1);return _t.includes(i.mode)&&fe.includes(i.level)&&(i.humanColor===0||i.humanColor===1)&&Ae(i.tc)&&gt(i.tc)&&e&&typeof i.pgn==`string`&&i.pgn.length<=2e5&&typeof i.flipped==`boolean`&&typeof i.assisted==`boolean`}function bi(i,o,e,t,n,a){if(o===`analysis`)return i;let r=(h,f)=>G(F({},h),{[f]:h[f]+1});if(o===`hvc`){if(a)return i;let f=t===`1/2-1/2`?`d`:t===(n===T?`1-0`:`0-1`)?`w`:`l`;return G(F({},i),{hvc:G(F({},i.hvc),{[e]:r(i.hvc[e],f)})})}let p=t===`1-0`?`w`:t===`0-1`?`l`:`d`;return G(F({},i),{[o]:r(i[o],p)})}var xt=i=>i===T?`1-0`:`0-1`;function _i(i,o){let e={pawns:0,knights:0,rooksQueens:0,bishops:[0,0]};for(let t of Ee){let n=i.board[t];if(!n||ee(n)!==o)continue;let a=$(n);a===1?e.pawns++:a===2?e.knights++:a===3?e.bishops[Xn(t)]++:(a===4||a===5)&&e.rooksQueens++}return e}function mn(i,o){let e=_i(i,o),t=_i(i,o^1);if(e.pawns||e.rooksQueens)return!0;let n=e.bishops[0]+e.bishops[1];if(!e.knights&&!n)return!1;if(e.knights>=2||e.knights&&n||e.bishops[0]&&e.bishops[1])return!0;let a=t.pawns+t.knights+t.rooksQueens+t.bishops[0]+t.bishops[1];if(e.knights===1)return a>0;let r=e.bishops[0]?0:1;return t.pawns+t.knights+t.rooksQueens+t.bishops[r^1]>0}function qo(i){return!mn(i,T)&&!mn(i,U)}function xi(i,o,e=i.generateLegal()){return e.length?qo(i)?{result:`1/2-1/2`,reason:`dead-position`}:o>=5?{result:`1/2-1/2`,reason:`fivefold`}:i.halfmove>=150?{result:`1/2-1/2`,reason:`seventy-five`}:null:i.inCheck()?{result:xt(i.side^1),reason:`checkmate`}:{result:`1/2-1/2`,reason:`stalemate`}}function Ci(i,o){return o>=3?`threefold`:i.halfmove>=100?`fifty-move`:null}function ki(i,o,e){i.make(o);let t=i.repetitionKey(),n=i.halfmove;return i.unmake(),e.filter(r=>r===t).length+1>=3?`threefold`:n>=100?`fifty-move`:null}function yi(i,o){let e=o^1;return mn(i,e)?{result:xt(e),reason:`timeout`}:{result:`1/2-1/2`,reason:`timeout-draw`}}var Si={comparator:{file:`src/app/playground/games/chess/chess.analysis.ts`,code:`/**
 * Variantes comparadas: todas usam a MESMA avalia\xE7\xE3o e nenhuma quiesc\xEAncia, para que a
 * diferen\xE7a medida venha s\xF3 da t\xE9cnica de busca. Dois modos distintos:
 * - profundidade fixa: todas buscam a mesma profundidade (compara n\xF3s e tempo para o mesmo resultado);
 * - or\xE7amento de tempo: todas t\xEAm o mesmo tempo (compara a profundidade alcan\xE7ada).
 */
export function compareOptions(variant: CompareVariant, mode: CompareMode, depth: number, timeMs: number): Partial<SearchOptions> {
  const ordering = { ...NO_ORDERING, mvvLva: true, promotions: true, killers: true, history: true };
  const base: Partial<SearchOptions> = {
    features: FULL_EVAL,
    quiescence: false,
    // Profundidade fixa: tempo de seguran\xE7a generoso (o minimax pode ser lento); por tempo: profundidade "ilimitada"
    maxDepth: mode === 'depth' ? depth : 64,
    timeMs: mode === 'depth' ? 20_000 : timeMs,
    // No modo por tempo, todas aprofundam iterativamente para que a profundidade alcan\xE7ada seja compar\xE1vel
    iterative: mode === 'time',
  };
  switch (variant) {
    case 'minimax':
      return { ...base, algorithm: 'minimax', ordering: NO_ORDERING, useTT: false };
    case 'alphabeta':
      return { ...base, algorithm: 'alphabeta', ordering: NO_ORDERING, useTT: false };
    case 'ordering':
      return { ...base, algorithm: 'alphabeta', ordering, useTT: false };
    case 'tt':
      return { ...base, algorithm: 'alphabeta', ordering: { ...ordering, tt: true }, useTT: true };
    case 'iterative':
      return { ...base, algorithm: 'alphabeta', ordering: FULL_ORDERING, useTT: true, iterative: true, maxDepth: mode === 'depth' ? depth : 64 };
  }
}`},"move-analysis":{file:`src/app/playground/games/chess/chess.analysis.ts`,code:`/**
 * Analisa um lance jogado: busca a posi\xE7\xE3o ANTERIOR (melhor lance e valor) e, se o lance
 * jogado for outro, busca a posi\xE7\xE3o POSTERIOR. A perda \xE9 a diferen\xE7a entre os dois valores
 * do ponto de vista de quem jogou. Avalia\xE7\xF5es em centipe\xF5es n\xE3o s\xE3o probabilidades.
 */
export function analyzeMove(searcher: Searcher, fenBefore: string, moveUci: string, history: [number, number][], options: Partial<SearchOptions> = ANALYSIS_OPTIONS): MoveAnalysis | null {
  const before = positionFromFen(fenBefore);
  const move = before.fromUci(moveUci);
  if (!move || !before.generateLegal().length) return null;
  const sign = before.side === 0 ? 1 : -1;
  const best: SearchResult = searcher.search(before, options, history);
  let after: number;
  let pv = best.pvSan;
  if (best.uci === moveUci) after = best.score;
  else {
    const next = before.clone();
    next.make(move);
    if (!next.generateLegal().length) {
      after = next.inCheck() ? 100_000 : 0;
      pv = [];
    } else {
      const reply = searcher.search(next, options, [...history, [next.hashHi, next.hashLo]]);
      after = -reply.score;
    }
  }
  const loss = Math.max(0, clampEval(best.score) - clampEval(after));
  return {
    eval: sign * after,
    bestEval: sign * best.score,
    best: best.uci,
    bestSan: best.san || toSan(before, best.move),
    pv,
    depth: best.depth,
    loss,
    classification: classify(loss, best.uci === moveUci),
  };
}`},"move-encoding":{file:`src/app/playground/games/chess/chess.board.ts`,code:`/**
 * Um lance cabe em um inteiro: origem (7 bits) | destino (7 bits) | promo\xE7\xE3o (3 bits) | sinalizadores.
 * Sem objetos na gera\xE7\xE3o de lances: listas de n\xFAmeros n\xE3o geram lixo para o coletor.
 */
export const encodeMove = (from: number, to: number, promo = 0, flags = 0): number => from | (to << 7) | (promo << 14) | (flags << 17);
export const moveFrom = (m: number): number => m & 0x7f;
export const moveTo = (m: number): number => (m >> 7) & 0x7f;
export const movePromo = (m: number): number => (m >> 14) & 7;
export const moveFlags = (m: number): number => m >> 17;`},zobrist:{file:`src/app/playground/games/chess/chess.board.ts`,code:`/**
 * Chaves de Zobrist em duas metades de 32 bits (hi/lo = 64 bits sem BigInt).
 * O hash da posi\xE7\xE3o \xE9 o XOR das chaves de cada pe\xE7a na sua casa, do lado a jogar,
 * dos direitos de roque e da coluna de en passant. Cada lance altera s\xF3 poucas
 * chaves, ent\xE3o o hash \xE9 atualizado de forma incremental em O(1).
 * Semente fixa: o mesmo hash em todas as execu\xE7\xF5es (e no Web Worker).
 */
const zobristRng = new Mulberry32(0x5eed_c4e5);
const rand32 = (): number => (zobristRng.next() * 4294967296) | 0;
export const Z_PIECE_HI = new Int32Array(16 * 128);
export const Z_PIECE_LO = new Int32Array(16 * 128);
for (let i = 0; i < Z_PIECE_HI.length; i++) {
  Z_PIECE_HI[i] = rand32();
  Z_PIECE_LO[i] = rand32();
}
export const Z_SIDE_HI = rand32();
export const Z_SIDE_LO = rand32();
export const Z_CASTLE_HI = Int32Array.from({ length: 16 }, rand32);
export const Z_CASTLE_LO = Int32Array.from({ length: 16 }, rand32);
export const Z_EP_HI = Int32Array.from({ length: 8 }, rand32);
export const Z_EP_LO = Int32Array.from({ length: 8 }, rand32);`},"make-unmake":{file:`src/app/playground/games/chess/chess.board.ts`,code:`/** Executa um lance (pseudolegal) atualizando tabuleiro, estado e hash de forma incremental */
make(m: number): void {
  const from = moveFrom(m);
  const to = moveTo(m);
  const flags = moveFlags(m);
  const b = this.board;
  const piece = b[from];
  const us = this.side;
  const i = this.ply++;
  this.uMove[i] = m;
  this.uCastling[i] = this.castling;
  this.uEp[i] = this.ep;
  this.uHalf[i] = this.halfmove;
  this.uHashHi[i] = this.hashHi;
  this.uHashLo[i] = this.hashLo;

  let captured = 0;
  if (flags & FLAG_EP) {
    const victim = to + (us === WHITE ? -16 : 16);
    captured = b[victim];
    this.toggle(captured, victim);
    b[victim] = 0;
  } else if (b[to]) {
    captured = b[to];
    this.toggle(captured, to);
  }
  this.uCaptured[i] = captured;

  this.toggle(piece, from);
  b[from] = 0;
  const placed = flags & FLAG_PROMO ? makePiece(movePromo(m), us) : piece;
  b[to] = placed;
  this.toggle(placed, to);

  if (flags & FLAG_CASTLE) {
    const rook = makePiece(Piece.Rook, us);
    const [rFrom, rTo] = to > from ? [from + 3, from + 1] : [from - 4, from - 1];
    b[rFrom] = 0;
    b[rTo] = rook;
    this.toggle(rook, rFrom);
    this.toggle(rook, rTo);
  }
  if (pieceType(piece) === Piece.King) this.kings[us] = to;

  if (this.ep >= 0) {
    this.hashHi ^= Z_EP_HI[fileOf(this.ep)];
    this.hashLo ^= Z_EP_LO[fileOf(this.ep)];
  }
  this.ep = flags & FLAG_DOUBLE ? (from + to) >> 1 : -1;
  if (this.ep >= 0) {
    this.hashHi ^= Z_EP_HI[fileOf(this.ep)];
    this.hashLo ^= Z_EP_LO[fileOf(this.ep)];
  }

  const castling = this.castling & CASTLE_MASK[from] & CASTLE_MASK[to];
  if (castling !== this.castling) {
    this.hashHi ^= Z_CASTLE_HI[this.castling] ^ Z_CASTLE_HI[castling];
    this.hashLo ^= Z_CASTLE_LO[this.castling] ^ Z_CASTLE_LO[castling];
    this.castling = castling;
  }

  this.halfmove = captured || pieceType(piece) === Piece.Pawn ? 0 : this.halfmove + 1;
  if (us === BLACK) this.fullmove++;
  this.side = (us ^ 1) as Color;
  this.hashHi ^= Z_SIDE_HI;
  this.hashLo ^= Z_SIDE_LO;
}

/** Desfaz o \xFAltimo lance restaurando exatamente o estado anterior (inclusive o hash) */
unmake(): void {
  const i = --this.ply;
  const m = this.uMove[i];
  const from = moveFrom(m);
  const to = moveTo(m);
  const flags = moveFlags(m);
  const b = this.board;
  this.side = (this.side ^ 1) as Color;
  const us = this.side;
  if (us === BLACK) this.fullmove--;
  const moved = flags & FLAG_PROMO ? makePiece(Piece.Pawn, us) : b[to];
  b[from] = moved;
  b[to] = 0;
  const captured = this.uCaptured[i];
  if (flags & FLAG_EP) b[to + (us === WHITE ? -16 : 16)] = captured;
  else b[to] = captured;
  if (flags & FLAG_CASTLE) {
    const [rFrom, rTo] = to > from ? [from + 3, from + 1] : [from - 4, from - 1];
    b[rFrom] = b[rTo];
    b[rTo] = 0;
  }
  if (pieceType(moved) === Piece.King) this.kings[us] = from;
  this.castling = this.uCastling[i];
  this.ep = this.uEp[i];
  this.halfmove = this.uHalf[i];
  this.hashHi = this.uHashHi[i];
  this.hashLo = this.uHashLo[i];
}`},attacks:{file:`src/app/playground/games/chess/chess.board.ts`,code:`/** A casa s \xE9 atacada por alguma pe\xE7a da cor \`by\`? Procura a partir da casa, no sentido inverso */
isAttacked(s: number, by: Color): boolean {
  const b = this.board;
  // Pe\xF5es: um pe\xE3o branco ataca de baixo (s - 15, s - 17)
  const pawn = makePiece(Piece.Pawn, by);
  if (by === WHITE) {
    if ((((s - 15) & 0x88) === 0 && b[s - 15] === pawn) || (((s - 17) & 0x88) === 0 && b[s - 17] === pawn)) return true;
  } else if ((((s + 15) & 0x88) === 0 && b[s + 15] === pawn) || (((s + 17) & 0x88) === 0 && b[s + 17] === pawn)) return true;
  const knight = makePiece(Piece.Knight, by);
  for (const o of KNIGHT_OFFSETS) {
    const t = s + o;
    if ((t & 0x88) === 0 && b[t] === knight) return true;
  }
  const king = makePiece(Piece.King, by);
  for (const o of KING_OFFSETS) {
    const t = s + o;
    if ((t & 0x88) === 0 && b[t] === king) return true;
  }
  const bishop = makePiece(Piece.Bishop, by);
  const rook = makePiece(Piece.Rook, by);
  const queen = makePiece(Piece.Queen, by);
  for (const o of BISHOP_OFFSETS) {
    for (let t = s + o; (t & 0x88) === 0; t += o) {
      const p = b[t];
      if (!p) continue;
      if (p === bishop || p === queen) return true;
      break;
    }
  }
  for (const o of ROOK_OFFSETS) {
    for (let t = s + o; (t & 0x88) === 0; t += o) {
      const p = b[t];
      if (!p) continue;
      if (p === rook || p === queen) return true;
      break;
    }
  }
  return false;
}`},"move-generation":{file:`src/app/playground/games/chess/chess.board.ts`,code:`/**
 * Lances pseudolegais: respeitam o movimento de cada pe\xE7a, mas podem deixar o pr\xF3prio rei em xeque.
 * \`capturesOnly\` gera s\xF3 capturas e promo\xE7\xF5es (usado pela busca de quiesc\xEAncia).
 */
generatePseudo(out: number[], capturesOnly = false): number[] {
  const b = this.board;
  const us = this.side;
  const them = (us ^ 1) as Color;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const from = r * 16 + f;
      const p = b[from];
      if (!p || pieceColor(p) !== us) continue;
      const type = pieceType(p);
      if (type === Piece.Pawn) {
        this.pawnMoves(from, us, out, capturesOnly);
        continue;
      }
      if (type === Piece.Knight || type === Piece.King) {
        for (const o of type === Piece.Knight ? KNIGHT_OFFSETS : KING_OFFSETS) {
          const to = from + o;
          if (to & 0x88) continue;
          const q = b[to];
          if (!q) {
            if (!capturesOnly) out.push(encodeMove(from, to));
          } else if (pieceColor(q) === them) out.push(encodeMove(from, to, 0, FLAG_CAPTURE));
        }
        if (type === Piece.King && !capturesOnly) this.castleMoves(from, us, out);
        continue;
      }
      const dirs = type === Piece.Bishop ? BISHOP_OFFSETS : type === Piece.Rook ? ROOK_OFFSETS : KING_OFFSETS;
      for (const o of dirs) {
        for (let to = from + o; (to & 0x88) === 0; to += o) {
          const q = b[to];
          if (!q) {
            if (!capturesOnly) out.push(encodeMove(from, to));
            continue;
          }
          if (pieceColor(q) === them) out.push(encodeMove(from, to, 0, FLAG_CAPTURE));
          break;
        }
      }
    }
  }
  return out;
}

private pawnMoves(from: number, us: Color, out: number[], capturesOnly: boolean): void {
  const b = this.board;
  const dir = us === WHITE ? 16 : -16;
  const startRank = us === WHITE ? 1 : 6;
  const lastRank = us === WHITE ? 7 : 0;
  const push = (to: number, flags: number) => {
    if (rankOf(to) === lastRank) {
      for (const promo of [Piece.Queen, Piece.Rook, Piece.Bishop, Piece.Knight]) out.push(encodeMove(from, to, promo, flags | FLAG_PROMO));
    } else out.push(encodeMove(from, to, 0, flags));
  };
  const one = from + dir;
  if ((one & 0x88) === 0 && !b[one]) {
    // Avan\xE7o que promove conta como lance "t\xE1tico" na quiesc\xEAncia
    if (!capturesOnly || rankOf(one) === lastRank) push(one, 0);
    const two = one + dir;
    if (!capturesOnly && rankOf(from) === startRank && !b[two]) out.push(encodeMove(from, two, 0, FLAG_DOUBLE));
  }
  for (const side of [-1, 1]) {
    const to = one + side;
    if (to & 0x88) continue;
    const q = b[to];
    if (q && pieceColor(q) !== us) push(to, FLAG_CAPTURE);
    else if (to === this.ep) out.push(encodeMove(from, to, 0, FLAG_CAPTURE | FLAG_EP));
  }
}

/** Roque: direito ativo, casas entre rei e torre vazias e o rei n\xE3o passa por casa atacada */
private castleMoves(from: number, us: Color, out: number[]): void {
  const b = this.board;
  const them = (us ^ 1) as Color;
  const home = us === WHITE ? 0 : 0x70;
  if (from !== home + 4) return;
  const rook = makePiece(Piece.Rook, us);
  const kingSide = us === WHITE ? CASTLE_WK : CASTLE_BK;
  const queenSide = us === WHITE ? CASTLE_WQ : CASTLE_BQ;
  if (this.castling & (kingSide | queenSide) && this.isAttacked(from, them)) return;
  if (this.castling & kingSide && !b[home + 5] && !b[home + 6] && b[home + 7] === rook && !this.isAttacked(home + 5, them) && !this.isAttacked(home + 6, them)) {
    out.push(encodeMove(from, home + 6, 0, FLAG_CASTLE));
  }
  if (
    this.castling & queenSide &&
    !b[home + 3] &&
    !b[home + 2] &&
    !b[home + 1] &&
    b[home] === rook &&
    !this.isAttacked(home + 3, them) &&
    !this.isAttacked(home + 2, them)
  ) {
    out.push(encodeMove(from, home + 2, 0, FLAG_CASTLE));
  }
}

/** Lances legais: cada pseudolegal \xE9 executado e descartado se deixar o pr\xF3prio rei atacado */
generateLegal(out: number[] = [], capturesOnly = false): number[] {
  const pseudo = this.generatePseudo([], capturesOnly);
  const us = this.side;
  for (const m of pseudo) {
    this.make(m);
    if (!this.isAttacked(this.kings[us], this.side)) out.push(m);
    this.unmake();
  }
  return out;
}`},perft:{file:`src/app/playground/games/chess/chess.board.ts`,code:`/**
 * Perft: conta as folhas da \xE1rvore de lances legais at\xE9 a profundidade d.
 * Os totais s\xE3o conhecidos para posi\xE7\xF5es de refer\xEAncia; qualquer erro de regra
 * (roque, en passant, promo\xE7\xE3o, cravadas) muda a contagem.
 */
export function perft(pos: Position, depth: number): number {
  const moves = pos.generateLegal();
  if (depth <= 1) return depth === 1 ? moves.length : 1;
  let nodes = 0;
  for (const m of moves) {
    pos.make(m);
    nodes += perft(pos, depth - 1);
    pos.unmake();
  }
  return nodes;
}`},"chess-clock":{file:`src/app/playground/games/chess/chess.clock.ts`,code:`/**
 * Rel\xF3gio de xadrez com tempo monot\xF4nico (performance.now): n\xE3o \xE9 afetado por mudan\xE7as
 * no rel\xF3gio do sistema. O tempo restante \xE9 calculado pela diferen\xE7a desde o in\xEDcio do
 * turno, ent\xE3o uma aba inativa (com temporizadores desacelerados pelo navegador) n\xE3o
 * congela nem atrasa o rel\xF3gio: ao voltar, a queda de bandeira \xE9 detectada na hora.
 */
export class ChessClock {
  private readonly remaining: [number, number];
  private turn: Color = 0;
  private startedAt: number | null = null;

  constructor(
    readonly control: TimeControl,
    private readonly now: () => number = () => performance.now(),
  ) {
    const ms = control.minutes * 60_000;
    this.remaining = [ms, ms];
  }

  get enabled(): boolean {
    return this.control.minutes > 0;
  }

  get running(): boolean {
    return this.startedAt !== null;
  }

  get side(): Color {
    return this.turn;
  }

  /** Inicia (ou retoma) a contagem do lado \`side\` */
  start(side: Color): void {
    if (!this.enabled) return;
    this.settle();
    this.turn = side;
    this.startedAt = this.now();
  }

  /** O lado da vez concluiu o lance: soma o incremento e passa a vez */
  press(): void {
    if (!this.enabled) return;
    this.settle();
    if (this.remaining[this.turn] > 0) this.remaining[this.turn] += this.control.increment * 1000;
    this.turn = (this.turn ^ 1) as Color;
    if (this.startedAt !== null) this.startedAt = this.now();
  }

  pause(): void {
    this.settle();
    this.startedAt = null;
  }

  /** Tempo restante em ms (nunca negativo) */
  timeLeft(side: Color): number {
    let ms = this.remaining[side];
    if (this.startedAt !== null && side === this.turn) ms -= this.now() - this.startedAt;
    return Math.max(0, ms);
  }

  /** Lado cuja bandeira caiu, ou null */
  flagged(): Color | null {
    if (!this.enabled) return null;
    return this.timeLeft(this.turn) <= 0 ? this.turn : null;
  }

  /** Estado serializ\xE1vel (para salvar a partida em andamento) */
  snapshot(): { remaining: [number, number]; turn: Color } {
    return { remaining: [this.timeLeft(0), this.timeLeft(1)], turn: this.turn };
  }

  restore(state: { remaining: [number, number]; turn: Color }): void {
    this.remaining[0] = Math.max(0, state.remaining[0]);
    this.remaining[1] = Math.max(0, state.remaining[1]);
    this.turn = state.turn;
    this.startedAt = null;
  }

  private settle(): void {
    if (this.startedAt === null) return;
    const t = this.now();
    this.remaining[this.turn] = Math.max(0, this.remaining[this.turn] - (t - this.startedAt));
    this.startedAt = t;
  }
}`},"engine-client":{file:`src/app/playground/games/chess/chess.engine-client.ts`,code:`/**
 * Cliente do motor: atribui um id a cada requisi\xE7\xE3o e entrega a resposta s\xF3 ao dono dela.
 * Cancelar (reiniciar, desfazer, mudar a dificuldade, importar, sair da p\xE1gina) encerra o
 * worker com terminate() \u2014 a \xFAnica forma de interromper de fato uma busca s\xEDncrona \u2014 e cria
 * um novo. Respostas atrasadas de ids antigos s\xE3o descartadas.
 */
export class EngineClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private active: { id: number; handler: Handler } | null = null;
  /** Sem suporte a Web Worker: mesma implementa\xE7\xE3o na thread principal */
  private fallback: Searcher | null = null;
  private fallbackTimer: ReturnType<typeof setTimeout> | undefined;
  /** Quantas vezes o worker foi encerrado para cancelar uma busca (m\xE9trica exibida no Modo Desenvolvedor) */
  terminations = 0;

  constructor(private readonly useWorker = typeof Worker !== 'undefined') {
    this.spawn();
  }

  get usesWorker(): boolean {
    return this.worker !== null;
  }

  get busy(): boolean {
    return this.active !== null;
  }

  private spawn(): void {
    if (!this.useWorker) {
      this.fallback ??= new Searcher();
      return;
    }
    try {
      this.worker = new Worker(new URL('./chess.worker', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<EngineResponse>) => this.receive(data);
      this.worker.onerror = () => {
        // Falha ao carregar o worker: passa a usar a thread principal
        this.worker?.terminate();
        this.worker = null;
        this.fallback ??= new Searcher();
        const active = this.active;
        this.active = null;
        active?.handler({ type: 'error', id: active.id, message: 'worker' });
      };
    } catch {
      this.worker = null;
      this.fallback = new Searcher();
    }
  }

  /** Envia uma requisi\xE7\xE3o, cancelando a anterior se ainda estiver em andamento. Devolve o id. */
  request(body: RequestBody, handler: Handler): number {
    this.cancel();
    const id = this.nextId++;
    const req = { ...body, id } as EngineRequest;
    this.active = { id, handler };
    if (this.worker) this.worker.postMessage(req);
    else {
      const searcher = (this.fallback ??= new Searcher());
      this.fallbackTimer = setTimeout(() =>
        handleRequest(
          searcher,
          req,
          (r) => this.receive(r),
          (fn) => (this.fallbackTimer = setTimeout(fn, 0)),
          () => this.active?.id !== id,
        ),
      );
    }
    return id;
  }

  /** Interrompe a requisi\xE7\xE3o em andamento (se houver) */
  cancel(): void {
    if (!this.active) return;
    this.active = null;
    clearTimeout(this.fallbackTimer);
    if (this.worker) {
      this.worker.terminate();
      this.terminations++;
      this.worker = null;
      this.spawn();
    }
  }

  destroy(): void {
    this.active = null;
    clearTimeout(this.fallbackTimer);
    this.worker?.terminate();
    this.worker = null;
    this.fallback = null;
  }

  private receive(response: EngineResponse): void {
    const active = this.active;
    if (!active || response.id !== active.id) return;
    if (response.type === 'result' || response.type === 'done' || response.type === 'error') this.active = null;
    active.handler(response);
  }
}`},"eval-weights":{file:`src/app/playground/games/chess/chess.eval.ts`,code:`/**
 * Pesos da avalia\xE7\xE3o, em centipe\xF5es (100 = um pe\xE3o). Valores cl\xE1ssicos de material;
 * os b\xF4nus posicionais s\xE3o pequenos de prop\xF3sito: nunca devem superar uma pe\xE7a.
 */
export const PIECE_VALUES = [0, 100, 320, 330, 500, 900, 0] as const;

export const EVAL_WEIGHTS = {
  bishopPair: 30,
  doubledPawn: -15,
  isolatedPawn: -12,
  /** Pe\xE3o passado por fileira avan\xE7ada (0 = fileira inicial), meio-jogo e final */
  passedMg: [0, 5, 10, 15, 25, 40, 60, 0],
  passedEg: [0, 10, 20, 35, 60, 90, 130, 0],
  rookOpenFile: 20,
  rookSemiOpenFile: 10,
  /** Mobilidade: b\xF4nus por casa alcan\xE7\xE1vel acima de uma m\xE9dia t\xEDpica da pe\xE7a */
  mobility: { [Piece.Knight]: [4, 4], [Piece.Bishop]: [5, 5], [Piece.Rook]: [2, 4], [Piece.Queen]: [1, 2] } as Record<number, [number, number]>,
  mobilityBaseline: { [Piece.Knight]: 4, [Piece.Bishop]: 6, [Piece.Rook]: 7, [Piece.Queen]: 13 } as Record<number, number>,
  /** Ocupa\xE7\xE3o do centro (d4, e4, d5, e5) e do centro expandido, s\xF3 no meio-jogo */
  center: 10,
  extendedCenter: 4,
  /** Escudo de pe\xF5es do rei (meio-jogo): por coluna \xE0 frente do rei */
  shieldNear: 12,
  shieldFar: 6,
  shieldMissing: -14,
  /** Fase: cavalo e bispo 1, torre 2, dama 4; 24 = todas as pe\xE7as (meio-jogo puro) */
  phase: [0, 0, 1, 1, 2, 4, 0] as readonly number[],
} as const;`},evaluate:{file:`src/app/playground/games/chess/chess.eval.ts`,code:`/**
 * Avalia\xE7\xE3o est\xE1tica com interpola\xE7\xE3o por fase (tapered eval): cada termo tem um valor
 * de meio-jogo (mg) e de final (eg), e o resultado \xE9 mg\xB7fase/24 + eg\xB7(24 \u2212 fase)/24.
 * Assim o rei passa de "esconda-se" para "centralize-se" de forma cont\xEDnua.
 */
export function evaluateDetailed(pos: Position, features: EvalFeatures = FULL_EVAL): EvalBreakdown {
  const b = pos.board;
  const W = EVAL_WEIGHTS;
  // [mg, eg] por termo, positivos para as brancas
  const t = { material: [0, 0], pst: [0, 0], pawns: [0, 0], bishopPair: [0, 0], rooks: [0, 0], mobility: [0, 0], center: [0, 0], kingSafety: [0, 0] };
  const pawnFiles = [new Int8Array(8), new Int8Array(8)];
  const bishops = [0, 0];
  let phase = 0;

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const s = r * 16 + f;
      const p = b[s];
      if (!p) continue;
      const type = pieceType(p);
      const color = pieceColor(p);
      const sign = color === WHITE ? 1 : -1;
      t.material[0] += sign * PIECE_VALUES[type];
      t.material[1] += sign * PIECE_VALUES[type];
      phase += W.phase[type];
      if (features.pst) {
        const i = pstIndex(s, color);
        t.pst[0] += sign * PST_MG[type][i];
        t.pst[1] += sign * PST_EG[type][i];
      }
      if (type === Piece.Pawn) pawnFiles[color][f]++;
      else if (type === Piece.Bishop) bishops[color]++;
      if (features.center && type !== Piece.King) {
        if (CENTER.has(s)) t.center[0] += sign * W.center;
        else if (EXTENDED_CENTER.has(s)) t.center[0] += sign * W.extendedCenter;
      }
      if (features.mobility && type >= Piece.Knight && type <= Piece.Queen) {
        const n = mobilityOf(pos, s, type, color) - W.mobilityBaseline[type];
        const [mg, eg] = W.mobility[type];
        t.mobility[0] += sign * n * mg;
        t.mobility[1] += sign * n * eg;
      }
    }
  }

  if (features.bishopPair) {
    for (const color of [WHITE, BLACK]) {
      if (bishops[color] >= 2) {
        const sign = color === WHITE ? 1 : -1;
        t.bishopPair[0] += sign * W.bishopPair;
        t.bishopPair[1] += sign * W.bishopPair;
      }
    }
  }

  if (features.pawns || features.rooks) {
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const s = r * 16 + f;
        const p = b[s];
        if (!p) continue;
        const type = pieceType(p);
        const color = pieceColor(p);
        const sign = color === WHITE ? 1 : -1;
        const own = pawnFiles[color];
        const enemy = pawnFiles[color ^ 1];
        if (features.pawns && type === Piece.Pawn) {
          if (own[f] > 1) {
            // Penaliza cada pe\xE3o dobrado uma vez (o primeiro da coluna n\xE3o conta)
            t.pawns[0] += (sign * W.doubledPawn) / own[f] * (own[f] - 1);
            t.pawns[1] += (sign * W.doubledPawn) / own[f] * (own[f] - 1);
          }
          if ((f === 0 || !own[f - 1]) && (f === 7 || !own[f + 1])) {
            t.pawns[0] += sign * W.isolatedPawn;
            t.pawns[1] += sign * W.isolatedPawn;
          }
          if (isPassed(pos, s, color)) {
            const advance = color === WHITE ? r : 7 - r;
            t.pawns[0] += sign * W.passedMg[advance];
            t.pawns[1] += sign * W.passedEg[advance];
          }
        } else if (features.rooks && type === Piece.Rook && !own[f]) {
          const bonus = enemy[f] ? W.rookSemiOpenFile : W.rookOpenFile;
          t.rooks[0] += sign * bonus;
          t.rooks[1] += sign * bonus;
        }
      }
    }
  }

  if (features.kingSafety) {
    for (const color of [WHITE, BLACK]) {
      const sign = color === WHITE ? 1 : -1;
      t.kingSafety[0] += sign * pawnShield(pos, color);
    }
  }

  const ph = Math.min(24, phase);
  const taper = ([mg, eg]: number[]) => Math.round((mg * ph + eg * (24 - ph)) / 24);
  const result: EvalBreakdown = {
    material: taper(t.material),
    pst: taper(t.pst),
    pawns: taper(t.pawns),
    bishopPair: taper(t.bishopPair),
    rooks: taper(t.rooks),
    mobility: taper(t.mobility),
    center: taper(t.center),
    kingSafety: taper(t.kingSafety),
    phase: ph,
    total: 0,
  };
  result.total = result.material + result.pst + result.pawns + result.bishopPair + result.rooks + result.mobility + result.center + result.kingSafety;
  return result;
}`},"fen-parser":{file:`src/app/playground/games/chess/chess.fen.ts`,code:`/**
 * L\xEA e valida uma FEN. Al\xE9m da sintaxe, rejeita posi\xE7\xF5es imposs\xEDveis de usar:
 * n\xFAmero de reis, pe\xF5es na primeira/\xFAltima fileira, lado que n\xE3o joga em xeque,
 * direitos de roque sem rei e torre nas casas iniciais e en passant incoerente.
 */
export function parseFen(text: string): FenResult {
  const fields = text.trim().split(/\\s+/);
  if (fields.length !== 6 && fields.length !== 4) return { ok: false, error: 'fields' };
  const [placement, side, castling, ep, half = '0', full = '1'] = fields;
  const ranks = placement.split('/');
  if (ranks.length !== 8) return { ok: false, error: 'ranks' };
  const pos = new Position();
  const counts = [0, 0];
  for (let i = 0; i < 8; i++) {
    const rank = 7 - i;
    let file = 0;
    for (const ch of ranks[i]) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch);
        continue;
      }
      const type = PIECE_CHARS.indexOf(ch.toLowerCase());
      if (type <= 0) return { ok: false, error: 'piece-char' };
      if (file > 7) return { ok: false, error: 'rank-length' };
      const color: Color = ch === ch.toLowerCase() ? BLACK : WHITE;
      if (type === Piece.Pawn && (rank === 0 || rank === 7)) return { ok: false, error: 'pawn-rank' };
      const s = sq(file, rank);
      pos.board[s] = makePiece(type, color);
      counts[color]++;
      if (type === Piece.King) {
        if (pos.kings[color] >= 0) return { ok: false, error: 'kings' };
        pos.kings[color] = s;
      }
      file++;
    }
    if (file !== 8) return { ok: false, error: 'rank-length' };
  }
  if (pos.kings[0] < 0 || pos.kings[1] < 0) return { ok: false, error: 'kings' };
  if (counts[0] > 16 || counts[1] > 16) return { ok: false, error: 'too-many-pieces' };
  if (side !== 'w' && side !== 'b') return { ok: false, error: 'side' };
  pos.side = side === 'w' ? WHITE : BLACK;

  if (!/^(-|K?Q?k?q?)$/.test(castling) || castling === '') return { ok: false, error: 'castling' };
  const rights: [string, number, number, number][] = [
    ['K', CASTLE_WK, sq(4, 0), sq(7, 0)],
    ['Q', CASTLE_WQ, sq(4, 0), sq(0, 0)],
    ['k', CASTLE_BK, sq(4, 7), sq(7, 7)],
    ['q', CASTLE_BQ, sq(4, 7), sq(0, 7)],
  ];
  for (const [ch, bit, king, rook] of rights) {
    if (!castling.includes(ch)) continue;
    const color: Color = ch === 'K' || ch === 'Q' ? WHITE : BLACK;
    if (pos.board[king] !== makePiece(Piece.King, color) || pos.board[rook] !== makePiece(Piece.Rook, color)) return { ok: false, error: 'castling' };
    pos.castling |= bit;
  }

  if (ep !== '-') {
    const s = parseSquare(ep);
    // A casa de en passant fica atr\xE1s de um pe\xE3o advers\xE1rio que acabou de avan\xE7ar duas casas
    const expectedRank = pos.side === WHITE ? 5 : 2;
    const pawnSq = s + (pos.side === WHITE ? -16 : 16);
    const origin = s + (pos.side === WHITE ? 16 : -16);
    if (s < 0 || rankOf(s) !== expectedRank || pos.board[s] || pos.board[origin] || pos.board[pawnSq] !== makePiece(Piece.Pawn, (pos.side ^ 1) as Color)) {
      return { ok: false, error: 'en-passant' };
    }
    pos.ep = s;
  }

  if (!/^\\d+$/.test(half) || !/^\\d+$/.test(full) || Number(full) < 1) return { ok: false, error: 'counters' };
  pos.halfmove = Number(half);
  pos.fullmove = Number(full);
  if (pos.inCheck((pos.side ^ 1) as Color)) return { ok: false, error: 'opponent-in-check' };
  pos.refreshHash();
  return { ok: true, position: pos };
}`},"game-tree":{file:`src/app/playground/games/chess/chess.game.ts`,code:`/**
 * Hist\xF3rico em \xE1rvore: cada n\xF3 guarda o lance, a FEN resultante e a chave de repeti\xE7\xE3o.
 * O primeiro filho \xE9 a linha principal; os demais s\xE3o variantes. Navegar \xE9 s\xF3 trocar
 * o n\xF3 atual, e a contagem de repeti\xE7\xF5es percorre o caminho da raiz at\xE9 o n\xF3.
 */
export class GameTree {
  private nextId = 1;
  readonly root: MoveNode;
  current: MoveNode;
  readonly startFen: string;

  constructor(startFen = START_FEN) {
    const pos = positionFromFen(startFen);
    this.startFen = toFen(pos);
    this.root = { id: 0, parent: null, children: [], move: 0, uci: '', san: '', fen: this.startFen, key: pos.repetitionKey(), ply: 0, comment: '', nags: [] };
    this.current = this.root;
  }

  position(node: MoveNode = this.current): Position {
    return positionFromFen(node.fen);
  }

  /**
   * Joga um lance legal a partir do n\xF3 atual. Se o lance j\xE1 existe como filho, apenas navega
   * at\xE9 ele; sen\xE3o cria um novo n\xF3 (linha principal se n\xE3o houver filhos, variante caso contr\xE1rio).
   */
  play(move: number, from: MoveNode = this.current): MoveNode {
    const existing = from.children.find((c) => c.move === move);
    if (existing) return (this.current = existing);
    const pos = positionFromFen(from.fen);
    const san = toSan(pos, move);
    pos.make(move);
    const node: MoveNode = {
      id: this.nextId++,
      parent: from,
      children: [],
      move,
      uci: moveToUci(move),
      san,
      fen: toFen(pos),
      key: pos.repetitionKey(),
      ply: from.ply + 1,
      comment: '',
      nags: [],
    };
    from.children.push(node);
    return (this.current = node);
  }

  /** Remove tudo depois do n\xF3 (usado ao desfazer lances contra o computador) */
  truncate(node: MoveNode): void {
    node.children.length = 0;
    this.current = node;
  }

  /** Remove o n\xF3 e sua sub\xE1rvore */
  remove(node: MoveNode): void {
    if (!node.parent) return;
    const siblings = node.parent.children;
    siblings.splice(siblings.indexOf(node), 1);
    if (this.isAncestor(node, this.current)) this.current = node.parent;
  }

  /** Torna a variante a linha principal do seu ponto de partida */
  promote(node: MoveNode): void {
    if (!node.parent) return;
    const siblings = node.parent.children;
    siblings.splice(siblings.indexOf(node), 1);
    siblings.unshift(node);
  }

  isAncestor(ancestor: MoveNode, node: MoveNode | null): boolean {
    for (let n = node; n; n = n.parent) if (n === ancestor) return true;
    return false;
  }

  path(node: MoveNode = this.current): MoveNode[] {
    const result: MoveNode[] = [];
    for (let n: MoveNode | null = node; n; n = n.parent) result.unshift(n);
    return result;
  }

  /** Linha principal a partir da raiz (sempre o primeiro filho) */
  mainline(): MoveNode[] {
    const line: MoveNode[] = [];
    for (let n = this.root.children[0]; n; n = n.children[0]) line.push(n);
    return line;
  }

  /** O n\xF3 est\xE1 na linha principal? */
  onMainline(node: MoveNode): boolean {
    for (let n = node; n.parent; n = n.parent) if (n.parent.children[0] !== n) return false;
    return true;
  }

  /** Quantas vezes a posi\xE7\xE3o do n\xF3 ocorreu no caminho desde o in\xEDcio (inclusive ela) */
  repetitions(node: MoveNode = this.current): number {
    let count = 0;
    for (let n: MoveNode | null = node; n; n = n.parent) if (n.key === node.key) count++;
    return count;
  }

  /** Chaves das posi\xE7\xF5es anteriores (para reivindica\xE7\xE3o com lance anunciado) */
  keys(node: MoveNode = this.current): string[] {
    return this.path(node).map((n) => n.key);
  }

  /** Chave Zobrist (hi/lo) das posi\xE7\xF5es do caminho, para detectar repeti\xE7\xF5es dentro da busca */
  hashHistory(node: MoveNode = this.current): [number, number][] {
    return this.path(node).map((n) => {
      const p = positionFromFen(n.fen);
      return [p.hashHi, p.hashLo];
    });
  }

  find(id: number): MoveNode | null {
    const stack = [this.root];
    while (stack.length) {
      const n = stack.pop()!;
      if (n.id === id) return n;
      stack.push(...n.children);
    }
    return null;
  }

  count(): number {
    let total = 0;
    const stack = [...this.root.children];
    while (stack.length) {
      const n = stack.pop()!;
      total++;
      stack.push(...n.children);
    }
    return total;
  }
}`},"attack-map":{file:`src/app/playground/games/chess/chess.insight.ts`,code:`/** Casas (0x88) de onde pe\xE7as da cor \`by\` atacam a casa s */
export function attackersOf(pos: Position, s: number, by: Color): number[] {
  const b = pos.board;
  const found: number[] = [];
  const pawnFrom = by === WHITE ? [s - 15, s - 17] : [s + 15, s + 17];
  for (const f of pawnFrom) if ((f & 0x88) === 0 && b[f] === (Piece.Pawn | (by << 3))) found.push(f);
  for (const o of KNIGHT_OFFSETS) {
    const f = s + o;
    if ((f & 0x88) === 0 && b[f] === (Piece.Knight | (by << 3))) found.push(f);
  }
  for (const o of KING_OFFSETS) {
    const f = s + o;
    if ((f & 0x88) === 0 && b[f] === (Piece.King | (by << 3))) found.push(f);
  }
  for (const [dirs, types] of [
    [BISHOP_OFFSETS, [Piece.Bishop, Piece.Queen]],
    [ROOK_OFFSETS, [Piece.Rook, Piece.Queen]],
  ] as const) {
    for (const o of dirs) {
      for (let f = s + o; (f & 0x88) === 0; f += o) {
        const p = b[f];
        if (!p) continue;
        if (pieceColor(p) === by && (types as readonly number[]).includes(pieceType(p))) found.push(f);
        break;
      }
    }
  }
  return found;
}

/** Mapa de controle: n\xBA de atacantes brancos \u2212 n\xBA de atacantes pretos, por casa (\xEDndice 0..63) */
export function controlMap(pos: Position): number[] {
  const map = new Array<number>(64).fill(0);
  for (const s of SQUARES) map[to64(s)] = attackersOf(pos, s, WHITE).length - attackersOf(pos, s, BLACK).length;
  return map;
}`},levels:{file:`src/app/playground/games/chess/chess.levels.ts`,code:`/**
 * Os seis n\xEDveis diferem no ALGORITMO, n\xE3o s\xF3 no nome: cada um liga uma t\xE9cnica a mais.
 * Os or\xE7amentos de tempo s\xE3o os padr\xF5es; o Modo Desenvolvedor permite ajust\xE1-los.
 * Os nomes descrevem a t\xE9cnica \u2014 n\xE3o s\xE3o estimativas de Elo.
 */
export const LEVELS: Readonly<Record<LevelId, Omit<SearchOptions, 'seed' | 'treeDepth' | 'treeLimit' | 'exactRoot'>>> = {
  /** Lance legal aleat\xF3rio */
  beginner: { algorithm: 'random', maxDepth: 0, timeMs: 0, iterative: false, quiescence: false, qMaxDepth: 0, useTT: false, ordering: NO_ORDERING, features: MATERIAL_ONLY, randomness: 0, timeManagement: false },
  /** Um meio-lance: material + ru\xEDdo de \xB160 cp (erra trocas, mas captura pe\xE7as soltas) */
  easy: { algorithm: 'greedy', maxDepth: 1, timeMs: 100, iterative: false, quiescence: false, qMaxDepth: 0, useTT: false, ordering: NO_ORDERING, features: MATERIAL_ONLY, randomness: 60, timeManagement: false },
  /** Minimax puro de 2 meios-lances, material + tabelas pe\xE7a-casa */
  intermediate: {
    algorithm: 'minimax',
    maxDepth: 2,
    timeMs: 250,
    iterative: false,
    quiescence: false,
    qMaxDepth: 0,
    useTT: false,
    ordering: NO_ORDERING,
    features: { ...MATERIAL_ONLY, pst: true },
    randomness: 0,
    timeManagement: false,
  },
  /** Alfa-beta com ordena\xE7\xE3o (MVV-LVA e promo\xE7\xF5es), 3 meios-lances, mobilidade/centro/seguran\xE7a do rei */
  advanced: {
    algorithm: 'alphabeta',
    maxDepth: 3,
    timeMs: 500,
    iterative: false,
    quiescence: false,
    qMaxDepth: 0,
    useTT: false,
    ordering: { ...NO_ORDERING, mvvLva: true, promotions: true },
    features: { ...FULL_EVAL, pawns: false, bishopPair: false, rooks: false },
    randomness: 0,
    timeManagement: false,
  },
  /** Alfa-beta + quiesc\xEAncia + Zobrist/TT, 4 meios-lances, avalia\xE7\xE3o completa */
  expert: {
    algorithm: 'alphabeta',
    maxDepth: 4,
    timeMs: 1500,
    iterative: false,
    quiescence: true,
    qMaxDepth: 8,
    useTT: true,
    ordering: { ...NO_ORDERING, mvvLva: true, promotions: true, tt: true },
    features: FULL_EVAL,
    randomness: 0,
    timeManagement: false,
  },
  /** Aprofundamento iterativo + PV + killers + hist\xF3rico + ger\xEAncia de tempo */
  master: {
    algorithm: 'alphabeta',
    maxDepth: 64,
    timeMs: 3000,
    iterative: true,
    quiescence: true,
    qMaxDepth: 10,
    useTT: true,
    ordering: FULL_ORDERING,
    features: FULL_EVAL,
    randomness: 0,
    timeManagement: true,
  },
};`},san:{file:`src/app/playground/games/chess/chess.notation.ts`,code:`/**
 * Nota\xE7\xE3o alg\xE9brica padr\xE3o (SAN). A desambigua\xE7\xE3o s\xF3 \xE9 usada quando outra pe\xE7a do
 * mesmo tipo tamb\xE9m pode ir \xE0 mesma casa: primeiro pela coluna, depois pela fileira,
 * e pelas duas quando nenhuma basta (ex.: tr\xEAs damas). Sufixo + para xeque e # para mate.
 */
export function toSan(pos: Position, move: number, legal: readonly number[] = pos.generateLegal()): string {
  const from = moveFrom(move);
  const to = moveTo(move);
  const flags = moveFlags(move);
  const type = pieceType(pos.board[from]);
  let san: string;
  if (flags & FLAG_CASTLE) san = to > from ? 'O-O' : 'O-O-O';
  else if (type === Piece.Pawn) {
    san = flags & FLAG_CAPTURE ? 'abcdefgh'[fileOf(from)] + 'x' + squareName(to) : squareName(to);
    const promo = movePromo(move);
    if (promo) san += '=' + SAN_LETTERS[promo];
  } else {
    const rivals = legal.filter((m) => m !== move && moveTo(m) === to && pieceType(pos.board[moveFrom(m)]) === type).map(moveFrom);
    let disambiguation = '';
    if (rivals.length) {
      const sameFile = rivals.some((s) => fileOf(s) === fileOf(from));
      const sameRank = rivals.some((s) => rankOf(s) === rankOf(from));
      if (!sameFile) disambiguation = 'abcdefgh'[fileOf(from)];
      else if (!sameRank) disambiguation = String(rankOf(from) + 1);
      else disambiguation = squareName(from);
    }
    san = SAN_LETTERS[type] + disambiguation + (flags & FLAG_CAPTURE ? 'x' : '') + squareName(to);
  }
  pos.make(move);
  if (pos.inCheck()) san += pos.generateLegal().length ? '+' : '#';
  pos.unmake();
  return san;
}`},"chess-persistence":{file:`src/app/playground/games/chess/chess.persistence.ts`,code:`/** Validadores: dados corrompidos ou de vers\xF5es antigas no localStorage s\xE3o ignorados */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
const isWld = (v: unknown): v is Wld => isObj(v) && isCount(v['w']) && isCount(v['l']) && isCount(v['d']);

export function isChessStats(v: unknown): v is ChessStats {
  return isObj(v) && isObj(v['hvc']) && LEVEL_IDS.every((id) => isWld((v['hvc'] as Record<string, unknown>)[id])) && isWld(v['hvh']) && isWld(v['cvc']);
}

export function isDevSettings(v: unknown): v is DevSettings {
  if (!isObj(v) || !isObj(v['budgets']) || !isObj(v['ordering'])) return false;
  const budgets = v['budgets'] as Record<string, unknown>;
  const ordering = v['ordering'] as Record<string, unknown>;
  return (
    LEVEL_IDS.every((id) => Number.isInteger(budgets[id]) && (budgets[id] as number) >= 0 && (budgets[id] as number) <= 20_000) &&
    [1, 4, 16].includes(v['ttMb'] as number) &&
    Object.keys(FULL_ORDERING).every((k) => typeof ordering[k] === 'boolean')
  );
}

const RESULTS = ['1-0', '0-1', '1/2-1/2'];

export function isSavedGames(v: unknown): v is SavedGame[] {
  return (
    Array.isArray(v) &&
    v.length <= MAX_SAVED_GAMES &&
    v.every(
      (g) =>
        isObj(g) &&
        typeof g['id'] === 'string' &&
        typeof g['date'] === 'string' &&
        MODES.includes(g['mode'] as GameMode) &&
        typeof g['white'] === 'string' &&
        typeof g['black'] === 'string' &&
        RESULTS.includes(g['result'] as string) &&
        typeof g['reason'] === 'string' &&
        isCount(g['moves']) &&
        typeof g['pgn'] === 'string' &&
        (g['pgn'] as string).length <= 200_000,
    )
  );
}

export function isCurrentGame(v: unknown): v is CurrentGame {
  if (!isObj(v)) return false;
  const clock = v['clock'];
  const clockOk =
    clock === null ||
    (isObj(clock) &&
      Array.isArray(clock['remaining']) &&
      clock['remaining'].length === 2 &&
      clock['remaining'].every((n) => Number.isFinite(n) && n >= 0) &&
      (clock['turn'] === 0 || clock['turn'] === 1));
  return (
    MODES.includes(v['mode'] as GameMode) &&
    LEVEL_IDS.includes(v['level'] as LevelId) &&
    (v['humanColor'] === 0 || v['humanColor'] === 1) &&
    isObj(v['tc']) &&
    isValidTimeControl(v['tc'] as unknown as TimeControl) &&
    clockOk &&
    typeof v['pgn'] === 'string' &&
    (v['pgn'] as string).length <= 200_000 &&
    typeof v['flipped'] === 'boolean' &&
    typeof v['assisted'] === 'boolean'
  );
}`},"chess-stats":{file:`src/app/playground/games/chess/chess.persistence.ts`,code:`/**
 * Registra o resultado: contra o computador, por dificuldade e do ponto de vista do humano;
 * nos outros modos, por cor vencedora. Partidas com o motor ajustado no Modo Desenvolvedor
 * (assistidas) n\xE3o entram nas estat\xEDsticas por dificuldade.
 */
export function recordResult(stats: ChessStats, mode: GameMode, level: LevelId, result: GameResult, human: Color, assisted: boolean): ChessStats {
  if (mode === 'analysis') return stats;
  const bump = (r: Wld, key: keyof Wld): Wld => ({ ...r, [key]: r[key] + 1 });
  if (mode === 'hvc') {
    if (assisted) return stats;
    const humanWon = result === (human === WHITE ? '1-0' : '0-1');
    const key: keyof Wld = result === '1/2-1/2' ? 'd' : humanWon ? 'w' : 'l';
    return { ...stats, hvc: { ...stats.hvc, [level]: bump(stats.hvc[level], key) } };
  }
  const key: keyof Wld = result === '1-0' ? 'w' : result === '0-1' ? 'l' : 'd';
  return { ...stats, [mode]: bump(stats[mode], key) };
}`},"pgn-parser":{file:`src/app/playground/games/chess/chess.pgn.ts`,code:`/**
 * Importa a PRIMEIRA partida de um texto PGN. Subconjunto suportado: pares de tags,
 * lances SAN, n\xFAmeros de lance, coment\xE1rios {\u2026} e ;\u2026, variantes ( ) aninhadas, NAGs ($n)
 * e glifos (! ? !! ?? !? ?!), resultado final. O texto \xE9 apenas analisado (nunca executado);
 * qualquer token desconhecido, lance ilegal ou variante desbalanceada rejeita a importa\xE7\xE3o.
 */
export function parsePgn(text: string): PgnResult {
  if (text.length > PGN_LIMITS.maxLength) return { ok: false, error: 'too-long', detail: String(text.length) };
  const tags = new Map<string, string>();
  let i = 0;
  const src = text.replace(/\\r\\n?/g, '\\n');
  const skipSpace = () => {
    while (i < src.length && /\\s/.test(src[i])) i++;
  };
  // Se\xE7\xE3o de tags
  for (;;) {
    skipSpace();
    if (src[i] === '%') {
      while (i < src.length && src[i] !== '\\n') i++;
      continue;
    }
    if (src[i] !== '[') break;
    const match = /^\\[([A-Za-z0-9_]+)\\s+"((?:[^"\\\\]|\\\\.)*)"\\s*\\]/.exec(src.slice(i, i + 4096));
    if (!match) return { ok: false, error: 'tag', detail: src.slice(i, i + 40) };
    tags.set(match[1], match[2].replace(/\\\\(.)/g, '$1'));
    i += match[0].length;
  }

  let startFen: string | undefined;
  const fenTag = tags.get('FEN');
  if (fenTag !== undefined) {
    const fen = parseFen(fenTag);
    if (!fen.ok) return { ok: false, error: 'fen', detail: fen.error };
    startFen = fenTag;
  }
  const tree = new GameTree(startFen);
  let cursor: MoveNode = tree.root;
  let last: MoveNode | null = null;
  const stack: { cursor: MoveNode; last: MoveNode | null }[] = [];
  let result = tags.get('Result') ?? '*';
  let nodes = 0;
  let moves = 0;

  const tokenRe = /\\s*(?:(\\{[^}]*\\})|(;[^\\n]*)|(\\()|(\\))|(\\$\\d{1,3})|(\\d+\\.(?:\\.\\.)?|\\d+\\.\\.\\.)|(1-0|0-1|1\\/2-1\\/2|\\*)|([!?]{1,2})|((?:[A-Za-z]|0-0)[A-Za-z0-9=+#\\-]*))/y;
  tokenRe.lastIndex = i;
  while (tokenRe.lastIndex < src.length) {
    const start = tokenRe.lastIndex;
    if (/^\\s*$/.test(src.slice(start))) break;
    const m = tokenRe.exec(src);
    if (!m) return { ok: false, error: 'token', detail: src.slice(start, start + 20).trim() };
    const [, brace, semi, open, close, nag, , res, glyph, word] = m;
    const target = last ?? cursor;
    if (brace !== undefined || semi !== undefined) {
      const comment = (brace ? brace.slice(1, -1) : semi.slice(1)).trim();
      target.comment = target.comment ? \`\${target.comment} \${comment}\` : comment;
    } else if (open) {
      if (!last || stack.length >= PGN_LIMITS.maxDepth) return { ok: false, error: 'variation', detail: '(' };
      stack.push({ cursor, last });
      cursor = last.parent!;
      last = null;
    } else if (close) {
      const top = stack.pop();
      if (!top) return { ok: false, error: 'variation', detail: ')' };
      cursor = top.cursor;
      last = top.last;
    } else if (nag) {
      if (last) last.nags.push(Number(nag.slice(1)));
    } else if (glyph) {
      if (!last || !GLYPHS[glyph]) return { ok: false, error: 'token', detail: glyph };
      last.nags.push(GLYPHS[glyph]);
    } else if (res) {
      if (stack.length) return { ok: false, error: 'variation', detail: res };
      result = res;
      break;
    } else if (word) {
      const pos = tree.position(cursor);
      const move = parseSan(pos, word);
      if (!move) return { ok: false, error: 'illegal-move', detail: word };
      const existed = cursor.children.some((c) => c.move === move);
      const node = tree.play(move, cursor);
      if (!existed && ++nodes > PGN_LIMITS.maxNodes) return { ok: false, error: 'too-many-moves', detail: String(nodes) };
      moves++;
      cursor = node;
      last = node;
    }
  }
  if (stack.length) return { ok: false, error: 'variation', detail: '(' };
  if (!moves && !tags.size) return { ok: false, error: 'empty', detail: '' };
  if (!RESULTS.has(result)) result = '*';
  tree.current = tree.root;
  return { ok: true, game: { tags, tree, result } };
}`},"dead-position":{file:`src/app/playground/games/chess/chess.rules.ts`,code:`/**
 * A cor \`color\` consegue dar mate por ALGUMA sequ\xEAncia de lances legais (mesmo com a
 * coopera\xE7\xE3o do advers\xE1rio)? Regras conservadoras, cobrindo os casos de material m\xEDnimo:
 * - pe\xE3o, torre ou dama: sim;
 * - s\xF3 o rei: n\xE3o;
 * - um cavalo sozinho: s\xF3 se o advers\xE1rio tiver alguma pe\xE7a que possa bloquear a fuga do rei;
 * - s\xF3 bispos de uma \xFAnica cor de casa: s\xF3 se o advers\xE1rio tiver pe\xE3o, cavalo, torre, dama
 *   ou bispo da outra cor (algo que possa ocupar uma casa da cor que os bispos n\xE3o controlam);
 * - dois cavalos, ou cavalo + bispo, ou bispos das duas cores: sim (mate de ajuda poss\xEDvel).
 * Na d\xFAvida responde "sim": nunca declara empate quando ainda existe mate poss\xEDvel.
 */
export function canMate(pos: Position, color: Color): boolean {
  const us = material(pos, color);
  const them = material(pos, (color ^ 1) as Color);
  if (us.pawns || us.rooksQueens) return true;
  const bishops = us.bishops[0] + us.bishops[1];
  if (!us.knights && !bishops) return false;
  if (us.knights >= 2 || (us.knights && bishops) || (us.bishops[0] && us.bishops[1])) return true;
  const theirAny = them.pawns + them.knights + them.rooksQueens + them.bishops[0] + them.bishops[1];
  if (us.knights === 1) return theirAny > 0;
  // S\xF3 bispos em casas de uma cor
  const shade = us.bishops[0] ? 0 : 1;
  return them.pawns + them.knights + them.rooksQueens + them.bishops[shade ^ 1] > 0;
}

/** Posi\xE7\xE3o morta: nenhum dos lados consegue dar mate por nenhuma sequ\xEAncia legal */
export function isDeadPosition(pos: Position): boolean {
  return !canMate(pos, WHITE) && !canMate(pos, BLACK);
}`},"game-status":{file:`src/app/playground/games/chess/chess.rules.ts`,code:`/**
 * Fins de partida autom\xE1ticos, na ordem de prioridade das regras:
 * mate e afogamento primeiro (o mate no 75.\xBA lance vale), depois posi\xE7\xE3o morta,
 * qu\xEDntupla repeti\xE7\xE3o e regra dos 75 lances. Tripla repeti\xE7\xE3o e 50 lances
 * N\xC3O encerram sozinhas: s\xE3o empates por reivindica\xE7\xE3o (ver claimableDraw).
 */
export function automaticOutcome(pos: Position, repetitions: number, legalMoves = pos.generateLegal()): Outcome | null {
  if (!legalMoves.length) {
    return pos.inCheck() ? { result: winnerResult((pos.side ^ 1) as Color), reason: 'checkmate' } : { result: '1/2-1/2', reason: 'stalemate' };
  }
  if (isDeadPosition(pos)) return { result: '1/2-1/2', reason: 'dead-position' };
  if (repetitions >= 5) return { result: '1/2-1/2', reason: 'fivefold' };
  if (pos.halfmove >= 150) return { result: '1/2-1/2', reason: 'seventy-five' };
  return null;
}

export type DrawClaim = 'threefold' | 'fifty-move';

/** Empates que o jogador da vez pode reivindicar na posi\xE7\xE3o atual */
export function claimableDraw(pos: Position, repetitions: number): DrawClaim | null {
  if (repetitions >= 3) return 'threefold';
  if (pos.halfmove >= 100) return 'fifty-move';
  return null;
}

/**
 * Reivindica\xE7\xE3o com lance anunciado: o jogador declara o lance que pretende fazer e,
 * se a posi\xE7\xE3o RESULTANTE repetir pela terceira vez ou completar 50 lances, o empate vale
 * sem executar o lance no tabuleiro. \`previousKeys\` s\xE3o as chaves das posi\xE7\xF5es anteriores.
 */
export function claimWithMove(pos: Position, move: number, previousKeys: readonly string[]): DrawClaim | null {
  pos.make(move);
  const key = pos.repetitionKey();
  const halfmove = pos.halfmove;
  pos.unmake();
  const repetitions = previousKeys.filter((k) => k === key).length + 1;
  if (repetitions >= 3) return 'threefold';
  if (halfmove >= 100) return 'fifty-move';
  return null;
}

/** Tempo esgotado: perde, exceto se o advers\xE1rio n\xE3o puder dar mate de nenhuma forma (empate) */
export function timeoutOutcome(pos: Position, flagged: Color): Outcome {
  const opponent = (flagged ^ 1) as Color;
  return canMate(pos, opponent) ? { result: winnerResult(opponent), reason: 'timeout' } : { result: '1/2-1/2', reason: 'timeout-draw' };
}`},minimax:{file:`src/app/playground/games/chess/chess.search.ts`,code:`/** Minimax: examina TODOS os lances at\xE9 a profundidade d \u2014 O(b^d) n\xF3s */
private minimax(depth: number, ply: number, rec: TreeNode | null): number {
  this.stats.nodes++;
  this.checkTime();
  if (ply > this.stats.seldepth) this.stats.seldepth = ply;
  this.pvLength[ply] = 0;
  if (ply > 0 && this.isDrawByRule()) return 0;
  if (depth === 0) return evaluate(this.pos, this.opts.features);
  const moves = this.pos.generateLegal();
  if (!moves.length) return this.pos.inCheck() ? -MATE + ply : 0;
  let best = -INF;
  for (const m of moves) {
    const child = this.record(rec, m, ply, -INF, INF);
    this.push(m);
    const score = -this.minimax(depth - 1, ply + 1, child);
    this.pop();
    if (child) child.score = score;
    if (score > best) {
      best = score;
      this.updatePv(ply, m);
    }
  }
  return best;
}`},"alpha-beta":{file:`src/app/playground/games/chess/chess.search.ts`,code:`/**
 * Negamax com poda alfa-beta. alfa = melhor valor garantido para quem joga; beta = o
 * m\xE1ximo que o advers\xE1rio permite. Se um lance alcan\xE7a beta, o advers\xE1rio nunca deixaria
 * a partida chegar aqui: os lances restantes s\xE3o podados (corte beta). Com boa ordena\xE7\xE3o,
 * a \xE1rvore cai de O(b^d) para cerca de O(b^(d/2)).
 */
private alphaBeta(depth: number, alpha: number, beta: number, ply: number, rec: TreeNode | null): number {
  const pos = this.pos;
  if (depth <= 0) return this.opts.quiescence ? this.quiesce(alpha, beta, ply, 0) : this.leaf(ply);
  this.stats.nodes++;
  this.checkTime();
  if (ply > this.stats.seldepth) this.stats.seldepth = ply;
  this.pvLength[ply] = 0;
  if (ply > 0 && this.isDrawByRule()) return 0;
  if (ply >= MAX_PLY - 1) return evaluate(pos, this.opts.features);

  const tt = this.opts.useTT ? this.tt : null;
  let ttMove = 0;
  if (tt) {
    const entry = tt.probe(pos.hashHi, pos.hashLo);
    if (entry) {
      ttMove = entry.move;
      if (ply > 0 && entry.depth >= depth) {
        const score = fromTT(entry.score, ply);
        if (entry.bound === Bound.Exact || (entry.bound === Bound.Lower && score >= beta) || (entry.bound === Bound.Upper && score <= alpha)) return score;
      }
    }
  }

  const moves = pos.generateLegal();
  if (!moves.length) return pos.inCheck() ? -MATE + ply : 0;
  this.order(moves, ply, ttMove);

  const originalAlpha = alpha;
  let best = -INF;
  let bestMove = 0;
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    const child = this.record(rec, m, ply, alpha, beta);
    this.push(m);
    const score = -this.alphaBeta(depth - 1, -beta, -alpha, ply + 1, child);
    this.pop();
    if (child) child.score = score;
    if (score > best) {
      best = score;
      bestMove = m;
    }
    if (score > alpha) {
      alpha = score;
      this.updatePv(ply, m);
    }
    if (alpha >= beta) {
      this.stats.cutoffs++;
      if (i === 0) this.stats.firstMoveCutoffs++;
      if (child) child.cutoff = true;
      if (rec) rec.pruned += moves.length - i - 1;
      if (!(moveFlags(m) & (FLAG_CAPTURE | FLAG_PROMO))) this.rememberQuiet(m, ply, depth);
      break;
    }
  }
  if (tt) {
    const bound = best <= originalAlpha ? Bound.Upper : best >= beta ? Bound.Lower : Bound.Exact;
    tt.store(pos.hashHi, pos.hashLo, depth, toTT(best, ply), bound, bestMove);
  }
  return best;
}`},quiescence:{file:`src/app/playground/games/chess/chess.search.ts`,code:`/**
 * Quiesc\xEAncia: no fim da profundidade nominal, continua s\xF3 com capturas e promo\xE7\xF5es at\xE9 a
 * posi\xE7\xE3o "acalmar". Evita o efeito horizonte (parar a busca no meio de uma troca).
 * "Stand pat": quem joga pode recusar as capturas e ficar com a avalia\xE7\xE3o est\xE1tica.
 */
private quiesce(alpha: number, beta: number, ply: number, qdepth: number): number {
  this.stats.nodes++;
  this.stats.qnodes++;
  this.checkTime();
  if (ply > this.stats.seldepth) this.stats.seldepth = ply;
  this.pvLength[ply] = 0;
  const stand = evaluate(this.pos, this.opts.features);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qdepth >= this.opts.qMaxDepth || ply >= MAX_PLY - 1) return stand;
  const moves = this.pos.generateLegal([], true);
  this.orderCaptures(moves);
  for (const m of moves) {
    this.push(m);
    const score = -this.quiesce(-beta, -alpha, ply + 1, qdepth + 1);
    this.pop();
    if (score >= beta) {
      this.stats.cutoffs++;
      return score;
    }
    if (score > alpha) alpha = score;
  }
  return alpha;
}`},"iterative-deepening":{file:`src/app/playground/games/chess/chess.search.ts`,code:`/**
 * Raiz do alfa-beta. Com aprofundamento iterativo, busca 1, 2, 3\u2026 meios-lances; cada
 * itera\xE7\xE3o reaproveita a variante principal e a TT da anterior para ordenar melhor.
 * Se o tempo acaba no meio, vale o resultado da \xFAltima profundidade CONCLU\xCDDA.
 */
private rootAlphaBeta(legal: number[], onIteration?: (info: IterationInfo) => void): SearchResult {
  const opts = this.opts;
  const first = opts.iterative ? 1 : Math.max(1, opts.maxDepth);
  const iterations: IterationInfo[] = [];
  let best = 0;
  let bestScore = 0;
  let bestPv: number[] = [];
  let completed = 0;
  let tree: TreeNode | null = null;
  let aborted = false;
  // Sem nenhuma profundidade conclu\xEDda, usa o melhor lance j\xE1 examinado por inteiro na raiz
  let partialBest = 0;
  let partialScore = -INF;
  let rootScores: [number, number][] = [];

  for (let depth = first; depth <= opts.maxDepth; depth++) {
    const rec = this.newTree();
    const moves = legal.slice();
    this.order(moves, 0, this.tt && opts.useTT ? this.tt.probe(this.pos.hashHi, this.pos.hashLo)?.move ?? 0 : 0);
    let alpha = -INF;
    const beta = INF;
    let iterBest = 0;
    let iterScore = -INF;
    const scores: [number, number][] = [];
    try {
      this.pvLength[0] = 0;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const child = this.record(rec, m, 0, alpha, beta);
        this.push(m);
        const score = -this.alphaBeta(depth - 1, -beta, opts.exactRoot ? INF : -alpha, 1, child);
        this.pop();
        if (child) child.score = score;
        scores.push([m, score]);
        if (score > iterScore) {
          iterScore = score;
          iterBest = m;
        }
        if (score > alpha) {
          alpha = score;
          this.updatePv(0, m);
        }
        if (score > partialScore && !completed) {
          partialScore = score;
          partialBest = m;
        }
      }
    } catch (e) {
      if (!(e instanceof Abort)) throw e;
      aborted = true;
      break;
    }
    completed = depth;
    rootScores = scores;
    best = iterBest;
    bestScore = iterScore;
    bestPv = this.currentPv();
    this.prevPv = bestPv;
    tree = rec;
    if (this.tt && opts.useTT) this.tt.store(this.pos.hashHi, this.pos.hashLo, depth, toTT(iterScore, 0), Bound.Exact, iterBest);
    const info = this.iteration(depth, iterScore, bestPv);
    iterations.push(info);
    onIteration?.(info);
    // Mate encontrado: aprofundar n\xE3o muda o lance
    if (Math.abs(iterScore) > MATE_BOUND) break;
    if (opts.timeManagement && performance.now() - this.started > opts.timeMs * 0.5) break;
  }

  let fallback = false;
  if (!completed) {
    if (partialBest) {
      best = partialBest;
      bestScore = partialScore;
      bestPv = [partialBest];
    } else {
      // Lance legal de reserva: o primeiro na ordena\xE7\xE3o (capturas boas, TT, PV)
      const moves = legal.slice();
      this.order(moves, 0, 0);
      best = moves[0];
      bestScore = 0;
      bestPv = [best];
      fallback = true;
    }
  }
  const result = this.finish(best, bestScore, completed, bestPv, iterations, aborted, fallback, tree);
  if (opts.exactRoot) {
    const root = this.pos;
    result.rootMoves = rootScores.sort((a, b) => b[1] - a[1]).map(([m, score]) => ({ uci: moveToUci(m), san: toSan(root, m), score }));
  }
  return result;
}`},"move-ordering":{file:`src/app/playground/games/chess/chess.search.ts`,code:`/**
 * Ordem de exame (maior primeiro): lance da variante principal anterior, lance da TT,
 * capturas por MVV-LVA (v\xEDtima mais valiosa, atacante menos valioso), promo\xE7\xF5es,
 * dois lances killer por profundidade e, por fim, a tabela de hist\xF3rico.
 * Cada crit\xE9rio pode ser desligado no Modo Desenvolvedor para medir o efeito.
 */
private order(moves: number[], ply: number, ttMove: number): void {
  const o = this.opts.ordering;
  const b = this.pos.board;
  const pvMove = o.pv && this.prevPv.length > ply ? this.prevPv[ply] : 0;
  const killers = this.killers[ply] ?? [0, 0];
  const side = this.pos.side;
  const scores = new Map<number, number>();
  for (const m of moves) {
    let s = 0;
    const flags = moveFlags(m);
    if (pvMove && m === pvMove) s = 4_000_000;
    else if (o.tt && ttMove && m === ttMove) s = 3_000_000;
    else if (o.mvvLva && flags & FLAG_CAPTURE) {
      const victim = b[moveTo(m)] ? pieceType(b[moveTo(m)]) : 1;
      s = 2_000_000 + PIECE_VALUES[victim] * 10 - PIECE_VALUES[pieceType(b[moveFrom(m)])] / 10;
    } else if (o.promotions && flags & FLAG_PROMO) s = 1_900_000 + PIECE_VALUES[movePromo(m)];
    else if (o.killers && m === killers[0]) s = 1_800_000;
    else if (o.killers && m === killers[1]) s = 1_700_000;
    else if (o.history) s = this.history[side * 16384 + moveFrom(m) * 128 + moveTo(m)];
    scores.set(m, s);
  }
  moves.sort((a, c) => scores.get(c)! - scores.get(a)!);
}`},"decision-tree":{file:`src/app/playground/games/chess/chess.search.ts`,code:`/** Registra um n\xF3 da \xE1rvore de decis\xE3o real (amostrada: limite de profundidade e de n\xF3s) */
private record(parent: TreeNode | null, m: number, ply: number, alpha: number, beta: number): TreeNode | null {
  if (!parent) return null;
  if (ply >= this.opts.treeDepth || this.treeCount >= this.opts.treeLimit) {
    parent.hidden++;
    return null;
  }
  this.treeCount++;
  const node: TreeNode = { uci: moveToUci(m), san: '', ply: ply + 1, alpha, beta, score: 0, cutoff: false, pruned: 0, hidden: 0, inPv: false, children: [] };
  parent.children.push(node);
  return node;
}`},"transposition-table":{file:`src/app/playground/games/chess/chess.tt.ts`,code:`/**
 * Tabela de transposi\xE7\xE3o com mem\xF3ria fixa (vetores tipados, sem objetos por entrada).
 * \xCDndice = parte baixa do hash Zobrist & (tamanho \u2212 1); a chave completa (64 bits)
 * confirma a posi\xE7\xE3o. Substitui\xE7\xE3o: entrada vazia ou de uma busca anterior (idade
 * diferente) \xE9 sempre substitu\xEDda; na mesma busca, s\xF3 por profundidade maior ou igual.
 */
export class TranspositionTable {
  readonly size: number;
  private readonly mask: number;
  private readonly keyHi: Int32Array;
  private readonly keyLo: Int32Array;
  private readonly moves: Int32Array;
  private readonly scores: Int32Array;
  private readonly depths: Int8Array;
  private readonly bounds: Uint8Array;
  private readonly ages: Uint8Array;
  private age = 1;
  private used = 0;
  probes = 0;
  hits = 0;
  stores = 0;
  replacements = 0;
  rejected = 0;
  collisions = 0;

  /** @param sizeMb mem\xF3ria aproximada; o n\xFAmero de entradas \xE9 arredondado para pot\xEAncia de 2 */
  constructor(sizeMb = 4) {
    const target = Math.max(1024, Math.floor((sizeMb * 1024 * 1024) / TT_ENTRY_BYTES));
    this.size = 2 ** Math.floor(Math.log2(target));
    this.mask = this.size - 1;
    this.keyHi = new Int32Array(this.size);
    this.keyLo = new Int32Array(this.size);
    this.moves = new Int32Array(this.size);
    this.scores = new Int32Array(this.size);
    this.depths = new Int8Array(this.size);
    this.bounds = new Uint8Array(this.size);
    this.ages = new Uint8Array(this.size);
  }

  /** Nova busca: as entradas antigas continuam \xFAteis, mas passam a ser substitu\xEDveis */
  newSearch(): void {
    this.age = (this.age % 255) + 1;
    this.probes = this.hits = this.stores = this.replacements = this.rejected = this.collisions = 0;
  }

  clear(): void {
    this.bounds.fill(0);
    this.ages.fill(0);
    this.used = 0;
    this.newSearch();
  }

  probe(hi: number, lo: number): TTEntry | null {
    this.probes++;
    const i = lo & this.mask;
    if (this.bounds[i] === Bound.None) return null;
    if (this.keyHi[i] !== hi || this.keyLo[i] !== lo) {
      this.collisions++;
      return null;
    }
    this.hits++;
    return { move: this.moves[i], score: this.scores[i], depth: this.depths[i], bound: this.bounds[i] as Bound };
  }

  store(hi: number, lo: number, depth: number, score: number, bound: Bound, move: number): void {
    const i = lo & this.mask;
    const occupied = this.bounds[i] !== Bound.None;
    const same = occupied && this.keyHi[i] === hi && this.keyLo[i] === lo;
    if (occupied && this.ages[i] === this.age && depth < this.depths[i] && !(same && bound === Bound.Exact)) {
      this.rejected++;
      return;
    }
    if (!occupied) this.used++;
    else if (!same) this.replacements++;
    this.keyHi[i] = hi;
    this.keyLo[i] = lo;
    // Mant\xE9m o lance anterior se a nova entrada (da mesma posi\xE7\xE3o) n\xE3o tiver um
    this.moves[i] = move || (same ? this.moves[i] : 0);
    this.scores[i] = score;
    this.depths[i] = depth;
    this.bounds[i] = bound;
    this.ages[i] = this.age;
    this.stores++;
  }

  stats(): TTStats {
    return {
      entries: this.size,
      bytes: this.size * TT_ENTRY_BYTES,
      used: this.used,
      probes: this.probes,
      hits: this.hits,
      stores: this.stores,
      replacements: this.replacements,
      rejected: this.rejected,
      collisions: this.collisions,
    };
  }
}`},worker:{file:`src/app/playground/games/chess/chess.worker.ts`,code:`/**
 * O motor roda fora da thread principal: a busca \xE9 s\xEDncrona e pesada, e a interface
 * continua respondendo. A tabela de transposi\xE7\xE3o vive aqui entre os lances.
 * O cancelamento efetivo \xE9 feito pela interface com worker.terminate() (uma busca
 * s\xEDncrona n\xE3o l\xEA mensagens no meio do caminho); requisi\xE7\xF5es fatiadas tamb\xE9m
 * respeitam um pedido de cancelamento entre fatias.
 */
const searcher = new Searcher();
let current = 0;

addEventListener('message', ({ data }: MessageEvent<EngineRequest>) => {
  current = data.id;
  const id = data.id;
  handleRequest(
    searcher,
    data,
    (response: EngineResponse) => postMessage(response),
    (fn) => setTimeout(fn, 0),
    () => current !== id,
  );
});`},"game-loop":{file:`src/app/playground/core/game-loop.ts`,code:`private tick(now: number): void {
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
}`}};var Bo=()=>[0,1];var Ho=()=>[1,0];var Ei=()=>[];var Go=()=>[`white`,`black`];var $o=()=>[`K`,`Q`,`k`,`q`];var Wo=()=>[1,4,16];var zo=()=>[1,2,3,4];var jo=()=>[100,250,500,1e3];var wi=(i,o)=>o.key;var Uo=(i,o)=>o.side;var Ko=(i,o)=>o.uci;var Ti=(i,o)=>o.id;var Qo=(i,o)=>o.depth;var Zo=(i,o)=>o.variant;function Yo(i,o){if(i&1&&(Ci$1(0,`div`,28),Gp(1,`span`,31),Ci$1(2,`span`,32),lw(3),qc()()),i&2){let e=xD(3),t=Ew(0),n=Ew(5);Wp(`aria-label`,t.evalBarLabel(e.fmt(n.total))),Qv(),ch(`height`,e.evalBarFraction(n.total)*100,`%`),Qv(2),yh(e.fmt(n.total))}}function Xo(i,o){if(i&1){let e=TD();Ci$1(0,`div`,21),dD(1,Yo,4,4,`div`,28),Ci$1(2,`div`,29),Jp(`pointerdown`,function(n){hu(e);let a=xD(2);return gu(a.setup()&&a.setupSquareFromPointer(n))}),Ci$1(3,`app-chess-board`,30),Jp(`move`,function(n){hu(e);let a=xD(2);return gu(a.onBoardMove(n))}),qc()()()}if(i&2){let e=xD(2);Qv(),pD(e.devMode()||e.mode()===`analysis`?1:-1),Qv(2),qp(`pieces`,e.boardPieces())(`flipped`,e.flipped())(`interactive`,e.humanTurn())(`legal`,e.boardLegal())(`lastMove`,e.setup()?null:e.lastMove())(`checkSquare`,e.setup()?null:e.checkSquare())(`arrows`,e.setup()?Iw(11,Ei):e.arrows())(`heat`,e.setup()?null:e.heat())(`attacked`,e.setup()?Iw(12,Ei):e.attackedByOpponent())(`text`,e.boardText())}}function Jo(i,o){if(i&1&&(_u(),Gp(0,`path`)),i&2){let e=o.$implicit;Wp(`d`,e)}}function ea(i,o){if(i&1&&(_u(),Ci$1(0,`svg`,33),mD(1,Jo,1,1,`:svg:path`,null,hD),qc()),i&2){let e=o.$implicit,t=xD(2);lh(`ch-mini-b`,e>=8),Wp(`aria-label`,t.pieceName(e)),Qv(),yD(t.shapeOf(e).body)}}function ta(i,o){if(i&1&&(Ci$1(0,`span`,26),lw(1),qc()),i&2){let e=xD().$implicit;xD();let t=Ew(4);Qv(),Yc(`+`,(e===0?t.balance:-t.balance)/100)}}function na(i,o){if(i&1&&(Ci$1(0,`span`,34),lw(1),qc()),i&2){let e=xD().$implicit;xD();let t=Ew(0),n=Ew(3);lh(`ch-clock-on`,n.active===e)(`ch-clock-low`,e===0?n.whiteLow:n.blackLow),Wp(`aria-label`,t.clockLabel(e===0?t.white:t.black,e===0?n.white:n.black)),Qv(),yh(e===0?n.white:n.black)}}function ia(i,o){if(i&1&&(dD(0,Xo,4,13,`div`,21),Ci$1(1,`div`,22)(2,`span`,23),lw(3),qc(),Ci$1(4,`span`,24),mD(5,ea,3,3,`:svg:svg`,25,hD),dD(7,ta,2,1,`span`,26),qc(),dD(8,na,2,6,`span`,27),qc()),i&2){let e=o.$implicit,t=o.$index,n=o.$count,a=xD(),r=Ew(0),p=Ew(3),h=Ew(4);pD(t===n-1?0:-1),Qv(),lh(`ch-active`,!a.outcome()&&a.sideToMove()===e),Qv(2),yh(e===0?r.white:r.black),Qv(),Wp(`aria-label`,r.capturedLabel(e===0?r.white:r.black)),Qv(),yD(e===0?h.black:h.white),Qv(2),pD((e===0?h.balance:-h.balance)>0?7:-1),Qv(),pD(p?8:-1)}}function oa(i,o){if(i&1&&(Ci$1(0,`p`,4),lw(1),qc()),i&2){let e=xD();Qv(),yh(e.notice())}}function aa(i,o){if(i&1){let e=TD();Ci$1(0,`div`,5)(1,`p`,35),lw(2),qc(),Ci$1(3,`div`,14)(4,`button`,18),Jp(`click`,function(){hu(e);let n=xD();return gu(n.confirmYes())}),lw(5),qc(),Ci$1(6,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.confirm.set(null))}),lw(7),qc()()()}if(i&2){xD();let e=Ew(0);Qv(2),yh(e.confirms[o.kind]),Qv(3),yh(e.confirm),Qv(2),yh(e.cancel)}}function sa(i,o){if(i&1){let e=TD();Ci$1(0,`button`,18),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.claimDraw())}),lw(1),qc()}if(i&2){xD(2);let e=Ew(0);Qv(),yh(e.claimNow[o])}}function ra(i,o){if(i&1){let e=TD();Ci$1(0,`button`,7),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.confirm.set({kind:`agreement`}))}),lw(1),qc()}if(i&2){let e=xD(2),t=Ew(0);qp(`disabled`,!!e.outcome()),Qv(),yh(t.agreement)}}function la(i,o){if(i&1){let e=TD();Ci$1(0,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.undo())}),lw(1),qc(),Ci$1(2,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.confirm.set({kind:`resign`}))}),lw(3),qc(),dD(4,sa,2,1,`button`,9),Ci$1(5,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.toggleClaimArmed())}),lw(6),qc(),dD(7,ra,2,2,`button`,36)}if(i&2){let e,t=xD(),n=Ew(0);qp(`disabled`,!!t.outcome()||!t.tree.root.children.length),Qv(),yh(n.undo),Qv(),qp(`disabled`,!!t.outcome()),Qv(),yh(n.resign),Qv(),pD((e=t.claimable())?4:-1,e),Qv(),qp(`disabled`,!!t.outcome()||!t.humanTurn()),Wp(`aria-pressed`,t.claimArmed()),Qv(),yh(n.claimWithMove),Qv(),pD(t.mode()===`hvh`?7:-1)}}function ca(i,o){if(i&1){let e=TD();Ci$1(0,`button`,18),Jp(`click`,function(){hu(e);let n=xD();return gu(n.resume())}),lw(1),qc()}if(i&2){xD();let e=Ew(0);Qv(),yh(e.resume)}}function da(i,o){if(i&1&&(Ci$1(0,`p`,10),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.claimArmedHint)}}function pa(i,o){if(i&1&&(Ci$1(0,`span`),lw(1),qc()),i&2){let e=o;xD(3);let t=Ew(0);XD(`ch-badge ch-`+e.classification),Wp(`title`,t.classes[e.classification]),Qv(),yh(t.classMarks[e.classification])}}function ma(i,o){if(i&1&&(Ci$1(0,`span`,42),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.node.comment)}}function ha(i,o){if(i&1){let e=TD();_h(0),Ci$1(1,`li`)(2,`button`,39),Jp(`click`,function(){hu(e);let n=Ew(0),a=xD(2);return gu(a.goTo(n.node))}),Ci$1(3,`span`,40),lw(4),qc(),lw(5),dD(6,pa,2,4,`span`,41),qc(),dD(7,ma,2,1,`span`,42),qc()}if(i&2){let e,t=xD().$implicit,n=xD(),a=vw(t);Qv(),lh(`ch-var`,t.depth>0),Qv(),Wp(`aria-current`,a.node===n.node()?`true`:null),Qv(2),yh(a.number),Qv(),Yc(``,a.node.san,` `),Qv(),pD((e=a.node.analysis)?6:-1,e),Qv(),pD(a.node.comment?7:-1)}}function ua(i,o){if(i&1&&(Ci$1(0,`li`,38),lw(1),qc()),i&2){let e=xD().$implicit;Qv(),yh(e.kind===`open`?`(`:`)`)}}function fa(i,o){if(i&1&&dD(0,ha,8,8,`li`,37)(1,ua,2,1,`li`,38),i&2){let t=o.$implicit;pD(t.kind===`move`?0:1)}}function va(i,o){if(i&1&&(Ci$1(0,`li`,10),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.noMoves)}}function ga(i,o){if(i&1){let e=TD();Ci$1(0,`button`,8),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.promoteVariation(n.node()))}),lw(1),qc()}if(i&2){xD(2);let e=Ew(0);Qv(),yh(e.promote)}}function ba(i,o){if(i&1){let e=TD();Ci$1(0,`div`,15),dD(1,ga,2,1,`button`,43),Ci$1(2,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.requestDeleteVariation(n.node()))}),lw(3),qc(),Ci$1(4,`label`,44),lw(5),Ci$1(6,`textarea`,45),Jp(`input`,function(n){hu(e);let a=xD();return gu(a.commentDraft.set(n.target.value))}),qc()(),Ci$1(7,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.saveComment())}),lw(8),qc()()}if(i&2){let e=xD(),t=Ew(0);Qv(),pD(e.tree.onMainline(e.node())?-1:1),Qv(2),yh(t.deleteFromHere),Qv(2),Yc(` `,t.comment,` `),Qv(),qp(`value`,e.commentDraft()),Qv(2),yh(t.saveComment)}}function _a(i,o){if(i&1){let e=TD();Ci$1(0,`app-option-picker`,17),Jp(`valueChange`,function(n){hu(e);let a=xD();return gu(a.setLevel(n))}),qc(),Ci$1(1,`p`,10),lw(2),qc(),Ci$1(3,`app-option-picker`,17),Jp(`valueChange`,function(n){hu(e);let a=xD();return gu(a.setColor(n))}),qc()}if(i&2){let e=xD(),t=Ew(0);qp(`label`,t.levelLabel)(`options`,e.levelOptions())(`value`,e.level()),Qv(2),yh(t.levelHints[e.level()]),Qv(),qp(`label`,t.colorLabel)(`options`,e.colorOptions())(`value`,e.colorChoice())}}function xa(i,o){if(i&1&&(Ci$1(0,`option`,49),lw(1),qc()),i&2){let e=o.$implicit,t=xD().$implicit,n=xD(2),a=Ew(0);qp(`value`,e)(`selected`,e===(t===`white`?n.cvcWhite():n.cvcBlack())),Qv(),yh(a.levels[e])}}function Ca(i,o){if(i&1){let e=TD();Ci$1(0,`label`,44),lw(1),Ci$1(2,`select`,48),Jp(`change`,function(n){let a=hu(e).$implicit,r=xD(2);return gu(r.setCvcLevel(a,n.target.value))}),mD(3,xa,2,3,`option`,49,gD),qc()()}if(i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(),Yc(` `,e===`white`?n.white:n.black,` `),Qv(),qp(`value`,e===`white`?t.cvcWhite():t.cvcBlack()),Qv(),yD(t.levelIds)}}function ka(i,o){if(i&1){let e=TD();Ci$1(0,`button`,18),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.cvcPause())}),lw(1),qc()}if(i&2){xD(2);let e=Ew(1);Qv(),yh(e.pause)}}function ya(i,o){if(i&1){let e=TD();Ci$1(0,`button`,50),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.cvcStart())}),lw(1),qc()}if(i&2){let e=xD(2),t=Ew(1);qp(`disabled`,!!e.outcome()),Qv(),yh(t.start)}}function Sa(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`th`,53),lw(2),qc(),Ci$1(3,`td`),lw(4),qc(),Ci$1(5,`td`),lw(6),qc(),Ci$1(7,`td`),lw(8),qc(),Ci$1(9,`td`),lw(10),qc()()),i&2){let e=o.$implicit,t=xD(3),n=Ew(0);Qv(2),vh(``,e.side===0?n.white:n.black,` (`,n.levels[e.level],`)`),Qv(2),yh(e.moves),Qv(2),yh(t.fmtMs(e.ms)),Qv(2),yh(t.fmtInt(e.nodes)),Qv(2),yh(e.depth.toFixed(1))}}function Ea(i,o){if(i&1&&(Ci$1(0,`div`,47)(1,`table`,51)(2,`caption`),lw(3),qc(),Ci$1(4,`thead`)(5,`tr`)(6,`th`,52),lw(7),qc(),Ci$1(8,`th`,52),lw(9),qc(),Ci$1(10,`th`,52),lw(11),qc(),Ci$1(12,`th`,52),lw(13),qc(),Ci$1(14,`th`,52),lw(15),qc()()(),Ci$1(16,`tbody`),mD(17,Sa,11,6,`tr`,null,Uo),qc()()()),i&2){let e=xD(2),t=Ew(0);Wp(`aria-label`,t.cvcStats.title),Qv(3),yh(t.cvcStats.title),Qv(4),yh(t.cvcStats.side),Qv(2),yh(t.cvcStats.moves),Qv(2),yh(t.cvcStats.avgMs),Qv(2),yh(t.cvcStats.avgNodes),Qv(2),yh(t.cvcStats.avgDepth),Qv(2),yD(e.sideStats())}}function wa(i,o){if(i&1&&(Ci$1(0,`p`,10),lw(1),qc()),i&2){xD(2);let e=Ew(0);Qv(),yh(e.cvcStats.empty)}}function Ta(i,o){if(i&1){let e=TD();mD(0,Ca,5,2,`label`,44,gD),Ci$1(2,`app-option-picker`,17),Jp(`valueChange`,function(n){hu(e);let a=xD();return gu(a.setSpeed(n))}),qc(),Ci$1(3,`div`,14),dD(4,ka,2,1,`button`,9)(5,ya,2,2,`button`,46),Ci$1(6,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.cvcStep())}),lw(7),qc()(),dD(8,Ea,19,7,`div`,47)(9,wa,2,1,`p`,10)}if(i&2){let e=xD(),t=Ew(0);yD(Iw(7,Go)),Qv(2),qp(`label`,t.speedLabel)(`options`,e.speedOptions())(`value`,e.cvcSpeed()),Qv(2),pD(e.cvcRunning()?4:5),Qv(2),qp(`disabled`,e.cvcRunning()||e.thinking()||!!e.outcome()),Qv(),yh(t.step),Qv(),pD(e.searchLog().length?8:9)}}function Ma(i,o){if(i&1&&(Ci$1(0,`p`,57),lw(1),qc()),i&2){xD(2);let e=Ew(0);Qv(),yh(e.customClockError)}}function Pa(i,o){if(i&1){let e=TD();Ci$1(0,`app-option-picker`,17),Jp(`valueChange`,function(n){hu(e);let a=xD();return gu(a.setTimeControl(n))}),qc(),Ci$1(1,`div`,54)(2,`label`,44),lw(3),Ci$1(4,`input`,55),Jp(`input`,function(n){hu(e);let a=xD();return gu(a.customMinutes.set(n.target.value))}),qc()(),Ci$1(5,`label`,44),lw(6),Ci$1(7,`input`,56),Jp(`input`,function(n){hu(e);let a=xD();return gu(a.customIncrement.set(n.target.value))}),qc()(),Ci$1(8,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.applyCustomClock())}),lw(9),qc()(),dD(10,Ma,2,1,`p`,57),Ci$1(11,`p`,10),lw(12),qc()}if(i&2){let e=xD(),t=Ew(0);qp(`label`,t.clockTitle)(`options`,e.tcOptions())(`value`,e.tcKey()),Qv(3),yh(t.minutes),Qv(),qp(`value`,e.customMinutes()),Qv(2),yh(t.increment),Qv(),qp(`value`,e.customIncrement()),Qv(2),yh(t.applyClock),Qv(),pD(e.customError()?10:-1),Qv(2),yh(t.clockNote)}}function La(i,o){if(i&1&&(Ci$1(0,`p`,10),lw(1),qc()),i&2){xD(2);let e=Ew(0);Qv(),yh(e.assistedNote)}}function Ia(i,o){if(i&1){let e=TD();Gp(0,`app-game-stats`,58),dD(1,La,2,1,`p`,10),Ci$1(2,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.confirm.set({kind:`reset-stats`}))}),lw(3),qc()}if(i&2){let e=xD(),t=Ew(0);qp(`items`,e.statItems()),Qv(),pD(e.assisted()?1:-1),Qv(2),yh(t.resetStats)}}function Oa(i,o){if(i&1){let e=TD();Ci$1(0,`button`,8),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.cancelEngine())}),lw(1),qc()}if(i&2){xD(2);let e=Ew(0);Qv(),yh(e.cancel)}}function Na(i,o){if(i&1&&(Ci$1(0,`p`,61),lw(1),qc()),i&2){let e=o;xD(2);let t=Ew(0);Qv(),yh(t.analyzingGame(e.index,e.total))}}function Aa(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`td`),lw(2),qc(),Ci$1(3,`td`),lw(4),qc()()),i&2){let e=o.$implicit,t=xD(4),n=Ew(2);Qv(2),yh(e.san),Qv(2),yh(t.fmt(n.side===0?e.score:-e.score))}}function Fa(i,o){if(i&1&&(Ci$1(0,`table`,51)(1,`caption`),lw(2),qc(),Ci$1(3,`thead`)(4,`tr`)(5,`th`,52),lw(6),qc(),Ci$1(7,`th`,52),lw(8),qc()()(),Ci$1(9,`tbody`),mD(10,Aa,5,2,`tr`,null,Ko),qc()(),Ci$1(12,`p`,67),lw(13),qc()),i&2){let e=xD();xD(2);let t=Ew(0);Qv(2),yh(t.bestMoves(e.result.depth)),Qv(4),yh(t.move),Qv(2),yh(t.evalCol),Qv(2),yD(e.result.rootMoves.slice(0,5)),Qv(3),vh(``,t.pv,`: `,e.result.pvSan.join(` `))}}function Da(i,o){if(i&1&&dD(0,Fa,14,5),i&2){xD(2);let e=Ew(2);pD(o.fen===e.fen?0:-1)}}function Ra(i,o){if(i&1&&(_u(),Gp(0,`path`)),i&2){let e=o.$implicit;Wp(`d`,e)}}function Va(i,o){if(i&1){let e=TD();Ci$1(0,`button`,73),Jp(`click`,function(){let n=hu(e).$implicit,a=xD(3);return gu(a.updateSetup({brush:n}))}),_u(),Ci$1(1,`svg`,74),mD(2,Ra,1,1,`:svg:path`,null,hD),qc()()}if(i&2){let e=o.$implicit,t=xD(),n=xD(2);lh(`pg-btn-active`,t.brush===e),Wp(`aria-pressed`,t.brush===e)(`aria-label`,n.pieceName(e)),Qv(),lh(`ch-mini-b`,e>=8),Qv(),yD(n.shapeOf(e).body)}}function qa(i,o){if(i&1){let e=TD();Ci$1(0,`label`)(1,`input`,75),Jp(`change`,function(){let n=hu(e).$implicit,a=xD(3);return gu(a.toggleSetupCastle(n))}),qc(),lw(2),qc()}if(i&2){let e=o.$implicit,t=xD();xD(2);let n=Ew(0);Qv(),qp(`checked`,t.castling.includes(e)),Qv(),Yc(` `,n.castleNames[e])}}function Ba(i,o){if(i&1&&(Ci$1(0,`p`,57),lw(1),qc()),i&2){let e=xD(3);Qv(),yh(e.setupError())}}function Ha(i,o){if(i&1){let e=TD();Ci$1(0,`div`,63)(1,`p`,10),lw(2),qc(),Ci$1(3,`div`,68),mD(4,Va,4,6,`button`,69,gD),qc(),Ci$1(6,`label`,44),lw(7),Ci$1(8,`select`,48),Jp(`change`,function(n){hu(e);let a=xD(2);return gu(a.updateSetup({side:+n.target.value==1?1:0}))}),Ci$1(9,`option`,70),lw(10),qc(),Ci$1(11,`option`,71),lw(12),qc()()(),Ci$1(13,`fieldset`,72)(14,`legend`),lw(15),qc(),mD(16,qa,3,2,`label`,null,gD),qc(),Ci$1(18,`p`,67),lw(19),qc(),dD(20,Ba,2,1,`p`,57),Ci$1(21,`div`,14)(22,`button`,18),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.requestApplySetup())}),lw(23),qc(),Ci$1(24,`button`,8),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.clearSetup())}),lw(25),qc(),Ci$1(26,`button`,8),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.setup.set(null))}),lw(27),qc()()()}if(i&2){let e=xD(2),t=Ew(0);Qv(2),yh(t.setupHint),Qv(),Wp(`aria-label`,t.palette),Qv(),yD(e.pieceCodes),Qv(3),Yc(` `,t.sideToMove,` `),Qv(),qp(`value`,o.side),Qv(2),yh(t.white),Qv(2),yh(t.black),Qv(3),yh(t.castlingRights),Qv(),yD(Iw(12,$o)),Qv(3),yh(e.setupFen()),Qv(),pD(e.setupError()?20:-1),Qv(3),yh(t.applySetup),Qv(2),yh(t.clearBoard),Qv(2),yh(t.cancel)}}function Ga(i,o){if(i&1&&(Ci$1(0,`p`,57),lw(1),qc()),i&2){let e=xD(2);Qv(),yh(e.importError())}}function $a(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`td`),lw(2),qc(),Ci$1(3,`td`),lw(4),qc(),Ci$1(5,`td`),lw(6),qc(),Ci$1(7,`td`),lw(8),qc(),Ci$1(9,`td`),lw(10),qc(),Ci$1(11,`td`),lw(12),qc(),Ci$1(13,`td`,67),lw(14),qc()()),i&2){let e=o.$implicit,t=xD(3),n=Ew(0),a=e.analysis;Qv(2),yh(e.san),Qv(2),yh(t.fmt(a.eval)),Qv(2),yh(a.bestSan),Qv(2),yh(t.fmt(a.bestEval)),Qv(2),yh(a.loss),Qv(2),yh(n.classes[a.classification]),Qv(2),yh(a.pv.join(` `))}}function Wa(i,o){if(i&1&&(Gp(0,`app-chess-eval-chart`,76),Ci$1(1,`div`,47)(2,`table`,51)(3,`caption`),lw(4),qc(),Ci$1(5,`thead`)(6,`tr`)(7,`th`,52),lw(8),qc(),Ci$1(9,`th`,52),lw(10),qc(),Ci$1(11,`th`,52),lw(12),qc(),Ci$1(13,`th`,52),lw(14),qc(),Ci$1(15,`th`,52),lw(16),qc(),Ci$1(17,`th`,52),lw(18),qc(),Ci$1(19,`th`,52),lw(20),qc()()(),Ci$1(21,`tbody`),mD(22,$a,15,7,`tr`,null,Ti),qc()()(),Ci$1(24,`p`,10),lw(25),qc()),i&2){let e=xD(2),t=Ew(0);qp(`title`,t.charts.evalGame)(`points`,e.evalSeries())(`tableLabel`,t.charts.table)(`hint`,t.charts.hint),Qv(),Wp(`aria-label`,t.analysisTable),Qv(3),yh(t.analysisTable),Qv(4),yh(t.move),Qv(2),yh(t.evalCol),Qv(2),yh(t.bestAlt),Qv(2),yh(t.evalBest),Qv(2),yh(t.loss),Qv(2),yh(t.classCol),Qv(2),yh(t.pv),Qv(2),yD(e.analyzedMoves()),Qv(3),yh(t.classNote)}}function za(i,o){if(i&1){let e=TD();Ci$1(0,`section`,19)(1,`h2`,12),lw(2),qc(),Ci$1(3,`div`,59)(4,`div`,60)(5,`h3`),lw(6),qc(),Ci$1(7,`div`,14)(8,`button`,50),Jp(`click`,function(){hu(e);let n=xD();return gu(n.analyzePosition())}),lw(9),qc(),Ci$1(10,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.analyzeGame())}),lw(11),qc(),dD(12,Oa,2,1,`button`,43),qc(),dD(13,Na,2,1,`p`,61),dD(14,Da,1,1),Ci$1(15,`p`,10),lw(16),qc()(),Ci$1(17,`div`,60)(18,`h3`),lw(19),qc(),Ci$1(20,`label`,44),lw(21,` FEN `),Ci$1(22,`input`,62),Jp(`input`,function(n){hu(e);let a=xD();return gu(a.fenText.set(n.target.value))}),qc()(),Ci$1(23,`div`,14)(24,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.requestLoadFen())}),lw(25),qc(),Ci$1(26,`button`,7),Jp(`click`,function(){hu(e);let n=xD();return gu(n.startSetup())}),lw(27),qc()(),dD(28,Ha,28,13,`div`,63),Ci$1(29,`label`,44),lw(30,` PGN `),Ci$1(31,`textarea`,64),Jp(`input`,function(n){hu(e);let a=xD();return gu(a.pgnText.set(n.target.value))}),qc()(),Ci$1(32,`div`,14)(33,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.requestImportPgn())}),lw(34),qc(),Ci$1(35,`label`,65),lw(36),Ci$1(37,`input`,66),Jp(`change`,function(n){hu(e);let a=xD();return gu(a.onPgnFile(n))}),qc()()(),dD(38,Ga,2,1,`p`,57),Ci$1(39,`p`,10),lw(40),qc()()(),dD(41,Wa,26,14),qc()}if(i&2){let e,t,n,a=xD(),r=Ew(0);Wp(`aria-label`,r.analysisTitle),Qv(2),yh(r.analysisTitle),Qv(4),yh(r.engineTitle),Qv(2),qp(`disabled`,a.thinking()||!!a.analysisBusy()||!a.legalMoves().length),Qv(),yh(r.analyzePosition),Qv(),qp(`disabled`,a.thinking()||!!a.analysisBusy()||!a.tree.root.children.length),Qv(),yh(r.analyzeGame),Qv(),pD(a.thinking()||a.analysisBusy()?12:-1),Qv(),pD((e=a.analysisBusy())?13:-1,e),Qv(),pD((t=a.positionAnalysis())?14:-1,t),Qv(2),yh(r.analysisNote),Qv(3),yh(r.positionTitle),Qv(3),qp(`value`,a.fenText()),Qv(3),yh(r.loadFen),Qv(),qp(`disabled`,!!a.setup()),Qv(),yh(r.setupBoard),Qv(),pD((n=a.setup())?28:-1,n),Qv(3),qp(`value`,a.pgnText()),Qv(3),yh(r.importPgn),Qv(2),yh(r.openFile),Qv(2),pD(a.importError()?38:-1),Qv(2),yh(r.pgnSubset),Qv(),pD(a.analyzedMoves().length?41:-1)}}function ja(i,o){if(i&1){let e=TD();Ci$1(0,`tr`)(1,`td`),lw(2),qc(),Ci$1(3,`td`),lw(4),qc(),Ci$1(5,`td`),lw(6),qc(),Ci$1(7,`td`),lw(8),qc(),Ci$1(9,`td`),lw(10),qc(),Ci$1(11,`td`),lw(12),qc(),Ci$1(13,`td`,78)(14,`button`,8),Jp(`click`,function(){let n=hu(e).$implicit,a=xD(2);return gu(a.loadSavedGame(n))}),lw(15),qc(),Ci$1(16,`button`,8),Jp(`click`,function(){let n=hu(e).$implicit,a=xD(2);return gu(a.confirm.set({kind:`delete-game`,id:n.id}))}),lw(17,`✕`),qc()()()}if(i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(2),yh(e.date),Qv(2),yh(n.modes[e.mode]),Qv(2),yh(e.white),Qv(2),yh(e.black),Qv(2),vh(``,e.result,` · `,t.reasonText(e.reason)),Qv(2),yh(e.moves),Qv(3),yh(n.openInAnalysis),Qv(),Wp(`aria-label`,n.deleteGame(e.date))}}function Ua(i,o){if(i&1){let e=TD();Ci$1(0,`div`,47)(1,`table`,51)(2,`thead`)(3,`tr`)(4,`th`,52),lw(5),qc(),Ci$1(6,`th`,52),lw(7),qc(),Ci$1(8,`th`,52),lw(9),qc(),Ci$1(10,`th`,52),lw(11),qc(),Ci$1(12,`th`,52),lw(13),qc(),Ci$1(14,`th`,52),lw(15),qc(),Ci$1(16,`th`,52)(17,`span`,77),lw(18),qc()()()(),Ci$1(19,`tbody`),mD(20,ja,18,9,`tr`,null,Ti),qc()()(),Ci$1(22,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.confirm.set({kind:`clear-games`}))}),lw(23),qc()}if(i&2){let e=xD(),t=Ew(0);Wp(`aria-label`,t.savedTitle),Qv(5),yh(t.date),Qv(2),yh(t.modeLabel),Qv(2),yh(t.white),Qv(2),yh(t.black),Qv(2),yh(t.resultCol),Qv(2),yh(t.movesCol),Qv(3),yh(t.actions),Qv(2),yD(e.savedGames()),Qv(3),yh(t.clearGames)}}function Ka(i,o){if(i&1&&(Ci$1(0,`p`,10),lw(1),qc()),i&2){xD();let e=Ew(0);Qv(),yh(e.noSavedGames)}}function Qa(i,o){if(i&1&&(Ci$1(0,`div`)(1,`dt`),lw(2),qc(),Ci$1(3,`dd`),lw(4),qc()(),Ci$1(5,`div`)(6,`dt`),lw(7),qc(),Ci$1(8,`dd`),lw(9),qc()()),i&2){let e=o,t=xD(3),n=Ew(0);Qv(2),yh(n.ttCol),Qv(2),Ih(``,t.fmtPct(e.probes?e.hits/e.probes:null),` · `,t.fmtInt(e.used),`/`,t.fmtInt(e.entries),` · `,t.fmtInt(e.bytes/1024),` KiB`),Qv(3),yh(n.ttWrites),Qv(2),wh(``,t.fmtInt(e.stores),` · `,n.ttReplaced,` `,t.fmtInt(e.replacements),` · `,n.ttRejected,` `,t.fmtInt(e.rejected),` · `,n.ttCollisions,` `,t.fmtInt(e.collisions))}}function Za(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`td`),lw(2),qc(),Ci$1(3,`td`),lw(4),qc(),Ci$1(5,`td`),lw(6),qc(),Ci$1(7,`td`),lw(8),qc(),Ci$1(9,`td`),lw(10),qc(),Ci$1(11,`td`,67),lw(12),qc()()),i&2){let e=o.$implicit,t=xD(4);Qv(2),yh(e.depth),Qv(2),yh(t.fmt(e.score)),Qv(2),yh(t.fmtInt(e.nodes)),Qv(2),yh(t.fmtMs(e.ms)),Qv(2),yh(t.fmtPct(e.ttHitRate)),Qv(2),yh(e.pv.join(` `))}}function Ya(i,o){if(i&1&&(Ci$1(0,`div`,47)(1,`table`,51)(2,`caption`),lw(3),qc(),Ci$1(4,`thead`)(5,`tr`)(6,`th`,52),lw(7),qc(),Ci$1(8,`th`,52),lw(9),qc(),Ci$1(10,`th`,52),lw(11),qc(),Ci$1(12,`th`,52),lw(13,`ms`),qc(),Ci$1(14,`th`,52),lw(15,`TT`),qc(),Ci$1(16,`th`,52),lw(17),qc()()(),Ci$1(18,`tbody`),mD(19,Za,13,6,`tr`,null,Qo),qc()()()),i&2){xD();let e=Ew(0);xD(2);let t=Ew(0);Wp(`aria-label`,t.iterations),Qv(3),yh(t.iterations),Qv(4),yh(t.depthCol),Qv(2),yh(t.evalCol),Qv(2),yh(t.nodesCol),Qv(6),yh(t.pv),Qv(2),yD(e.iterations)}}function Xa(i,o){if(i&1&&(_h(0),Ci$1(1,`dl`,81)(2,`div`)(3,`dt`),lw(4),qc(),Ci$1(5,`dd`),lw(6),qc()(),Ci$1(7,`div`)(8,`dt`),lw(9),qc(),Ci$1(10,`dd`),lw(11),qc()(),Ci$1(12,`div`)(13,`dt`),lw(14),qc(),Ci$1(15,`dd`),lw(16),qc()(),Ci$1(17,`div`)(18,`dt`),lw(19),qc(),Ci$1(20,`dd`),lw(21),qc()(),Ci$1(22,`div`)(23,`dt`),lw(24),qc(),Ci$1(25,`dd`),lw(26),qc()(),Ci$1(27,`div`)(28,`dt`),lw(29),qc(),Ci$1(30,`dd`),lw(31),qc()(),dD(32,Qa,10,13),Ci$1(33,`div`)(34,`dt`),lw(35),qc(),Ci$1(36,`dd`),lw(37),qc()()(),Ci$1(38,`p`,67),lw(39),qc(),dD(40,Ya,21,6,`div`,47)),i&2){let e;xD();let t=Ew(0),n=xD(),a=Ew(0),r=vw(t.result);Qv(4),yh(a.searchBy),Qv(2),yh(t.level===`analysis`?a.analysisTitle:a.levels[t.level]),Qv(3),yh(a.move),Qv(2),vh(``,r.san,` (`,n.fmt(r.scoreWhite),`)`),Qv(3),yh(a.depthCol),Qv(2),vh(``,r.depth,` / sel `,r.stats.seldepth),Qv(3),yh(a.nodesCol),Qv(2),Eh(``,n.fmtInt(r.stats.nodes),` (`,a.qnodes,` `,n.fmtInt(r.stats.qnodes),`)`),Qv(3),yh(a.timeCol),Qv(2),Eh(``,n.fmtMs(r.ms),` ms · `,n.fmtInt(r.nps),` `,a.nps),Qv(3),yh(a.cutoffsCol),Qv(2),Eh(``,n.fmtInt(r.stats.cutoffs),` · `,a.firstCut,` `,n.fmtPct(r.stats.cutoffs?r.stats.firstMoveCutoffs/r.stats.cutoffs:null)),Qv(),pD((e=r.tt)?32:-1,e),Qv(3),yh(a.flags),Qv(2),vh(``,r.aborted?a.abortedFlag:a.completeFlag,``,r.fallback?` · `+a.fallbackFlag:``),Qv(2),vh(``,a.pv,`: `,r.pvSan.join(` `)||`—`),Qv(),pD(r.iterations.length?40:-1)}}function Ja(i,o){if(i&1&&(Ci$1(0,`p`,10),lw(1),qc()),i&2){xD(2);let e=Ew(0);Qv(),yh(e.noSearch)}}function es(i,o){if(i&1&&(Ci$1(0,`p`,61),lw(1),qc()),i&2){let e=o,t=xD(2),n=Ew(0);Qv(),yh(n.liveProgress(e.depth,t.fmtInt(e.nodes),t.fmtMs(e.ms)))}}function ts(i,o){if(i&1){let e=TD();Ci$1(0,`tr`)(1,`td`),lw(2),qc(),Ci$1(3,`td`)(4,`input`,88),Jp(`change`,function(n){let a=hu(e).$implicit,r=xD(2);return gu(r.setBudget(a,n.target.value))}),qc()()()}if(i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(2),yh(n.levels[e]),Qv(2),qp(`value`,t.dev().budgets[e]),Wp(`aria-label`,n.budgetFor(n.levels[e]))}}function ns(i,o){if(i&1&&(Ci$1(0,`option`,49),lw(1),qc()),i&2){let e=o.$implicit,t=xD(2);qp(`value`,e)(`selected`,e===t.dev().ttMb),Qv(),Yc(``,e,` MB`)}}function is(i,o){if(i&1){let e=TD();Ci$1(0,`label`)(1,`input`,75),Jp(`change`,function(){let n=hu(e).$implicit,a=xD(2);return gu(a.toggleOrdering(n))}),qc(),lw(2),qc()}if(i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(),qp(`checked`,t.dev().ordering[e]),Qv(),Yc(` `,n.ordering[e])}}function os(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`th`,53),lw(2),qc(),Ci$1(3,`td`),lw(4),qc()()),i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(2),yh(n.evalTerms[e.key]),Qv(2),yh(t.fmt(e.value))}}function as(i,o){if(i&1){let e=TD();Ci$1(0,`li`)(1,`label`)(2,`input`,75),Jp(`change`,function(){let n=hu(e).$implicit,a=xD(2);return gu(a.toggleOverlay(n))}),qc(),lw(3),qc()()}if(i&2){let e=o.$implicit,t=xD(2),n=Ew(0);Qv(2),qp(`checked`,t.overlays()[e]),Qv(),Yc(` `,n.overlays[e])}}function ss(i,o){if(i&1&&(Ci$1(0,`option`,49),lw(1),qc()),i&2){let e=o.$implicit,t=xD(3);qp(`value`,e)(`selected`,e===t.compareDepth()),Qv(),yh(e)}}function rs(i,o){if(i&1){let e=TD();Ci$1(0,`label`,44),lw(1),Ci$1(2,`select`,48),Jp(`change`,function(n){hu(e);let a=xD(2);return gu(a.compareDepth.set(+n.target.value))}),mD(3,ss,2,3,`option`,49,gD),qc()()}if(i&2){let e=xD(2),t=Ew(0);Qv(),Yc(` `,t.depthCol,` `),Qv(),qp(`value`,e.compareDepth()),Qv(),yD(Iw(2,zo))}}function ls(i,o){if(i&1&&(Ci$1(0,`option`,49),lw(1),qc()),i&2){let e=o.$implicit,t=xD(3);qp(`value`,e)(`selected`,e===t.compareTime()),Qv(),Yc(``,e,` ms`)}}function cs(i,o){if(i&1){let e=TD();Ci$1(0,`label`,44),lw(1),Ci$1(2,`select`,48),Jp(`change`,function(n){hu(e);let a=xD(2);return gu(a.compareTime.set(+n.target.value))}),mD(3,ls,2,3,`option`,49,gD),qc()()}if(i&2){let e=xD(2),t=Ew(0);Qv(),Yc(` `,t.budget,` `),Qv(),qp(`value`,e.compareTime()),Qv(),yD(Iw(2,jo))}}function ds(i,o){if(i&1){let e=TD();Ci$1(0,`button`,8),Jp(`click`,function(){hu(e);let n=xD(2);return gu(n.cancelEngine())}),lw(1),qc()}if(i&2){xD(2);let e=Ew(0);Qv(),yh(e.cancel)}}function ps(i,o){if(i&1&&(Ci$1(0,`tr`)(1,`th`,53),lw(2),qc(),Ci$1(3,`td`),lw(4),qc(),Ci$1(5,`td`),lw(6),qc(),Ci$1(7,`td`),lw(8),qc(),Ci$1(9,`td`)(10,`span`,89),Gp(11,`span`),qc(),lw(12),qc(),Ci$1(13,`td`),lw(14),qc(),Ci$1(15,`td`),lw(16),qc(),Ci$1(17,`td`),lw(18),qc(),Ci$1(19,`td`),lw(20),qc()()),i&2){let e=o.$implicit,t=xD(3),n=Ew(0);Qv(2),yh(n.variants[e.variant]),Qv(2),yh(e.san),Qv(2),yh(t.fmt(e.score)),Qv(2),vh(``,e.depth,``,e.aborted?`*`:``),Qv(3),ch(`width`,e.nodes/t.maxCompareNodes()*100,`%`),Qv(),Yc(` `,t.fmtInt(e.nodes),` `),Qv(2),yh(t.fmtInt(e.cutoffs)),Qv(2),yh(t.fmtMs(e.ms)),Qv(2),yh(t.fmtInt(e.nps)),Qv(2),yh(t.fmtPct(e.ttHitRate))}}function ms(i,o){if(i&1&&(Ci$1(0,`div`,47)(1,`table`,51)(2,`thead`)(3,`tr`)(4,`th`,52),lw(5),qc(),Ci$1(6,`th`,52),lw(7),qc(),Ci$1(8,`th`,52),lw(9),qc(),Ci$1(10,`th`,52),lw(11),qc(),Ci$1(12,`th`,52),lw(13),qc(),Ci$1(14,`th`,52),lw(15),qc(),Ci$1(16,`th`,52),lw(17,`ms`),qc(),Ci$1(18,`th`,52),lw(19),qc(),Ci$1(20,`th`,52),lw(21,`TT`),qc()()(),Ci$1(22,`tbody`),mD(23,ps,21,12,`tr`,null,Zo),qc()()(),Ci$1(25,`p`,10),lw(26),qc()),i&2){let e=xD(2),t=Ew(0);Wp(`aria-label`,t.compareTitle),Qv(5),yh(t.variantCol),Qv(2),yh(t.move),Qv(2),yh(t.evalCol),Qv(2),yh(t.depthCol),Qv(2),yh(t.nodesCol),Qv(2),yh(t.cutoffsCol),Qv(4),yh(t.nps),Qv(4),yD(e.compareRows()),Qv(3),yh(e.compareMode()===`depth`?t.compareDepthNote:t.compareTimeNote)}}function hs(i,o){if(i&1){let e=TD();_h(0),Ci$1(1,`section`,20)(2,`h2`,12),lw(3),qc(),Ci$1(4,`p`,10),lw(5),qc(),Ci$1(6,`div`,59)(7,`div`,60)(8,`h3`),lw(9),qc(),dD(10,Xa,41,28)(11,Ja,2,1,`p`,10),dD(12,es,2,1,`p`,61),Ci$1(13,`p`,10),lw(14),qc()(),Ci$1(15,`div`,60)(16,`h3`),lw(17),qc(),Ci$1(18,`div`,79)(19,`table`,51)(20,`thead`)(21,`tr`)(22,`th`,52),lw(23),qc(),Ci$1(24,`th`,52),lw(25),qc()()(),Ci$1(26,`tbody`),mD(27,ts,5,3,`tr`,null,gD),qc()()(),Ci$1(29,`label`,44),lw(30),Ci$1(31,`select`,48),Jp(`change`,function(n){hu(e);let a=xD();return gu(a.setTtMb(n.target.value))}),mD(32,ns,2,3,`option`,49,gD),qc()(),Ci$1(34,`fieldset`,72)(35,`legend`),lw(36),qc(),mD(37,is,3,2,`label`,null,gD),qc(),Ci$1(39,`button`,8),Jp(`click`,function(){hu(e);let n=xD();return gu(n.resetDev())}),lw(40),qc(),Ci$1(41,`p`,10),lw(42),qc()(),Ci$1(43,`div`,60)(44,`h3`),lw(45),qc(),Ci$1(46,`div`,80),Gp(47,`span`),qc(),Ci$1(48,`table`,51)(49,`tbody`),mD(50,os,5,2,`tr`,null,wi),Ci$1(52,`tr`)(53,`th`,53),lw(54),qc(),Ci$1(55,`td`),lw(56),qc()(),Ci$1(57,`tr`)(58,`th`,53),lw(59),qc(),Ci$1(60,`td`),lw(61),qc()()()(),Ci$1(62,`p`,10),lw(63),qc()(),Ci$1(64,`div`,60)(65,`h3`),lw(66),qc(),Ci$1(67,`ul`,72),mD(68,as,4,2,`li`,null,gD),qc(),Ci$1(70,`h3`),lw(71),qc(),Ci$1(72,`dl`,81)(73,`div`,82)(74,`dt`),lw(75,`FEN`),qc(),Ci$1(76,`dd`,67),lw(77),qc()(),Ci$1(78,`div`)(79,`dt`),lw(80,`Zobrist`),qc(),Ci$1(81,`dd`,67),lw(82),qc()(),Ci$1(83,`div`)(84,`dt`),lw(85),qc(),Ci$1(86,`dd`,67),lw(87),qc()(),Ci$1(88,`div`)(89,`dt`),lw(90),qc(),Ci$1(91,`dd`),lw(92),qc()(),Ci$1(93,`div`)(94,`dt`),lw(95),qc(),Ci$1(96,`dd`),lw(97),qc()(),Ci$1(98,`div`)(99,`dt`),lw(100,`En passant`),qc(),Ci$1(101,`dd`),lw(102),qc()(),Ci$1(103,`div`)(104,`dt`),lw(105),qc(),Ci$1(106,`dd`),lw(107),qc()(),Ci$1(108,`div`)(109,`dt`),lw(110),qc(),Ci$1(111,`dd`),lw(112),qc()(),Ci$1(113,`div`)(114,`dt`),lw(115),qc(),Ci$1(116,`dd`),lw(117),qc()(),Ci$1(118,`div`)(119,`dt`),lw(120),qc(),Ci$1(121,`dd`),lw(122),qc()(),Ci$1(123,`div`)(124,`dt`),lw(125),qc(),Ci$1(126,`dd`),lw(127),qc()()()()(),Ci$1(128,`div`,60)(129,`h3`),lw(130),qc(),Gp(131,`app-chess-tree`,83),qc(),Ci$1(132,`div`,60)(133,`h3`),lw(134),qc(),Ci$1(135,`p`,10),lw(136),qc(),Ci$1(137,`div`,14)(138,`label`,44),lw(139),Ci$1(140,`select`,48),Jp(`change`,function(n){hu(e);let a=xD();return gu(a.compareMode.set(n.target.value))}),Ci$1(141,`option`,84),lw(142),qc(),Ci$1(143,`option`,85),lw(144),qc()()(),dD(145,rs,5,3,`label`,44)(146,cs,5,3,`label`,44),Ci$1(147,`button`,50),Jp(`click`,function(){hu(e);let n=xD();return gu(n.runComparison())}),lw(148),qc(),dD(149,ds,2,1,`button`,43),qc(),dD(150,ms,27,9),qc(),Ci$1(151,`div`,60)(152,`h3`),lw(153),qc(),Ci$1(154,`div`,59),Gp(155,`app-chess-eval-chart`,86)(156,`app-evolution-chart`,87)(157,`app-evolution-chart`,87)(158,`app-evolution-chart`,87)(159,`app-evolution-chart`,87),qc()()()}if(i&2){let e,t=xD(),n=Ew(0),a=Ew(2),r=Ew(5),p=vw(t.lastSearch());Qv(),Wp(`aria-label`,n.devTitle),Qv(2),yh(n.devTitle),Qv(2),yh(n.devIntro),Qv(4),yh(n.searchTitle),Qv(),pD(p?10:11),Qv(2),pD((e=t.thinking()&&t.progress())?12:-1,e),Qv(2),yh(n.workerNote(t.engine.usesWorker,t.engine.terminations)),Qv(3),yh(n.engineSettings),Qv(6),yh(n.levelLabel),Qv(2),yh(n.budget),Qv(2),yD(t.levelIds.slice(1)),Qv(3),Yc(` `,n.ttSize,` `),Qv(),qp(`value`,t.dev().ttMb),Qv(),yD(Iw(94,Wo)),Qv(4),yh(n.orderingTitle),Qv(),yD(t.orderingKeys),Qv(3),yh(n.resetDev),Qv(2),yh(n.engineSettingsNote),Qv(3),yh(n.evalTitle),Qv(),Wp(`aria-label`,n.evalBarLabel(t.fmt(r.total))),Qv(),ch(`width`,t.evalBarFraction(r.total)*100,`%`),Qv(3),yD(t.breakdownRows()),Qv(4),yh(n.phase),Qv(2),Yc(``,r.phase,`/24`),Qv(3),yh(n.total),Qv(2),yh(t.fmt(r.total)),Qv(2),yh(n.evalNote),Qv(3),yh(n.overlaysTitle),Qv(2),yD(t.overlayKeys),Qv(3),yh(n.stateTitle),Qv(6),yh(a.fen),Qv(5),yh(a.zobrist),Qv(3),yh(n.repKey),Qv(2),yh(a.repetitionKey),Qv(3),yh(n.sideToMove),Qv(2),yh(a.side===0?n.white:n.black),Qv(3),yh(n.castlingRights),Qv(2),yh(a.castling),Qv(5),yh(a.ep),Qv(3),yh(n.halfmove),Qv(2),yh(a.halfmove),Qv(3),yh(n.fullmove),Qv(2),yh(a.fullmove),Qv(3),yh(n.legalCount),Qv(2),yh(a.legal),Qv(3),yh(n.repetitionCount),Qv(2),yh(a.repetitions),Qv(3),yh(n.inCheck),Qv(2),yh(a.inCheck?n.yes:n.no),Qv(3),yh(n.treeTitle),Qv(),qp(`tree`,p?.result?.tree??null)(`text`,t.treeText()),Qv(3),yh(n.compareTitle),Qv(2),yh(n.compareIntro),Qv(3),Yc(` `,n.compareModeLabel,` `),Qv(),qp(`value`,t.compareMode()),Qv(2),yh(n.compareModes.depth),Qv(2),yh(n.compareModes.time),Qv(),pD(t.compareMode()===`depth`?145:146),Qv(2),qp(`disabled`,t.comparing()||t.thinking()||!t.legalMoves().length),Qv(),yh(n.runCompare),Qv(),pD(t.comparing()?149:-1),Qv(),pD(t.compareRows().length?150:-1),Qv(3),yh(n.chartsTitle),Qv(2),qp(`title`,n.charts.eval)(`points`,t.evalSeries())(`emptyText`,n.charts.empty)(`tableLabel`,n.charts.table)(`hint`,n.charts.hint),Qv(),qp(`title`,n.charts.time)(`series`,t.chartTime())(`labels`,t.logLabels())(`xLabel`,n.charts.ply)(`emptyText`,n.charts.empty)(`tableLabel`,n.charts.table)(`hint`,n.charts.hint),Qv(),qp(`title`,n.charts.nodes)(`series`,t.chartNodes())(`labels`,t.logLabels())(`xLabel`,n.charts.ply)(`emptyText`,n.charts.empty)(`tableLabel`,n.charts.table)(`hint`,n.charts.hint),Qv(),qp(`title`,n.charts.depth)(`series`,t.chartDepth())(`labels`,t.logLabels())(`xLabel`,n.charts.ply)(`emptyText`,n.charts.empty)(`tableLabel`,n.charts.table)(`hint`,n.charts.hint),Qv(),qp(`title`,n.charts.ttHit)(`series`,t.chartTT())(`labels`,t.logLabels())(`xLabel`,n.charts.ply)(`emptyText`,n.charts.empty)(`tableLabel`,n.charts.table)(`hint`,n.charts.hint)}}var W=`chess`;var us={slow:1500,normal:600,fast:100};var fs=[`attacks`,`heatmap`,`pins`,`threats`,`pv`];var vs=[1,2,3,4,5,6,9,10,11,12,13,14];var vl=(()=>{class i{constructor(){this.records=D(D$1),this.i18n=D(E),this.t=M(ii),this.pg=k(),this.content=oi,this.snippets=Si,this.engine=new Rt,this.mode=Go$1(this.records.preference(W,`mode`,_t,`hvc`)),this.level=Go$1(this.records.preference(W,`level`,fe,`intermediate`)),this.cvcWhite=Go$1(this.records.preference(W,`cvc-white`,fe,`advanced`)),this.cvcBlack=Go$1(this.records.preference(W,`cvc-black`,fe,`intermediate`)),this.colorChoice=Go$1(this.records.preference(W,`color`,[`white`,`black`,`random`],`white`)),this.cvcSpeed=Go$1(this.records.preference(W,`speed`,[`slow`,`normal`,`fast`],`normal`)),this.timeControl=Go$1(this.records.load(W,`tc`,e=>typeof e==`object`&&e!==null&&gt(e),{minutes:0,increment:0})),this.customMinutes=Go$1(String(this.timeControl().minutes||10)),this.customIncrement=Go$1(String(this.timeControl().increment)),this.customError=Go$1(!1),this.devMode=Go$1(!1),this.dev=Go$1(this.records.load(W,`dev`,fi,$t)),this.stats=Go$1(this.records.load(W,`stats`,ui,pn)),this.savedGames=Go$1(this.records.load(W,`games`,vi,[])),this.tree=new Ke,this.rev=Go$1(0),this.humanColor=Go$1(T),this.flipped=Go$1(!1),this.outcome=Go$1(null),this.thinking=Go$1(!1),this.progress=Go$1(null),this.lastSearch=Go$1(null),this.searchLog=Go$1([]),this.cvcRunning=Go$1(!1),this.claimArmed=Go$1(!1),this.notice=Go$1(null),this.confirm=Go$1(null),this.restored=Go$1(!1),this.tags=Go$1(new Map),this.assisted=Go$1(!1),this.clock=new mt({minutes:0,increment:0}),this.clockTick=Go$1(0),this.pgnText=Go$1(``),this.fenText=Go$1(``),this.importError=Go$1(null),this.analysisBusy=Go$1(null),this.positionAnalysis=Go$1(null),this.setup=Go$1(null),this.setupError=Go$1(null),this.commentDraft=Go$1(``),this.overlays=Go$1({attacks:!1,heatmap:!1,pins:!1,threats:!1,pv:!0}),this.compareMode=Go$1(`depth`),this.compareDepth=Go$1(3),this.compareTime=Go$1(250),this.compareRows=Go$1([]),this.comparing=Go$1(!1),this.overlayKeys=fs,this.levelIds=fe,this.fmt=Ue,this.fmtInt=Wn,this.fmtMs=zn,this.fmtPct=jn,this.pieceCodes=vs,this.shapeOf=e=>St[e&7],this.destroyRef=D(Ce),this.node=Pw(()=>(this.rev(),this.tree.current)),this.position=Pw(()=>this.tree.position(this.node())),this.legalMoves=Pw(()=>this.position().generateLegal()),this.atEnd=Pw(()=>(this.rev(),this.node().children.length===0)),this.boardPieces=Pw(()=>{let e=this.setup();if(e)return e.pieces;let t=this.position(),n=new Array(64).fill(0);for(let a of Ee)n[ie(a)]=t.board[a];return n}),this.sideToMove=Pw(()=>this.position().side),this.humanTurn=Pw(()=>{let e=this.mode();return this.outcome()||this.confirm()?!1:e===`analysis`?!this.setup():e===`cvc`||!this.atEnd()?!1:e===`hvh`?!0:this.sideToMove()===this.humanColor()&&!this.thinking()}),this.boardLegal=Pw(()=>this.setup()?[]:this.legalMoves().map(e=>{let t=e>>14&7;return{from:ie(te(e)),to:ie(X(e)),promo:t}})),this.lastMove=Pw(()=>{let e=this.node();return e.move?{from:ie(te(e.move)),to:ie(X(e.move))}:null}),this.checkSquare=Pw(()=>{let e=this.position();return e.inCheck()?ie(e.kings[e.side]):null}),this.captured=Pw(()=>di(this.position())),this.evalBreakdown=Pw(()=>en(this.position())),this.inspection=Pw(()=>{let e=this.position(),t=this.node(),n=[e.castling&$e?`K`:``,e.castling&We?`Q`:``,e.castling&ze?`k`:``,e.castling&je?`q`:``].join(``)||`—`;return{fen:Ve(e),zobrist:e.hashHex(),repetitionKey:e.repetitionKey(),castling:n,ep:e.ep>=0?be(e.ep):`—`,halfmove:e.halfmove,fullmove:e.fullmove,side:e.side,legal:this.legalMoves().length,repetitions:this.tree.repetitions(t),inCheck:e.inCheck(),claim:Ci(e,this.tree.repetitions(t))}}),this.claimable=Pw(()=>this.outcome()||this.mode()===`analysis`||this.mode()===`cvc`||!this.atEnd()?null:this.inspection().claim),this.arrows=Pw(()=>{let e=[],t=this.position(),n=this.overlays(),a=this.devMode();if(a&&n.pins)for(let f of li(t))e.push({from:f.from,to:f.to,kind:`pin`});if(a&&n.threats)for(let f of ci(t))e.push(G(F({},f),{kind:`threat`}));let r=Ve(t),p=this.lastSearch();if(a&&n.pv&&p&&p.fen===r){let f=t.clone();for(let g of p.result.pv.slice(0,3)){let b=f.fromUci(g);if(!b)break;e.push({from:ie(te(b)),to:ie(X(b)),kind:`pv`}),f.make(b)}}let h=this.positionAnalysis();if(this.mode()===`analysis`&&h&&h.fen===r){let f=t.fromUci(h.result.uci);f&&e.push({from:ie(te(f)),to:ie(X(f)),kind:`best`})}return e}),this.heat=Pw(()=>this.devMode()&&this.overlays().heatmap?si(this.position()):null),this.attackedByOpponent=Pw(()=>{if(!this.devMode()||!this.overlays().attacks)return[];let e=this.position();return ri(e,e.side^1)}),this.mainlineRows=Pw(()=>(this.rev(),this.buildRows(this.tree.root))),this.clocks=Pw(()=>(this.clockTick(),this.rev(),this.clock.enabled?{white:on(this.clock.timeLeft(T)),black:on(this.clock.timeLeft(U)),whiteLow:this.clock.timeLeft(T)<2e4,blackLow:this.clock.timeLeft(U)<2e4,active:this.clock.running?this.clock.side:null}:null)),this.status=Pw(()=>{let e=this.t(),t=this.outcome();if(t)return e.result(t.result,e.reasons[t.reason]);if(this.setup())return e.setupStatus;let n=this.position(),a=n.side===T?e.white:e.black;if(this.thinking()){let r=this.progress();return r?e.thinkingDepth(a,r.depth):e.thinking(a)}return!this.atEnd()&&this.mode()!==`analysis`?e.viewingPast:this.restored()?e.restoredStatus:n.inCheck()?e.turnCheck(a):e.turn(a)}),this.statItems=Pw(()=>{let e=this.t(),t=this.stats(),n=this.mode();if(n===`hvc`){let r=t.hvc[this.level()];return[{label:e.wins,value:r.w},{label:e.draws,value:r.d},{label:e.losses,value:r.l}]}let a=n===`cvc`?t.cvc:t.hvh;return[{label:e.whiteWins,value:a.w},{label:e.draws,value:a.d},{label:e.blackWins,value:a.l}]}),this.modeOptions=Pw(()=>_t.map(e=>({value:e,label:this.t().modes[e]}))),this.levelOptions=Pw(()=>fe.map(e=>({value:e,label:this.t().levels[e]}))),this.colorOptions=Pw(()=>[`white`,`black`,`random`].map(e=>({value:e,label:this.t().colors[e]}))),this.speedOptions=Pw(()=>[`slow`,`normal`,`fast`].map(e=>({value:e,label:this.t().speeds[e]}))),this.tcKey=Pw(()=>{let e=this.timeControl(),t=Dt.find(n=>n.minutes===e.minutes&&n.increment===e.increment);return t?vt(t):`custom`}),this.tcOptions=Pw(()=>[...Dt.map(e=>({value:vt(e),label:e.minutes?vt(e):this.t().noClock})),{value:`custom`,label:this.t().customClock}]),this.boardText=Pw(()=>{let e=this.t();return{board:e.boardLabel,promotion:e.promotion,promoNames:{2:e.pieces[2],3:e.pieces[3],4:e.pieces[4],5:e.pieces[5]},squareLabel:e.squareLabel,pieceName:t=>`${e.pieces[t&7]} ${t>=8?e.blackAdj:e.whiteAdj}`,selected:e.selectedState,legalTarget:e.targetState,lastMove:e.lastMoveState,check:e.checkState,cancel:e.cancel}}),this.treeText=Pw(()=>this.t().tree),this.evalSeries=Pw(()=>this.mode()===`analysis`?this.tree.mainline().filter(e=>e.analysis).map(e=>({label:Vt(e,this.tree.startFen)+e.san,value:e.analysis.eval})):this.searchLog().map(e=>({label:e.label,value:e.scoreWhite}))),this.logLabels=Pw(()=>this.searchLog().map(e=>e.ply)),this.sideStats=Pw(()=>[T,U].map(e=>{let t=this.searchLog().filter(a=>a.side===e),n=a=>t.length?t.reduce((r,p)=>r+a(p),0)/t.length:0;return{side:e,level:e===T?this.cvcWhite():this.cvcBlack(),moves:t.length,ms:n(a=>a.ms),nodes:n(a=>a.nodes),depth:n(a=>a.depth)}})),this.chartTime=Pw(()=>[{label:this.t().charts.time,values:this.searchLog().map(e=>e.ms),slot:1}]),this.chartNodes=Pw(()=>[{label:this.t().charts.nodes,values:this.searchLog().map(e=>e.nodes),slot:1}]),this.chartDepth=Pw(()=>[{label:this.t().charts.depth,values:this.searchLog().map(e=>e.depth),slot:1}]),this.chartTT=Pw(()=>[{label:this.t().charts.ttHit,values:this.searchLog().map(e=>Math.round(e.ttHitRate*1e3)/10),slot:2}]),this.analyzedMoves=Pw(()=>(this.rev(),this.tree.mainline().filter(e=>e.analysis))),this.engineModified=Pw(()=>{let e=this.dev();return fe.some(t=>e.budgets[t]!==bt[t].timeMs)||e.ttMb!==$t.ttMb||Object.values(e.ordering).some(t=>!t)}),this.orderingKeys=Object.keys(Ie),this.destroyRef.onDestroy(()=>{this.engine.destroy(),clearInterval(this.clockTimer),clearTimeout(this.cvcTimer)})}ngOnInit(){this.restore()||this.newGame(!1);let e=()=>this.tickClock();document.addEventListener(`visibilitychange`,e),this.destroyRef.onDestroy(()=>document.removeEventListener(`visibilitychange`,e))}setMode(e){e!==this.mode()&&(this.mode.set(e),this.records.savePreference(W,`mode`,e),this.newGame(!1))}setLevel(e){this.level.set(e),this.records.savePreference(W,`level`,e),this.thinking()&&(this.engine.cancel(),this.thinking.set(!1),this.maybeEngineMove())}setCvcLevel(e,t){(e===`white`?this.cvcWhite:this.cvcBlack).set(t),this.records.savePreference(W,e===`white`?`cvc-white`:`cvc-black`,t)}setColor(e){this.colorChoice.set(e),this.records.savePreference(W,`color`,e)}setSpeed(e){this.cvcSpeed.set(e),this.records.savePreference(W,`speed`,e)}setTimeControl(e){if(e===`custom`){this.applyCustomClock();return}let t=Dt.find(n=>vt(n)===e);t&&(this.timeControl.set(t),this.records.save(W,`tc`,t))}applyCustomClock(){let e={minutes:Number(this.customMinutes()),increment:Number(this.customIncrement())};if(!gt(e)||e.minutes<1){this.customError.set(!0);return}this.customError.set(!1),this.timeControl.set(e),this.records.save(W,`tc`,e)}requestNewGame(){this.tree.count()&&!this.outcome()&&this.mode()!==`analysis`?this.confirm.set({kind:`new-game`}):this.newGame(!0)}newGame(e=!0,t=At){this.stopAll(),this.tree=new Ke(t),this.tags.set(new Map),this.outcome.set(null),this.restored.set(!1),this.claimArmed.set(!1),this.notice.set(null),this.searchLog.set([]),this.lastSearch.set(null),this.positionAnalysis.set(null),this.compareRows.set([]),this.assisted.set(this.engineModified());let n=this.colorChoice(),a=n===`random`?Math.random()<.5?T:U:n===`white`?T:U;this.humanColor.set(a),this.flipped.set(this.mode()===`hvc`&&a===U),this.clock=new mt(this.mode()===`analysis`?{minutes:0,increment:0}:this.timeControl()),this.bump(),e&&this.saveCurrent(),this.mode()===`hvc`&&this.maybeEngineMove()}stopAll(){this.engine.cancel(),this.thinking.set(!1),this.progress.set(null),this.cvcRunning.set(!1),clearTimeout(this.cvcTimer),this.analysisBusy.set(null),this.comparing.set(!1),this.clock.pause(),clearInterval(this.clockTimer),this.clockTimer=void 0}bump(){this.rev.update(e=>e+1),this.commentDraft.set(this.tree.current.comment)}onBoardMove(e){if(this.setup())return;let t=this.position(),n=t.findMove(sn(e.from),sn(e.to),e.promo);if(!(!n||!this.humanTurn())){if(this.notice.set(null),this.claimArmed()){this.claimArmed.set(!1);let a=ki(t,n,this.tree.keys());if(a){this.finish({result:`1/2-1/2`,reason:a});return}this.notice.set(this.t().claimRejected)}this.playMove(n)}}playMove(e){let t=this.atEnd();if(this.tree.play(e),this.restored.set(!1),this.mode()!==`analysis`&&t&&this.clock.enabled&&(this.clock.running||this.clock.start(this.tree.position(this.tree.current.parent).side),this.clock.press(),this.ensureClockTimer()),this.bump(),this.mode()!==`analysis`){if(this.checkOutcome())return;this.saveCurrent(),this.maybeEngineMove()}}checkOutcome(){let t=xi(this.position(),this.tree.repetitions(),this.legalMoves());return t?(this.finish(t),!0):!1}finish(e){this.outcome.set(e),this.engine.cancel(),this.thinking.set(!1),this.cvcRunning.set(!1),clearTimeout(this.cvcTimer),this.clock.pause(),clearInterval(this.clockTimer),this.clockTimer=void 0;let t=this.mode();if(t===`analysis`)return;this.stats.set(bi(this.stats(),t,this.level(),e.result,this.humanColor(),this.assisted())),this.records.save(W,`stats`,this.stats());let n=t===`hvc`&&e.result===xt(this.humanColor());this.records.recordGame(W,n),this.archive(e),this.records.remove(W,`current`)}archive(e){let t=this.t(),n=this.mode(),a=n===`hvh`?t.human:n===`cvc`?t.levels[this.cvcWhite()]:this.humanColor()===T?t.human:t.levels[this.level()],r=n===`hvh`?t.human:n===`cvc`?t.levels[this.cvcBlack()]:this.humanColor()===U?t.human:t.levels[this.level()],p=new Date().toISOString().slice(0,10),h=new Map([[`Event`,`Dev Playground`],[`Site`,`local`],[`Date`,p.replace(/-/g,`.`)],[`White`,a],[`Black`,r],[`Termination`,e.reason]]),g=[{id:`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,date:p,mode:n,white:a,black:r,result:e.result,reason:e.reason,moves:this.tree.mainline().length,pgn:Ht(this.tree,h,e.result)},...this.savedGames()].slice(0,dn);this.savedGames.set(g),this.records.save(W,`games`,g)}engineLevelFor(e){let t=this.mode();return t===`hvc`?e===this.humanColor()?null:this.level():t===`cvc`?e===T?this.cvcWhite():this.cvcBlack():null}searchOptions(e){let t=this.dev(),n=bt[e],a=this.clock.enabled?this.clock.timeLeft(this.sideToMove()):null,r=pi(t.budgets[e],a,this.clock.control.increment*1e3),p=F({},n.ordering);for(let h of Object.keys(p))p[h]=p[h]&&t.ordering[h];return G(F({},n),{timeMs:n.algorithm===`random`?0:r,ordering:p,seed:Math.random()*2**31|0,treeDepth:this.devMode()?3:0,treeLimit:1500})}maybeEngineMove(){if(this.outcome()||!this.atEnd()||this.restored())return;let e=this.engineLevelFor(this.sideToMove());e&&(this.mode()===`cvc`&&!this.cvcRunning()||this.requestEngineMove(e))}requestEngineMove(e){let t=this.position(),n=Ve(t),a=this.tree.current.id,r=this.dev().ttMb;this.clock.enabled&&!this.clock.running&&(this.clock.start(t.side),this.ensureClockTimer()),this.thinking.set(!0),this.progress.set(null),this.engine.request({type:`search`,fen:n,history:this.tree.hashHistory(),options:this.searchOptions(e),ttMb:r},p=>{if(p.type===`progress`){this.progress.set(p.info);return}if(this.thinking.set(!1),this.progress.set(null),p.type===`error`){this.notice.set(this.t().engineError);return}if(p.type!==`result`||this.tree.current.id!==a||this.outcome())return;let h=p.result;this.lastSearch.set({result:h,fen:n,level:e});let f=Vt({ply:this.tree.current.ply+1},this.tree.startFen)+h.san;this.searchLog.update(b=>[...b,{ply:this.tree.current.ply+1,label:f,side:t.side,scoreWhite:h.scoreWhite,ms:Math.round(h.ms),nodes:h.stats.nodes,depth:h.depth,ttHitRate:h.tt&&h.tt.probes?h.tt.hits/h.tt.probes:0,aborted:h.aborted}]);let g=t.fromUci(h.uci);g&&(this.playMove(g),this.mode()===`cvc`&&this.scheduleCvc())})}cvcStart(){this.outcome()&&this.newGame(!1),this.cvcRunning.set(!0),this.restored.set(!1),this.maybeEngineMove()}cvcPause(){this.cvcRunning.set(!1),clearTimeout(this.cvcTimer),this.thinking()&&(this.engine.cancel(),this.thinking.set(!1),this.progress.set(null)),this.clock.pause(),this.bump()}cvcStep(){if(this.outcome()||this.thinking())return;this.restored.set(!1);let e=this.engineLevelFor(this.sideToMove());e&&this.requestEngineMove(e)}scheduleCvc(){if(clearTimeout(this.cvcTimer),!this.cvcRunning()||this.outcome()){this.clock.pause();return}this.cvcTimer=setTimeout(()=>this.maybeEngineMove(),us[this.cvcSpeed()])}ensureClockTimer(){this.clockTimer||!this.clock.enabled||(this.clockTimer=setInterval(()=>this.tickClock(),100))}tickClock(){if(!this.clock.enabled||this.outcome())return;this.clockTick.update(t=>t+1);let e=this.clock.flagged();e!==null&&this.finish(yi(this.tree.position(this.tree.current),e))}undo(){if(this.mode()===`analysis`||this.mode()===`cvc`||this.outcome())return;this.engine.cancel(),this.thinking.set(!1),this.progress.set(null);let e=this.tree.current;if(e.parent){if(e=e.parent,this.mode()===`hvc`)for(;e.parent&&this.tree.position(e).side!==this.humanColor();)e=e.parent;this.tree.truncate(e),this.restored.set(!1),this.bump(),this.saveCurrent(),this.maybeEngineMove()}}resign(){let e=this.mode();if(this.outcome()||e===`analysis`||e===`cvc`)return;let t=e===`hvc`?this.humanColor():this.sideToMove();this.finish({result:xt(t^1),reason:`resignation`})}claimDraw(){let e=this.claimable();e&&this.finish({result:`1/2-1/2`,reason:e})}toggleClaimArmed(){this.claimArmed.update(e=>!e)}flip(){this.flipped.update(e=>!e)}resume(){this.restored.set(!1),this.mode()===`cvc`?this.cvcStart():this.maybeEngineMove()}goTo(e){this.tree.current=e,this.bump()}goFirst(){this.goTo(this.tree.root)}goPrev(){this.tree.current.parent&&this.goTo(this.tree.current.parent)}goNext(){let e=this.tree.current.children[0];e&&this.goTo(e)}goLast(){let e=this.tree.current;for(;e.children[0];)e=e.children[0];this.goTo(e)}onHistoryKey(e){let n={ArrowLeft:()=>this.goPrev(),ArrowRight:()=>this.goNext(),Home:()=>this.goFirst(),End:()=>this.goLast()}[e.key];n&&(e.preventDefault(),n())}buildRows(e){let t=[],n=0,a=(r,p,h)=>{let[f,...g]=r.children;if(f){t.push({kind:`move`,key:n++,node:f,number:this.numberFor(f,h),depth:p});for(let b of g)t.push({kind:`open`,key:n++,depth:p+1}),t.push({kind:`move`,key:n++,node:b,number:this.numberFor(b,!0),depth:p+1}),a(b,p+1,!1),t.push({kind:`close`,key:n++,depth:p+1});a(f,p,g.length>0)}};return a(e,0,!0),t}numberFor(e,t){let n=Vt(e,this.tree.startFen);return n.endsWith(`...`)&&!t?``:n}analyzePosition(){let e=this.position();if(!this.legalMoves().length)return;let t=Ve(e);this.thinking.set(!0),this.progress.set(null),this.engine.request({type:`search`,fen:t,history:this.tree.hashHistory(),options:G(F({},Ft),{maxDepth:4,timeMs:this.dev().budgets.master,exactRoot:!0,treeDepth:this.devMode()?3:0,treeLimit:1500}),ttMb:this.dev().ttMb},n=>{if(n.type===`progress`)return this.progress.set(n.info);this.thinking.set(!1),this.progress.set(null),n.type===`result`?(this.positionAnalysis.set({fen:t,result:n.result}),this.lastSearch.set({result:n.result,fen:t,level:`analysis`})):n.type===`error`&&this.notice.set(this.t().engineError)})}analyzeGame(){let e=this.tree.mainline();if(!e.length)return;let t=e.map(n=>({nodeId:n.id,fenBefore:n.parent.fen,uci:n.uci,history:this.tree.hashHistory(n.parent)}));this.analysisBusy.set({index:0,total:t.length}),this.engine.request({type:`analyze`,items:t,options:Ft},n=>{if(n.type===`analysis`){let a=this.tree.find(n.nodeId);a&&n.analysis&&(a.analysis=n.analysis),this.analysisBusy.set(n.index<n.total?{index:n.index,total:n.total}:null),this.bump()}else(n.type===`done`||n.type===`error`)&&this.analysisBusy.set(null)})}cancelEngine(){this.engine.cancel(),this.thinking.set(!1),this.progress.set(null),this.analysisBusy.set(null),this.comparing.set(!1)}requestImportPgn(){let e=this.pgnText(),t=Bt(e);if(!t.ok){this.importError.set(this.t().pgnErrors[t.error]+(t.detail?` (${t.detail.slice(0,40)})`:``));return}this.importError.set(null),this.tree.count()?this.confirm.set({kind:`import-pgn`,text:e}):this.importPgn(e)}importPgn(e){let t=Bt(e);t.ok&&(this.stopAll(),this.tree=t.game.tree,this.tags.set(t.game.tags),this.outcome.set(null),this.positionAnalysis.set(null),this.searchLog.set([]),this.bump(),this.notice.set(this.t().pgnImported(this.tree.count())))}onPgnFile(e){let t=e.target,n=t.files?.[0];if(t.value=``,!!n){if(n.size>2e5){this.importError.set(this.t().pgnErrors[`too-long`]);return}n.text().then(a=>{this.pgnText.set(a),this.requestImportPgn()})}}requestLoadFen(){let e=this.fenText().trim(),t=pt(e);if(!t.ok){this.importError.set(this.t().fenErrors[t.error]);return}this.importError.set(null),this.tree.count()?this.confirm.set({kind:`load-fen`,fen:e}):this.loadFen(e)}loadFen(e){this.stopAll(),this.tree=new Ke(e),this.tags.set(new Map),this.outcome.set(null),this.positionAnalysis.set(null),this.bump()}exportPgnText(){let e=this.outcome();return Ht(this.tree,this.tags(),e?e.result:`*`)}downloadPgn(){let e=new Blob([this.exportPgnText()],{type:`application/x-chess-pgn`}),t=URL.createObjectURL(e),n=document.createElement(`a`);n.href=t,n.download=`partida-${new Date().toISOString().slice(0,10)}.pgn`,n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3)}copy(e,t){let n=()=>this.notice.set(t===`fen`?this.t().fenCopied:this.t().pgnCopied);navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(n,()=>this.notice.set(this.t().copyFailed)):this.notice.set(this.t().copyFailed)}promoteVariation(e){this.tree.promote(e),this.bump()}requestDeleteVariation(e){this.confirm.set({kind:`delete-variation`,nodeId:e.id})}saveComment(){this.tree.current.comment=this.commentDraft().slice(0,500),this.bump()}loadSavedGame(e){this.mode()!==`analysis`&&(this.mode.set(`analysis`),this.records.savePreference(W,`mode`,`analysis`)),this.pgnText.set(e.pgn),this.stopAll(),this.importPgn(e.pgn)}startSetup(){let e=this.position(),t=new Array(64).fill(0);for(let n of Ee)t[ie(n)]=e.board[n];this.setup.set({pieces:t,side:e.side,castling:this.inspection().castling.replace(`—`,``),brush:1}),this.setupError.set(null)}setupClick(e){let t=this.setup();if(!t)return;let n=t.pieces.slice();n[e]=n[e]===t.brush?0:t.brush,this.setup.set(G(F({},t),{pieces:n}))}setupSquareFromPointer(e){let n=e.currentTarget.querySelector(`.cb`);if(!n)return;let a=n.getBoundingClientRect(),r=Math.floor((e.clientX-a.left)/a.width*8),p=Math.floor((e.clientY-a.top)/a.height*8);if(r<0||r>7||p<0||p>7)return;let h=this.flipped()?7-r:r,f=this.flipped()?p:7-p;this.setupClick(f*8+h)}setupFen(){let e=this.setup();if(!e)return``;let t=[];for(let n=7;n>=0;n--){let a=``,r=0;for(let p=0;p<8;p++){let h=e.pieces[n*8+p];if(!h){r++;continue}r&&(a+=r),r=0;let f=` pnbrqk`[h&7];a+=h>=8?f:f.toUpperCase()}r&&(a+=r),t.push(a)}return`${t.join(`/`)} ${e.side===T?`w`:`b`} ${e.castling||`-`} - 0 1`}updateSetup(e){let t=this.setup();t&&this.setup.set(F(F({},t),e))}toggleSetupCastle(e){let t=this.setup();if(!t)return;let n=t.castling.includes(e),r=`KQkq`.split(``).filter(p=>p===e?!n:t.castling.includes(p)).join(``);this.setup.set(G(F({},t),{castling:r}))}clearSetup(){let e=this.setup();e&&this.setup.set(G(F({},e),{pieces:new Array(64).fill(0)}))}requestApplySetup(){let e=this.setupFen(),t=pt(e);if(!t.ok){this.setupError.set(this.t().fenErrors[t.error]);return}this.tree.count()?this.confirm.set({kind:`apply-setup`,fen:e}):this.applySetup(e)}applySetup(e){this.setup.set(null),this.loadFen(e)}confirmYes(){let e=this.confirm();if(this.confirm.set(null),!!e)switch(e.kind){case`new-game`:this.newGame(!0);break;case`import-pgn`:this.importPgn(e.text);break;case`load-fen`:this.loadFen(e.fen);break;case`apply-setup`:this.applySetup(e.fen);break;case`delete-variation`:{let t=this.tree.find(e.nodeId);t&&this.tree.remove(t),this.bump();break}case`clear-games`:this.savedGames.set([]),this.records.remove(W,`games`);break;case`delete-game`:{let t=this.savedGames().filter(n=>n.id!==e.id);this.savedGames.set(t),this.records.save(W,`games`,t);break}case`reset-stats`:this.stats.set(pn),this.records.remove(W,`stats`);break;case`agreement`:this.finish({result:`1/2-1/2`,reason:`agreement`});break;case`resign`:this.resign()}}toggleDev(){this.devMode.update(e=>!e)}toggleOverlay(e){this.overlays.update(t=>G(F({},t),{[e]:!t[e]}))}setBudget(e,t){let n=Math.round(Number(t));!Number.isFinite(n)||n<50||n>2e4||this.updateDev({budgets:G(F({},this.dev().budgets),{[e]:n})})}setTtMb(e){let t=Number(e);[1,4,16].includes(t)&&this.updateDev({ttMb:t})}toggleOrdering(e){this.updateDev({ordering:G(F({},this.dev().ordering),{[e]:!this.dev().ordering[e]})})}resetDev(){this.updateDev($t)}updateDev(e){let t=F(F({},this.dev()),e);this.dev.set(t),this.records.save(W,`dev`,t),this.engineModified()&&!this.outcome()&&this.assisted.set(!0)}runComparison(){let e=Ve(this.position());this.legalMoves().length&&(this.compareRows.set([]),this.comparing.set(!0),this.engine.request({type:`compare`,fen:e,mode:this.compareMode(),depth:this.compareDepth(),timeMs:this.compareTime(),variants:[...ei]},t=>{t.type===`compare-row`?this.compareRows.update(n=>[...n,t.row]):(t.type===`done`||t.type===`error`)&&this.comparing.set(!1)}))}maxCompareNodes(){return Math.max(1,...this.compareRows().map(e=>e.nodes))}saveCurrent(){if(this.mode()===`analysis`||this.outcome())return;let e={mode:this.mode(),level:this.level(),humanColor:this.humanColor(),tc:this.clock.control,clock:this.clock.enabled?this.clock.snapshot():null,pgn:Ht(this.tree,this.tags(),`*`),flipped:this.flipped(),assisted:this.assisted()};this.records.save(W,`current`,e)}restore(){let e=this.records.load(W,`current`,gi,null);if(!e||e.mode===`analysis`)return!1;let t=Bt(e.pgn);if(!t.ok)return this.records.remove(W,`current`),!1;for(this.mode.set(e.mode),this.level.set(e.level),this.tree=t.game.tree,this.tree.current=this.tree.root;this.tree.current.children[0];)this.tree.current=this.tree.current.children[0];return this.humanColor.set(e.humanColor),this.flipped.set(e.flipped),this.assisted.set(e.assisted),this.clock=new mt(e.tc),e.clock&&this.clock.restore(e.clock),this.restored.set(!0),this.bump(),!0}pieceName(e){let t=this.t();return`${t.pieces[e&7]} ${e>=8?t.blackAdj:t.whiteAdj}`}reasonText(e){return this.t().reasons[e]??e}breakdownRows(){let e=this.evalBreakdown();return[`material`,`pst`,`pawns`,`bishopPair`,`rooks`,`mobility`,`center`,`kingSafety`].map(t=>({key:t,value:e[t]}))}evalBarFraction(e){return .5+Math.max(-1e3,Math.min(1e3,e))/2e3}static{this.ɵfac=function(t){return new(t||i)}}static{this.ɵcmp=mI({type:i,selectors:[[`app-chess`]],decls:61,vars:51,consts:[[`game`,`chess`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`,`ch-stage`],[`role`,`status`,1,`pg-status`],[`aria-live`,`polite`,1,`ch-notice`],[`role`,`alertdialog`,`aria-labelledby`,`ch-confirm-text`,1,`ch-confirm`],[`role`,`toolbar`,1,`ch-actions`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[1,`pg-hint`],[1,`ch-history`],[1,`ch-h`],[`tabindex`,`0`,1,`ch-moves`,3,`keydown`],[1,`ch-actions`],[1,`ch-node-tools`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[1,`ch-section`],[1,`ch-section`,`ch-dev`],[1,`ch-row`],[1,`ch-player`],[1,`ch-name`],[`role`,`group`,1,`ch-captured`],[`viewBox`,`0 0 40 40`,`role`,`img`,1,`ch-mini`,3,`ch-mini-b`],[1,`ch-balance`],[`role`,`timer`,1,`ch-clock`,3,`ch-clock-on`,`ch-clock-low`],[`role`,`img`,1,`ch-evalbar`],[1,`ch-board`,3,`pointerdown`],[3,`move`,`pieces`,`flipped`,`interactive`,`legal`,`lastMove`,`checkSquare`,`arrows`,`heat`,`attacked`,`text`],[1,`ch-evalbar-white`],[1,`ch-evalbar-text`],[`viewBox`,`0 0 40 40`,`role`,`img`,1,`ch-mini`],[`role`,`timer`,1,`ch-clock`],[`id`,`ch-confirm-text`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`disabled`],[3,`ch-var`],[`aria-hidden`,`true`,1,`ch-paren`],[`type`,`button`,1,`ch-move`,3,`click`],[1,`ch-num`],[3,`class`],[1,`ch-comment`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[1,`ch-field`],[`rows`,`2`,`maxlength`,`500`,3,`input`,`value`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`disabled`],[`tabindex`,`0`,`role`,`region`,1,`ch-scroll`],[3,`change`,`value`],[3,`value`,`selected`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[1,`ch-table`],[`scope`,`col`],[`scope`,`row`],[1,`ch-custom`],[`type`,`number`,`min`,`1`,`max`,`180`,`inputmode`,`numeric`,1,`ch-num-in`,3,`input`,`value`],[`type`,`number`,`min`,`0`,`max`,`60`,`inputmode`,`numeric`,1,`ch-num-in`,3,`input`,`value`],[`role`,`alert`,1,`ch-error`],[3,`items`],[1,`ch-grid`],[1,`ch-card`],[`aria-live`,`polite`,1,`pg-hint`],[`type`,`text`,`autocomplete`,`off`,`spellcheck`,`false`,3,`input`,`value`],[1,`ch-setup`],[`rows`,`5`,`spellcheck`,`false`,3,`input`,`value`],[1,`btn-x`,`btn-ghost-x`,`ch-file`],[`type`,`file`,`accept`,`.pgn,text/plain`,1,`visually-hidden`,3,`change`],[1,`ch-mono`],[`role`,`group`,1,`ch-palette`],[`type`,`button`,1,`ch-pal`,3,`pg-btn-active`],[`value`,`0`],[`value`,`1`],[1,`ch-checks`],[`type`,`button`,1,`ch-pal`,3,`click`],[`viewBox`,`0 0 40 40`,`aria-hidden`,`true`,1,`ch-mini`],[`type`,`checkbox`,3,`change`,`checked`],[3,`title`,`points`,`tableLabel`,`hint`],[1,`visually-hidden`],[1,`ch-row-actions`],[1,`ch-scroll`],[`role`,`img`,1,`ch-evalh`],[1,`ch-dl`],[1,`ch-wide`],[3,`tree`,`text`],[`value`,`depth`],[`value`,`time`],[3,`title`,`points`,`emptyText`,`tableLabel`,`hint`],[3,`title`,`series`,`labels`,`xLabel`,`emptyText`,`tableLabel`,`hint`],[`type`,`number`,`min`,`50`,`max`,`20000`,`step`,`50`,1,`ch-num-in`,3,`change`,`value`],[1,`ch-bar`]],template:function(t,n){if(t&1){let a=TD();_h(0)(1)(2)(3)(4)(5),Ci$1(6,`app-game-page`,0)(7,`div`,1)(8,`div`,2)(9,`p`,3),lw(10),qc(),mD(11,ia,9,7,null,null,gD),dD(13,oa,2,1,`p`,4),dD(14,aa,8,3,`div`,5),Ci$1(15,`div`,6)(16,`button`,7),Jp(`click`,function(){return n.goFirst()}),lw(17,`⏮`),qc(),Ci$1(18,`button`,7),Jp(`click`,function(){return n.goPrev()}),lw(19,`◀`),qc(),Ci$1(20,`button`,7),Jp(`click`,function(){return n.goNext()}),lw(21,`▶`),qc(),Ci$1(22,`button`,7),Jp(`click`,function(){return n.goLast()}),lw(23,`⏭`),qc(),Ci$1(24,`button`,8),Jp(`click`,function(){return n.flip()}),lw(25),qc(),dD(26,la,8,9),dD(27,ca,2,1,`button`,9),qc(),dD(28,da,2,1,`p`,10),Ci$1(29,`section`,11)(30,`h2`,12),lw(31),qc(),Ci$1(32,`ol`,13),Jp(`keydown`,function(p){return n.onHistoryKey(p)}),mD(33,fa,2,1,null,null,wi,!1,va,2,1,`li`,10),qc(),Ci$1(36,`div`,14)(37,`button`,8),Jp(`click`,function(){hu(a);let p=Ew(2);return gu(n.copy(p.fen,`fen`))}),lw(38),qc(),Ci$1(39,`button`,8),Jp(`click`,function(){return n.copy(n.exportPgnText(),`pgn`)}),lw(40),qc(),Ci$1(41,`button`,8),Jp(`click`,function(){return n.downloadPgn()}),lw(42),qc()(),dD(43,ba,9,5,`div`,15),qc()(),Ci$1(44,`aside`,16)(45,`app-option-picker`,17),Jp(`valueChange`,function(p){return n.setMode(p)}),qc(),dD(46,_a,4,7)(47,Ta,10,8),dD(48,Pa,13,10),Ci$1(49,`button`,18),Jp(`click`,function(){return n.requestNewGame()}),lw(50),qc(),dD(51,Ia,4,3),Ci$1(52,`button`,8),Jp(`click`,function(){return n.toggleDev()}),lw(53),qc()()(),dD(54,za,42,23,`section`,19),Ci$1(55,`section`,19)(56,`h2`,12),lw(57),qc(),dD(58,Ua,24,9)(59,Ka,2,1,`p`,10),qc(),dD(60,hs,160,95,`section`,20),qc()}if(t&2){let a,r,p=vw(n.t());Qv(),vw(n.pg()),Qv(),vw(n.inspection()),Qv(),vw(n.clocks()),Qv(),vw(n.captured()),Qv(),vw(n.evalBreakdown()),Qv(),qp(`content`,n.content)(`snippets`,n.snippets),Qv(4),yh(n.status()),Qv(),yD(n.flipped()?Iw(49,Bo):Iw(50,Ho)),Qv(2),pD(n.notice()?13:-1),Qv(),pD((a=n.confirm())?14:-1,a),Qv(),Wp(`aria-label`,p.navLabel),Qv(),qp(`disabled`,!n.node().parent),Wp(`aria-label`,p.nav.first),Qv(2),qp(`disabled`,!n.node().parent),Wp(`aria-label`,p.nav.prev),Qv(2),qp(`disabled`,n.atEnd()),Wp(`aria-label`,p.nav.next),Qv(2),qp(`disabled`,n.atEnd()),Wp(`aria-label`,p.nav.last),Qv(2),Wp(`aria-pressed`,n.flipped()),Qv(),yh(p.flip),Qv(),pD(n.mode()===`hvc`||n.mode()===`hvh`?26:-1),Qv(),pD(n.restored()?27:-1),Qv(),pD(n.claimArmed()?28:-1),Qv(),Wp(`aria-label`,p.historyTitle),Qv(2),yh(p.historyTitle),Qv(),Wp(`aria-label`,p.historyNavHint),Qv(),yD(n.mainlineRows()),Qv(5),yh(p.copyFen),Qv(2),yh(p.copyPgn),Qv(2),yh(p.downloadPgn),Qv(),pD(n.mode()===`analysis`&&n.node().parent?43:-1),Qv(2),qp(`label`,p.modeLabel)(`options`,n.modeOptions())(`value`,n.mode()),Qv(),pD((r=n.mode())===`hvc`?46:r===`cvc`?47:-1),Qv(2),pD(n.mode()!==`analysis`?48:-1),Qv(2),yh(p.newGame),Qv(),pD(n.mode()!==`analysis`?51:-1),Qv(),lh(`pg-btn-active`,n.devMode()),Wp(`aria-pressed`,n.devMode()),Qv(),Yc(`</> `,n.devMode()?p.devOff:p.devOn),Qv(),pD(n.mode()===`analysis`?54:-1),Qv(),Wp(`aria-label`,p.savedTitle),Qv(2),yh(p.savedTitle),Qv(),pD(n.savedGames().length?58:59),Qv(2),pD(n.devMode()?60:-1)}},dependencies:[Gt$1,Rt$1,y,Nn,Zn,Kn,dt$1],styles:[`.ch-stage[_ngcontent-%COMP%]{gap:10px;width:min(100%,600px)}.ch-row[_ngcontent-%COMP%]{display:flex;gap:8px;width:100%}.ch-board[_ngcontent-%COMP%]{flex:1;min-width:0}.ch-evalbar[_ngcontent-%COMP%], .ch-evalh[_ngcontent-%COMP%]{position:relative;width:18px;border:1px solid var(--%NS%border-strong);border-radius:6px;background:#2a2a32;overflow:hidden}.ch-evalh[_ngcontent-%COMP%]{width:auto;height:12px}.ch-evalbar-white[_ngcontent-%COMP%], .ch-evalh[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{position:absolute;inset:auto 0 0;background:#f4efe4}.ch-evalh[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{inset:0 auto 0 0}.ch-evalbar-text[_ngcontent-%COMP%]{position:absolute;top:50%;left:50%;translate:-50% -50%;rotate:-90deg;padding:1px 4px;border-radius:4px;background:var(--%NS%surface);color:var(--%NS%heading);font:600 .65rem var(--%NS%font-mono);white-space:nowrap}.ch-player[_ngcontent-%COMP%], .ch-moves[_ngcontent-%COMP%], .ch-card[_ngcontent-%COMP%], .ch-confirm[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm)}.ch-player[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:4px 8px}.ch-active[_ngcontent-%COMP%]{border-color:var(--%NS%accent-border);box-shadow:inset 3px 0 0 var(--%NS%accent)}.ch-name[_ngcontent-%COMP%]{font-weight:700;color:var(--%NS%heading)}.ch-captured[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;flex:1;min-width:0}.ch-mini[_ngcontent-%COMP%]{width:var(--%NS%m,18px);height:var(--%NS%m,18px);fill:#f8f4ec;stroke:#24242a;stroke-width:2}.ch-mini-b[_ngcontent-%COMP%]{fill:#2a2a32;stroke:#0b0b0e}.ch-balance[_ngcontent-%COMP%]{margin-left:4px;font:.8rem var(--%NS%font-mono)}.ch-clock[_ngcontent-%COMP%]{padding:2px 8px;border-radius:6px;background:var(--%NS%surface-2);font:700 1.05rem var(--%NS%font-mono);color:var(--%NS%heading)}.ch-clock-on[_ngcontent-%COMP%]{background:var(--%NS%accent);color:var(--%NS%surface)}.ch-clock-low[_ngcontent-%COMP%]{outline:2px solid var(--%NS%warning)}.ch-notice[_ngcontent-%COMP%], .ch-error[_ngcontent-%COMP%]{margin:0;padding:6px 10px;border-left:3px solid var(--%NS%accent);color:var(--%NS%heading);font-size:.9rem}.ch-error[_ngcontent-%COMP%], .ch-confirm[_ngcontent-%COMP%]{border-color:var(--%NS%warning)}.ch-confirm[_ngcontent-%COMP%]{display:grid;gap:8px;padding:10px 12px}.ch-actions[_ngcontent-%COMP%], .ch-custom[_ngcontent-%COMP%], .ch-node-tools[_ngcontent-%COMP%], .ch-palette[_ngcontent-%COMP%], .ch-row-actions[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px}.ch-history[_ngcontent-%COMP%], .ch-section[_ngcontent-%COMP%], .ch-setup[_ngcontent-%COMP%], .ch-card[_ngcontent-%COMP%]{display:grid;gap:10px;min-width:0}.ch-h[_ngcontent-%COMP%], .ch-card[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{margin:0;font:700 .85rem var(--%NS%font-mono);text-transform:uppercase;color:var(--%NS%heading)}.ch-moves[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:2px;max-height:220px;overflow:auto;margin:0;padding:6px;list-style:none}.ch-move[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:3px;padding:2px 5px;border:0;border-radius:4px;background:none;color:var(--%NS%heading);font:600 .85rem var(--%NS%font-mono);cursor:pointer}.ch-num[_ngcontent-%COMP%], .ch-var[_ngcontent-%COMP%]   .ch-move[_ngcontent-%COMP%]{font-weight:400;color:var(--%NS%text-soft)}.ch-move[aria-current][_ngcontent-%COMP%]{background:var(--%NS%accent);color:var(--%NS%surface)}.ch-paren[_ngcontent-%COMP%], .ch-comment[_ngcontent-%COMP%], .ch-badge[_ngcontent-%COMP%], .ch-mono[_ngcontent-%COMP%], .ch-field[_ngcontent-%COMP%], .ch-table[_ngcontent-%COMP%], .ch-checks[_ngcontent-%COMP%]{font:.8rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.ch-field[_ngcontent-%COMP%]{display:grid;gap:4px}.ch-field[_ngcontent-%COMP%] > *[_ngcontent-%COMP%], .ch-num-in[_ngcontent-%COMP%]{min-width:0;padding:5px 8px;border:1px solid var(--%NS%border-strong);border-radius:6px;background:var(--%NS%surface);color:var(--%NS%text);font:inherit}.ch-num-in[_ngcontent-%COMP%]{width:90px}.ch-section[_ngcontent-%COMP%]{margin-top:24px}.ch-dev[_ngcontent-%COMP%]{padding:16px;border:1px dashed var(--%NS%accent-border);border-radius:var(--%NS%radius-lg)}.ch-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:14px}.ch-card[_ngcontent-%COMP%]{align-content:start;padding:12px;background:var(--%NS%surface-2)}.ch-scroll[_ngcontent-%COMP%]{overflow-x:auto}.ch-table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;text-align:left}.ch-table[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .ch-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:4px 6px;border-bottom:1px solid var(--%NS%border);color:var(--%NS%heading)}.ch-mono[_ngcontent-%COMP%], .ch-dl[_ngcontent-%COMP%]{margin:0;overflow-wrap:anywhere}.ch-dl[_ngcontent-%COMP%]{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font:.82rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.ch-dl[_ngcontent-%COMP%]   dd[_ngcontent-%COMP%]{margin:0;color:var(--%NS%heading)}.ch-wide[_ngcontent-%COMP%]{grid-column:1/-1}.ch-checks[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:0;border:0;list-style:none}.ch-pal[_ngcontent-%COMP%]{--%NS%m:26px;display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--%NS%border-strong);border-radius:6px;background:#ecdcc0;cursor:pointer}.ch-file[_ngcontent-%COMP%]:focus-within, .ch-moves[_ngcontent-%COMP%]:focus-visible{outline:2px solid var(--%NS%accent)}.ch-bar[_ngcontent-%COMP%]{display:inline-block;width:60px;height:8px;margin-right:4px;background:var(--%NS%border);vertical-align:middle}.ch-bar[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{display:block;height:100%;background:#257de0}.ch-checks[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{font:inherit}`]})}}return i})();export{vl as ChessComponent};