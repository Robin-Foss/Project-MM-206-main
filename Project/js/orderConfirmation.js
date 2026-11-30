const confirmationContainer = document.getElementById("orderConfirmation");
const order = JSON.parse(sessionStorage.getItem("orderConfirmation")) || {};
console.log(order);

if (!order.ordernumber) {
    confirmationContainer.textContent = "Ingen ordrebekreftelse funnet.";
}
else {
    const orderNumberParagraph = document.createElement("p");
    orderNumberParagraph.textContent = `Ordrenummer: ${order.ordernumber}`;
    confirmationContainer.appendChild(orderNumberParagraph);

    const orderDateParagraph = document.createElement("p");
    orderDateParagraph.textContent = `Dato: ${new Date(order.date).toLocaleDateString("nb-NO")}`;
    confirmationContainer.appendChild(orderDateParagraph);

    const customerNameParagraph = document.createElement("p");
    customerNameParagraph.textContent = `Kundenavn: ${order.customer_name}`;
    confirmationContainer.appendChild(customerNameParagraph);

    const customerAddressParagraph = document.createElement("p");
    customerAddressParagraph.textContent = `Adresse: ${order.street}, ${order.zipcode} ${order.city}, ${order.country}`;
    confirmationContainer.appendChild(customerAddressParagraph);
    
    const customerEmailParagraph = document.createElement("p");
    customerEmailParagraph.textContent = `E-post: ${order.email}`;
    confirmationContainer.appendChild(customerEmailParagraph);

    const customerPhoneParagraph = document.createElement("p");
    customerPhoneParagraph.textContent = `Telefon: ${order.phone}`;
    confirmationContainer.appendChild(customerPhoneParagraph);

    const orderContent = JSON.parse(order.content);
    const orderedProducts = orderContent.items;
    console.log("Ordered products:", orderedProducts);
    
    async function loadOrderedProducts() {
        try {
            let cartTotal = 0;
            for (const product of orderedProducts) {
                const productParagraph = document.createElement("p");
                const unitPrice = Number(product.unitPrice);
                const totalPrice = unitPrice * product.quantity;
                cartTotal += totalPrice;
                productParagraph.textContent = `Produktnummer: ${product.id} - ${product.chocoName} - ${product.quantity} stk - ${unitPrice.toFixed(2)} kr/stk - totalt: ${totalPrice.toFixed(2)} kr`;
                confirmationContainer.appendChild(productParagraph);
                if (product.stock <= 0) {
                    const expectedDelivery = document.createElement("p");
                    expectedDelivery.textContent = (`Forventet utsendelse: ${new Date(product.expectedShipped).toLocaleString("nb-NO")}`);
                    confirmationContainer.appendChild(expectedDelivery);
                }
            }
            const shippingParagraph = document.createElement("p");
            shippingParagraph.textContent = `Fraktmetode: ${orderContent.shippingType} - ${orderContent.shippingPrice} kr`;
            confirmationContainer.appendChild(shippingParagraph);      
            const totalWithShipping = cartTotal + Number(orderContent.shippingPrice);
            const totalParagraph = document.createElement("p");
            totalParagraph.textContent = `Totalt med frakt: ${totalWithShipping.toFixed(2)} kr`;
            confirmationContainer.appendChild(totalParagraph);
        } catch (error) {
            console.error("Error fetching ordered products:", error);
        }
    }
    
    loadOrderedProducts();
}