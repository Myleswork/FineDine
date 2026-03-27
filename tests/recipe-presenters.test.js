const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCategoryTabs, buildRecipeCard } = require('../utils/recipe-presenters');

test('buildCategoryTabs prepends an all tab before the category list', () => {
  const tabs = buildCategoryTabs([
    { _id: 'c1', name: 'Starter' },
    { _id: 'c2', name: 'Main' }
  ]);

  assert.deepEqual(tabs, [
    { id: '', name: '全部' },
    { id: 'c1', name: 'Starter' },
    { id: 'c2', name: 'Main' }
  ]);
});

test('buildRecipeCard falls back correctly when englishName is missing', () => {
  assert.deepEqual(
    buildRecipeCard({
      _id: 'r1',
      name: '油封鸭',
      englishName: '',
      categoryName: 'Main',
      coverImageUrl: '',
      isFineDining: false
    }),
    {
      id: 'r1',
      title: '油封鸭',
      subtitle: '',
      categoryName: 'Main',
      coverImageUrl: '',
      isFineDining: false
    }
  );
});
