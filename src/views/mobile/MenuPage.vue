<template>
  <div class="menu-page">
    <!-- 搜索栏 -->
    <van-search
      v-model="keyword"
      placeholder="搜索菜品"
      shape="round"
      @search="onSearch"
      @clear="onClearSearch"
    />

    <!-- 分类标签 -->
    <van-tabs v-model:active="activeCategory" shrink sticky @change="onCategoryChange">
      <van-tab title="全部" name="all" />
      <van-tab
        v-for="cat in categories"
        :key="cat.id"
        :title="cat.name"
        :name="cat.id"
      />
    </van-tabs>

    <!-- 菜品列表 -->
    <div class="dish-list">
      <van-loading v-if="loading" size="24px" class="loading">加载中...</van-loading>

      <van-empty v-else-if="dishes.length === 0" description="暂无菜品" />

      <div v-else v-for="dish in dishes" :key="dish.id" class="dish-item">
        <van-image
          :src="dish.image_url || ''"
          fit="cover"
          class="dish-img"
          :alt="dish.name"
        >
          <template #error>
            <div class="img-placeholder">🍽️</div>
          </template>
        </van-image>
        <div class="dish-info">
          <div class="dish-name">{{ dish.name }}</div>
          <div class="dish-desc" v-if="dish.description">{{ dish.description }}</div>
          <div class="dish-tags" v-if="dish.tags?.length">
            <van-tag v-for="tag in dish.tags" :key="tag" plain type="primary" size="small">
              {{ tag }}
            </van-tag>
          </div>
        </div>
        <div class="dish-action">
          <van-stepper
            :model-value="cartStore.getQuantity(dish.id)"
            theme="round"
            button-size="22"
            min="0"
            @plus="cartStore.addDish(dish)"
            @minus="cartStore.removeDish(dish.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getAvailableDishes, getDishesByCategory, searchDishes } from '@/api/dishes'
import { getCategories } from '@/api/categories'
import { useCartStore } from '@/stores/cart'
import type { Dish, Category } from '@/types/database'

const cartStore = useCartStore()
const keyword = ref('')
const activeCategory = ref('all')
const categories = ref<Category[]>([])
const dishes = ref<Dish[]>([])
const loading = ref(false)

async function loadCategories() {
  try {
    categories.value = await getCategories()
  } catch {
    showToast('加载分类失败')
  }
}

async function loadDishes() {
  loading.value = true
  try {
    if (activeCategory.value === 'all') {
      dishes.value = await getAvailableDishes()
    } else {
      dishes.value = await getDishesByCategory(activeCategory.value)
    }
  } catch {
    showToast('加载菜品失败')
  } finally {
    loading.value = false
  }
}

async function onSearch() {
  if (!keyword.value.trim()) {
    await loadDishes()
    return
  }
  loading.value = true
  try {
    dishes.value = await searchDishes(keyword.value.trim())
  } catch {
    showToast('搜索失败')
  } finally {
    loading.value = false
  }
}

function onClearSearch() {
  loadDishes()
}

function onCategoryChange() {
  keyword.value = ''
  loadDishes()
}

onMounted(async () => {
  await Promise.all([loadCategories(), loadDishes()])
})
</script>

<style scoped>
.menu-page {
  background: #f7f8fa;
  min-height: 100vh;
}
.dish-list {
  padding: 12px;
}
.loading {
  padding: 40px 0;
  text-align: center;
}
.dish-item {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.dish-img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
}
.img-placeholder {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 24px;
}
.dish-info {
  flex: 1;
  margin-left: 12px;
  min-width: 0;
}
.dish-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 4px;
}
.dish-desc {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dish-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.dish-action {
  flex-shrink: 0;
  margin-left: 8px;
}
</style>
