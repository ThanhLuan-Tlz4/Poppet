



-- =========================================
-- CREATE DATABASE
-- =========================================
CREATE DATABASE POPPET;

-- =========================================
-- EXTENSION
-- =========================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

SET search_path TO public;

-- =========================================
-- USERS
-- =========================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    full_name VARCHAR(150),
    phone VARCHAR(20),
    avatar_url TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (email, password, full_name, role)
VALUES (
    'admin@poppet.com',
    crypt('14042004l', gen_salt('bf', 10)),
    'Super Admin',
    'ADMIN'
);

-- =========================================
-- REFRESH TOKENS
-- =========================================
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token TEXT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================================
-- CATEGORIES
-- =========================================
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- PET TYPES
-- =========================================
CREATE TABLE pet_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    characteristics TEXT,
    avatar_url TEXT,
    category_id UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- =========================================
-- PETS
-- =========================================
CREATE TABLE pets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    image_url TEXT,
    description TEXT,
    price NUMERIC(12,2) NOT NULL,
    stock INT DEFAULT 1,
    category_id UUID,
    pet_type_id UUID,
    is_active BOOLEAN DEFAULT TRUE,
    weight NUMERIC(6,2),
    age INT,
    gender VARCHAR(10),
    vaccinated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (pet_type_id) REFERENCES pet_types(id) ON DELETE SET NULL
);

-- =========================================
-- ITEM CATEGORIES
-- =========================================
CREATE TABLE item_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) UNIQUE NOT NULL,
	avatar_url TEXT,
    description TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- BRANDS
-- =========================================
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) UNIQUE NOT NULL,
	avatar_url TEXT,
    description TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- ITEMS
-- =========================================
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    image_url TEXT,
    description TEXT,
    price NUMERIC(12,2) NOT NULL,
    stock INT DEFAULT 0,
    discount_percent NUMERIC(5,2) DEFAULT 0,
    category_id UUID,
    item_categories_id UUID,
    brand_id UUID,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (item_categories_id) REFERENCES item_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- =========================================
-- PET MEDIA
-- =========================================
CREATE TABLE pet_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pet_id UUID NOT NULL,
    media_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

-- =========================================
-- ITEM MEDIA
-- =========================================
CREATE TABLE item_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL,
    media_url TEXT NOT NULL,
    is_main BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- =========================================
-- ITEM RATINGS
-- =========================================
CREATE TABLE item_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    item_id UUID NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, item_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- =========================================
-- CARTS
-- =========================================
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================================
-- CART ITEMS
-- =========================================
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL,
    item_id UUID,
    pet_id UUID,
    quantity INT NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

-- =========================================
-- ORDERS
-- =========================================
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    total_amount NUMERIC(14,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING',
    shipping_address TEXT NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================================
-- ORDER DETAILS
-- =========================================
CREATE TABLE order_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL,
    item_id UUID,
    pet_id UUID,
    price NUMERIC(12,2) NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE SET NULL
);


-- =========================================
-- IMAGE URL DÙNG CHUNG
-- =========================================
-- https://res.cloudinary.com/djyqa0ibv/image/upload/v1774111752/avatars/1774111751819-dac-diem-nhan-dien-cach-nuoi-meo-anh-long-ngan-202104221526171965.webp.webp

-- =========================================
-- USERS (5)
-- =========================================
INSERT INTO users (email, password, full_name, role)
VALUES 
('user1@gmail.com', crypt('123456', gen_salt('bf')), 'User 1', 'USER'),
('user2@gmail.com', crypt('123456', gen_salt('bf')), 'User 2', 'USER'),
('user3@gmail.com', crypt('123456', gen_salt('bf')), 'User 3', 'USER'),
('user4@gmail.com', crypt('123456', gen_salt('bf')), 'User 4', 'USER'),
('user5@gmail.com', crypt('123456', gen_salt('bf')), 'User 5', 'USER');

