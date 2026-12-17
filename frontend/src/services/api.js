import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const getRecommendations = async (userId, ingredients, topK = 10, searchQuery = '', fridgeIngredients = []) => {
  try {
    const response = await api.post('/recommend/', {
      user_id: userId,
      ingredients: ingredients,
      top_k: topK,
      search_query: searchQuery,
      fridge_ingredients: fridgeIngredients
    });
    return response.data.recommendations;
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return [];
  }
};

export const getIngredients = async () => {
  try {
    const response = await api.get('/ingredients');
    return response.data.ingredients;
  } catch (error) {
    console.error('Error fetching ingredients:', error);
    return [];
  }
};

export const submitFeedback = async (userId, recipeId, liked) => {
  try {
    const endpoint = liked ? '/feedback/like/' : '/feedback/dislike/';
    const response = await api.post(endpoint, {
      user_id: userId,
      recipe_id: recipeId,
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting feedback:', error);
    return null;
  }
};

export const updatePreferences = async (userId, diet, halalOnly, allergies, favorites, dislikes) => {
  try {
    const response = await api.post('/user/preferences/', {
      user_id: userId,
      diet: diet,
      halal_only: halalOnly,
      allergies: allergies,
      favorite_ingredients: favorites,
      disliked_ingredients: dislikes,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating preferences:', error);
    return null;
  }
};

export const getRecipeDetail = async (recipeId, userId = 1) => {
  try {
    const response = await api.get(`/recipes/${recipeId}`, {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching recipe detail:', error);
    return null;
  }
};

