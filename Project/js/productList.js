const productId = localStorage.getItem("productId");
const productUrl = `https://sukkergris.onrender.com/webshop/chocolates?id=${productId}&key=${groupkey}`;

async function loadProductDetail() {
    if (!productId) {
        window.location.href = "productList.html";
        return;
    }

    try {
        const userToken = sessionStorage.getItem("userToken");
        const options = {};

        if (userToken && userToken !== "undefined") {
            options.headers = {
                "authorization": userToken
            };
        }

        const response = await fetch(productUrl, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not load product details.");
        }

        // The API returns an array for ?id=..., so grab the first item
        const product = Array.isArray(data) ? data[0] : data;
        if (!product) {
            throw new Error("Product not found or requires login.");
        }

        renderProductDetail(product);
    } catch (error) {
        errorHandler(error);
    }
}