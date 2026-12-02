// North Star Bakery
// Touchstone 5: Refined Interactivity and Client-Side Data

"use strict";

// Bakery product data

const bakeryProducts = [
  { id: "sourdough", name: "Classic Sourdough Loaf", category: "breads" },
  { id: "baguette", name: "French Baguette", category: "breads" },
  { id: "wheat", name: "Whole Wheat Loaf", category: "breads" },
  { id: "signature", name: "Signature Artisan Loaf", category: "breads" },
  { id: "butter-croissant", name: "Butter Croissant", category: "pastries" },
  { id: "chocolate-croissant", name: "Chocolate Croissant", category: "pastries" },
  { id: "muffin", name: "Blueberry Muffin", category: "pastries" },
  { id: "cinnamon-roll", name: "Cinnamon Roll", category: "pastries" },
  { id: "cookie", name: "Chocolate Chip Cookie", category: "pastries" },
  { id: "cupcake", name: "Specialty Cupcake", category: "cakes" },
  { id: "chocolate-cake", name: "Slice of Chocolate Cake", category: "cakes" },
  { id: "celebration-cake", name: "Six-Inch Celebration Cake", category: "cakes" },
  { id: "specialty-cake", name: "Eight-Inch Specialty Cake", category: "cakes" },
  { id: "custom-cake", name: "Custom Celebration Cake", category: "cakes" }
];

// Product categories

const bakeryCategories = [
  { id: "all", name: "All Products" },
  { id: "breads", name: "Artisan Breads" },
  { id: "pastries", name: "Fresh Pastries" },
  { id: "cakes", name: "Cakes and Special Orders" }
];

// Browser storage keys

const storageKeys = {
  favorites: "northStarFavorites",
  category: "northStarCategory"
};

let favorites = [];
let preferredCategory = "all";

// Retrieve saved customer preferences

function loadPreferences() {
  try {
    const savedFavorites = JSON.parse(
      localStorage.getItem(storageKeys.favorites)
    );

    if (Array.isArray(savedFavorites)) {
      favorites = savedFavorites.filter(id =>
        bakeryProducts.some(product => product.id === id)
      );
    }

    const savedCategory = localStorage.getItem(
      storageKeys.category
    );

    if (bakeryCategories.some(category =>
      category.id === savedCategory
    )) {
      preferredCategory = savedCategory;
    }
  } catch (error) {
    console.warn("Saved preferences could not be loaded.");
  }
}

// Save customer preferences

function savePreferences() {
  try {
    localStorage.setItem(
      storageKeys.favorites,
      JSON.stringify(favorites)
    );

    localStorage.setItem(
      storageKeys.category,
      preferredCategory
    );
  } catch (error) {
    console.warn("Preferences could not be saved.");
  }
}

// Add or remove a favorite product

function toggleFavorite(productId) {
  if (!bakeryProducts.some(product =>
    product.id === productId
  )) {
    return;
  }

  if (favorites.includes(productId)) {
    favorites = favorites.filter(id => id !== productId);
  } else {
    favorites.push(productId);
  }

  savePreferences();
  updateFavorites();
}

// Display the current favorites list

function updateFavorites() {
  const favoritesList = document.getElementById("favorites-list");
  const favoritesCount = document.getElementById("favorites-count");

  if (!favoritesList || !favoritesCount) {
    return;
  }

  favoritesList.textContent = "";
  favoritesCount.textContent =
    favorites.length + (favorites.length === 1 ? " saved favorite" : " saved favorites");

  const clearButton = document.getElementById("clear-favorites");
  if (clearButton) clearButton.disabled = favorites.length === 0;

  if (favorites.length === 0) {
    const message = document.createElement("li");
    message.textContent = "You have not selected any favorites yet.";
    favoritesList.appendChild(message);
  } else {
    favorites.forEach(id => {
      const product = bakeryProducts.find(item => item.id === id);

      if (product) {
        const listItem = document.createElement("li");
        listItem.textContent = product.name + " ";
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-saved-favorite";
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", "Remove favorite: " + product.name);
        removeButton.addEventListener("click", () => {
          toggleFavorite(id);
          const next = favoritesList.querySelector("button") ||
            document.getElementById("category-preference");
          if (next) next.focus();
        });
        listItem.appendChild(removeButton);
        favoritesList.appendChild(listItem);
      }
    });
  }

  document.querySelectorAll(".favorite-btn").forEach(button => {
    const isFavorite = favorites.includes(button.dataset.product);
    const product = bakeryProducts.find(item =>
      item.id === button.dataset.product
    );

    button.textContent = isFavorite
      ? "Remove Favorite"
      : "Add to Favorites";

    button.classList.toggle("is-favorite", isFavorite);
    button.setAttribute("aria-pressed", String(isFavorite));

    if (product) {
      button.setAttribute(
        "aria-label",
        button.textContent + ": " + product.name
      );
    }
  });
}

