const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
} = require('../utils/recipe-payload');

test('buildCreateRecipePayload trims fields and removes empty ingredient rows', () => {
  const payload = buildCreateRecipePayload({
    name: '  法式洋葱汤  ',
    englishName: '  French Onion Soup ',
    categoryId: 'c1',
    categoryName: 'Starter',
    isFineDining: true,
    coverImageUrl: 'cloud://cover',
    ingredients: [
      { name: '洋葱', amount: '2个' },
      { name: '   ', amount: '' }
    ],
    steps: [' 炒洋葱 ', '  '],
    tips: '  洋葱要慢炒  '
  }, 'openid-123', new Date('2026-03-26T00:00:00.000Z'));

  assert.deepEqual(payload, {
    userId: 'openid-123',
    name: '法式洋葱汤',
    englishName: 'French Onion Soup',
    categoryId: 'c1',
    categoryName: 'Starter',
    isFineDining: true,
    coverImageUrl: 'cloud://cover',
    ingredients: [{ name: '洋葱', amount: '2个' }],
    steps: ['炒洋葱'],
    tips: '洋葱要慢炒',
    status: 'active',
    createTime: new Date('2026-03-26T00:00:00.000Z'),
    updateTime: new Date('2026-03-26T00:00:00.000Z')
  });
});

test('buildSoftDeletePayload only marks the recipe as deleted', () => {
  const payload = buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z'));

  assert.deepEqual(payload, {
    status: 'deleted',
    updateTime: new Date('2026-03-26T00:00:00.000Z')
  });
});
