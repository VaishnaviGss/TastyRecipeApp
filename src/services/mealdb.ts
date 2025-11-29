import axios from "axios";

const API_BASE = "https://www.themealdb.com/api/json/v1/1";

export const mealdb = {
  categories: async () => (await axios.get(`${API_BASE}/categories.php`)).data,
  search: async (query: string) =>
    (await axios.get(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`))
      .data,
  filterByCategory: async (category: string) =>
    (
      await axios.get(
        `${API_BASE}/filter.php?c=${encodeURIComponent(category)}`
      )
    ).data,
  lookup: async (id: string) =>
    (await axios.get(`${API_BASE}/lookup.php?i=${encodeURIComponent(id)}`))
      .data,
  random: async () => (await axios.get(`${API_BASE}/random.php`)).data,
};

export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

export interface MealDetails extends MealSummary {
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strYoutube?: string;
}
