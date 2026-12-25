const CART_API_URL = "https://shopease-backend-5m2s.onrender.com/api";

async function loadCart() {

    const user = JSON.parse(localStorage.getItem("user"));
    const container = document.getElementById("cartContainer");

    if (!user) {
        container.innerHTML = `
            <div class="cart-total">
                <h2>Please login to view your cart.</h2>
                <a href="login.html" class="shop-btn">Login Now</a>
            </div>
        `;
        return;
    }

    try {

        const response = await fetch(
            `${CART_API_URL}/cart/${user.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load cart");
        }

        const data = await response.json();

        const cart = data.cart;
        const total = Number(data.total);

        container.innerHTML = "";

        if (!Array.isArray(cart) || cart.length === 0) {

            container.innerHTML = `
                <div class="cart-total">
                    <h2>Your cart is empty! 🛒</h2>
                    <p>Looks like you haven't added anything yet.</p>
                    <br>
                    <a href="index.html" class="shop-btn">
                        Start Shopping
                    </a>
                </div>
            `;

            return;
        }

        // Display cart products
        cart.forEach(item => {

            const subtotal =
                Number(item.price) * Number(item.quantity);

            const div = document.createElement("div");

            div.className = "cart-item";

            // Product Image
            if (item.image) {

                const img = document.createElement("img");

                img.src = item.image.startsWith("http")
                    ? item.image
                    : `http://localhost:5000${item.image}`;

                img.alt = item.name;

                div.appendChild(img);
            }

            // Product Details
            const details = document.createElement("div");

            details.className = "cart-details";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent =
                `Price: ₹${Number(item.price).toFixed(2)}`;

            const subtotalText = document.createElement("p");
            subtotalText.textContent =
                `Subtotal: ₹${subtotal.toFixed(2)}`;

            details.appendChild(name);
            details.appendChild(price);
            details.appendChild(subtotalText);

            // Quantity Controls
            const quantityDiv = document.createElement("div");

            quantityDiv.className = "quantity-controls";

            const minusBtn = document.createElement("button");
            minusBtn.textContent = "-";

            minusBtn.disabled = Number(item.quantity) <= 1;

            minusBtn.onclick = () =>
                updateQuantity(item.id, Number(item.quantity) - 1);

            const quantityText = document.createElement("span");
            quantityText.textContent = item.quantity;

            const plusBtn = document.createElement("button");
            plusBtn.textContent = "+";

            plusBtn.onclick = () =>
                updateQuantity(item.id, Number(item.quantity) + 1);

            quantityDiv.appendChild(minusBtn);
            quantityDiv.appendChild(quantityText);
            quantityDiv.appendChild(plusBtn);

            // Remove Button
            const removeBtn = document.createElement("button");

            removeBtn.textContent = "Remove";
            removeBtn.className = "remove-btn";

            removeBtn.onclick = () => removeItem(item.id);

            div.appendChild(details);
            div.appendChild(quantityDiv);
            div.appendChild(removeBtn);

            container.appendChild(div);

        });


        // Total Amount Section
        const totalDiv = document.createElement("div");

        totalDiv.className = "cart-total";

        totalDiv.innerHTML = `
            <h2>Total Amount: ₹${total.toFixed(2)}</h2>

            <button onclick="placeOrder()">
                Place Order →
            </button>
        `;

        container.appendChild(totalDiv);

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="cart-total">
                <p>Unable to load cart. Please try again.</p>
            </div>
        `;

    }
}


// Update Quantity
async function updateQuantity(cartId, quantity) {

    if (quantity < 1) {
        alert("Minimum quantity is 1.");
        return;
    }

    try {

        const response = await fetch(
            `${CART_API_URL}/cart/update/${cartId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({ quantity })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update quantity");
        }

        loadCart();

    } catch (error) {

        alert(error.message);

    }
}


// Remove Product
async function removeItem(cartId) {

    if (!confirm("Remove this product from cart?")) {
        return;
    }

    try {

        const response = await fetch(
            `${CART_API_URL}/cart/remove/${cartId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to remove product");
        }

        alert("Product removed successfully!");

        loadCart();

    } catch (error) {

        alert(error.message);

    }
}


// Place Order
async function placeOrder() {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        alert("Please login first!");
        return;
    }

    try {

        const response = await fetch(
            `${CART_API_URL}/orders/place`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    user_id: user.id
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || data.error || "Order failed"
            );
        }

        alert("Order placed successfully!");

        window.location.href = "orders.html";

    } catch (error) {

        alert(error.message);

    }
}


// Load Cart
loadCart();