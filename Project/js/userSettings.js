const updateUserForm = document.getElementById("updateUserForm");
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const statusMessage = document.getElementById("statusMessage");
const beenzDisplay = document.getElementById("beenzDisplay");
const userOrdersContainer = document.getElementById("userOrdersContainer");
const navLogoutBtn = document.getElementById("logoutBtn");
const settingsLogoutBtn = document.getElementById("settingsLogoutBtn");

//--------------------------------------------------
function initUserSettings() {
    const token = sessionStorage.getItem("userToken");
    if (!token || token === "undefined") {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("allProductsLink")?.addEventListener("click", () => {
        localStorage.removeItem("catId");
        localStorage.removeItem("searchWord");
    });

    navLogoutBtn?.addEventListener("click", handleLogout);
    settingsLogoutBtn?.addEventListener("click", handleLogout);
    updateUserForm.addEventListener("submit", handleUpdateUser);
    deleteAccountBtn.addEventListener("click", handleDeleteAccount);

    loadCurrentUser();
    loadUserOrders();
}

//--------------------------------------------------
async function loadCurrentUser() {
    const token = sessionStorage.getItem("userToken");
    const loggedInUsername = sessionStorage.getItem("loggedInUser");

    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            headers: {
                "authorization": token
            }
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not load user profile.");
        }

        const user = Array.isArray(data)
            ? data.find(u => u.username === loggedInUsername) || data[0]
            : data;

        if (!user) return;

        document.getElementById("fullnameInput").value = user.fullname || "";
        document.getElementById("usernameInput").value = user.username || "";
        document.getElementById("streetInput").value = user.street || "";
        document.getElementById("cityInput").value = user.city || "";
        document.getElementById("zipcodeInput").value = user.zipcode || "";
        document.getElementById("countryInput").value = user.country || "";

        if (beenzDisplay) {
            const beenzText = (user.beenz !== null && user.beenz !== undefined)
                ? `${Number(user.beenz).toFixed(1)} / 5 MeowMeowBeenz`
                : "Unrated";
            beenzDisplay.textContent = `Your reputation: ${beenzText}`;
        }

        const imgField = user.img_file || user.image || user.thumb;
        const navImg = document.getElementById("navUserImg");
        if (imgField && navImg) {
            navImg.src = imgField.startsWith("http")
                ? imgField
                : `${apiBaseUrl}/${imgField.replace(/^\/+/, "")}`;
        }
    } catch (error) {
        statusMessage.style.color = "#b33a2b";
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
async function handleUpdateUser(event) {
    event.preventDefault();
    statusMessage.textContent = "";

    const token = sessionStorage.getItem("userToken");
    const formData = new FormData();
    formData.append("fullname", document.getElementById("fullnameInput").value.trim());
    formData.append("username", document.getElementById("usernameInput").value.trim());
    formData.append("street", document.getElementById("streetInput").value.trim());
    formData.append("city", document.getElementById("cityInput").value.trim());
    formData.append("zipcode", document.getElementById("zipcodeInput").value.trim());
    formData.append("country", document.getElementById("countryInput").value.trim());

    const password = document.getElementById("passwordInput").value.trim();
    if (password) {
        formData.append("password", password);
    }

    const imgInput = document.getElementById("imgFileInput");
    if (imgInput && imgInput.files.length > 0) {
        formData.append("img_file", imgInput.files[0]);
    }

    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            method: "PUT",
            headers: {
                "authorization": token
            },
            body: formData
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not update profile.");
        }

        sessionStorage.setItem("loggedInUser", document.getElementById("usernameInput").value.trim());
        document.getElementById("passwordInput").value = "";
        statusMessage.style.color = "#2e6f40";
        statusMessage.textContent = "Profile updated!";
        loadCurrentUser();
    } catch (error) {
        statusMessage.style.color = "#b33a2b";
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
            const data = await response.json().catch(() => ({}));
            throw new Error(data.msg || "Could not delete account.");
        }
        handleLogout();
    } catch (error) {
        statusMessage.style.color = "#b33a2b";
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
function handleLogout() {
    sessionStorage.removeItem("userToken");
    sessionStorage.removeItem("loggedInUser");
    localStorage.removeItem("userToken");
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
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