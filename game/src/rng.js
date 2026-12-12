// Seeded RNG: every run is reproducible from its seed word (shown on the title screen).
export function hashSeedWord(word) {
  let h = 2166136261;
  for (let i = 0; i < word.length; i++) { h ^= word.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeRng(seedWord) {
  let a = hashSeedWord(String(seedWord).toUpperCase()) || 1;
  const next = () => { // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a2 = [...arr];
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
  };
}
const SYL = ['ASH', 'EMBER', 'CIND', 'PYRE', 'FLINT', 'SMOKE', 'COAL', 'FLARE', 'BRAND', 'SOOT'];
export function randomSeedWord() {
  return SYL[Math.floor(Math.random() * SYL.length)] + '-' + Math.floor(100 + Math.random() * 900);
}
