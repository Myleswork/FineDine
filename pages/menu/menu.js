const { listRecipes } = require('../../services/recipes');
const { buildMenuSections, estimatePosterHeight, assertPosterFits } = require('../../utils/menu-layout');
const { drawMenuPoster } = require('../../utils/menu-poster');

const POSTER_WIDTH = 750;
const POSTER_MAX_HEIGHT = 1200;

function applyCheckedState(recipes, selectedIds) {
  return recipes.map((recipe) => ({
    ...recipe,
    checked: selectedIds.includes(recipe._id)
  }));
}

function isAlbumPermissionDenied(error) {
  return !!(error && error.errMsg && /(auth deny|auth denied|authorize no response|denied)/i.test(error.errMsg));
}

Page({
  data: {
    subtitle: '',
    recipes: [],
    selectedIds: [],
    sections: [],
    canvasWidth: POSTER_WIDTH,
    canvasHeight: estimatePosterHeight([])
  },

  onLoad() {
    this.latestRenderPromise = Promise.resolve();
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

  async onPullDownRefresh() {
    await this.onShow();
    wx.stopPullDownRefresh();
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
    let posterSections = sections;

    try {
      assertPosterFits(sections, POSTER_MAX_HEIGHT);
    } catch (error) {
      posterSections = [];
      wx.showToast({ title: error.message, icon: 'none' });
    }

    this.setData({
      sections: posterSections,
      canvasWidth: POSTER_WIDTH,
      canvasHeight: estimatePosterHeight(posterSections)
    });

    this.latestRenderPromise = new Promise((resolve) => {
      const ctx = wx.createCanvasContext('menuPosterCanvas', this);
      drawMenuPoster(ctx, this.data.subtitle, posterSections, POSTER_WIDTH, resolve);
    });

    return this.latestRenderPromise;
  },

  promptOpenAlbumSetting() {
    wx.showModal({
      title: '需要相册权限',
      content: '请在设置中允许保存到相册后重试',
      confirmText: '去设置',
      success: ({ confirm }) => {
        if (!confirm) {
          return;
        }

        wx.openSetting({
          success: ({ authSetting }) => {
            if (authSetting['scope.writePhotosAlbum']) {
              this.savePoster();
              return;
            }

            wx.showToast({
              title: '未开启相册权限',
              icon: 'none'
            });
          }
        });
      }
    });
  },

  async savePoster() {
    const saveImage = async () => {
      await this.latestRenderPromise;
      wx.canvasToTempFilePath(
        {
          canvasId: 'menuPosterCanvas',
          width: this.data.canvasWidth,
          height: this.data.canvasHeight,
          destWidth: this.data.canvasWidth,
          destHeight: this.data.canvasHeight,
          success: ({ tempFilePath }) => {
            wx.saveImageToPhotosAlbum({
              filePath: tempFilePath,
              success: () => {
                wx.showToast({ title: '已保存', icon: 'success' });
              },
              fail: (error) => {
                if (isAlbumPermissionDenied(error)) {
                  this.promptOpenAlbumSetting();
                  return;
                }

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
        if (isAlbumPermissionDenied(error)) {
          this.promptOpenAlbumSetting();
          return;
        }

        wx.showToast({
          title: error && error.errMsg ? error.errMsg : '需要相册权限',
          icon: 'none'
        });
      }
    });
  }
});
