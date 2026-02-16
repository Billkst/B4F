// @file services/dishService.js
// @desc 菜品服务层
// @author AI_Architect
// @date 2026-02-16

const db = wx.cloud.database();
const dishesCollection = db.collection('dishes');

class DishService {
  /**
   * 获取菜品列表
   * @param {Object} options 
   * @returns {Promise}
   */
  async getList(options = {}) {
    const { category, page = 1, limit = 20 } = options;
    let query = dishesCollection.where({ isAvailable: true });
    
    if (category) {
      query = query.where({ category });
    }
    
    return query
      .skip((page - 1) * limit)
      .limit(limit)
      .get();
  }

  /**
   * 获取菜品详情
   * @param {string} dishId 
   * @returns {Promise}
   */
  async getDetail(dishId) {
    return dishesCollection.doc(dishId).get();
  }

  /**
   * 创建菜品
   * @param {Object} dishData 
   * @returns {Promise}
   */
  async create(dishData) {
    return dishesCollection.add({
      data: {
        ...dishData,
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      }
    });
  }

  /**
   * 更新菜品
   * @param {string} dishId 
   * @param {Object} dishData 
   * @returns {Promise}
   */
  async update(dishId, dishData) {
    return dishesCollection.doc(dishId).update({
      data: {
        ...dishData,
        updatedAt: db.serverDate()
      }
    });
  }

  /**
   * 删除菜品
   * @param {string} dishId 
   * @returns {Promise}
   */
  async delete(dishId) {
    return dishesCollection.doc(dishId).remove();
  }

  /**
   * 获取所有分类
   * @returns {Promise}
   */
  async getCategories() {
    // TODO: 实现分类查询
    return {
      data: ['全部', '主食', '配菜', '汤品', '饮品']
    };
  }
}

module.exports = new DishService();