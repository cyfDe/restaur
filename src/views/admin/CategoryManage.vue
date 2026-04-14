<template>
  <div class="category-manage">
    <div class="page-header">
      <h2>分类管理</h2>
      <el-button type="primary" @click="openDialog()">新增分类</el-button>
    </div>

    <el-table :data="categories" v-loading="loading" stripe>
      <el-table-column prop="name" label="分类名称" />
      <el-table-column prop="sort_order" label="排序" width="100" />
      <el-table-column prop="created_at" label="创建时间" width="200">
        <template #default="{ row }">
          {{ new Date(row.created_at).toLocaleString('zh-CN') }}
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
      :title="isEdit ? '编辑分类' : '新增分类'"
      width="400px"
    >
      <el-form :model="form" label-width="80px">
        <el-form-item label="分类名称" required>
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" :max="999" />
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
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  categoryHasDishes,
} from '@/api/categories'
import type { Category, CategoryForm } from '@/types/database'

const categories = ref<Category[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const editingId = ref('')

const form = ref<CategoryForm>({
  name: '',
  sort_order: 0,
})

async function loadCategories() {
  loading.value = true
  try {
    categories.value = await getCategories()
  } catch {
    ElMessage.error('加载分类失败')
  } finally {
    loading.value = false
  }
}

function openDialog(category?: Category) {
  if (category) {
    isEdit.value = true
    editingId.value = category.id
    form.value = { name: category.name, sort_order: category.sort_order }
  } else {
    isEdit.value = false
    editingId.value = ''
    form.value = { name: '', sort_order: 0 }
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.value.name.trim()) {
    ElMessage.warning('请输入分类名称')
    return
  }

  // 检查名称重复
  const duplicate = categories.value.find(
    (c) => c.name === form.value.name.trim() && c.id !== editingId.value
  )
  if (duplicate) {
    ElMessage.warning('分类名称已存在')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateCategory(editingId.value, form.value)
      ElMessage.success('更新成功')
    } else {
      await createCategory(form.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    await loadCategories()
  } catch {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

async function handleDelete(category: Category) {
  // 检查分类下是否有菜品
  const hasDishes = await categoryHasDishes(category.id)
  if (hasDishes) {
    ElMessage.warning('该分类下有菜品，请先移除或转移菜品')
    return
  }

  await ElMessageBox.confirm(`确定删除分类「${category.name}」吗？`, '提示', {
    type: 'warning',
  })

  try {
    await deleteCategory(category.id)
    ElMessage.success('删除成功')
    await loadCategories()
  } catch {
    ElMessage.error('删除失败')
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.category-manage {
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
