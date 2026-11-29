const updateUserForm = document.getElementById("updateUserForm");
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const statusMessage = document.getElementById("statusMessage");
const beenzDisplay = document.getElementById("beenzDisplay");
const userOrdersContainer = document.getElementById("userOrdersContainer");
const navLogoutBtn = document.getElementById("logoutBtn");
const settingsLogoutBtn = document.getElementById("settingsLogoutBtn");

const DEFAULT_AVATAR_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%237c3f1d'><circle cx='12' cy='8' r='4'/><path d='M4 20c0-4 4-6 8-6s8 2 8 6'/></svg>";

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

        const navImg = document.getElementById("navUserImg");
        if (navImg) {
            const localAvatar = localStorage.getItem(`avatar_${user.username || loggedInUsername}`);
            if (localAvatar) {
                navImg.src = localAvatar;
                return;
            }

            const imgField = user.img_file || user.thumb || user.image || user.avatar;
            if (imgField) {
                const cleanFile = imgField.replace(/^\/+/, "");
                const candidates = imgField.startsWith("http")
                    ? [imgField]
                    : [
                        `${apiBaseUrl}/images/${cleanFile}`,
                        `${apiBaseUrl}/${cleanFile}`,
                        `${apiBaseUrl}/images/users/${cleanFile}`
                    ];

                let idx = 0;
                navImg.onerror = () => {
                    idx++;
                    if (idx < candidates.length) {
                        navImg.src = candidates[idx];
                    } else {
                        navImg.onerror = null;
                        navImg.src = DEFAULT_AVATAR_SVG;
                    }
                };
                navImg.src = candidates[0];
            } else {
                navImg.src = DEFAULT_AVATAR_SVG;
            }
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
    const usernameVal = document.getElementById("usernameInput").value.trim();
    const formData = new FormData();
    formData.append("fullname", document.getElementById("fullnameInput").value.trim());
    formData.append("username", usernameVal);
    formData.append("street", document.getElementById("streetInput").value.trim());
    formData.append("city", document.getElementById("cityInput").value.trim());
    formData.append("zipcode", document.getElementById("zipcodeInput").value.trim());
    formData.append("country", document.getElementById("countryInput").value.trim());

    const password = document.getElementById("passwordInput").value.trim();
    if (password) {
        formData.append("password", password);
    }

    const imgInput = document.getElementById("imgFileInput");
    const selectedFile = imgInput?.files?.[0];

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

        if (selectedFile) {
            const reader = new FileReader();
            reader.onload = () => {
                localStorage.setItem(`avatar_${usernameVal}`, reader.result);
                const navImg = document.getElementById("navUserImg");
                if (navImg) navImg.src = reader.result;
            };
            reader.readAsDataURL(selectedFile);
        }

        sessionStorage.setItem("loggedInUser", usernameVal);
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