// @file components/category-tab/category-tab.js
// @desc 分类标签组件
// @author AI_Architect
// @date 2026-02-16

Component({
  properties: {
    categories: {
      type: Array,
      value: []
    },
    activeCategory: {
      type: String,
      value: ''
    }
  },

  data: {},

  methods: {
    onSelect(e) {
      const { category } = e.currentTarget.dataset;
      this.triggerEvent('select', { category });
    }
  }
});