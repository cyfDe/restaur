import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Dish } from '@/types/database'

interface CartItem {
  dish: Dish
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  /** 已选菜品总数 */
  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  /** 添加菜品 */
  function addDish(dish: Dish) {
    const existing = items.value.find((item) => item.dish.id === dish.id)
    if (existing) {
      existing.quantity++
    } else {
      items.value.push({ dish, quantity: 1 })
    }
  }

  /** 减少菜品数量 */
  function removeDish(dishId: string) {
    const index = items.value.findIndex((item) => item.dish.id === dishId)
    if (index === -1) return

    if (items.value[index].quantity > 1) {
      items.value[index].quantity--
    } else {
      items.value.splice(index, 1)
    }
  }

  /** 获取某菜品的数量 */
  function getQuantity(dishId: string): number {
    return items.value.find((item) => item.dish.id === dishId)?.quantity ?? 0
  }

  /** 批量添加（随机推荐用） */
  function addMultiple(dishes: Dish[]) {
    for (const dish of dishes) {
      addDish(dish)
    }
  }

  /** 清空购物车 */
  function clear() {
    items.value = []
  }

  return { items, totalCount, addDish, removeDish, getQuantity, addMultiple, clear }
})
