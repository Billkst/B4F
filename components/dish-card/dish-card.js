// @file components/dish-card/dish-card.js
// @desc 菜品卡片组件
// @author AI_Architect
// @date 2026-02-16

Component({
  properties: {
    dish: {
      type: Object,
      value: {}
    }
  },

  data: {
    // 组件内部数据
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', { dish: this.data.dish });
    },

    onAddToCart() {
      this.triggerEvent('addToCart', { dish: this.data.dish });
    }
  }
});