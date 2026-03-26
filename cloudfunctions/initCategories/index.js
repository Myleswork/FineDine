const cloud = require('wx-server-sdk');
const { DEFAULT_CATEGORIES } = require('../../utils/default-categories');
const { buildCategoryDocs } = require('../../utils/category-docs');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const db = cloud.database();
  const { OPENID } = cloud.getWXContext();
  const categories = db.collection('categories');

  const { data: existing } = await categories.where({ userId: OPENID }).get();
  if (existing.length) {
    return { created: 0 };
  }

  const docs = buildCategoryDocs(OPENID, DEFAULT_CATEGORIES);
  await Promise.all(docs.map((doc) => categories.add({ data: doc })));

  return { created: docs.length };
};
