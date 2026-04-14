<template>
  <div class="cart-page">
    <van-nav-bar title="今日菜单" />

    <van-empty v-if="cartStore.items.length === 0" description="还没选菜呢，去看看吧">
      <van-button round type="primary" size="small" to="/menu">去点菜</van-button>
    </van-empty>

    <div v-else class="cart-content">
      <!-- 餐次选择 -->
      <van-cell-group inset class="meal-type">
        <van-cell title="餐次" :value="currentMealLabel" is-link @click="showMealPicker = true" />
      </van-cell-group>

      <!-- 已选菜品 -->
      <div class="cart-list">
        <div v-for="item in cartStore.items" :key="item.dish.id" class="cart-item">
          <van-image
            :src="item.dish.image_url || ''"
            fit="cover"
            class="cart-img"
            :alt="item.dish.name"
          >
            <template #error>
              <div class="img-placeholder">🍽️</div>
            </template>
          </van-image>
          <div class="cart-info">
            <div class="cart-name">{{ item.dish.name }}</div>
            <div class="cart-category">{{ item.dish.category?.name }}</div>
          </div>
          <van-stepper
            :model-value="item.quantity"
            theme="round"
            button-size="22"
            min="0"
            @plus="cartStore.addDish(item.dish)"
            @minus="cartStore.removeDish(item.dish.id)"
          />
        </div>
      </div>

      <!-- 备注 -->
      <van-cell-group inset class="note-group">
        <van-field v-model="note" label="备注" placeholder="想说点什么..." />
      </van-cell-group>

      <!-- 提交按钮 -->
      <div class="submit-bar">
        <van-button block round type="primary" :loading="submitting" @click="submitOrder">
          确认点菜（{{ cartStore.totalCount }} 道菜）
        </van-button>
      </div>
    </div>

    <!-- 餐次选择弹窗 -->
    <van-popup v-model:show="showMealPicker" position="bottom" round>
      <van-picker
        :columns="mealColumns"
        @confirm="onMealConfirm"
        @cancel="showMealPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { showToast, showSuccessToast } from 'vant'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { createOrder } from '@/api/orders'
import { MEAL_TYPE_OPTIONS, MEAL_TYPE_LABEL } from '@/types/database'

const router = useRouter()
const cartStore = useCartStore()

const mealType = ref('lunch')
const note = ref('')
const submitting = ref(false)
const showMealPicker = ref(false)

const currentMealLabel = computed(() => MEAL_TYPE_LABEL[mealType.value] || '午餐')

const mealColumns = MEAL_TYPE_OPTIONS.map((opt) => ({
  text: opt.label,
  value: opt.value,
}))

function onMealConfirm({ selectedValues }: { selectedValues: string[] }) {
  mealType.value = selectedValues[0]
  showMealPicker.value = false
}

async function submitOrder() {
  if (cartStore.items.length === 0) {
    showToast('请至少选择一道菜')
    return
  }

  submitting.value = true
  try {
    const today = new Date().toISOString().split('T')[0]
    await createOrder({
      meal_date: today,
      meal_type: mealType.value,
      note: note.value || undefined,
      items: cartStore.items.map((item) => ({
        dish_id: item.dish.id,
        quantity: item.quantity,
      })),
    })

    showSuccessToast('点菜成功')
    cartStore.clear()
    note.value = ''
    router.push('/history')
  } catch {
    showToast('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.cart-page {
  min-height: 100vh;
  background: #f7f8fa;
}
.cart-content {
  padding: 12px;
}
.meal-type {
  margin-bottom: 12px;
}
.cart-list {
  background: #fff;
  border-radius: 12px;
  padding: 8px 12px;
  margin-bottom: 12px;
}
.cart-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}
.cart-item:last-child {
  border-bottom: none;
}
.cart-img {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  flex-shrink: 0;
}
.img-placeholder {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 20px;
}
.cart-info {
  flex: 1;
  margin-left: 10px;
}
.cart-name {
  font-size: 14px;
  font-weight: 500;
}
.cart-category {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.note-group {
  margin-bottom: 12px;
}
.submit-bar {
  padding: 12px 0;
}
</style>
