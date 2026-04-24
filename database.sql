-- SQL Schema for POS Transaction Management System
-- Create this database in your phpMyAdmin or MySQL server

CREATE DATABASE IF NOT EXISTS pos_system;
USE pos_system;

-- 1. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    contact VARCHAR(50),
    location TEXT,
    order_date DATE,
    membership VARCHAR(50),
    member_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. MEMBERS TABLE (for login access)
CREATE TABLE IF NOT EXISTS members (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 23-2001
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    contact VARCHAR(50),
    membership_type VARCHAR(50),
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT, -- links to customers.id (nullable if guest/member)
    customer_name VARCHAR(255),
    email VARCHAR(255),
    contact VARCHAR(50),
    subtotal VARCHAR(50),
    discount VARCHAR(50),
    service_fee VARCHAR(50),
    tax VARCHAR(50),
    total VARCHAR(50),
    items TEXT, -- Storing item list as text for simplicity
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- 4. ADMINS TABLE (for dashboard access)
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Initial Admin Account
INSERT INTO admins (username, password) VALUES ('admin', 'admin123');

-- 5. CONFIG TABLE (for global settings like system-wide MOQ)
CREATE TABLE IF NOT EXISTS system_config (
    config_key VARCHAR(50) PRIMARY KEY,
    config_value VARCHAR(255)
);

INSERT INTO system_config (config_key, config_value) VALUES ('global_moq', '12');
