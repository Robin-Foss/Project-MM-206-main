const cartContainer = document.getElementById("cartContainer");
const cart = JSON.parse(localStorage.getItem("cart")) || [];
console.log("Cart from localStorage:", cart);

function renderCart(products) {
    cartContainer.textContent = "";
    if (cart.length === 0) {
        cartContainer.textContent = "Handlekurven er tom.";
        return;
    }
    let cartTotal = 0;

    for (let i = 0; i < cart.length; i++) {
        const product = cart[i];
        const productDetails = products.find(item => item.id === product.id);

        if (!productDetails) {
            continue; // Skip if product details are not found
        }
        
        const unitPrice = productDetails.price * (1 - productDetails.discount / 100);
        const totalPrice = unitPrice * product.quantity;
        cartTotal += totalPrice;
        const productParagraph = document.createElement("p");

        productParagraph.textContent = `Produktnummer:${product.id} ${productDetails.chocoName} - ${product.quantity} stk ${unitPrice.toFixed(2)} kr/stk - ${totalPrice.toFixed(2)} kr`;
        cartContainer.appendChild(productParagraph);
        if (productDetails.stock <= 0) {
            const expectedDeliveryParagraph = document.createElement("p");
            expectedDeliveryParagraph.textContent = (`Ikke på Lager - forventet utsendelse: ${new Date(productDetails.expected_shipped).toLocaleDateString("nb-NO")}`)
            cartContainer.appendChild(expectedDeliveryParagraph);
        }
        
        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.min = "1";
        quantityInput.step = "1";
        quantityInput.value = product.quantity;

        cartContainer.appendChild(quantityInput);
        quantityInput.addEventListener("change", (event) => {
        const newQuantity = Number(quantityInput.value);
            if (!Number.isInteger(newQuantity) || newQuantity < 1) {
                quantityInput.value = product.quantity;
                return;
            }
            
            product.quantity = newQuantity;
            localStorage.setItem("cart", JSON.stringify(cart));
            console.log("Quantity changed for product:", productDetails.chocoName, "New quantity:", event.target.value);
            renderCart(products);
        });

        const deleteButton = document.createElement("button");
        deleteButton.addEventListener("click", () => {
            cart.splice(i, 1);
            localStorage.setItem("cart", JSON.stringify(cart));
            renderCart(products);
        });
        deleteButton.type = "button";
        deleteButton.textContent = "Fjern";
        cartContainer.appendChild(deleteButton);
    }
    const totalParagraph = document.createElement("p");
    totalParagraph.textContent = `Total: ${cartTotal.toFixed(2)} kr`;
    cartContainer.appendChild(totalParagraph);

    const emptyCartButton = document.createElement("button");
    emptyCartButton.addEventListener("click", () => {
        cart.length = 0;
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCart(products);
    });
    emptyCartButton.type = "button";
    emptyCartButton.textContent = "Tøm handlekurv";
    cartContainer.appendChild(emptyCartButton);

    const checkoutlink = document.createElement("a");
    checkoutlink.href = "checkout.html";
    checkoutlink.textContent = "Gå til kassen";
    cartContainer.appendChild(checkoutlink);
}

//--------------------------------------------------------------

async function loadCartData() {
    try {
        const token = sessionStorage.getItem("userToken");
        const configuration = {
            headers: {}
        };
        if (token) {
            configuration.headers.authorization = token;
        }
        const products =  await sendRequest(`https://sukkergris.onrender.com/webshop/chocolates?key=${groupkey}`, configuration);
        console.log("Products from API:", products);
        renderCart(products);
    }
    catch (error) {
        console.error("Error loading cart data:", error);
    }
}
loadCartData();