// @file pages/order/order.js
// @desc 订单页面 - 下单确认与订单列表
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

// 状态映射
const STATUS_MAP = {
  'pending': { text: '待确认', color: '#FFA500' },
  'confirmed': { text: '已确认', color: '#1890FF' },
  'completed': { text: '已完成', color: '#52C41A' },
  'cancelled': { text: '已取消', color: '#999999' }
};

Page({
  data: {
    // 页面模式: 'checkout' | 'list'
    mode: 'list',

    // 订单列表模式数据
    currentTab: 'all',
    tabs: [
      { id: 'all', name: '全部' },
      { id: 'pending', name: '待确认' },
      { id: 'confirmed', name: '进行中' },
      { id: 'completed', name: '已完成' }
    ],
    orders: [],
    isLoading: false,
    page: 1,
    hasMore: true,

    // 下单确认模式数据
    cartItems: [],
    totalCount: 0,
    totalPrice: 0,
    remark: '',
    isSubmitting: false,
    showCelebration: false
  },

  onLoad(options) {
    const { type } = options;

    if (type === 'checkout') {
      // 下单确认模式
      this.initCheckoutMode();
    } else {
      // 订单列表模式
      this.initListMode();
    }
  },

  onShow() {
    // 检查是否有来自购物车的结算请求
    if (app.globalData.orderMode === 'checkout') {
      app.globalData.orderMode = null; // 清除标志
      this.initCheckoutMode();
    } else if (this.data.mode === 'list') {
      // 列表模式下刷新数据
      this.loadOrders(true);
    }
  },

  // ========== 下单确认模式 ==========

  initCheckoutMode() {
    const cart = app.globalData.cart;

    if (cart.items.length === 0) {
      wx.showToast({
        title: '购物车是空的',
        icon: 'none'
      });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/menu/menu' });
      }, 1500);
      return;
    }

    this.setData({
      mode: 'checkout',
      cartItems: cart.items,
      totalCount: cart.totalCount,
      totalPrice: cart.totalPrice,
      showCelebration: false // 重置庆祝状态
    });
  },

  // 备注输入
  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  // 提交订单
  async submitOrder() {
    if (this.data.isSubmitting) return;

    this.setData({ isSubmitting: true });

    try {
      const { cartItems, totalPrice, remark } = this.data;

      // 调用云函数创建订单
      const res = await wx.cloud.callFunction({
        name: 'orders',
        data: {
          action: 'create',
          data: {
            items: cartItems,
            totalPrice,
            remark
          }
        }
      });

      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }

      // 清空购物车
      app.clearCart();

      // 显示庆祝动画
      this.setData({ showCelebration: true });

      // 震动反馈
      if (wx.vibrateLong) {
        wx.vibrateLong();
      }

      // 延迟后切换回列表模式
      setTimeout(() => {
        this.initListMode();
      }, 2500);

    } catch (err) {
      console.error('下单失败:', err);
      wx.showToast({
        title: err.message || '下单失败',
        icon: 'none'
      });
      this.setData({ isSubmitting: false });
    }
  },

  // 返回菜单/去点餐
  backToCart() {
    wx.switchTab({
      url: '/pages/menu/menu'
    });
  },

  // ========== 订单列表模式 ==========

  initListMode() {
    this.setData({ mode: 'list' });
    this.loadOrders(true);
  },

  // 加载订单列表
  async loadOrders(refresh = false) {
    if (this.data.isLoading) return;

    this.setData({ isLoading: true });

    try {
      const page = refresh ? 1 : this.data.page;
      const status = this.data.currentTab === 'all' ? null : this.data.currentTab;

      const res = await wx.cloud.callFunction({
        name: 'orders',
        data: {
          action: 'getList',
          data: {
            status,
            page,
            limit: 10
          }
        }
      });

      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }

      const { data, pagination } = res.result;

      // 格式化数据
      const formattedOrders = data.map(order => ({
        ...order,
        statusText: STATUS_MAP[order.status]?.text || order.status,
        statusColor: STATUS_MAP[order.status]?.color || '#999999',
        createTime: this.formatTime(order.createdAt)
      }));

      this.setData({
        orders: refresh ? formattedOrders : [...this.data.orders, ...formattedOrders],
        page: page + 1,
        hasMore: pagination.hasMore,
        isLoading: false
      });

    } catch (err) {
      console.error('加载订单失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ isLoading: false });
    }
  },

  // 切换标签
  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({
      currentTab: tabId,
      orders: [],
      page: 1,
      hasMore: true
    });
    this.loadOrders(true);
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadOrders();
    }
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    // 可以跳转到详情页，这里先简单显示
    wx.showModal({
      title: '订单详情',
      content: '功能开发中...',
      showCancel: false
    });
  },

  // 更新订单状态（管理员功能）
  async updateOrderStatus(e) {
    const { id: orderId, status } = e.currentTarget.dataset;

    try {
      const res = await wx.cloud.callFunction({
        name: 'orders',
        data: {
          action: 'updateStatus',
          data: { orderId, status }
        }
      });

      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }

      wx.showToast({
        title: '状态更新成功',
        icon: 'success'
      });

      // 刷新列表
      this.loadOrders(true);

    } catch (err) {
      wx.showToast({
        title: err.message || '更新失败',
        icon: 'none'
      });
    }
  },

  // 格式化时间
  formatTime(dateObj) {
    if (!dateObj) return '';

    // 处理云数据库返回的日期格式
    let date;
    if (typeof dateObj === 'object' && dateObj.$date) {
      date = new Date(dateObj.$date);
    } else if (typeof dateObj === 'string') {
      date = new Date(dateObj);
    } else {
      date = new Date(dateObj);
    }

    const now = new Date();
    const diff = now - date;

    // 小于1分钟
    if (diff < 60000) {
      return '刚刚';
    }
    // 小于1小时
    if (diff < 3600000) {
      return Math.floor(diff / 60000) + '分钟前';
    }
    // 小于24小时
    if (diff < 86400000) {
      return Math.floor(diff / 3600000) + '小时前';
    }

    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${month}-${day} ${hours}:${minutes}`;
  }
});
