// server.js
// Entry point — configures and starts the Express application.

require("dotenv").config();

const express     = require("express");
const path        = require("path");
const rateLimit   = require("express-rate-limit");
const casesRouter = require("./routes/cases");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Rate limiting ─────────────────────────────────────────────
// Limits each IP to 60 requests per minute to protect the REPD API
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 60,                  // max 60 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again in a minute." }
});

app.use(limiter);

// ── Template engine ───────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ── Static files ──────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

// ── Routes ────────────────────────────────────────────────────
app.use("/", casesRouter);

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render("error", { message: "Page not found.", code: 404 });
});

// ── Global error handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).render("error", { message: "Internal server error.", code: 500 });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  ALERTNET running at http://localhost:${PORT}`);
});