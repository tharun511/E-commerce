/**
 * api.js
 * Central place for all calls to the Spring Boot REST backend + auth/cart helpers
 * shared across every page of the Cold Pressed Oil frontend.
 */

const API_BASE = "http://localhost:8080/api";

/** Generic fetch wrapper that attaches the JWT (if present) and parses JSON. */
async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("cc_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, { ...options, headers });

  let data = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch (e) { data = text; }
  }

  if (!res.ok) {
    const message = (data && data.message) ? data.message : "Something went wrong. Please try again.";
    throw new Error(message);
  }
  return data;
}

/* ---------------- Auth helpers ---------------- */

function saveSession(auth) {
  localStorage.setItem("cc_token", auth.token);
  localStorage.setItem("cc_user", JSON.stringify({
    id: auth.userId,
    fullName: auth.fullName,
    email: auth.email,
    roles: auth.roles,
  }));
}

function getCurrentUser() {
  const raw = localStorage.getItem("cc_user");
  return raw ? JSON.parse(raw) : null;
}

function isLoggedIn() {
  return !!localStorage.getItem("cc_token");
}

function isAdmin() {
  const user = getCurrentUser();
  return !!user && user.roles && user.roles.includes("ROLE_ADMIN");
}

function logout() {
  localStorage.removeItem("cc_token");
  localStorage.removeItem("cc_user");
  window.location.href = "index.html";
}

function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}

function requireAdmin() {
  if (!isLoggedIn() || !isAdmin()) {
    window.location.href = "login.html";
  }
}

/* ---------------- Shared header/nav rendering ---------------- */

function renderNavAuthState() {
  const ordersLink = document.getElementById("nav-orders-link");
  const greeting = document.getElementById("nav-greeting");
  const logoutBtn = document.getElementById("nav-logout-btn");
  const adminLink = document.getElementById("nav-admin-link");
  const loginLink = document.getElementById("nav-login-link");
  const user = getCurrentUser();

  if (user) {
    // Show greeting (non-clickable) + Orders link
    if (greeting) {
      greeting.textContent = "Hi, " + user.fullName.split(" ")[0];
      greeting.style.display = "inline-block";
    }
    if (ordersLink) ordersLink.style.display = "inline-block";
    if (logoutBtn) logoutBtn.style.display = "inline-block";
    if (adminLink) adminLink.style.display = isAdmin() ? "inline-block" : "none";
    if (loginLink) loginLink.style.display = "none";
  } else {
    // Not logged in - show Login link only
    if (greeting) greeting.style.display = "none";
    if (ordersLink) ordersLink.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "none";
    if (adminLink) adminLink.style.display = "none";
    if (loginLink) loginLink.style.display = "inline-block";
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }
}

function money(amount) {
  return "₹" + Number(amount).toFixed(2);
}

function showAlert(el, message, type = "error") {
  if (!el) return alert(message);
  el.textContent = message;
  el.className = "alert alert-" + type;
  el.style.display = "block";
}

document.addEventListener("DOMContentLoaded", renderNavAuthState);
