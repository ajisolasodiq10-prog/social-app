
// public/login.js
// PURPOSE: Handle the login form in the browser.

// Wait until the browser has fully read the HTML before
document.addEventListener("DOMContentLoaded", function () {

  const form      = document.getElementById("login-form");
  const errorBox  = document.getElementById("error-box");
  const submitBtn = document.getElementById("submit-btn");

  form.addEventListener("submit", async function (event) {

    event.preventDefault();

    errorBox.textContent = "";
    errorBox.hidden = true;

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      showError("Please enter your email and password.");
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = "Signing in…";

    try {

      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", 
        },
        body: JSON.stringify({
          email:    email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token",    data.token);     
        localStorage.setItem("username", data.username);
        localStorage.setItem("userId",   data.userId);

        setTimeout(() => {
        window.location.href = '/index.html';
      }, 1300);

      } else {

        showError(data.message || "Login failed. Please try again.");

      
        submitBtn.disabled    = false;
        submitBtn.textContent = "Sign In";
      }

    } catch (networkError) {

      showError("Cannot reach the server. Is it running on port 3000?");
      console.error("Network error:", networkError);

      submitBtn.disabled    = false;
      submitBtn.textContent = "Sign In";
    }

  });
  

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden      = false;
  }

});