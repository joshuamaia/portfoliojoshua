import { GenerationStats, TrainerSnapshot } from './neural-flight.simulation';

/** Mensagens tipadas entre o componente e o Web Worker do modo acelerado */
export type AcceleratorRequest = { type: 'start'; snapshot: TrainerSnapshot } | { type: 'stop' };

export type AcceleratorResponse =
  /** Uma geração concluída (estatísticas reais) e o estado do treino depois dela */
  | { type: 'progress'; stats: GenerationStats; snapshot: TrainerSnapshot }
  /** Parado a pedido, entre duas gerações */
  | { type: 'stopped'; snapshot: TrainerSnapshot }
  /** Número máximo de gerações atingido */
  | { type: 'finished'; snapshot: TrainerSnapshot };
