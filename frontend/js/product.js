const PRODUCT_API_URL = "https://shopease-backend-5m2s.onrender.com/api";

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

async function loadProductDetails() {
    const container = document.getElementById("productDetails");

    if (!productId) {
        container.innerHTML = "<h3>Product ID not found!</h3>";
        return;
    }

    try {
        const response = await fetch(
            `${PRODUCT_API_URL}/products/${productId}`
        );

        if (!response.ok) {
            throw new Error("Product not found");
        }

        const product = await response.json();

        container.innerHTML = `
            <div class="product-card">
                <img 
                    src="${product.image || 'https://placehold.co/400x300?text=Product'}"
                    alt="Product"
                >

                <h2>${product.name}</h2>

                <p>${product.description || "No description available."}</p>

                <h3>Price: ₹${product.price}</h3>

                <p>Category: ${product.category || "General"}</p>

                <p>Available Stock: ${product.stock}</p>

                <label>Quantity:</label>

                <input 
                    type="number" 
                    id="quantity" 
                    value="1" 
                    min="1"
                    max="${product.stock}"
                >

                <br><br>

                <button onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `;

    } catch (error) {
        console.error(error);
        container.innerHTML = "<h3>Unable to load product details.</h3>";
    }
}

async function addToCart(productId) {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    const quantity = Number(document.getElementById("quantity").value);

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert("Please enter a valid quantity.");
        return;
    }

    try {
        const response = await fetch(`${PRODUCT_API_URL}/cart/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_id: user.id,
                product_id: productId,
                quantity: quantity
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Unable to add product");
        }

        alert("Product added to cart successfully!");

    } catch (error) {
        alert(error.message);
    }
}

loadProductDetails();