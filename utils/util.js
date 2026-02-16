// @file utils/util.js
// @desc 通用工具函数
// @author AI_Architect
// @date 2026-02-16

/**
 * 格式化日期
 * @param {Date} date 
 * @param {string} format 
 * @returns {string}
 */
function formatDate(date, format = 'YYYY-MM-DD') {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
}

/**
 * 格式化价格
 * @param {number} price 
 * @returns {string}
 */
function formatPrice(price) {
  return (price / 100).toFixed(2);
}

/**
 * 显示Toast提示
 * @param {string} title 
 * @param {string} icon 
 */
function showToast(title, icon = 'none') {
  wx.showToast({
    title,
    icon,
    duration: 2000
  });
}

/**
 * 显示加载中
 * @param {string} title 
 */
function showLoading(title = '加载中...') {
  wx.showLoading({
    title,
    mask: true
  });
}

/**
 * 隐藏加载中
 */
function hideLoading() {
  wx.hideLoading();
}

/**
 * 深拷贝
 * @param {any} obj 
 * @returns {any}
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 节流函数
 * @param {Function} fn 
 * @param {number} delay 
 * @returns {Function}
 */
function throttle(fn, delay = 500) {
  let timer = null;
  return function(...args) {
    if (timer) return;
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

/**
 * 防抖函数
 * @param {Function} fn 
 * @param {number} delay 
 * @returns {Function}
 */
function debounce(fn, delay = 500) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

module.exports = {
  formatDate,
  formatPrice,
  showToast,
  showLoading,
  hideLoading,
  deepClone,
  throttle,
  debounce
};