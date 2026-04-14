# 🍳 我们的小厨房 — 情侣点菜 App

一个轻量级的情侣/家庭点菜工具，后台管理菜品，H5 端浏览点菜。

## 技术栈

- Vue 3 + TypeScript + Vite
- H5 端：Vant 4
- 后台：Element Plus
- 后端：Supabase（PostgreSQL + Storage）
- 部署：Vercel

## 快速开始

### 1. 创建 Supabase 项目

1. 访问 [supabase.com](https://supabase.com) 创建免费项目
2. 在 SQL Editor 中执行 `supabase/migrations/001_init.sql`
3. 在 Storage 中创建名为 `dish-images` 的 Public Bucket
4. 从 Settings > API 获取 URL 和 anon key

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入 Supabase 的 URL 和 Key。

### 3. 安装依赖并启动

```bash
npm install
npm run dev
```

### 4. 访问

- H5 点菜端：`http://localhost:5173/`
- PC 后台管理：`http://localhost:5173/admin`

## 功能

- 后台：分类管理、菜品管理（含图片上传）、上下架控制
- H5 端：分类浏览、搜索、点菜、随机推荐、历史记录

## 部署到 Vercel

1. 将代码推送到 GitHub
2. 在 Vercel 导入项目
3. 设置环境变量 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`
4. 部署完成
