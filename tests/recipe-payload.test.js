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

test('buildUpdateRecipePayload normalizes fields and only sets update metadata', () => {
  const payload = buildUpdateRecipePayload({
    name: '  油封鸭  ',
    englishName: '  Duck Confit ',
    categoryId: 'c2',
    categoryName: 'Main',
    isFineDining: 1,
    coverImageUrl: 'cloud://duck',
    ingredients: [
      { name: ' 鸭腿 ', amount: ' 2只 ' },
      { name: '   ', amount: '  ' }
    ],
    steps: [' 腌制过夜 ', '', ' 慢煮 '],
    tips: '  保持低温  '
  }, new Date('2026-03-26T01:02:03.000Z'));

  assert.deepEqual(payload, {
    name: '油封鸭',
    englishName: 'Duck Confit',
    categoryId: 'c2',
    categoryName: 'Main',
    isFineDining: true,
    coverImageUrl: 'cloud://duck',
    ingredients: [{ name: '鸭腿', amount: '2只' }],
    steps: ['腌制过夜', '慢煮'],
    tips: '保持低温',
    updateTime: new Date('2026-03-26T01:02:03.000Z')
  });

  assert.equal(Object.hasOwn(payload, 'userId'), false);
  assert.equal(Object.hasOwn(payload, 'status'), false);
  assert.equal(Object.hasOwn(payload, 'createTime'), false);
});

test('buildSoftDeletePayload only marks the recipe as deleted', () => {
  const payload = buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z'));

  assert.deepEqual(payload, {
    status: 'deleted',
    updateTime: new Date('2026-03-26T00:00:00.000Z')
  });
});
