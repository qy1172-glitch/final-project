// ChatGPT helped write the theme button, slideshow, filters and photo viewer.
// The button's pressed state tells screen readers which theme is active.
const theme = document.querySelector("#theme");
theme.hidden = false;
function changeTheme(dark) {
  document.body.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
}
try {
  changeTheme(localStorage.getItem("theme") === "dark");
} catch (error) {
  changeTheme(false);
}
theme.addEventListener("click", function () {
  changeTheme(!document.body.classList.contains("dark"));
  try {
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
  } catch (error) {
    // The button also works when storage is unavailable.
  }
});

// Home page. Wrap around at the ends of the list.
const slides = document.querySelectorAll("#slides figure");
if (slides.length > 0) {
  let index = 0;
  document.querySelector(".arrows").hidden = false;
  function move(step) {
    slides[index].hidden = true;
    index += step;
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;
    slides[index].hidden = false;
  }
  document.querySelector("#back").addEventListener("click", function () { move(-1); });
  document.querySelector("#next").addEventListener("click", function () { move(1); });
}

// Gallery. A photograph can belong to more than one subject.
const filters = document.querySelector("#filters");
if (filters) {
  filters.hidden = false;
  const buttons = filters.querySelectorAll("button");
  const photos = document.querySelectorAll("[data-tags]");
  let visible = [];
  function filterPhotos(category) {
    visible = [];
    for (const photo of photos) {
      const tags = photo.dataset.tags.split(" ");
      photo.hidden = category !== "All" && !tags.includes(category);
      if (!photo.hidden) visible.push(photo);
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.textContent === category));
    }
    document.querySelector("#count").textContent = visible.length + " photographs";
  }
  filterPhotos("All");
  const category = new URLSearchParams(location.search).get("category");
  for (const button of buttons) {
    if (button.textContent === category) filterPhotos(category);
    button.addEventListener("click", function () {
      filterPhotos(button.textContent);
      // ChatGPT added URL updates so a filtered gallery can be bookmarked.
      if (location.protocol !== "file:") {
        const path = button.textContent === "All" ? "gallery.html" : "gallery.html?category=" + button.textContent;
        history.replaceState(null, "", path);
      }
    });
  }

  // Use only the filtered photos in the viewer. Escape closes the native dialog.
  const viewer = document.querySelector("dialog");
  const large = viewer.querySelector("img");
  let current = 0;
  function showPhoto(i) {
    if (i < 0) i = visible.length - 1;
    if (i >= visible.length) i = 0;
    current = i;
    const photo = visible[i];
    const small = photo.querySelector("img");
    large.srcset = small.srcset;
    large.src = small.src;
    large.alt = small.alt;
    large.width = small.getAttribute("width");
    large.height = small.getAttribute("height");
    const title = photo.querySelector("figcaption").textContent;
    document.querySelector("#caption").textContent = title + " · " + (i + 1) + "/" + visible.length;
  }
  for (const photo of photos) {
    photo.querySelector("a").addEventListener("click", function (event) {
      if (typeof viewer.showModal === "function") {
        event.preventDefault();
        showPhoto(visible.indexOf(photo));
        viewer.showModal();
      }
    });
  }
  document.querySelector("#previous").addEventListener("click", function () { showPhoto(current - 1); });
  document.querySelector("#forward").addEventListener("click", function () { showPhoto(current + 1); });
  document.querySelector("#close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") showPhoto(current - 1);
    if (event.key === "ArrowRight") showPhoto(current + 1);
  });
}
