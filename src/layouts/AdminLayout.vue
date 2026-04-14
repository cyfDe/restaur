<template>
  <div class="admin-layout">
    <el-container>
      <el-aside width="200px">
        <div class="logo">🍳 小厨房后台</div>
        <el-menu :default-active="route.path" router>
          <el-menu-item index="/admin/categories">
            <el-icon><Folder /></el-icon>
            <span>分类管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/dishes">
            <el-icon><Dish /></el-icon>
            <span>菜品管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Folder, Dish } from '@element-plus/icons-vue'

const route = useRoute()
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #e6e6e6;
}
.el-aside {
  border-right: 1px solid #e6e6e6;
  background: #fff;
}
</style>
