const {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
} = require('../../utils/recipe-form');
const {
  ensureDefaultCategories,
  listCategories,
  createCategory
} = require('../../services/categories');
const { getRecipe, saveRecipe } = require('../../services/recipes');

function chooseImage() {
  return new Promise((resolve, reject) => {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: resolve,
      fail: reject
    });
  });
}

function uploadFile(cloudPath, filePath) {
  return new Promise((resolve, reject) => {
    wx.cloud.uploadFile({
      cloudPath,
      filePath,
      success: resolve,
      fail: reject
    });
  });
}

Page({
  data: {
    recipeId: '',
    loading: true,
    saving: false,
    categories: [],
    categoryIndex: -1,
    showCategoryPrompt: false,
    newCategoryName: '',
    form: createEmptyRecipeForm()
  },

  async onLoad(query) {
    const recipeId = (query && query.id) || '';

    try {
      await ensureDefaultCategories();
      const categories = await listCategories();
      const recipe = recipeId ? await getRecipe(recipeId) : null;
      const form = recipe ? this.normalizeLoadedForm(recipe) : createEmptyRecipeForm();

      this.setData({
        recipeId,
        categories,
        categoryIndex: this.getCategoryIndex(categories, form.categoryId),
        form,
        loading: false
      });

      if (recipeId) {
        wx.setNavigationBarTitle({ title: '编辑菜谱' });
      }
    } catch (error) {
      this.setData({ loading: false });
      wx.showToast({
        title: error && error.message ? error.message : '加载失败',
        icon: 'none'
      });
    }
  },

  normalizeLoadedForm(recipe = {}) {
    return {
      ...createEmptyRecipeForm(),
      ...recipe,
      ingredients: Array.isArray(recipe.ingredients) && recipe.ingredients.length ? recipe.ingredients : [{ name: '', amount: '' }],
      steps: Array.isArray(recipe.steps) && recipe.steps.length ? recipe.steps : ['']
    };
  },

  getCategoryIndex(categories, categoryId) {
    return categories.findIndex((item) => item._id === categoryId);
  },

  updateField(field, value) {
    this.setData({ [`form.${field}`]: value });
  },

  handleTextInput(e) {
    this.updateField(e.currentTarget.dataset.field, e.detail.value);
  },

  handleSwitchChange(e) {
    this.updateField('isFineDining', e.detail.value);
  },

  handleCategoryChange(e) {
    const categoryIndex = Number(e.detail.value);
    const category = this.data.categories[categoryIndex];

    if (!category) {
      return;
    }

    this.setData({
      categoryIndex,
      'form.categoryId': category._id,
      'form.categoryName': category.name
    });
  },

  openCategoryPrompt() {
    this.setData({ showCategoryPrompt: true });
  },

  handleNewCategoryInput(e) {
    this.setData({ newCategoryName: e.detail.value });
  },

  async handleAddCategory() {
    const name = String(this.data.newCategoryName || '').trim();

    if (!name) {
      return;
    }

    try {
      const category = await createCategory(name);
      const categories = [...this.data.categories, category];

      this.setData({
        categories,
        categoryIndex: categories.length - 1,
        newCategoryName: '',
        showCategoryPrompt: false,
        'form.categoryId': category._id,
        'form.categoryName': category.name
      });
    } catch (error) {
      wx.showToast({
        title: error && error.message ? error.message : '新增分类失败',
        icon: 'none'
      });
    }
  },

  updateIngredient(e) {
    const { index, field } = e.currentTarget.dataset;
    this.setData({ [`form.ingredients[${index}].${field}`]: e.detail.value });
  },

  addIngredientRow() {
    this.setData({ form: addIngredient(this.data.form) });
  },

  removeIngredientRow(e) {
    this.setData({ form: removeIngredient(this.data.form, Number(e.currentTarget.dataset.index)) });
  },

  updateStep(e) {
    this.setData({ [`form.steps[${e.currentTarget.dataset.index}]`]: e.detail.value });
  },

  addStepRow() {
    this.setData({ form: addStep(this.data.form) });
  },

  removeStepRow(e) {
    this.setData({ form: removeStep(this.data.form, Number(e.currentTarget.dataset.index)) });
  },

  async chooseCoverImage() {
    try {
      const { tempFiles } = await chooseImage();
      const filePath = tempFiles[0].tempFilePath;
      const fileName = filePath.split('/').pop();
      const cloudPath = `recipe-covers/${Date.now()}-${fileName}`;
      const { fileID } = await uploadFile(cloudPath, filePath);
      this.setData({ 'form.coverImageUrl': fileID });
    } catch (error) {
      if (error && error.errMsg && error.errMsg.indexOf('cancel') !== -1) {
        return;
      }

      wx.showToast({
        title: error && error.message ? error.message : '上传失败',
        icon: 'none'
      });
    }
  },

  async handleSave() {
    if (this.data.saving) {
      return;
    }

    const check = validateRecipeForm(this.data.form);

    if (!check.valid) {
      wx.showToast({ title: check.message, icon: 'none' });
      return;
    }

    this.setData({ saving: true });

    try {
      await saveRecipe(this.data.form, this.data.recipeId);
      wx.showToast({ title: '已保存', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 300);
    } catch (error) {
      this.setData({ saving: false });
      wx.showToast({
        title: error && error.message ? error.message : '保存失败',
        icon: 'none'
      });
    }
  }
});
