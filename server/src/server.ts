import express from "express";
import "dotenv/config";

const app = express();
const PORT = 3000;

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Bookworm API is running",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
