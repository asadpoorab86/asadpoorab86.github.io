/* Abolfazl.os smart assistant
   A lightweight, rule-based guide for the public parts of the site.
   Private sections are never opened or revealed by this assistant:
   visitors are always returned to the normal login gateway. */
(function () {
    "use strict";

    var root = document.createElement("div");
    root.className = "ab-assistant";
    root.innerHTML =
        '<section class="ab-assistant__panel" id="ab-assistant-panel" aria-label="دستیار هوشمند Abolfazl.os" hidden>' +
            '<header class="ab-assistant__header">' +
                '<div class="ab-assistant__avatar" aria-hidden="true">🤖</div>' +
                '<div>' +
                    '<h2 class="ab-assistant__title">دستیار Abolfazl.os</h2>' +
                    '<p class="ab-assistant__status">● آنلاین؛ راهنمای بخش‌های عمومی سایت</p>' +
                '</div>' +
                '<button class="ab-assistant__close" type="button" aria-label="بستن دستیار">×</button>' +
            '</header>' +
            '<div class="ab-assistant__messages" aria-live="polite"></div>' +
            '<div class="ab-assistant__chips" aria-label="سؤال‌های آماده"></div>' +
            '<form class="ab-assistant__form">' +
                '<input class="ab-assistant__input" type="text" autocomplete="off" maxlength="300" placeholder="از من بپرس..." aria-label="پیام شما به دستیار">' +
                '<button class="ab-assistant__send" type="submit">ارسال</button>' +
            '</form>' +
        '</section>' +
        '<button class="ab-assistant__toggle" type="button" aria-label="باز کردن دستیار هوشمند" aria-expanded="false" aria-controls="ab-assistant-panel">🤖</button>';
    document.body.appendChild(root);

    var panel = root.querySelector(".ab-assistant__panel");
    var toggle = root.querySelector(".ab-assistant__toggle");
    var closeButton = root.querySelector(".ab-assistant__close");
    var messages = root.querySelector(".ab-assistant__messages");
    var chipsBox = root.querySelector(".ab-assistant__chips");
    var form = root.querySelector(".ab-assistant__form");
    var input = root.querySelector(".ab-assistant__input");
    var greeted = false;

    var quickQuestions = ["مهارت‌ها چیه؟", "پروژه‌ها رو نشون بده", "حالت دسکتاپ", "پومودورو", "جعبه‌ابزار", "تم طلایی", "بخش‌های خصوصی"];

    function addMessage(text, sender) {
        var bubble = document.createElement("div");
        bubble.className = "ab-assistant__message ab-assistant__message--" + sender;
        bubble.textContent = text;
        messages.appendChild(bubble);
        messages.scrollTop = messages.scrollHeight;
        return bubble;
    }

    function openPanel() {
        panel.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "بستن دستیار هوشمند");
        if (!greeted) {
            greeted = true;
            addMessage("سلام! من دستیار Abolfazl.os هستم 🤖\nمی‌تونم درباره ابوالفضل، مهارت‌ها و پروژه‌هاش راهنماییت کنم، توی سایت جابه‌جات کنم یا تم رو عوض کنم.\nاز من بپرس یا یکی از گزینه‌های زیر رو انتخاب کن.", "bot");
        }
        window.setTimeout(function () { input.focus(); }, 60);
    }

    function closePanel() {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "باز کردن دستیار هوشمند");
    }

    toggle.addEventListener("click", function () {
        if (panel.hidden) openPanel();
        else closePanel();
    });
    closeButton.addEventListener("click", closePanel);
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !panel.hidden) closePanel();
    });

    quickQuestions.forEach(function (question) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "ab-assistant__chip";
        chip.textContent = question;
        chip.addEventListener("click", function () { ask(question); });
        chipsBox.appendChild(chip);
    });

    function normalize(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/ي/g, "ی")
            .replace(/ك/g, "ک")
            .replace(/ة/g, "ه")
            .replace(/[\u200c\u064b-\u0652]/g, " ")
            .replace(/[؟?!.,،؛:]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function hasAny(text, words) {
        return words.some(function (word) { return text.indexOf(word) !== -1; });
    }

    function goToSection(id) {
        window.setTimeout(function () {
            closePanel();
            var section = document.getElementById(id);
            if (!section) return;
            section.scrollIntoView({ behavior: "smooth", block: "start" });
            section.classList.add("ab-assistant-highlight");
            window.setTimeout(function () { section.classList.remove("ab-assistant-highlight"); }, 2200);
        }, 750);
    }

    function setTheme(themeName) {
        if (typeof window.applyTheme === "function") {
            window.applyTheme(themeName);
            return;
        }
        document.documentElement.setAttribute("data-theme", themeName);
        try { localStorage.setItem("abolfazl_theme", themeName); } catch (error) {}
    }

    function returnToLogin() {
        window.setTimeout(function () {
            closePanel();
            try { sessionStorage.removeItem("abolfazl_authenticated"); } catch (error) {}
            document.body.classList.remove("authenticated");
            var loginScreen = document.getElementById("login-screen");
            var loginFormView = document.getElementById("login-form-view");
            var bootView = document.getElementById("boot-sequence-view");
            if (loginFormView) loginFormView.hidden = false;
            if (bootView) bootView.hidden = true;
            if (loginScreen) {
                loginScreen.style.display = "flex";
                window.requestAnimationFrame(function () { loginScreen.classList.remove("hide"); });
            }
            var password = document.getElementById("login-password");
            if (password) {
                password.value = "";
                window.setTimeout(function () { password.focus(); }, 120);
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
        }, 1100);
    }

    function answer(rawText) {
        var text = normalize(rawText);

        var desktopApps = [
            [["فایل اکسپلورر", "اکسپلورر", "file explorer", "پوشه ها", "پوشه‌ها"], "explorer", "File Explorer"],
            [["تنظیمات دسکتاپ", "تنظیمات", "پس زمینه دسکتاپ", "پس‌زمینه دسکتاپ"], "settings", "تنظیمات دسکتاپ"],
            [["یادداشت", "نت برداری", "نت‌برداری", "notes"], "notes", "یادداشت‌ها"],
            [["تقویم", "ساعت جهانی", "calendar"], "calendar", "تقویم"],
            [["ماشین حساب", "ماشین‌حساب", "calculator"], "calculator", "ماشین‌حساب"],
            [["اب و هوا", "آب و هوا", "آب‌وهوا", "هوا چطوره", "weather"], "weather", "آب‌وهوا"],
            [["وضعیت سیستم", "مشخصات سیستم", "system monitor"], "system", "وضعیت سیستم"]
        ];
        for (var appIndex = 0; appIndex < desktopApps.length; appIndex += 1) {
            if (hasAny(text, desktopApps[appIndex][0])) {
                (function (appId) {
                    window.setTimeout(function () {
                        closePanel();
                        if (typeof window.openDesktopMode === "function") window.openDesktopMode();
                        window.setTimeout(function () {
                            if (typeof window.openDesktopApp === "function") window.openDesktopApp(appId);
                        }, 900);
                    }, 700);
                })(desktopApps[appIndex][1]);
                return "برنامه «" + desktopApps[appIndex][2] + "» رو داخل حالت دسکتاپ برات باز می‌کنم 🖥️";
            }
        }

        if (hasAny(text, ["حالت دسکتاپ", "دسکتاپ", "desktop mode", "desktop"])) {
            window.setTimeout(function () {
                closePanel();
                if (typeof window.openDesktopMode === "function") window.openDesktopMode();
            }, 900);
            return "حالت دسکتاپ Abolfazl.os رو برات باز می‌کنم 🖥️\nاونجا می‌تونی برنامه‌ها رو مثل یه سیستم‌عامل داخل مرورگر باز و جابه‌جا کنی.";
        }

        /* Public student tools. Password generation is not a request for a site code. */
        if (hasAny(text, ["پومودورو", "pomodoro", "تایمر تمرکز", "جعبه ابزار", "ابزار دانشجویی", "ابزارها"])) {
            if (typeof window.openStudentTool === "function") window.openStudentTool("pomodoro");
            goToSection("tools");
            return "جعبه‌ابزار دانشجویی رو برات باز می‌کنم 🧰\nتوش تایمر پومودورو، رمزساز امن، تست سرعت تایپ و محاسبه معدل هست.";
        }
        if (hasAny(text, ["رمزساز", "رمز بساز", "رمز عبور بساز", "پسورد بساز", "ساخت رمز"])) {
            if (typeof window.openStudentTool === "function") window.openStudentTool("password");
            goToSection("tools");
            return "رمزساز امن جعبه‌ابزار رو برات باز می‌کنم 🔐";
        }
        if (hasAny(text, ["تست تایپ", "سرعت تایپ", "تایپ"])) {
            if (typeof window.openStudentTool === "function") window.openStudentTool("typing");
            goToSection("tools");
            return "تست سرعت تایپ فارسی رو برات باز می‌کنم ⌨️";
        }
        if (hasAny(text, ["معدل", "محاسبه نمره", "gpa"])) {
            if (typeof window.openStudentTool === "function") window.openStudentTool("gpa");
            goToSection("tools");
            return "محاسبه‌گر معدل رو برات باز می‌کنم 🎓";
        }

        /* Private areas first: never reveal a code and never open them directly. */
        if (hasAny(text, ["گیم‌روم", "گیم روم", "gameroom", "game room", "چت خصوصی", "پیام رسان", "پیامرسان", "بخش خصوصی", "بخش های خصوصی", "private"])) {
            returnToLogin();
            return "این بخش خصوصیه 🔐\nمن نمی‌تونم مستقیم بازش کنم یا کد ورودش رو بگم. تو رو برمی‌گردونم به صفحه ورود تا خودت کد مخصوص اون بخش رو وارد کنی.";
        }
        if (hasAny(text, ["رمز", "پسورد", "password", "کد ورود", "کلید دسترسی"])) {
            return "کدهای ورود رو نمی‌تونم بگم 🔐\nبرای ورود به هر بخش، باید از صفحه ورود و با کد مخصوص خودش وارد بشی.";
        }
        if (hasAny(text, ["قفل کن", "قفل کردن", "خروج", "lock"])) {
            returnToLogin();
            return "حتماً؛ سایت رو قفل می‌کنم و برمی‌گردی به صفحه ورود 🔐";
        }

        if (hasAny(text, ["تم طلایی", "طلایی", "gold"])) {
            setTheme("gold");
            return "تم طلایی سلطنتی فعال شد ✨";
        }
        if (hasAny(text, ["تم سبز", "سبز", "زمردی", "emerald"])) {
            setTheme("emerald");
            return "تم سبز زمردی فعال شد 💚";
        }
        if (hasAny(text, ["تم بنفش", "بنفش", "violet", "purple"])) {
            setTheme("violet");
            return "تم بنفش فعال شد 💜";
        }
        if (hasAny(text, ["تم فیروزه", "فیروزه", "آبی", "cyan"])) {
            setTheme("cyan");
            return "تم فیروزه‌ای سایبری فعال شد 🩵";
        }
        if (text.indexOf("تم") !== -1) {
            return "چهار تم داریم: فیروزه‌ای، سبز زمردی، بنفش و طلایی.\nمثلاً بگو «تم طلایی» تا همون لحظه عوضش کنم.";
        }

        if (hasAny(text, ["مهارت", "توانایی", "چی بلد", "تکنولوژی", "skill"])) {
            goToSection("skills");
            return "مهارت‌های اصلی ابوالفضل این‌هاست:\n• HTML5 و CSS3 و معماری رابط کاربری\n• JavaScript و ساخت تجربه‌های تعاملی وب\n• Python برای الگوریتم و پردازش داده\n• C++ برای ساختمان داده و الگوریتم‌های سریع\nالان می‌برمت به بخش مهارت‌ها.";
        }
        if (hasAny(text, ["پروژه", "نمونه کار", "کارها", "project"])) {
            goToSection("projects");
            return "سه پروژه منتخب توی سایت معرفی شده:\n۱. پورتفولیوی تعاملی با ترمینال زنده، رادار نقشه و PWA\n۲. پیاده‌سازی الگوریتم‌ها و ساختمان داده با Python و C++\n۳. سامانه جمع‌آوری و اعتبارسنجی مشخصات دانشجویان\nالان بخش پروژه‌ها رو نشون می‌دم.";
        }
        if (hasAny(text, ["تحصیل", "دانشگاه", "دانشجو", "رشته", "ورودی", "education"])) {
            goToSection("education");
            return "ابوالفضل دانشجوی کاردانی کامپیوتر در موسسه آموزش عالی حکیم طوسه و از سال ۱۴۰۴ تحصیلش رو شروع کرده؛ تمرکزش روی مهندسی نرم‌افزار، طراحی وب مدرن و مبانی الگوریتمه.";
        }
        if (hasAny(text, ["گالری", "عکس", "تصویر", "gallery"])) {
            goToSection("gallery");
            return "حتماً؛ می‌برمت به گالری تصاویر و مستندات 📸";
        }
        if (hasAny(text, ["نقشه", "موقعیت", "کجاست", "مشهد", "location"])) {
            goToSection("location");
            return "بخش رادار موقعیت و نقشه تعاملی رو برات باز می‌کنم 🗺️";
        }
        if (hasAny(text, ["مار", "snake", "بازی"])) {
            goToSection("arcade");
            return "بازی عمومی سایت، مینی‌گیم مار سایبریه 🐍\nمی‌برمت به بخش بازی تا شروع کنی.";
        }
        if (hasAny(text, ["فرم", "ثبت اطلاعات", "تماس", "ارتباط", "contact"])) {
            goToSection("contact");
            return "فرم اطلاعات دانشجو پایین سایته؛ می‌برمت همون‌جا تا تکمیلش کنی.";
        }
        if (hasAny(text, ["درباره", "کی هست", "ابوالفضل کیه", "معرفی", "about"])) {
            goToSection("about");
            return "ابوالفضل چرخ‌تاب دانشجوی کاردانی کامپیوتر در موسسه آموزش عالی حکیم طوسه. به توسعه وب، طراحی رابط کاربری، Python و C++ علاقه داره و هدفش تبدیل ایده‌ها به محصول‌های دقیق، سریع و چشم‌نوازه.";
        }
        if (hasAny(text, ["ساعت", "تاریخ", "امروز", "time", "date"])) {
            var now = new Date();
            return "الان " + now.toLocaleDateString("fa-IR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
                " و ساعت " + now.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }) + " هست.";
        }
        if (hasAny(text, ["جوک", "خنده", "joke"])) {
            return "چرا برنامه‌نویس‌ها تاریکی رو دوست دارن؟\nچون Light Mode باگ‌ها رو بیشتر نشون می‌ده 😄";
        }
        if (hasAny(text, ["کمک", "چه کار", "چیکار میکنی", "چی کار میکنی", "راهنما", "help"])) {
            return "می‌تونم:\n• درباره ابوالفضل، مهارت‌ها، تحصیل و پروژه‌هاش بگم\n• توی بخش‌های عمومی سایت جابه‌جات کنم\n• حالت دسکتاپ و برنامه‌هاش مثل File Explorer، یادداشت، تقویم و آب‌وهوا رو باز کنم\n• تم سایت رو عوض کنم\n• ساعت و تاریخ رو بگم\nمثلاً بپرس: «پروژه‌ها رو نشون بده» یا بگو: «تم بنفش».";
        }
        if (hasAny(text, ["سلام", "درود", "hello", "hi"])) {
            return "سلام! خوش اومدی به Abolfazl.os 👋\nدوست داری اول مهارت‌ها رو ببینی یا پروژه‌ها رو؟";
        }
        if (hasAny(text, ["ممنون", "مرسی", "تشکر", "thank"])) {
            return "خواهش می‌کنم! اگه باز هم راهنمایی خواستی، من همین‌جام 🤖";
        }
        if (hasAny(text, ["خداحافظ", "بای", "bye"])) {
            window.setTimeout(closePanel, 800);
            return "خداحافظ! هر وقت برگشتی، من گوشه سایت منتظرتم 👋";
        }
        if (hasAny(text, ["گیت هاب", "گیتهاب", "github"])) {
            return "این سایت روی GitHub Pages منتشر شده و کدش در ریپازیتوری asadpoorab86.github.io قرار داره.";
        }

        return "این رو هنوز بلد نیستم 🤔\nولی می‌تونی درباره مهارت‌ها، پروژه‌ها، تحصیل و گالری ازم بپرسی، یا بگی تم سایت رو عوض کنم. برای دیدن همه توانایی‌هام بنویس «کمک».";
    }

    function ask(rawText) {
        var text = String(rawText || "").trim();
        if (!text) return;
        addMessage(text, "user");
        input.value = "";
        var typing = addMessage("در حال تایپ...", "bot");
        typing.classList.add("ab-assistant__message--typing");
        window.setTimeout(function () {
            typing.remove();
            addMessage(answer(text), "bot");
        }, 520);
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        ask(input.value);
    });
})();
