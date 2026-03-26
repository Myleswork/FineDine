const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_CATEGORIES } = require('../utils/default-categories');
const { buildCategoryDocs } = require('../utils/category-docs');

test('buildCategoryDocs shapes cloud documents for the current user', () => {
  const docs = buildCategoryDocs('openid-123', DEFAULT_CATEGORIES, new Date('2026-03-26T00:00:00.000Z'));

  assert.equal(docs.length, 5);
  assert.deepEqual(docs[0], {
    key: 'starter',
    name: 'Starter',
    userId: 'openid-123',
    isSystem: true,
    sortOrder: 10,
    createTime: new Date('2026-03-26T00:00:00.000Z')
  });
});
