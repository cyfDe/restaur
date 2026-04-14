-- 情侣点菜 App 数据库初始化
-- 在 Supabase SQL Editor 中执行此文件

-- 1. 菜品分类表
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 菜品表
CREATE TABLE IF NOT EXISTS dishes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID NOT NULL REFERENCES categories(id),
  name VARCHAR(100) NOT NULL,
  image_url TEXT,
  description TEXT,
  tags TEXT[] DEFAULT '{}',
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 点菜记录表
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  meal_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_type VARCHAR(20) NOT NULL DEFAULT 'lunch',
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. 点菜明细表
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  dish_id UUID NOT NULL REFERENCES dishes(id),
  quantity INT NOT NULL DEFAULT 1
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_dishes_category ON dishes(category_id);
CREATE INDEX IF NOT EXISTS idx_dishes_available ON dishes(is_available);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(meal_date);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- RLS 策略（个人使用，设为公开读写）
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- 允许匿名用户完全访问（个人项目，无需认证）
CREATE POLICY "允许所有操作" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许所有操作" ON dishes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许所有操作" ON orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许所有操作" ON order_items FOR ALL USING (true) WITH CHECK (true);

-- 创建 Storage Bucket（需要在 Supabase Dashboard 手动创建，或通过 API）
-- Bucket 名称: dish-images
-- 设置为 Public bucket

-- 插入一些默认分类
INSERT INTO categories (name, sort_order) VALUES
  ('荤菜', 1),
  ('素菜', 2),
  ('汤类', 3),
  ('主食', 4),
  ('小吃', 5)
ON CONFLICT (name) DO NOTHING;
