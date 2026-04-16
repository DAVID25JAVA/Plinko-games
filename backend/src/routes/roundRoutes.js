// routes/round.js
import { Router } from "express";
import {
  createCommit,
  startRound,
  revealRound,
  getRound,
  verifyRound,
  getRecentRounds,
} from "../controller/roundController.js";

const round = Router();

round.get("/", getRecentRounds);         
round.post("/commit", createCommit);     
round.get("/verify", verifyRound);      
round.get("/:id", getRound);            
round.post("/:id/start", startRound);   
round.post("/:id/reveal", revealRound); 

export default round;