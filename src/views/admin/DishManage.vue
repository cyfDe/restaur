<template>
  <div class="dish-manage">
    <div class="page-header">
      <h2>菜品管理</h2>
      <el-button type="primary" @click="openDialog()">新增菜品</el-button>
    </div>

    <el-table :data="dishes" v-loading="loading" stripe>
      <el-table-column label="图片" width="80">
        <template #default="{ row }">
          <el-image
            v-if="row.image_url"
            :src="row.image_url"
            :preview-src-list="[row.image_url]"
            fit="cover"
            style="width: 50px; height: 50px; border-radius: 6px"
          />
          <span v-else style="color: #ccc">无图片</span>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="菜品名称" />
      <el-table-column label="分类" width="120">
        <template #default="{ row }">
          {{ row.category?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="标签" width="200">
        <template #default="{ row }">
          <el-tag v-for="tag in (row.tags || [])" :key="tag" size="small" style="margin-right:4px">
            {{ tag }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-switch
            :model-value="row.is_available"
            @change="(val: boolean) => handleToggle(row.id, val)"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜品' : '新增菜品'"
      width="500px"
    >
      <el-form :model="form" label-width="80px">
        <el-form-item label="菜品名称" required>
          <el-input v-model="form.name" placeholder="请输入菜品名称" />
        </el-form-item>
        <el-form-item label="分类" required>
          <el-select v-model="form.category_id" placeholder="请选择分类" style="width:100%">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="图片">
          <div>
            <el-image
              v-if="form.image_url"
              :src="form.image_url"
              fit="cover"
              style="width: 120px; height: 120px; border-radius: 8px; margin-bottom: 8px"
            />
            <div>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                style="display:none"
                @change="handleFileChange"
              />
              <el-button size="small" @click="($refs.fileInput as HTMLInputElement)?.click()" :loading="uploading">
                {{ form.image_url ? '更换图片' : '上传图片' }}
              </el-button>
              <el-button v-if="form.image_url" size="small" type="danger" @click="form.image_url = null">
                移除
              </el-button>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="菜品描述（选填）" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="form.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="输入标签后回车"
            style="width:100%"
          />
        </el-form-item>
        <el-form-item label="上架">
          <el-switch v-model="form.is_available" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDishes, createDish, updateDish, deleteDish, toggleDishAvailability } from '@/api/dishes'
import { getCategories } from '@/api/categories'
import { uploadDishImage, deleteDishImage } from '@/api/storage'
import type { Dish, DishForm, Category } from '@/types/database'

const dishes = ref<Dish[]>([])
const categories = ref<Category[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)
const uploading = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const fileInput = ref<HTMLInputElement>()

const defaultForm = (): DishForm => ({
  category_id: '',
  name: '',
  image_url: null,
  description: null,
  tags: [],
  is_available: true,
})

const form = ref<DishForm>(defaultForm())

async function loadData() {
  loading.value = true
  try {
    const [dishList, catList] = await Promise.all([getDishes(), getCategories()])
    dishes.value = dishList
    categories.value = catList
  } catch {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

function openDialog(dish?: Dish) {
  if (dish) {
    isEdit.value = true
    editingId.value = dish.id
    form.value = {
      category_id: dish.category_id,
      name: dish.name,
      image_url: dish.image_url,
      description: dish.description,
      tags: dish.tags || [],
      is_available: dish.is_available,
    }
  } else {
    isEdit.value = false
    editingId.value = ''
    form.value = defaultForm()
  }
  dialogVisible.value = true
}

async function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  // 检查文件大小（2MB 限制）
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 2MB')
    return
  }

  uploading.value = true
  try {
    const url = await uploadDishImage(file)
    form.value.image_url = url
    ElMessage.success('上传成功')
  } catch {
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
    target.value = '' // 重置 input
  }
}

async function handleSubmit() {
  if (!form.value.name.trim()) {
    ElMessage.warning('请输入菜品名称')
    return
  }
  if (!form.value.category_id) {
    ElMessage.warning('请选择分类')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateDish(editingId.value, form.value)
      ElMessage.success('更新成功')
    } else {
      await createDish(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    await loadData()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

async function handleToggle(id: string, val: boolean) {
  try {
    await toggleDishAvailability(id, val)
    await loadData()
  } catch {
    ElMessage.error('操作失败')
  }
}

async function handleDelete(dish: Dish) {
  await ElMessageBox.confirm(`确定删除菜品「${dish.name}」吗？`, '提示', {
    type: 'warning',
  })

  try {
    // 删除关联图片
    if (dish.image_url) {
      await deleteDishImage(dish.image_url)
    }
    await deleteDish(dish.id)
    ElMessage.success('删除成功')
    await loadData()
  } catch {
    ElMessage.error('删除失败')
  }
}

onMounted(loadData)
</script>

<style scoped>
.dish-manage {
  padding: 20px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.page-header h2 {
  margin: 0;
  font-size: 20px;
}
</style>
