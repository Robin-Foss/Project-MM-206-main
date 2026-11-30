const cartContainer = document.getElementById("cartContainer");
const cart = JSON.parse(localStorage.getItem("cart")) || [];
console.log("Cart from localStorage:", cart);

function renderCart(products) {
    cartContainer.textContent = "";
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
        productParagraph.textContent = `${productDetails.chocoName} - ${product.quantity} stk ${unitPrice.toFixed(2)} kr/stk - ${totalPrice.toFixed(2)} kr`;
        cartContainer.appendChild(productParagraph);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Fjern";
        cartContainer.appendChild(deleteButton);
    }
    const totalParagraph = document.createElement("p");
    totalParagraph.textContent = `Total: ${cartTotal.toFixed(2)} kr`;
    cartContainer.appendChild(totalParagraph);
}

async function loadCartData() {
    try {
        const products =  await sendRequest(`https://sukkergris.onrender.com/webshop/chocolates?key=${groupkey}`);
        console.log("Products from API:", products);
        renderCart(products);
    }
    catch (error) {
        console.error("Error loading cart data:", error);
    }
}
loadCartData();