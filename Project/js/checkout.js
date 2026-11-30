const shippingSelect = document.getElementById("shippingSelect");
const orderTotal = document.getElementById("orderTotal");
const cart = JSON.parse(localStorage.getItem("cart")) || [];
let cartTotal = 0;
const checkoutForm = document.getElementById("checkoutForm");
const submitButton = checkoutForm.querySelector('button[type="submit"]');
let products = [];

async function loadShippingMethods() {
    try {
        const shippingMethods = await sendRequest(`https://sukkergris.onrender.com/logistics/shippingtypes?key=${groupkey}`);
        console.log(shippingMethods);
        for (const method of shippingMethods) {
            const shippingOption = document.createElement("option");
            shippingOption.value = method.id;
            shippingOption.dataset.price = method.price;
            shippingOption.dataset.type = method.type;
            shippingOption.textContent = `${method.type} - ${method.price} kr`;
            shippingSelect.appendChild(shippingOption);
        }
    }
    catch (error) {
        console.error('Error loading shipping methods:', error);
    }
}
loadShippingMethods();

//--------------------------------------------------------------

async function loadCartTotal() {
    try {
                const token = sessionStorage.getItem("userToken");
        const configuration = {
            headers: {}
        };
        if (token) {
            configuration.headers.authorization = token;
        }
        products = await sendRequest(`https://sukkergris.onrender.com/webshop/chocolates?key=${groupkey}`, configuration);
        console.log("Products from API:", products);
        calculateCartTotal();
       
        updateOrderTotal();
    }
    catch (error) {
        console.error("Error loading cart total:", error);
    }
}
loadCartTotal();
//--------------------------------------------------------------

function calculateCartTotal() { 
    cartTotal = 0;
        for (let i = 0; i < cart.length; i++) {
            const product = cart[i];
            const productDetails = products.find(item => item.id === product.id);

            if (!productDetails) {
                continue;
            }

            const unitPrice = productDetails.price * (1 - productDetails.discount / 100);
            const totalPrice = unitPrice * product.quantity;
            cartTotal += totalPrice;
        }}


//--------------------------------------------------------------

function updateOrderTotal() {
    const selectedOption = shippingSelect.selectedOptions[0];
    if (!shippingSelect.value) {
        orderTotal.textContent = `Velg fraktmetode for å se totalsummen.`;
        return;
    }
    const shippingPrice = Number(selectedOption.dataset.price);
    const totalWithShipping = cartTotal + shippingPrice;
    orderTotal.textContent = `Totalt: ${totalWithShipping.toFixed(2)} kr`;
}
shippingSelect.addEventListener("change", updateOrderTotal);

//--------------------------------------------------------------

checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (cart.length === 0) {
        orderTotal.textContent = "Handlekurven er tom. Vennligst legg til produkter før du går videre til kassen.";
        return;
    }
    const customerData = new FormData(checkoutForm);
    const orderData = Object.fromEntries(customerData.entries());
    
    const orderItems = buildOrderItems();
    if (!orderItems) {
        return;
    }
    const orderContent = buildOrderContent(orderItems)
    orderData.content = JSON.stringify(orderContent);
    await submitOrder(orderData, orderItems);
});
//--------------------------------------------------------------
async function submitOrder(orderData, orderItems) {
    const requestConfig = {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
    };
    const token = sessionStorage.getItem("userToken");
    if (token) {
        requestConfig.headers.authorization = token;
    }
    submitButton.disabled = true;
    try {
        const orderConfirmation = await sendRequest(`https://sukkergris.onrender.com/webshop/orders?key=${groupkey}`, requestConfig);
        console.log("Order confirmation:", orderConfirmation);
        await updateProductSalesExtraInfo(orderItems, token);
        sessionStorage.setItem("orderConfirmation", JSON.stringify(orderConfirmation.record));
        localStorage.removeItem("cart");
        window.location.href = "orderConfirmation.html";
    } catch (error) {
        console.error(orderTotal.textContent = error.message);
        submitButton.disabled = false;
    }
}
//--------------------------------------------------------------
function buildOrderContent(orderItems) {
    const selectedShippingOption = shippingSelect.selectedOptions[0]
        const orderContent= {
            items: orderItems,
            shippingType: selectedShippingOption.dataset.type,
            shippingPrice: Number(selectedShippingOption.dataset.price)
        } 
        return orderContent;
}
//--------------------------------------------------------------
function buildOrderItems() {
    let orderItems = [];

        for (const item of cart) {
            const productDetails = products.find(product => product.id === item.id);
            if (!productDetails) {
                orderTotal.textContent = `Product with ID ${item.id} not found in products list.`;
                return;
            }
            const unitPrice = productDetails.price * (1 - productDetails.discount / 100);
            orderItems.push({
                chocoName: productDetails.chocoName,
                id: item.id,
                quantity: item.quantity,
                unitPrice: unitPrice,
                stock: productDetails.stock,
                expectedShipped: productDetails.expected_shipped
            });
        }
        return orderItems;
}

//--------------------------------------------------------------

async function loadCustomerInfo() {
    const userToken = sessionStorage.getItem("userToken");
    if (!userToken){
        return;
    };
    try {
        const configuration = {
            headers: {authorization: userToken}
        }
        const users = await sendRequest(`${apiBaseUrl}/users?key=${groupkey}`, configuration)
        console.log(users);
        const username = sessionStorage.getItem("loggedInUser");
        const currentUser = users.find(user => user.username === username);
        console.log("Current user:", currentUser);
        if (!currentUser){
            return;
        }
        document.getElementById("customerName").value = currentUser.full_name;
        document.getElementById("email").value = currentUser.username;
        document.getElementById("address").value = currentUser.street;
        document.getElementById("city").value = currentUser.city;
        document.getElementById("zip").value = currentUser.zipcode;
        document.getElementById("country").value = currentUser.country;
        
    } catch (error) {
        orderTotal.textContent = error.message;
    }
}
loadCustomerInfo();
async function updateProductSalesExtraInfo(orderedItems, token) {
    try {
        for (const item of orderedItems) {
            const product = products.find(p => Number(p.id) === Number(item.id));
            if (!product) continue;

            let extra = {};
            try {
                const rawExtra = product.extra_info || product.extra || product.info;
                if (rawExtra) {
                    extra = typeof rawExtra === "string" ? JSON.parse(rawExtra) : rawExtra;
                }
            } catch (_) {
                extra = {};
            }

            const qty = Number(item.quantity) || 1;
            const lineTotal = Number(item.unitPrice) * qty;

            extra.orderCount = (Number(extra.orderCount) || 0) + 1;
            extra.unitsSold = (Number(extra.unitsSold) || 0) + qty;
            extra.totalSalesSum = Math.round(((Number(extra.totalSalesSum) || 0) + lineTotal) * 100) / 100;

            const headers = { "Content-Type": "application/json" };
            if (token && token !== "undefined") {
                headers.authorization = token;
            }

            await fetch(`https://sukkergris.onrender.com/webshop/chocolates?key=${groupkey}`, {
                method: "PUT",
                headers,
                body: JSON.stringify({
                    id: product.id,
                    extra_info: JSON.stringify(extra)
                })
            });
        }
    } catch (err) {
        console.log("Could not update product extra_info stats:", err);
    }
}
