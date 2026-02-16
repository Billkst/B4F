// @file pages/splash/splash.js
// @desc 启动页逻辑 - 初始化与跳转
// @author AI_Architect
// @date 2026-02-16

const app = getApp();

// 甜言蜜语库
const LOVE_MESSAGES = [
  "今天的你，比昨天更可爱 💕",
  "为你做饭，是我最大的幸福 🍳",
  "想和你一起吃很多很多的饭 🥢",
  "你的笑容是我最好的调味料 ✨",
  "每一餐都想让你感受到爱 💝",
  "你值得这世间所有的美好 🌸",
  "想陪你从早餐吃到夜宵 🌙",
  "你是我的甜蜜负担 🍬",
  "爱你，不止三千遍 💗",
  "愿为你下厨一辈子 👨‍🍳"
];

Page({
  data: {
    loveMessage: '',
    showContent: false,
    showFooter: false
  },

  onLoad() {
    // 随机选择一条甜言蜜语
    const randomMessage = LOVE_MESSAGES[Math.floor(Math.random() * LOVE_MESSAGES.length)];
    this.setData({ loveMessage: randomMessage });
    
    // 延迟显示动画
    setTimeout(() => {
      this.setData({ showContent: true });
    }, 300);
    
    setTimeout(() => {
      this.setData({ showFooter: true });
    }, 800);
    
    // 3秒后自动跳转到首页
    setTimeout(() => {
      this.navigateToHome();
    }, 3000);
  },

  // 跳转到首页
  navigateToHome() {
    wx.switchTab({
      url: '/pages/menu/menu',
      success: () => {
        console.log('已进入首页');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        // 如果tabBar跳转失败，尝试普通跳转
        wx.redirectTo({
          url: '/pages/menu/menu'
        });
      }
    });
  },

  // 点击跳过（可选）
  onTapSkip() {
    this.navigateToHome();
  }
});
