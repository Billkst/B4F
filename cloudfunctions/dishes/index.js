// @file cloudfunctions/dishes/index.js
// @desc 菜品云函数入口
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
      case 'getList':
        return await getList(data);
      case 'getDetail':
        return await getDetail(data);
      case 'create':
        return await create(data);
      case 'update':
        return await update(data);
      case 'delete':
        return await remove(data);
      default:
        return { code: -1, message: '未知操作' };
    }
  } catch (error) {
    return { code: -1, message: error.message };
  }
};

async function getList(data) {
  const { category, page = 1, limit = 20, keyword } = data;
  
  let query = db.collection('dishes');
  
  // 构建查询条件
  const whereConditions = {};
  
  // 只显示上架菜品（消费端）
  if (data.onlyAvailable !== false) {
    whereConditions.isAvailable = true;
  }
  
  // 分类筛选
  if (category && category !== 'all') {
    whereConditions.category = category;
  }
  
  // 关键词搜索
  if (keyword) {
    whereConditions.name = db.RegExp({
      regexp: keyword,
      options: 'i'
    });
  }
  
  query = query.where(whereConditions);
  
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
  const { dishId } = data;
  
  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空' };
  }
  
  const res = await db.collection('dishes').doc(dishId).get();
  
  if (!res.data) {
    return { code: -1, message: '菜品不存在' };
  }
  
  return {
    code: 0,
    data: res.data
  };
}

async function create(data) {
  const { name, price, image, description, category, tags = [], isSurprise = false } = data;
  
  // 参数校验
  if (!name || !price) {
    return { code: -1, message: '菜品名称和价格不能为空' };
  }
  
  if (typeof price !== 'number' || price < 0) {
    return { code: -1, message: '价格必须是有效的数字' };
  }
  
  const dishData = {
    name: name.trim(),
    price: parseFloat(price.toFixed(2)),
    image: image || '',
    description: description || '',
    category: category || 'other',
    tags: Array.isArray(tags) ? tags : [],
    isAvailable: true,
    isSurprise,
    orderCount: 0,
    createdAt: db.serverDate(),
    updatedAt: db.serverDate()
  };
  
  const res = await db.collection('dishes').add({
    data: dishData
  });
  
  return {
    code: 0,
    message: '创建成功',
    data: {
      _id: res._id,
      ...dishData
    }
  };
}

async function update(data) {
  const { dishId, ...updateData } = data;
  
  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空' };
  }
  
  // 价格校验
  if (updateData.price !== undefined) {
    if (typeof updateData.price !== 'number' || updateData.price < 0) {
      return { code: -1, message: '价格必须是有效的数字' };
    }
    updateData.price = parseFloat(updateData.price.toFixed(2));
  }
  
  // 名称处理
  if (updateData.name) {
    updateData.name = updateData.name.trim();
  }
  
  updateData.updatedAt = db.serverDate();
  
  await db.collection('dishes').doc(dishId).update({
    data: updateData
  });
  
  return {
    code: 0,
    message: '更新成功'
  };
}

async function remove(data) {
  const { dishId } = data;
  
  if (!dishId) {
    return { code: -1, message: '菜品ID不能为空' };
  }
  
  // 检查是否有关联订单
  const orderRes = await db.collection('orders')
    .where({
      'items.dishId': dishId,
      status: db.command.in(['pending', 'confirmed'])
    })
    .count();
  
  if (orderRes.total > 0) {
    return {
      code: -1,
      message: '该菜品有关联的未完成订单，无法删除'
    };
  }
  
  await db.collection('dishes').doc(dishId).remove();
  
  return {
    code: 0,
    message: '删除成功'
  };
}