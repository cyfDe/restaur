<template>
  <div class="mobile-layout">
    <router-view />
    <van-tabbar v-model="activeTab" @change="onTabChange">
      <van-tabbar-item icon="home-o" name="/">首页</van-tabbar-item>
      <van-tabbar-item icon="bars" name="/menu">菜单</van-tabbar-item>
      <van-tabbar-item icon="cart-o" name="/cart" :badge="cartCount || undefined">
        今日菜单
      </van-tabbar-item>
      <van-tabbar-item icon="clock-o" name="/history">历史</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const { totalCount: cartCount } = storeToRefs(cartStore)

// 根据当前路由路径计算激活的 tab
const activeTab = ref(route.path)

// 路由变化时同步 tab 状态
watch(() => route.path, (path) => {
  activeTab.value = path
})

// tab 切换时导航
function onTabChange(name: string | number) {
  router.push(name as string)
}
</script>

<style scoped>
.mobile-layout {
  min-height: 100vh;
  padding-bottom: 50px;
  background: #f7f8fa;
}
</style>
