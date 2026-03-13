// ─────────────────────────────────────────────────────────────
// models/User.js
//
// PURPOSE: Define the structure (shape) of a user in MongoDB.

const mongoose = require("mongoose");

// Define the schema — the blueprint for every user document
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,       // must be text
      required: true,     // cannot be empty
      trim: true,         // removes accidental spaces at start/end
      minlength: 3,       // must have at least 2 characters
    },

    email: {
      type: String,
      required: true,
      unique: true,       // no two users can share the same email
      lowercase: true,    // always stored as lowercase ("BOB@mail.com" → "bob@mail.com")
      trim: true,
    },

    password: {
      type: String,
      required: true,
      // By the time we store this, bcrypt will have already hashed it
    },
  },
  {
    timestamps: true, // Automatically adds "createdAt" and "updatedAt" fields
  }
);

// Create the Model from the schema.
// "User" → MongoDB will store these documents in a collection called "users"
const User = mongoose.model("User", userSchema);

module.exports = User;