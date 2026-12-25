const ADMIN_ORDER_API = "https://shopease-backend-5m2s.onrender.com/api";

const adminUser = JSON.parse(localStorage.getItem("user"));
const adminToken = localStorage.getItem("token");

if (!adminUser || adminUser.role !== "admin" || !adminToken) {
    alert("Admin login required!");
    window.location.href = "admin-login.html";
}

function adminLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "admin-login.html";
}


// Load all orders
async function loadOrders() {

    const container = document.getElementById("ordersContainer");

    try {

        const response = await fetch(
            `${ADMIN_ORDER_API}/orders/all`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const orders = await response.json();

        if (!response.ok) {
            throw new Error(orders.message || "Unable to load orders");
        }

        container.innerHTML = "";

        if (!Array.isArray(orders) || orders.length === 0) {
            container.innerHTML = "<h3>No orders found!</h3>";
            return;
        }

        orders.forEach(order => {

            const div = document.createElement("div");

            div.className = "card";

            const heading = document.createElement("h3");
            heading.textContent = `Order ID: ${order.id}`;

            const customer = document.createElement("p");
            customer.textContent = `Customer: ${order.customer_name}`;

            const email = document.createElement("p");
            email.textContent = `Email: ${order.email}`;

            const amount = document.createElement("p");
            amount.textContent =
                `Total: ₹${Number(order.total_amount).toFixed(2)}`;

            const date = document.createElement("p");
            date.textContent =
                `Date: ${new Date(order.order_date).toLocaleString()}`;

            const status = document.createElement("select");

            ["Pending", "Shipped", "Delivered", "Cancelled"]
                .forEach(value => {

                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = value;

                    if (value === order.status) {
                        option.selected = true;
                    }

                    status.appendChild(option);

                });

            const button = document.createElement("button");
            button.textContent = "Update Status";

            button.onclick = () => updateOrderStatus(
                order.id,
                status.value
            );

            div.append(
                heading,
                customer,
                email,
                amount,
                date,
                status,
                button
            );

            container.appendChild(div);

        });

    } catch (error) {

        console.error(error);
        container.textContent = error.message;

    }

}


// Update order status
async function updateOrderStatus(id, status) {

    try {

        const response = await fetch(
            `${ADMIN_ORDER_API}/orders/status/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Update failed");
        }

        alert("Order status updated successfully!");

        loadOrders();

    } catch (error) {

        alert(error.message);

    }

}


if (adminUser && adminUser.role === "admin" && adminToken) {
    loadOrders();
}