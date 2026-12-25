const PRODUCT_API_URL = "https://shopease-backend-5m2s.onrender.com/api";

// Display Products
async function loadProducts() {

    const container = document.getElementById("productContainer");

    try {
        const response = await fetch(`${PRODUCT_API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();

        container.innerHTML = "";

        if (products.length === 0) {
            container.innerHTML = "<p>No products available.</p>";
            return;
        }

        products.forEach(product => {

            const card = document.createElement("div");
            card.className = "product-card";

            const image = document.createElement("img");
            image.src = product.image || "https://placehold.co/300x200?text=Product";
            image.alt = product.name;

            const name = document.createElement("h3");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.className = "price";
            price.textContent = `₹${product.price}`;

            const button = document.createElement("button");
            button.textContent = "View Details";

            button.onclick = () => {
                window.location.href = `product.html?id=${product.id}`;
            };

            card.append(image, name, price, button);

            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Unable to load products. Please try again.</p>";
    }
}

// Load products when page opens
loadProducts();