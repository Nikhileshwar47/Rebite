
CREATE DATABASE IF NOT EXISTS smart_food_rescue;

USE smart_food_rescue;

CREATE TABLE IF NOT EXISTS food_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(80) NOT NULL,
    shop VARCHAR(150) NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    discount DECIMAL(5,2) NOT NULL DEFAULT 0,
    quantity INT NOT NULL DEFAULT 0,
    preparation_time VARCHAR(100),
    storage_details TEXT,
    delivery_radius DECIMAL(6,2) DEFAULT 0,
    image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(150) NOT NULL,
    mobile VARCHAR(10) NOT NULL,
    address TEXT NOT NULL,
    delivery_option VARCHAR(20) NOT NULL,
    total_products INT NOT NULL,
    total_quantity INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    gst DECIMAL(10,2) NOT NULL,
    delivery_charge DECIMAL(10,2) NOT NULL,
    grand_total DECIMAL(10,2) NOT NULL,
    estimated_time VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'Order Confirmed',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    food_id BIGINT,
    food_name VARCHAR(150) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE,

    FOREIGN KEY (food_id)
        REFERENCES food_items(id)
        ON DELETE SET NULL
);
