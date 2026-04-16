import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./src/config/db.js";
import round from "./src/routes/roundRoutes.js";

const app = express();
await connectDB();

app.use(express.json())
app.use(express?.urlencoded({ extended: true }));

const allowOrigin=['http://localhost:3000', '']

// Add Proxy--->
app.use(cors({
    origin:allowOrigin,
    credentials:true
}))


app.use("/api/rounds", round)
// app.use((res, req) => {
//    req.send("API is working fine....");
// });



const PORT = process?.env?.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server is running on port :${PORT}`);
});
