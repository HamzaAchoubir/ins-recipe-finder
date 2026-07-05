const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const mealsContainer = document.getElementById("meals");
const resultHeading = document.getElementById("result-heading");
const errorContainer = document.getElementById("error-container");
const mealDetails = document.getElementById("meal-details");
const mealDetailsContent = document.querySelector(".meal-details-content");
const backBtn = document.getElementById("back-btn");

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const SEARCH_URL = `${BASE_URL}search.php?s=`;
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`;

searchBtn.addEventListener("click", searchMeals);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchMeals();
});
mealsContainer.addEventListener("click", handleMealClick);
backBtn.addEventListener("click", () => mealDetails.classList.add("hidden"));

async function searchMeals() {
  const term = searchInput.value.trim();

  if (!term) {
    showError("Please enter a search term");
    return;
  }

  setLoadingState(term);

  try {
    const res = await fetch(`${SEARCH_URL}${term}`);
    const data = await res.json();

    if (!data.meals) {
      showError(`No recipes found for "${term}"`);
      return;
    }

    renderMeals(data.meals, term);
    searchInput.value = "";
  } catch {
    showError("Something went wrong. Please try again later.");
  }
}

function renderMeals(meals, term) {
  resultHeading.textContent = `Results for "${term}"`;
  errorContainer.classList.add("hidden");

  mealsContainer.innerHTML = meals
    .map(
      (meal) => `
      <div class="meal" data-id="${meal.idMeal}">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        <div class="meal-info">
          <h3 class="meal-title">${meal.strMeal}</h3>
          ${
            meal.strCategory
              ? `<div class="meal-category">${meal.strCategory}</div>`
              : ""
          }
        </div>
      </div>
    `
    )
    .join("");
}

async function handleMealClick(e) {
  const mealEl = e.target.closest(".meal");
  if (!mealEl) return;

  const id = mealEl.dataset.id;

  try {
    const res = await fetch(`${LOOKUP_URL}${id}`);
    const data = await res.json();

    const meal = data.meals?.[0];
    if (!meal) return;

    const ingredients = getIngredients(meal);

    mealDetailsContent.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-details-img">
      <h2 class="meal-details-title">${meal.strMeal}</h2>

      <div class="meal-details-category">
        <span>${meal.strCategory || "Uncategorized"}</span>
      </div>

      <div class="meal-details-instructions">
        <h3>Instructions</h3>
        <p>${meal.strInstructions}</p>
      </div>

      <div>
        <h3>Ingredients</h3>
        <ul class="ingredients-list">
          ${ingredients
            .map(
              (i) =>
                `<li><i class="fas fa-check-circle"></i> ${i.measure} ${i.ingredient}</li>`
            )
            .join("")}
        </ul>
      </div>

      ${
        meal.strYoutube
          ? `<a class="youtube-link" href="${meal.strYoutube}" target="_blank" rel="noopener">
              <i class="fab fa-youtube"></i> Watch Video
            </a>`
          : ""
      }
    `;

    mealDetails.classList.remove("hidden");
    mealDetails.scrollIntoView({ behavior: "smooth" });
  } catch {
    showError("Could not load recipe details");
  }
}

function getIngredients(meal) {
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient?.trim()) {
      ingredients.push({
        ingredient,
        measure: measure || ""
      });
    }
  }

  return ingredients;
}

function setLoadingState(term) {
  resultHeading.textContent = `Searching for "${term}"...`;
  mealsContainer.innerHTML = "";
  errorContainer.classList.add("hidden");
}

function showError(message) {
  resultHeading.textContent = "";
  errorContainer.textContent = message;
  errorContainer.classList.remove("hidden");
}