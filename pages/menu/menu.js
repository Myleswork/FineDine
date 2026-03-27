const { listRecipes } = require('../../services/recipes');
const { buildMenuSections, assertPosterFits } = require('../../utils/menu-layout');
const { drawMenuPoster } = require('../../utils/menu-poster');

function applyCheckedState(recipes, selectedIds) {
  return recipes.map((recipe) => ({
    ...recipe,
    checked: selectedIds.includes(recipe._id)
  }));
}

Page({
  data: {
    subtitle: '',
    recipes: [],
    selectedIds: [],
    sections: []
  },

  async onShow() {
    try {
      const recipes = await listRecipes({ fineOnly: true });
      this.setData({
        recipes: applyCheckedState(recipes, this.data.selectedIds)
      });
      this.renderPoster();
    } catch (error) {
      wx.showToast({
        title: error && error.message ? error.message : '加载失败',
        icon: 'none'
      });
    }
  },

  handleSubtitleInput(e) {
    this.setData({ subtitle: e.detail.value || '' });
    this.renderPoster();
  },

  handleSelectionChange(e) {
    const selectedIds = e.detail.value || [];
    this.setData({
      selectedIds,
      recipes: applyCheckedState(this.data.recipes, selectedIds)
    });
    this.renderPoster();
  },

  renderPoster() {
    const selectedRecipes = this.data.recipes.filter((recipe) => this.data.selectedIds.includes(recipe._id));
    const sections = buildMenuSections(selectedRecipes);

    try {
      assertPosterFits(sections, 1200);
    } catch (error) {
      wx.showToast({ title: error.message, icon: 'none' });
      return;
    }

    this.setData({ sections });
    const ctx = wx.createCanvasContext('menuPosterCanvas', this);
    drawMenuPoster(ctx, this.data.subtitle, sections);
  },

  savePoster() {
    const saveImage = () => {
      wx.canvasToTempFilePath(
        {
          canvasId: 'menuPosterCanvas',
          success: ({ tempFilePath }) => {
            wx.saveImageToPhotosAlbum({
              filePath: tempFilePath,
              success: () => {
                wx.showToast({ title: '已保存', icon: 'success' });
              },
              fail: (error) => {
                wx.showToast({
                  title: error && error.errMsg ? error.errMsg : '保存失败',
                  icon: 'none'
                });
              }
            });
          },
          fail: (error) => {
            wx.showToast({
              title: error && error.errMsg ? error.errMsg : '生成失败',
              icon: 'none'
            });
          }
        },
        this
      );
    };

    wx.authorize({
      scope: 'scope.writePhotosAlbum',
      success: saveImage,
      fail: (error) => {
        wx.showToast({
          title: error && error.errMsg ? error.errMsg : '需要相册权限',
          icon: 'none'
        });
      }
    });
  }
});
