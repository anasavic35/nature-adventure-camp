const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.VERCEL_URL || "https://nature-adventure-camp.vercel.app"
        : [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3001",
            "https://nature-adventure-camp.vercel.app",
          ],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require("./routes/auth");
const toursRoutes = require("./routes/tours");
const activitiesRoutes = require("./routes/activities");
const tagsRoutes = require("./routes/tags");
const faqRoutes = require("./routes/faq");
const teamRoutes = require("./routes/team");
const valuesRoutes = require("./routes/values");
const storageRoutes = require("./routes/storage");

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tours", toursRoutes);
app.use("/api/activities", activitiesRoutes);
app.use("/api/tags", tagsRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/values", valuesRoutes);
app.use("/api/storage", storageRoutes);

// Serve static files from React app in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../app/build")));

  // Handle React routing, return all requests to React app
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../app/build/index.html"));
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
