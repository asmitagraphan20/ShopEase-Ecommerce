const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

require("dotenv").config();

const app = express();

app.use(cors({
    origin: [
        "https://github.com/asmitagraphan20/ShopEase-Ecommerce"
    ]
}));

app.use(express.json());

// User Routes
const userRoutes = require("./routes/userRoutes");

app.use("/api/users", userRoutes);

// Product Routes 
const productRoutes = require("./routes/productRoutes");

app.use("/api/products", productRoutes);

// Cart Routes
const cartRoutes = require("./routes/cartRoutes");

app.use("/api/cart", cartRoutes);

// Order Routes
const orderRoutes = require("./routes/orderRoutes");

app.use("/api/orders", orderRoutes);



// Test API
app.get("/", (req, res) => {
    res.send("E-commerce Backend Running!");
});

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            message: "PostgreSQL Connected Successfully!",
            time: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});