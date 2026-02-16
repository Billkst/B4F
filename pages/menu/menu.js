// @file pages/menu/menu.js
// @desc 菜单首页逻辑
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

Page({
  data: {
    // 分类数据
    categories: [
      { id: 'all', name: '全部', icon: '🍽️' },
      { id: 'hot', name: '热门', icon: '🔥' },
      { id: 'staple', name: '主食', icon: '🍚' },
      { id: 'meat', name: '荤菜', icon: '🥩' },
      { id: 'vegetable', name: '素菜', icon: '🥬' },
      { id: 'soup', name: '汤羹', icon: '🍲' },
      { id: 'drink', name: '饮品', icon: '🥤' },
      { id: 'dessert', name: '甜点', icon: '🍰' }
    ],
    currentCategory: 'all',
    
    // 搜索
    searchKeyword: '',
    
    // 菜品列表
    dishes: [],
    isLoading: false,
    isRefreshing: false,
    isLoadingMore: false,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadDishes();
  },

  onShow() {
    // 刷新购物车数量
    this.updateCartBadge();
  },

  // 加载菜品列表
  async loadDishes(refresh = false) {
    if (this.data.isLoading) return;
    
    this.setData({ isLoading: true });
    
    try {
      const db = wx.cloud.database();
      let query = db.collection('dishes');
      
      // 分类筛选
      if (this.data.currentCategory !== 'all') {
        if (this.data.currentCategory === 'hot') {
          query = query.orderBy('orderCount', 'desc');
        } else {
          query = query.where({ category: this.data.currentCategory });
        }
      }
      
      // 搜索筛选
      if (this.data.searchKeyword) {
        query = query.where({
          name: db.RegExp({
            regexp: this.data.searchKeyword,
            options: 'i'
          })
        });
      }
      
      // 只显示上架的菜品
      query = query.where({ isAvailable: true });
      
      // 分页
      const skip = refresh ? 0 : (this.data.page - 1) * this.data.pageSize;
      
      const res = await query
        .skip(skip)
        .limit(this.data.pageSize)
        .orderBy('createdAt', 'desc')
        .get();
      
      // 处理图片 URL，确保有效
      const newDishes = res.data.map(dish => ({
        ...dish,
        // 如果没有图片，使用默认占位图
        image: dish.image || '/images/default-dish.png'
      }));
      
      this.setData({
        dishes: refresh ? newDishes : [...this.data.dishes, ...newDishes],
        hasMore: newDishes.length === this.data.pageSize,
        page: refresh ? 2 : this.data.page + 1,
        isLoading: false,
        isRefreshing: false,
        isLoadingMore: false
      });
      
    } catch (err) {
      console.error('加载菜品失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({
        isLoading: false,
        isRefreshing: false,
        isLoadingMore: false
      });
    }
  },

  // 切换分类
  switchCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({
      currentCategory: categoryId,
      dishes: [],
      page: 1,
      hasMore: true
    });
    this.loadDishes(true);
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  // 执行搜索
  onSearch() {
    this.setData({
      dishes: [],
      page: 1,
      hasMore: true
    });
    this.loadDishes(true);
  },

  // 清空搜索
  clearSearch() {
    this.setData({
      searchKeyword: '',
      dishes: [],
      page: 1,
      hasMore: true
    });
    this.loadDishes(true);
  },

  // 下拉刷新
  onRefresh() {
    this.setData({ isRefreshing: true, page: 1 });
    this.loadDishes(true);
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.isLoadingMore) {
      this.setData({ isLoadingMore: true });
      this.loadDishes();
    }
  },

  // 跳转到详情
  goToDetail(e) {
    const dishId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/dish-detail/dish-detail?id=${dishId}`
    });
  },

  // 添加到购物车
  addToCart(e) {
    const dish = e.currentTarget.dataset.dish;
    
    // 添加到全局购物车
    app.addToCart(dish);
    
    // 更新TabBar购物车角标
    this.updateCartBadge();
    
    // 显示提示
    wx.showToast({
      title: '已加入购物车',
      icon: 'success',
      duration: 1500
    });
  },

  // 更新购物车角标
  updateCartBadge() {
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

  // 显示管理员入口
  showAdminModal() {
    wx.showModal({
      title: '管理员入口',
      content: '是否进入管理后台？',
      success: (res) => {
        if (res.confirm) {
          app.switchMode('admin');
          wx.navigateTo({
            url: '/pages/admin/admin'
          });
        }
      }
    });
  },

  // 图片加载失败处理
  onImageError(e) {
    const { index } = e.currentTarget.dataset;
    const dishes = this.data.dishes;
    if (dishes[index]) {
      dishes[index].image = '/images/default-dish.png';
      this.setData({ dishes });
    }
  }
});
