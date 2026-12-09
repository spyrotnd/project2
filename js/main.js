// Hands On: interactivity for all three pages.
// Reads the `workshops` array from js/data.js. Uses addEventListener only (no inline handlers).

"use strict";

const SAVED_KEY = "handsOnSaved";
const THEME_KEY = "handsOnTheme";
const MESSAGE_MAX = 500;

/* ---------- Helpers ---------- */

// Read the saved workshop ids from localStorage (returns an array of numbers).
function getSavedIds() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVED_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

// Write the saved workshop ids to localStorage.
function setSavedIds(ids) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch (error) {
    // Storage can be blocked (private mode); the page still works for this visit.
  }
}

// Find one workshop by its id.
function findWorkshop(id) {
  return workshops.find((item) => item.id === id);
}

// Build a Date object for the start or end of a workshop.
function toDate(dateText, timeText) {
  return new Date(`${dateText}T${timeText}:00`);
}

// Format a date such as "Sat, Jan 16, 2027".
function formatDate(dateText) {
  const date = toDate(dateText, "12:00");
  return date.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

// Format a 24-hour time such as "18:00" as "6:00 p.m.".
function formatTime(timeText) {
  const date = toDate("2000-01-01", timeText);
  return date.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
}

// Show a price, or "Free" when it is zero.
function formatPrice(price) {
  return price === 0 ? "Free" : `$${price}`;
}

// Work out the length of a workshop in hours.
function getDurationHours(workshop) {
  const start = toDate(workshop.date, workshop.startTime);
  const end = toDate(workshop.date, workshop.endTime);
  return (end - start) / (1000 * 60 * 60);
}

// Decide the registration status from the current time using Date.
function getStatus(workshop) {
  const now = new Date();
  const start = toDate(workshop.date, workshop.startTime);
  const end = toDate(workshop.date, workshop.endTime);
  if (now >= start && now <= end) {
    return { label: "Happening now", modifier: "live", open: false };
  }
  if (now > end) {
    return { label: "Closed", modifier: "closed", open: false };
  }
  return { label: "Registration open", modifier: "open", open: true };
}

/* ---------- Feature 1: dark mode toggle ---------- */

// Apply a theme to <html> and update the toggle button text and aria-pressed.
function applyTheme(theme) {
  const button = document.getElementById("theme-toggle");
  document.documentElement.setAttribute("data-bs-theme", theme);
  if (button) {
    const isDark = theme === "dark";
    button.setAttribute("aria-pressed", String(isDark));
    button.textContent = isDark ? "Light mode" : "Dark mode";
  }
}

// Set up the dark mode button and restore the last choice.
function initThemeToggle() {
  const button = document.getElementById("theme-toggle");
  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch (error) {
    savedTheme = "light";
  }
  applyTheme(savedTheme);

  if (!button) {
    return;
  }
  button.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-bs-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      // Ignore storage errors.
    }
  });
}

/* ---------- Feature 2: saved items counter ---------- */

// Update the navbar badge with the number of saved workshops.
function updateSavedCount() {
  const badge = document.getElementById("saved-count");
  if (badge) {
    badge.textContent = String(getSavedIds().length);
  }
}

// Change one Save button's text, style and aria-pressed to match its saved state.
function paintSaveButton(button, isSaved) {
  const title = button.dataset.title || "this workshop";
  button.setAttribute("aria-pressed", String(isSaved));
  button.classList.toggle("btn-solid", isSaved);
  button.classList.toggle("btn-outline", !isSaved);
  button.innerHTML = isSaved
    ? `Saved &#10003;<span class="visually-hidden"> ${title}</span>`
    : `Save<span class="visually-hidden"> ${title}</span>`;
}

// Add or remove a workshop id from the saved list.
function toggleSaved(id) {
  const ids = getSavedIds();
  const isSaved = ids.includes(id);
  const nextIds = isSaved ? ids.filter((savedId) => savedId !== id) : [...ids, id];
  setSavedIds(nextIds);
  updateSavedCount();
  return !isSaved;
}

/* ---------- Hub page: stats, filters and cards ---------- */

// Fill the stats strip with numbers calculated from the data.
function renderStats() {
  const total = document.getElementById("stat-total");
  const open = document.getElementById("stat-open");
  const free = document.getElementById("stat-free");
  if (!total) {
    return;
  }
  total.textContent = String(workshops.length);
  open.textContent = String(workshops.filter((item) => getStatus(item).open).length);
  free.textContent = String(workshops.filter((item) => item.price === 0).length);
}

