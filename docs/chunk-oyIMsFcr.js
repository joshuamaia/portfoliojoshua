import{c as M,n as G$1,t as F}from"./chunk-C32wltt9.js";import{$n as qc,An as hD,Ar as yD,B as Go,Br as zp,Cn as fD,H as HP,I as Gc,Ir as zc,Jt as Xp,K as Ih,Kn as mD,M as Fu,Mn as hu,N as Fw,Or as xv,Sn as ew,Sr as vw,T as Ew,Tn as gD,V as Gp,Vt as VP,Wn as lh,Xt as Yc,_r as uw,bn as eh,et as Kp,f as CD,g as Ci,h as Ch,hr as uh,i as AD,jr as yI,kn as gu,m as Ce,nn as Zv,nr as qp,pn as bh,q as Iw,u as BP,ut as Nh,vr as vD,w as Eh,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import{x as C}from"./main-LDMFGJDK.js";import{t as b}from"./chunk-Dh67s1_P.js";import{a as h,i as g,n as S,r as d,t as I}from"./chunk-DScWastH.js";import{n as v}from"./chunk-BO1W2nK2.js";import{t as F$1}from"./chunk-DYITNLG3.js";import"./chunk-Imb_PsM3.js";import{t as de$1}from"./chunk-BnKIa2KY.js";import{t}from"./chunk-DotuedP5.js";function We(t,i){if(t&1&&(Gc(0,`li`),uw(1),zc()),t&2){let e=i.$implicit;Zv(),vh(e)}}function Ye(t,i){if(t&1&&(Gc(0,`span`),uw(1),zc()),t&2){let e=i.$implicit;ew(`tk-`+e.kind),Zv(),vh(e.text)}}var Re=(()=>{class t{constructor(){this.value=BP.required(),this.inputId=HP.required(),this.describedBy=HP(null),this.maxLength=HP(2e4),this.run=VP(),this.tokens=Fw(()=>b(this.value())),this.lineNumbers=Fw(()=>Array.from({length:Math.max(6,this.value().split(`
`).length)},(e,n)=>n+1)),this.longest=Fw(()=>Math.max(0,...this.value().split(`
`).map(e=>e.length)))}onKey(e){e.key===`Enter`&&(e.ctrlKey||e.metaKey)&&(e.preventDefault(),this.run.emit())}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=yI({type:t,selectors:[[`app-sql-editor`]],inputs:{value:[1,`value`],inputId:[1,`inputId`],describedBy:[1,`describedBy`],maxLength:[1,`maxLength`]},outputs:{value:`valueChange`,run:`run`},decls:11,vars:8,consts:[[1,`se-frame`],[`aria-hidden`,`true`,1,`se-gutter`],[1,`se-stack`],[`aria-hidden`,`true`,1,`se-code`],[3,`class`],[`wrap`,`off`,`spellcheck`,`false`,`autocapitalize`,`off`,`autocomplete`,`off`,`autocorrect`,`off`,3,`input`,`keydown`,`id`,`value`,`rows`,`maxLength`]],template:function(n,a){n&1&&(Gc(0,`div`,0)(1,`ol`,1),yD(2,We,2,1,`li`,null,mD),zc(),Gc(4,`div`,2)(5,`pre`,3)(6,`code`),yD(7,Ye,2,3,`span`,4,gD),uw(9),zc()(),Gc(10,`textarea`,5),eh(`input`,function(E){return a.value.set(E.target.value)})(`keydown`,function(E){return a.onKey(E)}),zc()()()),n&2&&(Zv(2),vD(a.lineNumbers()),Zv(5),vD(a.tokens()),Zv(2),vh(`
`),Zv(),lh(`min-width`,a.longest()+2,`ch`),Kp(`id`,a.inputId())(`value`,a.value())(`rows`,a.lineNumbers().length)(`maxLength`,a.maxLength()),qp(`aria-describedby`,a.describedBy()))},styles:[`[_nghost-%COMP%]{display:block}.se-frame[_ngcontent-%COMP%]{display:flex;max-height:24rem;overflow:auto;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius);background:#0f1320;color:#e2e8f0;font:.88rem/1.6 var(--%NS%font-mono)}.se-frame[_ngcontent-%COMP%]:focus-within{outline:3px solid var(--%NS%accent);outline-offset:2px}.se-gutter[_ngcontent-%COMP%]{position:sticky;left:0;z-index:1;margin:0;padding:12px 8px 12px 12px;list-style:none;background:#0b0f1a;color:#7c8799;text-align:right;-webkit-user-select:none;user-select:none}.se-stack[_ngcontent-%COMP%]{display:grid;flex:1}.se-code[_ngcontent-%COMP%], textarea[_ngcontent-%COMP%]{grid-area:1/1;margin:0;padding:12px 14px;border:0;font:inherit;white-space:pre;tab-size:2;overflow:hidden}.se-code[_ngcontent-%COMP%]{pointer-events:none}textarea[_ngcontent-%COMP%]{display:block;width:100%;min-height:9.6em;resize:none;background:transparent;color:transparent;caret-color:#fff;outline:none}textarea[_ngcontent-%COMP%]::selection{background:#93c5fd59;color:transparent}.tk-comment[_ngcontent-%COMP%]{color:#9aa5b8;font-style:italic}.tk-string[_ngcontent-%COMP%]{color:#a7f3d0}.tk-number[_ngcontent-%COMP%]{color:#fcd34d}.tk-keyword[_ngcontent-%COMP%]{color:#c4b5fd}.tk-type[_ngcontent-%COMP%]{color:#7dd3fc}.tk-function[_ngcontent-%COMP%]{color:#f9a8d4}html[data-contrast="high"][_nghost-%COMP%]   .se-frame[_ngcontent-%COMP%], html[data-contrast="high"]   [_nghost-%COMP%]   .se-frame[_ngcontent-%COMP%]{background:#000;color:#fff}`]})}}return t})();var L=(t,i)=>({pt:t,en:i});var G={"pt-BR":{editor:`Editor SQL`,editorHint:`Ctrl+Enter (⌘+Enter) executa. O dialeto é SQLite.`,run:`Executar`,cancel:`Cancelar`,clearEditor:`Limpar editor`,format:`Exemplo inicial`,resetDb:`Restaurar banco`,dialect:`Dialeto: SQLite 3 (sql.js 1.17, WebAssembly) · executado num Web Worker, só no seu navegador`,loading:`Carregando o SQLite (WebAssembly ~690 kB)…`,loaded:t=>`Banco pronto em ${t}.`,restored:`Banco restaurado ao estado inicial.`,running:`Executando…`,unsupported:`Este navegador não oferece Web Workers; o SQL Playground não pode ser executado aqui.`,loadError:`Não foi possível carregar o SQLite. Verifique a conexão e tente novamente.`,retry:`Tentar novamente`,timeout:`A consulta passou de 5 s e foi interrompida: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.`,cancelled:`Execução cancelada: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.`,crashed:`O worker falhou e foi recriado; o banco voltou ao estado inicial.`,sqlError:`Erro do SQLite`,emptySql:`Escreva uma instrução SQL antes de executar.`,time:t=>`Tempo no worker: ${t}`,statements:t=>t===1?`1 instrução`:`${t} instru\xE7\xF5es`,changes:t=>t===1?`1 linha alterada`:`${t} linhas alteradas`,rows:t=>t===1?`1 linha`:`${t} linhas`,truncated:(t,i)=>`Exibindo ${t} de ${i} linhas (limite de exibi\xE7\xE3o).`,capped:`100 000+`,noResultSet:`Instruções executadas sem conjunto de resultados.`,resultTitle:(t,i)=>i>1?`Resultado ${t} de ${i}`:`Resultado`,results:`Resultados`,tabs:{tables:`Tabelas`,examples:`Exemplos`,challenges:`Desafios`,history:`Histórico`},tableRows:t=>`${t} linhas`,column:`Coluna`,type:`Tipo`,keys:`Chaves`,relations:`Relacionamentos`,relation:(t,i,e)=>`${e} 1 \u2500 N ${t} (por ${t}.${i})`,selectTop:`Consultar no editor`,levels:{basic:`Básico`,intermediate:`Intermediário`,advanced:`Avançado`},load:`Abrir no editor`,solvedCount:(t,i)=>`${t} de ${i} resolvidos`,solved:`resolvido`,challengeHelp:`Escreva a consulta no editor e clique em "Verificar". A validação roda o seu SQL e a solução num banco intacto e compara os resultados (nomes de colunas não importam).`,check:`Verificar resposta`,hint:`Dica`,expected:`Resultado esperado`,solution:`Solução comentada`,orderMatters:`A ordem das linhas é avaliada.`,orderFree:`A ordem das linhas não é avaliada.`,verdict:t=>{if(t.ok)return`Correto! O resultado é igual ao esperado.`;switch(t.reason){case`noResult`:return`Sua consulta não retornou um conjunto de resultados (use SELECT).`;case`columns`:return`Quantidade de colunas diferente: esperado ${t.expected}, obtido ${t.got}.`;case`rows`:return`Quantidade de linhas diferente: esperado ${t.expected}, obtido ${t.got}.`;case`values`:return`Mesmo formato, mas os valores não batem.`;case`order`:return`Os valores estão certos, mas a ordem não.`}},historyEmpty:`Nenhuma consulta executada ainda.`,historyRestore:`Abrir no editor`,historyOk:`sucesso`,historyFail:`erro`,clearHistory:`Limpar histórico`,clearData:`Apagar dados salvos deste laboratório`,dataNote:`Editor, histórico e desafios resolvidos ficam no armazenamento local do navegador. O banco em si vive só na memória: recarregar a página o restaura.`,storageFailed:`Não foi possível salvar no armazenamento local (modo privado ou cota cheia); os dados valem só nesta visita.`,nullValue:`NULL`},en:{editor:`SQL editor`,editorHint:`Ctrl+Enter (⌘+Enter) runs. The dialect is SQLite.`,run:`Run`,cancel:`Cancel`,clearEditor:`Clear editor`,format:`Starter query`,resetDb:`Restore database`,dialect:`Dialect: SQLite 3 (sql.js 1.17, WebAssembly) · runs in a Web Worker, only in your browser`,loading:`Loading SQLite (WebAssembly ~690 kB)…`,loaded:t=>`Database ready in ${t}.`,restored:`Database restored to its initial state.`,running:`Running…`,unsupported:`This browser has no Web Workers; the SQL Playground cannot run here.`,loadError:`SQLite could not be loaded. Check your connection and try again.`,retry:`Try again`,timeout:`The query exceeded 5 s and was stopped: the worker was terminated and recreated, and the database returned to its initial state.`,cancelled:`Execution cancelled: the worker was terminated and recreated, and the database returned to its initial state.`,crashed:`The worker failed and was recreated; the database returned to its initial state.`,sqlError:`SQLite error`,emptySql:`Write an SQL statement before running.`,time:t=>`Time in worker: ${t}`,statements:t=>t===1?`1 statement`:`${t} statements`,changes:t=>t===1?`1 row changed`:`${t} rows changed`,rows:t=>t===1?`1 row`:`${t} rows`,truncated:(t,i)=>`Showing ${t} of ${i} rows (display limit).`,capped:`100,000+`,noResultSet:`Statements ran without a result set.`,resultTitle:(t,i)=>i>1?`Result ${t} of ${i}`:`Result`,results:`Results`,tabs:{tables:`Tables`,examples:`Examples`,challenges:`Challenges`,history:`History`},tableRows:t=>`${t} rows`,column:`Column`,type:`Type`,keys:`Keys`,relations:`Relationships`,relation:(t,i,e)=>`${e} 1 \u2500 N ${t} (via ${t}.${i})`,selectTop:`Query in editor`,levels:{basic:`Basic`,intermediate:`Intermediate`,advanced:`Advanced`},load:`Open in editor`,solvedCount:(t,i)=>`${t} of ${i} solved`,solved:`solved`,challengeHelp:`Write the query in the editor and click "Check". Validation runs your SQL and the solution on a pristine database and compares the results (column names do not matter).`,check:`Check answer`,hint:`Hint`,expected:`Expected result`,solution:`Commented solution`,orderMatters:`Row order is checked.`,orderFree:`Row order is not checked.`,verdict:t=>{if(t.ok)return`Correct! The result matches the expected one.`;switch(t.reason){case`noResult`:return`Your query returned no result set (use SELECT).`;case`columns`:return`Different number of columns: expected ${t.expected}, got ${t.got}.`;case`rows`:return`Different number of rows: expected ${t.expected}, got ${t.got}.`;case`values`:return`Same shape, but the values do not match.`;case`order`:return`The values are right, but the order is not.`}},historyEmpty:`No queries run yet.`,historyRestore:`Open in editor`,historyOk:`success`,historyFail:`error`,clearHistory:`Clear history`,clearData:`Delete this lab's saved data`,dataNote:`Editor, history and solved challenges are kept in the browser's local storage. The database itself lives in memory only: reloading the page restores it.`,storageFailed:`Could not save to local storage (private mode or full quota); data only lasts for this visit.`,nullValue:`NULL`}};var le=`-- Pedidos por status
SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;`;var Le={steps:[L(`Explore as tabelas, colunas, tipos e chaves na aba "Tabelas".`,`Explore tables, columns, types and keys in the "Tables" tab.`),L(`Escreva SQL no editor (ou abra um dos exemplos) e execute com o botão ou Ctrl+Enter.`,`Write SQL in the editor (or open one of the examples) and run it with the button or Ctrl+Enter.`),L(`Resolva os desafios: a resposta é validada comparando o resultado da sua consulta com o da solução.`,`Solve the challenges: answers are validated by comparing your query's result with the solution's.`),L(`Alterou os dados? "Restaurar banco" volta ao estado inicial. Consultas longas podem ser canceladas.`,`Changed the data? "Restore database" returns to the initial state. Long queries can be cancelled.`)],concepts:[{title:L(`SQLite em WebAssembly`,`SQLite in WebAssembly`),text:L(`O sql.js é o SQLite oficial compilado para WebAssembly. O arquivo .wasm é servido pelo próprio site (sem CDN) e só é baixado quando este laboratório abre.`,`sql.js is the official SQLite compiled to WebAssembly. The .wasm file is served by the site itself (no CDN) and is only downloaded when this lab opens.`)},{title:L(`Web Worker e cancelamento`,`Web Worker and cancellation`),text:L(`As consultas rodam fora da thread da interface. Como uma consulta síncrona não pode ser interrompida por mensagem, cancelar significa encerrar o worker (terminate) e criar outro.`,`Queries run off the UI thread. Since a synchronous query cannot be interrupted by a message, cancelling means terminating the worker and creating a new one.`)},{title:L(`Validação por resultado`,`Result-based validation`),text:L(`Cada verificação cria duas cópias intactas do banco, executa a sua consulta e a solução e compara colunas, linhas e valores (com tolerância de 2 casas decimais).`,`Each check creates two pristine copies of the database, runs your query and the solution, and compares columns, rows and values (with a 2-decimal tolerance).`)},{title:L(`Limites de segurança`,`Safety limits`),text:L(`No máximo 500 linhas são exibidas por resultado e a contagem para em 100 000; scripts acima de 20 000 caracteres são recusados; a execução é interrompida após 5 s.`,`At most 500 rows are displayed per result and counting stops at 100,000; scripts over 20,000 characters are rejected; execution stops after 5 s.`)}],realVsSimulated:L(`Real: o motor SQLite, o planejador de consultas, as restrições de chave estrangeira e as funções de janela. Fictício: todos os dados (clientes, produtos e pedidos gerados por uma semente fixa, e-mails em example.com).`,`Real: the SQLite engine, the query planner, foreign key constraints and window functions. Fictional: all data (customers, products and orders generated from a fixed seed, emails at example.com).`)};var we=1e5;var Me=2e4;function Ge(t,i){if(t&1&&(Gc(0,`span`),uw(1),zc()),t&2){let e=AD(),n=Iw(0),a=Iw(1);Zv(),Yc(` · `,a.truncated(n.rows.length,n.total>=e.cap?a.capped:``+n.total))}}function Qe(t,i){if(t&1&&(Gc(0,`th`,4),uw(1),zc()),t&2){let e=i.$implicit;Zv(),vh(e)}}function je(t,i){if(t&1&&(Gc(0,`td`,6),uw(1),zc()),t&2){AD(3);let e=Iw(1);Zv(),vh(e.nullValue)}}function Ke(t,i){if(t&1&&(Gc(0,`td`),uw(1),zc()),t&2){let e=AD().$implicit,n=AD(2);uh(`sr-num`,n.isNumber(e)),Zv(),vh(e)}}function Je(t,i){if(t&1&&fD(0,je,2,1,`td`,6)(1,Ke,2,3,`td`,7),t&2){let e=i.$implicit;hD(e===null?0:1)}}function Xe(t,i){if(t&1&&(Gc(0,`tr`)(1,`td`,5),uw(2),zc(),yD(3,Je,2,1,null,null,gD),zc()),t&2){let e=i.$implicit,n=i.$index;Zv(2),vh(n+1),Zv(),vD(e)}}var Ie=(()=>{class t{constructor(){this.t=v(G),this.set=HP.required(),this.title=HP(null),this.cap=we,this.caption=Fw(()=>this.title()??this.t().resultTitle(1,1))}isNumber(e){return typeof e==`number`}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=yI({type:t,selectors:[[`app-sql-result`]],inputs:{set:[1,`set`],title:[1,`title`]},decls:18,vars:6,consts:[[1,`sr-meta`],[`tabindex`,`0`,`role`,`region`,1,`sr-scroll`],[1,`sr-table`],[`scope`,`col`,1,`sr-n`],[`scope`,`col`],[1,`sr-n`],[1,`sr-null`],[3,`sr-num`]],template:function(n,a){if(n&1&&(Nh(0)(1),Gc(2,`p`,0)(3,`strong`),uw(4),zc(),uw(5),fD(6,Ge,2,1,`span`),zc(),Gc(7,`div`,1)(8,`table`,2)(9,`thead`)(10,`tr`)(11,`th`,3),uw(12,`#`),zc(),yD(13,Qe,2,1,`th`,4,gD),zc()(),Gc(15,`tbody`),yD(16,Xe,5,1,`tr`,null,gD),zc()()()),n&2){let l=Ew(a.set());Zv();let E=Ew(a.t());Zv(3),vh(a.caption()),Zv(),Yc(` · `,E.rows(l.total),` `),Zv(),hD(l.truncated?6:-1),Zv(),qp(`aria-label`,a.caption()),Zv(6),vD(l.columns),Zv(3),vD(l.rows)}},styles:[`[_nghost-%COMP%]{display:grid;gap:6px;min-width:0}.sr-meta[_ngcontent-%COMP%]{margin:0;font-size:.85rem;color:var(--%NS%text-soft)}.sr-meta[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading)}.sr-scroll[_ngcontent-%COMP%]{max-height:22rem;overflow:auto;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius)}.sr-scroll[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.sr-table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;font:.82rem var(--%NS%font-mono)}th[_ngcontent-%COMP%], td[_ngcontent-%COMP%]{padding:5px 10px;border-bottom:1px solid var(--%NS%border);text-align:left;white-space:nowrap}th[_ngcontent-%COMP%]{position:sticky;top:0;background:var(--%NS%surface-2);color:var(--%NS%heading)}.sr-n[_ngcontent-%COMP%]{color:var(--%NS%text-soft);text-align:right;width:1%}.sr-num[_ngcontent-%COMP%]{text-align:right}.sr-null[_ngcontent-%COMP%]{color:var(--%NS%text-soft);font-style:italic}tbody[_ngcontent-%COMP%]   tr[_ngcontent-%COMP%]:hover   td[_ngcontent-%COMP%]{background:var(--%NS%accent-soft)}`]})}}return t})();var ke=(t,i)=>i.name;function ze(t,i){t&1&&(Gc(0,`span`,5),uw(1,`PK`),zc())}function Ze(t,i){t&1&&(Gc(0,`span`,6),uw(1),zc()),t&2&&(Zv(),Yc(`FK → `,i))}function et(t,i){t&1&&(Gc(0,`span`,7),uw(1,`NOT NULL`),zc())}function tt(t,i){if(t&1&&(Gc(0,`tr`)(1,`td`)(2,`code`),uw(3),zc()(),Gc(4,`td`),uw(5),zc(),Gc(6,`td`),fD(7,ze,2,0,`span`,5),fD(8,Ze,2,1,`span`,6),fD(9,et,2,0,`span`,7),zc()()),t&2){let e,n=i.$implicit,a=AD().$implicit,l=AD();Zv(3),vh(n.name),Zv(2),vh(n.type),Zv(2),hD(n.pk?7:-1),Zv(),hD((e=l.fkOf(a,n.name))?8:-1,e),Zv(),hD(n.notNull&&!n.pk?9:-1)}}function nt(t,i){if(t&1){let e=CD();Gc(0,`li`)(1,`details`)(2,`summary`)(3,`code`),uw(4),zc(),Gc(5,`small`),uw(6),zc()(),Gc(7,`table`,1)(8,`caption`,2),uw(9),zc(),Gc(10,`thead`)(11,`tr`)(12,`th`,3),uw(13),zc(),Gc(14,`th`,3),uw(15),zc(),Gc(16,`th`,3),uw(17),zc()()(),Gc(18,`tbody`),yD(19,tt,10,5,`tr`,null,ke),zc()(),Gc(21,`button`,4),eh(`click`,function(){let a=hu(e).$implicit,l=AD();return gu(l.query.emit(`SELECT *
FROM `+a.name+`
LIMIT 20;`))}),uw(22),zc()()()}if(t&2){let e=i.$implicit;AD();let n=Iw(0);Zv(4),vh(e.name),Zv(2),vh(n.tableRows(e.rows)),Zv(3),vh(e.name),Zv(4),vh(n.column),Zv(2),vh(n.type),Zv(2),vh(n.keys),Zv(2),vD(e.columns),Zv(3),vh(n.selectTop)}}function ot(t,i){if(t&1&&(Gc(0,`li`),uw(1),zc()),t&2){let e=i.$implicit;Zv(),vh(e)}}function at(t,i){if(t&1&&(Gc(0,`h3`,8),uw(1),zc(),Gc(2,`ul`,9),yD(3,ot,2,1,`li`,null,mD),zc()),t&2){let e=AD(),n=Iw(0);Zv(),vh(n.relations),Zv(2),vD(e.relations())}}var Pe=(()=>{class t{constructor(){this.t=v(G),this.tables=HP.required(),this.query=VP(),this.ordered=Fw(()=>{let e=n=>{let a=F$1.indexOf(n);return a<0?F$1.length:a};return[...this.tables()].sort((n,a)=>e(n.name)-e(a.name)||n.name.localeCompare(a.name))}),this.relations=Fw(()=>this.ordered().flatMap(e=>e.foreignKeys.map(n=>this.t().relation(e.name,n.from,n.table))))}fkOf(e,n){let a=e.foreignKeys.find(l=>l.from===n);return a?`${a.table}.${a.to}`:null}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=yI({type:t,selectors:[[`app-sql-schema`]],inputs:{tables:[1,`tables`]},outputs:{query:`query`},decls:5,vars:2,consts:[[1,`ss-list`],[1,`ss-cols`],[1,`visually-hidden`],[`scope`,`col`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`ss-key`],[1,`ss-key`,`ss-fk`],[1,`ss-nn`],[1,`lab-h`],[1,`ss-rel`]],template:function(n,a){n&1&&(Nh(0),Gc(1,`ul`,0),yD(2,nt,23,7,`li`,null,ke),zc(),fD(4,at,5,1)),n&2&&(Ew(a.t()),Zv(2),vD(a.ordered()),Zv(2),hD(a.relations().length?4:-1))},styles:[`[_nghost-%COMP%]{display:grid;gap:10px}.ss-list[_ngcontent-%COMP%], .ss-rel[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:0;list-style:none}details[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:6px 10px}summary[_ngcontent-%COMP%]{cursor:pointer;color:var(--%NS%heading)}summary[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{margin-left:6px;color:var(--%NS%text-soft)}details[open][_ngcontent-%COMP%]{display:grid;gap:8px}details[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}.ss-cols[_ngcontent-%COMP%]{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.8rem}.ss-cols[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{overflow-wrap:anywhere}.ss-cols[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .ss-cols[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:3px 6px;border-bottom:1px solid var(--%NS%border);text-align:left;vertical-align:top}.ss-cols[_ngcontent-%COMP%]   th[_ngcontent-%COMP%]{color:var(--%NS%text-soft);font-weight:600}.ss-key[_ngcontent-%COMP%], .ss-nn[_ngcontent-%COMP%]{display:inline-block;margin:1px 4px 1px 0;padding:0 5px;border-radius:4px;font:700 .7rem var(--%NS%font-mono)}.ss-key[_ngcontent-%COMP%]{background:var(--%NS%accent-soft);color:var(--%NS%heading)}.ss-fk[_ngcontent-%COMP%]{background:var(--%NS%success-soft)}.ss-nn[_ngcontent-%COMP%]{border:1px solid var(--%NS%border-strong);color:var(--%NS%text-soft)}.ss-rel[_ngcontent-%COMP%]{font:.8rem var(--%NS%font-mono);color:var(--%NS%text)}`]})}}return t})();var B=class extends Error{constructor(i){super(i),this.kind=i}};var it=5e3;var Ae=3e4;var ee=class{constructor(i=()=>new Worker(new URL(`worker-Z6MYWKA5.js`,import.meta.url),{type:`module`})){this.factory=i,this.worker=null,this.pending=null,this.nextId=1,this.restarts=0}get busy(){return this.pending!==null}request(i,e=it){this.pending&&this.abort(`cancelled`);let n=this.ensure();if(!n)return Promise.reject(new B(`unsupported`));let a=this.nextId++;return new Promise((l,E)=>{let S=setTimeout(()=>this.abort(`timeout`),e);this.pending={id:a,resolve:l,reject:E,timer:S},n.postMessage(G$1(F({},i),{id:a}))})}cancel(){this.pending&&this.abort(`cancelled`)}dispose(){this.cancel(),this.worker?.terminate(),this.worker=null}ensure(){if(this.worker)return this.worker;if(typeof Worker>`u`)return null;try{let i=this.factory();return i.onmessage=({data:e})=>this.receive(e),i.onerror=e=>{e.preventDefault(),this.abort(`crashed`)},this.worker=i,i}catch(i){return null}}receive(i){let e=this.pending;!e||e.id!==i.id||(clearTimeout(e.timer),this.pending=null,e.resolve(i))}abort(i){let e=this.pending;this.pending=null,this.worker?.terminate(),this.worker=null,this.restarts++,e&&(clearTimeout(e.timer),e.reject(new B(i)))}};var De=[`basic`,`intermediate`,`advanced`];var o=(t,i)=>({pt:t,en:i});var de=t=>t.solution.map(i=>i.sql).join(`
`);var Ue=(t,i)=>t.solution.map(e=>`-- ${i(e.note)}
${e.sql}`).join(`
`);var ce=[{id:`select-all`,level:`basic`,title:o(`Todas as colunas`,`Every column`),description:o(`SELECT * devolve todas as colunas; LIMIT restringe a quantidade de linhas.`,`SELECT * returns every column; LIMIT caps the number of rows.`),sql:`SELECT *
FROM customers
LIMIT 10;`},{id:`where`,level:`basic`,title:o(`Filtro com WHERE`,`Filtering with WHERE`),description:o(`Seleciona colunas específicas e filtra linhas por uma condição.`,`Selects specific columns and filters rows by a condition.`),sql:`SELECT name, city
FROM customers
WHERE state = 'RJ';`},{id:`order-limit`,level:`basic`,title:o(`Ordenação e limite`,`Sorting and limit`),description:o(`ORDER BY ... DESC com LIMIT responde "quais são os N maiores".`,`ORDER BY ... DESC with LIMIT answers "which are the top N".`),sql:`SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 5;`},{id:`like`,level:`basic`,title:o(`Busca por padrão (LIKE)`,`Pattern search (LIKE)`),description:o(`% casa qualquer sequência de caracteres. No SQLite, LIKE ignora maiúsculas/minúsculas em ASCII.`,`% matches any sequence. In SQLite, LIKE is case-insensitive for ASCII.`),sql:`SELECT name, price
FROM products
WHERE name LIKE 'Livro%';`},{id:`in-between`,level:`basic`,title:o(`IN e BETWEEN`,`IN and BETWEEN`),description:o(`IN testa pertencimento a uma lista; BETWEEN é um intervalo fechado.`,`IN tests membership in a list; BETWEEN is a closed range.`),sql:`SELECT id, order_date, status
FROM orders
WHERE status IN ('pending', 'paid')
  AND order_date BETWEEN '2025-10-01' AND '2025-10-31';`},{id:`distinct`,level:`basic`,title:o(`Valores distintos`,`Distinct values`),description:o(`DISTINCT remove linhas repetidas do resultado.`,`DISTINCT removes duplicate rows from the result.`),sql:`SELECT DISTINCT city, state
FROM customers
ORDER BY state, city;`},{id:`aggregates`,level:`basic`,title:o(`Funções de agregação`,`Aggregate functions`),description:o(`COUNT, MIN, MAX, AVG e SUM resumem várias linhas em uma.`,`COUNT, MIN, MAX, AVG and SUM collapse many rows into one.`),sql:`SELECT COUNT(*)            AS products,
       MIN(price)          AS cheapest,
       MAX(price)          AS most_expensive,
       ROUND(AVG(price), 2) AS average
FROM products;`},{id:`null`,level:`basic`,title:o(`Tratando NULL`,`Handling NULL`),description:o(`NULL não é igual a nada (nem a NULL): use IS NULL. COALESCE troca NULL por um valor padrão.`,`NULL equals nothing (not even NULL): use IS NULL. COALESCE replaces NULL with a default.`),sql:`SELECT name, COALESCE(parent_id, '(raiz)') AS parent
FROM categories
WHERE parent_id IS NULL OR parent_id = 1;`},{id:`inner-join`,level:`intermediate`,title:o(`INNER JOIN`,`INNER JOIN`),description:o(`Combina pedidos com os clientes pela chave estrangeira customer_id.`,`Combines orders with customers through the customer_id foreign key.`),sql:`SELECT o.id, o.order_date, c.name, o.status
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.id DESC
LIMIT 10;`},{id:`left-join`,level:`intermediate`,title:o(`LEFT JOIN e contagem`,`LEFT JOIN and counting`),description:o(`LEFT JOIN mantém clientes sem pedidos; COUNT(o.id) conta só as linhas que casaram.`,`LEFT JOIN keeps customers without orders; COUNT(o.id) counts only matched rows.`),sql:`SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY orders ASC, c.name
LIMIT 10;`},{id:`group-having`,level:`intermediate`,title:o(`GROUP BY e HAVING`,`GROUP BY and HAVING`),description:o(`WHERE filtra linhas antes de agrupar; HAVING filtra os grupos depois.`,`WHERE filters rows before grouping; HAVING filters groups afterwards.`),sql:`SELECT state, COUNT(*) AS customers
FROM customers
GROUP BY state
HAVING COUNT(*) >= 3
ORDER BY customers DESC;`},{id:`order-total`,level:`intermediate`,title:o(`Total de cada pedido`,`Total per order`),description:o(`Junta três tabelas e soma quantidade × preço praticado.`,`Joins three tables and sums quantity × charged price.`),sql:`SELECT o.id, c.name,
       ROUND(SUM(i.quantity * i.unit_price), 2) AS total
FROM orders o
JOIN customers   c ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id
ORDER BY total DESC
LIMIT 10;`},{id:`subquery`,level:`intermediate`,title:o(`Subconsulta`,`Subquery`),description:o(`Produtos mais caros que a média, calculada por uma subconsulta escalar.`,`Products pricier than the average, computed by a scalar subquery.`),sql:`SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price;`},{id:`case`,level:`intermediate`,title:o(`CASE WHEN`,`CASE WHEN`),description:o(`Classifica valores em faixas, como um if/else dentro da consulta.`,`Buckets values into bands, like an if/else inside the query.`),sql:`SELECT CASE
         WHEN price < 100  THEN '1. at\xE9 100'
         WHEN price < 1000 THEN '2. 100 a 999'
         ELSE                    '3. 1000+'
       END AS band,
       COUNT(*) AS products
FROM products
GROUP BY band
ORDER BY band;`},{id:`dates`,level:`intermediate`,title:o(`Datas por mês`,`Dates by month`),description:o(`SQLite guarda datas como texto ISO; strftime extrai partes delas.`,`SQLite stores dates as ISO text; strftime extracts their parts.`),sql:`SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders
FROM orders
GROUP BY month
ORDER BY month;`},{id:`fk-error`,level:`intermediate`,title:o(`Integridade referencial`,`Referential integrity`),description:o(`Com PRAGMA foreign_keys ativo, inserir um pedido de um cliente inexistente falha.`,`With PRAGMA foreign_keys on, inserting an order for a missing customer fails.`),sql:`-- Deve falhar: n\xE3o existe cliente 999
INSERT INTO orders (customer_id, order_date, status)
VALUES (999, '2025-12-31', 'pending');`},{id:`cte`,level:`advanced`,title:o(`CTE (WITH)`,`CTE (WITH)`),description:o(`Uma CTE dá nome a um resultado intermediário e deixa a consulta legível.`,`A CTE names an intermediate result and keeps the query readable.`),sql:`WITH spent AS (
  SELECT o.customer_id, SUM(p.amount) AS total
  FROM payments p
  JOIN orders o ON o.id = p.order_id
  WHERE p.status = 'approved'
  GROUP BY o.customer_id
)
SELECT c.name, ROUND(s.total, 2) AS total
FROM spent s
JOIN customers c ON c.id = s.customer_id
WHERE s.total > (SELECT AVG(total) FROM spent)
ORDER BY s.total DESC;`},{id:`row-number`,level:`advanced`,title:o(`Função de janela: ROW_NUMBER`,`Window function: ROW_NUMBER`),description:o(`Numera as linhas dentro de cada partição sem agrupar o resultado.`,`Numbers rows inside each partition without collapsing the result.`),sql:`SELECT c.name AS category, p.name, p.price,
       ROW_NUMBER() OVER (PARTITION BY p.category_id ORDER BY p.price DESC) AS position
FROM products p
JOIN categories c ON c.id = p.category_id
ORDER BY category, position;`},{id:`running-total`,level:`advanced`,title:o(`Total acumulado`,`Running total`),description:o(`SUM() OVER (ORDER BY ...) acumula o faturamento mês a mês.`,`SUM() OVER (ORDER BY ...) accumulates revenue month by month.`),sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue
  FROM payments
  WHERE status = 'approved'
  GROUP BY month
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS cumulative
FROM monthly
ORDER BY month;`},{id:`recursive`,level:`advanced`,title:o(`CTE recursiva`,`Recursive CTE`),description:o(`Percorre a hierarquia de categorias (auto-relacionamento por parent_id).`,`Walks the category hierarchy (self-reference through parent_id).`),sql:`WITH RECURSIVE tree(id, name, depth, path) AS (
  SELECT id, name, 0, name FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, t.depth + 1, t.path || ' > ' || c.name
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)
SELECT depth, path FROM tree ORDER BY path;`},{id:`explain`,level:`advanced`,title:o(`Plano de execução`,`Query plan`),description:o(`EXPLAIN QUERY PLAN mostra se o SQLite usa um índice (SEARCH) ou varre a tabela (SCAN).`,`EXPLAIN QUERY PLAN shows whether SQLite uses an index (SEARCH) or scans the table (SCAN).`),sql:`EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;`},{id:`view`,level:`advanced`,title:o(`VIEW`,`VIEW`),description:o(`Uma view guarda a consulta, não os dados; é recalculada a cada SELECT. O explorador lista só tabelas.`,`A view stores the query, not the data; it is recomputed on every SELECT. The explorer lists tables only.`),sql:`CREATE VIEW IF NOT EXISTS order_totals AS
SELECT order_id, ROUND(SUM(quantity * unit_price), 2) AS total
FROM order_items GROUP BY order_id;

SELECT * FROM order_totals ORDER BY total DESC LIMIT 5;`},{id:`upsert`,level:`advanced`,title:o(`Transação e UPSERT`,`Transaction and UPSERT`),description:o(`INSERT ... ON CONFLICT atualiza a linha existente; a transação aplica tudo ou nada.`,`INSERT ... ON CONFLICT updates the existing row; the transaction applies all or nothing.`),sql:`BEGIN;
INSERT INTO inventory (product_id, quantity, warehouse, updated_at)
VALUES (1, 5, 'CD-Sul', '2025-12-31')
ON CONFLICT(product_id) DO UPDATE
  SET quantity = quantity + excluded.quantity,
      updated_at = excluded.updated_at;
COMMIT;

SELECT * FROM inventory WHERE product_id = 1;`},{id:`endless`,level:`advanced`,title:o(`Consulta sem fim (cancelamento)`,`Endless query (cancellation)`),description:o(`Uma CTE recursiva sem condição de parada. O laboratório interrompe a execução após 5 s (ou ao clicar em Cancelar) encerrando o worker, e o banco volta ao estado inicial.`,`A recursive CTE with no stop condition. The lab stops it after 5 s (or when you click Cancel) by terminating the worker, and the database returns to its initial state.`),sql:`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n)
SELECT COUNT(*) FROM n;`}];var $=[{id:`sp-customers`,level:`basic`,title:o(`Clientes de São Paulo (estado)`,`Customers from São Paulo state`),statement:o(`Liste nome e cidade dos clientes do estado SP, em ordem alfabética de nome.`,`List the name and city of customers in the SP state, sorted alphabetically by name.`),hint:o(`Filtre pela coluna state e use ORDER BY name.`,`Filter on the state column and use ORDER BY name.`),ordered:!0,solution:[{note:o(`Só as duas colunas pedidas`,`Only the two requested columns`),sql:`SELECT name, city
FROM customers`},{note:o(`O estado é uma sigla de texto`,`The state is a text abbreviation`),sql:`WHERE state = 'SP'`},{note:o(`A ordem faz parte da resposta`,`The order is part of the answer`),sql:`ORDER BY name;`}]},{id:`inactive`,level:`basic`,title:o(`Produtos inativos`,`Inactive products`),statement:o(`Mostre nome e preço dos produtos inativos (active = 0).`,`Show the name and price of inactive products (active = 0).`),hint:o(`active é 0 ou 1 (SQLite não tem tipo booleano).`,`active is 0 or 1 (SQLite has no boolean type).`),ordered:!1,solution:[{note:o(`Booleano representado como inteiro`,`Boolean stored as an integer`),sql:`SELECT name, price
FROM products
WHERE active = 0;`}]},{id:`status-count`,level:`basic`,title:o(`Pedidos por status`,`Orders per status`),statement:o(`Para cada status de pedido, mostre o status e a quantidade de pedidos.`,`For each order status, show the status and the number of orders.`),hint:o(`GROUP BY status com COUNT(*).`,`GROUP BY status with COUNT(*).`),ordered:!1,solution:[{note:o(`Uma linha por grupo`,`One row per group`),sql:`SELECT status, COUNT(*) AS orders
FROM orders`},{note:o(`Agrupa pelo status`,`Groups by status`),sql:`GROUP BY status;`}]},{id:`top5`,level:`basic`,title:o(`Os 5 produtos mais caros`,`The 5 most expensive products`),statement:o(`Liste nome e preço dos 5 produtos mais caros, do mais caro para o mais barato.`,`List the name and price of the 5 most expensive products, from most to least expensive.`),hint:o(`ORDER BY price DESC e LIMIT 5.`,`ORDER BY price DESC and LIMIT 5.`),ordered:!0,solution:[{note:o(`Ordena do maior para o menor`,`Sorts from highest to lowest`),sql:`SELECT name, price
FROM products
ORDER BY price DESC`},{note:o(`Mantém só os cinco primeiros`,`Keeps only the first five`),sql:`LIMIT 5;`}]},{id:`december`,level:`basic`,title:o(`Pedidos de dezembro`,`December orders`),statement:o(`Liste id e data dos pedidos feitos em dezembro de 2025, por id crescente.`,`List the id and date of the orders placed in December 2025, by ascending id.`),hint:o(`Datas ISO podem ser comparadas como texto: BETWEEN '2025-12-01' AND '2025-12-31'.`,`ISO dates compare correctly as text: BETWEEN '2025-12-01' AND '2025-12-31'.`),ordered:!0,solution:[{note:o(`Texto ISO 8601 ordena como data`,`ISO 8601 text sorts like a date`),sql:`SELECT id, order_date
FROM orders
WHERE order_date BETWEEN '2025-12-01' AND '2025-12-31'`},{note:o(`Ordem pedida no enunciado`,`Order requested in the statement`),sql:`ORDER BY id;`}]},{id:`no-orders`,level:`intermediate`,title:o(`Clientes que nunca compraram`,`Customers who never ordered`),statement:o(`Liste o nome dos clientes que não têm nenhum pedido.`,`List the names of customers who have no orders at all.`),hint:o(`LEFT JOIN orders e filtre onde o lado do pedido ficou NULL (ou use NOT EXISTS).`,`LEFT JOIN orders and keep rows where the order side is NULL (or use NOT EXISTS).`),ordered:!1,solution:[{note:o(`LEFT JOIN preserva clientes sem pedido`,`LEFT JOIN keeps customers without orders`),sql:`SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id`},{note:o(`Sem correspondência, as colunas de orders vêm NULL`,`Without a match, the orders columns are NULL`),sql:`WHERE o.id IS NULL;`}]},{id:`category-revenue`,level:`intermediate`,title:o(`Faturamento por categoria`,`Revenue per category`),statement:o(`Considerando só pedidos com status delivered, mostre o nome da categoria e o faturamento (soma de quantity × unit_price, arredondada a 2 casas), do maior para o menor.`,`Considering only orders with status delivered, show the category name and the revenue (sum of quantity × unit_price, rounded to 2 decimals), from highest to lowest.`),hint:o(`Junte order_items → orders (status) e order_items → products → categories.`,`Join order_items → orders (status) and order_items → products → categories.`),ordered:!0,solution:[{note:o(`Receita = quantidade × preço praticado no pedido`,`Revenue = quantity × price charged in the order`),sql:`SELECT c.name, ROUND(SUM(i.quantity * i.unit_price), 2) AS revenue
FROM order_items i`},{note:o(`O status está no pedido; a categoria, no produto`,`Status lives on the order; category on the product`),sql:`JOIN orders o     ON o.id = i.order_id
JOIN products p   ON p.id = i.product_id
JOIN categories c ON c.id = p.category_id`},{note:o(`Filtra antes de agrupar`,`Filters before grouping`),sql:`WHERE o.status = 'delivered'
GROUP BY c.id`},{note:o(`Maior faturamento primeiro`,`Highest revenue first`),sql:`ORDER BY revenue DESC;`}]},{id:`never-sold`,level:`intermediate`,title:o(`Produtos nunca vendidos`,`Products never sold`),statement:o(`Liste o nome dos produtos que não aparecem em nenhum item de pedido.`,`List the names of products that do not appear in any order item.`),hint:o(`NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).`,`NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).`),ordered:!1,solution:[{note:o(`Antijunção com NOT EXISTS (para assim que acha um item)`,`Anti-join with NOT EXISTS (stops at the first match)`),sql:`SELECT p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items i WHERE i.product_id = p.id
);`}]},{id:`avg-ticket`,level:`intermediate`,title:o(`Ticket médio por método`,`Average ticket per method`),statement:o(`Para pagamentos aprovados, mostre o método e o valor médio (arredondado a 2 casas).`,`For approved payments, show the method and the average amount (rounded to 2 decimals).`),hint:o(`WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2).`,`WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2).`),ordered:!1,solution:[{note:o(`Só pagamentos que de fato entraram`,`Only payments that actually went through`),sql:`SELECT method, ROUND(AVG(amount), 2) AS avg_ticket
FROM payments
WHERE status = 'approved'`},{note:o(`Uma média por método`,`One average per method`),sql:`GROUP BY method;`}]},{id:`loyal`,level:`intermediate`,title:o(`Clientes frequentes`,`Frequent customers`),statement:o(`Mostre nome e número de pedidos dos clientes com mais de 5 pedidos não cancelados.`,`Show the name and order count of customers with more than 5 non-cancelled orders.`),hint:o(`Filtre os cancelados no WHERE e a contagem no HAVING.`,`Filter cancelled orders in WHERE and the count in HAVING.`),ordered:!1,solution:[{note:o(`Exclui cancelados antes de contar`,`Excludes cancelled orders before counting`),sql:`SELECT c.name, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status <> 'cancelled'`},{note:o(`HAVING filtra o grupo já agregado`,`HAVING filters the aggregated group`),sql:`GROUP BY c.id
HAVING COUNT(*) > 5;`}]},{id:`top-spenders`,level:`advanced`,title:o(`Top 3 clientes por gasto`,`Top 3 customers by spend`),statement:o(`Mostre nome e total pago (pagamentos aprovados, arredondado a 2 casas) dos 3 clientes que mais gastaram, do maior para o menor.`,`Show the name and total paid (approved payments, rounded to 2 decimals) of the 3 customers who spent the most, highest first.`),hint:o(`payments → orders → customers; some, ordene e limite.`,`payments → orders → customers; sum, sort and limit.`),ordered:!0,solution:[{note:o(`O pagamento chega ao cliente pelo pedido`,`A payment reaches the customer through the order`),sql:`SELECT c.name, ROUND(SUM(p.amount), 2) AS spent
FROM payments p
JOIN orders o    ON o.id = p.order_id
JOIN customers c ON c.id = o.customer_id`},{note:o(`Recusados e estornados não contam`,`Refused and refunded payments do not count`),sql:`WHERE p.status = 'approved'
GROUP BY c.id`},{note:o(`Ranking e corte`,`Ranking and cut-off`),sql:`ORDER BY spent DESC
LIMIT 3;`}]},{id:`best-seller`,level:`advanced`,title:o(`Campeão de vendas por categoria`,`Best seller per category`),statement:o(`Para cada categoria, mostre o nome da categoria, o produto com mais unidades vendidas (todos os pedidos) e essas unidades. Em caso de empate, mostre todos os empatados.`,`For each category, show the category name, the product with the most units sold (all orders) and those units. On a tie, show every tied product.`),hint:o(`Some as unidades por produto numa CTE e use RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC).`,`Sum units per product in a CTE and use RANK() OVER (PARTITION BY category ORDER BY units DESC).`),ordered:!1,solution:[{note:o(`Unidades vendidas por produto`,`Units sold per product`),sql:`WITH sold AS (
  SELECT p.category_id, p.name, SUM(i.quantity) AS units
  FROM order_items i
  JOIN products p ON p.id = i.product_id
  GROUP BY p.id
),`},{note:o(`RANK repete a posição em empates (ROW_NUMBER escolheria só um)`,`RANK repeats the position on ties (ROW_NUMBER would keep just one)`),sql:`ranked AS (
  SELECT *, RANK() OVER (PARTITION BY category_id ORDER BY units DESC) AS pos
  FROM sold
)`},{note:o(`Fica só o primeiro de cada categoria`,`Keeps only the first of each category`),sql:`SELECT c.name AS category, r.name, r.units
FROM ranked r
JOIN categories c ON c.id = r.category_id
WHERE r.pos = 1;`}]},{id:`mom`,level:`advanced`,title:o(`Variação mês a mês`,`Month-over-month change`),statement:o(`Com pagamentos aprovados agrupados pelo mês de paid_at (formato YYYY-MM), mostre: mês, faturamento do mês e faturamento do mês anterior (NULL no primeiro), ambos arredondados a 2 casas, em ordem de mês.`,`With approved payments grouped by the paid_at month (YYYY-MM), show: month, that month's revenue and the previous month's revenue (NULL for the first), both rounded to 2 decimals, ordered by month.`),hint:o(`Agregue numa CTE e use LAG(revenue) OVER (ORDER BY month).`,`Aggregate in a CTE and use LAG(revenue) OVER (ORDER BY month).`),ordered:!0,solution:[{note:o(`Faturamento mensal`,`Monthly revenue`),sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue
  FROM payments
  WHERE status = 'approved'
  GROUP BY month
)`},{note:o(`LAG lê a linha anterior da janela ordenada`,`LAG reads the previous row of the ordered window`),sql:`SELECT month,
       ROUND(revenue, 2),
       ROUND(LAG(revenue) OVER (ORDER BY month), 2)
FROM monthly
ORDER BY month;`}]},{id:`category-path`,level:`advanced`,title:o(`Caminho das categorias`,`Category paths`),statement:o(`Para cada categoria, mostre o nome e o caminho desde a raiz no formato 'Pai > Filha' (raízes mostram só o próprio nome).`,`For each category, show the name and the path from the root as 'Parent > Child' (roots show just their own name).`),hint:o(`CTE recursiva: comece pelas raízes (parent_id IS NULL) e concatene com ||.`,`Recursive CTE: start from the roots (parent_id IS NULL) and concatenate with ||.`),ordered:!1,solution:[{note:o(`Caso base: categorias sem pai`,`Base case: categories without a parent`),sql:`WITH RECURSIVE tree(id, name, path) AS (
  SELECT id, name, name FROM categories WHERE parent_id IS NULL
  UNION ALL`},{note:o(`Passo recursivo: filhos de quem já está na árvore`,`Recursive step: children of rows already in the tree`),sql:`  SELECT c.id, c.name, t.path || ' > ' || c.name
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)`},{note:o(`Resultado final`,`Final result`),sql:`SELECT name, path FROM tree;`}]},{id:`retry-payment`,level:`advanced`,title:o(`Pagamento recusado e depois aprovado`,`Refused, then approved payment`),statement:o(`Liste id do pedido e nome do cliente dos pedidos que tiveram ao menos um pagamento recusado e ao menos um aprovado, por id crescente.`,`List the order id and customer name of orders that had at least one refused and at least one approved payment, by ascending id.`),hint:o(`Agregação condicional: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0.`,`Conditional aggregation: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0.`),ordered:!0,solution:[{note:o(`Um grupo por pedido, com todos os seus pagamentos`,`One group per order with all its payments`),sql:`SELECT o.id, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN payments p  ON p.order_id = o.id
GROUP BY o.id`},{note:o(`Em SQLite uma comparação vale 1 ou 0, então SUM conta as ocorrências`,`In SQLite a comparison yields 1 or 0, so SUM counts occurrences`),sql:`HAVING SUM(p.status = 'refused') > 0
   AND SUM(p.status = 'approved') > 0
ORDER BY o.id;`}]},{id:`root-share`,level:`advanced`,title:o(`Participação das categorias raiz`,`Share of root categories`),statement:o(`Agrupe todo o faturamento dos itens (quantity × unit_price, todos os pedidos exceto cancelados) pela categoria raiz (subcategorias contam para a categoria pai). Mostre nome da raiz, faturamento e percentual do total, ambos com 2 casas, do maior para o menor.`,`Group all item revenue (quantity × unit_price, every order except cancelled ones) by root category (subcategories count towards their parent). Show the root name, revenue and percentage of the total, both with 2 decimals, highest first.`),hint:o(`COALESCE(parent_id, id) dá a raiz (a hierarquia tem 2 níveis); SUM(...) OVER () dá o total geral.`,`COALESCE(parent_id, id) gives the root (the hierarchy is 2 levels deep); SUM(...) OVER () gives the grand total.`),ordered:!0,solution:[{note:o(`A raiz é o pai, ou a própria categoria se ela não tiver pai`,`The root is the parent, or the category itself if it has none`),sql:`WITH rev AS (
  SELECT COALESCE(c.parent_id, c.id) AS root_id,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM order_items i
  JOIN orders o     ON o.id = i.order_id
  JOIN products p   ON p.id = i.product_id
  JOIN categories c ON c.id = p.category_id`},{note:o(`Cancelados ficam de fora`,`Cancelled orders are excluded`),sql:`  WHERE o.status <> 'cancelled'
  GROUP BY root_id
)`},{note:o(`Janela vazia OVER () soma todas as linhas do resultado`,`An empty OVER () window sums every row of the result`),sql:`SELECT r.name, ROUND(revenue, 2) AS revenue,
       ROUND(100.0 * revenue / SUM(revenue) OVER (), 2) AS pct
FROM rev
JOIN categories r ON r.id = rev.root_id
ORDER BY revenue DESC;`}]}];var Fe={"sql-editor":{file:`src/app/engineering-playground/labs/sql-playground/sql-editor.component.ts`,code:`/**
 * Editor com destaque de sintaxe sem bibliotecas: um <textarea> real (acess\xEDvel, com desfazer,
 * sele\xE7\xE3o e teclado m\xF3vel nativos) com texto transparente, sobreposto a um <pre> com os tokens
 * coloridos. Os dois ficam na mesma c\xE9lula de grid e crescem juntos, ent\xE3o rolam juntos sem
 * sincroniza\xE7\xE3o manual de scroll.
 */
@Component({
  selector: 'app-sql-editor',
  template: \`
    <div class="se-frame">
      <ol class="se-gutter" aria-hidden="true">
        @for (n of lineNumbers(); track n) {
          <li>{{ n }}</li>
        }
      </ol>
      <div class="se-stack">
        <pre class="se-code" aria-hidden="true"><code>@for (tk of tokens(); track $index) {<span [class]="'tk-' + tk.kind">{{ tk.text }}</span>}{{ '\\n' }}</code></pre>
        <textarea
          [id]="inputId()"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          (keydown)="onKey($event)"
          [attr.aria-describedby]="describedBy()"
          [rows]="lineNumbers().length"
          [style.min-width.ch]="longest() + 2"
          [maxLength]="maxLength()"
          wrap="off"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
        ></textarea>
      </div>
    </div>
  \`,
  styles: \`
    :host{display:block}
    .se-frame{display:flex;max-height:24rem;overflow:auto;border:1px solid var(--border-strong);border-radius:var(--radius);background:#0f1320;color:#e2e8f0;font:.88rem/1.6 var(--font-mono)}
    .se-frame:focus-within{outline:3px solid var(--accent);outline-offset:2px}
    .se-gutter{position:sticky;left:0;z-index:1;margin:0;padding:12px 8px 12px 12px;list-style:none;background:#0b0f1a;color:#7c8799;text-align:right;user-select:none}
    .se-stack{display:grid;flex:1}
    .se-code,textarea{grid-area:1/1;margin:0;padding:12px 14px;border:0;font:inherit;white-space:pre;tab-size:2;overflow:hidden}
    .se-code{pointer-events:none}
    textarea{display:block;width:100%;min-height:9.6em;resize:none;background:transparent;color:transparent;caret-color:#fff;outline:none}
    textarea::selection{background:rgba(147,197,253,.35);color:transparent}
    .tk-comment{color:#9aa5b8;font-style:italic}
    .tk-string{color:#a7f3d0}
    .tk-number{color:#fcd34d}
    .tk-keyword{color:#c4b5fd}
    .tk-type{color:#7dd3fc}
    .tk-function{color:#f9a8d4}
    :host-context(html[data-contrast='high']) .se-frame{background:#000;color:#fff}
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SqlEditorComponent {
  readonly value = model.required<string>();
  readonly inputId = input.required<string>();
  readonly describedBy = input<string | null>(null);
  readonly maxLength = input(20000);
  /** Ctrl/\u2318 + Enter */
  readonly run = output<void>();

  readonly tokens = computed(() => highlightSql(this.value()));
  readonly lineNumbers = computed(() => Array.from({ length: Math.max(6, this.value().split('\\n').length) }, (_, i) => i + 1));
  readonly longest = computed(() => Math.max(0, ...this.value().split('\\n').map((l) => l.length)));

  onKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.run.emit();
    }
  }
}`},"sql-run":{file:`src/app/engineering-playground/labs/sql-playground/sql-playground.component.ts`,code:`async run(): Promise<void> {
  const sql = this.editor().trim();
  if (!this.ready()) return;
  if (!sql) {
    this.notice.set({ kind: 'error', text: (tx) => tx.emptySql });
    return;
  }
  this.notice.set(null);
  const res = await this.send({ type: 'exec', sql });
  this.addHistory(sql, res?.type === 'result');
  if (!res) return;
  if (res.type === 'result') {
    this.outcome.set(res.outcome);
    this.schema.set(res.schema);
    this.sqlError.set(null);
  } else if (res.type === 'error') {
    this.outcome.set(null);
    this.sqlError.set(res.message);
    // Instru\xE7\xF5es anteriores ao erro podem ter alterado o esquema: rel\xEA sem recriar o banco
    const again = await this.client.request({ type: 'init' }).catch(() => null);
    if (again?.type === 'ready') this.schema.set(again.schema);
  }
  this.phase.set('ready');
}`},client:{file:`src/app/engineering-playground/labs/sql-playground/sql.client.ts`,code:`/**
 * Cliente do worker: uma requisi\xE7\xE3o por vez, com prazo. Uma consulta s\xEDncrona dentro do worker
 * n\xE3o pode ser interrompida por mensagem, ent\xE3o cancelar (ou estourar o prazo) significa
 * terminate() + criar um worker novo \u2014 o banco em mem\xF3ria volta ao estado inicial.
 */
export class SqlClient {
  private worker: Worker | null = null;
  private pending: Pending | null = null;
  private nextId = 1;
  /** Quantas vezes o worker foi recriado (cancelamentos e prazos estourados) */
  restarts = 0;

  constructor(private readonly factory: () => Worker = () => new Worker(new URL('./sql.worker', import.meta.url), { type: 'module' })) {}

  get busy(): boolean {
    return this.pending !== null;
  }

  request(body: SqlRequestBody, timeoutMs = QUERY_TIMEOUT_MS): Promise<SqlResponse> {
    if (this.pending) this.abort('cancelled');
    const worker = this.ensure();
    if (!worker) return Promise.reject(new SqlClientError('unsupported'));
    const id = this.nextId++;
    return new Promise<SqlResponse>((resolve, reject) => {
      const timer = setTimeout(() => this.abort('timeout'), timeoutMs);
      this.pending = { id, resolve, reject, timer };
      worker.postMessage({ ...body, id });
    });
  }

  /** Interrompe a requisi\xE7\xE3o em andamento recriando o worker */
  cancel(): void {
    if (this.pending) this.abort('cancelled');
  }

  dispose(): void {
    this.cancel();
    this.worker?.terminate();
    this.worker = null;
  }

  private ensure(): Worker | null {
    if (this.worker) return this.worker;
    if (typeof Worker === 'undefined') return null;
    try {
      const w = this.factory();
      w.onmessage = ({ data }: MessageEvent<SqlResponse>) => this.receive(data);
      w.onerror = (e) => {
        e.preventDefault();
        this.abort('crashed');
      };
      this.worker = w;
      return w;
    } catch {
      return null;
    }
  }

  private receive(res: SqlResponse): void {
    const p = this.pending;
    if (!p || p.id !== res.id) return; // resposta de uma requisi\xE7\xE3o j\xE1 abandonada
    clearTimeout(p.timer);
    this.pending = null;
    p.resolve(res);
  }

  private abort(kind: ClientFailure): void {
    const p = this.pending;
    this.pending = null;
    this.worker?.terminate();
    this.worker = null;
    this.restarts++;
    if (p) {
      clearTimeout(p.timer);
      p.reject(new SqlClientError(kind));
    }
  }
}`},execute:{file:`src/app/engineering-playground/labs/sql-playground/sql.engine.ts`,code:`/**
 * Executa cada instru\xE7\xE3o do texto em sequ\xEAncia, lendo as linhas uma a uma: s\xF3 as primeiras
 * MAX_ROWS v\xE3o para a tela e a contagem para em ROW_SCAN_CAP, para que um SELECT enorme n\xE3o
 * esgote a mem\xF3ria. Uma consulta que nunca termina \xE9 interrompida de fora: o componente encerra
 * o worker (terminate) ap\xF3s o tempo limite e cria outro.
 */
export function execute(db: Database, sql: string, now: () => number = () => performance.now()): ExecOutcome {
  if (sql.length > MAX_SQL_LENGTH) throw new Error(\`SQL maior que \${MAX_SQL_LENGTH} caracteres\`);
  const start = now();
  const sets: ResultSet[] = [];
  let statements = 0;
  const totalChanges = () => Number(db.exec('SELECT total_changes()')[0].values[0][0]);
  const before = totalChanges();
  for (const stmt of db.iterateStatements(sql)) {
    statements++;
    try {
      const columns = stmt.getColumnNames();
      const rows: Cell[][] = [];
      let total = 0;
      while (total < ROW_SCAN_CAP && stmt.step()) {
        if (rows.length < MAX_ROWS) rows.push(stmt.get().map(cell));
        total++;
      }
      if (columns.length) sets.push({ columns, rows, total, truncated: total > rows.length });
    } finally {
      stmt.free();
    }
  }
  // total_changes() conta s\xF3 INSERT/UPDATE/DELETE (DDL n\xE3o altera o contador)
  return { sets, changes: totalChanges() - before, statements, ms: now() - start };
}`},compare:{file:`src/app/engineering-playground/labs/sql-playground/sql.engine.ts`,code:`export type Verdict = { ok: true } | { ok: false; reason: 'noResult' | 'columns' | 'rows' | 'values' | 'order'; expected?: number; got?: number };

/** Normaliza para compara\xE7\xE3o: n\xFAmeros com 2 casas (evita falsos negativos de ponto flutuante) */
const norm = (v: Cell): string => (typeof v === 'number' ? (Math.round(v * 100) / 100).toFixed(2) : v === null ? '\u2205' : \`s:\${v}\`);
const key = (row: Cell[]) => row.map(norm).join('\\u241f');

/**
 * Compara o \xFAltimo conjunto de resultados do usu\xE1rio com o da solu\xE7\xE3o. Nomes de colunas n\xE3o
 * importam (aliases livres); quantidade de colunas, linhas e valores sim. A ordem s\xF3 \xE9 exigida
 * quando o enunciado pede ORDER BY.
 */
export function compareResults(got: ResultSet | undefined, expected: ResultSet, ordered: boolean): Verdict {
  if (!got) return { ok: false, reason: 'noResult' };
  if (got.columns.length !== expected.columns.length) return { ok: false, reason: 'columns', expected: expected.columns.length, got: got.columns.length };
  if (got.total !== expected.total) return { ok: false, reason: 'rows', expected: expected.total, got: got.total };
  const a = got.rows.map(key);
  const b = expected.rows.map(key);
  const sorted = (xs: string[]) => [...xs].sort();
  if (sorted(a).join('\\n') !== sorted(b).join('\\n')) return { ok: false, reason: 'values' };
  if (ordered && a.join('\\n') !== b.join('\\n')) return { ok: false, reason: 'order' };
  return { ok: true };
}`},"sql-highlight":{file:`src/app/engineering-playground/labs/sql-playground/sql.highlight.ts`,code:`/**
 * Destaque de sintaxe SQL por express\xF5es regulares. Cobre o texto inteiro (inclusive strings
 * ainda n\xE3o fechadas enquanto o usu\xE1rio digita), ent\xE3o concatenar os tokens devolve o original.
 */
export function highlightSql(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === kind) prev.text += text;
    else tokens.push({ kind, text });
  };
  for (const m of code.matchAll(PATTERN)) {
    const index = m.index ?? 0;
    push('plain', code.slice(last, index));
    const [text, comment, str, quoted, num, word] = m;
    if (comment) push('comment', text);
    else if (str) push('string', text);
    else if (quoted) push('plain', text);
    else if (num) push('number', text);
    else if (word) {
      const w = word.toLowerCase();
      const next = code.slice(index + text.length).trimStart()[0];
      push(KEYWORDS.has(w) ? 'keyword' : TYPES.has(w) ? 'type' : FUNCTIONS.has(w) && next === '(' ? 'function' : 'plain', text);
    }
    last = index + text.length;
  }
  push('plain', code.slice(last));
  return tokens;
}`},schema:{file:`src/app/engineering-playground/labs/sql-playground/sql.seed.ts`,code:`export const SCHEMA_SQL = \`
PRAGMA foreign_keys = ON;

CREATE TABLE categories (
  id        INTEGER PRIMARY KEY,
  name      TEXT    NOT NULL UNIQUE,
  parent_id INTEGER REFERENCES categories(id)
);

CREATE TABLE customers (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  city       TEXT NOT NULL,
  state      TEXT NOT NULL,
  created_at TEXT NOT NULL            -- data ISO 8601 (YYYY-MM-DD)
);

CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  price       REAL    NOT NULL CHECK (price > 0),
  active      INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE inventory (
  product_id INTEGER PRIMARY KEY REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity >= 0),
  warehouse  TEXT    NOT NULL,
  updated_at TEXT    NOT NULL
);

CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date  TEXT    NOT NULL,
  status      TEXT    NOT NULL CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled'))
);

CREATE TABLE order_items (
  order_id   INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  unit_price REAL    NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payments (
  id       INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  method   TEXT    NOT NULL CHECK (method IN ('credit_card', 'pix', 'boleto')),
  amount   REAL    NOT NULL,
  status   TEXT    NOT NULL CHECK (status IN ('approved', 'refused', 'refunded')),
  paid_at  TEXT    NOT NULL
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_items_product   ON order_items(product_id);
CREATE INDEX idx_payments_order  ON payments(order_id);
\`;`},seed:{file:`src/app/engineering-playground/labs/sql-playground/sql.seed.ts`,code:"/**\n * Gera os INSERTs do banco a partir de uma semente fixa. Algumas lacunas são intencionais, para\n * que os exercícios façam sentido: clientes sem pedidos (LEFT JOIN), produtos nunca vendidos,\n * produtos sem linha de estoque, pedidos cancelados e pagamentos recusados.\n */\nexport function seedSql(seed = 2025): string {\n  const r = rng(seed);\n  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];\n  const out: string[] = ['BEGIN;'];\n\n  for (const [id, name, parent] of CATEGORIES) out.push(`INSERT INTO categories VALUES (${id}, ${q(name)}, ${parent ?? 'NULL'});`);\n\n  PRODUCTS.forEach(([name, cat, price, active], i) => out.push(`INSERT INTO products VALUES (${i + 1}, ${q(name)}, ${cat}, ${price}, ${active});`));\n\n  // Estoque: os produtos 18 e 40 ficam sem linha de estoque; alguns zerados\n  PRODUCTS.forEach((_, i) => {\n    const id = i + 1;\n    if (id === 18 || id === 40) return;\n    const qty = id % 9 === 0 ? 0 : Math.floor(r() * 120);\n    out.push(`INSERT INTO inventory VALUES (${id}, ${qty}, ${q(pick(WAREHOUSES))}, ${q(dateOf(300 + Math.floor(r() * 60)))});`);\n  });\n\n  const used = new Set<string>();\n  for (let id = 1; id <= CUSTOMER_COUNT; id++) {\n    let first: string;\n    let last: string;\n    do {\n      first = pick(FIRST);\n      last = pick(LAST);\n    } while (used.has(first + last));\n    used.add(first + last);\n    const [city, state] = pick(CITIES);\n    const email = `${first}.${last}`.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase() + '@example.com';\n    out.push(`INSERT INTO customers VALUES (${id}, ${q(`${first} ${last}`)}, ${q(email)}, ${q(city)}, ${q(state)}, ${q(dateOf(1 + Math.floor(r() * 120)))});`);\n  }\n\n  // Pedidos: clientes 27..30 nunca compram; produtos 34, 39 e 40 nunca são vendidos\n  const sellable = PRODUCTS.map((_, i) => i + 1).filter((id) => ![34, 39, 40].includes(id));\n  let paymentId = 1;\n  for (let id = 1; id <= ORDER_COUNT; id++) {\n    const customer = 1 + Math.floor(Math.pow(r(), 1.6) * 26);\n    const day = 121 + Math.floor((id / ORDER_COUNT) * 240) + Math.floor(r() * 4);\n    const roll = r();\n    const status = roll < 0.08 ? 'cancelled' : roll < 0.16 ? 'pending' : roll < 0.3 ? 'paid' : roll < 0.45 ? 'shipped' : 'delivered';\n    out.push(`INSERT INTO orders VALUES (${id}, ${customer}, ${q(dateOf(day))}, ${q(status)});`);\n\n    const lines = 1 + Math.floor(r() * 4);\n    const chosen = new Set<number>();\n    let total = 0;\n    while (chosen.size < lines) chosen.add(pick(sellable));\n    for (const pid of chosen) {\n      const qty = 1 + Math.floor(Math.pow(r(), 3) * 4);\n      // Preço praticado: o de tabela ou com 10% de desconto promocional\n      const unit = money(PRODUCTS[pid - 1][2] * (r() < 0.2 ? 0.9 : 1));\n      total += unit * qty;\n      out.push(`INSERT INTO order_items VALUES (${id}, ${pid}, ${qty}, ${unit});`);\n    }\n    total = money(total);\n\n    const method = pick(['credit_card', 'credit_card', 'pix', 'pix', 'boleto'] as const);\n    if (status === 'pending') {\n      if (r() < 0.4) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'refused', ${q(dateOf(day))});`);\n    } else if (status === 'cancelled') {\n      if (r() < 0.5) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'refunded', ${q(dateOf(day + 1))});`);\n    } else {\n      if (r() < 0.15) out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, 'credit_card', ${total}, 'refused', ${q(dateOf(day))});`);\n      out.push(`INSERT INTO payments VALUES (${paymentId++}, ${id}, ${q(method)}, ${total}, 'approved', ${q(dateOf(day + (method === 'boleto' ? 2 : 0)))});`);\n    }\n  }\n  out.push('COMMIT;');\n  return out.join('\\n');\n}"},worker:{file:`src/app/engineering-playground/labs/sql-playground/sql.worker.ts`,code:`/**
 * Worker do SQL Playground: carrega o SQLite (WebAssembly, servido pelo pr\xF3prio site) s\xF3 quando o
 * laborat\xF3rio \xE9 aberto e mant\xE9m o banco em mem\xF3ria. Uma c\xF3pia bin\xE1ria do banco intacto permite
 * restaurar o estado e validar desafios sem depender do que o usu\xE1rio alterou.
 */
let SQL: SqlJsStatic | null = null;
let pristine: Uint8Array | null = null;
let db: Database | null = null;

async function ensure(): Promise<{ SQL: SqlJsStatic; db: Database; pristine: Uint8Array }> {
  if (!SQL) {
    SQL = await initSqlJs({ locateFile: () => new URL('assets/sqljs/sql-wasm-browser.wasm', self.location.href).href });
    const seed = createDatabase(SQL);
    pristine = seed.export();
    seed.close();
  }
  db ??= new SQL.Database(pristine);
  db.exec('PRAGMA foreign_keys = ON;');
  return { SQL, db, pristine: pristine! };
}

function fresh(SQL: SqlJsStatic, bytes: Uint8Array): Database {
  const copy = new SQL.Database(bytes);
  copy.exec('PRAGMA foreign_keys = ON;');
  return copy;
}

async function handle(req: SqlRequest): Promise<SqlResponse> {
  const t0 = performance.now();
  const ctx = await ensure();
  switch (req.type) {
    case 'init':
      return { id: req.id, type: 'ready', schema: readSchema(ctx.db), ms: performance.now() - t0 };
    case 'reset':
      ctx.db.close();
      db = null;
      return { id: req.id, type: 'ready', schema: readSchema((await ensure()).db), ms: performance.now() - t0 };
    case 'exec': {
      try {
        const outcome = execute(ctx.db, req.sql);
        return { id: req.id, type: 'result', outcome, schema: readSchema(ctx.db) };
      } catch (e) {
        // Instru\xE7\xF5es anteriores ao erro j\xE1 foram aplicadas (como no sqlite3); o esquema pode ter mudado
        return { id: req.id, type: 'error', message: e instanceof Error ? e.message : String(e) };
      }
    }
    case 'preview': {
      const copy = fresh(ctx.SQL, ctx.pristine);
      try {
        return { id: req.id, type: 'preview', set: execute(copy, req.sql).sets.at(-1) ?? null };
      } finally {
        copy.close();
      }
    }
    case 'check': {
      const mine = fresh(ctx.SQL, ctx.pristine);
      const theirs = fresh(ctx.SQL, ctx.pristine);
      try {
        const expected = execute(theirs, req.solution).sets.at(-1) ?? null;
        const got = execute(mine, req.sql).sets.at(-1);
        if (!expected) throw new Error('solution without result');
        return { id: req.id, type: 'checked', verdict: compareResults(got, expected, req.ordered), expected };
      } finally {
        mine.close();
        theirs.close();
      }
    }
  }
}

addEventListener('message', ({ data }: MessageEvent<SqlRequest>) => {
  handle(data).then(
    (res) => postMessage(res),
    (e: unknown) => postMessage({ id: data.id, type: 'error', message: e instanceof Error ? e.message : String(e) } satisfies SqlResponse),
  );
});`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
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
}`}};var $e=(t,i)=>i.id;var rt=(t,i)=>i.at;function st(t,i){if(t&1){let e=CD();Ci(0,`button`,25),Xp(`click`,function(){hu(e);let a=AD();return gu(a.cancel())}),uw(1),qc()}if(t&2){AD();let e=Iw(0);Zv(),vh(e.cancel)}}function lt(t,i){if(t&1){let e=CD();Ci(0,`button`,26),Xp(`click`,function(){hu(e);let a=AD();return gu(a.run())}),uw(1),qc()}if(t&2){let e=AD(),n=Iw(0);Gp(`disabled`,!e.ready()),Zv(),vh(n.run)}}function dt(t,i){if(t&1&&(Ci(0,`p`,13),zp(1,`span`,27),uw(2),qc()),t&2){AD();let e=Iw(0);Zv(2),vh(e.loading)}}function ct(t,i){if(t&1&&(Ci(0,`p`,13),zp(1,`span`,27),uw(2),qc()),t&2){AD();let e=Iw(0);Zv(2),vh(e.running)}}function pt(t,i){if(t&1&&(Ci(0,`p`,14),uw(1),qc()),t&2){AD();let e=Iw(0);Zv(),vh(e.unsupported)}}function mt(t,i){if(t&1&&(Ci(0,`p`),uw(1),qc()),t&2){let e=i;AD();let n=Iw(0);uh(`lab-error`,e.kind===`error`)(`lab-ok`,e.kind===`ok`)(`lab-note`,e.kind===`info`),Zv(),vh(e.text(n))}}function ut(t,i){if(t&1){let e=CD();Ci(0,`button`,28),Xp(`click`,function(){hu(e);let a=AD();return gu(a.init())}),uw(1),qc()}if(t&2){AD();let e=Iw(0);Zv(),vh(e.retry)}}function ht(t,i){if(t&1&&(Ci(0,`p`,18)(1,`strong`),uw(2),qc(),uw(3),qc()),t&2){AD();let e=Iw(0);Zv(2),Yc(``,e.sqlError,`:`),Zv(),Yc(` `,i)}}function gt(t,i){if(t&1&&zp(0,`app-sql-result`,30),t&2){let e=i.$implicit,n=i.$index,a=AD();AD();let l=Iw(0);Gp(`set`,e)(`title`,l.resultTitle(n+1,a.sets.length))}}function Et(t,i){if(t&1&&(Ci(0,`p`,13),uw(1),qc()),t&2){AD(2);let e=Iw(0);Zv(),vh(e.noResultSet)}}function ft(t,i){if(t&1&&(Ci(0,`p`,29),uw(1),qc(),yD(2,gt,1,2,`app-sql-result`,30,gD,!1,Et,2,1,`p`,13)),t&2){let e=i,n=AD(),a=Iw(0);Zv(),Ih(` `,a.statements(e.statements),` · `,a.changes(e.changes),` · `,a.time(n.ms(e.ms)),` `),Zv(),vD(e.sets)}}function _t(t,i){if(t&1){let e=CD();Ci(0,`button`,31),Xp(`click`,function(){let a=hu(e).$implicit,l=AD();return gu(l.select(a))}),uw(1),qc()}if(t&2){let e=i.$implicit,n=AD(),a=Iw(0);uh(`lab-on`,n.tab()===e),Gp(`id`,`sql-tab-`+e),qp(`aria-selected`,n.tab()===e)(`tabindex`,n.tab()===e?0:-1),Zv(),Yc(` `,a.tabs[e],` `)}}function xt(t,i){if(t&1){let e=CD();Ci(0,`app-sql-schema`,32),Xp(`query`,function(a){hu(e);let l=AD();return gu(l.open(a))}),qc()}if(t&2){let e=AD();Gp(`tables`,e.schema())}}function yt(t,i){if(t&1){let e=CD();Ci(0,`li`)(1,`strong`),uw(2),qc(),Ci(3,`span`),uw(4),qc(),Ci(5,`button`,24),Xp(`click`,function(){let a=hu(e).$implicit,l=AD(3);return gu(l.open(a.sql))}),uw(6),Ci(7,`span`,34),uw(8),qc()()()}if(t&2){let e=i.$implicit,n=AD(3),a=Iw(0);Zv(2),vh(n.i18n.t(e.title)),Zv(2),vh(n.i18n.t(e.description)),Zv(2),vh(a.load),Zv(2),Yc(`: `,n.i18n.t(e.title))}}function St(t,i){if(t&1&&(Ci(0,`h3`,17),uw(1),qc(),Ci(2,`ul`,33),yD(3,yt,9,4,`li`,null,$e),qc()),t&2){let e=i.$implicit,n=AD(2),a=Iw(0);Zv(),vh(a.levels[e]),Zv(2),vD(n.examplesOf(e))}}function Ct(t,i){if(t&1&&yD(0,St,5,1,null,null,mD),t&2){let e=AD();vD(e.levels)}}function vt(t,i){if(t&1&&(Ci(0,`option`,47),uw(1),qc()),t&2){let e=i.$implicit;AD(2);let n=Iw(0),a=AD();Gp(`value`,e.id)(`selected`,e.id===n.id),Zv(),Eh(``,a.isSolved(e.id)?`✓ `:``,``,a.i18n.t(e.title))}}function bt(t,i){if(t&1&&(Ci(0,`optgroup`,37),yD(1,vt,2,4,`option`,47,$e),qc()),t&2){let e=i.$implicit,n=AD(2),a=Iw(0);Gp(`label`,a.levels[e]),Zv(),vD(n.challengesOf(e))}}function Ot(t,i){if(t&1&&(Ci(0,`span`,40),uw(1),qc()),t&2){AD(2);let e=Iw(0);Zv(),Yc(`✓ `,e.solved)}}function Tt(t,i){if(t&1&&(Ci(0,`p`),uw(1),qc()),t&2){let e=i;AD(2);let n=Iw(0);uh(`lab-ok`,e.ok)(`lab-error`,!e.ok),Zv(),vh(n.verdict(e))}}function qt(t,i){if(t&1&&(Ci(0,`p`,14)(1,`strong`),uw(2),qc(),uw(3),qc()),t&2){AD(2);let e=Iw(0);Zv(2),Yc(``,e.sqlError,`:`),Zv(),Yc(` `,i)}}function Nt(t,i){if(t&1&&zp(0,`app-sql-result`,30),t&2){AD(2);let e=Iw(0);Gp(`set`,i)(`title`,e.expected)}}function Rt(t,i){if(t&1&&(Ci(0,`span`),uw(1),qc()),t&2){let e=i.$implicit;ew(`tk-`+e.kind),Zv(),vh(e.text)}}function Lt(t,i){if(t&1){let e=CD();Nh(0),Ci(1,`p`,13),uw(2),qc(),Ci(3,`label`,35),uw(4),Ci(5,`select`,36),Xp(`change`,function(a){hu(e);let l=AD();return gu(l.selectChallenge(a.target.value))}),yD(6,bt,3,1,`optgroup`,37,mD),qc()(),Ci(8,`article`,38)(9,`h3`,17),uw(10),Ci(11,`span`,39),uw(12),qc(),fD(13,Ot,2,1,`span`,40),qc(),Ci(14,`p`),uw(15),qc(),Ci(16,`p`,13),uw(17),qc(),Ci(18,`button`,26),Xp(`click`,function(){hu(e);let a=AD();return gu(a.check())}),uw(19),qc(),Ci(20,`div`,41),fD(21,Tt,2,5,`p`,42),fD(22,qt,4,2,`p`,14),qc(),Ci(23,`details`,43)(24,`summary`),uw(25),qc(),Ci(26,`p`),uw(27),qc()(),Ci(28,`details`,44),Xp(`toggle`,function(a){hu(e);let l=AD();return gu(a.target.open&&!l.expected()&&l.showExpected())}),Ci(29,`summary`),uw(30),qc(),fD(31,Nt,1,2,`app-sql-result`,30),qc(),Ci(32,`details`,43)(33,`summary`),uw(34),qc(),Ci(35,`pre`,45)(36,`code`),yD(37,Rt,2,3,`span`,46,gD),qc()()()()}if(t&2){let e,n,a,l=AD(),E=Iw(0),S=Ew(l.challenge());Zv(2),vh(E.solvedCount(l.solved().length,l.challenges.length)),Zv(2),Yc(` `,E.tabs.challenges,` `),Zv(2),vD(l.levels),Zv(4),Yc(` `,l.i18n.t(S.title),` `),Zv(2),vh(E.levels[S.level]),Zv(),hD(l.isSolved(S.id)?13:-1),Zv(2),vh(l.i18n.t(S.statement)),Zv(2),Eh(``,S.ordered?E.orderMatters:E.orderFree,` `,E.challengeHelp),Zv(),Gp(`disabled`,!l.ready()),Zv(),vh(E.check),Zv(2),hD((e=l.verdict())?21:-1,e),Zv(),hD((n=l.checkError())?22:-1,n),Zv(3),vh(E.hint),Zv(2),vh(l.i18n.t(S.hint)),Zv(3),vh(E.expected),Zv(),hD((a=l.expected())?31:-1,a),Zv(3),vh(E.solution),Zv(3),vD(l.solutionTokens())}}function wt(t,i){if(t&1){let e=CD();Ci(0,`div`,48)(1,`p`)(2,`span`),uw(3),qc(),uw(4),qc(),Ci(5,`code`),uw(6),qc(),Ci(7,`button`,24),Xp(`click`,function(){let a=hu(e).$implicit,l=AD(2);return gu(l.open(a.sql))}),uw(8),qc()()}if(t&2){let e=i.$implicit,n=AD(2),a=Iw(0);Zv(2),ew(e.ok?`sq-ok`:`sq-bad`),Zv(),vh(e.ok?a.historyOk:a.historyFail),Zv(),Yc(` · `,n.time(e.at),` `),Zv(2),vh(e.sql),Zv(2),vh(a.historyRestore)}}function Mt(t,i){if(t&1&&(Ci(0,`p`,13),uw(1),qc()),t&2){AD(2);let e=Iw(0);Zv(),vh(e.historyEmpty)}}function It(t,i){if(t&1){let e=CD();Ci(0,`button`,24),Xp(`click`,function(){hu(e);let a=AD(2);return gu(a.clearHistory())}),uw(1),qc()}if(t&2){AD(2);let e=Iw(0);Zv(),vh(e.clearHistory)}}function kt(t,i){if(t&1&&(yD(0,wt,9,6,`div`,48,rt,!1,Mt,2,1,`p`,13),fD(3,It,2,1,`button`,49)),t&2){let e=AD();vD(e.history()),Zv(3),hD(e.history().length?3:-1)}}function Pt(t,i){if(t&1&&(Ci(0,`p`,14),uw(1),qc()),t&2){AD();let e=Iw(0);Zv(),vh(e.storageFailed)}}var W=`sql`;var Y=[`tables`,`examples`,`challenges`,`history`];var Be=30;var At=t=>I(t)&&typeof t.sql==`string`&&typeof t.ok==`boolean`&&typeof t.at==`number`;var Rn=(()=>{class t$1{constructor(){this.i18n=D(C),this.storage=D(h),this.client=new ee,this.t=v(G),this.guide=Le,this.snippets=Fe,this.tabs=Y,this.levels=De,this.examples=ce,this.challenges=$,this.maxLength=Me,this.code=[{id:`schema`,title:{pt:`Esquema do banco fictício`,en:`Fictional database schema`}},{id:`seed`,title:{pt:`Geração determinística dos dados`,en:`Deterministic data generation`}},{id:`worker`,title:{pt:`Web Worker com SQLite (WebAssembly)`,en:`Web Worker running SQLite (WebAssembly)`}},{id:`client`,title:{pt:`Cliente: prazo e cancelamento`,en:`Client: timeout and cancellation`}},{id:`execute`,title:{pt:`Execução com limite de linhas`,en:`Execution with row limits`}},{id:`compare`,title:{pt:`Validação dos desafios`,en:`Challenge validation`}},{id:`sql-highlight`,title:{pt:`Destaque de sintaxe SQL`,en:`SQL syntax highlighting`}},{id:`sql-editor`,title:{pt:`Editor sobreposto`,en:`Overlay editor`}}],this.tab=Go(this.storage.read(W,`tab`,d(Y),`tables`)),this.phase=Go(`loading`),this.busy=Fw(()=>this.phase()===`loading`||this.phase()===`running`),this.ready=Fw(()=>this.phase()===`ready`),this.notice=Go(null),this.storageFailed=Go(!1),this.editor=Go(this.storage.read(W,`editor`,g,le)),this.schema=Go([]),this.outcome=Go(null),this.sqlError=Go(null),this.history=Go(this.storage.read(W,`history`,S(At,30),[])),this.solved=Go(this.storage.read(W,`solved`,S(g,$.length),[])),this.challengeId=Go($[0].id),this.challenge=Fw(()=>$.find(n=>n.id===this.challengeId())??$[0]),this.verdict=Go(null),this.checkError=Go(null),this.expected=Go(null),this.solutionTokens=Fw(()=>b(Ue(this.challenge(),n=>this.i18n.t(n)))),D(Ce).onDestroy(()=>this.client.dispose()),xv(()=>{this.init()}),Fu(()=>this.persist(`editor`,this.editor()))}init(e){return M(this,null,function*(){if(typeof Worker>`u`){this.phase.set(`unsupported`);return}this.phase.set(`loading`);try{let n=yield this.client.request({type:`init`},Ae);if(n.type===`ready`){this.schema.set(n.schema),this.phase.set(`ready`);let a=t(n.ms);this.notice.set(e??{kind:`info`,text:l=>l.loaded(a)})}else this.fail()}catch(n){n instanceof B&&n.kind===`unsupported`?this.phase.set(`unsupported`):this.fail()}})}fail(){this.phase.set(`failed`),this.notice.set({kind:`error`,text:e=>e.loadError})}send(e){return M(this,null,function*(){this.phase.set(`running`);try{return yield this.client.request(e)}catch(n){let a=n instanceof B?n.kind:`crashed`;return a===`unsupported`?(this.phase.set(`unsupported`),null):(this.outcome.set(null),this.expected.set(null),yield this.init({kind:`error`,text:l=>l[a===`timeout`?`timeout`:a===`cancelled`?`cancelled`:`crashed`]}),null)}})}run(){return M(this,null,function*(){let e=this.editor().trim();if(!this.ready())return;if(!e){this.notice.set({kind:`error`,text:a=>a.emptySql});return}this.notice.set(null);let n=yield this.send({type:`exec`,sql:e});if(this.addHistory(e,n?.type===`result`),!!n){if(n.type===`result`)this.outcome.set(n.outcome),this.schema.set(n.schema),this.sqlError.set(null);else if(n.type===`error`){this.outcome.set(null),this.sqlError.set(n.message);let a=yield this.client.request({type:`init`}).catch(()=>null);a?.type===`ready`&&this.schema.set(a.schema)}this.phase.set(`ready`)}})}cancel(){this.client.cancel()}resetDb(){return M(this,null,function*(){if(!this.ready())return;let e=yield this.send({type:`reset`});e?.type===`ready`?(this.schema.set(e.schema),this.outcome.set(null),this.sqlError.set(null),this.notice.set({kind:`ok`,text:n=>n.restored}),this.phase.set(`ready`)):e&&this.phase.set(`ready`)})}selectChallenge(e){this.challengeId.set(e),this.verdict.set(null),this.checkError.set(null),this.expected.set(null)}check(){return M(this,null,function*(){let e=this.editor().trim();if(!this.ready())return;if(!e){this.checkError.set(null),this.notice.set({kind:`error`,text:l=>l.emptySql});return}let n=this.challenge();this.verdict.set(null),this.checkError.set(null);let a=yield this.send({type:`check`,sql:e,solution:de(n),ordered:n.ordered});a&&(a.type===`checked`?(this.verdict.set(a.verdict),a.verdict.ok&&!this.solved().includes(n.id)&&(this.solved.update(l=>[...l,n.id]),this.persist(`solved`,this.solved()))):a.type===`error`&&this.checkError.set(a.message),this.phase.set(`ready`))})}showExpected(){return M(this,null,function*(){if(!this.ready())return;let e=yield this.send({type:`preview`,sql:de(this.challenge())});e?.type===`preview`&&this.expected.set(e.set),e&&this.phase.set(`ready`)})}open(e){this.editor.set(e)}select(e){this.tab.set(e),this.persist(`tab`,e)}onTabKey(e){let n=Y.indexOf(this.tab()),a={ArrowRight:n+1,ArrowLeft:n-1,Home:0,End:Y.length-1}[e.key];if(a===void 0)return;e.preventDefault();let l=Y[(a+Y.length)%Y.length];this.select(l),e.currentTarget.querySelector(`#sql-tab-${l}`)?.focus()}addHistory(e,n){this.history.update(a=>[{sql:e,ok:n,at:Date.now()},...a.filter(l=>l.sql!==e)].slice(0,30)),this.persist(`history`,this.history())}clearHistory(){this.history.set([]),this.storage.remove(W,`history`)}clearData(){this.storage.clear(W),this.history.set([]),this.solved.set([]),this.editor.set(le)}persist(e,n){this.storage.write(W,e,n)||this.storageFailed.set(!0)}examplesOf(e){return ce.filter(n=>n.level===e)}challengesOf(e){return $.filter(n=>n.level===e)}isSolved(e){return this.solved().includes(e)}ms(e){return t(e)}time(e){return new Date(e).toLocaleTimeString(this.i18n.lang()===`en`?`en-US`:`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}static{this.ɵfac=function(n){return new(n||t$1)}}static{this.ɵcmp=yI({type:t$1,selectors:[[`app-sql-playground`]],decls:43,vars:26,consts:[[`lab`,`sql`,3,`guide`,`code`,`snippets`],[1,`lab-layout`],[`aria-labelledby`,`sql-editor-label`,1,`lab-panel`,`sq-main`],[1,`sq-head`],[`id`,`sql-editor-label`,`for`,`sql-input`,1,`lab-h`],[1,`sq-dialect`],[`inputId`,`sql-input`,`describedBy`,`sql-hint`,3,`valueChange`,`run`,`maxLength`,`value`],[`id`,`sql-hint`,1,`lab-note`],[1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`role`,`status`,1,`sq-status`],[1,`lab-note`],[1,`lab-error`],[3,`lab-error`,`lab-ok`,`lab-note`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sq-retry`],[1,`lab-h`],[`role`,`alert`,1,`lab-error`,`sq-sqlerr`],[1,`lab-panel`,`sq-side`],[`role`,`tablist`,1,`lab-tabs`,3,`keydown`],[`type`,`button`,`role`,`tab`,`aria-controls`,`sql-panel`,1,`btn-x`,`btn-ghost-x`,3,`id`,`lab-on`],[`id`,`sql-panel`,`role`,`tabpanel`,1,`sq-panel`],[3,`tables`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`aria-hidden`,`true`,1,`sq-spinner`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sq-retry`,3,`click`],[1,`sq-summary`],[3,`set`,`title`],[`type`,`button`,`role`,`tab`,`aria-controls`,`sql-panel`,1,`btn-x`,`btn-ghost-x`,3,`click`,`id`],[3,`query`,`tables`],[1,`sq-cards`],[1,`visually-hidden`],[1,`lab-field`],[3,`change`],[3,`label`],[1,`sq-challenge`],[1,`badge-x`],[1,`badge-x`,`sq-done`],[`role`,`status`],[3,`lab-ok`,`lab-error`],[1,`sq-det`],[1,`sq-det`,3,`toggle`],[`tabindex`,`0`,1,`sq-solution`],[3,`class`],[3,`value`,`selected`],[1,`sq-hist`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`]],template:function(n,a){if(n&1){let l=CD();Nh(0),Ci(1,`app-lab-page`,0)(2,`div`,1)(3,`section`,2)(4,`div`,3)(5,`label`,4),uw(6),qc(),Ci(7,`p`,5),uw(8),qc()(),Ci(9,`app-sql-editor`,6),bh(`valueChange`,function(S){return hu(l),vw(a.editor,S)||(a.editor=S),gu(S)}),Xp(`run`,function(){return a.run()}),qc(),Ci(10,`p`,7),uw(11),qc(),Ci(12,`div`,8),fD(13,st,2,1,`button`,9)(14,lt,2,2,`button`,10),Ci(15,`button`,11),Xp(`click`,function(){return a.open(``)}),uw(16),qc(),Ci(17,`button`,11),Xp(`click`,function(){return a.resetDb()}),uw(18),qc()(),Ci(19,`div`,12),fD(20,dt,3,1,`p`,13)(21,ct,3,1,`p`,13)(22,pt,2,1,`p`,14),fD(23,mt,2,7,`p`,15),qc(),fD(24,ut,2,1,`button`,16),Ci(25,`h2`,17),uw(26),qc(),fD(27,ht,4,2,`p`,18),fD(28,ft,5,4),qc(),Ci(29,`aside`,19)(30,`div`,20),Xp(`keydown`,function(S){return a.onTabKey(S)}),yD(31,_t,2,6,`button`,21,mD),qc(),Ci(33,`div`,22),fD(34,xt,1,1,`app-sql-schema`,23)(35,Ct,2,0)(36,Lt,39,18)(37,kt,4,2),qc(),Ci(38,`p`,13),uw(39),qc(),fD(40,Pt,2,1,`p`,14),Ci(41,`button`,24),Xp(`click`,function(){return a.clearData()}),uw(42),qc()()()()}if(n&2){let l,E,S,pe,K,w=Ew(a.t()),te=a.phase();Zv(),Gp(`guide`,a.guide)(`code`,a.code)(`snippets`,a.snippets),Zv(5),vh(w.editor),Zv(2),vh(w.dialect),Zv(),Gp(`maxLength`,a.maxLength),Ch(`value`,a.editor),Zv(2),vh(w.editorHint),Zv(2),hD(te===`running`?13:14),Zv(2),Gp(`disabled`,a.busy()),Zv(),vh(w.clearEditor),Zv(),Gp(`disabled`,a.busy()),Zv(),vh(w.resetDb),Zv(2),hD((l=te)===`loading`?20:l===`running`?21:l===`unsupported`?22:-1),Zv(3),hD((E=a.notice())?23:-1,E),Zv(),hD(te===`failed`?24:-1),Zv(2),vh(w.results),Zv(),hD((S=a.sqlError())?27:-1,S),Zv(),hD((pe=a.outcome())?28:-1,pe),Zv(2),qp(`aria-label`,w.editor),Zv(),vD(a.tabs),Zv(2),qp(`aria-labelledby`,`sql-tab-`+a.tab()),Zv(),hD((K=a.tab())===`tables`?34:K===`examples`?35:K===`challenges`?36:K===`history`?37:-1),Zv(5),vh(w.dataNote),Zv(),hD(a.storageFailed()?40:-1),Zv(2),vh(w.clearData)}},dependencies:[de$1,Re,Ie,Pe],styles:[`.lab-layout[_ngcontent-%COMP%]{grid-template-columns:minmax(0,1fr) minmax(280px,380px)}@media(max-width:900px){.lab-layout[_ngcontent-%COMP%]{grid-template-columns:minmax(0,1fr)}}.sq-head[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px}.sq-head[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{margin:0}.sq-dialect[_ngcontent-%COMP%]{margin:0;font:.75rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.sq-status[_ngcontent-%COMP%]{display:grid;gap:4px;min-height:1.6em}.sq-status[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.sq-spinner[_ngcontent-%COMP%]{display:inline-block;width:.9em;height:.9em;margin-right:8px;vertical-align:-.1em;border:2px solid var(--%NS%accent);border-right-color:transparent;border-radius:50%;animation:_ngcontent-%COMP%_sq-spin .8s linear infinite}@keyframes _ngcontent-%COMP%_sq-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.sq-spinner[_ngcontent-%COMP%]{animation:none;border-right-color:var(--%NS%accent)}}html.a11y-reduce-motion[_nghost-%COMP%]   .sq-spinner[_ngcontent-%COMP%], html.a11y-reduce-motion   [_nghost-%COMP%]   .sq-spinner[_ngcontent-%COMP%]{animation:none}.sq-retry[_ngcontent-%COMP%]{justify-self:start}.sq-summary[_ngcontent-%COMP%]{margin:0;font:.82rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.sq-sqlerr[_ngcontent-%COMP%]{margin:0;font-family:var(--%NS%font-mono);font-size:.85rem;overflow-wrap:anywhere}.sq-panel[_ngcontent-%COMP%]{display:grid;gap:10px}.sq-panel[_ngcontent-%COMP%] > .lab-h[_ngcontent-%COMP%]{margin:6px 0 0}.sq-cards[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.sq-cards[_ngcontent-%COMP%]   li[_ngcontent-%COMP%], .sq-hist[_ngcontent-%COMP%]{display:grid;gap:6px;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);font-size:.86rem}.sq-cards[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading)}.sq-cards[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%], .sq-hist[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}.sq-challenge[_ngcontent-%COMP%]{display:grid;gap:10px;font-size:.9rem}.sq-challenge[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.sq-challenge[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0}.sq-challenge[_ngcontent-%COMP%] > .btn-x[_ngcontent-%COMP%]{justify-self:start}.sq-done[_ngcontent-%COMP%]{background:var(--%NS%success-soft)}.sq-det[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:8px 10px}.sq-det[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading);cursor:pointer}.sq-det[open][_ngcontent-%COMP%]{display:grid;gap:8px}.sq-solution[_ngcontent-%COMP%]{margin:0;padding:10px 12px;max-height:22rem;overflow:auto;border-radius:var(--%NS%radius);background:#0f1320;color:#e2e8f0;font:.78rem/1.55 var(--%NS%font-mono);white-space:pre}.sq-solution[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.tk-comment[_ngcontent-%COMP%]{color:#9aa5b8;font-style:italic}.tk-string[_ngcontent-%COMP%]{color:#a7f3d0}.tk-number[_ngcontent-%COMP%]{color:#fcd34d}.tk-keyword[_ngcontent-%COMP%]{color:#c4b5fd}.tk-type[_ngcontent-%COMP%]{color:#7dd3fc}.tk-function[_ngcontent-%COMP%]{color:#f9a8d4}.sq-hist[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;color:var(--%NS%text-soft);font-size:.78rem}.sq-hist[_ngcontent-%COMP%]   code[_ngcontent-%COMP%]{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;line-clamp:4;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.78rem;color:var(--%NS%text)}.sq-ok[_ngcontent-%COMP%]{color:var(--%NS%success);font-weight:700}.sq-bad[_ngcontent-%COMP%]{color:var(--%NS%danger);font-weight:700}`]})}}return t$1})();export{Rn as SqlPlaygroundComponent};