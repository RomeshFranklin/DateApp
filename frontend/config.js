// frontend/config.js

// Change this if you host backend somewhere else
const API_BASE = "http://localhost:5000";

// Save auth data after login
function saveAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("currentUser", JSON.stringify(user));
}

// Get saved token
function getToken() {
  return localStorage.getItem("token");
}

// Get current logged in user
function getCurrentUser() {
  const u = localStorage.getItem("currentUser");
  return u ? JSON.parse(u) : null;
}

// Simple redirect helper
function requireLogin() {
  const token = getToken();
  if (!token) {
    alert("Please login first");
    window.location.href = "login.html";
  }
}
