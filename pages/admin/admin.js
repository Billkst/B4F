// @file pages/admin/admin.js
// @desc 管理后台 - 菜品CRUD管理与订单管理
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

// 预设分类
const PRESET_CATEGORIES = [
  { id: 'staple', name: '主食', icon: '🍚' },
  { id: 'meat', name: '荤菜', icon: '🥩' },
  { id: 'vegetable', name: '素菜', icon: '🥬' },
  { id: 'soup', name: '汤羹', icon: '🍲' },
  { id: 'drink', name: '饮品', icon: '🥤' },
  { id: 'dessert', name: '甜点', icon: '🍰' },
  { id: 'other', name: '其他', icon: '🍽️' }
];

Page({
  data: {
    // 当前模块: dishes | orders
    currentModule: 'dishes',
    
    dishes: [],
    categories: PRESET_CATEGORIES,
    currentCategory: 'all',
    isLoading: false,
    page: 1,
    hasMore: true,
    
    // 订单管理数据
    orders: [],
    orderStatus: 'all',
    isLoadingOrders: false,
    orderPage: 1,
    hasMoreOrders: true,
    
    // 编辑弹窗
    showEditModal: false,
    isEditing: false,
    editForm: {
      name: '',
      price: '',
      category: 'other',
      description: '',
      image: '',
      isSurprise: false,
      isAvailable: true
    },
    tempImagePath: '',
    isUploading: false
  },

  onLoad() {
    this.checkAdminMode();
  },

  onShow() {
    if (this.data.currentModule === 'dishes') {
      this.loadDishes(true);
    } else {
      this.loadOrders(true);
    }
  },

  checkAdminMode() {
    if (app.globalData.userMode !== 'admin') {
      wx.showModal({
        title: '提示',
        content: '您当前不在管理模式下，是否切换？',
        success: (res) => {
          if (res.confirm) {
            app.switchMode('admin');
          } else {
            wx.navigateBack();
          }
        }
      });
    }
  },

  // ========== 模块切换 ==========
  
  switchModule(e) {
    const module = e.currentTarget.dataset.module;
    this.setData({ currentModule: module });
    
    if (module === 'dishes') {
      if (this.data.dishes.length === 0) {
        this.loadDishes(true);
      }
    } else {
      if (this.data.orders.length === 0) {
        this.loadOrders(true);
      }
    }
  },
  
  // ========== 菜品管理 ==========

  async loadDishes(refresh = false) {
    if (this.data.isLoading) return;
    
    this.setData({ isLoading: true });
    
    try {
      const page = refresh ? 1 : this.data.page;
      const category = this.data.currentCategory === 'all' ? null : this.data.currentCategory;
      
      const res = await wx.cloud.callFunction({
        name: 'dishes',
        data: {
          action: 'getList',
          data: {
            category,
            page,
            limit: 20,
            onlyAvailable: false
          }
        }
      });
      
      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }
      
      const { data, pagination } = res.result;
      
      const formattedDishes = data.map(dish => ({
        ...dish,
        categoryName: this.getCategoryName(dish.category),
        formattedPrice: parseFloat(dish.price).toFixed(2)
      }));
      
      this.setData({
        dishes: refresh ? formattedDishes : [...this.data.dishes, ...formattedDishes],
        page: page + 1,
        hasMore: pagination.hasMore,
        isLoading: false
      });
      
    } catch (err) {
      console.error('加载菜品失败:', err);
      wx.showToast({
        title: err.message || '加载失败',
        icon: 'none'
      });
      this.setData({ isLoading: false });
    }
  },

  getCategoryName(categoryId) {
    const category = PRESET_CATEGORIES.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  },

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

  loadMore() {
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadDishes();
    }
  },

  // ========== 添加/编辑菜品 ==========

  openAddModal() {
    this.setData({
      showEditModal: true,
      isEditing: false,
      editForm: {
        name: '',
        price: '',
        category: 'other',
        description: '',
        image: '',
        isSurprise: false,
        isAvailable: true
      },
      tempImagePath: ''
    });
  },

  openEditModal(e) {
    const dishId = e.currentTarget.dataset.id;
    const dish = this.data.dishes.find(d => d._id === dishId);
    
    if (!dish) {
      wx.showToast({
        title: '数据错误，请刷新',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showEditModal: true,
      isEditing: true,
      editForm: {
        _id: dish._id,
        name: dish.name,
        price: String(dish.price),
        category: dish.category,
        description: dish.description || '',
        image: dish.image || '',
        isSurprise: dish.isSurprise || false,
        isAvailable: dish.isAvailable !== false
      },
      tempImagePath: dish.image || ''
    });
  },

  closeEditModal() {
    this.setData({ showEditModal: false });
  },

  preventBubble() {},

  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({ [`editForm.${field}`]: value });
  },

  onCategorySelect(e) {
    const categoryId = e.currentTarget.dataset.id;
    this.setData({ 'editForm.category': categoryId });
  },

  onSwitchChange(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({ [`editForm.${field}`]: value });
  },

  async chooseImage() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera']
      });
      const tempFilePath = res.tempFiles[0].tempFilePath;
      this.setData({ tempImagePath: tempFilePath });
    } catch (err) {
      console.log('用户取消选择图片');
    }
  },

  async uploadImage() {
    const { tempImagePath, editForm } = this.data;
    if (!tempImagePath || tempImagePath === editForm.image) {
      return editForm.image;
    }
    
    this.setData({ isUploading: true });
    
    try {
      const res = await wx.cloud.uploadFile({
        cloudPath: `dishes/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`,
        filePath: tempImagePath
      });
      this.setData({ isUploading: false });
      return res.fileID;
    } catch (err) {
      console.error('上传图片失败:', err);
      this.setData({ isUploading: false });
      throw new Error('图片上传失败');
    }
  },

  async saveDish() {
    const { isEditing, editForm } = this.data;
    
    if (!editForm.name.trim()) {
      wx.showToast({ title: '请输入菜品名称', icon: 'none' });
      return;
    }
    
    if (!editForm.price || isNaN(parseFloat(editForm.price))) {
      wx.showToast({ title: '请输入有效的价格', icon: 'none' });
      return;
    }
    
    wx.showLoading({ title: '保存中...' });
    
    try {
      let imageUrl = editForm.image;
      if (this.data.tempImagePath && this.data.tempImagePath !== editForm.image) {
        imageUrl = await this.uploadImage();
      }
      
      const dishData = {
        name: editForm.name.trim(),
        price: parseFloat(editForm.price),
        category: editForm.category,
        description: editForm.description.trim(),
        image: imageUrl,
        isSurprise: editForm.isSurprise,
        isAvailable: editForm.isAvailable
      };
      
      let res;
      if (isEditing) {
        res = await wx.cloud.callFunction({
          name: 'dishes',
          data: {
            action: 'update',
            data: { dishId: editForm._id, ...dishData }
          }
        });
      } else {
        res = await wx.cloud.callFunction({
          name: 'dishes',
          data: { action: 'create', data: dishData }
        });
      }
      
      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }
      
      wx.showToast({
        title: isEditing ? '更新成功' : '添加成功',
        icon: 'success'
      });
      
      this.closeEditModal();
      this.loadDishes(true);
      
    } catch (err) {
      console.error('保存失败:', err);
      wx.showToast({ title: err.message || '保存失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  // ========== 删除/下架菜品 ==========

  deleteDish(e) {
    const dishId = e.currentTarget.dataset.id;
    const dish = this.data.dishes.find(d => d._id === dishId);
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${dish.name}"吗？`,
      confirmColor: '#FF6B6B',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await wx.cloud.callFunction({
              name: 'dishes',
              data: { action: 'delete', data: { dishId } }
            });
            
            if (result.result.code !== 0) {
              throw new Error(result.result.message);
            }
            
            wx.showToast({ title: '删除成功', icon: 'success' });
            this.loadDishes(true);
          } catch (err) {
            wx.showToast({ title: err.message || '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  async toggleAvailability(e) {
    const dishId = e.currentTarget.dataset.id;
    const dish = this.data.dishes.find(d => d._id === dishId);
    const newStatus = !dish.isAvailable;
    
    try {
      const res = await wx.cloud.callFunction({
        name: 'dishes',
        data: {
          action: 'update',
          data: { dishId, isAvailable: newStatus }
        }
      });
      
      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }
      
      wx.showToast({
        title: newStatus ? '已上架' : '已下架',
        icon: 'success'
      });
      
      this.loadDishes(true);
    } catch (err) {
      wx.showToast({ title: err.message || '操作失败', icon: 'none' });
    }
  },

  // ========== 订单管理 ==========

  switchOrderStatus(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      orderStatus: status,
      orders: [],
      orderPage: 1,
      hasMoreOrders: true
    });
    this.loadOrders(true);
  },
  
  async loadOrders(refresh = false) {
    if (this.data.isLoadingOrders) return;
    
    this.setData({ isLoadingOrders: true });
    
    try {
      const page = refresh ? 1 : this.data.orderPage;
      const status = this.data.orderStatus === 'all' ? null : this.data.orderStatus;
      
      const res = await wx.cloud.callFunction({
        name: 'orders',
        data: {
          action: 'getList',
          data: { status, page, limit: 20 }
        }
      });
      
      if (res.result.code !== 0) {
        throw new Error(res.result.message);
      }
      
      const { data, pagination } = res.result;
      
      const STATUS_MAP = {
        'pending': { text: '待确认', color: '#FFA500' },
        'confirmed': { text: '进行中', color: '#1890FF' },
        'completed': { text: '已完成', color: '#52C41A' },
        'cancelled': { text: '已取消', color: '#999999' }
      };
      
      const formattedOrders = data.map(order => ({
        ...order,
        statusText: STATUS_MAP[order.status]?.text || order.status,
        statusColor: STATUS_MAP[order.status]?.color || '#999999',
        createTime: this.formatOrderTime(order.createdAt)
      }));
      
      this.setData({
        orders: refresh ? formattedOrders : [...this.data.orders, ...formattedOrders],
        orderPage: page + 1,
        hasMoreOrders: pagination.hasMore,
        isLoadingOrders: false
      });
      
    } catch (err) {
      console.error('加载订单失败:', err);
      wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      this.setData({ isLoadingOrders: false });
    }
  },
  
  formatOrderTime(dateObj) {
    if (!dateObj) return '';
    
    let date;
    if (typeof dateObj === 'object' && dateObj.$date) {
      date = new Date(dateObj.$date);
    } else if (typeof dateObj === 'string') {
      date = new Date(dateObj);
    } else {
      date = new Date(dateObj);
    }
    
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${month}-${day} ${hours}:${minutes}`;
  },
  
  loadMoreOrders() {
    if (this.data.hasMoreOrders && !this.data.isLoadingOrders) {
      this.loadOrders();
    }
  },
  
  async updateOrderStatus(e) {
    const orderId = e.currentTarget.dataset.id;
    const status = e.currentTarget.dataset.status;
    
    const statusText = {
      'confirmed': '确认',
      'completed': '完成',
      'cancelled': '取消'
    }[status] || status;
    
    wx.showModal({
      title: '确认操作',
      content: `确定要将订单${statusText}吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await wx.cloud.callFunction({
              name: 'orders',
              data: {
                action: 'updateStatus',
                data: { orderId, status }
              }
            });
            
            if (result.result.code !== 0) {
              throw new Error(result.result.message);
            }
            
            wx.showToast({ title: '操作成功', icon: 'success' });
            this.loadOrders(true);
          } catch (err) {
            wx.showToast({ title: err.message || '操作失败', icon: 'none' });
          }
        }
      }
    });
  },

  backToMenu() {
    wx.switchTab({ url: '/pages/menu/menu' });
  }
});
