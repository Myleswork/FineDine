const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_CATEGORIES } = require('../utils/default-categories');

test('DEFAULT_CATEGORIES keeps the system category order and labels', () => {
  assert.deepEqual(
    DEFAULT_CATEGORIES.map((item) => ({ key: item.key, name: item.name, isSystem: item.isSystem })),
    [
      { key: 'starter', name: 'Starter', isSystem: true },
      { key: 'small-plate', name: 'Small Plate', isSystem: true },
      { key: 'main', name: 'Main', isSystem: true },
      { key: 'dessert', name: 'Dessert', isSystem: true },
      { key: 'drink', name: 'Drink', isSystem: true }
    ]
  );
});
