const { getUserId } = require('./auth');

const CATEGORY_PAGE_SIZE = 20;

function getCategoriesCollection() {
  const db = wx.cloud.database();
  return db.collection('categories');
}

async function getAllCategoryPages(buildQuery) {
  const { total } = await buildQuery().count();
  const requests = [];

  for (let offset = 0; offset < total; offset += CATEGORY_PAGE_SIZE) {
    requests.push(buildQuery().skip(offset).limit(CATEGORY_PAGE_SIZE).get());
  }

  const pages = await Promise.all(requests);
  return pages.flatMap(({ data }) => data);
}

async function ensureDefaultCategories() {
  await wx.cloud.callFunction({ name: 'initCategories' });
}

async function listCategories() {
  const userId = await getUserId();
  const categories = getCategoriesCollection();

  return getAllCategoryPages(() => categories.where({ userId }).orderBy('sortOrder', 'asc'));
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
