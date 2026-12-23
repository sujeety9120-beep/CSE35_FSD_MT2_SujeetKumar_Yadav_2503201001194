
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

let cart = [];

// Test API
app.get("/", (req, res) => {
    res.send("Shopping Cart Backend is Running!");
});

// Get All Products
app.get("/products", async (req, res) => {
    try {
        const response = await axios.get(
            "https://dummyjson.com/products"
        );
        res.json(response.data.products);
    } catch (error) {
        res.status(500).json({ message: "Error fetching products" });
    }
});

// Search Products
app.get("/products/search", async (req, res) => {
    try {
        const q = req.query.q || "";
        const response = await axios.get(
            `https://dummyjson.com/products/search?q=${encodeURIComponent(q)}`
        );
        res.json(response.data.products);
    } catch (error) {
        res.status(500).json({ message: "Search failed" });
    }
});

// Get Product By ID
app.get("/products/:id", async (req, res) => {
    try {
        const response = await axios.get(
            `https://dummyjson.com/products/${req.params.id}`
        );
        res.json(response.data);
    } catch (error) {
        res.status(404).json({ message: "Product not found" });
    }
});

// Add To Cart
app.post("/cart", async (req, res) => {
    try {
        const { productId } = req.body;

        const response = await axios.get(
            `https://dummyjson.com/products/${productId}`
        );

        const product = response.data;
        const existing = cart.find(item => item.id === product.id);

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        res.json({ message: "Product added", cart });
    } catch (error) {
        res.status(404).json({ message: "Product not found" });
    }
});

// Get Cart
app.get("/cart", (req, res) => {
    res.json(cart);
});

// Update Quantity
app.put("/cart/:id", (req, res) => {
    const id = Number(req.params.id);
    const { quantity } = req.body;

    const product = cart.find(item => item.id === id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
    }

    product.quantity = quantity;
    res.json({ message: "Cart updated", cart });
});

// Remove Product
app.delete("/cart/:id", (req, res) => {
    const id = Number(req.params.id);
    cart = cart.filter(item => item.id !== id);
    res.json({ message: "Product removed", cart });
});

// Clear Cart
app.delete("/cart", (req, res) => {
    cart = [];
    res.json({ message: "Cart cleared" });
});

// Cart Summary
app.get("/cart/summary", (req, res) => {
    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    res.json({
        totalItems,
        totalPrice: Number(totalPrice.toFixed(2))
    });
});

// Place Order
app.post("/order", (req, res) => {
    if (cart.length === 0) {
        return res.status(400).json({
            message: "Your cart is empty"
        });
    }

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const order = {
        orderId: Date.now(),
        items: [...cart],
        totalItems,
        totalPrice: Number(totalPrice.toFixed(2)),
        status: "Order Placed"
    };

    cart = [];

    res.json({
        message: "Order placed successfully!",
        order
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
