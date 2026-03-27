const test = require('node:test');
const assert = require('node:assert/strict');
const { buildMenuSections, assertPosterFits } = require('../utils/menu-layout');

test('buildMenuSections groups fine-dining recipes by category and drops empty groups', () => {
  const sections = buildMenuSections([
    { categoryName: 'Starter', name: '生蚝', englishName: 'Oyster' },
    { categoryName: 'Main', name: '鸭胸', englishName: 'Duck Breast' },
    { categoryName: 'Main', name: '和牛牛排', englishName: '' }
  ]);

  assert.deepEqual(sections, [
    {
      categoryName: 'Starter',
      items: [{ name: '生蚝', englishName: 'Oyster' }]
    },
    {
      categoryName: 'Main',
      items: [
        { name: '鸭胸', englishName: 'Duck Breast' },
        { name: '和牛牛排', englishName: '' }
      ]
    }
  ]);
});

test('assertPosterFits rejects layouts that exceed the height limit', () => {
  assert.throws(
    () => assertPosterFits(new Array(20).fill({ categoryName: 'Main', items: [{ name: '菜', englishName: '' }] }), 900),
    /已选菜品过多/
  );
});
