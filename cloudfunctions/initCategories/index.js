const cloud = require('wx-server-sdk');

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

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const db = cloud.database();
  const { OPENID } = cloud.getWXContext();
  const categories = db.collection('categories');

  const { data: existing } = await categories.where({ userId: OPENID }).get();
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