-- =========================================
-- CATEGORIES (Chó / Mèo)
-- =========================================
INSERT INTO categories (id, name) VALUES
(gen_random_uuid(), 'Chó'),
(gen_random_uuid(), 'Mèo');

-- =========================================
-- PET TYPES (5)
-- =========================================
INSERT INTO pet_types (name, category_id)
SELECT x.name, c.id
FROM categories c,
(VALUES 
('Husky'),
('Corgi'),
('Poodle'),
('Mèo Anh lông ngắn'),
('Mèo Ba Tư')
) AS x(name)
LIMIT 5;

-- =========================================
-- PETS (5)
-- =========================================
INSERT INTO pets (name, price, stock)
VALUES
('Husky trắng', 5000000, 5),
('Corgi chân ngắn', 6000000, 3),
('Poodle nâu', 4000000, 4),
('Mèo Anh xám', 3500000, 6),
('Mèo Ba Tư trắng', 7000000, 2);

-- =========================================
-- ITEM CATEGORIES (5)
-- =========================================
INSERT INTO item_categories (name)
VALUES
('Thức ăn'),
('Đồ chơi'),
('Phụ kiện'),
('Chuồng'),
('Vệ sinh');

-- =========================================
-- BRANDS (5)
-- =========================================
INSERT INTO brands (name)
VALUES
('Royal Canin'),
('Pedigree'),
('Whiskas'),
('SmartHeart'),
('ProPet');

-- =========================================
-- ITEMS (5)
-- =========================================
INSERT INTO items (name, price, stock, discount_percent)
VALUES
('Thức ăn chó Royal', 200000, 50, 10),
('Thức ăn mèo Whiskas', 150000, 40, 5),
('Đồ chơi bóng', 50000, 100, 0),
('Chuồng thú cưng', 800000, 10, 15),
('Dây dắt chó', 120000, 30, 20);

-- =========================================
-- PET MEDIA (mỗi pet 2 ảnh)
-- =========================================
INSERT INTO pet_media (pet_id, media_url)
SELECT p.id,
'https://res.cloudinary.com/djyqa0ibv/image/upload/v1774111752/avatars/1774111751819-dac-diem-nhan-dien-cach-nuoi-meo-anh-long-ngan-202104221526171965.webp.webp'
FROM pets p, generate_series(1,2);

-- =========================================
-- ITEM MEDIA (mỗi item 2 ảnh)
-- =========================================
INSERT INTO item_media (item_id, media_url)
SELECT i.id,
'https://res.cloudinary.com/djyqa0ibv/image/upload/v1774111752/avatars/1774111751819-dac-diem-nhan-dien-cach-nuoi-meo-anh-long-ngan-202104221526171965.webp.webp'
FROM items i, generate_series(1,2);

-- =========================================
-- CARTS (5)
-- =========================================
INSERT INTO carts (user_id)
SELECT id FROM users LIMIT 5;

-- =========================================
-- CART ITEMS (5)
-- =========================================
INSERT INTO cart_items (cart_id, item_id, quantity)
SELECT c.id, i.id, 1
FROM carts c
JOIN items i ON true
LIMIT 5;

-- =========================================
-- ORDERS (5)
-- =========================================
INSERT INTO orders (user_id, total_amount, shipping_address)
SELECT id, 500000, 'HCM City'
FROM users
LIMIT 5;

-- =========================================
-- ORDER DETAILS (5)
-- =========================================
INSERT INTO order_details (order_id, item_id, price, quantity)
SELECT o.id, i.id, i.price, 1
FROM orders o
JOIN items i ON true
LIMIT 5;

-- =========================================
-- ITEM RATINGS (5)
-- =========================================
INSERT INTO item_ratings (user_id, item_id, rating, comment)
SELECT u.id, i.id, 5, 'Rất tốt'
FROM users u
JOIN items i ON true
LIMIT 5;


Selec