import { Incident, LEVELS } from './incident.model';
import { INCIDENTS_1 } from './incidents.part1';
import { INCIDENTS_2 } from './incidents.part2';

/** Os 20 incidentes, do nível básico ao avançado */
export const INCIDENTS: readonly Incident[] = [...INCIDENTS_1, ...INCIDENTS_2].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));

/** Número exibido no lugar do título (que revelaria a causa) */
export const incidentNumber = (id: string): string => String(INCIDENTS.findIndex((i) => i.id === id) + 1).padStart(2, '0');
