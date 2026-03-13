// ─────────────────────────────────────────────────────────────
// models/Post.js
//
// PURPOSE: Define the structure (shape) of a post in MongoDB.


const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    username: {
      type:     String,
      required: true,
      trim:     true,
    },
    text: {
      type:      String,
      required:  true,
      trim:      true,
      maxlength: 300,
    },
  },
  {
    timestamps: true, // adds createdAt/updatedAt to each comment 
  }
);


const postSchema = new mongoose.Schema(
  {
    // The text content of the post
    content: {
      type:      String,
      required:  true,   // A post cannot be empty
      trim:      true,   // Remove extra spaces from start/end
      maxlength: 500,    // Keep posts reasonably short
    },

    // The username of whoever created this post.
    username: {
      type:     String,
      required: true,
      trim:     true,
    },
  
  likes: {
      type:    [String], // array of strings (MongoDB user _id values)
      default: [],       // starts as an empty array — no likes yet
    },

    comments: {
      type:    [commentSchema], // array of the sub-schema defined above
      default: [],              // starts empty
    },
  },
  {
    // Automatically adds "createdAt" and "updatedAt" timestamps
    timestamps: true,
  }
);

// "Post" → MongoDB stores these in a collection called "posts"
const Post = mongoose.model("Post", postSchema);

module.exports = Post;