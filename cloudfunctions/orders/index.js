// @file cloudfunctions/orders/index.js
// @desc 订单云函数入口
// @author AI_Architect
// @date 2026-02-16

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'create':
        return await create(data);
      case 'getList':
        return await getList(data);
      case 'getDetail':
        return await getDetail(data);
      case 'updateStatus':
        return await updateStatus(data);
      default:
        return { code: -1, message: '未知操作' };
    }
  } catch (error) {
    return { code: -1, message: error.message };
  }
};

async function create(data) {
  const { items, totalPrice, remark = '' } = data;
  
  // 参数校验
  if (!items || !Array.isArray(items) || items.length === 0) {
    return { code: -1, message: '订单商品不能为空' };
  }
  
  if (!totalPrice || typeof totalPrice !== 'number' || totalPrice <= 0) {
    return { code: -1, message: '订单金额无效' };
  }
  
  // 验证金额计算
  const calculatedTotal = items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  if (Math.abs(calculatedTotal - totalPrice) > 0.01) {
    return { code: -1, message: '订单金额校验失败' };
  }
  
  const orderData = {
    items: items.map(item => ({
      dishId: item.dishId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image || ''
    })),
    totalPrice: parseFloat(totalPrice.toFixed(2)),
    status: 'pending',
    remark: remark.trim(),
    createdAt: db.serverDate(),
    updatedAt: db.serverDate()
  };
  
  const res = await db.collection('orders').add({
    data: orderData
  });
  
  // 更新菜品订单计数
  const dishIds = items.map(item => item.dishId);
  for (const dishId of dishIds) {
    try {
      await db.collection('dishes').doc(dishId).update({
        data: {
          orderCount: db.command.inc(1),
          updatedAt: db.serverDate()
        }
      });
    } catch (e) {
      console.error(`更新菜品${dishId}订单计数失败:`, e);
    }
  }
  
  return {
    code: 0,
    message: '下单成功',
    data: {
      orderId: res._id,
      ...orderData
    }
  };
}

async function getList(data) {
  const { status, page = 1, limit = 20 } = data;
  
  let query = db.collection('orders');
  
  // 状态筛选
  if (status && status !== 'all') {
    query = query.where({ status });
  }
  
  // 获取总数
  const countRes = await query.count();
  const total = countRes.total;
  
  // 分页查询
  const res = await query
    .orderBy('createdAt', 'desc')
    .skip((page - 1) * limit)
    .limit(limit)
    .get();
  
  return {
    code: 0,
    data: res.data,
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total
    }
  };
}

async function getDetail(data) {
  const { orderId } = data;
  
  if (!orderId) {
    return { code: -1, message: '订单ID不能为空' };
  }
  
  const res = await db.collection('orders').doc(orderId).get();
  
  if (!res.data) {
    return { code: -1, message: '订单不存在' };
  }
  
  return {
    code: 0,
    data: res.data
  };
}

async function updateStatus(data) {
  const { orderId, status } = data;
  
  if (!orderId) {
    return { code: -1, message: '订单ID不能为空' };
  }
  
  const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return { code: -1, message: '无效的状态值' };
  }
  
  // 获取当前订单状态
  const orderRes = await db.collection('orders').doc(orderId).get();
  if (!orderRes.data) {
    return { code: -1, message: '订单不存在' };
  }
  
  const currentStatus = orderRes.data.status;
  
  // 状态流转校验
  const validTransitions = {
    'pending': ['confirmed', 'cancelled'],
    'confirmed': ['completed', 'cancelled'],
    'completed': [],
    'cancelled': []
  };
  
  if (!validTransitions[currentStatus].includes(status)) {
    return {
      code: -1,
      message: `无法从 ${currentStatus} 变更为 ${status}`
    };
  }
  
  await db.collection('orders').doc(orderId).update({
    data: {
      status,
      updatedAt: db.serverDate()
    }
  });
  
  return {
    code: 0,
    message: '状态更新成功'
  };
}