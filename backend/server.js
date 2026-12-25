
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Serve your existing website through Express.
app.use(express.static(path.join(__dirname, "..")));


// Convert MySQL food row to your existing JavaScript format.
function formatFood(row) {
    return {
        id: Number(row.id),
        name: row.name,
        category: row.category,
        shop: row.shop,
        originalPrice: Number(row.original_price),
        discount: Number(row.discount),
        quantity: Number(row.quantity),
        preparationTime: row.preparation_time,
        storageDetails: row.storage_details,
        deliveryRadius: Number(row.delivery_radius),
        image: row.image
    };
}


// Convert MySQL order row to your existing JavaScript format.
function formatOrder(row, products) {
    return {
        orderID: row.order_code,
        customerName: row.customer_name,
        mobile: row.mobile,
        address: row.address,
        deliveryOption: row.delivery_option,
        products,
        totalProducts: Number(row.total_products),
        totalQuantity: Number(row.total_quantity),
        subtotal: Number(row.subtotal),
        gst: Number(row.gst),
        deliveryCharge: Number(row.delivery_charge),
        grandTotal: Number(row.grand_total),
        estimatedTime: row.estimated_time,
        status: row.status,
        orderDate: row.order_date
    };
}


// Test database connection.
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].databaseName
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});


// Add the six original sample foods only when the table is empty.
async function seedFoods() {
    const [rows] = await db.query(
        "SELECT COUNT(*) AS total FROM food_items"
    );

    if (Number(rows[0].total) > 0) return;

    const foods = [
        [
            "Cheese Pizza", "Pizza", "Food Corner",
            250, 30, 10, "15 minutes",
            "Keep properly covered and follow safe storage conditions.",
            5,
            "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700"
        ],
        [
            "Chicken Burger", "Burger", "Burger House",
            180, 25, 8, "20 minutes",
            "Keep appropriately packed and temperature controlled.",
            4,
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700"
        ],
        [
            "South Indian Meals", "Meals", "Annapoorna",
            150, 20, 12, "10 minutes",
            "Consume within the safe holding period.",
            6,
            "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700"
        ],
        [
            "French Fries", "Snacks", "Snack Spot",
            100, 20, 15, "10 minutes",
            "Store and handle hygienically.",
            3,
            "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700"
        ],
        [
            "Chocolate Cake", "Dessert", "Sweet Treats",
            300, 35, 6, "Ready to serve",
            "Keep refrigerated when required.",
            5,
            "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
        ],
        [
            "Fresh Juice", "Drinks", "Juice World",
            90, 15, 10, "5 minutes",
            "Keep chilled and consume promptly.",
            3,
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700"
        ]
    ];

    await db.query(
        `INSERT INTO food_items
        (name, category, shop, original_price, discount,
         quantity, preparation_time, storage_details,
         delivery_radius, image)
        VALUES ?`,
        [foods]
    );

    console.log("Six sample food items inserted.");
}


// GET all food items.
app.get("/api/foods", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM food_items ORDER BY id ASC"
        );

        res.json(rows.map(formatFood));

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not load food items."
        });
    }
});


