// ─────────────────────────────────────────────────────────────
// public/register.js
// PURPOSE: Handle the registration form in the browser.
// ─────────────────────────────────────────────────────────────

// DOMContentLoaded fires when the browser has finished reading
document.addEventListener("DOMContentLoaded", function () {

  const form      = document.getElementById("register-form");
  const errorBox  = document.getElementById("error-box");
  const submitBtn = document.getElementById("submit-btn");

  // Listen for when the user clicks "Create Account"
  form.addEventListener("submit", async function (event) {

    // Stop the browser from reloading the page on form submit
    event.preventDefault();

    // Clear any old error message
    errorBox.textContent = "";
    errorBox.hidden = true;

    // ── Collect input values 
    const username = document.getElementById("username").value.trim();
    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // ── Quick client-side check before hitting the server ─
    if (!username || !email || !password) {
      showError("Please fill in all three fields.");
      return;
    }

    // Disable the button while the request is in progress
    // to prevent accidental double-submits
    submitBtn.disabled    = true;
    submitBtn.textContent = "Creating account…";

    try {

      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          email:    email,
          password: password,
        }),
      });

      // Parse the JSON body from the server's response
      const data = await response.json();

      if (response.ok) {
        window.location.href = "/login.html";

      } else {
        // The server sent back an error (e.g. duplicate email)
        showError(data.message || "Registration failed. Please try again.");

        // Re-enable the button so the user can try again
        submitBtn.disabled    = false;
        submitBtn.textContent = "Create Account";
      }

    } catch (networkError) {
      showError("Cannot reach the server. Is it running on port 3000?");
      console.error("Network error:", networkError);

      submitBtn.disabled    = false;
      submitBtn.textContent = "Create Account";
    }

  });

  // ── Helper: display an error message on the page ─────────
  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden      = false;
  }

});