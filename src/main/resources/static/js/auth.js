/**
 * auth.js - powers login.html and register.html.
 */

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");

  if (loginForm) loginForm.addEventListener("submit", handleLogin);
  if (registerForm) registerForm.addEventListener("submit", handleRegister);
});

async function handleLogin(e) {
  e.preventDefault();
  const msgEl = document.getElementById("auth-msg");
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const auth = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    saveSession(auth);
    const redirect = new URLSearchParams(window.location.search).get("redirect");
    window.location.href = redirect || "index.html";
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const msgEl = document.getElementById("auth-msg");
  const fullName = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirm-password").value;

  if (password !== confirm) {
    showAlert(msgEl, "Passwords do not match", "error");
    return;
  }

  try {
    const auth = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, phone, password }),
    });
    saveSession(auth);
    window.location.href = "index.html";
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}
