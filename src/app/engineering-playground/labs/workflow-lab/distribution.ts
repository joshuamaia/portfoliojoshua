import { PRIORITY_WEIGHT, Priority, Specialty } from './workflow.model';

export const STRATEGIES = ['round-robin', 'least-loaded', 'specialty', 'priority'] as const;
export type Strategy = (typeof STRATEGIES)[number];

export interface Analyst {
  id: string;
  name: string;
  specialties: Specialty[];
}

/** Equipe fictícia */
export const ANALYSTS: readonly Analyst[] = [
  { id: 'ana', name: 'Ana', specialties: ['finance', 'insurance'] },
  { id: 'bruno', name: 'Bruno', specialties: ['documents', 'finance'] },
  { id: 'carla', name: 'Carla', specialties: ['people', 'documents'] },
  { id: 'diego', name: 'Diego', specialties: ['support', 'technology'] },
  { id: 'elisa', name: 'Elisa', specialties: ['technology', 'people'] },
  { id: 'fabio', name: 'Fábio', specialties: ['insurance', 'support'] },
];

export interface Queued {
  analyst: string;
  priority: Priority;
  minutes: number;
}

// #region snippet:distribution
/** Escolhe o analista de uma nova tarefa. `open` são as tarefas pendentes ou em andamento. */
export function assign(strategy: Strategy, task: { specialty?: Specialty; priority: Priority }, open: readonly Queued[], turn: number, team: readonly Analyst[] = ANALYSTS): string {
  const least = (people: readonly Analyst[], load: (id: string) => number) => people.reduce((best, a) => (load(a.id) < load(best.id) ? a : best)).id;
  const count = (id: string) => open.filter((t) => t.analyst === id).length;
  switch (strategy) {
    case 'round-robin':
      return team[turn % team.length].id;
    case 'least-loaded':
      return least(team, count);
    case 'specialty': {
      const experts = team.filter((a) => task.specialty && a.specialties.includes(task.specialty));
      return least(experts.length ? experts : team, count);
    }
    case 'priority': {
      // Só o trabalho que será atendido antes desta tarefa conta como espera
      const ahead = (id: string) => open.filter((t) => t.analyst === id && PRIORITY_WEIGHT[t.priority] >= PRIORITY_WEIGHT[task.priority]).reduce((sum, t) => sum + t.minutes, 0);
      return least(team, ahead);
    }
  }
}
// #endregion
