import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // H5 点菜端
    {
      path: '/',
      component: () => import('@/layouts/MobileLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/mobile/HomePage.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'menu',
          name: 'menu',
          component: () => import('@/views/mobile/MenuPage.vue'),
          meta: { title: '菜单' },
        },
        {
          path: 'cart',
          name: 'cart',
          component: () => import('@/views/mobile/CartPage.vue'),
          meta: { title: '今日菜单' },
        },
        {
          path: 'history',
          name: 'history',
          component: () => import('@/views/mobile/HistoryPage.vue'),
          meta: { title: '历史记录' },
        },
      ],
    },
    // PC 后台管理
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '',
          redirect: '/admin/dishes',
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: () => import('@/views/admin/CategoryManage.vue'),
          meta: { title: '分类管理' },
        },
        {
          path: 'dishes',
          name: 'admin-dishes',
          component: () => import('@/views/admin/DishManage.vue'),
          meta: { title: '菜品管理' },
        },
      ],
    },
  ],
})

// 设置页面标题
router.afterEach((to) => {
  document.title = `${to.meta.title || '点菜'} - 我们的小厨房`
})

export default router
