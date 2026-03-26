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

module.exports = {
  buildCategoryDocs
};
