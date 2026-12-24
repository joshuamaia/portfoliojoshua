import { l } from '../../../engineering-playground/lab.model';
import { L } from '../../../i18n/i18n';
import { ToolDoc } from '../../tool.model';

export const T = {
  tabsLabel: l('Funções do Diff & Merge Studio', 'Diff & Merge Studio features'),
  tabCompare: l('Comparar', 'Compare'),
  tabMerge2: l('Merge de duas vias', 'Two-way merge'),
  tabMerge3: l('Merge de três vias', 'Three-way merge'),
  tabStructural: l('Comparação estrutural', 'Structural comparison'),
  left: l('Original (esquerda)', 'Original (left)'),
  right: l('Modificado (direita)', 'Modified (right)'),
  base: l('Base (ancestral comum)', 'Base (common ancestor)'),
  ours: l('Esquerda (nossa versão)', 'Left (ours)'),
  theirs: l('Direita (versão deles)', 'Right (theirs)'),
  example: l('Exemplos', 'Examples'),
  loadExample: l('Carregar exemplo', 'Load example'),
  swap: l('Inverter documentos', 'Swap documents'),
  compare: l('Comparar', 'Compare'),
  cancel: l('Cancelar', 'Cancel'),
  live: l('Comparar ao digitar', 'Compare as you type'),
  syncScroll: l('Sincronizar rolagem dos editores', 'Sync editor scrolling'),
  mode: l('Granularidade', 'Granularity'),
  modeLine: l('Linha', 'Line'),
  modeWord: l('Palavra', 'Word'),
  modeChar: l('Caractere', 'Character'),
  view: l('Exibição', 'View'),
  viewSplit: l('Lado a lado', 'Side by side'),
  viewUnified: l('Unificada', 'Unified'),
  collapse: l('Recolher trechos iguais', 'Collapse unchanged sections'),
  options: l('Opções de comparação', 'Comparison options'),
  ignoreWhitespace: l('Ignorar espaços em branco', 'Ignore whitespace'),
  ignoreIndent: l('Ignorar indentação (espaços nas pontas)', 'Ignore indentation (leading/trailing spaces)'),
  ignoreCase: l('Ignorar maiúsculas e minúsculas', 'Ignore case'),
  ignoreBlank: l('Ignorar linhas vazias', 'Ignore blank lines'),
  normalizeEol: l('Normalizar quebras de linha (CRLF = LF)', 'Normalize line breaks (CRLF = LF)'),
  result: l('Resultado', 'Result'),
  resultLabel: l('Diferenças', 'Differences'),
  identical: l('Os documentos são equivalentes com as opções atuais.', 'The documents are equivalent with the current options.'),
  empty: l('Cole ou importe os dois documentos para comparar.', 'Paste or import both documents to compare.'),
  running: l('Comparando…', 'Comparing…'),
  timeout: l('A comparação passou do limite de {s} s e foi interrompida. Use a granularidade por linha ou documentos menores.', 'The comparison exceeded the {s} s limit and was stopped. Use line granularity or smaller documents.'),
  cancelled: l('Comparação cancelada.', 'Comparison cancelled.'),
  failed: l('Falha na comparação: {msg}', 'Comparison failed: {msg}'),
  tooLarge: l('Cada documento pode ter até {max}.', 'Each document may have up to {max}.'),
  charLimit: l('Comparação por caractere limitada a {n} caracteres por documento; use a comparação por palavra.', 'Character comparison is limited to {n} characters per document; use word comparison.'),
  differences: l('{n} diferença(s)', '{n} difference(s)'),
  prev: l('Diferença anterior', 'Previous difference'),
  next: l('Próxima diferença', 'Next difference'),
  position: l('{i} de {n}', '{i} of {n}'),
  stats: l('Estatísticas', 'Statistics'),
  added: l('Adicionadas', 'Added'),
  removed: l('Removidas', 'Removed'),
  modified: l('Modificadas', 'Modified'),
  unchanged: l('Iguais', 'Unchanged'),
  similarity: l('Semelhança', 'Similarity'),
  tokensAdded: l('Tokens inseridos', 'Tokens inserted'),
  tokensRemoved: l('Tokens removidos', 'Tokens removed'),
  time: l('Tempo', 'Time'),
  hidden: l('{n} linha(s) iguais ocultas', '{n} unchanged line(s) hidden'),
  truncated: l('Exibindo as primeiras {n} linhas do resultado.', 'Showing the first {n} result lines.'),
  copyDiff: l('Copiar diff', 'Copy diff'),
  exportDiff: l('Baixar .diff', 'Download .diff'),
  exportWords: l('Baixar resultado', 'Download result'),
  lineNo: l('Linha', 'Line'),
  addedMark: l('adicionado', 'added'),
  removedMark: l('removido', 'removed'),
  // merge 2
  merge2Note: l(
    'Sem documento-base não há como saber qual lado mudou: cada bloco é uma escolha sua, não uma resolução automática.',
    'Without a base document there is no way to know which side changed: each block is your choice, not an automatic resolution.',
  ),
  block: l('Bloco {n}', 'Block {n}'),
  acceptLeft: l('Aceitar esquerda', 'Accept left'),
  acceptRight: l('Aceitar direita', 'Accept right'),
  acceptBoth: l('Manter as duas', 'Keep both'),
  acceptNone: l('Descartar', 'Discard'),
  allLeft: l('Tudo da esquerda', 'All from left'),
  allRight: l('Tudo da direita', 'All from right'),
  consolidated: l('Documento consolidado', 'Consolidated document'),
  consolidatedLabel: l('Documento consolidado (editável)', 'Consolidated document (editable)'),
  edited: l('Editado manualmente: novas escolhas não substituem o texto até você recalcular.', 'Edited manually: new choices do not replace the text until you recompute.'),
  recompute: l('Recalcular a partir das escolhas', 'Recompute from choices'),
  download: l('Baixar documento', 'Download document'),
  noBlocks: l('Nenhuma diferença para mesclar.', 'No differences to merge.'),
  // merge 3
  merge3Note: l(
    'Mudanças feitas em só um lado (em relação à base), ou iguais nos dois, são aplicadas automaticamente. Conflitos reais — o mesmo trecho alterado de formas diferentes — exigem sua decisão.',
    'Changes made on only one side (relative to the base), or identical on both, are applied automatically. Real conflicts — the same section changed in different ways — require your decision.',
  ),
  merge3Run: l('Mesclar', 'Merge'),
  summary3: l('{c} conflito(s) · {a} mudança(s) aplicadas automaticamente (esquerda {l}, direita {r}, iguais {b})', '{c} conflict(s) · {a} change(s) applied automatically (left {l}, right {r}, identical {b})'),
  unresolved: l('{n} conflito(s) sem resolução aparecem com marcadores <<<<<<< ======= >>>>>>> no documento.', '{n} unresolved conflict(s) appear with <<<<<<< ======= >>>>>>> markers in the document.'),
  allResolved: l('Todos os conflitos resolvidos.', 'All conflicts resolved.'),
  conflict: l('Conflito {n}', 'Conflict {n}'),
  conflictsCount: l('{n} conflito(s)', '{n} conflict(s)'),
  useLeft: l('Usar esquerda', 'Use left'),
  useRight: l('Usar direita', 'Use right'),
  useLeftRight: l('Esquerda + direita', 'Left + right'),
  useRightLeft: l('Direita + esquerda', 'Right + left'),
  useBase: l('Manter base', 'Keep base'),
  leaveMarkers: l('Deixar marcadores', 'Leave markers'),
  emptySide: l('(vazio)', '(empty)'),
  // estrutural
  structKind: l('Formato', 'Format'),
  structAuto: l('Detectar (JSON, YAML ou configuração)', 'Detect (JSON, YAML or configuration)'),
  structConfig: l('Configuração (.properties, .env, .ini)', 'Configuration (.properties, .env, .ini)'),
  structRun: l('Comparar estrutura', 'Compare structure'),
  structSame: l('Mesma estrutura e mesmos valores (a ordem das chaves não importa).', 'Same structure and values (key order does not matter).'),
  structCount: l('{n} diferença(s) estrutural(is).', '{n} structural difference(s).'),
  structError: l('{side}: {msg}', '{side}: {msg}'),
  structDup: l('Chaves repetidas em {side}: {keys} (vale a última).', 'Repeated keys in {side}: {keys} (the last one wins).'),
  path: l('Caminho', 'Path'),
  kind: l('Tipo', 'Kind'),
  kinds: { added: l('adicionado', 'added'), removed: l('removido', 'removed'), changed: l('alterado', 'changed'), type: l('tipo diferente', 'type differs') } satisfies Record<string, L>,
  configLine: l('linha {n} não é chave=valor', 'line {n} is not key=value'),
};

