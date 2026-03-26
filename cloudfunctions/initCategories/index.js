const cloud = require('wx-server-sdk');

const CATEGORY_PAGE_SIZE = 20;
// Keep these local and aligned with /utils so the cloud function stays self-contained at deployment time.
const DEFAULT_CATEGORIES = [
  { key: 'starter', name: 'Starter', isSystem: true, sortOrder: 10 },
  { key: 'small-plate', name: 'Small Plate', isSystem: true, sortOrder: 20 },
  { key: 'main', name: 'Main', isSystem: true, sortOrder: 30 },
  { key: 'dessert', name: 'Dessert', isSystem: true, sortOrder: 40 },
  { key: 'drink', name: 'Drink', isSystem: true, sortOrder: 50 }
];

function buildCategoryDocs(userId, categories, createTime = new Date()) {
  return categories.map((item) => ({
    key: item.key,
    name: item.name,
    userId,
    isSystem: item.isSystem,
    sortOrder: item.sortOrder,
    createTime
  }));
}

function buildCategoryDocId(userId, key) {
  return `default_${userId}_${key}`;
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

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const db = cloud.database();
  const { OPENID } = cloud.getWXContext();
  const categories = db.collection('categories');

  const existing = await getAllCategoryPages(() => categories.where({ userId: OPENID }));
  const existingKeys = new Set(existing.map((item) => item.key));
  const missingDefaults = DEFAULT_CATEGORIES.filter((item) => !existingKeys.has(item.key));

  if (!missingDefaults.length) {
    return { created: 0 };
  }

  const docs = buildCategoryDocs(OPENID, missingDefaults);
  await Promise.all(
    docs.map((doc) => categories.doc(buildCategoryDocId(OPENID, doc.key)).set({ data: doc }))
  );

  return { created: docs.length };
};
