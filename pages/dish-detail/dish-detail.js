// 菜品详情页
const app = getApp();

Page({
  data: {
    dish: null,
    quantity: 1
  },

  onLoad(options) {
    const { id } = options;
    this.loadDishDetail(id);
  },

  async loadDishDetail(id) {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('dishes').doc(id).get();
      this.setData({ dish: res.data });
    } catch (err) {
      console.error('加载详情失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  changeQuantity(e) {
    const delta = parseInt(e.currentTarget.dataset.delta);
    let quantity = this.data.quantity + delta;
    if (quantity < 1) quantity = 1;
    if (quantity > 99) quantity = 99;
    this.setData({ quantity });
  },

  addToCart() {
    const { dish, quantity } = this.data;
    for (let i = 0; i < quantity; i++) {
      app.addToCart(dish);
    }
    wx.showToast({ title: `已添加${quantity}份`, icon: 'success' });
    setTimeout(() => wx.navigateBack(), 1500);
  }
});
