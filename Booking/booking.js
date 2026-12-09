"use strict";

/* =====================================================
   PART 1: SETTINGS AND HELPERS
   (saved data, dates, prices, validation, summaries)
   ===================================================== */

// Where the data is kept in the browser (localStorage)
const ROOMS_KEY = "selectedRooms";        // saved by pickroom.js
const INFO_KEY = "bookingInfo";           // the booking form details
const PENDING_KEY = "pendingRoom";        // the room waiting for its booking form

// Check-out time for every booking
const CHECK_OUT_TIME = "12:00";

// ---------- Small helpers ----------

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (character) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

function formatMoney(amount) {
  return "₱" + Number(amount).toLocaleString("en-US");
}

function pad(number) {
  return String(number).padStart(2, "0");
}

// A Date as YYYY-MM-DD, the format date inputs use
function toDateString(date) {
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function parseDate(value) {
  const parts = value.split("-");
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function todayString() {
  return toDateString(new Date());
}

function addDays(value, days) {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

function formatDate(value) {
  return parseDate(value).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function formatTime(value) {
  const parts = value.split(":");
  return new Date(2000, 0, 1, parts[0], parts[1]).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// Number of nights between two dates (0 if the dates are missing or wrong)
function countNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const nights = Math.round((parseDate(checkOut) - parseDate(checkIn)) / 86400000);
  return nights > 0 ? nights : 0;
}

// ---------- Saved data ----------

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null || value === undefined ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Saving is optional, so the page keeps working without it
  }
}

function loadRooms() {
  const list = readStorage(ROOMS_KEY, []);
  return Array.isArray(list) ? list.filter(function (room) { return room && room.name; }) : [];
}

function loadInfo() {
  const saved = readStorage(INFO_KEY, {});
  return {
    name: saved.name || "",
    phone: saved.phone || "",
    email: saved.email || "",
    // "date" and "time" come from the earlier version of the form
    checkIn: saved.checkIn || saved.date || "",
    checkInTime: saved.checkInTime || saved.time || "",
    checkOut: saved.checkOut || "",
    guests: saved.guests || "",
  };
}

function saveInfo(info) {
  writeStorage(INFO_KEY, info);
}

// ---------- Prices and capacity ----------

function pricePerNight(rooms) {
  return rooms.reduce(function (sum, room) { return sum + (Number(room.price) || 0); }, 0);
}

// Total guests allowed for the selected rooms, or null if unknown
function guestCapacity(rooms) {
  let total = 0;
  for (const room of rooms) {
    total += Number(room.capacity) || 0;
  }
  return total || null;
}

function totalCost(rooms, info) {
  return pricePerNight(rooms) * countNights(info.checkIn, info.checkOut);
}

// ---------- Validation ----------
// Returns an object with one message per problem field.
// An empty object means everything is valid.

function validateInfo(info, rooms) {
  const errors = {};
  const today = todayString();
  const now = new Date();
  const nowTime = pad(now.getHours()) + ":" + pad(now.getMinutes());

  if (!info.name.trim()) {
    errors.name = "Please enter the name of the booker.";
  }

  const digits = info.phone.replace(/\D/g, "");
  if (!info.phone.trim()) {
    errors.phone = "Please enter a contact number.";
  } else if (!/^[0-9+\-\s()]+$/.test(info.phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = "Please enter a valid contact number.";
  }

  if (!info.email.trim()) {
    errors.email = "Please enter an email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!info.checkIn) {
    errors.checkIn = "Please select a check-in date.";
  } else if (info.checkIn < today) {
    errors.checkIn = "Check-in cannot be in the past.";
  }

  if (!info.checkInTime) {
    errors.checkInTime = "Please select a check-in time.";
  } else if (info.checkIn === today && info.checkInTime < nowTime) {
    errors.checkInTime = "That time has already passed today.";
  }

  if (!info.checkOut) {
    errors.checkOut = "Please select a check-out date.";
  } else if (info.checkIn && info.checkOut <= info.checkIn) {
    errors.checkOut = "Check-out must be after the check-in date.";
  }

  const guests = Number(info.guests);
  const capacity = guestCapacity(rooms);
  if (!info.guests) {
    errors.guests = "Please enter the number of guests.";
  } else if (!Number.isInteger(guests) || guests < 1) {
    errors.guests = "Please enter at least 1 guest.";
  } else if (capacity && guests > capacity) {
    errors.guests = "Your selection allows up to " + capacity + " guests.";
  }

  return errors;
}

// ---------- HTML for the room and price summaries ----------
// Used by the booking page, the checkout page and the confirmation page.

function roomsHtml(rooms) {
  return '<ul class="chosen-list">' + rooms.map(function (room) {
    const image = room.image
      ? '<img src="' + escapeHtml(room.image) + '" alt="' + escapeHtml(room.name) + '" />'
      : "";
    const capacity = room.capacity ? " · Up to " + room.capacity + " guests" : "";
    return (
      '<li class="chosen-item">' + image +
      "<div><strong>" + escapeHtml(room.name) + " " + escapeHtml(room.number || "") + "</strong>" +
      "<span>" + escapeHtml(formatMoney(room.price)) + " / night" + capacity + "</span>" +
      (room.description ? "<p>" + escapeHtml(room.description) + "</p>" : "") +
      "</div></li>"
    );
  }).join("") + "</ul>";
}

function row(label, value, extraClass) {
  return '<div class="' + (extraClass || "") + '"><dt>' + label + "</dt><dd>" + value + "</dd></div>";
}

function stayHtml(info) {
  const nights = countNights(info.checkIn, info.checkOut);
  const checkIn = info.checkIn
    ? escapeHtml(formatDate(info.checkIn)) + (info.checkInTime ? " at " + escapeHtml(formatTime(info.checkInTime)) : "")
    : "—";
  return '<dl class="summary">' +
    row("Check-in", checkIn) +
    row("Check-out", info.checkOut ? escapeHtml(formatDate(info.checkOut)) : "—") +
    row("Nights", nights || "—") +
    row("Guests", info.guests ? escapeHtml(info.guests) : "—") +
    "</dl>";
}

function priceHtml(rooms, info) {
  const nights = countNights(info.checkIn, info.checkOut);
  return '<dl class="summary">' +
    row("Price per night", escapeHtml(formatMoney(pricePerNight(rooms)))) +
    row("Total nights", nights || "—") +
    row("Estimated total", nights ? escapeHtml(formatMoney(totalCost(rooms, info))) : "—", "total") +
    "</dl>";
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// True if this room is already booked for the chosen dates
function roomIsTaken(info) {
  return loadRooms().some(function (item) {
    return item.number === room.number && item.status !== "cancelled" && item.booking &&
      info.checkIn < item.booking.checkOut && info.checkOut > item.booking.checkIn;
  });
}


/* =====================================================
   PART 2: THE BOOKING PAGE
   (form, Cancel, Pay now and the popup)
   ===================================================== */

// The room chosen with "Book This Room" waits here until the guest pays
const room = readStorage(PENDING_KEY, null);
const rooms = room && room.name ? [room] : [];

const noRoom = document.getElementById("no-room");
const layout = document.getElementById("booking-layout");
const form = document.getElementById("booking-form");
const formMessage = document.getElementById("form-message");
const staySummary = document.getElementById("stay-summary");
const guestsHint = document.getElementById("guests-hint");
const checkoutHint = document.getElementById("checkout-hint");
const payBtn = document.getElementById("pay-btn");

// Each form field, its input box and its error message
const fields = {
  name: { input: document.getElementById("booker-name"), error: document.getElementById("name-error") },
  phone: { input: document.getElementById("booker-phone"), error: document.getElementById("phone-error") },
  email: { input: document.getElementById("booker-email"), error: document.getElementById("email-error") },
  checkIn: { input: document.getElementById("check-in"), error: document.getElementById("checkIn-error") },
  checkInTime: { input: document.getElementById("check-in-time"), error: document.getElementById("checkInTime-error") },
  checkOut: { input: document.getElementById("check-out"), error: document.getElementById("checkOut-error") },
  guests: { input: document.getElementById("guests"), error: document.getElementById("guests-error") },
};

function readInfo() {
  const info = {};
  Object.keys(fields).forEach(function (key) {
    info[key] = fields[key].input.value.trim();
  });
  return info;
}

function showError(key, message) {
  fields[key].error.textContent = message;
  fields[key].error.hidden = false;
  fields[key].input.classList.add("invalid");
  fields[key].input.setAttribute("aria-invalid", "true");
}

function clearError(key) {
  fields[key].error.hidden = true;
  fields[key].input.classList.remove("invalid");
  fields[key].input.removeAttribute("aria-invalid");
}

// Rebuild the room summary (and the Pay now amount) as the guest types
function updateSummary() {
  const info = readInfo();
  const nights = countNights(info.checkIn, info.checkOut);

  staySummary.innerHTML = roomsHtml(rooms) + stayHtml(info) + priceHtml(rooms, info);
  payBtn.textContent = nights ? "Pay now · " + formatMoney(totalCost(rooms, info)) : "Pay now";
}

// Keep the date inputs and guest limit in step with the form
function updateLimits() {
  const checkIn = fields.checkIn.input.value;

  fields.checkIn.input.min = todayString();
  // Check-out must be at least one day after check-in
  fields.checkOut.input.min = addDays(checkIn || todayString(), 1);

  const capacity = guestCapacity(rooms);
  if (capacity) {
    fields.guests.input.max = capacity;
    guestsHint.textContent = "Up to " + capacity + " guests for your selection.";
  }
}

function removeDraft() {
  try {
    localStorage.removeItem(PENDING_KEY);
    localStorage.removeItem(INFO_KEY);
  } catch (error) {
    // Nothing to do if storage is unavailable
  }
}

// The popup shown after Pay now
function showReceipt(info, assignment) {
  document.getElementById("receipt-details").innerHTML =
    row("Room", escapeHtml(room.name)) +
    row("Floor", escapeHtml(assignment.floor)) +
    row("Room number", escapeHtml(assignment.number)) +
    row("Check-in", escapeHtml(formatDate(info.checkIn) + " at " + formatTime(info.checkInTime))) +
    row("Check-out", escapeHtml(formatDate(info.checkOut) + " at " + formatTime(CHECK_OUT_TIME))) +
    row("Name of the booker", escapeHtml(info.name));

  const receipt = document.getElementById("receipt");
  receipt.hidden = false;
  document.getElementById("receipt-done").focus();
}

// only logged in guests can book
const currentUser = localStorage.getItem("currentUser");

if (!currentUser) {
  noRoom.querySelector(".card-title").textContent = "Please log in to book";
  noRoom.querySelector(".card-copy").textContent = "You need to be logged in to book a room.";
  noRoom.hidden = false;
  sessionStorage.setItem("afterLogin", location.href); // come back here after logging in
  window.addEventListener("load", function () { window.openLogin("login"); });
} else if (rooms.length === 0) {
  noRoom.hidden = false;
} else {
  layout.hidden = false;

  document.getElementById("booking-intro").textContent =
    "Fill in your details for the " + room.name + ", then pay to book it.";
  checkoutHint.textContent = "Check-out is at " + formatTime(CHECK_OUT_TIME) + ".";

  // Fill the form with anything the guest typed before refreshing
  const saved = loadInfo();
  Object.keys(fields).forEach(function (key) {
    fields[key].input.value = saved[key];
  });

  // the name starts as the username but can still be edited
  if (!fields.name.input.value) fields.name.input.value = currentUser;

  updateLimits();
  updateSummary();

  form.addEventListener("input", function (event) {
    const key = Object.keys(fields).find(function (name) {
      return fields[name].input === event.target;
    });
    if (key) clearError(key);

    saveInfo(readInfo());
    updateLimits();
    updateSummary();
  });

  // Pay now: check the form, add the room to Selected Room, show the popup
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const info = readInfo();
    const errors = validateInfo(info, rooms);
    if (!errors.checkIn && !errors.checkOut && roomIsTaken(info)) {
      errors.checkIn = "This room is already booked for those dates. Please choose other dates.";
    }
    const badKeys = Object.keys(errors);

    Object.keys(fields).forEach(clearError);

    if (badKeys.length > 0) {
      badKeys.forEach(function (key) { showError(key, errors[key]); });
      formMessage.textContent = "Some required information is missing or incorrect. Please check the highlighted fields.";
      formMessage.hidden = false;
      fields[badKeys[0]].input.focus();
      return;
    }

    formMessage.hidden = true;
    payBtn.disabled = true;

    const selected = loadRooms();
    const assignment = { floor: room.floor, number: room.number };

    selected.push(Object.assign({}, room, {
      id: makeId(),
      booking: info,
      assignment: assignment,
      paid: true,
      user: currentUser,
      status: "upcoming",
    }));

    writeStorage(ROOMS_KEY, selected);
    removeDraft();

    try {
      sessionStorage.setItem(
        "bookingMessage",
        room.name + " booked: Floor " + assignment.floor + ", Room " + assignment.number + "."
      );
    } catch (error) {
      // The message is optional
    }

    showReceipt(info, assignment);
  });

  // Cancel: leave without booking anything
  document.getElementById("cancel-btn").addEventListener("click", function () {
    removeDraft();
    window.location.href = "../Rooms/index.html";
  });
}

// log out: reload so the page locks again
document.getElementById("logoutBtn").addEventListener("click", function () {
  setTimeout(function () { location.reload(); }, 0);
});
