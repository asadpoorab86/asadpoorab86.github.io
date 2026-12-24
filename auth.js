/* =========================================
   Website Triple-Key Password & Boot Auth
   1234 -> Main Portfolio
   5678 -> Cyber Game Room
   0000 -> Encrypted Cyber Messenger
   ========================================= */

const WEBSITE_PASSWORD = "1234";
const GAMEROOM_PASSWORD = "5678";
const CHAT_PASSWORD = "0000";
const SESSION_KEY = "abolfazl_authenticated";

const loginScreen = document.getElementById("login-screen");
const loginCard = document.getElementById("login-card");
const loginFormView = document.getElementById("login-form-view");
const bootSequenceView = document.getElementById("boot-sequence-view");
const bootLog = document.getElementById("boot-log");
const bootBarFill = document.getElementById("boot-bar-fill");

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
    const enteredCode = passwordInput.value.trim();

    if (enteredCode === WEBSITE_PASSWORD || enteredCode === GAMEROOM_PASSWORD || enteredCode === CHAT_PASSWORD) {
        const isGameroomRoute = (enteredCode === GAMEROOM_PASSWORD);
        const isChatRoute = (enteredCode === CHAT_PASSWORD);
        sessionStorage.setItem(SESSION_KEY, "true");
        errorMessage.textContent = "";
        passwordInput.value = "";

        if (typeof playUiSound === "function") playUiSound("success");

        if (loginFormView && bootSequenceView && loginScreen) {
            loginFormView.hidden = true;
            bootSequenceView.hidden = false;

            let steps;
            if (isGameroomRoute) {
                steps = [
                    { p: "35%", text: "Verifying Game Room Access Key..." },
                    { p: "75%", text: "Opening Cyber Game Room..." },
                    { p: "100%", text: "Redirecting to Game Room..." }
                ];
            } else if (isChatRoute) {
                steps = [
                    { p: "35%", text: "Establishing Encrypted Socket..." },
                    { p: "75%", text: "Connecting to Abolfazl.chat P2P Relay..." },
                    { p: "100%", text: "Access Granted. Entering Messenger..." }
                ];
            } else {
                steps = [
                    { p: "35%", text: "Verifying Cryptographic Key..." },
                    { p: "75%", text: "Mounting Geo-Radar, CLI & Arcade Modules..." },
                    { p: "100%", text: "Access Granted. Welcome Abolfazl!" }
                ];
            }

            steps.forEach((step, idx) => {
                setTimeout(() => {
                    if (bootBarFill) bootBarFill.style.width = step.p;
                    if (bootLog) bootLog.textContent = step.text;
                }, idx * 280);
            });

            setTimeout(() => {
                if (isGameroomRoute) {
                    window.location.href = "gameroom.html";
                    return;
                }
                if (isChatRoute) {
                    window.location.href = "chat.html";
                    return;
                }

                loginScreen.classList.add("hide");
                setTimeout(() => {
                    loginScreen.style.display = "none";
                    loginFormView.hidden = false;
                    bootSequenceView.hidden = true;
                    if (bootBarFill) bootBarFill.style.width = "0%";
                    document.body.classList.add("authenticated");
                }, 420);
            }, 950);
        } else {
            if (isGameroomRoute) {
                window.location.href = "gameroom.html";
            } else if (isChatRoute) {
                window.location.href = "chat.html";
            } else {
                document.body.classList.add("authenticated");
            }
        }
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
