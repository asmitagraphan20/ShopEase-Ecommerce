const ADMIN_PRODUCT_API = "https://shopease-backend-5m2s.onrender.com/api";

const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!user || user.role !== "admin" || !token) {
    alert("Admin login required!");
    window.location.href = "admin-login.html";
}

function adminLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "admin-login.html";
}


// Load all products
async function loadProducts() {

    const container = document.getElementById("productList");

    try {

        const response = await fetch(
            `${ADMIN_PRODUCT_API}/products`
        );

        const products = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        container.innerHTML = "";

        if (products.length === 0) {
            container.innerHTML = "<p>No products found.</p>";
            return;
        }

        products.forEach(product => {

            const div = document.createElement("div");

            div.className = "card";

            const heading = document.createElement("h3");
            heading.textContent = product.name;

            const price = document.createElement("p");
            price.textContent = `Price: ₹${product.price}`;

            const stock = document.createElement("p");
            stock.textContent = `Stock: ${product.stock}`;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editProduct(product);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteProduct(product.id);

            div.append(heading, price, stock, editButton, deleteButton);

            container.appendChild(div);

        });

    } catch (error) {

        console.error(error);
        container.textContent = error.message;

    }
}


// Add or update product
document.getElementById("productForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = document.getElementById("productId").value;

    const product = {
        name: document.getElementById("name").value,
        description: document.getElementById("description").value,
        price: Number(document.getElementById("price").value),
        image: document.getElementById("image").value,
        category: document.getElementById("category").value,
        stock: Number(document.getElementById("stock").value)
    };

    try {

        const response = await fetch(
            id
                ? `${ADMIN_PRODUCT_API}/products/${id}`
                : `${ADMIN_PRODUCT_API}/products/add`,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(product)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Unable to save product");
        }

        alert(id ? "Product updated!" : "Product added!");

        resetForm();
        loadProducts();

    } catch (error) {

        alert(error.message);

    }

});


// Edit product
function editProduct(product) {

    document.getElementById("productId").value = product.id;
    document.getElementById("name").value = product.name;
    document.getElementById("description").value = product.description || "";
    document.getElementById("price").value = product.price;
    document.getElementById("image").value = product.image || "";
    document.getElementById("category").value = product.category || "";
    document.getElementById("stock").value = product.stock;

    document.getElementById("formTitle").textContent = "Edit Product";

    window.scrollTo(0, 0);
}


// Delete product
async function deleteProduct(id) {

    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {

        const response = await fetch(
            `${ADMIN_PRODUCT_API}/products/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Unable to delete product");
        }

        alert("Product deleted successfully!");

        loadProducts();

    } catch (error) {

        alert(error.message);

    }

}


// Reset form
function resetForm() {

    document.getElementById("productForm").reset();

    document.getElementById("productId").value = "";

    document.getElementById("formTitle").textContent = "Add New Product";

}


// Start
if (user && user.role === "admin" && token) {
    loadProducts();
}