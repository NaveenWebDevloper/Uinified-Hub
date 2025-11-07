import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { configureAuth } from "./auth";
import { listTasks, createTask, updateTask } from "./routes/tasks";
import { listJobs } from "./routes/jobs";
import { createCheckoutSession } from "./routes/payments";
import { createServer as createViteServer } from "vite";

export async function createServer() {
  const app = express();
  const port = process.env.PORT || 8080;

  // Middleware
  app.use(cors({ credentials: true, origin: true }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Auth configuration & routes
  void configureAuth(app);

  // Health & demo
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Jobs
  app.get("/api/jobs", listJobs);

  // Tasks
  app.get("/api/tasks", listTasks);
  app.post("/api/tasks", createTask);
  app.patch("/api/tasks/:id", updateTask);

  // Payments
  app.post("/api/payments/checkout-session", createCheckoutSession);

  // Development mode with Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