export interface DiffExample {
  id: string;
  name: L;
  left: string;
  right: string;
  base?: string;
}

const svcBase = `server:
  port: 8080
  host: 0.0.0.0
  timeout: 30s
database:
  url: jdbc:postgresql://db.example.internal:5432/app
  pool: 10
features:
  - search
  - export
`;

export const EXAMPLES: DiffExample[] = [
  {
    id: 'code',
    name: l('Código Java alterado', 'Changed Java code'),
    left: `public class PedidoService {

    private final PedidoRepository repository;

    public Pedido buscar(long id) {
        return repository.findById(id).orElse(null);
    }

    public BigDecimal total(Pedido pedido) {
        BigDecimal soma = BigDecimal.ZERO;
        for (Item item : pedido.itens()) {
            soma = soma.add(item.preco());
        }
        return soma;
    }
}
`,
    right: `public class PedidoService {

    private final PedidoRepository repository;

    public Optional<Pedido> buscar(long id) {
        return repository.findById(id);
    }

    public BigDecimal total(Pedido pedido) {
        return pedido.itens().stream()
            .map(Item::preco)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public int quantidade(Pedido pedido) {
        return pedido.itens().size();
    }
}
`,
  },
  {
    id: 'text',
    name: l('Texto revisado (use palavra ou caractere)', 'Revised text (use word or character)'),
    left: 'O sistema processa os pedidos em lote a cada hora e envia um relatório por e-mail para a equipe de operações.\n',
    right: 'O sistema processa os pedidos em tempo real e envia um resumo diário por e-mail para a equipe de operações e de finanças.\n',
  },
  {
    id: 'merge3',
    name: l('Configuração com mudanças dos dois lados (merge de três vias)', 'Configuration changed on both sides (three-way merge)'),
    base: svcBase,
    left: svcBase.replace('timeout: 30s', 'timeout: 45s').replace('pool: 10', 'pool: 20'),
    right: svcBase.replace('port: 8080', 'port: 9090').replace('pool: 10', 'pool: 15').replace('  - export\n', '  - export\n  - audit\n'),
  },
];

