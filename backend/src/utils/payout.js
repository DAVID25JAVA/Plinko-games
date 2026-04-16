const payoutTable = [5, 3, 2, 1.5, 1, 0.5, 0.2, 0.5, 1, 1.5, 2, 3, 5];

const getPayout = (binIndex) => {
  return payoutTable[binIndex] || 0;
};

 export { getPayout };
 