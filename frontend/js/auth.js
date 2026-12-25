const API_URL = "https://shopease-backend-5m2s.onrender.com/api";


// USER REGISTRATION

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = document.getElementById("name").value;

        const email = document.getElementById("email").value;

        const password = document.getElementById("password").value;

        const message = document.getElementById("message");

        try {

            const response = await fetch(`${API_URL}/users/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })

            });

            const data = await response.json();

            message.textContent = data.message;

            if (response.ok) {

                message.style.color = "green";

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);

            } else {

                message.style.color = "red";

            }

        } catch (error) {

            message.textContent = "Server connection failed";

            message.style.color = "red";

        }

    });

}


// USER LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value;

        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("message");

        try {

            const response = await fetch(`${API_URL}/users/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            message.textContent = data.message;

            if (response.ok) {

                message.style.color = "green";

                localStorage.setItem("token", data.token);

                localStorage.setItem("user", JSON.stringify(data.user));

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1000);

            } else {

                message.style.color = "red";

            }

        } catch (error) {

            message.textContent = "Server connection failed";

            message.style.color = "red";

        }

    });

}


// USER LOGOUT

function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href = "login.html";

}


// UPDATE NAVBAR

const user = JSON.parse(localStorage.getItem("user"));

const loginLink = document.getElementById("loginLink");

const registerLink = document.getElementById("registerLink");

const logoutBtn = document.getElementById("logoutBtn");

if (user) {

    if (loginLink) loginLink.style.display = "none";

    if (registerLink) registerLink.style.display = "none";

    if (logoutBtn) logoutBtn.hidden = false;

}