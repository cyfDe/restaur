import { supabase } from './supabase'
import type { Category, CategoryForm } from '@/types/database'

/** 获取所有分类（按排序） */
export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) throw error
  return data ?? []
}

/** 新增分类 */
export async function createCategory(form: CategoryForm): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(form)
    .select()
    .single()

  if (error) throw error
  return data
}

/** 更新分类 */
export async function updateCategory(id: string, form: CategoryForm): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(form)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/** 删除分类 */
export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) throw error
}

/** 检查分类下是否有菜品 */
export async function categoryHasDishes(categoryId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('dishes')
    .select('*', { count: 'exact', head: true })
    .eq('category_id', categoryId)

  if (error) throw error
  return (count ?? 0) > 0
}
