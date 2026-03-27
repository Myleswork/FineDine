# FineDine MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a WeChat mini-program that lets each user manage private recipes, organize them with default/custom categories, soft-delete them safely, and generate a shareable Fine Dining menu poster.

**Architecture:** Keep mini-program pages thin and push reusable logic into small utility/service modules. Persist recipes and categories in cloud database collections scoped by `userId`, store cover images in cloud storage, and use a small cloud-function layer for `openid` lookup and category seeding. Use pure JavaScript helpers for category seeding, recipe normalization, form-state updates, and menu layout so the risky logic is covered by fast `node:test` checks before wiring UI pages.

**Tech Stack:** WeChat Mini Program (WXML, WXSS, JS), WeChat Cloud Development (cloud database, cloud storage, cloud functions), Node.js built-in `node:test`

---

## File Structure Map

### Application shell
- Create: `app.js` — initialize cloud environment and cache the current user id.
- Create: `app.json` — register pages and global window configuration.
- Create: `app.wxss` — global theme tokens and shared utility classes.
- Create: `sitemap.json` — minimal mini-program sitemap.
- Create: `project.config.json` — WeChat DevTools project config.
- Create: `package.json` — local test script using `node --test`.

### Shared modules
- Create: `utils/default-categories.js` — default category seed data.
- Create: `utils/category-docs.js` — convert default categories into cloud documents.
- Create: `utils/recipe-payload.js` — normalize recipe form data for create/update/delete operations.
- Create: `utils/recipe-form.js` — add/remove ingredient and step rows plus client-side validation.
- Create: `utils/recipe-presenters.js` — tab and card shaping helpers for index/detail views.
- Create: `utils/menu-layout.js` — group selected recipes into poster sections and enforce height limits.
- Create: `utils/menu-poster.js` — draw the poster onto a mini-program canvas context.

### Service layer
- Create: `services/auth.js` — call `getOpenId` cloud function and cache the result.
- Create: `services/categories.js` — seed, list, and create categories.
- Create: `services/recipes.js` — list, get, save, and soft-delete recipes.

### Pages
- Create: `pages/index/index.json`
- Create: `pages/index/index.js`
- Create: `pages/index/index.wxml`
- Create: `pages/index/index.wxss`
- Create: `pages/add/add.json`
- Create: `pages/add/add.js`
- Create: `pages/add/add.wxml`
- Create: `pages/add/add.wxss`
- Create: `pages/detail/detail.json`
- Create: `pages/detail/detail.js`
- Create: `pages/detail/detail.wxml`
- Create: `pages/detail/detail.wxss`
- Create: `pages/menu/menu.json`
- Create: `pages/menu/menu.js`
- Create: `pages/menu/menu.wxml`
- Create: `pages/menu/menu.wxss`

### Cloud functions
- Create: `cloudfunctions/getOpenId/index.js` — return `openid` from cloud context.
- Create: `cloudfunctions/initCategories/index.js` — ensure the current user has the default category set.

### Tests
- Create: `tests/default-categories.test.js`
- Create: `tests/category-docs.test.js`
- Create: `tests/recipe-payload.test.js`
- Create: `tests/recipe-form.test.js`
- Create: `tests/recipe-presenters.test.js`
- Create: `tests/menu-layout.test.js`

---

### Task 1: Bootstrap the mini-program shell and default category constants

**Files:**
- Create: `package.json`
- Create: `utils/default-categories.js`
- Create: `tests/default-categories.test.js`
- Create: `app.js`
- Create: `app.json`
- Create: `app.wxss`
- Create: `sitemap.json`
- Create: `project.config.json`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_CATEGORIES } = require('../utils/default-categories');

