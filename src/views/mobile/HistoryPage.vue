<template>
  <div class="history-page">
    <van-nav-bar title="历史记录" />

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-loading v-if="loading" size="24px" class="loading">加载中...</van-loading>

      <van-empty v-else-if="orders.length === 0" description="还没有点菜记录哦" />

      <div v-else class="order-list">
        <div v-for="order in orders" :key="order.id" class="order-card">
          <div class="order-header">
            <span class="order-date">{{ order.meal_date }}</span>
            <van-tag type="primary" plain>{{ getMealLabel(order.meal_type) }}</van-tag>
          </div>
          <div class="order-items">
            <div v-for="item in order.order_items" :key="item.id" class="order-item">
              <span class="item-name">{{ item.dish?.name || '已删除的菜品' }}</span>
              <span class="item-qty">x{{ item.quantity }}</span>
            </div>
          </div>
          <div v-if="order.note" class="order-note">
            备注：{{ order.note }}
          </div>
        </div>
      </div>
    </van-pull-refresh>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getOrders } from '@/api/orders'
import { MEAL_TYPE_LABEL } from '@/types/database'
import type { Order } from '@/types/database'

const orders = ref<Order[]>([])
const loading = ref(false)
const refreshing = ref(false)

function getMealLabel(type: string): string {
  return MEAL_TYPE_LABEL[type] || type
}

async function loadOrders() {
  loading.value = true
  try {
    orders.value = await getOrders()
  } catch {
    showToast('加载失败')
  } finally {
    loading.value = false
  }
}

async function onRefresh() {
  try {
    orders.value = await getOrders()
  } catch {
    showToast('刷新失败')
  } finally {
    refreshing.value = false
  }
}

onMounted(loadOrders)
</script>

<style scoped>
.history-page {
  min-height: 100vh;
  background: #f7f8fa;
}
.loading {
  padding: 40px 0;
  text-align: center;
}
.order-list {
  padding: 12px;
}
.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.order-date {
  font-size: 15px;
  font-weight: 500;
}
.order-items {
  border-top: 1px solid #f5f5f5;
  padding-top: 8px;
}
.order-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 14px;
}
.item-name {
  color: #333;
}
.item-qty {
  color: #999;
}
.order-note {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f5f5f5;
  font-size: 12px;
  color: #999;
}
</style>
