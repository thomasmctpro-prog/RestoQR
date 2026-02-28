-- Restaurant Management System Schema

-- Create custom types
CREATE TYPE user_role AS ENUM ('manager', 'waiter', 'kitchen');
CREATE TYPE table_status AS ENUM ('free', 'occupied', 'ordering', 'waiting', 'payment');
CREATE TYPE order_status AS ENUM ('received', 'preparing', 'ready', 'served', 'completed', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'partial', 'paid');

-- 1. Restaurants table
CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    settings JSONB DEFAULT '{"enable_live_status": true, "enable_wait_time": false}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Users table (Admin/Staff)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id), -- Links to Supabase Auth
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'waiter',
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tables (Physical tables in the restaurant)
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    numero TEXT NOT NULL,
    pos_x INTEGER DEFAULT 0,
    pos_y INTEGER DEFAULT 0,
    status table_status DEFAULT 'free',
    needs_assistance BOOLEAN DEFAULT false,
    current_session_id UUID, -- Can link to an order or concept of a session
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(restaurant_id, numero)
);

-- 4. Menu Items
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    allergens TEXT[] DEFAULT '{}',
    in_stock BOOLEAN DEFAULT true,
    image_url TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    status order_status DEFAULT 'received',
    guests_count INTEGER DEFAULT 1,
    total DECIMAL(10, 2) DEFAULT 0.00,
    payment_status payment_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Order Items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
    quantity INTEGER DEFAULT 1,
    notes TEXT,
    split_paid_amount DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Realtime for relevant tables
alter publication supabase_realtime add table tables;
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;

-- Basic Row Level Security (RLS) policies 
-- (Note: In a true production app, you'd want stricter policies checking auth.uid() against the users table)

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Allow read access to menu items and tables for everyone (clients scanning QR codes)
CREATE POLICY "Public read access to menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read access to tables" ON tables FOR SELECT USING (true);
CREATE POLICY "Public read access to restaurants" ON restaurants FOR SELECT USING (true);

-- Allow inserting orders and order_items for everyone (unauthenticated clients)
CREATE POLICY "Public insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update orders" ON orders FOR UPDATE USING (true);
CREATE POLICY "Public select orders" ON orders FOR SELECT USING (true);

CREATE POLICY "Public insert order_items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update order_items" ON order_items FOR UPDATE USING (true);
CREATE POLICY "Public select order_items" ON order_items FOR SELECT USING (true);

-- Allow table updates (like needs_assistance) for everyone
CREATE POLICY "Public update tables" ON tables FOR UPDATE USING (true);

-- To safely manage Admin rights, you would write policies that check `auth.uid() IN (SELECT id FROM users WHERE role = 'manager')`
-- For simplicity in this scaffold, we'll allow all operations if authenticated:
CREATE POLICY "Authenticated full access to restaurants" ON restaurants USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access to users" ON users USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access to tables" ON tables USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access to menu_items" ON menu_items USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access to orders" ON orders USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access to order_items" ON order_items USING (auth.role() = 'authenticated');
