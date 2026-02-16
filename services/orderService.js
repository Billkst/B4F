// @file services/orderService.js
// @desc 订单服务层
// @author AI_Architect
// @date 2026-02-16

const db = wx.cloud.database();
const ordersCollection = db.collection('orders');

class OrderService {
  /**
   * 创建订单
   * @param {Object} orderData 
   * @returns {Promise}
   */
  async create(orderData) {
    return ordersCollection.add({
      data: {
        ...orderData,
        status: 'pending',
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      }
    });
  }

  /**
   * 获取订单列表
   * @param {Object} options 
   * @returns {Promise}
   */
  async getList(options = {}) {
    const { status, page = 1, limit = 20 } = options;
    let query = ordersCollection;
    
    if (status && status !== 'all') {
      query = query.where({ status });
    }
    
    return query
      .orderBy('createdAt', 'desc')
      .skip((page - 1) * limit)
      .limit(limit)
      .get();
  }

  /**
   * 获取订单详情
   * @param {string} orderId 
   * @returns {Promise}
   */
  async getDetail(orderId) {
    return ordersCollection.doc(orderId).get();
  }

  /**
   * 更新订单状态
   * @param {string} orderId 
   * @param {string} status 
   * @returns {Promise}
   */
  async updateStatus(orderId, status) {
    return ordersCollection.doc(orderId).update({
      data: {
        status,
        updatedAt: db.serverDate()
      }
    });
  }
}

module.exports = new OrderService();