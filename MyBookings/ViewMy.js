// date in YYYY-MM-DD using your local time (toISOString used UTC, which can be one day off)
function daysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA"); // en-CA gives YYYY-MM-DD
}

// the logged in guest (booking.js saves paid rooms in "selectedRooms")
const currentUser = localStorage.getItem("currentUser");
let saved = [];
try {
  saved = JSON.parse(localStorage.getItem("selectedRooms")) || [];
} catch (error) {}

// turn each saved room into the booking format used below
let bookings = saved
  .filter((r) => r.user === currentUser && r.booking)
  .map((r) => ({
    id: r.id,
    ref: "CC-" + String(r.id).slice(-5).toUpperCase(),
    room: r.name + " " + r.number,
    floor: r.floor,
    image: r.image,
    guests: Number(r.booking.guests) || 1,
    checkIn: r.booking.checkIn,
    checkOut: r.booking.checkOut,
    pricePerNight: Number(r.price) || 0,
    status: r.status === "cancelled" ? "cancelled" : r.booking.checkOut < daysFromToday(0) ? "completed" : "upcoming",
  }));
let currentFilter = "all";
let bookingToCancel = null;

const listEl = document.getElementById("bookingList");
const emptyEl = document.getElementById("emptyMessage");
const summaryEl = document.getElementById("summary");
const filtersEl = document.getElementById("filters");
const detailsDialog = document.getElementById("detailsDialog");
const cancelDialog = document.getElementById("cancelDialog");
const toastEl = document.getElementById("toast");

// save a cancelled booking back to the saved rooms
function save() {
  saved.forEach((r) => {
    const b = bookings.find((x) => x.id === r.id);
    if (b) r.status = b.status;
  });
  localStorage.setItem("selectedRooms", JSON.stringify(saved));
}

function formatDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric"
  });
}

function countNights(checkIn, checkOut) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((new Date(checkOut) - new Date(checkIn)) / msPerDay);
}

function peso(amount) {
  return "₱" + amount.toLocaleString("en-US");
}

function totalPrice(b) {
  return countNights(b.checkIn, b.checkOut) * b.pricePerNight;
}

// free cancellation up to 48 hours (2 days) before check-in
function isFreeCancel(b) {
  const daysLeft = (new Date(b.checkIn + "T00:00:00") - new Date()) / (1000 * 60 * 60 * 24);
  return daysLeft > 2;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2500);
}

function render() {
  const shown = bookings.filter(b => currentFilter === "all" || b.status === currentFilter);

  listEl.innerHTML = shown.map(b => {
    const nights = countNights(b.checkIn, b.checkOut);
    const canCancel = b.status === "upcoming";

    return `
      <article class="card ${b.status === "cancelled" ? "is-cancelled" : ""}">
        <div class="card-photo" style="background-image: url('${b.image}')" role="img" aria-label="${b.room}"></div>

        <div class="card-info">
          <span class="badge ${b.status}">${b.status[0].toUpperCase() + b.status.slice(1)}</span>
          <h3>${b.room}</h3>
          <p class="ref">Booking ${b.ref}</p>
          <div class="dates">
            <div><small>Check-in</small><strong>${formatDate(b.checkIn)}</strong></div>
            <div><small>Check-out</small><strong>${formatDate(b.checkOut)}</strong></div>
            <div><small>Stay</small><strong>${nights} night${nights > 1 ? "s" : ""}, ${b.guests} guest${b.guests > 1 ? "s" : ""}</strong></div>
          </div>
        </div>

        <div class="card-side">
          <div class="price"><small>Total</small><strong>${peso(totalPrice(b))}</strong></div>
          <div class="btn-row">
            <button class="btn btn-main" data-action="view" data-id="${b.id}">View details</button>
            ${canCancel ? `<button class="btn btn-outline-danger" data-action="cancel" data-id="${b.id}">Cancel booking</button>` : ""}
          </div>
        </div>
      </article>`;
  }).join("");

  emptyEl.hidden = shown.length > 0;

  const upcoming = bookings.filter(b => b.status === "upcoming").length;
  summaryEl.textContent = `You have ${upcoming} upcoming stay${upcoming === 1 ? "" : "s"}.`;
}

filtersEl.addEventListener("click", (e) => {
  const button = e.target.closest(".filter");
  if (!button) return;
  currentFilter = button.dataset.filter;

  document.querySelectorAll(".filter").forEach(f => f.classList.remove("is-active"));
  button.classList.add("is-active");
  render();
});

listEl.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const booking = bookings.find(b => b.id === button.dataset.id);
  if (button.dataset.action === "view") openDetails(booking);
  if (button.dataset.action === "cancel") openCancel(booking);
});

document.querySelectorAll("[data-close]").forEach(btn => {
  btn.addEventListener("click", () => document.getElementById(btn.dataset.close).close());
});

document.getElementById("confirmCancel").addEventListener("click", () => {
  bookingToCancel.status = "cancelled";
  save();
  cancelDialog.close();
  render();
  showToast(`Booking ${bookingToCancel.ref} cancelled.`);
});

function openDetails(b) {
  document.getElementById("detailsTitle").textContent = b.room;
  document.getElementById("detailsBody").innerHTML = `
    <dt>Booking</dt><dd>${b.ref}</dd>
    <dt>Status</dt><dd>${b.status}</dd>
    <dt>Floor</dt><dd>${b.floor}</dd>
    <dt>Check-in</dt><dd>${formatDate(b.checkIn)}</dd>
    <dt>Check-out</dt><dd>${formatDate(b.checkOut)}</dd>
    <dt>Guests</dt><dd>${b.guests}</dd>
    <dt>Rate per night</dt><dd>${peso(b.pricePerNight)}</dd>
    <dt>Total</dt><dd>${peso(totalPrice(b))}</dd>`;
  detailsDialog.showModal();
}

function openCancel(b) {
  bookingToCancel = b;
  document.getElementById("cancelText").textContent = isFreeCancel(b)
    ? `${b.room} (${formatDate(b.checkIn)}) can be cancelled for free. You will get a full refund of ${peso(totalPrice(b))}.`
    : `Check-in is less than 2 days away, so the first night (${peso(b.pricePerNight)}) is not refundable.`;
  cancelDialog.showModal();
}

if (!currentUser) {
  // only logged in guests can see their bookings
  summaryEl.textContent = "Please log in to see your bookings.";
  sessionStorage.setItem("afterLogin", location.href);
  window.addEventListener("load", () => window.openLogin("login"));
} else {
  render();
}

// log out: reload so the page locks again
document.getElementById("logoutBtn").addEventListener("click", () => setTimeout(() => location.reload(), 0));
