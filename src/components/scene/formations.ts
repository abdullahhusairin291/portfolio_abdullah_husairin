// The cloud the cubes fly in from on first load.

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function scatter(count: number, seed = 7): Float32Array {
  const r = rand(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const rad = 6 + r() * 10;
    const s = Math.sqrt(1 - u * u);
    out[i * 3] = Math.cos(t) * s * rad;
    out[i * 3 + 1] = u * rad;
    out[i * 3 + 2] = Math.sin(t) * s * rad - 4;
  }
  return out;
}
