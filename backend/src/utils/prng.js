
const xorshift32 = (seed) => {
  let x = seed === 0 ? 1 : seed;  
  return () => {
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
};

const getSeedFromHash = (hash) => {
  const seed = parseInt(hash.substring(0, 8), 16);
  return seed === 0 ? 1 : seed;
};

export { xorshift32, getSeedFromHash };