// Build the HTML for one workshop card.
function createCardHtml(workshop) {
  const status = getStatus(workshop);
  const isSaved = getSavedIds().includes(workshop.id);
  return `
    <div class="col-12 md:col-6 lg:col-4">
      <article class="card h-100 workshop-card" aria-labelledby="card-title-${workshop.id}">
        <img class="card-img-top" src="${workshop.image}" alt="${workshop.alt}" width="800" height="500" loading="lazy">
        <div class="card-body workshop-card__body">
          <div class="card-meta">
            <span class="badge badge-subtle theme-primary">${workshop.category}</span>
            <span class="status-pill status-pill--${status.modifier}">${status.label}</span>
          </div>
          <h3 class="card-title h5" id="card-title-${workshop.id}">${workshop.title}</h3>
          <p class="card-text">${workshop.description}</p>
          <p class="card-when fg-3">${formatDate(workshop.date)} · ${formatTime(workshop.startTime)} · ${formatPrice(workshop.price)}</p>
          <div class="card-actions">
            <a class="btn-solid theme-primary" href="detail.html?id=${workshop.id}">Details<span class="visually-hidden"> about ${workshop.title}</span></a>
            <button type="button" class="${isSaved ? "btn-solid" : "btn-outline"} theme-primary save-btn" data-id="${workshop.id}" data-title="${workshop.title}" aria-pressed="${isSaved}">Save</button>
          </div>
        </div>
      </article>
    </div>`;
}

// Render the cards for the chosen category into the grid.
function renderCards(category) {
  const grid = document.getElementById("card-grid");
  const status = document.getElementById("results-status");
  const list = category === "All" ? workshops : workshops.filter((item) => item.category === category);

  grid.innerHTML = list.map(createCardHtml).join("");
  grid.querySelectorAll(".save-btn").forEach((button) => {
    paintSaveButton(button, button.getAttribute("aria-pressed") === "true");
  });
  status.textContent = `Showing ${list.length} of ${workshops.length} workshops${category === "All" ? "" : ` in ${category}`}.`;
}

// Create one filter button per category and handle clicks (feature 5: category filter).
function initFilters() {
  const group = document.getElementById("filter-group");
  const categories = ["All", ...new Set(workshops.map((item) => item.category))];

  group.innerHTML = categories
    .map((category, index) => `<button type="button" class="btn-sm ${index === 0 ? "btn-solid" : "btn-outline"} theme-primary filter-btn" data-category="${category}" aria-pressed="${index === 0}">${category}</button>`)
    .join("");

  group.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) {
      return;
    }
    group.querySelectorAll(".filter-btn").forEach((other) => {
      const isActive = other === button;
      other.setAttribute("aria-pressed", String(isActive));
      other.classList.toggle("btn-solid", isActive);
      other.classList.toggle("btn-outline", !isActive);
    });
    renderCards(button.dataset.category);
  });
}

// Listen for Save clicks on the card grid (one listener handles every card).
function initCardSaving() {
  const grid = document.getElementById("card-grid");
  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".save-btn");
    if (!button) {
      return;
    }
    const isSaved = toggleSaved(Number(button.dataset.id));
    paintSaveButton(button, isSaved);
  });
}

// Start everything on the hub page.
function initHubPage() {
  renderStats();
  initFilters();
  renderCards("All");
  initCardSaving();
}

/* ---------- Detail page ---------- */

// Get the workshop id from the address bar (?id=3), defaulting to the first workshop.
function getRequestedId() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  return Number.isInteger(id) && id > 0 ? id : workshops[0].id;
}

// Fill the metadata list in the sidebar.
function renderMeta(workshop) {
  const meta = document.getElementById("detail-meta");
  const rows = [
    ["Date", formatDate(workshop.date)],
    ["Time", `${formatTime(workshop.startTime)} to ${formatTime(workshop.endTime)}`],
    ["Location", workshop.location],
    ["Host", workshop.host],
    ["Level", workshop.level],
    ["Price", formatPrice(workshop.price)]
  ];
  meta.innerHTML = rows.map(([term, value]) => `<div class="meta-list__row"><dt>${term}</dt><dd>${value}</dd></div>`).join("");
}

// Fill the custom CSS Grid block with key numbers.
function renderFacts(workshop) {
  const facts = document.getElementById("detail-facts");
  const items = [
    [workshop.seats, "seats"],
    [getDurationHours(workshop), "hours"],
    [workshop.takeaways.length, "skills"],
    [formatPrice(workshop.price), "per person"]
  ];
  facts.innerHTML = items
    .map(([value, label]) => `<div class="facts-grid__item" role="listitem"><span class="facts-grid__value">${value}</span><span class="facts-grid__label">${label}</span></div>`)
    .join("");
}

// Feature 3: Read more / Show less toggle for the overview text.
function initReadMore() {
  const button = document.getElementById("read-more");
  const text = document.getElementById("detail-overview");
  button.addEventListener("click", () => {
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.textContent = isExpanded ? "Read more" : "Show less";
    text.classList.toggle("is-collapsed", isExpanded);
  });
}

// Show a friendly message when the id in the address bar does not match any workshop.
function renderNotFound() {
  document.getElementById("detail-title").textContent = "Workshop not found";
  document.getElementById("detail-lead").innerHTML = 'That workshop does not exist. <a href="index.html#workshops">Go back to all workshops</a>.';
  document.querySelector(".detail-head").nextElementSibling.hidden = true;
}