// ADD a new food item.
app.post("/api/foods", async (req, res) => {
    try {
        const {
            name, category, shop, originalPrice,
            discount, quantity, preparationTime,
            storageDetails, deliveryRadius, image
        } = req.body;

        if (
            !name || !category || !shop ||
            !preparationTime || !storageDetails ||
            !Number.isFinite(Number(originalPrice)) ||
            Number(originalPrice) <= 0 ||
            !Number.isFinite(Number(discount)) ||
            Number(discount) < 0 ||
            Number(discount) > 90 ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) <= 0 ||
            !Number.isFinite(Number(deliveryRadius)) ||
            Number(deliveryRadius) < 0
        ) {
            return res.status(400).json({
                message: "Invalid food details."
            });
        }

        const [result] = await db.query(
            `INSERT INTO food_items
            (name, category, shop, original_price, discount,
             quantity, preparation_time, storage_details,
             delivery_radius, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, category, shop, originalPrice,
                discount, quantity, preparationTime,
                storageDetails, deliveryRadius,
                image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700"
            ]
        );

        const [rows] = await db.query(
            "SELECT * FROM food_items WHERE id = ?",
            [result.insertId]
        );

        res.status(201).json(formatFood(rows[0]));

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not add food item."
        });
    }
});


// DELETE a food item.
app.delete("/api/foods/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM food_items WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Food item not found."
            });
        }

        res.json({
            success: true,
            message: "Food item deleted."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not delete food item."
        });
    }
});


// GET all orders, including their food items.
app.get("/api/orders", async (req, res) => {
    try {
        const [orders] = await db.query(
            "SELECT * FROM orders ORDER BY id DESC"
        );

        const result = [];

        for (const order of orders) {
            const [items] = await db.query(
                `SELECT food_id, food_name, unit_price, quantity
                 FROM order_items WHERE order_id = ?`,
                [order.id]
            );

            const products = items.map(item => ({
                id: item.food_id,
                name: item.food_name,
                price: Number(item.unit_price),
                quantity: Number(item.quantity)
            }));

            result.push(formatOrder(order, products));
        }

        res.json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not load orders."
        });
    }
});


// PLACE ORDER.
// Stock checking, bill calculation and stock reduction happen
// inside a MySQL transaction.
app.post("/api/orders", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            customerName,
            mobile,
            address,
            deliveryOption,
            items
        } = req.body;

        if (
            !customerName ||
            !/^[6-9][0-9]{9}$/.test(String(mobile)) ||
            !address ||
            !["delivery", "pickup"].includes(deliveryOption) ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Invalid customer or order details."
            });
        }

        const combined = new Map();

        for (const item of items) {
            const id = Number(item.id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(id) || id <= 0 ||
                !Number.isInteger(quantity) || quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid order item."
                });
            }

            combined.set(
                id,
                (combined.get(id) || 0) + quantity
            );
        }

        await connection.beginTransaction();

        let subtotal = 0;
        let totalQuantity = 0;
        const products = [];

        for (const [foodId, quantity] of combined) {
            const [rows] = await connection.query(
                "SELECT * FROM food_items WHERE id = ? FOR UPDATE",
                [foodId]
            );

            if (
                rows.length === 0 ||
                Number(rows[0].quantity) < quantity
            ) {
                throw new Error(
                    "Some food quantities are no longer available."
                );
            }

            const food = rows[0];

            const price =
                Number(food.original_price) *
                (1 - Number(food.discount) / 100);

            const lineTotal = price * quantity;

            subtotal += lineTotal;
            totalQuantity += quantity;

            products.push({
                id: Number(food.id),
                name: food.name,
                price,
                quantity,
                lineTotal
            });
        }

        const gst = subtotal * 0.05;
        const deliveryCharge =
            deliveryOption === "delivery" ? 30 : 0;

        const grandTotal =
            subtotal + gst + deliveryCharge;

        const orderCode =
            "SFR" + Date.now() + Math.floor(Math.random() * 1000);

        const estimatedTime =
            deliveryOption === "delivery"
                ? "30–45 Minutes"
                : "Confirm with shop";

        const [orderResult] = await connection.query(
            `INSERT INTO orders
            (order_code, customer_name, mobile, address,
             delivery_option, total_products, total_quantity,
             subtotal, gst, delivery_charge, grand_total,
             estimated_time, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                orderCode,
                customerName,
                mobile,
                address,
                deliveryOption,
                products.length,
                totalQuantity,
                subtotal,
                gst,
                deliveryCharge,
                grandTotal,
                estimatedTime,
                "Order Confirmed"
            ]
        );

        for (const product of products) {
            await connection.query(
                `INSERT INTO order_items
                (order_id, food_id, food_name, unit_price,
                 quantity, line_total)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderResult.insertId,
                    product.id,
                    product.name,
                    product.price,
                    product.quantity,
                    product.lineTotal
                ]
            );

            await connection.query(
                `UPDATE food_items
                 SET quantity = quantity - ?
                 WHERE id = ?`,
                [product.quantity, product.id]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            order: {
                orderID: orderCode,
                customerName,
                mobile,
                address,
                deliveryOption,
                products,
                totalProducts: products.length,
                totalQuantity,
                subtotal,
                gst,
                deliveryCharge,
                grandTotal,
                estimatedTime,
                status: "Order Confirmed",
                orderDate: new Date().toLocaleString()
            }
        });

    } catch (error) {
        await connection.rollback();

        console.error(error);

        res.status(400).json({
            message: error.message || "Could not place order."
        });

    } finally {
        connection.release();
    }
});


// UPDATE ORDER STATUS.
app.patch("/api/orders/:orderCode/status", async (req, res) => {
    try {
        const allowedStatuses = [
            "Order Confirmed",
            "Preparing",
            "Ready for Pickup",
            "Out for Delivery",
            "Delivered",
            "Cancelled"
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        const [result] = await db.query(
            "UPDATE orders SET status = ? WHERE order_code = ?",
            [status, req.params.orderCode]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            success: true,
            message: "Order status updated."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not update order status."
        });
    }
});


// Start server only after MySQL connection and seeding succeed.
async function startServer() {
    try {
        await db.query("SELECT 1");

        console.log("MySQL connected.");

        await seedFoods();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(
                `Website running at http://localhost:${port}`
            );
        });

  } catch (error) {
    console.error("SERVER STARTUP FAILED!");
    console.error("Error details:", error);
    console.error("Error message:", error.message);
    process.exit(1);
}
}

startServer();
