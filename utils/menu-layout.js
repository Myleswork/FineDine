function buildMenuSections(recipes = []) {
  const bucket = new Map();

  recipes.forEach((recipe) => {
    if (!recipe || !recipe.categoryName || !recipe.name) {
      return;
    }

    if (!bucket.has(recipe.categoryName)) {
      bucket.set(recipe.categoryName, []);
    }

    bucket.get(recipe.categoryName).push({
      name: recipe.name,
      englishName: recipe.englishName || ''
    });
  });

  return Array.from(bucket.entries())
    .map(([categoryName, items]) => ({
      categoryName,
      items
    }))
    .filter((section) => section.items.length > 0);
}

function estimatePosterHeight(sections = []) {
  return 220 + sections.reduce((sum, section) => sum + 80 + section.items.length * 92, 0);
}

function assertPosterFits(sections, maxHeight = 1200) {
  if (estimatePosterHeight(sections) > maxHeight) {
    throw new Error('已选菜品过多，请减少后再生成');
  }
}

module.exports = {
  buildMenuSections,
  estimatePosterHeight,
  assertPosterFits
};
