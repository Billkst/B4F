// @file scripts/init-data.js
// @desc 数据库初始化脚本 - 在控制台运行
// @author AI_Architect
// @date 2026-02-16
// @usage 在微信开发者工具控制台或云函数控制台执行

// 初始化菜品数据
const initDishes = [
  {
    name: '红烧肉',
    price: 48.00,
    image: '', // 请在管理后台上传图片
    description: '肥而不腻，入口即化，经典家常菜',
    category: 'meat',
    tags: ['招牌', '热销'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '蒜蓉西兰花',
    price: 22.00,
    image: '',
    description: '清爽可口，营养健康',
    category: 'vegetable',
    tags: ['健康', '清淡'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '西红柿蛋汤',
    price: 15.00,
    image: '',
    description: '酸甜开胃，家常美味',
    category: 'soup',
    tags: ['汤品'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '可乐鸡翅',
    price: 38.00,
    image: '',
    description: '甜中带咸，鸡翅嫩滑',
    category: 'meat',
    tags: ['招牌', '小孩最爱'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '蛋炒饭',
    price: 18.00,
    image: '',
    description: '粒粒分明，香气四溢',
    category: 'staple',
    tags: ['主食'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '惊喜菜品',
    price: 66.00,
    image: '',
    description: '今天的神秘菜品，由主厨精心挑选',
    category: 'other',
    tags: ['惊喜', '限量'],
    isAvailable: true,
    isSurprise: true,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '鲜榨西瓜汁',
    price: 16.00,
    image: '',
    description: '100%鲜榨，清凉解渴',
    category: 'drink',
    tags: ['饮品', '鲜榨'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: '提拉米苏',
    price: 28.00,
    image: '',
    description: '意大利经典甜品，入口即化',
    category: 'dessert',
    tags: ['甜品', '推荐'],
    isAvailable: true,
    isSurprise: false,
    orderCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// 初始化云函数（在云函数控制台执行）
async function initDatabase() {
  const db = wx.cloud.database();
  
  console.log('开始初始化数据...');
  
  try {
    // 清空现有数据（可选）
    // await db.collection('dishes').where({}).remove();
    
    // 批量添加菜品
    const batchAdd = initDishes.map(dish => {
      return db.collection('dishes').add({ data: dish });
    });
    
    await Promise.all(batchAdd);
    
    console.log('✅ 数据初始化完成！');
    console.log(`成功添加 ${initDishes.length} 个菜品`);
    
  } catch (err) {
    console.error('❌ 初始化失败:', err);
  }
}

// 在微信开发者工具控制台执行：
// initDatabase();

// 导出供云函数使用
module.exports = {
  initDishes,
  initDatabase
};
