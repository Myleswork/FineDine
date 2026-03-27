const { ensureDefaultCategories, listCategories } = require('../../services/categories');
const { listRecipes } = require('../../services/recipes');
const { buildCategoryTabs, buildRecipeCard } = require('../../utils/recipe-presenters');

Page({
  data: {
    loading: true,
    activeCategoryId: '',
    tabs: [],
    cards: []
  },

  async onShow() {
    this.setData({ loading: true });

    try {
      await ensureDefaultCategories();
      const categories = await listCategories();
      const recipes = await listRecipes({ categoryId: this.data.activeCategoryId });

      this.setData({
        tabs: buildCategoryTabs(categories),
        cards: recipes.map(buildRecipeCard),
        loading: false
      });
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: error && error.message ? error.message : '加载失败',
        icon: 'none'
      });
    }
  },

  async onPullDownRefresh() {
    await this.onShow();
    wx.stopPullDownRefresh();
  },

  async handleTabTap(e) {
    const activeCategoryId = e.currentTarget.dataset.id || '';
    this.setData({ loading: true, activeCategoryId });

    try {
      const recipes = await listRecipes({ categoryId: activeCategoryId });
      this.setData({
        cards: recipes.map(buildRecipeCard),
        loading: false
      });
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: error && error.message ? error.message : '加载失败',
        icon: 'none'
      });
    }
  },

  openAddPage() {
    wx.navigateTo({ url: '/pages/add/add' });
  },

  openDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` });
  },

  openMenuPage() {
    wx.navigateTo({ url: '/pages/menu/menu' });
  }
});
