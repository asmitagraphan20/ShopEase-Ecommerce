const ORDER_API_URL = "https://shopease-backend-5m2s.onrender.com/api";

async function loadOrders() {

    const user = JSON.parse(localStorage.getItem("user"));
    const container = document.getElementById("ordersContainer");

    if (!user) {
        container.innerHTML = "<h3>Please login to view your orders.</h3>";
        return;
    }

    try {

        const response = await fetch(
            `${ORDER_API_URL}/orders/history/${user.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load orders");
        }

        const data = await response.json();

        const orders = Array.isArray(data)
            ? data
            : data.orders || [];

        container.innerHTML = "";

        if (orders.length === 0) {
            container.innerHTML = "<h3>No orders found!</h3>";
            return;
        }

        orders.forEach(order => {

            const div = document.createElement("div");

            div.className = "product-card";

            div.innerHTML = `
                <h3>Order ID: ${order.id}</h3>

                <p>Total Amount: ₹${Number(order.total_amount).toFixed(2)}</p>

                <p>Status: ${order.status}</p>

                <p>Order Date: ${new Date(order.order_date).toLocaleString()}</p>
            `;

            container.appendChild(div);

        });

    } catch (error) {

        console.error(error);

        container.innerHTML = "<h3>Unable to load orders.</h3>";

    }
}

loadOrders();