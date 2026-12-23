
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000";

function App() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [sort, setSort] = useState("default");
    const [loading, setLoading] = useState(true);
    const [order, setOrder] = useState(null);

    // Fetch Products
    const fetchProducts = async () => {
        try {
            const response = await axios.get(`${API}/products`);
            setProducts(response.data);
        } catch (error) {
            alert("Products load nahi ho paaye!");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Cart
    const fetchCart = async () => {
        try {
            const response = await axios.get(`${API}/cart`);
            setCart(response.data);
        } catch (error) {
            alert("Cart load nahi ho paaya!");
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCart();
    }, []);

    // Add To Cart
    const addToCart = async (productId) => {
        try {
            const response = await axios.post(`${API}/cart`, {
                productId
            });
            setCart(response.data.cart);
            alert("Product added to cart!");
        } catch (error) {
            alert("Product add nahi hua!");
        }
    };

    // Update Quantity
    const updateQuantity = async (id, quantity) => {
        if (quantity < 1) return;

        try {
            const response = await axios.put(`${API}/cart/${id}`, {
                quantity
            });
            setCart(response.data.cart);
        } catch (error) {
            alert("Quantity update nahi hui!");
        }
    };

    // Remove Product
    const removeProduct = async (id) => {
        try {
            const response = await axios.delete(`${API}/cart/${id}`);
            setCart(response.data.cart);
        } catch (error) {
            alert("Product remove nahi hua!");
        }
    };

    // Clear Cart
    const clearCart = async () => {
        try {
            const response = await axios.delete(`${API}/cart`);
            setCart(response.data.cart);
        } catch (error) {
            alert("Cart clear nahi hua!");
        }
    };

    // Place Order
    const placeOrder = async () => {
        try {
            const response = await axios.post(`${API}/order`);

            setOrder(response.data.order);
            setCart([]);

            alert("Order Placed Successfully!");
        } catch (error) {
            alert(
                error.response?.data?.message || "Order failed"
            );
        }
    };

    // Categories
    const categories = [
        "all",
        ...new Set(products.map((product) => product.category))
    ];

    // Filter Products
    let filteredProducts = products.filter((product) => {
        const matchesSearch = product.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            category === "all" || product.category === category;

        return matchesSearch && matchesCategory;
    });

    // Sort Products
    if (sort === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    // Cart Summary
    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <div className="container">
            <h1>🛒 Shopping Cart App</h1>

            {/* Search */}
            <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {/* Category Filter */}
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
            >
                {categories.map((cat) => (
                    <option key={cat} value={cat}>
                        {cat === "all" ? "All Categories" : cat}
                    </option>
                ))}
            </select>

            {/* Price Sorting */}
            <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
            >
                <option value="default">Default Sorting</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
            </select>

            <h2>Products</h2>

            {loading ? (
                <p>Loading products...</p>
            ) : (
                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <div className="product-card" key={product.id}>
                            <img
                                src={product.thumbnail}
                                alt={product.title}
                            />

                            <h3>{product.title}</h3>
                            <p>Category: {product.category}</p>
                            <p>Price: ${product.price}</p>

                            <button
                                onClick={() => addToCart(product.id)}
                            >
                                Add To Cart
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <hr />

            {/* Shopping Cart */}
            <h2>🛒 My Cart</h2>

            {cart.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                        <h3>{item.title}</h3>
                        <p>Price: ${item.price}</p>

                        <button
                            onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                        >
                            -
                        </button>

                        <span> {item.quantity} </span>

                        <button
                            onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                            }
                        >
                            +
                        </button>

                        <button
                            onClick={() => removeProduct(item.id)}
                        >
                            Remove
                        </button>

                        <p>
                            Subtotal: $
                            {(item.price * item.quantity).toFixed(2)}
                        </p>
                    </div>
                ))
            )}

            {/* Cart Summary */}
            <div className="cart-summary">
                <h2>Cart Summary</h2>

                <h3>Total Items: {totalItems}</h3>

                <h3>Total Price: ${totalPrice.toFixed(2)}</h3>

                <button
                    onClick={clearCart}
                    disabled={cart.length === 0}
                >
                    Clear Cart
                </button>

                <button
                    onClick={placeOrder}
                    disabled={cart.length === 0}
                >
                    Checkout / Place Order
                </button>
            </div>

            {/* Order Success Message */}
            {order && (
                <div className="success-box">
                    <h2>🎉 Order Placed Successfully!</h2>

                    <p>Thank you for shopping with us.</p>

                    <h3>Order ID: {order.orderId}</h3>

                    <h3>Total Items: {order.totalItems}</h3>

                    <h3>
                        Total Amount: $
                        {order.totalPrice.toFixed(2)}
                    </h3>

                    <p>Status: {order.status}</p>
                </div>
            )}
        </div>
    );
}

export default App;
