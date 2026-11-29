const createUserForm = document.getElementById("createUserForm");
const statusMessage = document.getElementById("statusMessage");

//--------------------------------------------------
function initCreateUser() {
    createUserForm.addEventListener("submit", handleCreateUserSubmit);
}

//--------------------------------------------------
async function handleCreateUserSubmit(event) {
    event.preventDefault();
    statusMessage.textContent = "";

    const userPayload = {
        fullname: document.getElementById("fullnameInput").value.trim(),
        username: document.getElementById("usernameInput").value.trim(),
        password: document.getElementById("passwordInput").value.trim()
    };

    await sendCreateUserRequest(userPayload);
}

//--------------------------------------------------
async function sendCreateUserRequest(userPayload) {
    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userPayload)
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg || "Could not create user.");
        }
        statusMessage.textContent = "Account created! Redirecting to login...";
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1200);
    } catch (error) {
        statusMessage.textContent = error.message;
    }
}

//--------------------------------------------------
initCreateUser();