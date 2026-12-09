# CozyCove Hotel Booking Website

A front-end hotel booking website for **CozyCove**, a small hotel in Binitawan, Cebu City. Guests can browse rooms, log in, and book a stay. Built as a group school project using only HTML, CSS, and JavaScript (no backend or database).

## Features

- **Landing page** with featured rooms, guest reviews, and an About Us footer
- **Rooms page** with filtering and a "View details" pop-up with a Book Room button
- **Login / Sign up** handled in the browser (accounts are stored in the browser, not on a server)
- **Booking page** that is blocked until you log in, with the name autofilled from your username
- **My Bookings** page to view your reservations
- Responsive layout and a shared header across all pages

## Hotel Rooms

30 rooms across 3 floors (10 per floor):

| Room type | Count |
|---|---|
| Standard Room (Queen or Double) | 15 |
| Deluxe Room (King or two Doubles) | 10 |
| Executive Suite | 4 |
| Accessible Room (ground floor) | 1 |

## Tech Stack

- HTML5
- CSS3
- JavaScript (vanilla)
- Google Fonts (Raleway)

## Project Structure

```
├── index.html          # Landing page (home)
├── Landing/            # Landing page styles
├── Rooms/              # Rooms listing page
├── RoomDetails/        # Room details pop-up (HTML, CSS, JS)
├── Booking/            # Booking page
├── MyBookings/         # View my bookings page
├── Login/              # Login and sign up
├── Shared/             # Shared CSS, room data, header script
└── images/             # Photos and logo
```

## How to Run

**Online:** open the live site at `https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`

**On your computer:**
1. Download or clone this repository
2. Open `index.html` in your browser (double-click it)

No installation needed.

## Notes

- Login and booking data are saved in the browser (`localStorage` / `sessionStorage`), so they stay only on the device you used. This is a demo, not a real booking system.
- Do not enter real passwords or personal information.

## Team

Group project for our Information Technology course at Cebu Technological University.

| Member | Part |
|---|---|
| Dane Ian Alvarez | Landing page |
| _Add name_ | _Add part_ |
| _Add name_ | _Add part_ |
| _Add name_ | _Add part_ |
| _Add name_ | _Add part_ |
| _Add name_ | _Add part_ |

## License

For educational purposes only.
