import { supabase } from './supabase'
import type { Dish, DishForm } from '@/types/database'

/** 获取所有菜品（含分类信息） */
export async function getDishes(): Promise<Dish[]> {
  const { data, error } = await supabase
    .from('dishes')
    .select('*, category:categories(id, name)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** 获取上架菜品（H5 端用） */
export async function getAvailableDishes(): Promise<Dish[]> {
  const { data, error } = await supabase
    .from('dishes')
    .select('*, category:categories(id, name)')
    .eq('is_available', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** 按分类获取上架菜品 */
export async function getDishesByCategory(categoryId: string): Promise<Dish[]> {
  const { data, error } = await supabase
    .from('dishes')
    .select('*, category:categories(id, name)')
    .eq('category_id', categoryId)
    .eq('is_available', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** 新增菜品 */
export async function createDish(form: DishForm): Promise<Dish> {
  const { data, error } = await supabase
    .from('dishes')
    .insert(form)
    .select()
    .single()

  if (error) throw error
  return data
}

/** 更新菜品 */
export async function updateDish(id: string, form: Partial<DishForm>): Promise<Dish> {
  const { data, error } = await supabase
    .from('dishes')
    .update(form)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** 删除菜品 */
export async function deleteDish(id: string): Promise<void> {
  const { error } = await supabase
    .from('dishes')
    .delete()
    .eq('id', id)

  if (error) throw error
}

/** 切换上下架状态 */
export async function toggleDishAvailability(id: string, isAvailable: boolean): Promise<void> {
  const { error } = await supabase
    .from('dishes')
    .update({ is_available: isAvailable })
    .eq('id', id)

  if (error) throw error
}

/** 随机获取 N 道上架菜品 */
export async function getRandomDishes(count: number = 4): Promise<Dish[]> {
  // Supabase 不支持 RANDOM()，先获取所有上架菜品再前端随机
  const allDishes = await getAvailableDishes()
  const shuffled = allDishes.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, shuffled.length))
}

/** 搜索菜品（名称模糊匹配） */
export async function searchDishes(keyword: string): Promise<Dish[]> {
  const { data, error } = await supabase
    .from('dishes')
    .select('*, category:categories(id, name)')
    .eq('is_available', true)
    .ilike('name', `%${keyword}%`)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}
