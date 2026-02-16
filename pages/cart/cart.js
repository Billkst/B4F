// @file pages/cart/cart.js
// @desc 购物车页面 - 购物车管理与结算
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

Page({
  data: {
    cartItems: [],
    totalCount: 0,
    totalPrice: 0,
    isEmpty: true,
    isEditing: false,
    selectedItems: []
  },

  onLoad() {
    this.loadCartData();
  },

  onShow() {
    this.loadCartData();
    this.updateTabBarBadge();
  },

  // 加载购物车数据
  loadCartData() {
    const cart = app.globalData.cart;
    this.setData({
      cartItems: cart.items,
      totalCount: cart.totalCount,
      totalPrice: cart.totalPrice,
      isEmpty: cart.items.length === 0
    });
  },

  // 更新TabBar角标
  updateTabBarBadge() {
    const cart = app.globalData.cart;
    if (cart.totalCount > 0) {
      wx.setTabBarBadge({
        index: 1,
        text: String(cart.totalCount)
      });
    } else {
      wx.removeTabBarBadge({ index: 1 });
    }
  },

  // 改变数量
  changeQuantity(e) {
    const { id, delta } = e.currentTarget.dataset;
    const item = this.data.cartItems.find(item => item.dishId === id);
    
    if (!item) return;
    
    let newQuantity = item.quantity + parseInt(delta);
    if (newQuantity < 1) {
      // 如果数量减到0，询问是否删除
      wx.showModal({
        title: '提示',
        content: '确定要删除这个商品吗？',
        success: (res) => {
          if (res.confirm) {
            this.removeItem(id);
          }
        }
      });
      return;
    }
    
    if (newQuantity > 99) newQuantity = 99;
    
    app.updateCartItem(id, newQuantity);
    this.loadCartData();
    this.updateTabBarBadge();
  },

  // 直接输入数量
  onQuantityInput(e) {
    const { id } = e.currentTarget.dataset;
    let value = parseInt(e.detail.value);
    
    if (isNaN(value) || value < 1) value = 1;
    if (value > 99) value = 99;
    
    app.updateCartItem(id, value);
    this.loadCartData();
    this.updateTabBarBadge();
  },

  // 删除商品
  removeItem(id) {
    app.updateCartItem(id, 0);
    this.loadCartData();
    this.updateTabBarBadge();
    
    wx.showToast({
      title: '已删除',
      icon: 'success',
      duration: 1500
    });
  },

  // 长按删除
  onLongPressDelete(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除商品',
      content: `确定要删除"${name}"吗？`,
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          this.removeItem(id);
        }
      }
    });
  },

  // 清空购物车
  clearCart() {
    if (this.data.isEmpty) return;
    
    wx.showModal({
      title: '清空购物车',
      content: '确定要清空购物车吗？',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          app.clearCart();
          this.loadCartData();
          this.updateTabBarBadge();
          
          wx.showToast({
            title: '已清空',
            icon: 'success'
          });
        }
      }
    });
  },

  // 去结算
  onCheckout() {
    if (this.data.isEmpty) {
      wx.showToast({
        title: '购物车是空的',
        icon: 'none'
      });
      return;
    }
    
    // 设置全局状态并跳转到订单Tab
    app.globalData.orderMode = 'checkout';
    wx.switchTab({
      url: '/pages/order/order'
    });
  },

  // 继续购物
  continueShopping() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  // 去逛逛（空状态时）
  goShopping() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  // 返回菜单（兼容order页面调用）
  backToCart() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  }
});