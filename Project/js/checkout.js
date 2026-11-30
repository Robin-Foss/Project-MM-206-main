const shippingSelect = document.getElementById("shippingSelect");
const orderTotal = document.getElementById("orderTotal");
const cart = JSON.parse(localStorage.getItem("cart")) || [];
let cartTotal = 0;

async function loadShippingMethods() {
    try {
        const shippingMethods = await sendRequest(`https://sukkergris.onrender.com/logistics/shippingtypes?key=${groupkey}`);
        console.log(shippingMethods);
        for (const method of shippingMethods) {
            const shippingOption = document.createElement("option");
            shippingOption.value = method.id;
            shippingOption.dataset.price = method.price;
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
        const products = await sendRequest(`https://sukkergris.onrender.com/webshop/chocolates?key=${groupkey}`);
        console.log("Products from API:", products);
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
        }
        updateOrderTotal();
    }
    catch (error) {
        console.error("Error loading cart total:", error);
    }
}
loadCartTotal();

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