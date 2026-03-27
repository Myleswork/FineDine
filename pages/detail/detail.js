const { getRecipe, softDeleteRecipe } = require('../../services/recipes');

function showDeleteConfirm() {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: '删除菜谱',
      content: '删除后会进入回收站预留状态，首页默认不再显示。',
      success: resolve,
      fail: reject
    });
  });
}

Page({
  data: {
    recipeId: '',
    recipe: null,
    loading: true
  },

  hasLoadedOnce: false,

  async loadRecipe(showLoading) {
    if (!this.data.recipeId) {
      this.setData({ loading: false, recipe: null });
      return;
    }

    if (showLoading) {
      this.setData({ loading: true });
    }

    try {
      const recipe = await getRecipe(this.data.recipeId);
      this.setData({ recipe, loading: false });
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: error && error.message ? error.message : '加载失败',
        icon: 'none'
      });
    }
  },

  async onLoad(query) {
    const recipeId = (query && query.id) || '';
    this.setData({ recipeId, loading: true });
    this.hasLoadedOnce = false;
    await this.loadRecipe(true);
  },

  async onShow() {
    if (!this.data.recipeId) {
      return;
    }

    if (!this.hasLoadedOnce) {
      this.hasLoadedOnce = true;
      return;
    }

    await this.loadRecipe(false);
  },

  editRecipe() {
    wx.navigateTo({ url: `/pages/add/add?id=${this.data.recipeId}` });
  },

  async deleteRecipe() {
    try {
      const result = await showDeleteConfirm();
      if (!result.confirm) {
        return;
      }

      await softDeleteRecipe(this.data.recipeId);
      wx.navigateBack();
    } catch (error) {
      wx.showToast({
        title: error && error.message ? error.message : '删除失败',
        icon: 'none'
      });
    }
  }
});
