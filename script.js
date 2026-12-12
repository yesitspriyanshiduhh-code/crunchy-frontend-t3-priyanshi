const recipeList = document.querySelector("#recipe-list");
const favoritesList = document.querySelector("#favorites-list");
const statusMessage = document.querySelector("#status-message");
const favoritesMessage = document.querySelector("#favorites-message");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const clearSearchButton = document.querySelector("#clear-search");
const contactForm = document.querySelector("#contact-form");
const formResult = document.querySelector("#form-result");

const favoritesKey = "pink-bakery-favorites";
let allRecipes = [];
let savedIds = loadSavedIds();

function loadSavedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return Array.isArray(saved) ? saved.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}

function createRecipeCard(recipe) {
  const item = document.createElement("li");
  const article = document.createElement("article");
  article.className = "recipe-card";

  const image = document.createElement("img");
  image.alt = `Photo of ${recipe.name || "recipe"}`;
  image.loading = "lazy";

  try {
    const imageUrl = new URL(recipe.image);
    if (imageUrl.protocol === "https:") {
      image.src = imageUrl.href;
    }
  } catch {
    // The card still works if the recipe has no valid image URL.
  }

  const content = document.createElement("div");
  content.className = "recipe-card-content";

  const title = document.createElement("h3");
  title.textContent = recipe.name || "Untitled recipe";

  const details = document.createElement("p");
  details.textContent =
    `${recipe.cuisine || "Recipe"} · ${recipe.difficulty || "Difficulty not listed"} · ` +
    `${recipe.prepTimeMinutes ?? "?"} minutes prep`;

  const ingredients = document.createElement("p");
  ingredients.textContent = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.slice(0, 3).join(", ")
    : "Ingredients are not listed.";

  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "favorite-button";
  favoriteButton.dataset.recipeId = String(recipe.id);

  const isSaved = savedIds.includes(recipe.id);
  favoriteButton.textContent = isSaved ? "Remove favorite" : "Save favorite";
  favoriteButton.setAttribute("aria-pressed", String(isSaved));

  content.append(title, details, ingredients, favoriteButton);
  article.append(image, content);
  item.append(article);

  return item;
}

function renderRecipes() {
  recipeList.replaceChildren();

  const searchTerm = searchInput.value.trim().toLowerCase();
  const matchingRecipes = allRecipes.filter((recipe) =>
    recipe.name.toLowerCase().includes(searchTerm)
  );

  if (allRecipes.length === 0) {
    statusMessage.textContent = "The API returned no recipes.";
    return;
  }

  if (matchingRecipes.length === 0) {
    statusMessage.textContent = "No recipes match your search. Try another name.";
    return;
  }

  statusMessage.textContent = `Showing ${matchingRecipes.length} recipes.`;

  matchingRecipes.forEach((recipe) => {
    recipeList.append(createRecipeCard(recipe));
  });
}

function renderFavorites() {
  favoritesList.replaceChildren();

  if (allRecipes.length === 0) {
    favoritesMessage.textContent = "Favorites will appear after recipes load.";
    return;
  }

  const savedRecipes = allRecipes.filter((recipe) =>
    savedIds.includes(recipe.id)
  );

  if (savedRecipes.length === 0) {
    favoritesMessage.textContent = "No favorites saved yet.";
    return;
  }

  favoritesMessage.textContent = `${savedRecipes.length} saved favorite(s).`;

  savedRecipes.forEach((recipe) => {
    favoritesList.append(createRecipeCard(recipe));
  });
}

function toggleFavorite(event) {
  const button = event.target.closest("button[data-recipe-id]");

  if (!button) {
    return;
  }

  const recipeId = Number(button.dataset.recipeId);

  if (savedIds.includes(recipeId)) {
    savedIds = savedIds.filter((id) => id !== recipeId);
  } else {
    savedIds.push(recipeId);
  }

  try {
    localStorage.setItem(favoritesKey, JSON.stringify(savedIds));
  } catch {
    favoritesMessage.textContent = "Your browser could not save favorites.";
  }

  renderRecipes();
  renderFavorites();
}

async function loadRecipes() {
  statusMessage.textContent = "Loading recipes…";
  recipeList.replaceChildren();

  try {
    const response = await fetch("https://dummyjson.com/recipes?limit=30");

    if (!response.ok) {
      throw new Error("The recipe request failed.");
    }

    const data = await response.json();

    if (!Array.isArray(data.recipes)) {
      throw new Error("The response did not contain a recipe list.");
    }

    allRecipes = data.recipes;
    renderRecipes();
    renderFavorites();
  } catch {
    statusMessage.textContent =
      "We couldn’t load recipes. Check your connection and try again.";
    favoritesMessage.textContent = "Favorites are unavailable until recipes load.";
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderRecipes();
});

searchInput.addEventListener("input", renderRecipes);

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  renderRecipes();
  searchInput.focus();
});

recipeList.addEventListener("click", toggleFavorite);
favoritesList.addEventListener("click", toggleFavorite);

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameInput = document.querySelector("#name");
  const emailInput = document.querySelector("#email");
  const messageInput = document.querySelector("#message");

  const nameError = document.querySelector("#name-error");
  const emailError = document.querySelector("#email-error");
  const messageError = document.querySelector("#message-error");

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  nameError.textContent = name.length < 2
    ? "Please enter your name (at least 2 characters)."
    : "";
  emailError.textContent = !validEmail
    ? "Please enter a valid email address."
    : "";
  messageError.textContent = message.length < 10
    ? "Please enter a message of at least 10 characters."
    : "";

  nameInput.setAttribute("aria-invalid", String(name.length < 2));
  emailInput.setAttribute("aria-invalid", String(!validEmail));
  messageInput.setAttribute("aria-invalid", String(message.length < 10));

  const formIsValid =
    name.length >= 2 &&
    validEmail &&
    message.length >= 10;

  if (!formIsValid) {
    formResult.textContent = "Please fix the messages above.";
    return;
  }

  formResult.textContent =
    "Your details passed validation. This demo form does not send messages.";
  contactForm.reset();

  nameInput.removeAttribute("aria-invalid");
  emailInput.removeAttribute("aria-invalid");
  messageInput.removeAttribute("aria-invalid");
});

loadRecipes();