test('DEFAULT_CATEGORIES keeps the system category order and labels', () => {
  assert.deepEqual(
    DEFAULT_CATEGORIES.map((item) => ({ key: item.key, name: item.name, isSystem: item.isSystem })),
    [
      { key: 'starter', name: 'Starter', isSystem: true },
      { key: 'small-plate', name: 'Small Plate', isSystem: true },
      { key: 'main', name: 'Main', isSystem: true },
      { key: 'dessert', name: 'Dessert', isSystem: true },
      { key: 'drink', name: 'Drink', isSystem: true }
    ]
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/default-categories.test.js`

Expected: FAIL with `Cannot find module '../utils/default-categories'`.

- [ ] **Step 3: Write the minimal implementation**

`package.json`
```json
{
  "name": "finedine-miniprogram",
  "private": true,
  "scripts": {
    "test": "node --test tests/*.test.js"
  }
}
```

`utils/default-categories.js`
```js
const DEFAULT_CATEGORIES = [
  { key: 'starter', name: 'Starter', isSystem: true, sortOrder: 10 },
  { key: 'small-plate', name: 'Small Plate', isSystem: true, sortOrder: 20 },
  { key: 'main', name: 'Main', isSystem: true, sortOrder: 30 },
  { key: 'dessert', name: 'Dessert', isSystem: true, sortOrder: 40 },
  { key: 'drink', name: 'Drink', isSystem: true, sortOrder: 50 }
];

module.exports = {
  DEFAULT_CATEGORIES
};
```

`app.js`
```js
App({
  globalData: {
    userId: '',
    theme: {
      bg: '#f7f1e8',
      surface: '#fffaf3',
      text: '#4b2e2b',
      accent: '#7a2d2d',
      line: '#d8c7ad'
    }
  },
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        traceUser: true,
        env: wx.cloud.DYNAMIC_CURRENT_ENV
      });
    }
  }
});
```

`app.json`
```json
{
  "pages": [
    "pages/index/index",
    "pages/add/add",
    "pages/detail/detail",
    "pages/menu/menu"
  ],
  "window": {
    "navigationBarTitleText": "FineDine",
    "navigationBarBackgroundColor": "#f7f1e8",
    "navigationBarTextStyle": "black",
    "backgroundColor": "#f7f1e8",
    "backgroundTextStyle": "light"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

`app.wxss`
```css
page {
  background: #f7f1e8;
  color: #4b2e2b;
  font-family: Arial, "PingFang SC", sans-serif;
}

.container {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 32rpx;
}

.section-card {
  background: #fffaf3;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(75, 46, 43, 0.06);
}

.primary-button {
  background: #7a2d2d;
  color: #fffaf3;
  border-radius: 999rpx;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: #efe2d2;
  color: #7a2d2d;
  font-size: 24rpx;
}
```

`sitemap.json`
```json
{
  "desc": "FineDine sitemap",
  "rules": []
}
```

`project.config.json`
```json
{
  "appid": "touristappid",
  "projectname": "FineDine",
  "compileType": "miniprogram",
  "miniprogramRoot": "./",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "es6": true,
    "enhance": true,
    "postcss": true,
    "minified": true,
    "urlCheck": false
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/default-categories.test.js`

Expected: PASS with `1 test passed`.

- [ ] **Step 5: Commit**

```bash
git add package.json utils/default-categories.js tests/default-categories.test.js app.js app.json app.wxss sitemap.json project.config.json
git commit -m "feat: bootstrap finedine mini program shell"
```

---

### Task 2: Add user identity bootstrap and category seeding

**Files:**
- Create: `utils/category-docs.js`
- Create: `tests/category-docs.test.js`
- Create: `services/auth.js`
- Create: `services/categories.js`
- Create: `cloudfunctions/getOpenId/index.js`
- Create: `cloudfunctions/initCategories/index.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { DEFAULT_CATEGORIES } = require('../utils/default-categories');
const { buildCategoryDocs } = require('../utils/category-docs');

test('buildCategoryDocs shapes cloud documents for the current user', () => {
  const docs = buildCategoryDocs('openid-123', DEFAULT_CATEGORIES, new Date('2026-03-26T00:00:00.000Z'));

  assert.equal(docs.length, 5);
  assert.deepEqual(docs[0], {
    key: 'starter',
    name: 'Starter',
    userId: 'openid-123',
    isSystem: true,
    sortOrder: 10,
    createTime: new Date('2026-03-26T00:00:00.000Z')
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/category-docs.test.js`

Expected: FAIL with `Cannot find module '../utils/category-docs'`.

- [ ] **Step 3: Write the minimal implementation**

`utils/category-docs.js`
```js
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
```

`services/auth.js`
```js
let cachedUserId = '';

async function getUserId() {
  if (cachedUserId) return cachedUserId;

  const { result } = await wx.cloud.callFunction({ name: 'getOpenId' });
  cachedUserId = result.openid;
  getApp().globalData.userId = result.openid;
  return cachedUserId;
}

module.exports = {
  getUserId
};
```

`services/categories.js`
```js
const { getUserId } = require('./auth');

const db = wx.cloud.database();
const categories = db.collection('categories');

async function ensureDefaultCategories() {
  await wx.cloud.callFunction({ name: 'initCategories' });
}

async function listCategories() {
  const userId = await getUserId();
  const { data } = await categories
    .where({ userId })
    .orderBy('sortOrder', 'asc')
    .get();
  return data;
}

async function createCategory(name) {
  const userId = await getUserId();
  const trimmed = name.trim();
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
```

`cloudfunctions/getOpenId/index.js`
```js
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const { OPENID } = cloud.getWXContext();
  return { openid: OPENID };
};
```

`cloudfunctions/initCategories/index.js`
```js
const cloud = require('wx-server-sdk');
const { DEFAULT_CATEGORIES } = require('../../utils/default-categories');
const { buildCategoryDocs } = require('../../utils/category-docs');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const db = cloud.database();
  const { OPENID } = cloud.getWXContext();
  const collection = db.collection('categories');

  const { data: existing } = await collection.where({ userId: OPENID }).get();
  if (existing.length) return { created: 0 };

  const docs = buildCategoryDocs(OPENID, DEFAULT_CATEGORIES);
  await Promise.all(docs.map((doc) => collection.add({ data: doc })));

  return { created: docs.length };
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/category-docs.test.js`

Expected: PASS with `1 test passed`.

- [ ] **Step 5: Commit**

```bash
git add utils/category-docs.js tests/category-docs.test.js services/auth.js services/categories.js cloudfunctions/getOpenId/index.js cloudfunctions/initCategories/index.js
git commit -m "feat: seed user categories through cloud functions"
```

---

### Task 3: Implement recipe payload normalization and soft delete helpers

**Files:**
- Create: `utils/recipe-payload.js`
- Create: `tests/recipe-payload.test.js`
- Create: `services/recipes.js`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
} = require('../utils/recipe-payload');

test('buildCreateRecipePayload trims fields and removes empty ingredient rows', () => {
  const payload = buildCreateRecipePayload({
    name: '  法式洋葱汤  ',
    englishName: '  French Onion Soup ',
    categoryId: 'c1',
    categoryName: 'Starter',
    isFineDining: true,
    coverImageUrl: 'cloud://cover',
    ingredients: [
      { name: '洋葱', amount: '2个' },
      { name: '   ', amount: '' }
    ],
    steps: [' 炒洋葱 ', '  '],
    tips: '  洋葱要慢炒  '
  }, 'openid-123', new Date('2026-03-26T00:00:00.000Z'));

  assert.deepEqual(payload, {
    userId: 'openid-123',
    name: '法式洋葱汤',
    englishName: 'French Onion Soup',
    categoryId: 'c1',
    categoryName: 'Starter',
    isFineDining: true,
    coverImageUrl: 'cloud://cover',
    ingredients: [{ name: '洋葱', amount: '2个' }],
    steps: ['炒洋葱'],
    tips: '洋葱要慢炒',
    status: 'active',
    createTime: new Date('2026-03-26T00:00:00.000Z'),
    updateTime: new Date('2026-03-26T00:00:00.000Z')
  });
});

test('buildSoftDeletePayload only marks the recipe as deleted', () => {
  const payload = buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z'));

  assert.deepEqual(payload, {
    status: 'deleted',
    updateTime: new Date('2026-03-26T00:00:00.000Z')
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/recipe-payload.test.js`

Expected: FAIL with `Cannot find module '../utils/recipe-payload'`.

- [ ] **Step 3: Write the minimal implementation**

`utils/recipe-payload.js`
```js
function trimText(value) {
  return String(value || '').trim();
}

function normalizeIngredients(items) {
  return (items || [])
    .map((item) => ({
      name: trimText(item.name),
      amount: trimText(item.amount)
    }))
    .filter((item) => item.name);
}

function normalizeSteps(items) {
  return (items || []).map(trimText).filter(Boolean);
}

function buildBasePayload(formValue) {
  return {
    name: trimText(formValue.name),
    englishName: trimText(formValue.englishName),
    categoryId: formValue.categoryId || '',
    categoryName: formValue.categoryName || '',
    isFineDining: Boolean(formValue.isFineDining),
    coverImageUrl: formValue.coverImageUrl || '',
    ingredients: normalizeIngredients(formValue.ingredients),
    steps: normalizeSteps(formValue.steps),
    tips: trimText(formValue.tips)
  };
}

function buildCreateRecipePayload(formValue, userId, now = new Date()) {
  return {
    userId,
    ...buildBasePayload(formValue),
    status: 'active',
    createTime: now,
    updateTime: now
  };
}

function buildUpdateRecipePayload(formValue, now = new Date()) {
  return {
    ...buildBasePayload(formValue),
    updateTime: now
  };
}

function buildSoftDeletePayload(now = new Date()) {
  return {
    status: 'deleted',
    updateTime: now
  };
}

module.exports = {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
};
```

`services/recipes.js`
```js
const { getUserId } = require('./auth');
const {
  buildCreateRecipePayload,
  buildUpdateRecipePayload,
  buildSoftDeletePayload
} = require('../utils/recipe-payload');

const db = wx.cloud.database();
const collection = db.collection('recipes');

async function listRecipes({ categoryId = '', fineOnly = false } = {}) {
  const userId = await getUserId();
  const query = { userId, status: 'active' };

  if (categoryId) query.categoryId = categoryId;
  if (fineOnly) query.isFineDining = true;

  const { data } = await collection.where(query).orderBy('updateTime', 'desc').get();
  return data;
}

async function getRecipe(recipeId) {
  const { data } = await collection.where({ _id: recipeId, status: 'active' }).get();
  return data[0] || null;
}

async function saveRecipe(formValue, recipeId = '') {
  const userId = await getUserId();
  if (!recipeId) {
    const payload = buildCreateRecipePayload(formValue, userId);
    const { _id } = await collection.add({ data: payload });
    return { _id, ...payload };
  }

  const payload = buildUpdateRecipePayload(formValue);
  await collection.doc(recipeId).update({ data: payload });
  return { _id: recipeId, ...payload };
}

async function softDeleteRecipe(recipeId) {
  await collection.doc(recipeId).update({
    data: buildSoftDeletePayload()
  });
}

module.exports = {
  listRecipes,
  getRecipe,
  saveRecipe,
  softDeleteRecipe
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/recipe-payload.test.js`

Expected: PASS with `2 tests passed`.

- [ ] **Step 5: Commit**

```bash
git add utils/recipe-payload.js tests/recipe-payload.test.js services/recipes.js
git commit -m "feat: normalize recipe persistence payloads"
```

---

### Task 4: Build the add/edit recipe page with dynamic form controls and image upload

**Files:**
- Create: `utils/recipe-form.js`
- Create: `tests/recipe-form.test.js`
- Create: `pages/add/add.json`
- Create: `pages/add/add.js`
- Create: `pages/add/add.wxml`
- Create: `pages/add/add.wxss`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
} = require('../utils/recipe-form');

test('recipe form helpers keep at least one ingredient and one step row', () => {
  let form = createEmptyRecipeForm();
  form = removeIngredient(form, 0);
  form = removeStep(form, 0);

  assert.equal(form.ingredients.length, 1);
  assert.equal(form.steps.length, 1);

  form = addIngredient(form);
  form = addStep(form);

  assert.equal(form.ingredients.length, 2);
  assert.equal(form.steps.length, 2);
});

test('validateRecipeForm enforces required recipe fields', () => {
  const result = validateRecipeForm(createEmptyRecipeForm());
  assert.deepEqual(result, {
    valid: false,
    message: '请先填写菜名、分类、至少一项食材和至少一步做法'
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/recipe-form.test.js`

Expected: FAIL with `Cannot find module '../utils/recipe-form'`.

- [ ] **Step 3: Write the minimal implementation**

`utils/recipe-form.js`
```js
function createEmptyRecipeForm() {
  return {
    name: '',
    englishName: '',
    categoryId: '',
    categoryName: '',
    isFineDining: false,
    coverImageUrl: '',
    ingredients: [{ name: '', amount: '' }],
    steps: [''],
    tips: ''
  };
}

function addIngredient(form) {
  return {
    ...form,
    ingredients: [...form.ingredients, { name: '', amount: '' }]
  };
}

function removeIngredient(form, index) {
  const next = form.ingredients.filter((_, itemIndex) => itemIndex !== index);
  return {
    ...form,
    ingredients: next.length ? next : [{ name: '', amount: '' }]
  };
}

function addStep(form) {
  return {
    ...form,
    steps: [...form.steps, '']
  };
}

function removeStep(form, index) {
  const next = form.steps.filter((_, itemIndex) => itemIndex !== index);
  return {
    ...form,
    steps: next.length ? next : ['']
  };
}

function validateRecipeForm(form) {
  const hasIngredient = form.ingredients.some((item) => String(item.name || '').trim());
  const hasStep = form.steps.some((item) => String(item || '').trim());
  const valid = Boolean(String(form.name || '').trim() && form.categoryId && hasIngredient && hasStep);

  return valid
    ? { valid: true, message: '' }
    : { valid: false, message: '请先填写菜名、分类、至少一项食材和至少一步做法' };
}

module.exports = {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
};
```

`pages/add/add.json`
```json
{
  "navigationBarTitleText": "添加菜谱"
}
```

`pages/add/add.js`
```js
const {
  createEmptyRecipeForm,
  addIngredient,
  removeIngredient,
  addStep,
  removeStep,
  validateRecipeForm
} = require('../../utils/recipe-form');
const { ensureDefaultCategories, listCategories, createCategory } = require('../../services/categories');
const { getRecipe, saveRecipe } = require('../../services/recipes');

Page({
  data: {
    recipeId: '',
    loading: true,
    saving: false,
    categories: [],
    showCategoryPrompt: false,
    newCategoryName: '',
    form: createEmptyRecipeForm()
  },

  async onLoad(query) {
    const recipeId = query.id || '';
    await ensureDefaultCategories();
    const categories = await listCategories();
    const form = recipeId ? await getRecipe(recipeId) : createEmptyRecipeForm();

    this.setData({
      recipeId,
      categories,
      form: form || createEmptyRecipeForm(),
      loading: false
    });

    if (recipeId) {
      wx.setNavigationBarTitle({ title: '编辑菜谱' });
    }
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
    const category = this.data.categories[e.detail.value];
    this.setData({
      'form.categoryId': category._id,
      'form.categoryName': category.name
    });
  },

  async handleAddCategory() {
    if (!this.data.newCategoryName.trim()) return;
    const category = await createCategory(this.data.newCategoryName);
    this.setData({
      categories: [...this.data.categories, category],
      newCategoryName: '',
      showCategoryPrompt: false,
      'form.categoryId': category._id,
      'form.categoryName': category.name
    });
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
    const { tempFiles } = await wx.chooseMedia({ count: 1, mediaType: ['image'] });
    const filePath = tempFiles[0].tempFilePath;
    const cloudPath = `recipe-covers/${Date.now()}-${filePath.split('/').pop()}`;
    const { fileID } = await wx.cloud.uploadFile({ cloudPath, filePath });
    this.setData({ 'form.coverImageUrl': fileID });
  },

  async handleSave() {
    const check = validateRecipeForm(this.data.form);
    if (!check.valid) {
      wx.showToast({ title: check.message, icon: 'none' });
      return;
    }

    this.setData({ saving: true });
    await saveRecipe(this.data.form, this.data.recipeId);
    this.setData({ saving: false });
    wx.navigateBack();
  }
});
```

`pages/add/add.wxml`
```xml
<view class="container add-page" wx:if="{{!loading}}">
  <view class="section-card section">
    <view class="section-title">基础信息</view>
    <input class="input" placeholder="菜品中文名" data-field="name" value="{{form.name}}" bindinput="handleTextInput" />
    <input class="input" placeholder="菜品英文名（可选）" data-field="englishName" value="{{form.englishName}}" bindinput="handleTextInput" />
    <picker range="{{categories}}" range-key="name" bindchange="handleCategoryChange">
      <view class="picker">{{form.categoryName || '请选择分类'}}</view>
    </picker>
    <view class="inline-row">
      <button size="mini" bindtap="() => setData({ showCategoryPrompt: true })">新增分类</button>
      <switch checked="{{form.isFineDining}}" bindchange="handleSwitchChange" />
    </view>
    <input wx:if="{{showCategoryPrompt}}" class="input" placeholder="输入分类名" value="{{newCategoryName}}" bindinput="(e) => setData({ newCategoryName: e.detail.value })" />
    <button wx:if="{{showCategoryPrompt}}" size="mini" bindtap="handleAddCategory">保存分类</button>
    <button bindtap="chooseCoverImage">{{form.coverImageUrl ? '更换封面图' : '上传封面图'}}</button>
  </view>

  <view class="section-card section">
    <view class="section-title">食材</view>
    <block wx:for="{{form.ingredients}}" wx:key="index">
      <view class="ingredient-row">
        <input class="input flex-1" placeholder="食材" data-index="{{index}}" data-field="name" value="{{item.name}}" bindinput="updateIngredient" />
        <input class="input flex-1" placeholder="用量" data-index="{{index}}" data-field="amount" value="{{item.amount}}" bindinput="updateIngredient" />
        <button size="mini" data-index="{{index}}" bindtap="removeIngredientRow">删除</button>
      </view>
    </block>
    <button bindtap="addIngredientRow">添加一项</button>
  </view>

  <view class="section-card section">
    <view class="section-title">做法</view>
    <block wx:for="{{form.steps}}" wx:key="index">
      <view class="step-row">
        <textarea class="textarea" placeholder="请输入步骤" data-index="{{index}}" value="{{item}}" bindinput="updateStep" />
        <button size="mini" data-index="{{index}}" bindtap="removeStepRow">删除</button>
      </view>
    </block>
    <button bindtap="addStepRow">添加一项</button>
  </view>

  <view class="section-card section">
    <view class="section-title">注意事项</view>
    <textarea class="textarea tips-textarea" placeholder="把所有注意事项写在这里" data-field="tips" value="{{form.tips}}" bindinput="handleTextInput" />
  </view>

  <button class="primary-button save-button" loading="{{saving}}" bindtap="handleSave">保存</button>
</view>
```

`pages/add/add.wxss`
```css
.add-page {
  padding-bottom: 160rpx;
}

.section {
  margin-bottom: 24rpx;
}

.section-title {
  margin-bottom: 16rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.input,
.picker,
.textarea {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 16rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  background: #f7f1e8;
}

.inline-row,
.ingredient-row,
.step-row {
  display: flex;
  gap: 16rpx;
  align-items: center;
  margin-bottom: 16rpx;
}

.flex-1 {
  flex: 1;
}

.textarea {
  min-height: 160rpx;
}

.tips-textarea {
  min-height: 240rpx;
}

.save-button {
  position: fixed;
  left: 32rpx;
  right: 32rpx;
  bottom: 32rpx;
}
```

- [ ] **Step 4: Run tests and smoke-check the page**

Run: `node --test tests/recipe-form.test.js`

Expected: PASS with `2 tests passed`.

Manual check in WeChat DevTools:
1. Open `pages/add/add`
2. Add and remove ingredient/step rows
3. Upload one image
4. Save a recipe and confirm it returns to the previous page

Expected: rows stay stable, validation fires when fields are empty, and cover image upload returns a `fileID`.

- [ ] **Step 5: Commit**

```bash
git add utils/recipe-form.js tests/recipe-form.test.js pages/add/add.json pages/add/add.js pages/add/add.wxml pages/add/add.wxss
git commit -m "feat: add recipe editor with dynamic fields"
```

---

### Task 5: Build the index page and detail page around the recipe service

**Files:**
- Create: `utils/recipe-presenters.js`
- Create: `tests/recipe-presenters.test.js`
- Create: `pages/index/index.json`
- Create: `pages/index/index.js`
- Create: `pages/index/index.wxml`
- Create: `pages/index/index.wxss`
- Create: `pages/detail/detail.json`
- Create: `pages/detail/detail.js`
- Create: `pages/detail/detail.wxml`
- Create: `pages/detail/detail.wxss`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCategoryTabs, buildRecipeCard } = require('../utils/recipe-presenters');

test('buildCategoryTabs prepends an all tab before the category list', () => {
  const tabs = buildCategoryTabs([
    { _id: 'c1', name: 'Starter' },
    { _id: 'c2', name: 'Main' }
  ]);

  assert.deepEqual(tabs, [
    { id: '', name: '全部' },
    { id: 'c1', name: 'Starter' },
    { id: 'c2', name: 'Main' }
  ]);
});

test('buildRecipeCard falls back to Chinese name when englishName is missing', () => {
  assert.deepEqual(
    buildRecipeCard({ _id: 'r1', name: '油封鸭', englishName: '', categoryName: 'Main', coverImageUrl: '', isFineDining: false }),
    {
      id: 'r1',
      title: '油封鸭',
      subtitle: '',
      categoryName: 'Main',
      coverImageUrl: '',
      isFineDining: false
    }
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/recipe-presenters.test.js`

Expected: FAIL with `Cannot find module '../utils/recipe-presenters'`.

- [ ] **Step 3: Write the minimal implementation**

`utils/recipe-presenters.js`
```js
function buildCategoryTabs(categories) {
  return [{ id: '', name: '全部' }].concat(
    categories.map((item) => ({ id: item._id, name: item.name }))
  );
}

function buildRecipeCard(recipe) {
  return {
    id: recipe._id,
    title: recipe.name,
    subtitle: recipe.englishName || '',
    categoryName: recipe.categoryName,
    coverImageUrl: recipe.coverImageUrl || '',
    isFineDining: Boolean(recipe.isFineDining)
  };
}

module.exports = {
  buildCategoryTabs,
  buildRecipeCard
};
```

`pages/index/index.json`
```json
{
  "navigationBarTitleText": "FineDine"
}
```

`pages/index/index.js`
```js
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
    await ensureDefaultCategories();
    const categories = await listCategories();
    const recipes = await listRecipes({ categoryId: this.data.activeCategoryId });
    this.setData({
      loading: false,
      tabs: buildCategoryTabs(categories),
      cards: recipes.map(buildRecipeCard)
    });
  },

  async handleTabTap(e) {
    const activeCategoryId = e.currentTarget.dataset.id;
    const recipes = await listRecipes({ categoryId: activeCategoryId });
    this.setData({ activeCategoryId, cards: recipes.map(buildRecipeCard) });
  },

  openAddPage() {
    wx.navigateTo({ url: '/pages/add/add' });
  },

  openDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}` });
  },

  openMenu() {
    wx.navigateTo({ url: '/pages/menu/menu' });
  }
});
```

`pages/index/index.wxml`
```xml
<view class="container">
  <view class="hero section-card">
    <view class="title">家庭 Fine Dining</view>
    <view class="subtitle">记录菜谱，也生成今天的菜单海报</view>
    <button size="mini" bindtap="openMenu">去生成菜单</button>
  </view>

  <scroll-view class="tabs" scroll-x="true">
    <view class="tab-row">
      <view wx:for="{{tabs}}" wx:key="id" class="tag tab {{activeCategoryId === item.id ? 'is-active' : ''}}" data-id="{{item.id}}" bindtap="handleTabTap">
        {{item.name}}
      </view>
    </view>
  </scroll-view>

  <view wx:if="{{cards.length}}" class="card-grid">
    <view wx:for="{{cards}}" wx:key="id" class="section-card recipe-card" data-id="{{item.id}}" bindtap="openDetail">
      <image wx:if="{{item.coverImageUrl}}" class="cover" src="{{item.coverImageUrl}}" mode="aspectFill" />
      <view class="recipe-title">{{item.title}}</view>
      <view wx:if="{{item.subtitle}}" class="recipe-subtitle">{{item.subtitle}}</view>
      <view class="meta-row">
        <text class="tag">{{item.categoryName}}</text>
        <text wx:if="{{item.isFineDining}}" class="tag">Fine Dining</text>
      </view>
    </view>
  </view>

  <view wx:else class="section-card empty">还没有菜谱，先添加第一道菜吧。</view>

  <button class="fab" bindtap="openAddPage">+</button>
</view>
```

`pages/index/index.wxss`
```css
.hero {
  margin-bottom: 24rpx;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
}

.subtitle {
  margin-top: 12rpx;
  margin-bottom: 20rpx;
  color: #7c645e;
}

.tabs {
  margin-bottom: 24rpx;
  white-space: nowrap;
}

.tab-row {
  display: flex;
  gap: 16rpx;
}

.tab.is-active {
  background: #7a2d2d;
  color: #fffaf3;
}

.card-grid {
  display: grid;
  gap: 24rpx;
}

.recipe-card {
  overflow: hidden;
}

.cover {
  width: 100%;
  height: 280rpx;
  border-radius: 16rpx;
  margin-bottom: 16rpx;
}

.recipe-title {
  font-size: 32rpx;
  font-weight: 600;
}

.recipe-subtitle {
  margin-top: 8rpx;
  color: #7c645e;
}

.meta-row {
  display: flex;
  gap: 12rpx;
  margin-top: 16rpx;
}

.empty {
  text-align: center;
}

.fab {
  position: fixed;
  right: 32rpx;
  bottom: 32rpx;
  width: 96rpx;
  height: 96rpx;
  line-height: 96rpx;
  border-radius: 50%;
  background: #7a2d2d;
  color: #fffaf3;
  font-size: 48rpx;
}
```

`pages/detail/detail.json`
```json
{
  "navigationBarTitleText": "菜谱详情"
}
```

`pages/detail/detail.js`
```js
const { getRecipe, softDeleteRecipe } = require('../../services/recipes');

Page({
  data: {
    recipeId: '',
    recipe: null,
    loading: true
  },

  async onLoad(query) {
    const recipe = await getRecipe(query.id);
    this.setData({ recipeId: query.id, recipe, loading: false });
  },

  editRecipe() {
    wx.navigateTo({ url: `/pages/add/add?id=${this.data.recipeId}` });
  },

  async deleteRecipe() {
    const confirm = await wx.showModal({
      title: '删除菜谱',
      content: '删除后会进入回收站预留状态，首页默认不再显示。'
    });
    if (!confirm.confirm) return;

    await softDeleteRecipe(this.data.recipeId);
    wx.navigateBack();
  }
});
```

`pages/detail/detail.wxml`
```xml
<view class="container" wx:if="{{!loading && recipe}}">
  <image wx:if="{{recipe.coverImageUrl}}" class="hero-image" src="{{recipe.coverImageUrl}}" mode="aspectFill" />
  <view class="section-card detail-card">
    <view class="detail-title">{{recipe.name}}</view>
    <view wx:if="{{recipe.englishName}}" class="detail-subtitle">{{recipe.englishName}}</view>
    <view class="meta-row">
      <text class="tag">{{recipe.categoryName}}</text>
      <text wx:if="{{recipe.isFineDining}}" class="tag">Fine Dining</text>
    </view>
  </view>

  <view class="section-card detail-card">
    <view class="block-title">食材</view>
    <view wx:for="{{recipe.ingredients}}" wx:key="index" class="list-row">
      <text>{{item.name}}</text>
      <text>{{item.amount}}</text>
    </view>
  </view>

  <view class="section-card detail-card">
    <view class="block-title">做法</view>
    <view wx:for="{{recipe.steps}}" wx:key="index" class="step-item">{{index + 1}}. {{item}}</view>
  </view>

  <view class="section-card detail-card" wx:if="{{recipe.tips}}">
    <view class="block-title">注意事项</view>
    <view class="tips">{{recipe.tips}}</view>
  </view>

  <view class="action-row">
    <button bindtap="editRecipe">编辑</button>
    <button type="warn" bindtap="deleteRecipe">删除</button>
  </view>
</view>
```

`pages/detail/detail.wxss`
```css
.hero-image {
  width: 100%;
  height: 360rpx;
  border-radius: 24rpx;
  margin-bottom: 24rpx;
}

.detail-card {
  margin-bottom: 24rpx;
}

.detail-title {
  font-size: 40rpx;
  font-weight: 700;
}

.detail-subtitle {
  margin-top: 8rpx;
  color: #7c645e;
}

.block-title {
  margin-bottom: 16rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.list-row,
.action-row,
.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.step-item {
  margin-bottom: 16rpx;
  line-height: 1.6;
}

.action-row {
  margin-top: 24rpx;
}
```

- [ ] **Step 4: Run tests and smoke-check navigation**

Run: `node --test tests/recipe-presenters.test.js`

Expected: PASS with `2 tests passed`.

Manual check in WeChat DevTools:
1. Open the home page
2. Switch category tabs
3. Open one detail page
4. Edit the recipe and return
5. Delete the recipe and confirm it disappears from the list

Expected: list filtering respects category tabs, detail page renders all sections, and deleted records no longer appear on index/menu queries.

- [ ] **Step 5: Commit**

```bash
git add utils/recipe-presenters.js tests/recipe-presenters.test.js pages/index/index.json pages/index/index.js pages/index/index.wxml pages/index/index.wxss pages/detail/detail.json pages/detail/detail.js pages/detail/detail.wxml pages/detail/detail.wxss
git commit -m "feat: add recipe browsing and detail management"
```

---

### Task 6: Build the menu workbench and poster renderer

**Files:**
- Create: `utils/menu-layout.js`
- Create: `tests/menu-layout.test.js`
- Create: `utils/menu-poster.js`
- Create: `pages/menu/menu.json`
- Create: `pages/menu/menu.js`
- Create: `pages/menu/menu.wxml`
- Create: `pages/menu/menu.wxss`

- [ ] **Step 1: Write the failing test**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildMenuSections, assertPosterFits } = require('../utils/menu-layout');

test('buildMenuSections groups fine-dining recipes by category and drops empty groups', () => {
  const sections = buildMenuSections([
    { categoryName: 'Starter', name: '生蚝', englishName: 'Oyster' },
    { categoryName: 'Main', name: '鸭胸', englishName: 'Duck Breast' },
    { categoryName: 'Main', name: '和牛牛排', englishName: '' }
  ]);

  assert.deepEqual(sections, [
    {
      categoryName: 'Starter',
      items: [{ name: '生蚝', englishName: 'Oyster' }]
    },
    {
      categoryName: 'Main',
      items: [
        { name: '鸭胸', englishName: 'Duck Breast' },
        { name: '和牛牛排', englishName: '' }
      ]
    }
  ]);
});

test('assertPosterFits rejects layouts that exceed the height limit', () => {
  assert.throws(
    () => assertPosterFits(new Array(20).fill({ categoryName: 'Main', items: [{ name: '菜', englishName: '' }] }), 900),
    /已选菜品过多/
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/menu-layout.test.js`

Expected: FAIL with `Cannot find module '../utils/menu-layout'`.

- [ ] **Step 3: Write the minimal implementation**

`utils/menu-layout.js`
```js
function buildMenuSections(recipes) {
  const bucket = new Map();

  recipes.forEach((recipe) => {
    if (!bucket.has(recipe.categoryName)) {
      bucket.set(recipe.categoryName, []);
    }
    bucket.get(recipe.categoryName).push({
      name: recipe.name,
      englishName: recipe.englishName || ''
    });
  });

  return Array.from(bucket.entries()).map(([categoryName, items]) => ({
    categoryName,
    items
  }));
}

function estimatePosterHeight(sections) {
  return 220 + sections.reduce((sum, section) => sum + 80 + section.items.length * 92, 0);
}

function assertPosterFits(sections, maxHeight = 1200) {
  if (estimatePosterHeight(sections) > maxHeight) {
    throw new Error('已选菜品过多，请减少后再生成');
  }
}

module.exports = {
  buildMenuSections,
  estimatePosterHeight,
  assertPosterFits
};
```

`utils/menu-poster.js`
```js
const { estimatePosterHeight } = require('./menu-layout');

function drawMenuPoster(ctx, subtitle, sections, width = 750) {
  const height = estimatePosterHeight(sections);
  ctx.setFillStyle('#fffaf3');
  ctx.fillRect(0, 0, width, height);

  ctx.setFillStyle('#7a2d2d');
  ctx.setFontSize(40);
  ctx.setTextAlign('center');
  ctx.fillText('MENU', width / 2, 80);

  ctx.setFillStyle('#7c645e');
  ctx.setFontSize(24);
  ctx.fillText(subtitle || 'Today\'s Table', width / 2, 128);

  let cursorY = 200;
  sections.forEach((section) => {
    ctx.setFillStyle('#7a2d2d');
    ctx.setFontSize(26);
    ctx.fillText(section.categoryName, width / 2, cursorY);
    cursorY += 48;

    section.items.forEach((item) => {
      ctx.setFillStyle('#4b2e2b');
      ctx.setFontSize(30);
      ctx.fillText(item.name, width / 2, cursorY);
      cursorY += 36;

      if (item.englishName) {
        ctx.setFillStyle('#7c645e');
        ctx.setFontSize(20);
        ctx.fillText(item.englishName, width / 2, cursorY);
        cursorY += 28;
      }

      cursorY += 28;
    });

    cursorY += 20;
  });

  ctx.draw();
  return height;
}

module.exports = {
  drawMenuPoster
};
```

`pages/menu/menu.json`
```json
{
  "navigationBarTitleText": "菜单生成器"
}
```

`pages/menu/menu.js`
```js
const { listRecipes } = require('../../services/recipes');
const { buildMenuSections, assertPosterFits } = require('../../utils/menu-layout');
const { drawMenuPoster } = require('../../utils/menu-poster');

Page({
  data: {
    subtitle: '',
    recipes: [],
    selectedIds: [],
    sections: []
  },

  async onShow() {
    const recipes = await listRecipes({ fineOnly: true });
    this.setData({ recipes });
    this.renderPoster();
  },

  handleSubtitleInput(e) {
    this.setData({ subtitle: e.detail.value }, () => this.renderPoster());
  },

  handleSelectionChange(e) {
    this.setData({ selectedIds: e.detail.value }, () => this.renderPoster());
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

  async savePoster() {
    await wx.authorize({ scope: 'scope.writePhotosAlbum' });
    wx.canvasToTempFilePath({
      canvasId: 'menuPosterCanvas',
      success: ({ tempFilePath }) => {
        wx.saveImageToPhotosAlbum({ filePath: tempFilePath });
      }
    }, this);
  }
});
```

`pages/menu/menu.wxml`
```xml
<view class="container menu-page">
  <view class="section-card section">
    <view class="section-title">副标题</view>
    <input class="input" placeholder="例如 Friday Dinner" value="{{subtitle}}" bindinput="handleSubtitleInput" />
  </view>

  <view class="section-card section">
    <view class="section-title">选择菜品</view>
    <checkbox-group bindchange="handleSelectionChange">
      <block wx:for="{{recipes}}" wx:key="_id">
        <label class="checkbox-row">
          <checkbox value="{{item._id}}" checked="{{selectedIds.includes(item._id)}}" />
          <view>
            <view>{{item.categoryName}} · {{item.name}}</view>
            <view wx:if="{{item.englishName}}" class="english">{{item.englishName}}</view>
          </view>
        </label>
      </block>
    </checkbox-group>
  </view>

  <view class="section-card section">
    <view class="section-title">预览</view>
    <canvas canvas-id="menuPosterCanvas" class="poster-canvas"></canvas>
  </view>

  <button class="primary-button" bindtap="savePoster">保存到相册</button>
</view>
```

`pages/menu/menu.wxss`
```css
.menu-page {
  padding-bottom: 64rpx;
}

.section {
  margin-bottom: 24rpx;
}

.section-title {
  margin-bottom: 16rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.input {
  width: 100%;
  box-sizing: border-box;
  padding: 20rpx;
  border-radius: 16rpx;
  background: #f7f1e8;
}

.checkbox-row {
  display: flex;
  gap: 16rpx;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #efe2d2;
}

.english {
  margin-top: 6rpx;
  color: #7c645e;
  font-size: 24rpx;
}

.poster-canvas {
  width: 100%;
  height: 1200rpx;
  border-radius: 16rpx;
  background: #fffaf3;
}
```

- [ ] **Step 4: Run tests and smoke-check poster export**

Run: `node --test tests/menu-layout.test.js`

Expected: PASS with `2 tests passed`.

Manual check in WeChat DevTools:
1. Open `pages/menu/menu`
2. Confirm only `isFineDining === true` recipes appear
3. Select recipes across multiple categories
4. Edit the subtitle
5. Save the poster to the photo album

Expected: poster redraws immediately, section titles stay centered, long selections show the `已选菜品过多，请减少后再生成` toast, and album export succeeds after permission is granted.

- [ ] **Step 5: Commit**

```bash
git add utils/menu-layout.js tests/menu-layout.test.js utils/menu-poster.js pages/menu/menu.json pages/menu/menu.js pages/menu/menu.wxml pages/menu/menu.wxss
git commit -m "feat: add finedining menu poster generator"
```

---

### Task 7: Run the full regression pass and verify spec coverage in the app

**Files:**
- Modify: `pages/index/index.js`
- Modify: `pages/add/add.js`
- Modify: `pages/detail/detail.js`
- Modify: `pages/menu/menu.js`

- [ ] **Step 1: Write the failing regression test bundle**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCategoryTabs } = require('../utils/recipe-presenters');
const { validateRecipeForm, createEmptyRecipeForm } = require('../utils/recipe-form');
const { buildSoftDeletePayload } = require('../utils/recipe-payload');
const { buildMenuSections } = require('../utils/menu-layout');

test('regression bundle checks the core MVP helpers together', () => {
  assert.equal(buildCategoryTabs([{ _id: 'c1', name: 'Starter' }]).length, 2);
  assert.equal(validateRecipeForm(createEmptyRecipeForm()).valid, false);
  assert.equal(buildSoftDeletePayload(new Date('2026-03-26T00:00:00.000Z')).status, 'deleted');
  assert.equal(buildMenuSections([{ categoryName: 'Main', name: '鸭胸', englishName: '' }]).length, 1);
});
```

- [ ] **Step 2: Run the full test suite**

Run: `npm test`

Expected: PASS for all six focused test files plus the regression bundle.

- [ ] **Step 3: Make the small integration fixes that the regression/manual pass exposes**

If the smoke pass exposes stale page state, apply these exact fixes:

`pages/index/index.js`
```js
async onPullDownRefresh() {
  await this.onShow();
  wx.stopPullDownRefresh();
}
```

`pages/add/add.js`
```js
async handleSave() {
  const check = validateRecipeForm(this.data.form);
  if (!check.valid) {
    wx.showToast({ title: check.message, icon: 'none' });
    return;
  }

  this.setData({ saving: true });
  await saveRecipe(this.data.form, this.data.recipeId);
  this.setData({ saving: false });
  wx.showToast({ title: '已保存', icon: 'success' });
  setTimeout(() => wx.navigateBack(), 300);
}
```

`pages/detail/detail.js`
```js
async onShow() {
  if (!this.data.recipeId) return;
  const recipe = await getRecipe(this.data.recipeId);
  this.setData({ recipe });
}
```

`pages/menu/menu.js`
```js
async onPullDownRefresh() {
  await this.onShow();
  wx.stopPullDownRefresh();
}
```

- [ ] **Step 4: Run the full test suite and final manual acceptance pass**

Run: `npm test`

Expected: PASS for all tests.

Manual acceptance checklist in WeChat DevTools:
1. First launch seeds default categories for the current user.
2. Adding a custom category immediately makes it selectable.
3. Adding/editing a recipe persists ingredients, steps, and notes.
4. Index tabs filter by category and hide deleted recipes.
5. Detail delete uses soft delete behavior.
6. Menu page only lists Fine Dining recipes and exports a poster.

Expected: every checklist item passes with no console errors.

- [ ] **Step 5: Commit**

```bash
git add pages/index/index.js pages/add/add.js pages/detail/detail.js pages/menu/menu.js tests/*.test.js
git commit -m "test: complete finedine mvp regression pass"
```

---

## Self-Review

### 1. Spec coverage
- Recipe CRUD: Task 3, Task 4, Task 5
- Default + custom categories: Task 1, Task 2, Task 4, Task 5
- Cover image upload: Task 4
- Soft delete: Task 3, Task 5, Task 7
- Index / add-edit / detail / menu pages: Task 4, Task 5, Task 6
- Fine Dining filter and menu subtitle: Task 6
- User-scoped data: Task 2, Task 3
- Menu poster visual rules and height guard: Task 6
- Manual verification for end-to-end flows: Task 4, Task 5, Task 6, Task 7

No uncovered spec items remain.

### 2. Placeholder scan
- No `TBD`, `TODO`, or “implement later” placeholders remain.
- Every code-changing step includes concrete code.
- Every execution step includes exact commands and expected outcomes.

### 3. Type consistency
- Category records consistently use `_id`, `key`, `name`, `isSystem`, `sortOrder`, `createTime`.
- Recipe records consistently use `categoryId`, `categoryName`, `ingredients`, `steps`, `tips`, `status`.
- Soft delete consistently uses `status: 'deleted'`.
- Menu layout consistently consumes `categoryName`, `name`, and `englishName`.