export const STRUCT_EXAMPLE = {
  left: JSON.stringify({ service: 'billing', replicas: 2, ports: [8080, 8443], env: { LOG_LEVEL: 'info', REGION: 'sa-east-1' } }, null, 2),
  right: 'service: billing\nreplicas: 3\nports:\n  - 8080\n  - 9443\nenv:\n  REGION: sa-east-1\n  LOG_LEVEL: debug\n  TRACING: "true"\n',
};

export const DOC: ToolDoc = {
  objective: l(
    'Comparar e mesclar textos, códigos e arquivos de configuração no navegador, com merge de três vias que distingue mudanças independentes de conflitos reais.',
    'Compare and merge text, code and configuration files in the browser, with a three-way merge that tells independent changes apart from real conflicts.',
  ),
  usage: [
    l('Cole ou importe os documentos; a comparação roda num Web Worker enquanto você digita.', 'Paste or import the documents; the comparison runs in a Web Worker as you type.'),
    l('Escolha linha, palavra ou caractere, a exibição lado a lado ou unificada e as opções de normalização.', 'Pick line, word or character, side-by-side or unified view and the normalization options.'),
    l('Navegue entre as diferenças com os botões ou com Alt+↓ / Alt+↑; copie ou baixe o diff unificado.', 'Navigate differences with the buttons or Alt+↓ / Alt+↑; copy or download the unified diff.'),
    l('No merge de duas vias, escolha o lado de cada bloco; no de três vias, informe a base e resolva só os conflitos.', 'In the two-way merge, choose the side of each block; in the three-way one, provide the base and resolve only the conflicts.'),
    l('A comparação estrutural compara JSON, YAML e arquivos chave=valor por caminho, sem depender da ordem.', 'The structural comparison compares JSON, YAML and key=value files by path, regardless of order.'),
  ],
  formats: [
    l('Qualquer texto (UTF-8), até 2 MB por documento.', 'Any text (UTF-8), up to 2 MB per document.'),
    l('Estrutural: JSON, YAML, .properties, .env e .ini.', 'Structural: JSON, YAML, .properties, .env and .ini.'),
    l('Exportação: diff unificado (.diff, compatível com patch/git apply), resultado por palavra com marcadores [-…-]{+…+} e documento mesclado.', 'Export: unified diff (.diff, compatible with patch/git apply), word result with [-…-]{+…+} markers and the merged document.'),
  ],
  examples: EXAMPLES.map((e) => e.name),
  processing: [
    { kind: 'processing', text: l('O diff é calculado de verdade (Myers), com o menor número de inserções e remoções.', 'The diff is really computed (Myers), with the fewest insertions and deletions.') },
    { kind: 'semantic', text: l('A comparação estrutural interpreta os documentos e compara valores por caminho.', 'The structural comparison parses the documents and compares values by path.') },
    { kind: 'heuristic', text: l('O pareamento de linhas removidas e inseridas como "modificadas" é posicional dentro de cada bloco.', 'Pairing removed and inserted lines as "modified" is positional within each block.') },
  ],
  algorithms: [
    { name: l('Myers O(ND), espaço linear', 'Myers O(ND), linear space'), text: l('Busca a "cobra do meio" pelas duas pontas e divide o problema; prefixo e sufixo comuns são removidos antes.', 'Searches the "middle snake" from both ends and splits the problem; common prefix and suffix are removed first.') },
    { name: l('diff3', 'diff3'), text: l('Linhas da base que casam nos dois lados viram pontos de sincronização; entre eles, a mudança de um lado só é aplicada e mudanças diferentes nos dois lados são conflito.', 'Base lines matched on both sides become sync points; between them, a one-sided change is applied and different changes on both sides are a conflict.') },
  ],
  limitations: [
    l('Até 2 MB por documento; por caractere, até 100 mil caracteres. A comparação é interrompida após 15 s.', 'Up to 2 MB per document; by character, up to 100,000 characters. The comparison stops after 15 s.'),
    l('Movimentação de blocos aparece como remoção e inserção.', 'Moved blocks appear as removal and insertion.'),
    l('O merge de três vias é por linha: dois lados alterando linhas vizinhas no mesmo trecho também geram conflito, como no git.', 'The three-way merge is line-based: both sides changing neighboring lines in the same section also conflict, as in git.'),
    l('Na comparação estrutural, comentários e a ordem das chaves são desconsiderados; listas são comparadas por posição.', 'In the structural comparison, comments and key order are disregarded; lists are compared by position.'),
  ],
  security: [l('Os documentos são tratados como texto; nada é executado ou renderizado como HTML.', 'Documents are treated as text; nothing is executed or rendered as HTML.')],
  privacy: [l('Os documentos ficam só na memória da página e não são salvos.', 'Documents stay only in the page’s memory and are not saved.')],
};
