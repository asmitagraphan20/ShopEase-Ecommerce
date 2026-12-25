const API_URL = "https://shopease-backend-5m2s.onrender.com/api";

const adminUser = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token");

const container = document.getElementById("usersContainer");

// Check admin login
if (!adminUser || !token || adminUser.role !== "admin") {
    alert("Access denied! Admin login required.");
    window.location.href = "admin-login.html";
}

// Load all users
async function loadUsers() {

    try {

        const response = await fetch(`${API_URL}/users/all`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const users = await response.json();

        if (!response.ok) {
            throw new Error(users.message || "Unable to load users");
        }

        if (!Array.isArray(users)) {
            throw new Error("Invalid users response from server");
        }

        container.innerHTML = "";

        if (users.length === 0) {
            container.textContent = "No users found.";
            return;
        }

        const table = document.createElement("table");
        table.className = "users-table";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["ID", "Name", "Email", "Role", "Registration Date"]
            .forEach(text => {
                const th = document.createElement("th");
                th.textContent = text;
                headerRow.appendChild(th);
            });

        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");

        users.forEach(user => {

            const row = document.createElement("tr");

            const values = [
                user.id,
                user.name,
                user.email,
                user.role || "user",
                user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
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

    } catch (error) {

        console.error(error);
        container.textContent = error.message;

    }
}

loadUsers();