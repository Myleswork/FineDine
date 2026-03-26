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

  const payload = buildUpdateRecipePayload(formValue);
  await recipes.doc(recipeId).update({ data: payload });
  return { _id: recipeId, ...payload };
}

async function softDeleteRecipe(recipeId) {
  const recipes = getRecipesCollection();
  await recipes.doc(recipeId).update({
    data: buildSoftDeletePayload()
  });
}

module.exports = {
  listRecipes,
  getRecipe,
  saveRecipe,
  softDeleteRecipe
};
