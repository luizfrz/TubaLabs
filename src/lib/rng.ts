/** Gerador determinístico (mulberry32) — permite `?seed=N` para testes reproduzíveis. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sorteia `length` índices em [0, size) sem repetir o anterior em sequência. */
export function drawQueue(size: number, length: number, rng: () => number = Math.random): number[] {
  if (size < 2) return Array.from({ length }, () => 0);
  const out: number[] = [];
  let prev = -1;
  while (out.length < length) {
    const i = Math.floor(rng() * size);
    if (i === prev) continue;
    out.push(i);
    prev = i;
  }
  return out;
}

export function seedFromUrl(search: string = typeof location === 'undefined' ? '' : location.search): number | null {
  const raw = new URLSearchParams(search).get('seed');
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}
