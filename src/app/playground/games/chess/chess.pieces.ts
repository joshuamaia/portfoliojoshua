/**
 * Peças desenhadas para este projeto: formas geométricas simples em SVG (viewBox 40 × 40),
 * sem usar conjuntos de peças de terceiros. Cada peça é uma lista de formas; as marcas
 * internas ("detail") usam a cor de contraste para continuar legíveis nas peças pretas.
 */
export interface PieceShape {
  /** Caminhos preenchidos com a cor da peça */
  body: string[];
  /** Traços internos (olho do cavalo, fenda do bispo…) */
  detail: string[];
}

const BASE = 'M10 31h20a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 1-1.5 1.5h-21A1.5 1.5 0 0 1 8 34.5V33a2 2 0 0 1 2-2z';

export const PIECE_SHAPES: Readonly<Record<number, PieceShape>> = {
  // Peão: cabeça redonda sobre um corpo em sino
  1: {
    body: [BASE, 'M14 31c0-5 2-8.5 4.2-10.2a6 6 0 1 1 3.6 0C24 22.5 26 26 26 31z'],
    detail: [],
  },
  // Cavalo: cabeça estilizada em blocos angulares
  2: {
    body: [BASE, 'M12 31c0-6 3-9 6-11.5-2.6.4-4.6 1.4-6.2 3.2L9 20.5c1.4-4.6 4.6-8.6 9-10.5l1.4-3.5 2.6 3.2C28 11.2 30 17 29 31z'],
    detail: ['M18.5 14.2h.01', 'M22.5 17.5c1.6 3.4 2 7.4 1.7 11'],
  },
  // Bispo: mitra com fenda diagonal e esfera no topo
  3: {
    body: [BASE, 'M14.5 31c-2.4-3.2-3.2-6.4-2.6-9.6.8-4.2 4.2-8 8.1-10.6 3.9 2.6 7.3 6.4 8.1 10.6.6 3.2-.2 6.4-2.6 9.6z', 'M20 4.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z'],
    detail: ['M17 21.5l5.5-5.5'],
  },
  // Torre: corpo reto com ameias
  4: {
    body: [BASE, 'M13 31l1.2-14h11.6L27 31z', 'M11 8h3.6v3H17V8h6v3h2.4V8H29v8.6H11z'],
    detail: ['M14.5 16.6h11'],
  },
  // Dama: coroa de cinco pontas
  5: {
    body: [BASE, 'M11 31L8.5 14.5l5.5 6 2.2-9.5 3.8 9 3.8-9 2.2 9.5 5.5-6L29 31z'],
    detail: ['M12 27h16'],
  },
  // Rei: corpo arredondado com cruz no topo
  6: {
    body: [BASE, 'M12.5 31c-2.8-4.6-3.4-8.6-.6-11 2.6-2.2 5.6-1.2 8.1 1.6 2.5-2.8 5.5-3.8 8.1-1.6 2.8 2.4 2.2 6.4-.6 11z', 'M18.8 4h2.4v3.2h3v2.4h-3V15h-2.4V9.6h-3V7.2h3z'],
    detail: ['M13 27h14'],
  },
};
