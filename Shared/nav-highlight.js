// Header highlight: marks the link of the part of the page you are on while you scroll.
// Used on every page that has header links like #rooms, #reviews, #footer.

const nav = document.querySelector("nav");
const links = document.querySelectorAll('nav ul a[href^="#"]');

// each header link with the part of the page it points to (in page order)
const parts = [];
links.forEach(function (link) {
  const target = document.querySelector(link.getAttribute("href"));
  if (target) parts.push({ link: link, target: target });
});

function highlight() {
  let current = null;

  // the page is too short to scroll: nothing to highlight
  const canScroll = document.documentElement.scrollHeight > window.innerHeight + 5;

  if (canScroll) {
    // a part counts when its top reaches just under the header
    const line = nav.offsetHeight + 40;
    parts.forEach(function (part) {
      if (part.target.getBoundingClientRect().top <= line) current = part;
    });

    // scrolled all the way down: the last link (About Us) is highlighted
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && parts.length > 0) current = parts[parts.length - 1];
  }

  // add "active" to the current link and remove it from the others
  links.forEach(function (link) {
    const isCurrent = current !== null && current.link === link;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", highlight, { passive: true });
window.addEventListener("resize", highlight);
highlight(); // check when the page opens
