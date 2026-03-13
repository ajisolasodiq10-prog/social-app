// ─────────────────────────────────────────────────────────────
// server.js
// PURPOSE: The entry point — starts the whole application.
// ─────────────────────────────────────────────────────────────
require("dotenv").config();
const express    = require("express");
const connectDB  = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const userRoutes = require("./routes/userRoutes"); 

const app  = express();
const PORT = process.env.PORT || 5000;

// ── 1. Connect to MongoDB 
connectDB();

// ── 2. Middleware 

app.use(express.json());
app.use(express.static("public"));


// ── 3. Start the server 
app.listen(PORT, () => {
  console.log("Server is running on http://localhost:${PORT}");
});
// ── 4. Routes 

app.use("/api", authRoutes);
app.use("/api", postRoutes);
app.use("/api", userRoutes);



