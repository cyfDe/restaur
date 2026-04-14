import { supabase } from './supabase'

const BUCKET_NAME = 'dish-images'

/** 上传菜品图片 */
export async function uploadDishImage(file: File): Promise<string> {
  // 生成唯一文件名
  const ext = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const filePath = `dishes/${fileName}`

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) throw error

  // 获取公开 URL
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath)

  return data.publicUrl
}

/** 删除菜品图片 */
export async function deleteDishImage(imageUrl: string): Promise<void> {
  // 从 URL 中提取文件路径
  const urlParts = imageUrl.split(`${BUCKET_NAME}/`)
  if (urlParts.length < 2) return

  const filePath = urlParts[1]
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath])

  if (error) {
    console.warn('删除图片失败:', error.message)
  }
}
