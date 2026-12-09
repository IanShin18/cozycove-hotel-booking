// Demo-only login + register. No backend: accounts and the current user
// live in localStorage (works on one browser only, meaning only works in current device).

document.addEventListener("DOMContentLoaded", () => {
  const USERS_KEY = "demoUsers";
  const CURRENT_KEY = "currentUser";

  const modal = document.getElementById("authModal");
  const loginView = document.getElementById("loginView");
  const registerView = document.getElementById("registerView");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginMsg = document.getElementById("loginMsg");
  const registerMsg = document.getElementById("registerMsg");
  const loginLinks = document.querySelectorAll("[data-open-login]");
  const userMenu = document.getElementById("userMenu");
  const avatarBtn = document.getElementById("avatarBtn");
  const dropdown = document.getElementById("userDropdown");
  const userNameEl = document.getElementById("userName");
  const logoutBtn = document.getElementById("logoutBtn");

  let lastFocused = null;

  /* ---------- storage helpers ---------- */
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch {
      return {};
    }
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  function getCurrentUser() {
    return localStorage.getItem(CURRENT_KEY);
  }

  /* ---------- message helper ---------- */
  function setMsg(el, text, ok = false) {
    el.textContent = text;
    el.classList.toggle("success", ok);
  }

  /* ---------- open / close ---------- */
  function showView(name) {
    loginView.hidden = name !== "login";
    registerView.hidden = name !== "register";
    setMsg(loginMsg, "");
    setMsg(registerMsg, "");
    const first = (name === "login" ? loginView : registerView).querySelector("input");
    setTimeout(() => first && first.focus(), 50);
  }

  function openModal(view = "login") {
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("auth-open");
    showView(view);
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("auth-open");
    loginForm.reset();
    registerForm.reset();
    if (lastFocused) lastFocused.focus();
  }

  /* ---------- nav / footer "Log in" link ---------- */
/* ---------- avatar menu ---------- */
function closeDropdown() {
  dropdown.hidden = true;
  avatarBtn.setAttribute("aria-expanded", "false");
}


function updateAuthUI() {
  const user = getCurrentUser();

  // hide every "Log in" link (nav + footer) when logged in
  loginLinks.forEach((link) => {
    const box = link.closest("li, p");
    if (box) box.hidden = !!user;
  });

  userMenu.hidden = !user;
  if (user) {
    avatarBtn.textContent = user.charAt(0).toUpperCase(); // first letter, capital
    avatarBtn.setAttribute("aria-label", "Account menu for " + user);
    userNameEl.textContent = user;
  }
  closeDropdown();
}

loginLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("login");
  });
});

avatarBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const open = dropdown.hidden; // it's about to open
  dropdown.hidden = !open;
  avatarBtn.setAttribute("aria-expanded", String(open));
});

// click anywhere else closes the dropdown
document.addEventListener("click", (e) => {
  if (!userMenu.contains(e.target)) closeDropdown();
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(CURRENT_KEY);
  updateAuthUI();
});

  /* ---------- close: X, backdrop, Escape ---------- */
  modal.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  /* ---------- switch login <-> register ---------- */
  modal.querySelectorAll("[data-switch]").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.dataset.switch));
  });

  /* ---------- show / hide password ---------- */
  modal.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.toggle);
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      btn.textContent = hidden ? "Hide" : "Show";
      btn.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
    });
  });

  /* ---------- REGISTER ---------- */
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("regUser").value.trim();
    const pass = document.getElementById("regPass").value;
    const confirm = document.getElementById("regConfirm").value;

    if (!username || !pass || !confirm) {
      return setMsg(registerMsg, "Please fill in all fields.");
    }
    if (username.length < 3) {
      return setMsg(registerMsg, "Username must be at least 3 characters.");
    }
    if (pass.length < 4) {
      return setMsg(registerMsg, "Password must be at least 4 characters.");
    }
    if (pass !== confirm) {
      return setMsg(registerMsg, "Passwords do not match.");
    }

    const users = getUsers();
    const key = username.toLowerCase();
    if (users[key]) {
      return setMsg(registerMsg, "That username is already taken.");
    }

    users[key] = { username, password: pass }; // demo only, not secure
    saveUsers(users);

    // success: go to login with a message and the username filled in
    registerForm.reset();
    showView("login");
    document.getElementById("loginUser").value = username;
    setMsg(loginMsg, "Account created! Please log in.", true);
    document.getElementById("loginPass").focus();
  });

  /* ---------- LOGIN ---------- */
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value;

    if (!username || !pass) {
      return setMsg(loginMsg, "Please enter your username and password.");
    }

    const account = getUsers()[username.toLowerCase()];
    if (!account || account.password !== pass) {
      return setMsg(loginMsg, "Incorrect username or password.");
    }

    // success: remember who is logged in so other pages can read it
    localStorage.setItem(CURRENT_KEY, account.username);
    setMsg(loginMsg, "Logged in! Welcome, " + account.username + ".", true);
    updateAuthUI();
    const next = sessionStorage.getItem("afterLogin");
if (next) {
  sessionStorage.removeItem("afterLogin");
  setTimeout(() => (location.href = next), 700); // back to the room they wanted
} else {
  setTimeout(closeModal, 700);
}
  });

  // other pages can open the login pop-up with openLogin()
  window.openLogin = openModal;
  
  window.addEventListener("storage", (e) => {
  if (e.key === CURRENT_KEY) updateAuthUI();
});
  /* ---------- init ---------- */
  updateAuthUI();
  if (location.hash === "#login" && !getCurrentUser()) openModal("login");
});