

document.addEventListener("DOMContentLoaded", async function () {

  // ══════════════════════════════════════════════════════════
  // STEP 1: Auth check
  // ══════════════════════════════════════════════════════════
  const token    = localStorage.getItem("token");
  const username = localStorage.getItem("username");

  const userId   = localStorage.getItem("userId") || null;

  if (!token || !username) {
    window.location.href = "/login.html";
    return;
  }

  // Show the logged-in username in the navbar
  const usernameDisplay = document.getElementById("username-display");
  if (usernameDisplay) {
    usernameDisplay.textContent = username;
  }

  // Logout: clear storage and redirect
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
  // STEP 2: Load all existing posts
  // ══════════════════════════════════════════════════════════
  await loadAllPosts();

  // ══════════════════════════════════════════════════════════
  // STEP 3: Handle the "create post" form
  // ══════════════════════════════════════════════════════════
  const postForm  = document.getElementById("post-form");
  const postInput = document.getElementById("post-content");
  const submitBtn = document.getElementById("post-submit-btn");
  const errorBox  = document.getElementById("post-error-box");

  postForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    errorBox.textContent = "";
    errorBox.hidden = true;

    const content = postInput.value.trim();

    if (!content) {
      showError("Please write something before posting.");
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = "Posting…";

    try {

      const response = await fetch("/api/posts", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": "Bearer " + token,
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (response.ok) {
        prependPost(data.post);
        postInput.value = "";

      } else if (response.status === 401) {
        handleExpiredToken();
      } else {
        showError(data.message || "Could not create post.");
      }

    } catch (networkError) {
      showError("Cannot reach the server.");
      console.error("Network error:", networkError);
    }

    submitBtn.disabled    = false;
    submitBtn.textContent = "Post";
  });


  // ──────────────────────────────────────────────────────────
  // HELPER: loadAllPosts()
  // Fetches all posts from GET /api/posts (no token needed)
  // ──────────────────────────────────────────────────────────
  async function loadAllPosts() {
    const postList  = document.getElementById("post-list");
    const emptyNote = document.getElementById("empty-note");

    try {
      const response = await fetch("/api/posts");
      const posts    = await response.json();

      if (!response.ok) {
        postList.innerHTML = "<p>Could not load posts.</p>";
        return;
      }

      if (posts.length === 0) {
        if (emptyNote) emptyNote.hidden = false;
        return;
      }

      if (emptyNote) emptyNote.hidden = true;

      // Render each post. The server already sorted them newest-first.
      posts.forEach(function (post) {
        prependPost(post);
      });

    } catch (error) {
      console.error("Error loading posts:", error);
      postList.innerHTML = "<p>Error loading posts.</p>";
    }
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: prependPost(post)
  // ──────────────────────────────────────────────────────────
  function prependPost(post) {
    const postList  = document.getElementById("post-list");
    const emptyNote = document.getElementById("empty-note");

    if (emptyNote) emptyNote.hidden = true;

    const dateString = new Date(post.createdAt).toLocaleString("en-US", {
      month:  "short",
      day:    "numeric",
      year:   "numeric",
      hour:   "numeric",
      minute: "2-digit",
    });

    const isOwner = (post.username === username);

    const actionsHTML = isOwner
      ? `<div class="post-actions">
           <button class="btn-edit"   data-id="${post._id}">Edit</button>
           <button class="btn-delete" data-id="${post._id}">Delete</button>
         </div>`
      : "";

      const userLiked = userId ? post.likes.includes(userId) : false;
    // Build the full card element
    const card = document.createElement("article");
    card.className  = "post-card";
    card.dataset.id = post._id; // store the ID on the card itself too

    card.innerHTML = `
      <div class="post-header">
        <span class="post-author">${escapeHtml(post.username)}</span>
        <div class="post-header-right">
          <span class="post-date">${dateString}</span>
          ${actionsHTML}
        </div>
      </div>
      <p class="post-body">${escapeHtml(post.content)}</p>
      <div class="post-footer">
        <button class="btn-like ${userLiked ? "liked" : ""}" data-id="${post._id}">
          <span class="like-icon">${userLiked ? "♥" : "♡"}</span>
          <span class="like-count">${post.likes.length}</span>
        </button>
        <span class="comment-count-label">
          ${post.comments.length} comment${post.comments.length !== 1 ? "s" : ""}
        </span>
      </div>

      <!-- ── Comment input ──────────────────────────────── -->
      <div class="comment-input-row">
        <input
          class="comment-input"
          type="text"
          placeholder="Write a comment…"
          maxlength="300"
        />
        <button class="btn-comment-submit">Reply</button>
      </div>

      <!-- ── Comment list ───────────────────────────────── -->
      <div class="comment-list"></div>
    `;

    const commentListEl = card.querySelector(".comment-list");
    renderComments(post.comments, commentListEl);
    if (isOwner) {
      const editBtn   = card.querySelector(".btn-edit");
      const deleteBtn = card.querySelector(".btn-delete");

      editBtn.addEventListener("click", function () {
        handleEdit(post._id, card);
      });

      deleteBtn.addEventListener("click", function () {
        handleDelete(post._id, card);
      });
    }

     card.querySelector(".btn-like").addEventListener("click", function () {
      handleLike(post._id, card);
    });

    const commentInput = card.querySelector(".comment-input");
    const commentBtn   = card.querySelector(".btn-comment-submit");

    commentBtn.addEventListener("click", function () {
      handleComment(post._id, card, commentInput);
    });

    commentInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        handleComment(post._id, card, commentInput);
      }
    });


    postList.insertAdjacentElement("afterbegin", card);
  }



  async function handleLike(postId, cardElement) {

    const likeBtn   = cardElement.querySelector(".btn-like");
    const likeIcon  = cardElement.querySelector(".like-icon");
    const likeCount = cardElement.querySelector(".like-count");

    likeBtn.disabled = true;

    try {

      const response = await fetch("/api/posts/" + postId + "/like", {
        method:  "POST",
        headers: { "Authorization": "Bearer " + token },
      });

      const data = await response.json();

      if (response.ok) {
        if (data.liked) {
          likeBtn.classList.add("liked");
          likeIcon.textContent = "♥"; 
        } else {
          likeBtn.classList.remove("liked");
          likeIcon.textContent = "♡"; 
        }

        likeCount.textContent = data.likeCount;

      } else if (response.status === 401) {
        handleExpiredToken();
      }

    } catch (err) {
      console.error("Like error:", err);
    }

    likeBtn.disabled = false;
  }
  


