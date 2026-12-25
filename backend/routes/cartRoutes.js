const express = require("express");
const router = express.Router();

const pool = require("../config/db");

// 1. Add Product to Cart
router.post("/add", async (req, res) => {

    try {

        const { user_id, product_id, quantity } = req.body;

        if (!user_id || !product_id || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Valid user, product and quantity are required"
            });
        }

        // Check product availability
        const product = await pool.query(
            "SELECT * FROM products WHERE id = $1",
            [product_id]
        );

        if (product.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.rows[0].stock) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        // Add or update cart item
        const result = await pool.query(
            `INSERT INTO cart (user_id, product_id, quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, product_id)
             DO UPDATE SET quantity = cart.quantity + EXCLUDED.quantity
             RETURNING *`,
            [user_id, product_id, quantity]
        );

        res.json({
            message: "Product added to cart successfully!",
            cart: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 2. View Cart
router.get("/:user_id", async (req, res) => {

    try {

        const { user_id } = req.params;

        const result = await pool.query(
            `SELECT
                cart.id,
                products.name,
                products.price,
                cart.quantity,
                (products.price * cart.quantity) AS subtotal
             FROM cart
             JOIN products ON cart.product_id = products.id
             WHERE cart.user_id = $1`,
            [user_id]
        );

        const total = result.rows.reduce(
            (sum, item) => sum + Number(item.subtotal),
            0
        );

        res.json({
            cart: result.rows,
            total: total
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 3. Update Cart Quantity
router.put("/update/:id", async (req, res) => {

    try {

        const { id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const result = await pool.query(
            `UPDATE cart
             SET quantity = $1
             WHERE id = $2
             RETURNING *`,
            [quantity, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Cart updated successfully!",
            cart: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 4. Remove Product from Cart
router.delete("/remove/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM cart WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Product removed from cart!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});

module.exports = router;