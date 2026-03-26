const { getUserId } = require('./auth');

function getCategoriesCollection() {
  const db = wx.cloud.database();
  return db.collection('categories');
}

async function ensureDefaultCategories() {
  await wx.cloud.callFunction({ name: 'initCategories' });
}

async function listCategories() {
  const userId = await getUserId();
  const categories = getCategoriesCollection();
  const { data } = await categories
    .where({ userId })
    .orderBy('sortOrder', 'asc')
    .get();

  return data;
}

async function createCategory(name) {
  const userId = await getUserId();
  const categories = getCategoriesCollection();
  const trimmed = name.trim();

  if (!trimmed) {
    throw new Error('Category name is required');
  }

  const { total } = await categories.where({ userId }).count();
  const payload = {
    userId,
    key: `${trimmed.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
    name: trimmed,
    isSystem: false,
    sortOrder: 100 + total,
    createTime: new Date()
  };

  const { _id } = await categories.add({ data: payload });
  return { _id, ...payload };
}

module.exports = {
  ensureDefaultCategories,
  listCategories,
  createCategory
};
