/** 菜品分类 */
export interface Category {
  id: string
  name: string
  sort_order: number
  created_at: string
}

/** 菜品 */
export interface Dish {
  id: string
  category_id: string
  name: string
  image_url: string | null
  description: string | null
  tags: string[] | null
  is_available: boolean
  created_at: string
  // 关联字段（join 查询时）
  category?: Category
}

/** 点菜记录 */
export interface Order {
  id: string
  meal_date: string
  meal_type: 'breakfast' | 'lunch' | 'dinner'
  note: string | null
  created_at: string
  // 关联字段
  order_items?: OrderItem[]
}

/** 点菜明细 */
export interface OrderItem {
  id: string
  order_id: string
  dish_id: string
  quantity: number
  // 关联字段
  dish?: Dish
}

/** 新增/编辑分类的表单 */
export interface CategoryForm {
  name: string
  sort_order: number
}

/** 新增/编辑菜品的表单 */
export interface DishForm {
  category_id: string
  name: string
  image_url: string | null
  description: string | null
  tags: string[]
  is_available: boolean
}

/** 餐次选项 */
export const MEAL_TYPE_OPTIONS = [
  { label: '早餐', value: 'breakfast' },
  { label: '午餐', value: 'lunch' },
  { label: '晚餐', value: 'dinner' },
] as const

/** 餐次中文映射 */
export const MEAL_TYPE_LABEL: Record<string, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
}
