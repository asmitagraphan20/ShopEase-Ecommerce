// Create API to View All Orders
const { verifyToken, adminOnly } =
require("../middleware/authMiddleware");

const express = require("express");
const router = express.Router();

const pool = require("../config/db");

// 1. Place Order
router.post("/place", async (req, res) => {

    const client = await pool.connect();

    try {

        const { user_id } = req.body;

        if (!Number.isInteger(user_id) || user_id < 1) {
            return res.status(400).json({
                message: "Valid user ID is required"
            });
        }

        // Start transaction
        await client.query("BEGIN");

        // Get cart products and lock their product rows
        const cartResult = await client.query(
            `SELECT
                cart.product_id,
                cart.quantity,
                products.name,
                products.price,
                products.stock
             FROM cart
             JOIN products ON cart.product_id = products.id
             WHERE cart.user_id = $1
             ORDER BY products.id
             FOR UPDATE OF products`,
            [user_id]
        );

        const cartItems = cartResult.rows;

        // Check empty cart
        if (cartItems.length === 0) {

            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        let totalAmount = 0;

        // Check stock and calculate total
        for (const item of cartItems) {

            if (item.quantity > item.stock) {

                await client.query("ROLLBACK");

                return res.status(400).json({
                    message: `Insufficient stock for ${item.name}`
                });
            }

            totalAmount += Number(item.price) * item.quantity;
        }

        // Create order
        const orderResult = await client.query(
            `INSERT INTO orders
             (user_id, total_amount, status)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [user_id, totalAmount, "Pending"]
        );

        const order = orderResult.rows[0];

        // Insert order items and reduce stock
        for (const item of cartItems) {

            await client.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price)
                 VALUES ($1, $2, $3, $4)`,
                [
                    order.id,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );

            await client.query(
                `UPDATE products
                 SET stock = stock - $1
                 WHERE id = $2`,
                [item.quantity, item.product_id]
            );

        }

        // Clear cart
        await client.query(
            "DELETE FROM cart WHERE user_id = $1",
            [user_id]
        );

        // Complete transaction
        await client.query("COMMIT");

        res.status(201).json({
            message: "Order placed successfully!",
            order: order,
            items: cartItems
        });

    } catch (error) {

        await client.query("ROLLBACK");

        console.log(error);

        res.status(500).json({
            message: "Order processing failed"
        });

    } finally {

        client.release();

    }

});

//2. Get All Orders (Admin Only)
router.get("/all", verifyToken, adminOnly, async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT
                orders.id,
                orders.user_id,
                users.name AS customer_name,
                users.email,
                orders.total_amount,
                orders.status,
                orders.order_date
             FROM orders
             JOIN users ON orders.user_id = users.id
             ORDER BY orders.id DESC`
        );

        res.json(result.rows);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to fetch orders"
        });

    }

});

//3. Update Order Status - Admin Only
router.put("/status/:id", verifyToken, adminOnly, async (req, res) => {

    try {

        const { id } = req.params;
        const { status } = req.body;

        const allowedStatus = [
            "Pending",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully!",
            order: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Unable to update order"
        });

    }

});

// 4. Get User Order History
router.get("/history/:user_id", async (req, res) => {

    try {

        const { user_id } = req.params;

        const result = await pool.query(
            `SELECT * FROM orders
             WHERE user_id = $1
             ORDER BY order_date DESC`,
            [user_id]
        );

        res.json({
            message: "Order history retrieved successfully",
            orders: result.rows
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });

    }

});


// 5. Get Single Order Details
router.get("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            `SELECT
                orders.id AS order_id,
                orders.total_amount,
                orders.status,
                orders.order_date,
                products.name,
                order_items.quantity,
                order_items.price
             FROM orders
             JOIN order_items
                ON orders.id = order_items.order_id
             JOIN products
                ON order_items.product_id = products.id
             WHERE orders.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Order not found"
            });

        }

        res.json({
            order: result.rows
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });

    }

});

module.exports = router;