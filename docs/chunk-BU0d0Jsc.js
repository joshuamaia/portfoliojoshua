import{c as M,n as G,t as F}from"./chunk-C32wltt9.js";import{$n as rh,A as Ei,B as Hc,Bt as Vc,D as Dv,Dn as iw,Dr as yw,Et as SP,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,Qn as qp,S as D,Sn as hh,U as Hp,Ut as Vp,Wt as Wc,br as xP,c as Au,cr as uI,d as Bc,en as aD,g as Bv,gn as fh,gr as vh,h as Bp,i as AP,k as Eh,kr as zp,l as BD,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,rr as sw,sn as cD,sr as uD,v as Ce,vt as Qp,w as Dh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E}from"./main-OX5SE5H4.js";import{n as v}from"./chunk-D8z7MCwy.js";import"./chunk-Dl7ELTkV.js";import{a as h,i as g,n as S,s as v$1,t as I}from"./chunk-BjLsmNFF.js";import{t as de$1}from"./chunk-DUSW5qN4.js";import{t}from"./chunk-DotuedP5.js";var Ve=new Set(`select from where and or not in is null like between exists as on join inner left right full outer cross natural using group by having order asc desc limit offset distinct all union intersect except case when then else end with recursive insert into values update set delete create table view index if drop alter add column primary key foreign references unique check default constraint begin commit rollback transaction savepoint release conflict do nothing replace explain query plan pragma over partition rows range preceding following current row unbounded filter window returning collate escape glob cast true false`.split(` `));var He=new Set(`integer int real text blob numeric boolean date datetime varchar char float double decimal`.split(` `));var Ge=new Set(`count sum avg min max total round abs coalesce ifnull nullif length lower upper substr substring trim ltrim rtrim instr replace printf format strftime date time datetime julianday group_concat row_number rank dense_rank ntile lag lead first_value last_value nth_value percent_rank cume_dist typeof random total_changes changes last_insert_rowid iif`.split(` `));var Qe=/(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:''|[^'])*'?)|("(?:""|[^"])*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;function te(e){let i=[],t=0,n=(o,l)=>{if(!l)return;let m=i[i.length-1];m&&m.kind===o?m.text+=l:i.push({kind:o,text:l})};for(let o of e.matchAll(Qe)){let l=o.index??0;n(`plain`,e.slice(t,l));let[m,C,J,V,I,H]=o;if(C)n(`comment`,m);else if(J)n(`string`,m);else if(V)n(`plain`,m);else if(I)n(`number`,m);else if(H){let oe=H.toLowerCase(),We=e.slice(l+m.length).trimStart()[0];n(Ve.has(oe)?`keyword`:He.has(oe)?`type`:Ge.has(oe)&&We===`(`?`function`:`plain`,m)}t=l+m.length}return n(`plain`,e.slice(t)),i}function Xe(e,i){if(e&1&&(Hc(0,`li`),KD(1),Bc()),e&2){let t=i.$implicit;Bv(),fh(t)}}function Ke(e,i){if(e&1&&(Hc(0,`span`),KD(1),Bc()),e&2){let t=i.$implicit;BD(`tk-`+t.kind),Bv(),fh(t.text)}}var qe=(()=>{class e{constructor(){this.value=AP.required(),this.inputId=xP.required(),this.describedBy=xP(null),this.maxLength=xP(2e4),this.run=SP(),this.tokens=yw(()=>te(this.value())),this.lineNumbers=yw(()=>Array.from({length:Math.max(6,this.value().split(`
`).length)},(t,n)=>n+1)),this.longest=yw(()=>Math.max(0,...this.value().split(`
`).map(t=>t.length)))}onKey(t){t.key===`Enter`&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),this.run.emit())}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-sql-editor`]],inputs:{value:[1,`value`],inputId:[1,`inputId`],describedBy:[1,`describedBy`],maxLength:[1,`maxLength`]},outputs:{value:`valueChange`,run:`run`},decls:11,vars:8,consts:[[1,`se-frame`],[`aria-hidden`,`true`,1,`se-gutter`],[1,`se-stack`],[`aria-hidden`,`true`,1,`se-code`],[3,`class`],[`wrap`,`off`,`spellcheck`,`false`,`autocapitalize`,`off`,`autocomplete`,`off`,`autocorrect`,`off`,3,`input`,`keydown`,`id`,`value`,`rows`,`maxLength`]],template:function(n,o){n&1&&(Hc(0,`div`,0)(1,`ol`,1),lD(2,Xe,2,1,`li`,null,cD),Bc(),Hc(4,`div`,2)(5,`pre`,3)(6,`code`),lD(7,Ke,2,3,`span`,4,aD),KD(9),Bc()(),Hc(10,`textarea`,5),Qp(`input`,function(m){return o.value.set(m.target.value)})(`keydown`,function(m){return o.onKey(m)}),Bc()()()),n&2&&(Bv(2),uD(o.lineNumbers()),Bv(5),uD(o.tokens()),Bv(2),fh(`
`),Bv(),rh(`min-width`,o.longest()+2,`ch`),qp(`id`,o.inputId())(`value`,o.value())(`rows`,o.lineNumbers().length)(`maxLength`,o.maxLength()),Vp(`aria-describedby`,o.describedBy()))},styles:[`[_nghost-%COMP%]{display:block}.se-frame[_ngcontent-%COMP%]{display:flex;max-height:24rem;overflow:auto;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius);background:#0f1320;color:#e2e8f0;font:.88rem/1.6 var(--%NS%font-mono)}.se-frame[_ngcontent-%COMP%]:focus-within{outline:3px solid var(--%NS%accent);outline-offset:2px}.se-gutter[_ngcontent-%COMP%]{position:sticky;left:0;z-index:1;margin:0;padding:12px 8px 12px 12px;list-style:none;background:#0b0f1a;color:#7c8799;text-align:right;-webkit-user-select:none;user-select:none}.se-stack[_ngcontent-%COMP%]{display:grid;flex:1}.se-code[_ngcontent-%COMP%], textarea[_ngcontent-%COMP%]{grid-area:1/1;margin:0;padding:12px 14px;border:0;font:inherit;white-space:pre;tab-size:2;overflow:hidden}.se-code[_ngcontent-%COMP%]{pointer-events:none}textarea[_ngcontent-%COMP%]{display:block;width:100%;min-height:9.6em;resize:none;background:transparent;color:transparent;caret-color:#fff;outline:none}textarea[_ngcontent-%COMP%]::selection{background:#93c5fd59;color:transparent}.tk-comment[_ngcontent-%COMP%]{color:#9aa5b8;font-style:italic}.tk-string[_ngcontent-%COMP%]{color:#a7f3d0}.tk-number[_ngcontent-%COMP%]{color:#fcd34d}.tk-keyword[_ngcontent-%COMP%]{color:#c4b5fd}.tk-type[_ngcontent-%COMP%]{color:#7dd3fc}.tk-function[_ngcontent-%COMP%]{color:#f9a8d4}html[data-contrast="high"][_nghost-%COMP%]   .se-frame[_ngcontent-%COMP%], html[data-contrast="high"]   [_nghost-%COMP%]   .se-frame[_ngcontent-%COMP%]{background:#000;color:#fff}`]})}}return e})();var q=(e,i)=>({pt:e,en:i});var X={"pt-BR":{editor:`Editor SQL`,editorHint:`Ctrl+Enter (⌘+Enter) executa. O dialeto é SQLite.`,run:`Executar`,cancel:`Cancelar`,clearEditor:`Limpar editor`,format:`Exemplo inicial`,resetDb:`Restaurar banco`,dialect:`Dialeto: SQLite 3 (sql.js 1.17, WebAssembly) · executado num Web Worker, só no seu navegador`,loading:`Carregando o SQLite (WebAssembly ~690 kB)…`,loaded:e=>`Banco pronto em ${e}.`,restored:`Banco restaurado ao estado inicial.`,running:`Executando…`,unsupported:`Este navegador não oferece Web Workers; o SQL Playground não pode ser executado aqui.`,loadError:`Não foi possível carregar o SQLite. Verifique a conexão e tente novamente.`,retry:`Tentar novamente`,timeout:`A consulta passou de 5 s e foi interrompida: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.`,cancelled:`Execução cancelada: o worker foi encerrado e recriado, e o banco voltou ao estado inicial.`,crashed:`O worker falhou e foi recriado; o banco voltou ao estado inicial.`,sqlError:`Erro do SQLite`,emptySql:`Escreva uma instrução SQL antes de executar.`,time:e=>`Tempo no worker: ${e}`,statements:e=>e===1?`1 instrução`:`${e} instru\xE7\xF5es`,changes:e=>e===1?`1 linha alterada`:`${e} linhas alteradas`,rows:e=>e===1?`1 linha`:`${e} linhas`,truncated:(e,i)=>`Exibindo ${e} de ${i} linhas (limite de exibi\xE7\xE3o).`,capped:`100 000+`,noResultSet:`Instruções executadas sem conjunto de resultados.`,resultTitle:(e,i)=>i>1?`Resultado ${e} de ${i}`:`Resultado`,results:`Resultados`,tabs:{tables:`Tabelas`,examples:`Exemplos`,challenges:`Desafios`,history:`Histórico`},tableRows:e=>`${e} linhas`,column:`Coluna`,type:`Tipo`,keys:`Chaves`,relations:`Relacionamentos`,relation:(e,i,t)=>`${t} 1 \u2500 N ${e} (por ${e}.${i})`,selectTop:`Consultar no editor`,levels:{basic:`Básico`,intermediate:`Intermediário`,advanced:`Avançado`},load:`Abrir no editor`,solvedCount:(e,i)=>`${e} de ${i} resolvidos`,solved:`resolvido`,challengeHelp:`Escreva a consulta no editor e clique em "Verificar". A validação roda o seu SQL e a solução num banco intacto e compara os resultados (nomes de colunas não importam).`,check:`Verificar resposta`,hint:`Dica`,expected:`Resultado esperado`,solution:`Solução comentada`,orderMatters:`A ordem das linhas é avaliada.`,orderFree:`A ordem das linhas não é avaliada.`,verdict:e=>{if(e.ok)return`Correto! O resultado é igual ao esperado.`;switch(e.reason){case`noResult`:return`Sua consulta não retornou um conjunto de resultados (use SELECT).`;case`columns`:return`Quantidade de colunas diferente: esperado ${e.expected}, obtido ${e.got}.`;case`rows`:return`Quantidade de linhas diferente: esperado ${e.expected}, obtido ${e.got}.`;case`values`:return`Mesmo formato, mas os valores não batem.`;case`order`:return`Os valores estão certos, mas a ordem não.`}},historyEmpty:`Nenhuma consulta executada ainda.`,historyRestore:`Abrir no editor`,historyOk:`sucesso`,historyFail:`erro`,clearHistory:`Limpar histórico`,clearData:`Apagar dados salvos deste laboratório`,dataNote:`Editor, histórico e desafios resolvidos ficam no armazenamento local do navegador. O banco em si vive só na memória: recarregar a página o restaura.`,storageFailed:`Não foi possível salvar no armazenamento local (modo privado ou cota cheia); os dados valem só nesta visita.`,nullValue:`NULL`},en:{editor:`SQL editor`,editorHint:`Ctrl+Enter (⌘+Enter) runs. The dialect is SQLite.`,run:`Run`,cancel:`Cancel`,clearEditor:`Clear editor`,format:`Starter query`,resetDb:`Restore database`,dialect:`Dialect: SQLite 3 (sql.js 1.17, WebAssembly) · runs in a Web Worker, only in your browser`,loading:`Loading SQLite (WebAssembly ~690 kB)…`,loaded:e=>`Database ready in ${e}.`,restored:`Database restored to its initial state.`,running:`Running…`,unsupported:`This browser has no Web Workers; the SQL Playground cannot run here.`,loadError:`SQLite could not be loaded. Check your connection and try again.`,retry:`Try again`,timeout:`The query exceeded 5 s and was stopped: the worker was terminated and recreated, and the database returned to its initial state.`,cancelled:`Execution cancelled: the worker was terminated and recreated, and the database returned to its initial state.`,crashed:`The worker failed and was recreated; the database returned to its initial state.`,sqlError:`SQLite error`,emptySql:`Write an SQL statement before running.`,time:e=>`Time in worker: ${e}`,statements:e=>e===1?`1 statement`:`${e} statements`,changes:e=>e===1?`1 row changed`:`${e} rows changed`,rows:e=>e===1?`1 row`:`${e} rows`,truncated:(e,i)=>`Showing ${e} of ${i} rows (display limit).`,capped:`100,000+`,noResultSet:`Statements ran without a result set.`,resultTitle:(e,i)=>i>1?`Result ${e} of ${i}`:`Result`,results:`Results`,tabs:{tables:`Tables`,examples:`Examples`,challenges:`Challenges`,history:`History`},tableRows:e=>`${e} rows`,column:`Column`,type:`Type`,keys:`Keys`,relations:`Relationships`,relation:(e,i,t)=>`${t} 1 \u2500 N ${e} (via ${e}.${i})`,selectTop:`Query in editor`,levels:{basic:`Basic`,intermediate:`Intermediate`,advanced:`Advanced`},load:`Open in editor`,solvedCount:(e,i)=>`${e} of ${i} solved`,solved:`solved`,challengeHelp:`Write the query in the editor and click "Check". Validation runs your SQL and the solution on a pristine database and compares the results (column names do not matter).`,check:`Check answer`,hint:`Hint`,expected:`Expected result`,solution:`Commented solution`,orderMatters:`Row order is checked.`,orderFree:`Row order is not checked.`,verdict:e=>{if(e.ok)return`Correct! The result matches the expected one.`;switch(e.reason){case`noResult`:return`Your query returned no result set (use SELECT).`;case`columns`:return`Different number of columns: expected ${e.expected}, got ${e.got}.`;case`rows`:return`Different number of rows: expected ${e.expected}, got ${e.got}.`;case`values`:return`Same shape, but the values do not match.`;case`order`:return`The values are right, but the order is not.`}},historyEmpty:`No queries run yet.`,historyRestore:`Open in editor`,historyOk:`success`,historyFail:`error`,clearHistory:`Clear history`,clearData:`Delete this lab's saved data`,dataNote:`Editor, history and solved challenges are kept in the browser's local storage. The database itself lives in memory only: reloading the page restores it.`,storageFailed:`Could not save to local storage (private mode or full quota); data only lasts for this visit.`,nullValue:`NULL`}};var de=`-- Pedidos por status
SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;`;var Ie={steps:[q(`Explore as tabelas, colunas, tipos e chaves na aba "Tabelas".`,`Explore tables, columns, types and keys in the "Tables" tab.`),q(`Escreva SQL no editor (ou abra um dos exemplos) e execute com o botão ou Ctrl+Enter.`,`Write SQL in the editor (or open one of the examples) and run it with the button or Ctrl+Enter.`),q(`Resolva os desafios: a resposta é validada comparando o resultado da sua consulta com o da solução.`,`Solve the challenges: answers are validated by comparing your query's result with the solution's.`),q(`Alterou os dados? "Restaurar banco" volta ao estado inicial. Consultas longas podem ser canceladas.`,`Changed the data? "Restore database" returns to the initial state. Long queries can be cancelled.`)],concepts:[{title:q(`SQLite em WebAssembly`,`SQLite in WebAssembly`),text:q(`O sql.js é o SQLite oficial compilado para WebAssembly. O arquivo .wasm é servido pelo próprio site (sem CDN) e só é baixado quando este laboratório abre.`,`sql.js is the official SQLite compiled to WebAssembly. The .wasm file is served by the site itself (no CDN) and is only downloaded when this lab opens.`)},{title:q(`Web Worker e cancelamento`,`Web Worker and cancellation`),text:q(`As consultas rodam fora da thread da interface. Como uma consulta síncrona não pode ser interrompida por mensagem, cancelar significa encerrar o worker (terminate) e criar outro.`,`Queries run off the UI thread. Since a synchronous query cannot be interrupted by a message, cancelling means terminating the worker and creating a new one.`)},{title:q(`Validação por resultado`,`Result-based validation`),text:q(`Cada verificação cria duas cópias intactas do banco, executa a sua consulta e a solução e compara colunas, linhas e valores (com tolerância de 2 casas decimais).`,`Each check creates two pristine copies of the database, runs your query and the solution, and compares columns, rows and values (with a 2-decimal tolerance).`)},{title:q(`Limites de segurança`,`Safety limits`),text:q(`No máximo 500 linhas são exibidas por resultado e a contagem para em 100 000; scripts acima de 20 000 caracteres são recusados; a execução é interrompida após 5 s.`,`At most 500 rows are displayed per result and counting stops at 100,000; scripts over 20,000 characters are rejected; execution stops after 5 s.`)}],realVsSimulated:q(`Real: o motor SQLite, o planejador de consultas, as restrições de chave estrangeira e as funções de janela. Fictício: todos os dados (clientes, produtos e pedidos gerados por uma semente fixa, e-mails em example.com).`,`Real: the SQLite engine, the query planner, foreign key constraints and window functions. Fictional: all data (customers, products and orders generated from a fixed seed, emails at example.com).`)};var ce=[`customers`,`orders`,`order_items`,`products`,`categories`,`inventory`,`payments`];var we=1e5;var Me=2e4;function ze(e,i){if(e&1&&(Hc(0,`span`),KD(1),Bc()),e&2){let t=vD(),n=aw(0),o=aw(1);Bv(),Wc(` · `,o.truncated(n.rows.length,n.total>=t.cap?o.capped:``+n.total))}}function Ze(e,i){if(e&1&&(Hc(0,`th`,4),KD(1),Bc()),e&2){let t=i.$implicit;Bv(),fh(t)}}function et(e,i){if(e&1&&(Hc(0,`td`,6),KD(1),Bc()),e&2){vD(3);let t=aw(1);Bv(),fh(t.nullValue)}}function tt(e,i){if(e&1&&(Hc(0,`td`),KD(1),Bc()),e&2){let t=vD().$implicit,n=vD(2);oh(`sr-num`,n.isNumber(t)),Bv(),fh(t)}}function nt(e,i){if(e&1&&oD(0,et,2,1,`td`,6)(1,tt,2,3,`td`,7),e&2){let t=i.$implicit;sD(t===null?0:1)}}function ot(e,i){if(e&1&&(Hc(0,`tr`)(1,`td`,5),KD(2),Bc(),lD(3,nt,2,1,null,null,aD),Bc()),e&2){let t=i.$implicit,n=i.$index;Bv(2),fh(n+1),Bv(),uD(t)}}var ke=(()=>{class e{constructor(){this.t=v(X),this.set=xP.required(),this.title=xP(null),this.cap=we,this.caption=yw(()=>this.title()??this.t().resultTitle(1,1))}isNumber(t){return typeof t==`number`}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-sql-result`]],inputs:{set:[1,`set`],title:[1,`title`]},decls:18,vars:6,consts:[[1,`sr-meta`],[`tabindex`,`0`,`role`,`region`,1,`sr-scroll`],[1,`sr-table`],[`scope`,`col`,1,`sr-n`],[`scope`,`col`],[1,`sr-n`],[1,`sr-null`],[3,`sr-num`]],template:function(n,o){if(n&1&&(Dh(0)(1),Hc(2,`p`,0)(3,`strong`),KD(4),Bc(),KD(5),oD(6,ze,2,1,`span`),Bc(),Hc(7,`div`,1)(8,`table`,2)(9,`thead`)(10,`tr`)(11,`th`,3),KD(12,`#`),Bc(),lD(13,Ze,2,1,`th`,4,aD),Bc()(),Hc(15,`tbody`),lD(16,ot,5,1,`tr`,null,aD),Bc()()()),n&2){let l=sw(o.set());Bv();let m=sw(o.t());Bv(3),fh(o.caption()),Bv(),Wc(` · `,m.rows(l.total),` `),Bv(),sD(l.truncated?6:-1),Bv(),Vp(`aria-label`,o.caption()),Bv(6),uD(l.columns),Bv(3),uD(l.rows)}},styles:[`[_nghost-%COMP%]{display:grid;gap:6px;min-width:0}.sr-meta[_ngcontent-%COMP%]{margin:0;font-size:.85rem;color:var(--%NS%text-soft)}.sr-meta[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading)}.sr-scroll[_ngcontent-%COMP%]{max-height:22rem;overflow:auto;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius)}.sr-scroll[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.sr-table[_ngcontent-%COMP%]{width:100%;border-collapse:collapse;font:.82rem var(--%NS%font-mono)}th[_ngcontent-%COMP%], td[_ngcontent-%COMP%]{padding:5px 10px;border-bottom:1px solid var(--%NS%border);text-align:left;white-space:nowrap}th[_ngcontent-%COMP%]{position:sticky;top:0;background:var(--%NS%surface-2);color:var(--%NS%heading)}.sr-n[_ngcontent-%COMP%]{color:var(--%NS%text-soft);text-align:right;width:1%}.sr-num[_ngcontent-%COMP%]{text-align:right}.sr-null[_ngcontent-%COMP%]{color:var(--%NS%text-soft);font-style:italic}tbody[_ngcontent-%COMP%]   tr[_ngcontent-%COMP%]:hover   td[_ngcontent-%COMP%]{background:var(--%NS%accent-soft)}`]})}}return e})();var Ae=(e,i)=>i.name;function at(e,i){e&1&&(Hc(0,`span`,5),KD(1,`PK`),Bc())}function it(e,i){e&1&&(Hc(0,`span`,6),KD(1),Bc()),e&2&&(Bv(),Wc(`FK → `,i))}function rt(e,i){e&1&&(Hc(0,`span`,7),KD(1,`NOT NULL`),Bc())}function st(e,i){if(e&1&&(Hc(0,`tr`)(1,`td`)(2,`code`),KD(3),Bc()(),Hc(4,`td`),KD(5),Bc(),Hc(6,`td`),oD(7,at,2,0,`span`,5),oD(8,it,2,1,`span`,6),oD(9,rt,2,0,`span`,7),Bc()()),e&2){let t,n=i.$implicit,o=vD().$implicit,l=vD();Bv(3),fh(n.name),Bv(2),fh(n.type),Bv(2),sD(n.pk?7:-1),Bv(),sD((t=l.fkOf(o,n.name))?8:-1,t),Bv(),sD(n.notNull&&!n.pk?9:-1)}}function lt(e,i){if(e&1){let t=mD();Hc(0,`li`)(1,`details`)(2,`summary`)(3,`code`),KD(4),Bc(),Hc(5,`small`),KD(6),Bc()(),Hc(7,`table`,1)(8,`caption`,2),KD(9),Bc(),Hc(10,`thead`)(11,`tr`)(12,`th`,3),KD(13),Bc(),Hc(14,`th`,3),KD(15),Bc(),Hc(16,`th`,3),KD(17),Bc()()(),Hc(18,`tbody`),lD(19,st,10,5,`tr`,null,Ae),Bc()(),Hc(21,`button`,4),Qp(`click`,function(){let o=cu(t).$implicit,l=vD();return lu(l.query.emit(`SELECT *
FROM `+o.name+`
LIMIT 20;`))}),KD(22),Bc()()()}if(e&2){let t=i.$implicit;vD();let n=aw(0);Bv(4),fh(t.name),Bv(2),fh(n.tableRows(t.rows)),Bv(3),fh(t.name),Bv(4),fh(n.column),Bv(2),fh(n.type),Bv(2),fh(n.keys),Bv(2),uD(t.columns),Bv(3),fh(n.selectTop)}}function dt(e,i){if(e&1&&(Hc(0,`li`),KD(1),Bc()),e&2){let t=i.$implicit;Bv(),fh(t)}}function ct(e,i){if(e&1&&(Hc(0,`h3`,8),KD(1),Bc(),Hc(2,`ul`,9),lD(3,dt,2,1,`li`,null,cD),Bc()),e&2){let t=vD(),n=aw(0);Bv(),fh(n.relations),Bv(2),uD(t.relations())}}var Pe=(()=>{class e{constructor(){this.t=v(X),this.tables=xP.required(),this.query=SP(),this.ordered=yw(()=>{let t=n=>{let o=ce.indexOf(n);return o<0?ce.length:o};return[...this.tables()].sort((n,o)=>t(n.name)-t(o.name)||n.name.localeCompare(o.name))}),this.relations=yw(()=>this.ordered().flatMap(t=>t.foreignKeys.map(n=>this.t().relation(t.name,n.from,n.table))))}fkOf(t,n){let o=t.foreignKeys.find(l=>l.from===n);return o?`${o.table}.${o.to}`:null}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-sql-schema`]],inputs:{tables:[1,`tables`]},outputs:{query:`query`},decls:5,vars:2,consts:[[1,`ss-list`],[1,`ss-cols`],[1,`visually-hidden`],[`scope`,`col`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`ss-key`],[1,`ss-key`,`ss-fk`],[1,`ss-nn`],[1,`lab-h`],[1,`ss-rel`]],template:function(n,o){n&1&&(Dh(0),Hc(1,`ul`,0),lD(2,lt,23,7,`li`,null,Ae),Bc(),oD(4,ct,5,1)),n&2&&(sw(o.t()),Bv(2),uD(o.ordered()),Bv(2),sD(o.relations().length?4:-1))},styles:[`[_nghost-%COMP%]{display:grid;gap:10px}.ss-list[_ngcontent-%COMP%], .ss-rel[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:0;list-style:none}details[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:6px 10px}summary[_ngcontent-%COMP%]{cursor:pointer;color:var(--%NS%heading)}summary[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{margin-left:6px;color:var(--%NS%text-soft)}details[open][_ngcontent-%COMP%]{display:grid;gap:8px}details[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}.ss-cols[_ngcontent-%COMP%]{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.8rem}.ss-cols[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{overflow-wrap:anywhere}.ss-cols[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .ss-cols[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:3px 6px;border-bottom:1px solid var(--%NS%border);text-align:left;vertical-align:top}.ss-cols[_ngcontent-%COMP%]   th[_ngcontent-%COMP%]{color:var(--%NS%text-soft);font-weight:600}.ss-key[_ngcontent-%COMP%], .ss-nn[_ngcontent-%COMP%]{display:inline-block;margin:1px 4px 1px 0;padding:0 5px;border-radius:4px;font:700 .7rem var(--%NS%font-mono)}.ss-key[_ngcontent-%COMP%]{background:var(--%NS%accent-soft);color:var(--%NS%heading)}.ss-fk[_ngcontent-%COMP%]{background:var(--%NS%success-soft)}.ss-nn[_ngcontent-%COMP%]{border:1px solid var(--%NS%border-strong);color:var(--%NS%text-soft)}.ss-rel[_ngcontent-%COMP%]{font:.8rem var(--%NS%font-mono);color:var(--%NS%text)}`]})}}return e})();var $=class extends Error{constructor(i){super(i),this.kind=i}};var pt=5e3;var Ue=3e4;var ne=class{constructor(i=()=>new Worker(new URL(`worker-Z6MYWKA5.js`,import.meta.url),{type:`module`})){this.factory=i,this.worker=null,this.pending=null,this.nextId=1,this.restarts=0}get busy(){return this.pending!==null}request(i,t=pt){this.pending&&this.abort(`cancelled`);let n=this.ensure();if(!n)return Promise.reject(new $(`unsupported`));let o=this.nextId++;return new Promise((l,m)=>{let C=setTimeout(()=>this.abort(`timeout`),t);this.pending={id:o,resolve:l,reject:m,timer:C},n.postMessage(G(F({},i),{id:o}))})}cancel(){this.pending&&this.abort(`cancelled`)}dispose(){this.cancel(),this.worker?.terminate(),this.worker=null}ensure(){if(this.worker)return this.worker;if(typeof Worker>`u`)return null;try{let i=this.factory();return i.onmessage=({data:t})=>this.receive(t),i.onerror=t=>{t.preventDefault(),this.abort(`crashed`)},this.worker=i,i}catch(i){return null}}receive(i){let t=this.pending;!t||t.id!==i.id||(clearTimeout(t.timer),this.pending=null,t.resolve(i))}abort(i){let t=this.pending;this.pending=null,this.worker?.terminate(),this.worker=null,this.restarts++,t&&(clearTimeout(t.timer),t.reject(new $(i)))}};var De=[`basic`,`intermediate`,`advanced`];var a=(e,i)=>({pt:e,en:i});var pe=e=>e.solution.map(i=>i.sql).join(`
`);var Fe=(e,i)=>e.solution.map(t=>`-- ${i(t.note)}
${t.sql}`).join(`
`);var ue=[{id:`select-all`,level:`basic`,title:a(`Todas as colunas`,`Every column`),description:a(`SELECT * devolve todas as colunas; LIMIT restringe a quantidade de linhas.`,`SELECT * returns every column; LIMIT caps the number of rows.`),sql:`SELECT *
FROM customers
LIMIT 10;`},{id:`where`,level:`basic`,title:a(`Filtro com WHERE`,`Filtering with WHERE`),description:a(`Seleciona colunas específicas e filtra linhas por uma condição.`,`Selects specific columns and filters rows by a condition.`),sql:`SELECT name, city
FROM customers
WHERE state = 'RJ';`},{id:`order-limit`,level:`basic`,title:a(`Ordenação e limite`,`Sorting and limit`),description:a(`ORDER BY ... DESC com LIMIT responde "quais são os N maiores".`,`ORDER BY ... DESC with LIMIT answers "which are the top N".`),sql:`SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 5;`},{id:`like`,level:`basic`,title:a(`Busca por padrão (LIKE)`,`Pattern search (LIKE)`),description:a(`% casa qualquer sequência de caracteres. No SQLite, LIKE ignora maiúsculas/minúsculas em ASCII.`,`% matches any sequence. In SQLite, LIKE is case-insensitive for ASCII.`),sql:`SELECT name, price
FROM products
WHERE name LIKE 'Livro%';`},{id:`in-between`,level:`basic`,title:a(`IN e BETWEEN`,`IN and BETWEEN`),description:a(`IN testa pertencimento a uma lista; BETWEEN é um intervalo fechado.`,`IN tests membership in a list; BETWEEN is a closed range.`),sql:`SELECT id, order_date, status
FROM orders
WHERE status IN ('pending', 'paid')
  AND order_date BETWEEN '2025-10-01' AND '2025-10-31';`},{id:`distinct`,level:`basic`,title:a(`Valores distintos`,`Distinct values`),description:a(`DISTINCT remove linhas repetidas do resultado.`,`DISTINCT removes duplicate rows from the result.`),sql:`SELECT DISTINCT city, state
FROM customers
ORDER BY state, city;`},{id:`aggregates`,level:`basic`,title:a(`Funções de agregação`,`Aggregate functions`),description:a(`COUNT, MIN, MAX, AVG e SUM resumem várias linhas em uma.`,`COUNT, MIN, MAX, AVG and SUM collapse many rows into one.`),sql:`SELECT COUNT(*)            AS products,
       MIN(price)          AS cheapest,
       MAX(price)          AS most_expensive,
       ROUND(AVG(price), 2) AS average
FROM products;`},{id:`null`,level:`basic`,title:a(`Tratando NULL`,`Handling NULL`),description:a(`NULL não é igual a nada (nem a NULL): use IS NULL. COALESCE troca NULL por um valor padrão.`,`NULL equals nothing (not even NULL): use IS NULL. COALESCE replaces NULL with a default.`),sql:`SELECT name, COALESCE(parent_id, '(raiz)') AS parent
FROM categories
WHERE parent_id IS NULL OR parent_id = 1;`},{id:`inner-join`,level:`intermediate`,title:a(`INNER JOIN`,`INNER JOIN`),description:a(`Combina pedidos com os clientes pela chave estrangeira customer_id.`,`Combines orders with customers through the customer_id foreign key.`),sql:`SELECT o.id, o.order_date, c.name, o.status
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.id DESC
LIMIT 10;`},{id:`left-join`,level:`intermediate`,title:a(`LEFT JOIN e contagem`,`LEFT JOIN and counting`),description:a(`LEFT JOIN mantém clientes sem pedidos; COUNT(o.id) conta só as linhas que casaram.`,`LEFT JOIN keeps customers without orders; COUNT(o.id) counts only matched rows.`),sql:`SELECT c.name, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY orders ASC, c.name
LIMIT 10;`},{id:`group-having`,level:`intermediate`,title:a(`GROUP BY e HAVING`,`GROUP BY and HAVING`),description:a(`WHERE filtra linhas antes de agrupar; HAVING filtra os grupos depois.`,`WHERE filters rows before grouping; HAVING filters groups afterwards.`),sql:`SELECT state, COUNT(*) AS customers
FROM customers
GROUP BY state
HAVING COUNT(*) >= 3
ORDER BY customers DESC;`},{id:`order-total`,level:`intermediate`,title:a(`Total de cada pedido`,`Total per order`),description:a(`Junta três tabelas e soma quantidade × preço praticado.`,`Joins three tables and sums quantity × charged price.`),sql:`SELECT o.id, c.name,
       ROUND(SUM(i.quantity * i.unit_price), 2) AS total
FROM orders o
JOIN customers   c ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id
ORDER BY total DESC
LIMIT 10;`},{id:`subquery`,level:`intermediate`,title:a(`Subconsulta`,`Subquery`),description:a(`Produtos mais caros que a média, calculada por uma subconsulta escalar.`,`Products pricier than the average, computed by a scalar subquery.`),sql:`SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price;`},{id:`case`,level:`intermediate`,title:a(`CASE WHEN`,`CASE WHEN`),description:a(`Classifica valores em faixas, como um if/else dentro da consulta.`,`Buckets values into bands, like an if/else inside the query.`),sql:`SELECT CASE
         WHEN price < 100  THEN '1. at\xE9 100'
         WHEN price < 1000 THEN '2. 100 a 999'
         ELSE                    '3. 1000+'
       END AS band,
       COUNT(*) AS products
FROM products
GROUP BY band
ORDER BY band;`},{id:`dates`,level:`intermediate`,title:a(`Datas por mês`,`Dates by month`),description:a(`SQLite guarda datas como texto ISO; strftime extrai partes delas.`,`SQLite stores dates as ISO text; strftime extracts their parts.`),sql:`SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders
FROM orders
GROUP BY month
ORDER BY month;`},{id:`fk-error`,level:`intermediate`,title:a(`Integridade referencial`,`Referential integrity`),description:a(`Com PRAGMA foreign_keys ativo, inserir um pedido de um cliente inexistente falha.`,`With PRAGMA foreign_keys on, inserting an order for a missing customer fails.`),sql:`-- Deve falhar: n\xE3o existe cliente 999
INSERT INTO orders (customer_id, order_date, status)
VALUES (999, '2025-12-31', 'pending');`},{id:`cte`,level:`advanced`,title:a(`CTE (WITH)`,`CTE (WITH)`),description:a(`Uma CTE dá nome a um resultado intermediário e deixa a consulta legível.`,`A CTE names an intermediate result and keeps the query readable.`),sql:`WITH spent AS (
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
ORDER BY s.total DESC;`},{id:`row-number`,level:`advanced`,title:a(`Função de janela: ROW_NUMBER`,`Window function: ROW_NUMBER`),description:a(`Numera as linhas dentro de cada partição sem agrupar o resultado.`,`Numbers rows inside each partition without collapsing the result.`),sql:`SELECT c.name AS category, p.name, p.price,
       ROW_NUMBER() OVER (PARTITION BY p.category_id ORDER BY p.price DESC) AS position
FROM products p
JOIN categories c ON c.id = p.category_id
ORDER BY category, position;`},{id:`running-total`,level:`advanced`,title:a(`Total acumulado`,`Running total`),description:a(`SUM() OVER (ORDER BY ...) acumula o faturamento mês a mês.`,`SUM() OVER (ORDER BY ...) accumulates revenue month by month.`),sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue
  FROM payments
  WHERE status = 'approved'
  GROUP BY month
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS cumulative
FROM monthly
ORDER BY month;`},{id:`recursive`,level:`advanced`,title:a(`CTE recursiva`,`Recursive CTE`),description:a(`Percorre a hierarquia de categorias (auto-relacionamento por parent_id).`,`Walks the category hierarchy (self-reference through parent_id).`),sql:`WITH RECURSIVE tree(id, name, depth, path) AS (
  SELECT id, name, 0, name FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, t.depth + 1, t.path || ' > ' || c.name
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)
SELECT depth, path FROM tree ORDER BY path;`},{id:`explain`,level:`advanced`,title:a(`Plano de execução`,`Query plan`),description:a(`EXPLAIN QUERY PLAN mostra se o SQLite usa um índice (SEARCH) ou varre a tabela (SCAN).`,`EXPLAIN QUERY PLAN shows whether SQLite uses an index (SEARCH) or scans the table (SCAN).`),sql:`EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;`},{id:`view`,level:`advanced`,title:a(`VIEW`,`VIEW`),description:a(`Uma view guarda a consulta, não os dados; é recalculada a cada SELECT. O explorador lista só tabelas.`,`A view stores the query, not the data; it is recomputed on every SELECT. The explorer lists tables only.`),sql:`CREATE VIEW IF NOT EXISTS order_totals AS
SELECT order_id, ROUND(SUM(quantity * unit_price), 2) AS total
FROM order_items GROUP BY order_id;

SELECT * FROM order_totals ORDER BY total DESC LIMIT 5;`},{id:`upsert`,level:`advanced`,title:a(`Transação e UPSERT`,`Transaction and UPSERT`),description:a(`INSERT ... ON CONFLICT atualiza a linha existente; a transação aplica tudo ou nada.`,`INSERT ... ON CONFLICT updates the existing row; the transaction applies all or nothing.`),sql:`BEGIN;
INSERT INTO inventory (product_id, quantity, warehouse, updated_at)
VALUES (1, 5, 'CD-Sul', '2025-12-31')
ON CONFLICT(product_id) DO UPDATE
  SET quantity = quantity + excluded.quantity,
      updated_at = excluded.updated_at;
COMMIT;

SELECT * FROM inventory WHERE product_id = 1;`},{id:`endless`,level:`advanced`,title:a(`Consulta sem fim (cancelamento)`,`Endless query (cancellation)`),description:a(`Uma CTE recursiva sem condição de parada. O laboratório interrompe a execução após 5 s (ou ao clicar em Cancelar) encerrando o worker, e o banco volta ao estado inicial.`,`A recursive CTE with no stop condition. The lab stops it after 5 s (or when you click Cancel) by terminating the worker, and the database returns to its initial state.`),sql:`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n)
SELECT COUNT(*) FROM n;`}];var B=[{id:`sp-customers`,level:`basic`,title:a(`Clientes de São Paulo (estado)`,`Customers from São Paulo state`),statement:a(`Liste nome e cidade dos clientes do estado SP, em ordem alfabética de nome.`,`List the name and city of customers in the SP state, sorted alphabetically by name.`),hint:a(`Filtre pela coluna state e use ORDER BY name.`,`Filter on the state column and use ORDER BY name.`),ordered:!0,solution:[{note:a(`Só as duas colunas pedidas`,`Only the two requested columns`),sql:`SELECT name, city
FROM customers`},{note:a(`O estado é uma sigla de texto`,`The state is a text abbreviation`),sql:`WHERE state = 'SP'`},{note:a(`A ordem faz parte da resposta`,`The order is part of the answer`),sql:`ORDER BY name;`}]},{id:`inactive`,level:`basic`,title:a(`Produtos inativos`,`Inactive products`),statement:a(`Mostre nome e preço dos produtos inativos (active = 0).`,`Show the name and price of inactive products (active = 0).`),hint:a(`active é 0 ou 1 (SQLite não tem tipo booleano).`,`active is 0 or 1 (SQLite has no boolean type).`),ordered:!1,solution:[{note:a(`Booleano representado como inteiro`,`Boolean stored as an integer`),sql:`SELECT name, price
FROM products
WHERE active = 0;`}]},{id:`status-count`,level:`basic`,title:a(`Pedidos por status`,`Orders per status`),statement:a(`Para cada status de pedido, mostre o status e a quantidade de pedidos.`,`For each order status, show the status and the number of orders.`),hint:a(`GROUP BY status com COUNT(*).`,`GROUP BY status with COUNT(*).`),ordered:!1,solution:[{note:a(`Uma linha por grupo`,`One row per group`),sql:`SELECT status, COUNT(*) AS orders
FROM orders`},{note:a(`Agrupa pelo status`,`Groups by status`),sql:`GROUP BY status;`}]},{id:`top5`,level:`basic`,title:a(`Os 5 produtos mais caros`,`The 5 most expensive products`),statement:a(`Liste nome e preço dos 5 produtos mais caros, do mais caro para o mais barato.`,`List the name and price of the 5 most expensive products, from most to least expensive.`),hint:a(`ORDER BY price DESC e LIMIT 5.`,`ORDER BY price DESC and LIMIT 5.`),ordered:!0,solution:[{note:a(`Ordena do maior para o menor`,`Sorts from highest to lowest`),sql:`SELECT name, price
FROM products
ORDER BY price DESC`},{note:a(`Mantém só os cinco primeiros`,`Keeps only the first five`),sql:`LIMIT 5;`}]},{id:`december`,level:`basic`,title:a(`Pedidos de dezembro`,`December orders`),statement:a(`Liste id e data dos pedidos feitos em dezembro de 2025, por id crescente.`,`List the id and date of the orders placed in December 2025, by ascending id.`),hint:a(`Datas ISO podem ser comparadas como texto: BETWEEN '2025-12-01' AND '2025-12-31'.`,`ISO dates compare correctly as text: BETWEEN '2025-12-01' AND '2025-12-31'.`),ordered:!0,solution:[{note:a(`Texto ISO 8601 ordena como data`,`ISO 8601 text sorts like a date`),sql:`SELECT id, order_date
FROM orders
WHERE order_date BETWEEN '2025-12-01' AND '2025-12-31'`},{note:a(`Ordem pedida no enunciado`,`Order requested in the statement`),sql:`ORDER BY id;`}]},{id:`no-orders`,level:`intermediate`,title:a(`Clientes que nunca compraram`,`Customers who never ordered`),statement:a(`Liste o nome dos clientes que não têm nenhum pedido.`,`List the names of customers who have no orders at all.`),hint:a(`LEFT JOIN orders e filtre onde o lado do pedido ficou NULL (ou use NOT EXISTS).`,`LEFT JOIN orders and keep rows where the order side is NULL (or use NOT EXISTS).`),ordered:!1,solution:[{note:a(`LEFT JOIN preserva clientes sem pedido`,`LEFT JOIN keeps customers without orders`),sql:`SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id`},{note:a(`Sem correspondência, as colunas de orders vêm NULL`,`Without a match, the orders columns are NULL`),sql:`WHERE o.id IS NULL;`}]},{id:`category-revenue`,level:`intermediate`,title:a(`Faturamento por categoria`,`Revenue per category`),statement:a(`Considerando só pedidos com status delivered, mostre o nome da categoria e o faturamento (soma de quantity × unit_price, arredondada a 2 casas), do maior para o menor.`,`Considering only orders with status delivered, show the category name and the revenue (sum of quantity × unit_price, rounded to 2 decimals), from highest to lowest.`),hint:a(`Junte order_items → orders (status) e order_items → products → categories.`,`Join order_items → orders (status) and order_items → products → categories.`),ordered:!0,solution:[{note:a(`Receita = quantidade × preço praticado no pedido`,`Revenue = quantity × price charged in the order`),sql:`SELECT c.name, ROUND(SUM(i.quantity * i.unit_price), 2) AS revenue
FROM order_items i`},{note:a(`O status está no pedido; a categoria, no produto`,`Status lives on the order; category on the product`),sql:`JOIN orders o     ON o.id = i.order_id
JOIN products p   ON p.id = i.product_id
JOIN categories c ON c.id = p.category_id`},{note:a(`Filtra antes de agrupar`,`Filters before grouping`),sql:`WHERE o.status = 'delivered'
GROUP BY c.id`},{note:a(`Maior faturamento primeiro`,`Highest revenue first`),sql:`ORDER BY revenue DESC;`}]},{id:`never-sold`,level:`intermediate`,title:a(`Produtos nunca vendidos`,`Products never sold`),statement:a(`Liste o nome dos produtos que não aparecem em nenhum item de pedido.`,`List the names of products that do not appear in any order item.`),hint:a(`NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).`,`NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = p.id).`),ordered:!1,solution:[{note:a(`Antijunção com NOT EXISTS (para assim que acha um item)`,`Anti-join with NOT EXISTS (stops at the first match)`),sql:`SELECT p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items i WHERE i.product_id = p.id
);`}]},{id:`avg-ticket`,level:`intermediate`,title:a(`Ticket médio por método`,`Average ticket per method`),statement:a(`Para pagamentos aprovados, mostre o método e o valor médio (arredondado a 2 casas).`,`For approved payments, show the method and the average amount (rounded to 2 decimals).`),hint:a(`WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2).`,`WHERE status = 'approved', GROUP BY method, ROUND(AVG(amount), 2).`),ordered:!1,solution:[{note:a(`Só pagamentos que de fato entraram`,`Only payments that actually went through`),sql:`SELECT method, ROUND(AVG(amount), 2) AS avg_ticket
FROM payments
WHERE status = 'approved'`},{note:a(`Uma média por método`,`One average per method`),sql:`GROUP BY method;`}]},{id:`loyal`,level:`intermediate`,title:a(`Clientes frequentes`,`Frequent customers`),statement:a(`Mostre nome e número de pedidos dos clientes com mais de 5 pedidos não cancelados.`,`Show the name and order count of customers with more than 5 non-cancelled orders.`),hint:a(`Filtre os cancelados no WHERE e a contagem no HAVING.`,`Filter cancelled orders in WHERE and the count in HAVING.`),ordered:!1,solution:[{note:a(`Exclui cancelados antes de contar`,`Excludes cancelled orders before counting`),sql:`SELECT c.name, COUNT(*) AS orders
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status <> 'cancelled'`},{note:a(`HAVING filtra o grupo já agregado`,`HAVING filters the aggregated group`),sql:`GROUP BY c.id
HAVING COUNT(*) > 5;`}]},{id:`top-spenders`,level:`advanced`,title:a(`Top 3 clientes por gasto`,`Top 3 customers by spend`),statement:a(`Mostre nome e total pago (pagamentos aprovados, arredondado a 2 casas) dos 3 clientes que mais gastaram, do maior para o menor.`,`Show the name and total paid (approved payments, rounded to 2 decimals) of the 3 customers who spent the most, highest first.`),hint:a(`payments → orders → customers; some, ordene e limite.`,`payments → orders → customers; sum, sort and limit.`),ordered:!0,solution:[{note:a(`O pagamento chega ao cliente pelo pedido`,`A payment reaches the customer through the order`),sql:`SELECT c.name, ROUND(SUM(p.amount), 2) AS spent
FROM payments p
JOIN orders o    ON o.id = p.order_id
JOIN customers c ON c.id = o.customer_id`},{note:a(`Recusados e estornados não contam`,`Refused and refunded payments do not count`),sql:`WHERE p.status = 'approved'
GROUP BY c.id`},{note:a(`Ranking e corte`,`Ranking and cut-off`),sql:`ORDER BY spent DESC
LIMIT 3;`}]},{id:`best-seller`,level:`advanced`,title:a(`Campeão de vendas por categoria`,`Best seller per category`),statement:a(`Para cada categoria, mostre o nome da categoria, o produto com mais unidades vendidas (todos os pedidos) e essas unidades. Em caso de empate, mostre todos os empatados.`,`For each category, show the category name, the product with the most units sold (all orders) and those units. On a tie, show every tied product.`),hint:a(`Some as unidades por produto numa CTE e use RANK() OVER (PARTITION BY categoria ORDER BY unidades DESC).`,`Sum units per product in a CTE and use RANK() OVER (PARTITION BY category ORDER BY units DESC).`),ordered:!1,solution:[{note:a(`Unidades vendidas por produto`,`Units sold per product`),sql:`WITH sold AS (
  SELECT p.category_id, p.name, SUM(i.quantity) AS units
  FROM order_items i
  JOIN products p ON p.id = i.product_id
  GROUP BY p.id
),`},{note:a(`RANK repete a posição em empates (ROW_NUMBER escolheria só um)`,`RANK repeats the position on ties (ROW_NUMBER would keep just one)`),sql:`ranked AS (
  SELECT *, RANK() OVER (PARTITION BY category_id ORDER BY units DESC) AS pos
  FROM sold
)`},{note:a(`Fica só o primeiro de cada categoria`,`Keeps only the first of each category`),sql:`SELECT c.name AS category, r.name, r.units
FROM ranked r
JOIN categories c ON c.id = r.category_id
WHERE r.pos = 1;`}]},{id:`mom`,level:`advanced`,title:a(`Variação mês a mês`,`Month-over-month change`),statement:a(`Com pagamentos aprovados agrupados pelo mês de paid_at (formato YYYY-MM), mostre: mês, faturamento do mês e faturamento do mês anterior (NULL no primeiro), ambos arredondados a 2 casas, em ordem de mês.`,`With approved payments grouped by the paid_at month (YYYY-MM), show: month, that month's revenue and the previous month's revenue (NULL for the first), both rounded to 2 decimals, ordered by month.`),hint:a(`Agregue numa CTE e use LAG(revenue) OVER (ORDER BY month).`,`Aggregate in a CTE and use LAG(revenue) OVER (ORDER BY month).`),ordered:!0,solution:[{note:a(`Faturamento mensal`,`Monthly revenue`),sql:`WITH monthly AS (
  SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue
  FROM payments
  WHERE status = 'approved'
  GROUP BY month
)`},{note:a(`LAG lê a linha anterior da janela ordenada`,`LAG reads the previous row of the ordered window`),sql:`SELECT month,
       ROUND(revenue, 2),
       ROUND(LAG(revenue) OVER (ORDER BY month), 2)
FROM monthly
ORDER BY month;`}]},{id:`category-path`,level:`advanced`,title:a(`Caminho das categorias`,`Category paths`),statement:a(`Para cada categoria, mostre o nome e o caminho desde a raiz no formato 'Pai > Filha' (raízes mostram só o próprio nome).`,`For each category, show the name and the path from the root as 'Parent > Child' (roots show just their own name).`),hint:a(`CTE recursiva: comece pelas raízes (parent_id IS NULL) e concatene com ||.`,`Recursive CTE: start from the roots (parent_id IS NULL) and concatenate with ||.`),ordered:!1,solution:[{note:a(`Caso base: categorias sem pai`,`Base case: categories without a parent`),sql:`WITH RECURSIVE tree(id, name, path) AS (
  SELECT id, name, name FROM categories WHERE parent_id IS NULL
  UNION ALL`},{note:a(`Passo recursivo: filhos de quem já está na árvore`,`Recursive step: children of rows already in the tree`),sql:`  SELECT c.id, c.name, t.path || ' > ' || c.name
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
)`},{note:a(`Resultado final`,`Final result`),sql:`SELECT name, path FROM tree;`}]},{id:`retry-payment`,level:`advanced`,title:a(`Pagamento recusado e depois aprovado`,`Refused, then approved payment`),statement:a(`Liste id do pedido e nome do cliente dos pedidos que tiveram ao menos um pagamento recusado e ao menos um aprovado, por id crescente.`,`List the order id and customer name of orders that had at least one refused and at least one approved payment, by ascending id.`),hint:a(`Agregação condicional: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0.`,`Conditional aggregation: HAVING SUM(p.status = 'refused') > 0 AND SUM(p.status = 'approved') > 0.`),ordered:!0,solution:[{note:a(`Um grupo por pedido, com todos os seus pagamentos`,`One group per order with all its payments`),sql:`SELECT o.id, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN payments p  ON p.order_id = o.id
GROUP BY o.id`},{note:a(`Em SQLite uma comparação vale 1 ou 0, então SUM conta as ocorrências`,`In SQLite a comparison yields 1 or 0, so SUM counts occurrences`),sql:`HAVING SUM(p.status = 'refused') > 0
   AND SUM(p.status = 'approved') > 0
ORDER BY o.id;`}]},{id:`root-share`,level:`advanced`,title:a(`Participação das categorias raiz`,`Share of root categories`),statement:a(`Agrupe todo o faturamento dos itens (quantity × unit_price, todos os pedidos exceto cancelados) pela categoria raiz (subcategorias contam para a categoria pai). Mostre nome da raiz, faturamento e percentual do total, ambos com 2 casas, do maior para o menor.`,`Group all item revenue (quantity × unit_price, every order except cancelled ones) by root category (subcategories count towards their parent). Show the root name, revenue and percentage of the total, both with 2 decimals, highest first.`),hint:a(`COALESCE(parent_id, id) dá a raiz (a hierarquia tem 2 níveis); SUM(...) OVER () dá o total geral.`,`COALESCE(parent_id, id) gives the root (the hierarchy is 2 levels deep); SUM(...) OVER () gives the grand total.`),ordered:!0,solution:[{note:a(`A raiz é o pai, ou a própria categoria se ela não tiver pai`,`The root is the parent, or the category itself if it has none`),sql:`WITH rev AS (
  SELECT COALESCE(c.parent_id, c.id) AS root_id,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM order_items i
  JOIN orders o     ON o.id = i.order_id
  JOIN products p   ON p.id = i.product_id
  JOIN categories c ON c.id = p.category_id`},{note:a(`Cancelados ficam de fora`,`Cancelled orders are excluded`),sql:`  WHERE o.status <> 'cancelled'
  GROUP BY root_id
)`},{note:a(`Janela vazia OVER () soma todas as linhas do resultado`,`An empty OVER () window sums every row of the result`),sql:`SELECT r.name, ROUND(revenue, 2) AS revenue,
       ROUND(100.0 * revenue / SUM(revenue) OVER (), 2) AS pct
FROM rev
JOIN categories r ON r.id = rev.root_id
ORDER BY revenue DESC;`}]}];var $e={"sql-editor":{file:`src/app/engineering-playground/labs/sql-playground/sql-editor.component.ts`,code:`/**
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
}`}};var Ye=(e,i)=>i.id;var ut=(e,i)=>i.at;function mt(e,i){if(e&1){let t=mD();Ei(0,`button`,25),zp(`click`,function(){cu(t);let o=vD();return lu(o.cancel())}),KD(1),Vc()}if(e&2){vD();let t=aw(0);Bv(),fh(t.cancel)}}function ht(e,i){if(e&1){let t=mD();Ei(0,`button`,26),zp(`click`,function(){cu(t);let o=vD();return lu(o.run())}),KD(1),Vc()}if(e&2){let t=vD(),n=aw(0);Hp(`disabled`,!t.ready()),Bv(),fh(n.run)}}function gt(e,i){if(e&1&&(Ei(0,`p`,13),Bp(1,`span`,27),KD(2),Vc()),e&2){vD();let t=aw(0);Bv(2),fh(t.loading)}}function Et(e,i){if(e&1&&(Ei(0,`p`,13),Bp(1,`span`,27),KD(2),Vc()),e&2){vD();let t=aw(0);Bv(2),fh(t.running)}}function ft(e,i){if(e&1&&(Ei(0,`p`,14),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.unsupported)}}function _t(e,i){if(e&1&&(Ei(0,`p`),KD(1),Vc()),e&2){let t=i;vD();let n=aw(0);oh(`lab-error`,t.kind===`error`)(`lab-ok`,t.kind===`ok`)(`lab-note`,t.kind===`info`),Bv(),fh(t.text(n))}}function xt(e,i){if(e&1){let t=mD();Ei(0,`button`,28),zp(`click`,function(){cu(t);let o=vD();return lu(o.init())}),KD(1),Vc()}if(e&2){vD();let t=aw(0);Bv(),fh(t.retry)}}function St(e,i){if(e&1&&(Ei(0,`p`,18)(1,`strong`),KD(2),Vc(),KD(3),Vc()),e&2){vD();let t=aw(0);Bv(2),Wc(``,t.sqlError,`:`),Bv(),Wc(` `,i)}}function Ct(e,i){if(e&1&&Bp(0,`app-sql-result`,30),e&2){let t=i.$implicit,n=i.$index,o=vD();vD();let l=aw(0);Hp(`set`,t)(`title`,l.resultTitle(n+1,o.sets.length))}}function yt(e,i){if(e&1&&(Ei(0,`p`,13),KD(1),Vc()),e&2){vD(2);let t=aw(0);Bv(),fh(t.noResultSet)}}function vt(e,i){if(e&1&&(Ei(0,`p`,29),KD(1),Vc(),lD(2,Ct,1,2,`app-sql-result`,30,aD,!1,yt,2,1,`p`,13)),e&2){let t=i,n=vD(),o=aw(0);Bv(),hh(` `,o.statements(t.statements),` · `,o.changes(t.changes),` · `,o.time(n.ms(t.ms)),` `),Bv(),uD(t.sets)}}function bt(e,i){if(e&1){let t=mD();Ei(0,`button`,31),zp(`click`,function(){let o=cu(t).$implicit,l=vD();return lu(l.select(o))}),KD(1),Vc()}if(e&2){let t=i.$implicit,n=vD(),o=aw(0);oh(`lab-on`,n.tab()===t),Hp(`id`,`sql-tab-`+t),Vp(`aria-selected`,n.tab()===t)(`tabindex`,n.tab()===t?0:-1),Bv(),Wc(` `,o.tabs[t],` `)}}function Tt(e,i){if(e&1){let t=mD();Ei(0,`app-sql-schema`,32),zp(`query`,function(o){cu(t);let l=vD();return lu(l.open(o))}),Vc()}if(e&2){let t=vD();Hp(`tables`,t.schema())}}function Nt(e,i){if(e&1){let t=mD();Ei(0,`li`)(1,`strong`),KD(2),Vc(),Ei(3,`span`),KD(4),Vc(),Ei(5,`button`,24),zp(`click`,function(){let o=cu(t).$implicit,l=vD(3);return lu(l.open(o.sql))}),KD(6),Ei(7,`span`,34),KD(8),Vc()()()}if(e&2){let t=i.$implicit,n=vD(3),o=aw(0);Bv(2),fh(n.i18n.t(t.title)),Bv(2),fh(n.i18n.t(t.description)),Bv(2),fh(o.load),Bv(2),Wc(`: `,n.i18n.t(t.title))}}function Ot(e,i){if(e&1&&(Ei(0,`h3`,17),KD(1),Vc(),Ei(2,`ul`,33),lD(3,Nt,9,4,`li`,null,Ye),Vc()),e&2){let t=i.$implicit,n=vD(2),o=aw(0);Bv(),fh(o.levels[t]),Bv(2),uD(n.examplesOf(t))}}function Rt(e,i){if(e&1&&lD(0,Ot,5,1,null,null,cD),e&2){let t=vD();uD(t.levels)}}function Lt(e,i){if(e&1&&(Ei(0,`option`,47),KD(1),Vc()),e&2){let t=i.$implicit;vD(2);let n=aw(0),o=vD();Hp(`value`,t.id)(`selected`,t.id===n.id),Bv(),ph(``,o.isSolved(t.id)?`✓ `:``,``,o.i18n.t(t.title))}}function qt(e,i){if(e&1&&(Ei(0,`optgroup`,37),lD(1,Lt,2,4,`option`,47,Ye),Vc()),e&2){let t=i.$implicit,n=vD(2),o=aw(0);Hp(`label`,o.levels[t]),Bv(),uD(n.challengesOf(t))}}function It(e,i){if(e&1&&(Ei(0,`span`,40),KD(1),Vc()),e&2){vD(2);let t=aw(0);Bv(),Wc(`✓ `,t.solved)}}function wt(e,i){if(e&1&&(Ei(0,`p`),KD(1),Vc()),e&2){let t=i;vD(2);let n=aw(0);oh(`lab-ok`,t.ok)(`lab-error`,!t.ok),Bv(),fh(n.verdict(t))}}function Mt(e,i){if(e&1&&(Ei(0,`p`,14)(1,`strong`),KD(2),Vc(),KD(3),Vc()),e&2){vD(2);let t=aw(0);Bv(2),Wc(``,t.sqlError,`:`),Bv(),Wc(` `,i)}}function kt(e,i){if(e&1&&Bp(0,`app-sql-result`,30),e&2){vD(2);let t=aw(0);Hp(`set`,i)(`title`,t.expected)}}function At(e,i){if(e&1&&(Ei(0,`span`),KD(1),Vc()),e&2){let t=i.$implicit;BD(`tk-`+t.kind),Bv(),fh(t.text)}}function Pt(e,i){if(e&1){let t=mD();Dh(0),Ei(1,`p`,13),KD(2),Vc(),Ei(3,`label`,35),KD(4),Ei(5,`select`,36),zp(`change`,function(o){cu(t);let l=vD();return lu(l.selectChallenge(o.target.value))}),lD(6,qt,3,1,`optgroup`,37,cD),Vc()(),Ei(8,`article`,38)(9,`h3`,17),KD(10),Ei(11,`span`,39),KD(12),Vc(),oD(13,It,2,1,`span`,40),Vc(),Ei(14,`p`),KD(15),Vc(),Ei(16,`p`,13),KD(17),Vc(),Ei(18,`button`,26),zp(`click`,function(){cu(t);let o=vD();return lu(o.check())}),KD(19),Vc(),Ei(20,`div`,41),oD(21,wt,2,5,`p`,42),oD(22,Mt,4,2,`p`,14),Vc(),Ei(23,`details`,43)(24,`summary`),KD(25),Vc(),Ei(26,`p`),KD(27),Vc()(),Ei(28,`details`,44),zp(`toggle`,function(o){cu(t);let l=vD();return lu(o.target.open&&!l.expected()&&l.showExpected())}),Ei(29,`summary`),KD(30),Vc(),oD(31,kt,1,2,`app-sql-result`,30),Vc(),Ei(32,`details`,43)(33,`summary`),KD(34),Vc(),Ei(35,`pre`,45)(36,`code`),lD(37,At,2,3,`span`,46,aD),Vc()()()()}if(e&2){let t,n,o,l=vD(),m=aw(0),C=sw(l.challenge());Bv(2),fh(m.solvedCount(l.solved().length,l.challenges.length)),Bv(2),Wc(` `,m.tabs.challenges,` `),Bv(2),uD(l.levels),Bv(4),Wc(` `,l.i18n.t(C.title),` `),Bv(2),fh(m.levels[C.level]),Bv(),sD(l.isSolved(C.id)?13:-1),Bv(2),fh(l.i18n.t(C.statement)),Bv(2),ph(``,C.ordered?m.orderMatters:m.orderFree,` `,m.challengeHelp),Bv(),Hp(`disabled`,!l.ready()),Bv(),fh(m.check),Bv(2),sD((t=l.verdict())?21:-1,t),Bv(),sD((n=l.checkError())?22:-1,n),Bv(3),fh(m.hint),Bv(2),fh(l.i18n.t(C.hint)),Bv(3),fh(m.expected),Bv(),sD((o=l.expected())?31:-1,o),Bv(3),fh(m.solution),Bv(3),uD(l.solutionTokens())}}function Ut(e,i){if(e&1){let t=mD();Ei(0,`div`,48)(1,`p`)(2,`span`),KD(3),Vc(),KD(4),Vc(),Ei(5,`code`),KD(6),Vc(),Ei(7,`button`,24),zp(`click`,function(){let o=cu(t).$implicit,l=vD(2);return lu(l.open(o.sql))}),KD(8),Vc()()}if(e&2){let t=i.$implicit,n=vD(2),o=aw(0);Bv(2),BD(t.ok?`sq-ok`:`sq-bad`),Bv(),fh(t.ok?o.historyOk:o.historyFail),Bv(),Wc(` · `,n.time(t.at),` `),Bv(2),fh(t.sql),Bv(2),fh(o.historyRestore)}}function Dt(e,i){if(e&1&&(Ei(0,`p`,13),KD(1),Vc()),e&2){vD(2);let t=aw(0);Bv(),fh(t.historyEmpty)}}function Ft(e,i){if(e&1){let t=mD();Ei(0,`button`,24),zp(`click`,function(){cu(t);let o=vD(2);return lu(o.clearHistory())}),KD(1),Vc()}if(e&2){vD(2);let t=aw(0);Bv(),fh(t.clearHistory)}}function $t(e,i){if(e&1&&(lD(0,Ut,9,6,`div`,48,ut,!1,Dt,2,1,`p`,13),oD(3,Ft,2,1,`button`,49)),e&2){let t=vD();uD(t.history()),Bv(3),sD(t.history().length?3:-1)}}function Bt(e,i){if(e&1&&(Ei(0,`p`,14),KD(1),Vc()),e&2){vD();let t=aw(0);Bv(),fh(t.storageFailed)}}var Y=`sql`;var W=[`tables`,`examples`,`challenges`,`history`];var Be=30;var Yt=e=>v$1(e)&&typeof e.sql==`string`&&typeof e.ok==`boolean`&&typeof e.at==`number`;var Un=(()=>{class e{constructor(){this.i18n=D(E),this.storage=D(g),this.client=new ne,this.t=v(X),this.guide=Ie,this.snippets=$e,this.tabs=W,this.levels=De,this.examples=ue,this.challenges=B,this.maxLength=Me,this.code=[{id:`schema`,title:{pt:`Esquema do banco fictício`,en:`Fictional database schema`}},{id:`seed`,title:{pt:`Geração determinística dos dados`,en:`Deterministic data generation`}},{id:`worker`,title:{pt:`Web Worker com SQLite (WebAssembly)`,en:`Web Worker running SQLite (WebAssembly)`}},{id:`client`,title:{pt:`Cliente: prazo e cancelamento`,en:`Client: timeout and cancellation`}},{id:`execute`,title:{pt:`Execução com limite de linhas`,en:`Execution with row limits`}},{id:`compare`,title:{pt:`Validação dos desafios`,en:`Challenge validation`}},{id:`sql-highlight`,title:{pt:`Destaque de sintaxe SQL`,en:`SQL syntax highlighting`}},{id:`sql-editor`,title:{pt:`Editor sobreposto`,en:`Overlay editor`}}],this.tab=$o(this.storage.read(Y,`tab`,S(W),`tables`)),this.phase=$o(`loading`),this.busy=yw(()=>this.phase()===`loading`||this.phase()===`running`),this.ready=yw(()=>this.phase()===`ready`),this.notice=$o(null),this.storageFailed=$o(!1),this.editor=$o(this.storage.read(Y,`editor`,h,de)),this.schema=$o([]),this.outcome=$o(null),this.sqlError=$o(null),this.history=$o(this.storage.read(Y,`history`,I(Yt,30),[])),this.solved=$o(this.storage.read(Y,`solved`,I(h,B.length),[])),this.challengeId=$o(B[0].id),this.challenge=yw(()=>B.find(n=>n.id===this.challengeId())??B[0]),this.verdict=$o(null),this.checkError=$o(null),this.expected=$o(null),this.solutionTokens=yw(()=>te(Fe(this.challenge(),n=>this.i18n.t(n)))),D(Ce).onDestroy(()=>this.client.dispose()),Dv(()=>{this.init()}),Au(()=>this.persist(`editor`,this.editor()))}init(t$1){return M(this,null,function*(){if(typeof Worker>`u`){this.phase.set(`unsupported`);return}this.phase.set(`loading`);try{let n=yield this.client.request({type:`init`},Ue);if(n.type===`ready`){this.schema.set(n.schema),this.phase.set(`ready`);let o=t(n.ms);this.notice.set(t$1??{kind:`info`,text:l=>l.loaded(o)})}else this.fail()}catch(n){n instanceof $&&n.kind===`unsupported`?this.phase.set(`unsupported`):this.fail()}})}fail(){this.phase.set(`failed`),this.notice.set({kind:`error`,text:t=>t.loadError})}send(t){return M(this,null,function*(){this.phase.set(`running`);try{return yield this.client.request(t)}catch(n){let o=n instanceof $?n.kind:`crashed`;return o===`unsupported`?(this.phase.set(`unsupported`),null):(this.outcome.set(null),this.expected.set(null),yield this.init({kind:`error`,text:l=>l[o===`timeout`?`timeout`:o===`cancelled`?`cancelled`:`crashed`]}),null)}})}run(){return M(this,null,function*(){let t=this.editor().trim();if(!this.ready())return;if(!t){this.notice.set({kind:`error`,text:o=>o.emptySql});return}this.notice.set(null);let n=yield this.send({type:`exec`,sql:t});if(this.addHistory(t,n?.type===`result`),!!n){if(n.type===`result`)this.outcome.set(n.outcome),this.schema.set(n.schema),this.sqlError.set(null);else if(n.type===`error`){this.outcome.set(null),this.sqlError.set(n.message);let o=yield this.client.request({type:`init`}).catch(()=>null);o?.type===`ready`&&this.schema.set(o.schema)}this.phase.set(`ready`)}})}cancel(){this.client.cancel()}resetDb(){return M(this,null,function*(){if(!this.ready())return;let t=yield this.send({type:`reset`});t?.type===`ready`?(this.schema.set(t.schema),this.outcome.set(null),this.sqlError.set(null),this.notice.set({kind:`ok`,text:n=>n.restored}),this.phase.set(`ready`)):t&&this.phase.set(`ready`)})}selectChallenge(t){this.challengeId.set(t),this.verdict.set(null),this.checkError.set(null),this.expected.set(null)}check(){return M(this,null,function*(){let t=this.editor().trim();if(!this.ready())return;if(!t){this.checkError.set(null),this.notice.set({kind:`error`,text:l=>l.emptySql});return}let n=this.challenge();this.verdict.set(null),this.checkError.set(null);let o=yield this.send({type:`check`,sql:t,solution:pe(n),ordered:n.ordered});o&&(o.type===`checked`?(this.verdict.set(o.verdict),o.verdict.ok&&!this.solved().includes(n.id)&&(this.solved.update(l=>[...l,n.id]),this.persist(`solved`,this.solved()))):o.type===`error`&&this.checkError.set(o.message),this.phase.set(`ready`))})}showExpected(){return M(this,null,function*(){if(!this.ready())return;let t=yield this.send({type:`preview`,sql:pe(this.challenge())});t?.type===`preview`&&this.expected.set(t.set),t&&this.phase.set(`ready`)})}open(t){this.editor.set(t)}select(t){this.tab.set(t),this.persist(`tab`,t)}onTabKey(t){let n=W.indexOf(this.tab()),o={ArrowRight:n+1,ArrowLeft:n-1,Home:0,End:W.length-1}[t.key];if(o===void 0)return;t.preventDefault();let l=W[(o+W.length)%W.length];this.select(l),t.currentTarget.querySelector(`#sql-tab-${l}`)?.focus()}addHistory(t,n){this.history.update(o=>[{sql:t,ok:n,at:Date.now()},...o.filter(l=>l.sql!==t)].slice(0,30)),this.persist(`history`,this.history())}clearHistory(){this.history.set([]),this.storage.remove(Y,`history`)}clearData(){this.storage.clear(Y),this.history.set([]),this.solved.set([]),this.editor.set(de)}persist(t,n){this.storage.write(Y,t,n)||this.storageFailed.set(!0)}examplesOf(t){return ue.filter(n=>n.level===t)}challengesOf(t){return B.filter(n=>n.level===t)}isSolved(t){return this.solved().includes(t)}ms(t$2){return t(t$2)}time(t){return new Date(t).toLocaleTimeString(this.i18n.lang()===`en`?`en-US`:`pt-BR`,{hour:`2-digit`,minute:`2-digit`})}static{this.ɵfac=function(n){return new(n||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-sql-playground`]],decls:43,vars:26,consts:[[`lab`,`sql`,3,`guide`,`code`,`snippets`],[1,`lab-layout`],[`aria-labelledby`,`sql-editor-label`,1,`lab-panel`,`sq-main`],[1,`sq-head`],[`id`,`sql-editor-label`,`for`,`sql-input`,1,`lab-h`],[1,`sq-dialect`],[`inputId`,`sql-input`,`describedBy`,`sql-hint`,3,`valueChange`,`run`,`maxLength`,`value`],[`id`,`sql-hint`,1,`lab-note`],[1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`role`,`status`,1,`sq-status`],[1,`lab-note`],[1,`lab-error`],[3,`lab-error`,`lab-ok`,`lab-note`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sq-retry`],[1,`lab-h`],[`role`,`alert`,1,`lab-error`,`sq-sqlerr`],[1,`lab-panel`,`sq-side`],[`role`,`tablist`,1,`lab-tabs`,3,`keydown`],[`type`,`button`,`role`,`tab`,`aria-controls`,`sql-panel`,1,`btn-x`,`btn-ghost-x`,3,`id`,`lab-on`],[`id`,`sql-panel`,`role`,`tabpanel`,1,`sq-panel`],[3,`tables`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`aria-hidden`,`true`,1,`sq-spinner`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sq-retry`,3,`click`],[1,`sq-summary`],[3,`set`,`title`],[`type`,`button`,`role`,`tab`,`aria-controls`,`sql-panel`,1,`btn-x`,`btn-ghost-x`,3,`click`,`id`],[3,`query`,`tables`],[1,`sq-cards`],[1,`visually-hidden`],[1,`lab-field`],[3,`change`],[3,`label`],[1,`sq-challenge`],[1,`badge-x`],[1,`badge-x`,`sq-done`],[`role`,`status`],[3,`lab-ok`,`lab-error`],[1,`sq-det`],[1,`sq-det`,3,`toggle`],[`tabindex`,`0`,1,`sq-solution`],[3,`class`],[3,`value`,`selected`],[1,`sq-hist`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`]],template:function(n,o){if(n&1){let l=mD();Dh(0),Ei(1,`app-lab-page`,0)(2,`div`,1)(3,`section`,2)(4,`div`,3)(5,`label`,4),KD(6),Vc(),Ei(7,`p`,5),KD(8),Vc()(),Ei(9,`app-sql-editor`,6),Eh(`valueChange`,function(C){return cu(l),iw(o.editor,C)||(o.editor=C),lu(C)}),zp(`run`,function(){return o.run()}),Vc(),Ei(10,`p`,7),KD(11),Vc(),Ei(12,`div`,8),oD(13,mt,2,1,`button`,9)(14,ht,2,2,`button`,10),Ei(15,`button`,11),zp(`click`,function(){return o.open(``)}),KD(16),Vc(),Ei(17,`button`,11),zp(`click`,function(){return o.resetDb()}),KD(18),Vc()(),Ei(19,`div`,12),oD(20,gt,3,1,`p`,13)(21,Et,3,1,`p`,13)(22,ft,2,1,`p`,14),oD(23,_t,2,7,`p`,15),Vc(),oD(24,xt,2,1,`button`,16),Ei(25,`h2`,17),KD(26),Vc(),oD(27,St,4,2,`p`,18),oD(28,vt,5,4),Vc(),Ei(29,`aside`,19)(30,`div`,20),zp(`keydown`,function(C){return o.onTabKey(C)}),lD(31,bt,2,6,`button`,21,cD),Vc(),Ei(33,`div`,22),oD(34,Tt,1,1,`app-sql-schema`,23)(35,Rt,2,0)(36,Pt,39,18)(37,$t,4,2),Vc(),Ei(38,`p`,13),KD(39),Vc(),oD(40,Bt,2,1,`p`,14),Ei(41,`button`,24),zp(`click`,function(){return o.clearData()}),KD(42),Vc()()()()}if(n&2){let l,m,C,J,V,I=sw(o.t()),H=o.phase();Bv(),Hp(`guide`,o.guide)(`code`,o.code)(`snippets`,o.snippets),Bv(5),fh(I.editor),Bv(2),fh(I.dialect),Bv(),Hp(`maxLength`,o.maxLength),vh(`value`,o.editor),Bv(2),fh(I.editorHint),Bv(2),sD(H===`running`?13:14),Bv(2),Hp(`disabled`,o.busy()),Bv(),fh(I.clearEditor),Bv(),Hp(`disabled`,o.busy()),Bv(),fh(I.resetDb),Bv(2),sD((l=H)===`loading`?20:l===`running`?21:l===`unsupported`?22:-1),Bv(3),sD((m=o.notice())?23:-1,m),Bv(),sD(H===`failed`?24:-1),Bv(2),fh(I.results),Bv(),sD((C=o.sqlError())?27:-1,C),Bv(),sD((J=o.outcome())?28:-1,J),Bv(2),Vp(`aria-label`,I.editor),Bv(),uD(o.tabs),Bv(2),Vp(`aria-labelledby`,`sql-tab-`+o.tab()),Bv(),sD((V=o.tab())===`tables`?34:V===`examples`?35:V===`challenges`?36:V===`history`?37:-1),Bv(5),fh(I.dataNote),Bv(),sD(o.storageFailed()?40:-1),Bv(2),fh(I.clearData)}},dependencies:[de$1,qe,ke,Pe],styles:[`.lab-layout[_ngcontent-%COMP%]{grid-template-columns:minmax(0,1fr) minmax(280px,380px)}@media(max-width:900px){.lab-layout[_ngcontent-%COMP%]{grid-template-columns:minmax(0,1fr)}}.sq-head[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px}.sq-head[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{margin:0}.sq-dialect[_ngcontent-%COMP%]{margin:0;font:.75rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.sq-status[_ngcontent-%COMP%]{display:grid;gap:4px;min-height:1.6em}.sq-status[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.sq-spinner[_ngcontent-%COMP%]{display:inline-block;width:.9em;height:.9em;margin-right:8px;vertical-align:-.1em;border:2px solid var(--%NS%accent);border-right-color:transparent;border-radius:50%;animation:_ngcontent-%COMP%_sq-spin .8s linear infinite}@keyframes _ngcontent-%COMP%_sq-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.sq-spinner[_ngcontent-%COMP%]{animation:none;border-right-color:var(--%NS%accent)}}html.a11y-reduce-motion[_nghost-%COMP%]   .sq-spinner[_ngcontent-%COMP%], html.a11y-reduce-motion   [_nghost-%COMP%]   .sq-spinner[_ngcontent-%COMP%]{animation:none}.sq-retry[_ngcontent-%COMP%]{justify-self:start}.sq-summary[_ngcontent-%COMP%]{margin:0;font:.82rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.sq-sqlerr[_ngcontent-%COMP%]{margin:0;font-family:var(--%NS%font-mono);font-size:.85rem;overflow-wrap:anywhere}.sq-panel[_ngcontent-%COMP%]{display:grid;gap:10px}.sq-panel[_ngcontent-%COMP%] > .lab-h[_ngcontent-%COMP%]{margin:6px 0 0}.sq-cards[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.sq-cards[_ngcontent-%COMP%]   li[_ngcontent-%COMP%], .sq-hist[_ngcontent-%COMP%]{display:grid;gap:6px;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);font-size:.86rem}.sq-cards[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading)}.sq-cards[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%], .sq-hist[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{justify-self:start}.sq-challenge[_ngcontent-%COMP%]{display:grid;gap:10px;font-size:.9rem}.sq-challenge[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.sq-challenge[_ngcontent-%COMP%]   .lab-h[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0}.sq-challenge[_ngcontent-%COMP%] > .btn-x[_ngcontent-%COMP%]{justify-self:start}.sq-done[_ngcontent-%COMP%]{background:var(--%NS%success-soft)}.sq-det[_ngcontent-%COMP%]{border:1px solid var(--%NS%border);border-radius:var(--%NS%radius);padding:8px 10px}.sq-det[_ngcontent-%COMP%]   summary[_ngcontent-%COMP%]{font-weight:600;color:var(--%NS%heading);cursor:pointer}.sq-det[open][_ngcontent-%COMP%]{display:grid;gap:8px}.sq-solution[_ngcontent-%COMP%]{margin:0;padding:10px 12px;max-height:22rem;overflow:auto;border-radius:var(--%NS%radius);background:#0f1320;color:#e2e8f0;font:.78rem/1.55 var(--%NS%font-mono);white-space:pre}.sq-solution[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.tk-comment[_ngcontent-%COMP%]{color:#9aa5b8;font-style:italic}.tk-string[_ngcontent-%COMP%]{color:#a7f3d0}.tk-number[_ngcontent-%COMP%]{color:#fcd34d}.tk-keyword[_ngcontent-%COMP%]{color:#c4b5fd}.tk-type[_ngcontent-%COMP%]{color:#7dd3fc}.tk-function[_ngcontent-%COMP%]{color:#f9a8d4}.sq-hist[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0;color:var(--%NS%text-soft);font-size:.78rem}.sq-hist[_ngcontent-%COMP%]   code[_ngcontent-%COMP%]{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;line-clamp:4;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.78rem;color:var(--%NS%text)}.sq-ok[_ngcontent-%COMP%]{color:var(--%NS%success);font-weight:700}.sq-bad[_ngcontent-%COMP%]{color:var(--%NS%danger);font-weight:700}`]})}}return e})();export{Un as SqlPlaygroundComponent};