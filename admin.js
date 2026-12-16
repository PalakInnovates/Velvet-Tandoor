
const API_URL = "https://velvet-tandoor-backend.onrender.com/api";

const loginPage = document.getElementById("loginPage");
const adminPanel = document.getElementById("adminPanel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

const pageTitles = {
  dashboard: "Dashboard",
  menu: "Menu Management",
  categories: "Categories",
  orders: "Orders",
  reservations: "Bookings & Reservations",
  customers: "Customers",
  kitchen: "Kitchen Board",
  offers: "Offers & Coupons",
  reviews: "Reviews & Feedback",
  inventory: "Inventory",
  analytics: "Sales & Analytics",
  notifications: "Notifications",
  settings: "Settings"
};

function showDashboard() {
  loginPage.classList.add("hidden");
  adminPanel.classList.remove("hidden");
  openPage("dashboard");
}

function showLogin() {
  sessionStorage.removeItem("adminToken");
  adminPanel.classList.add("hidden");
  loginPage.classList.remove("hidden");
  loginMessage.textContent = "";
}

function openPage(pageId) {
  const page = document.getElementById(pageId);

  if (!page || !page.classList.contains("page")) {
    console.warn("Admin page not found:", pageId);
    return;
  }

  document.querySelectorAll(".page").forEach((item) => {
    item.classList.toggle("active", item.id === pageId);
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    const isActive = link.dataset.page === pageId;
    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.getElementById("pageTitle").textContent =
    pageTitles[pageId] || pageId;
}

// Admin login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginMessage.textContent = "";
  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";

  try {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const response = await fetch(`${API_URL}/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success || !data.token) {
      throw new Error(
        data.message || `Login failed (${response.status})`
      );
    }

    sessionStorage.setItem("adminToken", data.token);
    loginForm.reset();
    showDashboard();

  } catch (error) {
    console.error("Admin login error:", error);

    loginMessage.textContent =
      error.message === "Failed to fetch"
        ? "Cannot connect to backend. Check that the server is running and CORS is configured."
        : error.message || "Login failed. Please try again.";

  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Login";
  }
});

// Sidebar navigation
document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

// Dashboard quick actions
document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    openPage(button.dataset.open);
  });
});

// Logout
document.getElementById("logoutButton").addEventListener("click", showLogin);

// Restore this tab's interface.
// This does not independently validate the JWT with the server.
if (sessionStorage.getItem("adminToken")) {
  showDashboard();
}
