const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCategoryTabs } = require('../utils/recipe-presenters');
const { validateRecipeForm, createEmptyRecipeForm } = require('../utils/recipe-form');
const { buildSoftDeletePayload } = require('../utils/recipe-payload');
const { buildMenuSections } = require('../utils/menu-layout');

// CLI regression record for Task 7:
// Command: npm test
// Result: 12 tests passed, 0 failed.
// Scope: node:test regression only; manual DevTools acceptance remains pending.
// Manual DevTools acceptance still required after CLI regression:
// 1. Add/edit page: add/remove rows, upload cover, save and verify return flow.
// 2. Detail page: edit a recipe and verify returning reloads latest data.
// 3. Index/menu pages: pull down to refresh and confirm lists reload.
// 4. Menu page: export poster to album in WeChat DevTools with permission prompts.

test('regression bundle checks the core MVP helpers together', () => {
  assert.equal(buildCategoryTabs([{ _id: 'c1', name: 'Starter' }]).length, 2);
  assert.equal(validateRecipeForm(createEmptyRecipeForm()).valid, false);
  assert.equal(buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z')).status, 'deleted');
  assert.equal(buildMenuSections([{ categoryName: 'Main', name: '鸭胸', englishName: '' }]).length, 1);
});