async function handleComment(postId, cardElement, inputEl) {

    const text = inputEl.value.trim();
    if (!text) return; // do nothing if the input is empty

    const commentBtn       = cardElement.querySelector(".btn-comment-submit");
    const commentListEl    = cardElement.querySelector(".comment-list");
    const commentCountLabel = cardElement.querySelector(".comment-count-label");

    commentBtn.disabled    = true;
    commentBtn.textContent = "…";

    try {

      const response = await fetch("/api/posts/" + postId + "/comment", {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": "Bearer " + token,
        },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (response.ok) {
        renderComments(data.comments, commentListEl);

        const count = data.comments.length;
        commentCountLabel.textContent = count + " comment" + (count !== 1 ? "s" : "");
        inputEl.value = "";

      } else if (response.status === 401) {
        handleExpiredToken();
      }

    } catch (err) {
      console.error("Comment error:", err);
    }

    commentBtn.disabled    = false;
    commentBtn.textContent = "Reply";
  }


function renderComments(comments, containerEl) {

    containerEl.innerHTML = "";

    if (!comments || comments.length === 0) {
      return; 
    }

    comments.forEach(function (comment) {
      const commentEl = document.createElement("div");
      commentEl.className = "comment-item";

      const timeString = new Date(comment.createdAt).toLocaleString("en-US", {
        month: "short", day: "numeric",
        hour: "numeric", minute: "2-digit",
      });

      commentEl.innerHTML = `
        <span class="comment-author">${escapeHtml(comment.username)}</span>
        <span class="comment-text">${escapeHtml(comment.text)}</span>
        <span class="comment-time">${timeString}</span>
      `;

      containerEl.appendChild(commentEl);
    });
  }



  async function handleEdit(postId, cardElement) {

    const postBody   = cardElement.querySelector(".post-body");
    const originalText = postBody.textContent; 

    const textarea = document.createElement("textarea");
    textarea.className = "edit-textarea";
    textarea.value     = originalText;

    postBody.insertAdjacentElement("afterend", textarea);
    textarea.focus(); 
    const actionsDiv = cardElement.querySelector(".post-actions");
    const originalActionsHTML = actionsDiv.innerHTML; 

    actionsDiv.innerHTML = `
      <button class="btn-save">Save</button>
      <button class="btn-cancel">Cancel</button>
    `;

   
    actionsDiv.querySelector(".btn-cancel").addEventListener("click", function () {
   
      textarea.remove();
      postBody.style.display = "";

      actionsDiv.innerHTML = originalActionsHTML;

      actionsDiv.querySelector(".btn-edit").addEventListener("click", function () {
        handleEdit(postId, cardElement);
      });
      actionsDiv.querySelector(".btn-delete").addEventListener("click", function () {
        handleDelete(postId, cardElement);
      });
    });

    actionsDiv.querySelector(".btn-save").addEventListener("click", async function () {

      const newContent = textarea.value.trim();

      if (!newContent) {
        alert("Post content cannot be empty.");
        return;
      }
      console.log("postId:", postId);

      const saveBtn = actionsDiv.querySelector(".btn-save");
      saveBtn.disabled    = true;
      saveBtn.textContent = "Posting…";

      try {

        const response = await fetch("/api/posts/" + postId, {
          method:  "PUT",
          headers: {
            "Content-Type":  "application/json",
            "Authorization": "Bearer " + token,
          },
          body: JSON.stringify({ content: newContent }),
        });

        const data = await response.json();

        if (response.ok) {
          textarea.remove();
          postBody.textContent  = data.post.content; 
          postBody.style.display = "";

          actionsDiv.innerHTML = originalActionsHTML;

          actionsDiv.querySelector(".btn-edit").addEventListener("click", function () {
            handleEdit(postId, cardElement);
          });
          actionsDiv.querySelector(".btn-delete").addEventListener("click", function () {
            handleDelete(postId, cardElement);
          });

        } else if (response.status === 401) {
          handleExpiredToken();
        } else {
          alert(data.message || "Could not update post.");
          saveBtn.disabled    = false;
          saveBtn.textContent = "Save";
        }

      } catch (networkError) {
        alert("Cannot reach the server.");
        console.error("Network error:", networkError);
        saveBtn.disabled    = false;
        saveBtn.textContent = "Save";
      }

    });
  }


  // ──────────────────────────────────────────────────────────
  // HANDLER: handleDelete(postId, cardElement)
  // ──────────────────────────────────────────────────────────
  async function handleDelete(postId, cardElement) {

    const confirmed = window.confirm("Are you sure you want to delete this post?");

    if (!confirmed) {
      return; 
    }

    try {
      const response = await fetch("/api/posts/" + postId, {
        method:  "DELETE",
        headers: {
          "Authorization": "Bearer " + token,
        },
      });

      const data = await response.json();

      if (response.ok) {
        cardElement.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        cardElement.style.opacity    = "0";
        cardElement.style.transform  = "translateX(20px)";

        setTimeout(function () {
          cardElement.remove();
          const postList  = document.getElementById("post-list");
          const emptyNote = document.getElementById("empty-note");
          if (postList && postList.children.length === 0 && emptyNote) {
            emptyNote.hidden = false;
          }
        }, 300);

      } else if (response.status === 401) {
        handleExpiredToken();
      } else {
        alert(data.message || "Could not delete post.");
      }

    } catch (networkError) {
      alert("Cannot reach the server.");
      console.error("Network error:", networkError);
    }
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: handleExpiredToken()
  // ──────────────────────────────────────────────────────────
  function handleExpiredToken() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    alert("Your session has expired. Please log in again.");
    window.location.href = "/login.html";
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: escapeHtml(str)
  // Prevents XSS by neutralising dangerous characters
  // ──────────────────────────────────────────────────────────
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }


  // ──────────────────────────────────────────────────────────
  // HELPER: showError(message)
  // ──────────────────────────────────────────────────────────
  function showError(message) {
    const errorBox  = document.getElementById("post-error-box");
    errorBox.textContent = message;
    errorBox.hidden      = false;
  }

});
