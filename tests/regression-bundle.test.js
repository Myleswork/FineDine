const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCategoryTabs } = require('../utils/recipe-presenters');
const { validateRecipeForm, createEmptyRecipeForm } = require('../utils/recipe-form');
const { buildSoftDeletePayload } = require('../utils/recipe-payload');
const { buildMenuSections } = require('../utils/menu-layout');

test('regression bundle checks the core MVP helpers together', () => {
  assert.equal(buildCategoryTabs([{ _id: 'c1', name: 'Starter' }]).length, 2);
  assert.equal(validateRecipeForm(createEmptyRecipeForm()).valid, false);
  assert.equal(buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z')).status, 'deleted');
  assert.equal(buildMenuSections([{ categoryName: 'Main', name: '鸭胸', englishName: '' }]).length, 1);
});
