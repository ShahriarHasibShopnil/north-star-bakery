/* =========================================================
   North Star Bakery - Interactive Features, Validation & Storage
   ========================================================= */

const STORAGE_KEYS = {
  wishlist: "nsb_wishlist_v1",
  draft: "nsb_contact_draft_v1"
};

const MENU_ITEMS = [
  { id: "country-sourdough", name: "Country Sourdough", category: "Breads", priceMin: 7.5, priceMax: 7.5, priceLabel: "$7.50" },
  { id: "seeded-multigrain", name: "Seeded Multigrain", category: "Breads", priceMin: 8.5, priceMax: 8.5, priceLabel: "$8.50" },
  { id: "rosemary-boule", name: "Rosemary Sea Salt Boule", category: "Breads", priceMin: 9.5, priceMax: 9.5, priceLabel: "$9.50" },
  { id: "daily-baguette", name: "Daily Baguette", category: "Breads", priceMin: 5.0, priceMax: 5.0, priceLabel: "$5.00" },
  { id: "butter-croissants", name: "Butter Croissants", category: "Pastries", priceMin: 4.25, priceMax: 4.25, priceLabel: "$4.25" },
  { id: "cinnamon-buns", name: "Cinnamon Morning Buns", category: "Pastries", priceMin: 4.75, priceMax: 4.75, priceLabel: "$4.75" },
  { id: "chocolate-cookies", name: "Dark Chocolate Chunk Cookies", category: "Pastries", priceMin: 3.5, priceMax: 18.0, priceLabel: "$3.50 – $18.00" },
  { id: "fruit-danishes", name: "Seasonal Fruit Danishes", category: "Pastries", priceMin: 5.5, priceMax: 6.5, priceLabel: "$5.50 – $6.50" },
  { id: "vanilla-cake", name: "Classic Vanilla Bean Layer Cake", category: "Cakes", priceMin: 32.0, priceMax: 48.0, priceLabel: "$32.00 – $48.00" },
  { id: "chocolate-cake", name: "Dark Chocolate Fudge Cake", category: "Cakes", priceMin: 38.0, priceMax: 55.0, priceLabel: "$38.00 – $55.00" },
  { id: "lemon-cake", name: "Lemon Berry Pound Cake", category: "Cakes", priceMin: 42.0, priceMax: 65.0, priceLabel: "$42.00 – $65.00" }
];

let wishlist = [];

function loadWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.wishlist);
    const parsed = raw ? JSON.parse(raw) : [];
    wishlist = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    wishlist = [];
  }
}

function saveWishlist() {
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
}

function toggleWishlistItem(itemId) {
  const index = wishlist.indexOf(itemId);
  if (index === -1) {
    wishlist.push(itemId);
  } else {
    wishlist.splice(index, 1);
  }
  saveWishlist();
  renderWishlistUI();
}

function clearWishlist() {
  wishlist = [];
  saveWishlist();
  renderWishlistUI();
}

function getSelectedMenuObjects() {
  return MENU_ITEMS.filter(function (item) {
    return wishlist.includes(item.id);
  });
}

function calculateEstimate(selectedItems) {
  let minTotal = 0;
  let maxTotal = 0;
  selectedItems.forEach(function (item) {
    minTotal += item.priceMin;
    maxTotal += item.priceMax;
  });
  return { minTotal: minTotal, maxTotal: maxTotal };
}

function renderWishlistUI() {
  const panel = document.getElementById("wishlist-panel");
  if (!panel) return;

  const listEl = document.getElementById("wishlist-items");
  const summaryEl = document.getElementById("wishlist-summary");
  const buttons = document.querySelectorAll("[data-wishlist-id]");

  buttons.forEach(function (btn) {
    const id = btn.getAttribute("data-wishlist-id");
    const isSaved = wishlist.includes(id);
    btn.textContent = isSaved ? "Saved in Pre-Order List" : "Add to Pre-Order List";
    btn.setAttribute("aria-pressed", String(isSaved));
    btn.classList.toggle("is-saved", isSaved);
  });

  const selected = getSelectedMenuObjects();
  listEl.innerHTML = "";

  if (selected.length === 0) {
    summaryEl.textContent = "No items saved yet. Click a button next to any bakery item to build your pre-order list.";
    return;
  }

  selected.forEach(function (item) {
    const li = document.createElement("li");
    li.textContent = item.name + " (" + item.priceLabel + ") ";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-secondary btn-small";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function () {
      toggleWishlistItem(item.id);
    });

    li.appendChild(removeBtn);
    listEl.appendChild(li);
  });

  const est = calculateEstimate(selected);
  const rangeText = est.minTotal === est.maxTotal
    ? "$" + est.minTotal.toFixed(2)
    : "$" + est.minTotal.toFixed(2) + " – $" + est.maxTotal.toFixed(2);

  summaryEl.textContent = "Saved items: " + selected.length + " | Estimated pickup range: " + rangeText;
}

