function trimText(value) {
  return String(value || '').trim();
}

function normalizeIngredients(items) {
  return (items || [])
    .map((item = {}) => ({
      name: trimText(item.name),
      amount: trimText(item.amount)
    }))
    .filter((item) => item.name);
}

function normalizeSteps(items) {
  return (items || []).map(trimText).filter(Boolean);
}

function buildBasePayload(formValue = {}) {
  return {
    name: trimText(formValue.name),
    englishName: trimText(formValue.englishName),
    categoryId: formValue.categoryId || '',
    categoryName: formValue.categoryName || '',
    isFineDining: Boolean(formValue.isFineDining),
    coverImageUrl: formValue.coverImageUrl || '',
    ingredients: normalizeIngredients(formValue.ingredients),
    steps: normalizeSteps(formValue.steps),
    tips: trimText(formValue.tips)
  };
}

function buildCreateRecipePayload(formValue, userId, now = new Date()) {
  return {
    userId,
    ...buildBasePayload(formValue),
    status: 'active',
    createTime: now,
    updateTime: now
  };
}

function buildUpdateRecipePayload(formValue, now = new Date()) {
  return {
    ...buildBasePayload(formValue),
    updateTime: now
  };
}

function buildSoftDeletePayload(now = new Date()) {
  return {
    status: 'deleted',
    updateTime: now
  };
}

module.exports = {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
};