// Display the selected product category

function updateCategory() {
  document.querySelectorAll("[data-category]").forEach(section => {
    section.hidden =
      preferredCategory !== "all" &&
      section.dataset.category !== preferredCategory;
  });

  const categorySelect = document.getElementById("category-preference");

  if (categorySelect) {
    categorySelect.value = preferredCategory;
    let status = document.getElementById("category-status");
    if (!status) {
      status = document.createElement("p");
      status.id = "category-status";
      status.setAttribute("role", "status");
      categorySelect.insertAdjacentElement("afterend", status);
    }
    const category = bakeryCategories.find(item => item.id === preferredCategory);
    const count = bakeryProducts.filter(item =>
      preferredCategory === "all" || item.category === preferredCategory
    ).length;
    status.textContent = "Showing " + count + " products — " + category.name + ".";
  }
}

// Initialize the products page

function initializeProducts() {
  const favoritesList = document.getElementById("favorites-list");

  if (!favoritesList) {
    return;
  }

  loadPreferences();

  document.querySelectorAll(".favorite-btn").forEach(button => {
    button.addEventListener("click", () => {
      toggleFavorite(button.dataset.product);
    });
  });

  const categorySelect = document.getElementById("category-preference");

  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      preferredCategory = categorySelect.value;
      savePreferences();
      updateCategory();
    });
  }

  const clearButton = document.getElementById("clear-favorites");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      favorites = [];
      savePreferences();
      updateFavorites();
      if (categorySelect) categorySelect.focus();
    });
  }

  updateFavorites();
  updateCategory();
}

// Contact form validation

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");

  if (field && error) {
    error.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.classList.add("invalid-field");
  }
}

function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");

  if (field && error) {
    error.textContent = "";
    field.removeAttribute("aria-invalid");
    field.classList.remove("invalid-field");
  }
}

// Validate required contact form fields

function validateForm() {
  const name = document.getElementById("full-name");
  const email = document.getElementById("email");
  const requestType = document.getElementById("request-type");
  const itemDetails = document.getElementById("item-details");

  const requiredFields = [
    "full-name",
    "email",
    "request-type",
    "item-details"
  ];

  requiredFields.forEach(clearError);

  let isValid = true;

  if (name.value.trim().length < 2) {
    showError(
      "full-name",
      "Please enter your full name using at least 2 characters."
    );
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.value.trim())) {
    showError(
      "email",
      "Please enter a valid email address."
    );
    isValid = false;
  }

  if (requestType.value === "") {
    showError(
      "request-type",
      "Please select a request type."
    );
    isValid = false;
  }

  if (itemDetails.value.trim().length < 10) {
    showError(
      "item-details",
      "Please provide at least 10 characters describing your request."
    );
    isValid = false;
  }

  return isValid;
}

// Initialize the contact form

function initializeContactForm() {
  const form = document.getElementById("contact-form");

  if (!form) {
    return;
  }

  const status = document.getElementById("form-status");

  // Allow JavaScript to provide custom validation feedback.
  form.noValidate = true;

  form.addEventListener("submit", event => {
    event.preventDefault();

    status.textContent = "";
    status.classList.remove("success-message");

    if (validateForm()) {
      status.textContent =
        "Thank you! Your request passed validation. " +
        "This demonstration does not send an actual request.";

      status.classList.add("success-message");
    } else {
      status.textContent =
        "Please correct the highlighted fields and try again.";

      const firstInvalid = form.querySelector(
        '[aria-invalid="true"]'
      );

      if (firstInvalid) {
        firstInvalid.focus();
      }
    }
  });

  form.querySelectorAll("input, select, textarea").forEach(field => {
    field.addEventListener("input", () => {
      clearError(field.id);
      status.textContent = "";
      status.classList.remove("success-message");
    });
  });

  form.addEventListener("reset", () => {
    const requiredFields = [
      "full-name",
      "email",
      "request-type",
      "item-details"
    ];

    requiredFields.forEach(clearError);
    status.textContent = "";
    status.classList.remove("success-message");
  });
}

// Run the appropriate functions when the page is ready

document.addEventListener("DOMContentLoaded", () => {
  initializeProducts();
  initializeContactForm();
});
