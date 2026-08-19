export interface HexCoord {
  q: number;
  r: number;
}

export function hexKey(hex: HexCoord): string {
  return `${hex.q},${hex.r}`;
}

export function hexEquals(a: HexCoord, b: HexCoord): boolean {
  return a.q === b.q && a.r === b.r;
}

export function hex(q: number, r: number): HexCoord {
  return { q: q === 0 ? 0 : q, r: r === 0 ? 0 : r };
}
