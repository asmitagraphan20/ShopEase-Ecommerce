// Secure Product Management APIs
const { verifyToken, adminOnly } =
require("../middleware/authMiddleware");

const express = require("express");
const router = express.Router();

const pool = require("../config/db");

// 1. Add Product
router.post("/add", verifyToken, adminOnly, async (req, res) => {

    try {

        const {
            name,
            description,
            price,
            image,
            category,
            stock
        } = req.body;

        const result = await pool.query(
            `INSERT INTO products
            (name, description, price, image, category, stock)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,

            [name, description, price, image, category, stock]
        );

        res.status(201).json({
            message: "Product added successfully!",
            product: result.rows[0]
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 2. Get All Products
router.get("/", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT * FROM products ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 3. Get Single Product
router.get("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM products WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Product not found"
            });

        }

        res.json(result.rows[0]);

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 4. Update Product
router.put("/:id", verifyToken, adminOnly, async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            description,
            price,
            image,
            category,
            stock
        } = req.body;

        const result = await pool.query(
            `UPDATE products
            SET name=$1, description=$2, price=$3,
            image=$4, category=$5, stock=$6
            WHERE id=$7
            RETURNING *`,

            [name, description, price, image, category, stock, id]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: "Product not found"
            });

        }

        res.json({
            message: "Product updated successfully!",
            product: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error"
        });
    }

});


// 5. Delete Product
// Delete Product
router.delete("/:id", verifyToken, adminOnly, async (req, res) => {

    const productId = req.params.id;

    try {

        // Check whether product exists in previous orders
        const orderCheck = await pool.query(
            "SELECT id FROM order_items WHERE product_id = $1 LIMIT 1",
            [productId]
        );

        if (orderCheck.rows.length > 0) {
            return res.status(400).json({
                message: "This product is already included in an order and cannot be deleted."
            });
        }

        // Remove product from cart
        await pool.query(
            "DELETE FROM cart WHERE product_id = $1",
            [productId]
        );

        // Delete product
        const result = await pool.query(
            "DELETE FROM products WHERE id = $1 RETURNING *",
            [productId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });

    } catch (error) {

        console.error("Delete Product Error:", error);

        res.status(500).json({
            message: "Failed to delete product",
            error: error.message
        });

    }

});

module.exports = router;