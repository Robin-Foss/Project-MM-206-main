const updateUserForm = document.getElementById("updateUserForm");
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const statusMessage = document.getElementById("statusMessage");
const userOrdersContainer = document.getElementById("userOrdersContainer");

//--------------------------------------------------
function initUserSettings() {
    const token = sessionStorage.getItem("userToken");
    if (!token || token === "undefined") {
        window.location.href = "login.html";
        return;
    }

    updateUserForm.addEventListener("submit", handleUpdateUser);
    deleteAccountBtn.addEventListener("click", handleDeleteAccount);
    loadUserOrders();
}

//--------------------------------------------------
async function handleUpdateUser(event) {
    event.preventDefault();
    statusMessage.textContent = "";

    const fullname = document.getElementById("fullnameInput").value.trim();
    const password = document.getElementById("passwordInput").value.trim();
    const updatePayload = {};

    if (fullname) updatePayload.fullname = fullname;
    if (password) updatePayload.password = password;

    if (Object.keys(updatePayload).length === 0) {
        statusMessage.textContent = "Enter a new name or password first.";
        return;
    }

    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "authorization": sessionStorage.getItem("userToken")
            },
            body: JSON.stringify(updatePayload)
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not update profile.");
        }
        statusMessage.textContent = "Profile updated!";
        updateUserForm.reset();
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
async function handleDeleteAccount() {
    const confirmed = confirm("Are you sure you want to delete your account?");
    if (!confirmed) return;

    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            method: "DELETE",
            headers: {
                "authorization": sessionStorage.getItem("userToken")
            }
        });

        if (!response.ok) {
            throw new Error("Could not delete account.");
        }
        sessionStorage.removeItem("userToken");
        sessionStorage.removeItem("loggedInUser");
        window.location.href = "index.html";
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
async function loadUserOrders() {
    try {
        const response = await fetch(`${apiBaseUrl}/webshop/orders?key=${groupkey}`, {
            headers: {
                "authorization": sessionStorage.getItem("userToken")
            }
        });
        const orders = await response.json();

        if (!response.ok || !Array.isArray(orders) || orders.length === 0) {
            userOrdersContainer.innerHTML = "<p>No orders yet.</p>";
            return;
        }

        userOrdersContainer.innerHTML = "";
        for (const order of orders) {
            const div = document.createElement("div");
            div.innerHTML = `<p>Order #${order.id} — Status: ${order.status || "Registered"}</p><hr>`;
            userOrdersContainer.appendChild(div);
        }
    } catch (error) {
        userOrdersContainer.innerHTML = "<p>Could not load order history.</p>";
    }
}

//--------------------------------------------------
initUserSettings();