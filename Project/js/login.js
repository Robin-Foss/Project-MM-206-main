const loginForm = document.getElementById("loginForm");
const statusMessage = document.getElementById("statusMessage");

//--------------------------------------------------
function initLogin() {
    loginForm.addEventListener("submit", handleLoginSubmit);
}

//--------------------------------------------------
async function handleLoginSubmit(event) {
    event.preventDefault();
    statusMessage.textContent = "";

    const username = document.getElementById("usernameInput").value.trim();
    const password = document.getElementById("passwordInput").value.trim();

    await sendCustomerLoginRequest(username, password);
}

//--------------------------------------------------
async function sendCustomerLoginRequest(username, password) {
    try {
        const authString = createBasicAuthString(username, password);
        const response = await fetch(`${apiBaseUrl}/users/login?key=${groupkey}`, {
            method: "POST",
            headers: {
                "authorization": authString
            }
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Invalid username or password.");
        }

        const token = data.token || data.logindata?.token;
        if (!token) {
            throw new Error("Could not retrieve login token.");
        }

        sessionStorage.setItem("userToken", token);
        sessionStorage.setItem("loggedInUser", username);
        window.location.href = "index.html";
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
initLogin();