function initWishlistFeature() {
  const catalogContainer = document.getElementById("wishlist-panel");
  if (!catalogContainer) return;

  const menuLists = document.querySelectorAll("main section ul");
  menuLists.forEach(function (ul) {
    const items = ul.querySelectorAll("li");
    items.forEach(function (li) {
      const strong = li.querySelector("strong");
      if (!strong) return;
      const labelText = strong.textContent.replace(":", "").trim().toLowerCase();
      const matched = MENU_ITEMS.find(function (m) {
        return labelText.includes(m.name.toLowerCase().split(" ")[0]) &&
               (labelText.includes("sourdough") && m.id === "country-sourdough" ||
                labelText.includes("multigrain") && m.id === "seeded-multigrain" ||
                labelText.includes("rosemary") && m.id === "rosemary-boule" ||
                labelText.includes("baguette") && m.id === "daily-baguette" ||
                labelText.includes("croissants") && m.id === "butter-croissants" ||
                labelText.includes("cinnamon") && m.id === "cinnamon-buns" ||
                labelText.includes("cookies") && m.id === "chocolate-cookies" ||
                labelText.includes("danishes") && m.id === "fruit-danishes" ||
                labelText.includes("vanilla") && m.id === "vanilla-cake" ||
                labelText.includes("chocolate fudge") && m.id === "chocolate-cake" ||
                labelText.includes("lemon") && m.id === "lemon-cake");
      });
      if (!matched) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary btn-small";
      btn.setAttribute("data-wishlist-id", matched.id);
      btn.addEventListener("click", function () {
        toggleWishlistItem(matched.id);
      });
      li.appendChild(document.createTextNode(" "));
      li.appendChild(btn);
    });
  });

  const clearBtn = document.getElementById("clear-wishlist-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearWishlist);
  }

  renderWishlistUI();
}

function setFieldError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + "-error");
  const inputEl = document.getElementById(fieldId);
  if (errorEl) {
    errorEl.textContent = message;
  }
  if (inputEl) {
    inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    inputEl.classList.toggle("input-error", Boolean(message));
  }
}

function validateContactForm() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const dateInput = document.getElementById("pickup-date");
  const typeInput = document.getElementById("request-type");
  const detailsInput = document.getElementById("item-details");

  let isValid = true;

  const nameVal = nameInput.value.trim();
  if (nameVal.length < 2) {
    setFieldError("customer-name", "Please enter your full name (at least 2 characters).");
    isValid = false;
  } else {
    setFieldError("customer-name", "");
  }

  const emailVal = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailVal || !emailPattern.test(emailVal)) {
    setFieldError("customer-email", "Please enter a valid email address (for example: name@example.com).");
    isValid = false;
  } else {
    setFieldError("customer-email", "");
  }

  if (!dateInput.value) {
    setFieldError("pickup-date", "Please choose a preferred pickup date.");
    isValid = false;
  } else {
    setFieldError("pickup-date", "");
  }

  if (!typeInput.value) {
    setFieldError("request-type", "Please select a request type.");
    isValid = false;
  } else {
    setFieldError("request-type", "");
  }

  const detailsVal = detailsInput.value.trim();
  if (detailsVal.length < 10) {
    setFieldError("item-details", "Please include at least 10 characters describing your items or question.");
    isValid = false;
  } else {
    setFieldError("item-details", "");
  }

  return isValid;
}

function saveContactDraft() {
  const draft = {
    name: document.getElementById("customer-name").value,
    email: document.getElementById("customer-email").value,
    pickupDate: document.getElementById("pickup-date").value,
    requestType: document.getElementById("request-type").value,
    itemDetails: document.getElementById("item-details").value,
    allergyNotes: document.getElementById("allergy-notes").value
  };
  localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
}

function restoreContactDraft() {
  const form = document.querySelector("main form");
  if (!form) return;

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.draft);
    if (raw) {
      const draft = JSON.parse(raw);
      if (draft.name) document.getElementById("customer-name").value = draft.name;
      if (draft.email) document.getElementById("customer-email").value = draft.email;
      if (draft.pickupDate) document.getElementById("pickup-date").value = draft.pickupDate;
      if (draft.requestType) document.getElementById("request-type").value = draft.requestType;
      if (draft.allergyNotes) document.getElementById("allergy-notes").value = draft.allergyNotes;
      if (draft.itemDetails) {
        document.getElementById("item-details").value = draft.itemDetails;
      }
    }
  } catch (err) {
    // Ignore malformed storage data
  }

  const selected = getSelectedMenuObjects();
  const detailsEl = document.getElementById("item-details");
  const typeEl = document.getElementById("request-type");
  if (selected.length > 0 && detailsEl && !detailsEl.value.trim()) {
    const names = selected.map(function (i) { return i.name; }).join(", ");
    detailsEl.value = "Saved pre-order items: " + names;
    if (typeEl && !typeEl.value) {
      typeEl.value = "pre-order";
    }
  }
}

function initContactValidation() {
  const form = document.querySelector("main form");
  if (!form) return;

  form.setAttribute("novalidate", "novalidate");
  restoreContactDraft();

  const fields = ["customer-name", "customer-email", "pickup-date", "request-type", "item-details", "allergy-notes"];
  fields.forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", saveContactDraft);
    el.addEventListener("change", saveContactDraft);
  });

  const statusBox = document.getElementById("form-status");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const ok = validateContactForm();
    if (!ok) {
      if (statusBox) {
        statusBox.textContent = "Please fix the highlighted fields above before submitting.";
        statusBox.className = "form-status is-error";
      }
      return;
    }

    saveContactDraft();
    if (statusBox) {
      statusBox.textContent = "Request validated and saved locally! Your details are ready for North Star Bakery.";
      statusBox.className = "form-status is-success";
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  loadWishlist();
  initWishlistFeature();
  initContactValidation();
});
