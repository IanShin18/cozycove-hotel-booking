// Rooms page: shows all 30 rooms with a search box and a room type filter
const roomGrid = document.querySelector("#room-grid");
const roomSearch = document.querySelector("#room-search");
const roomCount = document.querySelector("#room-count");
const typeFilters = document.querySelector("#type-filters");
let currentType = "all";

function renderRooms() {
  const query = roomSearch.value.trim().toLowerCase();

  // keep only the rooms that match the type filter and the search text
  const list = ROOMS.filter(function (room) {
    const text = (room.name + " " + room.number + " floor " + room.floor + " " + room.bed).toLowerCase();
    return (currentType === "all" || room.type === currentType) && text.includes(query);
  });

  roomCount.textContent = list.length + (list.length === 1 ? " room" : " rooms");

  if (list.length === 0) {
    roomGrid.innerHTML = '<div class="empty-state"><strong>No rooms found</strong><p>Try another search or filter.</p></div>';
    return;
  }

  // one card per room
  roomGrid.innerHTML = list.map(function (room) {
    return `
      <article class="room-card">
        <div class="image-wrap">
          <img class="room-image" src="${room.image}" alt="${room.name}" />
          <span class="room-number">Room ${room.number}</span>
        </div>
        <div class="room-card-body">
          <div class="card-label">Floor ${room.floor} · ${room.bed}</div>
          <h2 class="card-title">${room.name}</h2>
          <p class="card-copy">Up to ${room.capacity} guests</p>
          <div class="card-foot">
            <p class="card-price">₱${room.price.toLocaleString("en-US")} <span>/ night</span></p>
            <button class="btn btn-small" type="button" data-details="${room.number}">View details</button>
          </div>
        </div>
      </article>`;
  }).join("");
}

// filter buttons
typeFilters.addEventListener("click", function (event) {
  const button = event.target.closest(".filter-btn");
  if (!button) return;
  currentType = button.dataset.type;
  typeFilters.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("is-active"); });
  button.classList.add("is-active");
  renderRooms();
});

// search box
roomSearch.addEventListener("input", renderRooms);

renderRooms();
