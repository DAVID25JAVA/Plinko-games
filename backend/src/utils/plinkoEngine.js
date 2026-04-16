import { sha256 } from "./hash.js";
import { xorshift32, getSeedFromHash } from "./prng.js";

const generateResult = ({ serverSeed, clientSeed, nonce, dropColumn }) => {
  const combinedSeed = sha256(`${serverSeed}:${clientSeed}:${nonce}`);

  const seedInt = getSeedFromHash(combinedSeed);
  const rand = xorshift32(seedInt);

  const rows = 12;
  let pos = 0;
  let path = [];
  let pegMap = [];

 
  for (let r = 0; r < rows; r++) {
    let row = [];
    for (let i = 0; i <= r; i++) {
      let bias = 0.5 + (rand() - 0.5) * 0.2;
      row.push(Number(bias.toFixed(6)));
    }
    pegMap.push(row);
  }

  const pegMapHash = sha256(JSON.stringify(pegMap));

  const adj = (dropColumn - Math.floor(rows / 2)) * 0.01;

  for (let r = 0; r < rows; r++) {
    let pegIndex = Math.min(pos, r);
    let bias = pegMap[r][pegIndex];

    let finalBias = Math.max(0, Math.min(1, bias + adj));
    let rnd = rand();

    if (rnd < finalBias) {
      path.push("L");
    } else {
      path.push("R");
      pos++;
    }
  }

  return {
    combinedSeed,
    pegMapHash,
    binIndex: pos,
    path,
    rows,
  };
};


export {generateResult}