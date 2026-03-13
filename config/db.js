
// config/db.js
// PURPOSE: Connect our Node.js app to a MongoDB database.

const mongoose = require("mongoose");

// This URL tells mongoose WHERE to find MongoDB.
//mongoose.connect(DB_URL);
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB successfully!");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;