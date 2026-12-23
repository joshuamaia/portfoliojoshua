/** Conjuntos de dados 2D (classificação) e 1D (regressão), gerados com semente */
import { rng } from '../sampling';

export type DatasetId = 'xor' | 'linear' | 'circle' | 'spiral' | 'regression-linear' | 'regression-wave';

export interface Point {
  x: number[];
  y: number;
}

export interface Dataset {
  id: DatasetId;
  classification: boolean;
  inputs: number;
  train: Point[];
  validation: Point[];
}

export const DATASETS: { id: DatasetId; classification: boolean }[] = [
  { id: 'xor', classification: true },
  { id: 'linear', classification: true },
  { id: 'circle', classification: true },
  { id: 'spiral', classification: true },
  { id: 'regression-linear', classification: false },
  { id: 'regression-wave', classification: false },
];

// #region snippet:datasets
function generate(id: DatasetId, n: number, noise: number, random: () => number): Point[] {
  const u = () => random() * 2 - 1;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    switch (id) {
      case 'xor': {
        const x = [u(), u()];
        pts.push({ x: [x[0] + gauss() * noise, x[1] + gauss() * noise], y: x[0] * x[1] >= 0 ? 0 : 1 });
        break;
      }
      case 'linear': {
        const x = [u(), u()];
        pts.push({ x, y: x[1] > 0.6 * x[0] + 0.1 + gauss() * noise ? 1 : 0 });
        break;
      }
      case 'circle': {
        const inside = i % 2 === 0;
        const r = inside ? random() * 0.45 : 0.6 + random() * 0.35;
        const t = random() * 2 * Math.PI;
        pts.push({ x: [r * Math.cos(t) + gauss() * noise, r * Math.sin(t) + gauss() * noise], y: inside ? 1 : 0 });
        break;
      }
      case 'spiral': {
        const cls = i % 2;
        const k = Math.floor(i / 2) / (n / 2);
        const r = 0.1 + k * 0.85;
        const t = k * 3.2 * Math.PI + cls * Math.PI;
        pts.push({ x: [r * Math.cos(t) + gauss() * noise * 0.5, r * Math.sin(t) + gauss() * noise * 0.5], y: cls });
        break;
      }
      case 'regression-linear': {
        const x = u();
        pts.push({ x: [x], y: 0.7 * x - 0.1 + gauss() * noise });
        break;
      }
      case 'regression-wave': {
        const x = u();
        pts.push({ x: [x], y: 0.6 * Math.sin(3 * x) + 0.2 * x + gauss() * noise });
        break;
      }
    }
  }
  return pts;
}
// #endregion

/** 80% treino, 20% validação (pontos distintos, mesma distribuição) */
export function makeDataset(id: DatasetId, n: number, noise: number, seed: number): Dataset {
  const random = rng(seed);
  const all = generate(id, n, noise, random);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const cut = Math.round(all.length * 0.8);
  const meta = DATASETS.find((d) => d.id === id)!;
  return { id, classification: meta.classification, inputs: id.startsWith('regression') ? 1 : 2, train: all.slice(0, cut), validation: all.slice(cut) };
}
