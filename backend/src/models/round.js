import mongoose from "mongoose";

const roundSchema = new mongoose.Schema(
  {
    createdAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["CREATED", "STARTED", "REVEALED"],
      default: "CREATED",
    },

    nonce: { type: String, required: true },
    commitHex: { type: String, required: true },
    serverSeed: String,
    clientSeed: String,
    combinedSeed: String,
    pegMapHash: String,

    rows: { type: Number, default: 12 },
    dropColumn: Number,
    binIndex: Number,

    payoutMultiplier: Number,
    betCents: Number,

    pathJson: [String],

    revealedAt: Date,
  },
  { timestamps: true }
);

const roundeModel = mongoose.model("Round", roundSchema);
export default roundeModel
