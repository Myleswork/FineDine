function createEmptyRecipeForm() {
  return {
    name: '',
    englishName: '',
    categoryId: '',
    categoryName: '',
    isFineDining: false,
    coverImageUrl: '',
    ingredients: [{ name: '', amount: '' }],
    steps: [''],
    tips: ''
  };
}

function addIngredient(form) {
  return {
    ...form,
    ingredients: [...(form.ingredients || []), { name: '', amount: '' }]
  };
}

function removeIngredient(form, index) {
  const next = (form.ingredients || []).filter((_, itemIndex) => itemIndex !== index);
  return {
    ...form,
    ingredients: next.length ? next : [{ name: '', amount: '' }]
  };
}

function addStep(form) {
  return {
    ...form,
    steps: [...(form.steps || []), '']
  };
}

function removeStep(form, index) {
  const next = (form.steps || []).filter((_, itemIndex) => itemIndex !== index);
  return {
    ...form,
    steps: next.length ? next : ['']
  };
}

function validateRecipeForm(form = {}) {
  const hasIngredient = (form.ingredients || []).some((item = {}) => String(item.name || '').trim());
  const hasStep = (form.steps || []).some((item) => String(item || '').trim());
  const valid = Boolean(String(form.name || '').trim() && form.categoryId && hasIngredient && hasStep);

  return valid
    ? { valid: true, message: '' }
    : { valid: false, message: '请先填写菜名、分类、至少一项食材和至少一步做法' };
}

module.exports = {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
};
