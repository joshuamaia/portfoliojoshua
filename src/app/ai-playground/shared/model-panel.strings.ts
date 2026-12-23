import { l } from './ai-text';

/** Textos do painel de modelos reais (compartilhado pelos laboratórios) */
export const MODEL_PANEL = {
  titleLlm: l('Modelo de linguagem real (opcional)', 'Real language model (optional)'),
  titleEmbed: l('Modelo de embeddings real (opcional)', 'Real embedding model (optional)'),
  intro: l(
    'O modelo é baixado do Hugging Face Hub (gratuito, público) só depois da sua confirmação e roda no seu navegador. Nada do que você digita é enviado: a conexão serve apenas para baixar os arquivos do modelo.',
    'The model is downloaded from the Hugging Face Hub (free, public) only after you confirm, and it runs in your browser. Nothing you type is sent: the connection only downloads the model files.',
  ),
  choose: l('Modelo', 'Model'),
  params: l('Parâmetros', 'Parameters'),
  size: l('Download estimado', 'Estimated download'),
  license: l('Licença', 'License'),
  languages: l('Idiomas', 'Languages'),
  context: l('Contexto', 'Context'),
  dims: l('Dimensões', 'Dimensions'),
  family: l('Família', 'Family'),
  revision: l('Revisão fixada', 'Pinned revision'),
  capsTitle: l('Capacidades verificadas nos testes', 'Capabilities verified in tests'),
  capsNote: l('Resultado de testes reais com temperatura 0 (Chrome, WebGPU, GPU Intel integrada), não uma garantia: outras perguntas e outros aparelhos podem dar resultados diferentes.', 'Result of real tests at temperature 0 (Chrome, WebGPU, integrated Intel GPU), not a guarantee: other questions and other devices may give different results.'),
  purposeWarn: l('Atenção: nos testes, este modelo não foi adequado para a tarefa deste laboratório ({c}: {v}). Ele pode ser carregado, mas espere respostas ruins; o fallback determinístico continua ativo.', 'Warning: in the tests this model was not suitable for this lab\'s task ({c}: {v}). It can be loaded, but expect poor answers; the deterministic fallback stays active.'),

  check: l('Verificar compatibilidade', 'Check compatibility'),
  confirmTitle: l('Confirmar o download?', 'Confirm the download?'),
  confirmText: l(
    'Serão baixados cerca de {mb} MB de huggingface.co (e do próprio site, para o runtime WebAssembly). Os arquivos ficam salvos neste navegador para as próximas visitas e podem ser apagados aqui.',
    'About {mb} MB will be downloaded from huggingface.co (and from this site, for the WebAssembly runtime). Files are kept in this browser for future visits and can be deleted here.',
  ),
  confirmCached: l(
    'Os arquivos já estão salvos neste navegador: o carregamento não usa a internet (exceto se algum arquivo faltar).',
    'The files are already saved in this browser: loading does not use the internet (unless a file is missing).',
  ),
  device: l('Execução', 'Runs on'),
  quantization: l('Quantização', 'Quantization'),
  confirm: l('Confirmar e baixar', 'Confirm and download'),
  cancel: l('Cancelar', 'Cancel'),
  cancelDownload: l('Cancelar download', 'Cancel download'),
  unload: l('Descarregar da memória', 'Unload from memory'),
  retry: l('Tentar de novo', 'Try again'),
  ready: l('Pronto', 'Ready'),
  readyIn: l('Carregado e pronto', 'Loaded and ready'),
  useHere: l('O mesmo modelo fica disponível nos outros laboratórios enquanto esta aba estiver aberta.', 'The same model is available in the other labs while this tab is open.'),
  downloading: l('Baixando', 'Downloading'),
  progressLabel: l('Progresso do download', 'Download progress'),
  storage: l('Modelos salvos neste navegador', 'Models saved in this browser'),
  storageEmpty: l('Nenhum modelo salvo.', 'No saved models.'),
  runtime: l('Runtime WebAssembly (ONNX)', 'WebAssembly runtime (ONNX)'),
  delete: l('Apagar', 'Delete'),
  refresh: l('Atualizar lista', 'Refresh list'),
  caps: l('Recursos deste dispositivo', 'This device’s capabilities'),
  yes: l('sim', 'yes'),
  no: l('não', 'no'),
  unknown: l('não informado', 'not reported'),
  capWebgpu: l('WebGPU', 'WebGPU'),
  capF16: l('shader-f16', 'shader-f16'),
  capWasm: l('WebAssembly', 'WebAssembly'),
  capThreads: l('Várias threads no WebAssembly', 'Multi-threaded WebAssembly'),
  capCores: l('Núcleos lógicos', 'Logical cores'),
  capMemory: l('Memória (aproximada)', 'Memory (approximate)'),
  capStorage: l('Espaço livre para o site', 'Free space for this site'),
  fallbackNote: l(
    'Sem o modelo, este laboratório continua funcionando com a alternativa educacional indicada na tela.',
    'Without the model, this lab keeps working with the educational alternative shown on screen.',
  ),
} as const;

