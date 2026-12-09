// Pop-up card for a room. It has "Book room" and an X in the top right.
const detailsModal = document.getElementById("detailsModal");
let currentRoom = null;

// open the pop-up and fill it with the chosen room
function openDetails(number) {
  currentRoom = ROOMS.find(function (room) { return room.number === number; });
  if (!currentRoom) return;

  document.getElementById("detailImage").src = currentRoom.image;
  document.getElementById("detailImage").alt = currentRoom.name;
  document.getElementById("detailType").textContent = "Room " + currentRoom.number + " · Floor " + currentRoom.floor;
  document.getElementById("detailName").textContent = currentRoom.name;
  document.getElementById("detailPrice").textContent = "₱" + currentRoom.price.toLocaleString("en-US") + " / night";
  document.getElementById("detailDescription").textContent = currentRoom.details;

  // quick facts about the room
  document.getElementById("detailFacts").innerHTML =
    fact("Room size", currentRoom.size) + fact("Bed", currentRoom.bed) +
    fact("Guests", "Up to " + currentRoom.capacity) + fact("Floor", currentRoom.floor) +
    fact("View", currentRoom.view) + fact("Check-in / out", "2:00 PM / 12:00 PM");

  // one small tag for each amenity
  document.getElementById("detailAmenities").innerHTML = currentRoom.amenities
    .split(",")
    .map(function (item) { return '<span class="amenity-chip">' + item.trim() + "</span>"; })
    .join("");

  detailsModal.style.display = "flex";
}

// one small fact box
function fact(label, value) {
  return "<div><dt>" + label + "</dt><dd>" + value + "</dd></div>";
}

function closeDetails() {
  detailsModal.style.display = "none";
}

// "View details" buttons
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-details]");
  if (button) openDetails(Number(button.dataset.details));
});

// X button, click outside the card, and the Escape key
document.getElementById("closeDetails").addEventListener("click", closeDetails);
detailsModal.addEventListener("click", function (event) {
  if (event.target === detailsModal) closeDetails();
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") closeDetails();
});

// "Book room" button
document.getElementById("confirmPick").addEventListener("click", function () {
  // keep the chosen room until the booking is paid
  localStorage.setItem("pendingRoom", JSON.stringify(currentRoom));
  localStorage.removeItem("bookingInfo");

  // only logged in guests can book, so ask them to log in first
  if (!localStorage.getItem("currentUser")) {
    sessionStorage.setItem("afterLogin", "../Booking/booking.html");
    closeDetails();
    window.openLogin("login");
    return;
  }

  window.location.href = "../Booking/booking.html";
});
