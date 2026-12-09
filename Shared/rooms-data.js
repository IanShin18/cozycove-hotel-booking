// The 4 room types (edit the text and prices here)
const ROOM_TYPES = {
  standard: {
    name: "Standard Room", price: 2500, capacity: 2, image: "../images/standard-suite.png",
    beds: ["Queen bed", "Double bed"],
    description: "A simple, comfortable room for solo travelers and couples who want good value.",
    amenities: "Free Wi-Fi, Flat-screen TV, Air conditioning, Private bathroom, Coffee & tea set",
  },
  deluxe: {
    name: "Deluxe Room", price: 4500, capacity: 4, image: "../images/deluxe-suite.png",
    beds: ["King bed", "Two double beds"],
    description: "A roomier stay with an upgraded view and extra space to unwind.",
    amenities: "Free Wi-Fi, Flat-screen TV, Air conditioning, City view, Work desk, Lounge seating",
  },
  executive: {
    name: "Executive Suite", price: 8500, capacity: 4, image: "../images/presidential-suite.png",
    beds: ["King bed"],
    description: "A suite with its own sitting area and high-end amenities.",
    amenities: "Free Wi-Fi, Sitting area, Dining table, Soaking tub, City view, Minibar, Coffee machine",
  },
  accessible: {
    name: "Accessible Room", price: 2500, capacity: 2, image: "../images/family-suite.png",
    beds: ["Queen bed"],
    description: "Ground-floor room with a roll-in shower and wide clearance for wheelchair access.",
    amenities: "Roll-in shower, Wide doorways, Grab bars, Lowered fixtures, Free Wi-Fi, Flat-screen TV",
  },
};

// More details for the pop-up
Object.assign(ROOM_TYPES.standard, {
  size: "24 sqm", view: "Courtyard view",
  details: "A comfortable bed, a work desk and a private bathroom with a hot shower. A good pick if you spend most of your day out and want a clean, quiet place to rest.",
});
Object.assign(ROOM_TYPES.deluxe, {
  size: "32 sqm", view: "City view",
  details: "More floor space than a Standard Room, with an upgraded view and lounge seating by the window. Choose one King bed or two Double beds, good for couples, friends or small families.",
});
Object.assign(ROOM_TYPES.executive, {
  size: "48 sqm", view: "Panoramic city view",
  details: "A suite with its own sitting area and dining table, plus a soaking tub. It has the best view in the building and extras like a minibar and a coffee machine.",
});
Object.assign(ROOM_TYPES.accessible, {
  size: "30 sqm", view: "Courtyard view",
  details: "On the ground floor, close to the lobby. Wide doorways, a roll-in shower, grab bars and clear space for wheelchair turning, built to meet ADA standards.",
});

// Which rooms are on each floor: [type, how many]. 10 rooms per floor, 30 in total.
const FLOOR_PLAN = {
  1: [["accessible", 1], ["standard", 9]],
  2: [["standard", 6], ["deluxe", 4]],
  3: [["deluxe", 6], ["executive", 4]],
};

// Build the list of all 30 rooms (101-110, 201-210, 301-310)
const ROOMS = [];
const photoCount = {}; // how many photos used so far for each room type
Object.keys(FLOOR_PLAN).forEach(function (floor) {
  let count = 0;
  FLOOR_PLAN[floor].forEach(function (group) {
    for (let i = 0; i < group[1]; i++) {
      count++;
      photoCount[group[0]] = (photoCount[group[0]] || 0) + 1;
      const type = ROOM_TYPES[group[0]];
      ROOMS.push(Object.assign({}, type, {
        type: group[0],
        image: "../images/" + group[0] + "/image" + photoCount[group[0]] + ".jpg", // e.g. images/standard/image3.jpg
        floor: Number(floor),
        number: Number(floor) * 100 + count,
        bed: type.beds[count % type.beds.length], // alternate the bed options
      }));
    }
  });
});
