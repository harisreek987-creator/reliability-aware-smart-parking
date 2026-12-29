// Canonical Mulberry32 implementation (Section 3.2 of SIMULATION_LOGIC_SPEC.md)
export type PRNG = () => number;

export function createMulberry32(seed: number): PRNG {
  let a = seed >>> 0;
  return function sample(): number {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RandomEngine {
  worldPRNG: PRNG;
  cameraPRNG: PRNG;
  masterSeed: number;
}

export function createRandomEngine(masterSeed: number): RandomEngine {
  const s = masterSeed >>> 0;
  const worldSeed = s;
  // S_camera = ((Math.imul(S, 1664525) + 1013904223) >>> 0)
  const cameraSeed = (Math.imul(s, 1664525) + 1013904223) >>> 0;

  return {
    worldPRNG: createMulberry32(worldSeed),
    cameraPRNG: createMulberry32(cameraSeed),
    masterSeed: s,
  };
}
