// ─────────────────────────────────────────────────────────────
// routes/postRoutes.js
//
// PURPOSE: Handle all post-related API routes.
//
// ROUTES IN THIS FILE:
//   POST /api/posts        ← create a new post
//   GET  /api/posts        ← fetch all posts (newest first)


const express = require("express");
const Post    = require("../models/Post");
const protect  = require("../middleware/authMiddleware");

const router = express.Router();


// ════════════════════════════════════════════════════════════
// POST /api/posts
// Called when a logged-in user submits the post form
// ════════════════════════════════════════════════════════════
router.post("/posts", protect, async (req, res) => {
const { content } = req.body;

  // ── Validate ─────────────────────────────────────────────
  if (!content || content.trim() === "") {
    return res.status(400).json({ message: "Post cannot be empty." });
  }

  try {

    // ── Create and save the post ─────────────────────────
    const newPost = new Post({
      content:  content,
      username: req.user.username, // ← from verified token, NOT req.body
    });

    const savedPost = await newPost.save();

    // HTTP 201 = "Created"
    return res.status(201).json({
      message: "Post created successfully!",
      post:    savedPost,
    });

  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({ message: "Server error. Could not save post." });
  }

});



// ════════════════════════════════════════════════════════════
// GET /api/posts
// Called when index.html loads — fetches all posts to display
// ════════════════════════════════════════════════════════════
router.get("/posts", async (req, res) => {

  try {

    // Find ALL documents in the "posts" collection.
    // .sort({ createdAt: -1 }) means newest post first (-1 = descending).
    const allPosts = await Post.find().sort({ createdAt: 1 });

    // HTTP 200 = "OK"
    return res.status(200).json(allPosts);

  } catch (error) {
    console.error("Fetch posts error:", error.message);
    return res.status(500).json({ message: "Server error. Could not fetch posts." });
  }

});

// EDIT /api/posts/:id
router.put("/posts/:id", protect, async (req, res) => {

  // req.params.id is the post ID from the URL: /api/posts/64a1f3bc...
  const postId     = req.params.id;
  const { content } = req.body;

  // ── Step 1: Validate the new content ─────────────────────
  if (!content || content.trim() === "") {
    return res.status(400).json({ message: "Updated content cannot be empty." });
  }

  try {

    // ── Step 2: Find the post by its MongoDB ID ───────────
    // Post.findById() searches for a document with this _id.
    // Returns null if nothing is found.
    const post = await Post.findById(postId);

    if (!post) {
      // HTTP 404 = "Not Found"
      return res.status(404).json({ message: "Post not found." });
    }

    // ── Step 3: Ownership check ───────────────────────────
    //
    // post.username     → stored in MongoDB when the post was created
    // req.user.username → decoded from the JWT by "protect" middleware
    //
    // If they differ, this person did NOT write the post → block them.
    if (post.username !== req.user.username) {
      // HTTP 403 = "Forbidden" — authenticated but not allowed
      return res.status(403).json({
        message: "Forbidden. You can only edit your own posts."
      });
    }

    // ── Step 4: Update the content in MongoDB ─────────────
    //
    // findByIdAndUpdate(id, changes, options)
    //   { new: true } → return the UPDATED document, not the old one
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { content: content.trim() },
      { new: true }
    );

    // HTTP 200 = "OK"
    return res.status(200).json({
      message: "Post updated successfully!",
      post:    updatedPost,
    });

  } catch (error) {
    console.error("Edit post error:", error.message);
    return res.status(500).json({ message: "Server error. Could not update post." });
  }

});


// ════════════════════════════════════════════════════════════
// DELETE /api/posts/:id   ← NEW
//
// Delete an existing post.
// Requires a valid JWT AND the user must own the post.

router.delete("/posts/:id", protect, async (req, res) => {

  const postId = req.params.id;

  try {

    // ── Step 1: Find the post ─────────────────────────────
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    // ── Step 2: Ownership check ───────────────────────────
    if (post.username !== req.user.username) {
      return res.status(403).json({
        message: "Forbidden. You can only delete your own posts."
      });
    }

    // ── Step 3: Delete the post from MongoDB ──────────────
    // findByIdAndDelete() finds the document by _id and removes it.
    // After this line, the post is permanently gone.
    await Post.findByIdAndDelete(postId);

    // HTTP 200 = "OK"
    return res.status(200).json({ message: "Post deleted successfully." });

  } catch (error) {
    console.error("Delete post error:", error.message);
    return res.status(500).json({ message: "Server error. Could not delete post." });
  }

});

router.post("/posts/:id/like", protect, async (req, res) => {

  const postId = req.params.id;
  const userId = req.user.userId; // decoded from the JWT by authMiddleware

  try {

    // ── Step 1: Find the post ────────────────────────────
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      // ── UNLIKE: remove their userId from the array ──────
      //
      // .filter() creates a NEW array that excludes the userId.
      // We then save the updated array back to the document.
      post.likes = post.likes.filter(function (id) {
        return id !== userId;
      });

    } else {
      // ── LIKE: add their userId to the array ─────────────
      post.likes.push(userId);
    }

    // ── Step 3: Save the updated post ────────────────────
    await post.save();

    // ── Step 4: Send back the new state ──────────────────
    return res.status(200).json({
      message:    alreadyLiked ? "Post unliked." : "Post liked.",
      likeCount:  post.likes.length,     // total number of likes
      liked:      !alreadyLiked,         // did THIS user just like it? (true/false)
    });

  } catch (error) {
    console.error("Like post error:", error.message);
    return res.status(500).json({ message: "Server error. Could not update like." });
  }

});

router.post("/posts/:id/comment", protect, async (req, res) => {

  const postId = req.params.id;
  const { text } = req.body; 

  // ── Validate the comment text 
  if (!text || text.trim() === "") {
    return res.status(400).json({ message: "Comment text cannot be empty." });
  }

  try {

    //  Find the post 
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }
const newComment = {
      username: req.user.username, // trusted — from JWT
      text:     text.trim(),
    };

    post.comments.push(newComment);

    // Save the post with the new comment ────────
    await post.save();

    return res.status(201).json({
      message:  "Comment added successfully!",
      comments: post.comments,
    });

  } catch (error) {
    console.error("Comment post error:", error.message);
    return res.status(500).json({ message: "Server error. Could not add comment." });
  }

});

//GET /api/posts/me 
router.get("/posts/me", protect, async (req, res) => {

  try {
    const myPosts = await Post.find({ username: req.user.username })
      .sort({ createdAt: -1 });

    // HTTP 200 = "OK"
    return res.status(200).json(myPosts);

  } catch (error) {
    console.error("My posts fetch error:", error.message);
    return res.status(500).json({ message: "Server error. Could not fetch your posts." });
  }

});

module.exports = router;
