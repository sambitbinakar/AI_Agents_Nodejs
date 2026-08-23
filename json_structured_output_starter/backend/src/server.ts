import express from "express";
import cors from "cors";
import { loadEnv } from "./env";
import { askStructured } from "./ask_core";

loadEnv();

const app = express();
app.use(cors());
app.use(express.json());

app.use(
  cors({
    origin: ["http://localhost:3000", "https://chat.openai.com"],
    methods: ["GET", "POST", "options", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());

app.post("/ask", async (req, res) => {
  try {
    // const { askStructured } = await import("./ask_core");
    const { query } = req.body;
    if (!query || typeof query.trim() !== "string") {
      return res.status(400).json({ error: "Invalid query" });
    }
    const out = await askStructured(query.trim());
    return res.status(200).json(out);
  } catch (error) {
    console.error("Error handling /ask request:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
