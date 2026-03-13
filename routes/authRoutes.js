// ─────────────────────────────────────────────────────────────
// routes/authRoutes.js
// PURPOSE: Handle all authentication-related API routes.
// ─────────────────────────────────────────────────────────────

const express = require("express");
const bcrypt  = require("bcrypt");
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");

const router = express.Router();

// ════════════════════════════════════════════════════════════
// POST /api/register
// (Unchanged from the registration project)
// ════════════════════════════════════════════════════════════
router.post("/register", async (req, res) => {

  const { username, email, password } = req.body;

  // ── Step 1: Make sure all fields were sent ──────────────
  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {

    // ── Step 2: Check for a duplicate email 
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "That email is already registered." });
    }

    // ── Step 3: Hash the password 
    // Never store plain text passwords. bcrypt scrambles it
    // so it can only be verified later, never reversed.
    const saltRounds     = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ── Step 4: Create and save the new user ─────────────
    const newUser = new User({
      username: username,
      email:    email,
      password: hashedPassword,
    });

    await newUser.save();

    // ── Step 5: Send success 
    // HTTP 201 = "Created"
    return res.status(201).json({ message: "Welcome $(username)!" });

  } catch (error) {
    console.error("Registration error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }

});


// ════════════════════════════════════════════════════════════
// POST /api/login   ← NEW ROUTE
// ════════════════════════════════════════════════════════════
router.post("/login", async (req, res) => {

  // Pull email and password out of the request body.
  // req.body is available because of express.json() in server.js.
  const { email, password } = req.body;

  // Make sure both fields were sent ─────────────
  if (!email || !password) {
    // HTTP 400 = "Bad Request"
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {

    // Look up the user by email 

    const foundUser = await User.findOne({ email: email.toLowerCase() });

    if (!foundUser) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordsMatch = await bcrypt.compare(password, foundUser.password);

    if (!passwordsMatch) {

      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      {
        userId:   foundUser._id,       
        username: foundUser.username, 
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send the token to the browser 
  
    return res.status(200).json({
      message:  "Login successful!",
      token:    token,              
      username: foundUser.username,  
      userId:   foundUser._id,
    });


  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }

});


module.exports = router;