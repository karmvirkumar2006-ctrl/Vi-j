import { Tube } from './types';

export const GAME_COLORS = [
  '#FFB6C1', // Pastel Pink
  '#87CEEB', // Pastel Blue
  '#FFFACD', // Pastel Yellow
  '#B2F2BB', // Pastel Mint Green
  '#E5DBFF', // Pastel Purple
  '#FFD3B6', // Pastel Coral / Peach
  '#D3C5E5', // Pastel Lavender
  '#A8E6CF', // Pastel Seafoam
  '#FF8B94', // Pastel Rose
  '#64748B', // Slate Grey / Hidden placeholder
];

// Returns a random but seeded number between 0 and 1
function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateLevel(levelNumber: number, mode: 'classic'): Tube[] {
  // Determine number of colors based on level
  let colorCount = 3;
  if (levelNumber > 2) colorCount = 4;
  if (levelNumber > 5) colorCount = 5;
  if (levelNumber > 10) colorCount = 6;
  if (levelNumber > 20) colorCount = 7;
  if (levelNumber > 40) colorCount = 8;
  if (levelNumber > 75) colorCount = 9;

  // Max out at 9 colors
  colorCount = Math.min(colorCount, 9);

  // Available colors for this level
  const activeColors = GAME_COLORS.slice(0, colorCount);

  // Create blocks: 4 blocks of each color
  const colorPool: string[] = [];
  activeColors.forEach((color) => {
    for (let i = 0; i < 4; i++) {
      colorPool.push(color);
    }
  });

  // Seeded shuffle to make it reproducible but random for each level
  let seed = levelNumber * 123.456;
  for (let i = colorPool.length - 1; i > 0; i--) {
    const r = seededRandom(seed);
    seed += 10.5;
    const j = Math.floor(r * (i + 1));
    const temp = colorPool[i];
    colorPool[i] = colorPool[j];
    colorPool[j] = temp;
  }

  // Create filled tubes
  const tubes: Tube[] = [];
  for (let i = 0; i < colorCount; i++) {
    const tubeColors: string[] = [];
    for (let j = 0; j < 4; j++) {
      tubeColors.push(colorPool[i * 4 + j]);
    }
    tubes.push({
      id: i + 1,
      colors: tubeColors,
      capacity: 4,
    });
  }

  // Add 2 empty tubes
  const emptyCount = levelNumber > 15 ? 3 : 2;
  for (let i = 0; i < emptyCount; i++) {
    tubes.push({
      id: colorCount + i + 1,
      colors: [],
      capacity: 4,
    });
  }

  return tubes;
}

export function getHint(tubes: Tube[]): { from: number; to: number } | null {
  // Simple AI solver step to find a valid move
  for (let s = 0; s < tubes.length; s++) {
    const source = tubes[s];
    if (source.colors.length === 0) continue;

    // Check if source tube is already single-colored and complete
    const isSourceComplete =
      source.colors.length === 4 &&
      source.colors.every((c) => c === source.colors[0]);
    if (isSourceComplete) continue;

    const sourceTopColor = source.colors[source.colors.length - 1];
    
    // Find consecutive same colors from top of source
    let consecCount = 0;
    for (let k = source.colors.length - 1; k >= 0; k--) {
      if (source.colors[k] === sourceTopColor) consecCount++;
      else break;
    }

    // Check if source top colors are already placed perfectly in an otherwise empty tube
    // If we're moving the top color of a solid single-color clean tube to an empty tube, that's a redundant backward move
    const isSourceAllOneColor = source.colors.every((c) => c === sourceTopColor);

    for (let d = 0; d < tubes.length; d++) {
      if (s === d) continue;
      const dest = tubes[d];

      // Can't pour to full tube
      if (dest.colors.length >= dest.capacity) continue;

      const emptySpace = dest.capacity - dest.colors.length;

      if (dest.colors.length === 0) {
        // Moving all of source's single color to empty is useless (just shifts position)
        if (isSourceAllOneColor) continue;
        
        return { from: source.id, to: dest.id };
      } else {
        const destTopColor = dest.colors[dest.colors.length - 1];
        if (destTopColor === sourceTopColor && emptySpace >= 1) {
          return { from: source.id, to: dest.id };
        }
      }
    }
  }
  return null;
}
