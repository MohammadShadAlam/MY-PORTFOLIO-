/**
 * One set of pins, two arrangements.
 *
 * disc:  a golden-angle spiral, the packing a sunflower uses for its seeds.
 * board: a square grid, better for crisp logos.
 *
 * Both cover the same area, so the pins keep an even density while they travel.
 * Coordinates are x/z pairs in units of the disc radius.
 */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const BOARD_HALF = Math.sqrt(Math.PI) / 2;

export interface PinLayout {
  count: number;
  side: number;
  pinRadius: number;
  disc: Float32Array;
  board: Float32Array;
}

export function createLayout(side: number): PinLayout {
  const count = side * side;
  const disc = new Float32Array(count * 2);
  const board = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const radius = Math.sqrt((i + 0.5) / count);
    const angle = i * GOLDEN_ANGLE;
    disc[i * 2] = Math.cos(angle) * radius;
    disc[i * 2 + 1] = Math.sin(angle) * radius;
  }

  // Slice the disc into columns, then sort each column. Neighbours on the disc
  // stay neighbours on the board, so no pin has to cross the whole sculpture.
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => disc[a * 2] - disc[b * 2]);
  const step = (BOARD_HALF * 2) / side;

  for (let col = 0; col < side; col++) {
    const column = order.slice(col * side, (col + 1) * side).sort((a, b) => disc[a * 2 + 1] - disc[b * 2 + 1]);
    column.forEach((pin, row) => {
      board[pin * 2] = -BOARD_HALF + (col + 0.5) * step;
      board[pin * 2 + 1] = -BOARD_HALF + (row + 0.5) * step;
    });
  }

  return { count, side, pinRadius: step * 0.455, disc, board };
}
