/* ============================= */
/* Website Password Protection */
/* ============================= */

const WEBSITE_PASSWORD = "1234";
const SESSION_KEY = "abolfazl_authenticated";

const loginScreen = document.getElementById("login-screen");
const loginCard = document.getElementById("login-card");

if (sessionStorage.getItem(SESSION_KEY) === "true") {
    document.body.classList.add("authenticated");
    if (loginScreen) {
        loginScreen.style.display = "none";
    }
}

const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const passwordInput = document.getElementById("login-password");
    const errorMessage = document.getElementById("login-error");

    if (passwordInput.value === WEBSITE_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY, "true");
        errorMessage.textContent = "";

        if (loginScreen) {
            loginScreen.classList.add("hide");
            setTimeout(() => {
                loginScreen.style.display = "none";
                document.body.classList.add("authenticated");
                if (typeof showToast === "function") {
                    showToast("خوش آمدید، ابوالفضل!");
                }
            }, 420);
        } else {
            document.body.classList.add("authenticated");
        }

        passwordInput.value = "";
    } else {
        errorMessage.textContent = "رمز عبور اشتباه است! مجدداً تلاش کنید.";
        if (loginCard) {
            loginCard.classList.remove("shake");
            void loginCard.offsetWidth;
            loginCard.classList.add("shake");
        }
        passwordInput.value = "";
        passwordInput.focus();
    }
});

document.getElementById("toggle-password").addEventListener("click", function () {
    const input = document.getElementById("login-password");
    if (input.type === "password") {
        input.type = "text";
        this.textContent = "مخفی";
    } else {
        input.type = "password";
        this.textContent = "نمایش";
    }
});

// دکمه قفل کردن صفحه در هدر (برای نمایش صفحه ورود هنگام ارائه)
const lockSiteBtn = document.getElementById("lock-site-btn");
if (lockSiteBtn) {
    lockSiteBtn.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        document.body.classList.remove("authenticated");
        if (loginScreen) {
            loginScreen.style.display = "flex";
            requestAnimationFrame(() => loginScreen.classList.remove("hide"));
        }
    });
}
