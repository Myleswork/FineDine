function buildCategoryTabs(categories = []) {
  return [{ id: '', name: '全部' }].concat(
    categories.map((item) => ({
      id: item._id,
      name: item.name
    }))
  );
}

function buildRecipeCard(recipe = {}) {
  return {
    id: recipe._id,
    title: recipe.name || '',
    subtitle: recipe.englishName || '',
    categoryName: recipe.categoryName || '',
    coverImageUrl: recipe.coverImageUrl || '',
    isFineDining: Boolean(recipe.isFineDining)
  };
}

module.exports = {
  buildCategoryTabs,
  buildRecipeCard
};
