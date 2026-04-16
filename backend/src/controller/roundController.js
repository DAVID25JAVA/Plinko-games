import crypto from "crypto";
import roundModel from "../models/round.js";
import { sha256 } from "../utils/hash.js";
import { generateResult } from "../utils/plinkoEngine.js";
import { getPayout } from "../utils/payout.js";

export const createCommit = async (req, res) => {
  try {
    const serverSeed = crypto.randomBytes(32).toString("hex");
    const nonce = Math.floor(Math.random() * 100000).toString();
    const commitHex = sha256(`${serverSeed}:${nonce}`);

    const round = await roundModel.create({ serverSeed, nonce, commitHex });
    res.json({ roundId: round._id, commitHex, nonce });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const startRound = async (req, res) => {
  try {
    const { clientSeed, betCents } = req.body;
    const dropCol = Number(req.body.dropColumn);

    if (!clientSeed || typeof clientSeed !== "string") {
      return res.status(400).json({ error: "Invalid clientSeed" });
    }
    if (isNaN(dropCol) || dropCol < 0 || dropCol > 12) {
      return res.status(400).json({ error: "dropColumn must be 0-12" });
    }
    if (!betCents || betCents <= 0) {
      return res.status(400).json({ error: "Invalid betCents" });
    }

    const round = await roundModel.findById(req.params.id);
    if (!round) return res.status(404).json({ error: "Round not found" });
    if (round.status !== "CREATED") {
      return res.status(400).json({ error: "Round already started" });
    }

    const result = generateResult({
      serverSeed: round.serverSeed,
      clientSeed,
      nonce: round.nonce,
      dropColumn: dropCol,
    });

    const payoutMultiplier = getPayout(result.binIndex);

    Object.assign(round, {
      clientSeed,
      combinedSeed: result.combinedSeed,
      pegMapHash: result.pegMapHash,
      dropColumn: dropCol,
      binIndex: result.binIndex,
      payoutMultiplier,
      betCents,
      pathJson: result.path,
      rows: result.rows,
      status: "STARTED",
    });

    await round.save();
    res.json({ ...result, payoutMultiplier });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const revealRound = async (req, res) => {
  try {
    const round = await roundModel.findById(req.params.id);
    if (!round) return res.status(404).json({ error: "Round not found" });
    if (round.status !== "STARTED") {
      return res.status(400).json({ error: "Round not started yet" });
    }

    round.status = "REVEALED";
    round.revealedAt = new Date();
    await round.save();

    res.json({ serverSeed: round.serverSeed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getRound = async (req, res) => {
  try {
    const round = await roundModel.findById(req.params.id);
    if (!round) return res.status(404).json({ error: "Round not found" });
    res.json(round);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const verifyRound = async (req, res) => {
  try {
    const { serverSeed, clientSeed, nonce, dropColumn } = req.query;

    if (!serverSeed || !clientSeed || !nonce || dropColumn === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const dropCol = Number(dropColumn);
    if (isNaN(dropCol) || dropCol < 0 || dropCol > 12) {
      return res.status(400).json({ error: "dropColumn must be 0-12" });
    }

    const result = generateResult({ serverSeed, clientSeed, nonce, dropColumn: dropCol });
    const commitHex = sha256(`${serverSeed}:${nonce}`);

    res.json({ commitHex, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getRecentRounds = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const rounds = await roundModel
      .find({ status: "REVEALED" })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("-serverSeed");  
    res.json(rounds);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};