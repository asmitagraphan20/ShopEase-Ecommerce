const API_URL = "https://shopease-backend-5m2s.onrender.com/api";

const adminUser = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

if (!adminUser || !token || adminUser.role !== "admin") {
    alert("Admin login required!");
    window.location.href = "admin-login.html";
}

async function loadDashboard() {

    try {

        // Fetch products
        const productResponse = await fetch(`${API_URL}/products`);
        const products = await productResponse.json();

        // Fetch orders
        const orderResponse = await fetch(`${API_URL}/orders/all`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const orders = await orderResponse.json();

        // Fetch users
        const userResponse = await fetch(`${API_URL}/users/all`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const users = await userResponse.json();

        if (!productResponse.ok || !orderResponse.ok || !userResponse.ok) {
            throw new Error("Unable to load dashboard data.");
        }

        if (!Array.isArray(products) ||
            !Array.isArray(orders) ||
            !Array.isArray(users)) {
            throw new Error("Invalid data received from server.");
        }

        // Display statistics
        document.getElementById("totalProducts").textContent =
            products.length;

        document.getElementById("totalOrders").textContent =
            orders.length;

        document.getElementById("totalUsers").textContent =
            users.length;

        // Count pending orders
        const pending = orders.filter(order =>
            order.status.toLowerCase() === "pending"
        );

        document.getElementById("pendingOrders").textContent =
            pending.length;

        // Display recent orders
        displayRecentOrders(orders);

    } catch (error) {

        console.error(error);
        document.getElementById("recentOrders").textContent =
            error.message;

    }
}


// Display recent orders
function displayRecentOrders(orders) {

    const container = document.getElementById("recentOrders");

    container.innerHTML = "";

    if (orders.length === 0) {
        container.textContent = "No orders available.";
        return;
    }

    const table = document.createElement("table");
    table.className = "recent-orders-table";

    const headings = [
        "Order ID",
        "Customer",
        "Amount",
        "Status",
        "Date"
    ];

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headings.forEach(heading => {
        const th = document.createElement("th");
        th.textContent = heading;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    // Show latest 5 orders
    orders.slice(0, 5).forEach(order => {

        const row = document.createElement("tr");

        const values = [
            order.id,
            order.customer_name || "Customer",
            "₹" + Number(order.total_amount).toFixed(2),
            order.status,
            order.order_date
                ? new Date(order.order_date).toLocaleDateString()
                : "N/A"
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    container.appendChild(table);
}

loadDashboard();