/** Estados do ciclo de vida, avisos de compatibilidade e erros */
export const MODEL_STATUS = {
  'not-loaded': l('Não carregado', 'Not loaded'),
  checking: l('Verificando compatibilidade…', 'Checking compatibility…'),
  'awaiting-confirmation': l('Aguardando confirmação', 'Awaiting confirmation'),
  downloading: l('Baixando…', 'Downloading…'),
  initializing: l('Inicializando (preparando o modelo na memória)…', 'Initializing (preparing the model in memory)…'),
  ready: l('Disponível', 'Available'),
  running: l('Executando inferência…', 'Running inference…'),
  cancelled: l('Cancelado', 'Cancelled'),
  error: l('Erro', 'Error'),
  unloaded: l('Descarregado', 'Unloaded'),
} as const;

export const COMPAT_ISSUES = {
  'no-workers': l('O navegador não oferece Web Workers: a inferência travaria a página.', 'The browser has no Web Workers: inference would freeze the page.'),
  'no-wasm': l('O navegador não oferece WebAssembly.', 'The browser has no WebAssembly.'),
  'needs-webgpu': l(
    'Este modelo precisa de WebGPU, que não está disponível aqui; em WebAssembly ele ficaria lento demais. Escolha um modelo menor.',
    'This model needs WebGPU, which is not available here; on WebAssembly it would be far too slow. Choose a smaller model.',
  ),
  'low-memory': l('O dispositivo informa pouca memória para este modelo: o navegador pode fechar a aba.', 'The device reports little memory for this model: the browser may close the tab.'),
  mobile: l('Em celulares, o download é grande e a geração consome bateria; o modo demonstrativo é a alternativa leve.', 'On phones the download is large and generation drains the battery; the demo mode is the lightweight alternative.'),
  'low-storage': l('Pouco espaço livre informado pelo navegador para salvar o modelo.', 'The browser reports little free space to store the model.'),
  'wasm-slow': l('Sem WebGPU, a geração roda no processador (WebAssembly, uma thread): espere poucos tokens por segundo.', 'Without WebGPU, generation runs on the CPU (WebAssembly, one thread): expect few tokens per second.'),
  'no-cache': l('Sem Cache Storage: o modelo será baixado de novo a cada visita.', 'No Cache Storage: the model will be downloaded again on every visit.'),
} as const;

export const RUNTIME_ERRORS = {
  cancelled: l('Operação cancelada.', 'Operation cancelled.'),
  'not-loaded': l('O modelo não está carregado.', 'The model is not loaded.'),
  busy: l('O modelo já está gerando uma resposta.', 'The model is already generating an answer.'),
  'too-long': l('Texto longo demais para o limite deste laboratório.', 'Text too long for this lab’s limit.'),
  'invalid-input': l('Entrada inválida.', 'Invalid input.'),
  'blocked-host': l('Requisição bloqueada: só o Hugging Face Hub e o próprio site são permitidos.', 'Request blocked: only the Hugging Face Hub and this site are allowed.'),
  'worker-error': l('O processo de inferência falhou (memória insuficiente ou recurso do navegador indisponível).', 'The inference process failed (not enough memory or a browser feature is unavailable).'),
  network: l('Falha de rede ao baixar o modelo. Verifique a conexão e tente de novo.', 'Network failure while downloading the model. Check the connection and try again.'),
  generic: l('Não foi possível concluir: {msg}', 'Could not finish: {msg}'),
} as const;

export const CAPABILITY_NAMES = {
  'chat-en': l('Conversa em inglês', 'Chat in English'),
  'chat-pt': l('Conversa em português', 'Chat in Portuguese'),
  json: l('JSON simples', 'Simple JSON'),
  rag: l('Resposta com fontes (RAG)', 'Answer from sources (RAG)'),
  plan: l('Plano estruturado (agente)', 'Structured plan (agent)'),
} as const;

export const CAPABILITY_LEVELS = {
  ok: l('adequado', 'suitable'),
  weak: l('instável', 'unreliable'),
  fail: l('inadequado', 'unsuitable'),
  untested: l('não testado', 'not tested'),
} as const;
