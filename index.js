const dotenv = require("dotenv");
dotenv.config();

console.log("🔍 CLIENT_URL from env:", process.env.CLIENT_URL);
console.log("🔍 NODE_ENV:", process.env.NODE_ENV);

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const cors = require("cors");

const connectDB = require("./config/database");
const authRoutes = require("./routes/auth");
const searchRoutes = require("./routes/search");
const collectionRoutes = require("./routes/collections");

const app = express();

connectDB();

require("./config/passport")(passport);

// MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://your-frontend.vercel.app",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (
        allowedOrigins.indexOf(origin) === -1 &&
        process.env.NODE_ENV === "production"
      ) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
    exposedHeaders: ["set-cookie"],
  }),
);

// Session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || process.env.MONGO_URI,
    touchAfter: 24 * 3600,
  }),
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  },
};

if (process.env.NODE_ENV === "production" && process.env.DOMAIN) {
  sessionConfig.cookie.domain = process.env.DOMAIN;
}

app.use(session(sessionConfig));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Request logging
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// ROUTES
app.use("/auth", authRoutes);
app.use("/api", searchRoutes);
app.use("/api/collections", collectionRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "🖼️ MERN OAuth Image Search API",
    status: "Running",
    authenticated: req.isAuthenticated ? req.isAuthenticated() : false,
    timestamp: new Date().toISOString(),
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
  });
});

// Add this BEFORE your 404 handler
app.get("/auth/google/undefined/auth/callback", (req, res) => {
  console.log("⚠️ Caught malformed callback in main app");
  console.log("Query:", req.query);

  // If there's a code, redirect to correct callback
  if (req.query.code) {
    res.redirect(`/auth/google/callback?code=${req.query.code}`);
  } else {
    res.redirect("/auth/google/callback");
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("💥 Error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// START SERVER
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔐 OAuth providers: Google, Facebook, GitHub`);
  console.log(
    `💾 MongoDB: ${mongoose.connection.readyState === 1 ? "Connected" : "Disconnected"}`,
  );
  console.log(`${"=".repeat(60)}\n`);
});
