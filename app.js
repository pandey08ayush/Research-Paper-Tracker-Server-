import express from "express";
import reserachRoutes  from './router/reserachRouter.js';
import analyticsRoutes from './router/analyticsRouter.js';
import cors from 'cors';

const app = express();

// app.use(cors({
//   origin: "http://localhost:5173", // Vite React
//   methods: ["GET", "POST", "PUT", "DELETE"],
//   credentials: true
// }));

app.use(cors({
  origin: "*"
}));

app.use(express.json());
app.use("/api/research",reserachRoutes);
app.use("/api/analytics",analyticsRoutes);

// test route
app.get("/test", (req, res) => {
  res.json({ ok: true });
});

export default app;
