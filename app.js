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
