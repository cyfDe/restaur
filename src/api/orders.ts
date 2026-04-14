import { supabase } from './supabase'
import type { Order } from '@/types/database'

interface CreateOrderParams {
  meal_date: string
  meal_type: string
  note?: string
  items: { dish_id: string; quantity: number }[]
}

/** 创建点菜记录（含明细） */
export async function createOrder(params: CreateOrderParams): Promise<Order> {
  // 1. 创建订单
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      meal_date: params.meal_date,
      meal_type: params.meal_type,
      note: params.note || null,
    })
    .select()
    .single()

  if (orderError) throw orderError

  // 2. 创建明细
  const items = params.items.map((item) => ({
    order_id: order.id,
    dish_id: item.dish_id,
    quantity: item.quantity,
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(items)

  if (itemsError) throw itemsError

  return order
}

/** 获取历史记录（按日期倒序） */
export async function getOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(
        id,
        quantity,
        dish:dishes(id, name, image_url)
      )
    `)
    .order('meal_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/** 删除点菜记录 */
export async function deleteOrder(id: string): Promise<void> {
  // 先删明细再删订单
  const { error: itemsError } = await supabase
    .from('order_items')
    .delete()
    .eq('order_id', id)

  if (itemsError) throw itemsError

  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', id)

  if (error) throw error
}
