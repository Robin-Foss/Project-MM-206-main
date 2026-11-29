const ordersListContainer = document.getElementById("ordersListContainer");
const statusMessage = document.getElementById("statusMessage");
const backToMenuBtn = document.getElementById("backToMenuBtn");

//--------------------------------------------------
function initAdminOrders() {
    if (!sessionStorage.getItem("adminToken")) {
        window.location.href = "adminLogin.html";
        return;
    }
    backToMenuBtn.addEventListener("click", () => {
        window.location.href = "adminLogin.html";
    });
    loadOrders();
}

//--------------------------------------------------
async function loadOrders() {
    try {
        const response = await fetch(`${apiBaseUrl}/webshop/orders?key=${groupkey}`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            throw new Error("Could not fetch orders.");
        }
        const orders = await response.json();
        renderOrders(orders);
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
function renderOrders(orders) {
    ordersListContainer.innerHTML = "";
    if (orders.length === 0) {
        statusMessage.textContent = "No orders found.";
        return;
    }
    orders.forEach((order) => {
        const orderCard = createOrderElement(order);
        ordersListContainer.appendChild(orderCard);
    });
}

//--------------------------------------------------
function createOrderElement(order) {
    const container = document.createElement("div");
    container.className = "admin-item";

    const info = document.createElement("p");
    info.innerHTML = `<strong>Order #${order.id}</strong> — Customer: ${order.customer_name || order.username || "Guest"}<br>
                      Items: ${formatOrderItems(order.items || order.content)}`;

    const statusSelect = document.createElement("select");
    const currentStatus = order.status || "Pending";
    for (const statusOption of ["Pending", "Processing", "Shipped", "Delivered"]) {
        const opt = document.createElement("option");
        opt.value = statusOption;
        opt.textContent = statusOption;
        if (statusOption === currentStatus) opt.selected = true;
        statusSelect.appendChild(opt);
    }

    const updateBtn = document.createElement("button");
    updateBtn.type = "button";
    updateBtn.textContent = "Update Status";
    updateBtn.addEventListener("click", () => updateOrderStatus(order.id, statusSelect.value));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete Order";
    deleteBtn.addEventListener("click", () => {
        if (confirm(`Delete Order #${order.id}?`)) deleteOrder(order.id);
    });

    container.append(info, statusSelect, updateBtn, deleteBtn);
    return container;
}

//--------------------------------------------------
function formatOrderItems(rawItems) {
    if (!rawItems) return "No item details";
    try {
        const parsed = typeof rawItems === "string" ? JSON.parse(rawItems) : rawItems;
        if (Array.isArray(parsed)) {
            return parsed.map((item) => `${item.chocoName || item.name || "Item"} (x${item.quantity || 1})`).join(", ");
        }
        return String(rawItems);
    } catch {
        return String(rawItems);
    }
}

//--------------------------------------------------
async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch(`${apiBaseUrl}/webshop/orders?key=${groupkey}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...getAuthHeaders()
            },
            body: JSON.stringify({ id: orderId, status: newStatus })
        });
        if (!response.ok) {
            throw new Error("Could not update order status.");
        }
        statusMessage.textContent = `Order #${orderId} updated to "${newStatus}".`;
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
async function deleteOrder(orderId) {
    try {
        const response = await fetch(`${apiBaseUrl}/webshop/orders?key=${groupkey}&id=${orderId}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            throw new Error("Could not delete order.");
        }
        loadOrders();
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
function getAuthHeaders() {
    return {
        "authorization": sessionStorage.getItem("adminToken")
    };
}

//--------------------------------------------------
initAdminOrders();