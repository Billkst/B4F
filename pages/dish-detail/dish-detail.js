// @file pages/dish-detail/dish-detail.js
// @desc 菜品详情页 - 展示与加购
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

Page({
  data: {
    dish: null,
    quantity: 1,
    isLoading: true,
    showAddAnimation: false,
    relatedDishes: []
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      this.loadDishDetail(id);
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  // 加载菜品详情
  async loadDishDetail(id) {
    this.setData({ isLoading: true });
    
    try {
      const db = wx.cloud.database();
      const res = await db.collection('dishes').doc(id).get();
      
      this.setData({ 
        dish: res.data,
        isLoading: false 
      });
      
      // 加载相关推荐
      this.loadRelatedDishes(res.data.category, id);
    } catch (err) {
      console.error('加载详情失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ isLoading: false });
    }
  },

  // 加载相关推荐
  async loadRelatedDishes(category, excludeId) {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('dishes')
        .where({
          category: category,
          _id: db.command.neq(excludeId),
          isAvailable: true
        })
        .limit(3)
        .get();
      
      this.setData({ relatedDishes: res.data });
    } catch (err) {
      console.error('加载推荐失败:', err);
    }
  },

  // 改变数量
  changeQuantity(e) {
    const delta = parseInt(e.currentTarget.dataset.delta);
    let quantity = this.data.quantity + delta;
    if (quantity < 1) quantity = 1;
    if (quantity > 99) quantity = 99;
    this.setData({ quantity });
  },

  // 直接输入数量
  onQuantityInput(e) {
    let value = parseInt(e.detail.value);
    if (isNaN(value) || value < 1) value = 1;
    if (value > 99) value = 99;
    this.setData({ quantity: value });
  },

  // 添加到购物车
  addToCart() {
    const { dish, quantity } = this.data;
    
    if (!dish || !dish.isAvailable) {
      wx.showToast({ title: '商品暂不可用', icon: 'none' });
      return;
    }
    
    // 添加动画效果
    this.setData({ showAddAnimation: true });
    setTimeout(() => this.setData({ showAddAnimation: false }), 500);
    
    // 添加到购物车
    for (let i = 0; i < quantity; i++) {
      app.addToCart(dish);
    }
    
    // 震动反馈（如果支持）
    if (wx.vibrateShort) {
      wx.vibrateShort({ type: 'light' });
    }
    
    // 显示成功提示
    wx.showToast({ 
      title: `已添加${quantity}份到购物车`, 
      icon: 'success',
      duration: 2000
    });
    
    // 延迟返回
    setTimeout(() => {
      // 更新购物车TabBar角标
      const cart = app.globalData.cart;
      if (cart.totalCount > 0) {
        wx.setTabBarBadge({
          index: 1,
          text: String(cart.totalCount)
        });
      }
      
      wx.navigateBack();
    }, 1500);
  },

  // 跳转到其他菜品
  goToRelated(e) {
    const dishId = e.currentTarget.dataset.id;
    wx.redirectTo({
      url: `/pages/dish-detail/dish-detail?id=${dishId}`
    });
  },

  // 预览图片
  previewImage() {
    const { dish } = this.data;
    if (dish && dish.image) {
      wx.previewImage({
        urls: [dish.image],
        current: dish.image
      });
    }
  },

  // 分享给好友
  onShareAppMessage() {
    const { dish } = this.data;
    return {
      title: `推荐给你：${dish.name}`,
      path: `/pages/dish-detail/dish-detail?id=${dish._id}`,
      imageUrl: dish.image
    };
  }
});