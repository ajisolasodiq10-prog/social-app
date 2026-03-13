
// public/profile.js
//
// PURPOSE: Drive the profile.html page.



document.addEventListener("DOMContentLoaded", async function () {

  // ══════════════════════════════════════════════════════════
  // STEP 1: Auth check
  // If the user isn't logged in, send them to login.html immediately
  // ══════════════════════════════════════════════════════════
  const token    = localStorage.getItem("token");
  const username = localStorage.getItem("username");

  if (!token || !username) {
    window.location.href = "/login.html";
    return;
  }

  // ── Show username in navbar right away ────────────────────
  const navUsername = document.getElementById("nav-username");
  if (navUsername) navUsername.textContent = username;

  // ── Logout button ─────────────────────────────────────────
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      localStorage.removeItem("userId");
      window.location.href = "/login.html";
    });
  }

  // ══════════════════════════════════════════════════════════
  // STEP 2: Load profile data from the server
  // ══════════════════════════════════════════════════════════
  await loadProfile();

  // ══════════════════════════════════════════════════════════
  // STEP 3: Load this user's posts
  // ══════════════════════════════════════════════════════════
  await loadMyPosts();


  // ──────────────────────────────────────────────────────────
  // HELPER: loadProfile()

  // ──────────────────────────────────────────────────────────
  async function loadProfile() {

    try {
      const response = await fetch("/api/users/profile", {
        method:  "GET",
        headers: {
          "Authorization": "Bearer " + token,
        },
      });

      const data = await response.json();

      if (response.ok) {
        // ── Fill in the profile fields ─────────────────────

        // Username
        const profileUsername = document.getElementById("profile-username");
        if (profileUsername) profileUsername.textContent = data.username;

        // Email
        const profileEmail = document.getElementById("profile-email");
        if (profileEmail) profileEmail.textContent = data.email;

        // Account creation date — formatted nicely
        // e.g. "January 15, 2024"
        const profileJoined = document.getElementById("profile-joined");
        if (profileJoined) {
          profileJoined.textContent = new Date(data.createdAt).toLocaleDateString("en-US", {
            year:  "long",
            month: "long",
            day:   "numeric",
          });
        }

        // Avatar initial — first letter of username, uppercased
        const profileAvatar = document.getElementById("profile-avatar");
        if (profileAvatar) {
          profileAvatar.textContent = data.username.charAt(0).toUpperCase();
        }

      } else if (response.status === 401) {
        handleExpiredToken();
      } else {
        showProfileError("Could not load profile: " + (data.message || "Unknown error."));
      }

    } catch (error) {
      console.error("Profile load error:", error);
      showProfileError("Cannot reach the server.");
    }
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: loadMyPosts()
  // ──────────────────────────────────────────────────────────
  async function loadMyPosts() {

    const postsList  = document.getElementById("my-posts-list");
    const postCount  = document.getElementById("post-count");
    const emptyState = document.getElementById("posts-empty");

    try {

      // We need the JWT here too — /api/posts/me is a protected route
      const response = await fetch("/api/posts/me", {
        method:  "GET",
        headers: {
          "Authorization": "Bearer " + token,
        },
      });

      const posts = await response.json();

      if (response.ok) {

        // ── Update the post count badge 
        if (postCount) {
          postCount.textContent = posts.length + (posts.length === 1 ? " post" : " posts");
        }

        if (posts.length === 0) {
          // Show the "no posts yet" state
          if (emptyState) emptyState.hidden = false;
          return;
        }

        // Hide the empty state
        if (emptyState) emptyState.hidden = true;

        // ── Render each post as a card ─────────────────────
        posts.forEach(function (post) {
          const card = buildPostCard(post);
          postsList.appendChild(card);
        });

      } else if (response.status === 401) {
        handleExpiredToken();
      } else {
        postsList.innerHTML = "<p class='posts-error'>Could not load posts.</p>";
      }

    } catch (error) {
      console.error("My posts load error:", error);
      postsList.innerHTML = "<p class='posts-error'>Cannot reach the server.</p>";
    }
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: buildPostCard(post)
  // ──────────────────────────────────────────────────────────
  function buildPostCard(post) {

    const dateString = new Date(post.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day:   "numeric",
      year:  "numeric",
    });

    const card = document.createElement("article");
    card.className = "profile-post-card";

    card.innerHTML = `
      <div class="ppc-header">
        <span class="ppc-date">${dateString}</span>
        <div class="ppc-stats">
          <span class="ppc-stat">♥ ${post.likes.length}</span>
          <span class="ppc-stat">💬 ${post.comments.length}</span>
        </div>
      </div>
      <p class="ppc-body">${escapeHtml(post.content)}</p>
    `;

    return card;
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: handleExpiredToken()
  // ──────────────────────────────────────────────────────────
  function handleExpiredToken() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    alert("Your session has expired. Please log in again.");
    window.location.href = "/login.html";
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: showProfileError(message)
  // ──────────────────────────────────────────────────────────
  function showProfileError(message) {
    const errorEl = document.getElementById("profile-error");
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: escapeHtml(str)
  // Prevents XSS when rendering user-generated content
  // ──────────────────────────────────────────────────────────
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

});
