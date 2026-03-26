const { getUserId } = require('./auth');
const {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
} = require('../utils/recipe-payload');

function getRecipesCollection() {
  const db = wx.cloud.database();
  return db.collection('recipes');
}

async function getActiveRecipeRecord(recipes, recipeId, userId) {
  const { data } = await recipes.where({ _id: recipeId, userId, status: 'active' }).get();
  const recipe = data[0] || null;

  if (!recipe) {
    throw new Error('Recipe not found or already deleted');
  }

  return recipe;
}

async function listRecipes({ categoryId = '', fineOnly = false } = {}) {
  const userId = await getUserId();
  const recipes = getRecipesCollection();
  const query = { userId, status: 'active' };

  if (categoryId) {
    query.categoryId = categoryId;
  }

  if (fineOnly) {
    query.isFineDining = true;
  }

  const { data } = await recipes.where(query).orderBy('updateTime', 'desc').get();
  return data;
}

async function getRecipe(recipeId) {
  const userId = await getUserId();
  const recipes = getRecipesCollection();
  const { data } = await recipes.where({ _id: recipeId, userId, status: 'active' }).get();
  return data[0] || null;
}

async function saveRecipe(formValue, recipeId = '') {
  const userId = await getUserId();
  const recipes = getRecipesCollection();

  if (!recipeId) {
    const payload = buildCreateRecipePayload(formValue, userId);
    const { _id } = await recipes.add({ data: payload });
    return { _id, ...payload };
  }

  const recipe = await getActiveRecipeRecord(recipes, recipeId, userId);
  const payload = buildUpdateRecipePayload(formValue);
  await recipes.doc(recipe._id).update({ data: payload });
  return { _id: recipe._id, ...payload };
}

async function softDeleteRecipe(recipeId) {
  const userId = await getUserId();
  const recipes = getRecipesCollection();
  const recipe = await getActiveRecipeRecord(recipes, recipeId, userId);

  await recipes.doc(recipe._id).update({
    data: buildSoftDeletePayload()
  });
}

module.exports = {
  listRecipes,
  getRecipe,
  saveRecipe,
  softDeleteRecipe
};

