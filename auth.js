
/* ============================= */
/* Website Password Protection */
/* ============================= */

// رمز عبور دلخواه خودت را اینجا قرار بده
const WEBSITE_PASSWORD = "ChangeMe-2026!";

// کلید وضعیت ورود
const SESSION_KEY = "abolfazl_authenticated";

// بررسی وضعیت ورود قبلی در همین تب
if (sessionStorage.getItem(SESSION_KEY) === "true") {
    document.body.classList.add("authenticated");

    const loginScreen = document.getElementById("login-screen");
    if (loginScreen) {
        loginScreen.style.display = "none";
    }
}

// فرم ورود
const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const passwordInput =
        document.getElementById("login-password");

    const errorMessage =
        document.getElementById("login-error");

    if (passwordInput.value === WEBSITE_PASSWORD) {

        sessionStorage.setItem(SESSION_KEY, "true");

        document.body.classList.add("authenticated");

        document.getElementById("login-screen").style.display = "none";

        passwordInput.value = "";

    } else {

        errorMessage.textContent = "رمز عبور اشتباه است!";

        passwordInput.value = "";
        passwordInput.focus();

    }

});

// نمایش و مخفی کردن رمز
document.getElementById("toggle-password")
    .addEventListener("click", function () {

        const input = document.getElementById("login-password");

        if (input.type === "password") {
            input.type = "text";
            this.textContent = "مخفی کردن";
        } else {
            input.type = "password";
            this.textContent = "نمایش";
        }

    });
