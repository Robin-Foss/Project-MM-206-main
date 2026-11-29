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

    const formData = new FormData();
    formData.append("fullname", document.getElementById("fullnameInput").value.trim());
    formData.append("username", document.getElementById("usernameInput").value.trim());
    formData.append("password", document.getElementById("passwordInput").value.trim());
    formData.append("street", document.getElementById("streetInput").value.trim());
    formData.append("city", document.getElementById("cityInput").value.trim());
    formData.append("zipcode", document.getElementById("zipcodeInput").value.trim());
    formData.append("country", document.getElementById("countryInput").value.trim());

    const imgInput = document.getElementById("imgFileInput");
    if (imgInput && imgInput.files.length > 0) {
        formData.append("img_file", imgInput.files[0]);
    }

    await sendCreateUserRequest(formData);
}

//--------------------------------------------------
async function sendCreateUserRequest(formData) {
    try {
        const response = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
            method: "POST",
            body: formData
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