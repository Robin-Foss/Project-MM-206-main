const updateUserForm = document.getElementById("updateUserForm");
const deleteAccountBtn = document.getElementById("deleteAccountBtn");
const statusMessage = document.getElementById("statusMessage");
const beenzDisplay = document.getElementById("beenzDisplay");
const userOrdersContainer = document.getElementById("userOrdersContainer");
const userCommentsContainer = document.getElementById("userCommentsContainer");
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
    loadUserComments();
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
            ? data.find(u => u.username === loggedInUsername)
            : data;

        if (!user) return;

        document.getElementById("fullnameInput").value = user.full_name || "";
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
        updateProfileImage(user, loggedInUsername);
        
    } catch (error) {
        statusMessage.style.color = "#b33a2b";
        statusMessage.textContent = error.message;
    }
}
//--------------------------------------------------
function setServerProfileImage(navImg, user) {
    const imgField = user.img_file || user.thumb || user.image || user.avatar;
        if (imgField) {
            const cleanFile = imgField.replace(/^\/+/, "");
            const candidates = imgField.startsWith("http")
                ? [imgField]
                : [
                    `${apiBaseUrl}/images/${groupkey}/users/${cleanFile}`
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
//--------------------------------------------------
function updateProfileImage(user, loggedInUsername) {
    const navImg = document.getElementById("navUserImg");
        if (navImg) {
            const localAvatar = localStorage.getItem(`avatar_${user.username || loggedInUsername}`);
            if (localAvatar) {
                navImg.src = localAvatar;
                return;
            }
            setServerProfileImage(navImg, user);
        }
}
//--------------------------------------------------
async function handleUpdateUser(event) {
    event.preventDefault();
    statusMessage.textContent = "";

    const token = sessionStorage.getItem("userToken");
    const usernameVal = document.getElementById("usernameInput").value.trim();
    

    const imgInput = document.getElementById("imgFileInput");
    const selectedFile = imgInput?.files?.[0];
    const formData = buildUserFormData(usernameVal, selectedFile)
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

        saveLocalProfileImage(selectedFile, usernameVal);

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
function saveLocalProfileImage(selectedFile, usernameVal) {
    if (selectedFile) {
            const reader = new FileReader();
            reader.onload = () => {
                localStorage.setItem(`avatar_${usernameVal}`, reader.result);
                const navImg = document.getElementById("navUserImg");
                if (navImg) navImg.src = reader.result;
            };
            reader.readAsDataURL(selectedFile);
        }
}
//--------------------------------------------------
function buildUserFormData(usernameVal, selectedFile) {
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
    if (selectedFile) {
        formData.append("img_file", selectedFile);
    }
    return formData;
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
async function loadUserComments() {
    if (!userCommentsContainer) return;

    const token = sessionStorage.getItem("userToken");
    const loggedInUsername = sessionStorage.getItem("loggedInUser");

    try {
        const [commentsRes, productsRes] = await Promise.all([
            fetch(`${apiBaseUrl}/webshop/comments?key=${groupkey}`, {
                headers: {
                    "authorization": token
                }
            }),
            fetch(`${apiBaseUrl}/webshop/chocolates?key=${groupkey}`)
        ]);

        const comments = await commentsRes.json();
        const products = productsRes.ok ? await productsRes.json() : [];

        if (!commentsRes.ok || !Array.isArray(comments)) {
            userCommentsContainer.innerHTML = "<p>Could not load your comments.</p>";
            return;
        }

        const productMap = {};
        if (Array.isArray(products)) {
            for (const p of products) {
                productMap[p.id] = p.chocoName || p.name || `Product #${p.id}`;
            }
        }

        const myComments = comments.filter(c =>
            (c.username && loggedInUsername && c.username === loggedInUsername) ||
            c.is_own === true
        );

        if (myComments.length === 0) {
            userCommentsContainer.innerHTML = "<p>You have not posted any comments yet.</p>";
            return;
        }

        userCommentsContainer.innerHTML = "";
        for (const item of myComments) {
            const prodId = item.product_id ?? item.chocolate_id;
            const prodName = productMap[prodId] || `Product #${prodId ?? "?"}`;
            const score = Number(item.rating);
            const stars = (!Number.isNaN(score) && score >= 1 && score <= 5)
                ? "★".repeat(score) + "☆".repeat(5 - score) + ` (${score}/5)`
                : "No rating";
            const text = item.comment_text || item.comment || "";
            const dateText = item.created_at || item.date || "";

            const card = document.createElement("div");
            card.style.backgroundColor = "#ffffff";
            card.style.padding = "1rem";
            card.style.marginBottom = "0.85rem";
            card.style.borderRadius = "8px";
            card.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.08)";

            const title = document.createElement("p");
            title.innerHTML = `<strong>${prodName}</strong> • ${stars} ${dateText ? `<small>(${dateText})</small>` : ""}`;

            const body = document.createElement("p");
            body.style.margin = "0.5rem 0";
            body.style.whiteSpace = "pre-line";
            body.textContent = text;

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.textContent = "Delete Comment";
            delBtn.style.backgroundColor = "#b33a2b";
            delBtn.style.padding = "0.35rem 0.75rem";
            delBtn.addEventListener("click", () => handleDeleteOwnComment(item.id));

            card.append(title, body, delBtn);
            userCommentsContainer.appendChild(card);
        }
    } catch (error) {
        userCommentsContainer.innerHTML = "<p>Could not load your comments.</p>";
        errorHandler(error);
    }
}

//--------------------------------------------------
async function handleDeleteOwnComment(commentId) {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
        const response = await fetch(`${apiBaseUrl}/webshop/comments?key=${groupkey}&comment_id=${commentId}`, {
            method: "DELETE",
            headers: {
                "authorization": sessionStorage.getItem("userToken")
            }
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not delete comment.");
        }

        loadUserComments();
    } catch (error) {
        statusMessage.style.color = "#b33a2b";
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
initUserSettings();