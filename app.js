// @file app.js
// @desc 小程序应用入口，全局状态管理
// @author AI_Architect
// @date 2026-02-16

App({
  globalData: {
    // 用户模式：'admin' 或 'consumer'
    userMode: 'consumer',
    // 购物车数据
    cart: {
      items: [],
      totalCount: 0,
      totalPrice: 0
    },
    // 系统配置
    config: {
      // 是否开启云开发
      useCloud: true,
      // 环境ID
      env: 'cloud1-5gkrnpz78e2bbb04'
    }
  },

  onLaunch() {
    console.log('小程序启动 - 宠女友点餐系统');
    
    // 初始化云开发
    if (this.globalData.config.useCloud) {
      this.initCloud();
    }
    
    // 从本地存储恢复购物车数据
    this.restoreCart();
    
    // 检查是否首次启动（用于显示引导或特殊动画）
    this.checkFirstLaunch();
  },

  // 初始化云开发环境
  initCloud() {
    if (!wx.cloud) {
      console.error('微信版本过低，不支持云开发');
      return;
    }
    
    wx.cloud.init({
      env: this.globalData.config.env || '',
      traceUser: true
    });
    
    console.log('云开发初始化完成');
  },

  // 从本地存储恢复购物车
  restoreCart() {
    try {
      const cartData = wx.getStorageSync('cart');
      if (cartData) {
        this.globalData.cart = JSON.parse(cartData);
        console.log('购物车数据已恢复:', this.globalData.cart);
      }
    } catch (e) {
      console.error('恢复购物车失败:', e);
    }
  },

  // 保存购物车到本地存储
  saveCart() {
    try {
      wx.setStorageSync('cart', JSON.stringify(this.globalData.cart));
    } catch (e) {
      console.error('保存购物车失败:', e);
    }
  },

  // 添加到购物车
  addToCart(dish) {
    const cart = this.globalData.cart;
    const existingItem = cart.items.find(item => item.dishId === dish._id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({
        dishId: dish._id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        quantity: 1
      });
    }
    
    this.updateCartSummary();
    this.saveCart();
    
    return cart;
  },

  // 更新购物车数量
  updateCartItem(dishId, quantity) {
    const cart = this.globalData.cart;
    const item = cart.items.find(item => item.dishId === dishId);
    
    if (item) {
      if (quantity <= 0) {
        cart.items = cart.items.filter(item => item.dishId !== dishId);
      } else {
        item.quantity = quantity;
      }
      
      this.updateCartSummary();
      this.saveCart();
    }
    
    return cart;
  },

  // 清空购物车
  clearCart() {
    this.globalData.cart = {
      items: [],
      totalCount: 0,
      totalPrice: 0
    };
    this.saveCart();
  },

  // 更新购物车汇总信息
  updateCartSummary() {
    const cart = this.globalData.cart;
    cart.totalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalPrice = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  // 检查是否首次启动
  checkFirstLaunch() {
    const hasLaunched = wx.getStorageSync('hasLaunched');
    if (!hasLaunched) {
      wx.setStorageSync('hasLaunched', true);
      this.globalData.isFirstLaunch = true;
    } else {
      this.globalData.isFirstLaunch = false;
    }
  },

  // 切换用户模式
  switchMode(mode) {
    if (['admin', 'consumer'].includes(mode)) {
      this.globalData.userMode = mode;
      return true;
    }
    return false;
  }
});
