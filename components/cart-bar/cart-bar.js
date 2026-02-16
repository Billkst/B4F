// @file components/cart-bar/cart-bar.js
// @desc 购物车悬浮栏组件
// @author AI_Architect
// @date 2026-02-16

Component({
  properties: {
    count: {
      type: Number,
      value: 0
    },
    totalPrice: {
      type: Number,
      value: 0
    }
  },

  data: {},

  methods: {
    onTap() {
      this.triggerEvent('tap');
    }
  }
});