<template>
  <div class="home-page">
    <div class="header">
      <div class="header-emoji">🍳</div>
      <h1>我们的小厨房</h1>
      <p class="subtitle">今天想吃什么？</p>
    </div>

    <!-- 随机推荐 -->
    <div class="section">
      <div class="section-header">
        <span class="section-title">🎲 今天吃什么</span>
        <van-button size="small" plain type="primary" @click="refreshRandom" :loading="loading">
          换一批
        </van-button>
      </div>

      <div v-if="loading" class="loading">
        <van-loading size="24px">加载中...</van-loading>
      </div>

      <div v-else-if="randomDishes.length === 0" class="empty">
        <van-empty description="还没有菜品哦，先去后台添加吧" />
      </div>

      <div v-else class="dish-grid">
        <div
          v-for="dish in randomDishes"
          :key="dish.id"
          class="dish-card"
          @click="cartStore.addDish(dish)"
        >
          <div class="dish-image-wrapper">
            <van-image
              :src="dish.image_url || ''"
              fit="cover"
              class="dish-image"
              :alt="dish.name"
            >
              <template #error>
                <div class="image-placeholder">🍽️</div>
              </template>
            </van-image>
            <div class="dish-overlay">
              <span class="dish-category-tag">{{ dish.category?.name }}</span>
            </div>
          </div>
          <div class="dish-info">
            <div class="dish-name">{{ dish.name }}</div>
            <div class="dish-desc" v-if="dish.description">{{ dish.description }}</div>
          </div>
        </div>
      </div>

      <van-button
        v-if="randomDishes.length > 0"
        block
        type="primary"
        round
        class="add-all-btn"
        @click="addAllToCart"
      >
        就这些了，全部加入菜单 🎉
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getRandomDishes } from '@/api/dishes'
import { useCartStore } from '@/stores/cart'
import type { Dish } from '@/types/database'

const cartStore = useCartStore()
const randomDishes = ref<Dish[]>([])
const loading = ref(false)

async function refreshRandom() {
  loading.value = true
  try {
    randomDishes.value = await getRandomDishes(4)
  } catch {
    showToast('加载失败，请重试')
  } finally {
    loading.value = false
  }
}

function addAllToCart() {
  cartStore.addMultiple(randomDishes.value)
  showToast(`已添加 ${randomDishes.value.length} 道菜`)
}

onMounted(refreshRandom)
</script>

<style scoped>
.home-page {
  padding: 16px;
  padding-bottom: 70px;
}
.header {
  text-align: center;
  padding: 20px 0 12px;
}
.header-emoji {
  font-size: 40px;
  margin-bottom: 4px;
}
.header h1 {
  font-size: 22px;
  margin: 0 0 6px;
  color: #1a1a1a;
}
.subtitle {
  color: #999;
  font-size: 14px;
  margin: 0;
}
.section {
  margin-top: 20px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.section-title {
  font-size: 17px;
  font-weight: 600;
  color: #1a1a1a;
}
.loading, .empty {
  padding: 40px 0;
  text-align: center;
}
.dish-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.dish-card {
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s;
}
.dish-card:active {
  transform: scale(0.97);
}
.dish-image-wrapper {
  position: relative;
  width: 100%;
  height: 130px;
}
.dish-image {
  width: 100%;
  height: 130px;
}
.image-placeholder {
  width: 100%;
  height: 130px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f5f5, #e8e8e8);
  font-size: 36px;
}
.dish-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 6px 8px;
  background: linear-gradient(transparent, rgba(0,0,0,0.5));
}
.dish-category-tag {
  font-size: 11px;
  color: #fff;
  background: rgba(255,255,255,0.25);
  padding: 2px 8px;
  border-radius: 10px;
  backdrop-filter: blur(4px);
}
.dish-info {
  padding: 10px 12px 12px;
}
.dish-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 3px;
}
.dish-desc {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.add-all-btn {
  margin-top: 18px;
  height: 44px;
  font-size: 15px;
  font-weight: 500;
}
</style>
