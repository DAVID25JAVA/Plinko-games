import crypto from 'crypto'

const sha256 = (data) => {
  return crypto.createHash("sha256").update(data).digest("hex");
};

export {sha256}