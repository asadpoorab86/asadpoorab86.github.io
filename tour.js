/* =========================================
   Guided Site Tour (Abolfazl.os)
   Spotlight walkthrough of the main options,
   shown once after login, restartable from
   the navbar "تور سایت" button.
   ========================================= */
(function () {
    "use strict";

    var SEEN_KEY = "abolfazl_tour_seen";

    var STEPS = [
        {
            selector: "#home",
            title: "👋 خوش آمدید به Abolfazl.os",
            text: "این پورتفولیوی تعاملی ابوالفضل چرخ‌تاب است؛ دانشجوی کامپیوتر و توسعه‌دهنده وب. در این تور یک‌دقیقه‌ای مهم‌ترین آپشن‌های سایت را می‌بینید."
        },
        {
            selector: ".bento-terminal",
            title: "💻 ترمینال تعاملی",
            text: "یک ترمینال واقعی داخل سایت! دستور help را تایپ کنید تا فهرست دستورها را ببینید؛ با دستورهای دیگر می‌توانید بین بخش‌های سایت جابه‌جا شوید و تم را عوض کنید."
        },
        {
            selector: "#skills",
            title: "🛠️ مهارت‌ها",
            text: "مهارت‌های فنی با فیلتر دسته‌بندی؛ روی هر دسته کلیک کنید تا فقط همان مهارت‌ها نمایش داده شوند."
        },
        {
            selector: "#projects",
            title: "🚀 پروژه‌ها",
            text: "نمونه‌کارها و پروژه‌های انجام‌شده، با توضیح و فناوری‌های به‌کاررفته در هر پروژه."
        },
        {
            selector: "#location",
            title: "🗺️ نقشه تعاملی",
            text: "نقشه‌ای تعاملی با چند شهر مهم دنیای فناوری و مشهد؛ روی هر نقطه کلیک کنید تا اطلاعات آن شهر را ببینید."
        },
        {
            selector: "#arcade",
            title: "🐍 مینی‌گیم مار نئونی",
            text: "بازی مار کلاسیک با ظاهر نئونی، امتیاز و رکورد ذخیره‌شده در مرورگر. با کلیدهای جهت‌دار یا دکمه‌های روی صفحه بازی کنید."
        },
        {
            selector: "#tools",
            title: "🧰 جعبه‌ابزار دانشجویی",
            text: "چهار ابزار کاربردی در یک جا: تایمر پومودورو برای مطالعه، رمزساز امن، تست سرعت تایپ فارسی و محاسبه‌گر معدل."
        },
        {
            selector: "#desktop-open-btn",
            title: "🖥️ حالت دسکتاپ و گیم‌روم سایبری",
            text: "در پایان، دو بخش ویژه: حالت دسکتاپ که سایت را به یک سیستم‌عامل کوچک با پنجره و اپ تبدیل می‌کند (میانبر Ctrl+K هم پالت دستورات سریع است) و گیم‌روم سایبری با پنج بازی امتیازی. انتخاب با شماست!",
            final: true
        }
    ];

    var overlay = null;
    var spotlight = null;
    var card = null;
    var current = 0;
    var active = false;

    function el(tag, className, html) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (html) node.innerHTML = html;
        return node;
    }

    function markSeen() {
        try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* ignore */ }
    }

    function hasSeen() {
        try { return localStorage.getItem(SEEN_KEY) === "1"; } catch (e) { return false; }
    }

    function position() {
        if (!active) return;
        var step = STEPS[current];
        var target = document.querySelector(step.selector);
        if (!target || !spotlight || !card) return;
        var rect = target.getBoundingClientRect();
        var vv = window.visualViewport;
        var vw = vv ? vv.width : window.innerWidth;
        var vh = vv ? vv.height : window.innerHeight;
        var vox = vv ? vv.offsetLeft : 0;
        var voy = vv ? vv.offsetTop : 0;
        var pad = 8;
        var top = Math.max(rect.top - pad, 6);
        var left = Math.max(rect.left - pad, 6);
        var width = Math.min(rect.width + pad * 2, vw - 12);
        var height = Math.min(rect.height + pad * 2, vh - 12);
        spotlight.style.top = (top + voy) + "px";
        spotlight.style.left = (left + vox) + "px";
        spotlight.style.width = width + "px";
        spotlight.style.height = height + "px";

        var cardRect = card.getBoundingClientRect();
        var cardTop = top + height + 14;
        if (cardTop + cardRect.height > vh - 10) {
            cardTop = top - cardRect.height - 14;
        }
        if (cardTop < 10) cardTop = Math.max(10, (vh - cardRect.height) / 2);
        var cardLeft = left + width / 2 - cardRect.width / 2;
        cardLeft = Math.max(10, Math.min(cardLeft, vw - cardRect.width - 10));
        card.style.top = (cardTop + voy) + "px";
        card.style.left = (cardLeft + vox) + "px";
    }

    function render() {
        var step = STEPS[current];
        var target = document.querySelector(step.selector);
        if (!target) { next(); return; }

        var actions = "";
        if (step.final) {
            actions =
                '<button type="button" class="tour-btn tour-btn--primary" data-tour-action="desktop">🖥️ ورود به حالت دسکتاپ</button>' +
                '<a class="tour-btn" href="gameroom.html">🎮 ورود به گیم‌روم سایبری</a>';
        } else {
            actions =
                '<button type="button" class="tour-btn tour-btn--primary" data-tour-action="next">' +
                (current === STEPS.length - 1 ? "پایان تور" : "بعدی ←") + "</button>";
        }
        actions +=
            '<button type="button" class="tour-btn" data-tour-action="prev"' +
            (current === 0 ? " disabled" : "") + ">قبلی</button>" +
            '<button type="button" class="tour-btn tour-btn--ghost" data-tour-action="skip">رد کردن تور</button>';

        card.innerHTML =
            '<div class="tour-card__step">قدم ' + (current + 1) + " از " + STEPS.length + "</div>" +
            "<h3>" + step.title + "</h3>" +
            "<p>" + step.text + "</p>" +
            '<div class="tour-card__progress"><div class="tour-card__progress-fill" style="width:' +
            Math.round(((current + 1) / STEPS.length) * 100) + '%"></div></div>' +
            '<div class="tour-card__actions">' + actions + "</div>";

        target.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(position, 480);
        window.setTimeout(position, 800);
        position();
    }

    function next() {
        if (current >= STEPS.length - 1) { end(); return; }
        current += 1;
        render();
    }

    function prev() {
        if (current <= 0) return;
        current -= 1;
        render();
    }

    function end() {
        active = false;
        markSeen();
        [overlay, spotlight, card].forEach(function (node) {
            if (node && node.parentNode) node.parentNode.removeChild(node);
        });
        overlay = spotlight = card = null;
        document.removeEventListener("keydown", onKeydown, true);
        window.removeEventListener("resize", position);
        window.removeEventListener("scroll", position, true);
    }

    function onKeydown(event) {
        if (!active) return;
        if (event.key === "Escape") { event.preventDefault(); end(); }
        else if (event.key === "ArrowLeft") { event.preventDefault(); next(); }
        else if (event.key === "ArrowRight") { event.preventDefault(); prev(); }
    }

    function start() {
        if (active) return;
        if (!document.body.classList.contains("authenticated")) return;
        active = true;
        current = 0;

        overlay = el("div", "tour-overlay");
        spotlight = el("div", "tour-spotlight");
        card = el("div", "tour-card");
        card.setAttribute("role", "dialog");
        card.setAttribute("aria-label", "تور راهنمای سایت");

        card.addEventListener("click", function (event) {
            var btn = event.target.closest("[data-tour-action]");
            if (!btn || btn.disabled) return;
            var action = btn.getAttribute("data-tour-action");
            if (action === "next") next();
            else if (action === "prev") prev();
            else if (action === "skip") end();
            else if (action === "desktop") {
                end();
                var desktopBtn = document.getElementById("desktop-open-btn");
                if (desktopBtn) desktopBtn.click();
            }
        });
        overlay.addEventListener("click", end);

        document.body.appendChild(overlay);
        document.body.appendChild(spotlight);
        document.body.appendChild(card);
        document.addEventListener("keydown", onKeydown, true);
        window.addEventListener("resize", position);
        window.addEventListener("scroll", position, true);
        render();
    }

    function showWelcome() {
        if (hasSeen() || active) return;
        var wrap = el("div", "tour-welcome");
        wrap.innerHTML =
            '<div class="tour-welcome__card" role="dialog" aria-label="خوش‌آمد و تور سایت">' +
            '<div class="tour-welcome__icon">🎓</div>' +
            "<h3>به Abolfazl.os خوش آمدید</h3>" +
            "<p>این سایت آپشن‌های زیادی دارد؛ تور یک‌دقیقه‌ای راهنما مهم‌ترین بخش‌ها را قدم‌به‌قدم نشانتان می‌دهد.</p>" +
            '<div class="tour-card__actions" style="justify-content:center">' +
            '<button type="button" class="tour-btn tour-btn--primary" data-welcome="start">شروع تور 🚀</button>' +
            '<button type="button" class="tour-btn" data-welcome="skip">خودم می‌گردم</button>' +
            "</div></div>";
        wrap.addEventListener("click", function (event) {
            var btn = event.target.closest("[data-welcome]");
            if (!btn) return;
            var choice = btn.getAttribute("data-welcome");
            wrap.parentNode.removeChild(wrap);
            if (choice === "start") start();
            else markSeen();
        });
        document.body.appendChild(wrap);
    }

    function waitForLoginThenWelcome() {
        if (hasSeen()) return;
        var tries = 0;
        var timer = window.setInterval(function () {
            tries += 1;
            var loginScreen = document.getElementById("login-screen");
            var loggedIn = document.body.classList.contains("authenticated") &&
                (!loginScreen || loginScreen.style.display === "none" ||
                 loginScreen.classList.contains("hide"));
            if (loggedIn) {
                window.clearInterval(timer);
                window.setTimeout(showWelcome, 700);
            } else if (tries > 600) {
                window.clearInterval(timer);
            }
        }, 500);
    }

    document.addEventListener("DOMContentLoaded", function () {
        var launchBtn = document.getElementById("tour-open-btn");
        if (launchBtn) launchBtn.addEventListener("click", start);

        // Clicking an access-key hint chip fills the login password.
        document.querySelectorAll(".login-hint-chip").forEach(function (chip) {
            chip.addEventListener("click", function () {
                var input = document.getElementById("login-password");
                if (!input) return;
                input.value = chip.getAttribute("data-code") || "";
                input.focus();
            });
        });

        waitForLoginThenWelcome();
    });
})();
