
//groupkey ------------------------------------------------
const groupkey = "KQEHNU11"; // your groupkey here
const apiBaseUrl = "https://sukkergris.onrender.com";


//fetch wrapper function ----------------------------------
async function sendRequest(url, cfg) {

    cfg = cfg || {}; //if no cfg, create one
    cfg.signal = AbortSignal.timeout(5000); //5 seconds before timeout

    try {
        
        const response = await fetch(url, cfg);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.msg);
        }
        
        return Promise.resolve(data); //forward the resolved promise

    } catch (error) {
        
        return Promise.reject(error); //forward the rejected promise
    }

}

// --------------------------------------------------------
function createBasicAuthString(username, password) {
    let combinedStr = username + ":" + password;
    let b64Str = btoa(combinedStr);
    return "basic " + b64Str; //return the basic auth. string
}

//-----------------------------------------------------------
function errorHandler(error) {

    // handle errors here, e.g. show a dialog with an easy-to-understand explanation
    // based on the error type/code.

    console.log("Something went wrong: " + error);
}


//-----------------------------------------------------------
// Felles toppmeny og profilbilde på tvers av sidene
const DEFAULT_NAV_AVATAR_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%237c3f1d'><circle cx='12' cy='8' r='4'/><path d='M4 20c0-4 4-6 8-6s8 2 8 6'/></svg>";

async function initSharedNavbar() {
    const nav = document.getElementById("mainNav");
    if (!nav) return;

    const allProductsLink = document.getElementById("allProductsLink");
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const profileLink = document.getElementById("profileLink");
    const logoutBtn = document.getElementById("logoutBtn");
    const navImg = document.getElementById("navUserImg");

    if (allProductsLink) {
        allProductsLink.addEventListener("click", () => {
            localStorage.removeItem("catId");
            localStorage.removeItem("searchWord");
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            sessionStorage.removeItem("userToken");
            sessionStorage.removeItem("loggedInUser");
            localStorage.removeItem("userToken");
            localStorage.removeItem("loggedInUser");
            window.location.href = "index.html";
        });
    }

    const token = sessionStorage.getItem("userToken");
    const loggedInUsername = sessionStorage.getItem("loggedInUser");
    const isLoggedIn = Boolean(token && token !== "undefined");

    if (loginLink) loginLink.hidden = isLoggedIn;
    if (registerLink) registerLink.hidden = isLoggedIn;
    if (profileLink) profileLink.hidden = !isLoggedIn;
    if (logoutBtn) logoutBtn.hidden = !isLoggedIn;

    if (isLoggedIn && loggedInUsername && navImg) {
        const localAvatar = localStorage.getItem(`avatar_${loggedInUsername}`);
        if (localAvatar) {
            navImg.src = localAvatar;
            return;
        }

        try {
            const res = await fetch(`${apiBaseUrl}/users?key=${groupkey}`, {
                headers: { "authorization": token }
            });
            if (res.ok) {
                const users = await res.json();
                const currentUser = Array.isArray(users)
                    ? users.find(u => u.username === loggedInUsername)
                    : users;
                const imgField = currentUser?.img_file || currentUser?.thumb || currentUser?.image || currentUser?.avatar;

                if (imgField) {
                    const cleanFile = imgField.replace(/^\/+/, "");
                    const candidates = imgField.startsWith("http")
                        ? [imgField]
                        : [
                            `${apiBaseUrl}/images/${cleanFile}`,
                            `${apiBaseUrl}/${cleanFile}`
                        ];

                    let idx = 0;
                    navImg.onerror = () => {
                        idx++;
                        if (idx < candidates.length) {
                            navImg.src = candidates[idx];
                        } else {
                            navImg.onerror = null;
                            navImg.src = DEFAULT_NAV_AVATAR_SVG;
                        }
                    };
                    navImg.src = candidates[0];
                }
            }
        } catch (err) {
            console.log("Could not load user avatar:", err);
        }
    }
}

document.addEventListener("DOMContentLoaded", initSharedNavbar);