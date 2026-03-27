const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
} = require('../utils/recipe-form');

test('recipe form helpers keep at least one ingredient and one step row', () => {
  let form = createEmptyRecipeForm();
  form = removeIngredient(form, 0);
  form = removeStep(form, 0);

  assert.equal(form.ingredients.length, 1);
  assert.equal(form.steps.length, 1);

  form = addIngredient(form);
  form = addStep(form);

  assert.equal(form.ingredients.length, 2);
  assert.equal(form.steps.length, 2);
});

test('validateRecipeForm enforces required recipe fields', () => {
  const result = validateRecipeForm(createEmptyRecipeForm());
  assert.deepEqual(result, {
    valid: false,
    message: '请先填写菜名、分类、至少一项食材和至少一步做法'
  });
});
