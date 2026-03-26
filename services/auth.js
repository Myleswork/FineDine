let cachedUserId = '';

async function getUserId() {
  const app = getApp();
  const existingUserId = app && app.globalData ? app.globalData.userId : '';

  if (cachedUserId) {
    return cachedUserId;
  }

  if (existingUserId) {
    cachedUserId = existingUserId;
    return cachedUserId;
  }

  const { result } = await wx.cloud.callFunction({ name: 'getOpenId' });
  cachedUserId = result.openid;

  if (app && app.globalData) {
    app.globalData.userId = result.openid;
  }

  return cachedUserId;
}

module.exports = {
  getUserId
};
