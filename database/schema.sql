-- MESGo E-Commerce Database Schema (MySQL 8.x)
CREATE DATABASE IF NOT EXISTS mesgo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mesgo;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  role ENUM('pembeli', 'penjual', 'internal', 'kurir') NOT NULL DEFAULT 'pembeli',
  meta_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS addresses (
  id VARCHAR(32) PRIMARY KEY,
  user_id VARCHAR(32) NOT NULL,
  label VARCHAR(50) NOT NULL,
  recipient VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  full_address TEXT NOT NULL,
  postal_code VARCHAR(10),
  note VARCHAR(255),
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(32) PRIMARY KEY,
  sku VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(60) NOT NULL,
  price INT NOT NULL,
  original_price INT,
  stock INT NOT NULL DEFAULT 0,
  restock_threshold INT NOT NULL DEFAULT 10,
  rating DECIMAL(2,1) DEFAULT 4.9,
  reviews_count INT DEFAULT 0,
  sold_count INT DEFAULT 0,
  description TEXT,
  specs_json JSON,
  image_url VARCHAR(255),
  video_duration VARCHAR(16) DEFAULT '02:34'
);

CREATE TABLE IF NOT EXISTS vouchers (
  code VARCHAR(32) PRIMARY KEY,
  discount_type ENUM('fixed', 'percent', 'shipping') NOT NULL,
  value INT NOT NULL,
  max_discount INT DEFAULT 0,
  min_spend INT NOT NULL DEFAULT 0,
  quota INT NOT NULL DEFAULT 100,
  used_count INT NOT NULL DEFAULT 0,
  status ENUM('Aktif', 'Terjadwal', 'Berakhir') DEFAULT 'Aktif',
  description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(32) PRIMARY KEY,
  user_id VARCHAR(32) NOT NULL,
  status ENUM('Menunggu bayar', 'Diproses', 'Menunggu Pickup', 'Dalam Pengiriman', 'Selesai', 'Komplain') NOT NULL,
  subtotal INT NOT NULL,
  shipping_cost INT NOT NULL,
  discount INT NOT NULL DEFAULT 0,
  total INT NOT NULL,
  voucher_code VARCHAR(32),
  payment_method VARCHAR(60) NOT NULL,
  courier_name VARCHAR(60) NOT NULL,
  tracking_number VARCHAR(64),
  pickup_otp VARCHAR(20),
  assigned_courier_id VARCHAR(32),
  shipping_address TEXT NOT NULL,
  note VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(32) NOT NULL,
  product_id VARCHAR(32) NOT NULL,
  variant VARCHAR(60),
  qty INT NOT NULL,
  unit_price INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS shipments_pod (
  order_id VARCHAR(32) PRIMARY KEY,
  courier_id VARCHAR(32),
  photo_name VARCHAR(160),
  gps_coord VARCHAR(80),
  receiver_name VARCHAR(120),
  courier_note TEXT,
  delivered_at TIMESTAMP NULL,
  verified BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS complaints_chat (
  id VARCHAR(32) PRIMARY KEY,
  order_id VARCHAR(32),
  user_id VARCHAR(32) NOT NULL,
  type ENUM('complaint', 'support_chat', 'product_discussion', 'review') NOT NULL,
  title VARCHAR(180),
  message TEXT NOT NULL,
  reply TEXT,
  status VARCHAR(40) DEFAULT 'Baru',
  attachments_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
