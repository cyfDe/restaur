<template>
  <div class="mobile-layout">
    <router-view />
    <van-tabbar v-model="active" route>
      <van-tabbar-item icon="home-o" to="/">首页</van-tabbar-item>
      <van-tabbar-item icon="bars" to="/menu">菜单</van-tabbar-item>
      <van-tabbar-item icon="cart-o" to="/cart" :badge="cartCount || undefined">
        今日菜单
      </van-tabbar-item>
      <van-tabbar-item icon="clock-o" to="/history">历史</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'

const active = ref(0)
const cartStore = useCartStore()
const { totalCount: cartCount } = storeToRefs(cartStore)
</script>

<style scoped>
.mobile-layout {
  min-height: 100vh;
  padding-bottom: 50px;
  background: #f7f8fa;
}
</style>
