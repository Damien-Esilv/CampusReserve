import express from "express";
import authRouter from "./routes/auth.routes.js";
import usersRouter from "./routes/users.routes.js";
import resourcesRouter from "./routes/resources.routes.js";
import reservationsRouter from "./routes/reservations.routes.js";
import loansRouter from "./routes/loans.routes.js";

const app = express();

app.use(express.json());

// Simple root + health endpoints (Lab 8)
app.get("/api", (_req, res) => {
  res.json({ ok: true, message: "CampusReserve API is running" });
});
app.get("/health", (_req, res) => res.status(200).send("OK"));

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/resources", resourcesRouter);
app.use("/api/reservations", reservationsRouter);
app.use("/api/loans", loansRouter);

// Error handling middleware
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
