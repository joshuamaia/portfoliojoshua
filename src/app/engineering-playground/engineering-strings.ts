import { Lang } from '../i18n/i18n';

/** Textos compartilhados do Engineering Playground (página principal e moldura dos laboratórios) */
const pt = {
  eyebrow: 'Engineering Playground',
  title: 'Engineering Playground',
  subtitle: 'Laboratórios interativos de algoritmos, dados, arquitetura, concorrência, segurança, processos e desempenho.',
  intro:
    'Laboratórios que rodam inteiramente no seu navegador: algoritmos e estruturas de dados em TypeScript, SQLite real em WebAssembly, simuladores de arquitetura e de concorrência, padrões de projeto executáveis, investigação de incidentes, processos BPMN, criptografia real e benchmarks no seu dispositivo.',
  localOnly: 'Nada é enviado a servidores. Preferências, históricos e estatísticas ficam só neste navegador (localStorage) e podem ser apagados abaixo.',
  countLabs: 'laboratórios de engenharia',
  countGames: 'jogos no Dev Playground',
  countTotal: 'experiências interativas',
  open: 'Abrir',
  openLab: (name: string) => `Abrir ${name}`,
  complexityLabel: 'Complexidade',
  complexity: { basic: 'Básica', intermediate: 'Intermediária', advanced: 'Avançada' },
  conceptsLabel: 'Conceitos demonstrados',
  simulatedBadge: 'Simulação educacional',
  backToHub: 'Voltar ao Engineering Playground',
  backToCv: 'Voltar ao currículo',
  storageUnavailable: 'O armazenamento local está indisponível: o laboratório funciona normalmente, mas preferências e históricos não serão salvos.',
  howToUse: 'Como usar',
  conceptsTitle: 'Conceitos técnicos',
  realVsSimulated: 'Real × simulado',
  codeTitle: 'Código real (extraído do fonte)',
  clearTitle: 'Dados salvos neste navegador',
  clearText: (n: number) => (n === 0 ? 'Nenhum dado dos laboratórios está salvo.' : n === 1 ? '1 item salvo pelos laboratórios.' : `${n} itens salvos pelos laboratórios.`),
  clearAll: 'Apagar dados dos laboratórios',
  clearConfirm: 'Apagar preferências, históricos, recordes e conquistas de todos os laboratórios? Esta ação não pode ser desfeita.',
  confirm: 'Apagar',
  cancel: 'Cancelar',
  cleared: 'Dados apagados.',
  devPlaygroundLink: 'Procurando os jogos? Eles estão no Dev Playground.',
};

export type EngineeringStrings = typeof pt;

const en: EngineeringStrings = {
  eyebrow: 'Engineering Playground',
  title: 'Engineering Playground',
  subtitle: 'Interactive labs on algorithms, data, architecture, concurrency, security, processes and performance.',
  intro:
    'Labs that run entirely in your browser: algorithms and data structures in TypeScript, real SQLite in WebAssembly, architecture and concurrency simulators, executable design patterns, incident investigation, BPMN processes, real cryptography and benchmarks on your device.',
  localOnly: 'Nothing is sent to servers. Preferences, histories and statistics stay in this browser only (localStorage) and can be deleted below.',
  countLabs: 'engineering labs',
  countGames: 'games in the Dev Playground',
  countTotal: 'interactive experiences',
  open: 'Open',
  openLab: (name: string) => `Open ${name}`,
  complexityLabel: 'Complexity',
  complexity: { basic: 'Basic', intermediate: 'Intermediate', advanced: 'Advanced' },
  conceptsLabel: 'Concepts demonstrated',
  simulatedBadge: 'Educational simulation',
  backToHub: 'Back to the Engineering Playground',
  backToCv: 'Back to the résumé',
  storageUnavailable: 'Local storage is unavailable: the lab works normally, but preferences and histories will not be saved.',
  howToUse: 'How to use',
  conceptsTitle: 'Technical concepts',
  realVsSimulated: 'Real vs. simulated',
  codeTitle: 'Real code (extracted from the source)',
  clearTitle: 'Data saved in this browser',
  clearText: (n: number) => (n === 0 ? 'No lab data is saved.' : n === 1 ? '1 item saved by the labs.' : `${n} items saved by the labs.`),
  clearAll: 'Delete lab data',
  clearConfirm: 'Delete preferences, histories, records and achievements of every lab? This cannot be undone.',
  confirm: 'Delete',
  cancel: 'Cancel',
  cleared: 'Data deleted.',
  devPlaygroundLink: 'Looking for the games? They are in the Dev Playground.',
};

export const ENGINEERING_STRINGS: Record<Lang, EngineeringStrings> = { 'pt-BR': pt, en };
