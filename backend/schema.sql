-- Drop tables if they exist for idempotency
DROP TABLE IF EXISTS shipments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(100),
    harvest_date DATE,
    farmer_info JSONB, -- e.g., {"name": "Ramu", "location": "Karnataka", "story": "..."}
    nutrition_facts JSONB, -- e.g., {"calories": 120, "protein": "5g", "fiber": "10g"}
    images TEXT[],
    is_organic BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled')),
    payment_method VARCHAR(50) DEFAULT 'Credit Card',
    payment_status VARCHAR(50) DEFAULT 'Pending',
    shipping_address JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    price_at_time DECIMAL(10, 2) NOT NULL
);

-- Shipments Table
CREATE TABLE shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    awb_number VARCHAR(100),
    tracking_id VARCHAR(100),
    courier_partner VARCHAR(100),
    tracking_url TEXT,
    estimated_delivery DATE,
    status VARCHAR(50) DEFAULT 'Shipment Created',
    history JSONB DEFAULT '[]'::jsonb, -- Array of timeline events {"status": "Picked Up", "timestamp": "...", "location": "..."}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reviews Table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mock Data Insertion (For testing)

INSERT INTO products (name, description, price, stock, category, harvest_date, farmer_info, nutrition_facts, images, is_organic)
VALUES (
    'Premium Pearl Millet (Bajra)',
    'High-quality, organic pearl millet harvested fresh from the fields of Rajasthan. Rich in iron and fiber.',
    25.50,
    100,
    'Pearl Millet',
    '2026-06-15',
    '{"name": "Suresh Kumar", "location": "Rajasthan", "story": "Farming with traditional organic methods for 20 years."}',
    '{"calories": 378, "protein": "11g", "fiber": "8.5g", "iron": "8mg"}',
    ARRAY['https://images.unsplash.com/photo-1586201375761-83865001e8ac?q=80&w=1000&auto=format&fit=crop'],
    true
),
(
    'Organic Foxtail Millet (Kangni)',
    'Nutrient-dense foxtail millet, perfect for a healthy breakfast porridge or rice substitute.',
    30.00,
    50,
    'Foxtail Millet',
    '2026-05-20',
    '{"name": "Lakshmi Narayana", "location": "Andhra Pradesh", "story": "Cultivating ancient grains to promote sustainable agriculture."}',
    '{"calories": 331, "protein": "12.3g", "fiber": "8g", "calcium": "31mg"}',
    ARRAY['https://images.unsplash.com/photo-1627844642677-9b2f6711a686?q=80&w=1000&auto=format&fit=crop'],
    true
);
