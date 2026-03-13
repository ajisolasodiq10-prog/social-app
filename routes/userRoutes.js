
// routes/userRoutes.js
//
// PURPOSE: Handle all user-related API routes (profile data).
//
// ROUTES IN THIS FILE:
//   GET /api/users/profile  ← return the logged-in user's info (JWT required)


const express = require("express");
const User    = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();


// GET /api/users/profile


router.get("/users/profile", protect, async (req, res) => {

  try {

    // ── Step 1: Find the user in MongoDB by their ID ──────
 
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // ── Step 2: Send back the safe user data 
    // HTTP 200 = "OK"
    return res.status(200).json({
      username:  user.username,
      email:     user.email,
      createdAt: user.createdAt, 
    });

  } catch (error) {
    console.error("Profile fetch error:", error.message);
    return res.status(500).json({ message: "Server error. Could not load profile." });
  }

});


module.exports = router;