// Start everything on the detail page.
function initDetailPage() {
  const workshop = findWorkshop(getRequestedId());
  if (!workshop) {
    renderNotFound();
    return;
  }
  const status = getStatus(workshop);
  const statusPill = document.getElementById("detail-status");
  const register = document.getElementById("detail-register");
  const saveButton = document.getElementById("detail-save");
  const image = document.getElementById("detail-image");

  document.title = `${workshop.title} | Hands On`;
  document.getElementById("detail-category").textContent = `${workshop.category} · ${workshop.level}`;
  document.getElementById("detail-title").textContent = workshop.title;
  document.getElementById("detail-lead").textContent = workshop.description;
  document.getElementById("detail-overview").textContent = workshop.overview;
  image.src = workshop.image;
  image.alt = workshop.alt;
  document.getElementById("detail-caption").textContent = `Hosted by ${workshop.host} at ${workshop.location}.`;
  document.getElementById("detail-takeaways").innerHTML = workshop.takeaways.map((item) => `<li>${item}</li>`).join("");

  statusPill.textContent = status.label;
  statusPill.classList.add(`status-pill--${status.modifier}`);
  register.href = `contact.html?workshop=${workshop.id}`;
  if (!status.open) {
    register.textContent = "Ask about the next date";
  }

  renderMeta(workshop);
  renderFacts(workshop);
  initReadMore();

  saveButton.dataset.title = workshop.title;
  paintSaveButton(saveButton, getSavedIds().includes(workshop.id));
  saveButton.addEventListener("click", () => {
    paintSaveButton(saveButton, toggleSaved(workshop.id));
  });
}

/* ---------- Contact page ---------- */

// Add one <option> per workshop and preselect the one in the address bar (?workshop=2).
function fillTopicSelect() {
  const select = document.getElementById("topic");
  workshops.forEach((workshop) => {
    const option = document.createElement("option");
    option.value = String(workshop.id);
    option.textContent = `${workshop.title} (${formatDate(workshop.date)})`;
    select.append(option);
  });
  const requested = new URLSearchParams(window.location.search).get("workshop");
  if (requested && findWorkshop(Number(requested))) {
    select.value = requested;
  }
}

// List the saved workshops in the contact page sidebar.
function renderSavedList() {
  const list = document.getElementById("saved-list");
  const saved = getSavedIds().map(findWorkshop).filter(Boolean);
  list.innerHTML = saved.length
    ? saved.map((item) => `<li><a href="detail.html?id=${item.id}">${item.title}</a></li>`).join("")
    : '<li class="fg-3">Nothing saved yet. Press Save on any workshop card.</li>';
}

// Feature 4: live character counter for the message box.
function initCharCounter() {
  const message = document.getElementById("message");
  const counter = document.getElementById("message-count");
  message.addEventListener("input", () => {
    const length = message.value.length;
    counter.textContent = `${length} / ${MESSAGE_MAX} characters`;
    counter.classList.toggle("char-counter--near", length >= MESSAGE_MAX - 50);
  });
}

// Show or clear the error message for one field.
function setFieldError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  field.classList.toggle("is-invalid", Boolean(message));
}

// Check one field and return an error message, or an empty string when it is valid.
function getFieldMessage(field) {
  if (field.type === "checkbox") {
    return field.checked ? "" : "Please tick the box so we can reply to you.";
  }
  if (field.value.trim() === "") {
    return "This field is required.";
  }
  if (field.type === "email" && !field.validity.valid) {
    return "Enter an email address like name@example.com.";
  }
  if (field.id === "message" && field.value.trim().length < 10) {
    return "Please write at least 10 characters.";
  }
  return "";
}

// Validate the form on submit and show the confirmation dialog.
function initContactForm() {
  const form = document.getElementById("contact-form");
  const dialog = document.getElementById("sent-dialog");
  const fields = Array.from(form.querySelectorAll("input, select, textarea"));

  // Re-check a field that already shows an error as soon as the user fixes it.
  fields.forEach((field) => {
    const eventName = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(eventName, () => {
      if (field.getAttribute("aria-invalid") === "true") {
        setFieldError(field, getFieldMessage(field));
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      const message = getFieldMessage(field);
      setFieldError(field, message);
      if (message && !firstInvalid) {
        firstInvalid = field;
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const firstName = document.getElementById("first-name").value.trim();
    document.getElementById("sent-dialog-text").textContent = `Thanks, ${firstName}. We will reply to your email within two working days.`;
    form.reset();
    document.getElementById("message-count").textContent = `0 / ${MESSAGE_MAX} characters`;
    dialog.showModal();
  });

  dialog.querySelectorAll(".js-close-dialog").forEach((button) => {
    button.addEventListener("click", () => {
      if (dialog.open) {
        dialog.close();
      }
    });
  });
}

// Start everything on the contact page.
function initContactPage() {
  fillTopicSelect();
  renderSavedList();
  initCharCounter();
  initContactForm();
}

/* ---------- Start-up ---------- */

// Run the shared features, then the features for the current page.
function init() {
  initThemeToggle();
  updateSavedCount();

  if (document.getElementById("card-grid")) {
    initHubPage();
  }
  if (document.getElementById("detail-title")) {
    initDetailPage();
  }
  if (document.getElementById("contact-form")) {
    initContactPage();
  }
}

document.addEventListener("DOMContentLoaded", init);
