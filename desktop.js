/* Abolfazl.os desktop mode
   An optional desktop layer over the existing public site.
   Private sections stay locked here and only return visitors to login. */
(function () {
    "use strict";

    var apps = [
        { id: "profile", title: "پروفایل", icon: "👤", width: 680, height: 470 },
        { id: "gallery", title: "گالری", icon: "🖼️", width: 680, height: 560 },
        { id: "skills", title: "مهارت‌ها", icon: "⚡", width: 620, height: 540 },
        { id: "projects", title: "پروژه‌ها", icon: "🚀", width: 720, height: 560 },
        { id: "terminal", title: "ترمینال", icon: "⌨️", width: 680, height: 520 },
        { id: "snake", title: "Neon Snake", icon: "🐍", width: 620, height: 540 },
        { id: "tools", title: "جعبه‌ابزار", icon: "🧰", width: 700, height: 540 },
        { id: "assistant", title: "دستیار هوشمند", icon: "🤖", width: 560, height: 440 },
        { id: "explorer", title: "File Explorer", icon: "📁", width: 760, height: 580 },
        { id: "settings", title: "تنظیمات", icon: "⚙️", width: 640, height: 620 },
        { id: "notes", title: "یادداشت‌ها", icon: "🗒️", width: 640, height: 600 },
        { id: "calendar", title: "تقویم", icon: "📅", width: 680, height: 640 },
        { id: "calculator", title: "ماشین‌حساب", icon: "🧮", width: 460, height: 620 },
        { id: "weather", title: "آب‌وهوا", icon: "🌦️", width: 640, height: 560 },
        { id: "system", title: "وضعیت سیستم", icon: "📊", width: 680, height: 580 },
        { id: "contact", title: "فرم اطلاعات", icon: "✏️", width: 580, height: 450 },
        { id: "chat", title: "چت خصوصی", icon: "🔐", width: 520, height: 450 },
        { id: "gameroom", title: "گیم‌روم خصوصی", icon: "🎮", width: 520, height: 450 }
    ];

    var appById = {};
    apps.forEach(function (app) { appById[app.id] = app; });

    var root = document.createElement("section");
    root.className = "ab-desktop";
    root.id = "ab-desktop";
    root.hidden = true;
    root.setAttribute("aria-label", "حالت دسکتاپ Abolfazl.os");
    root.innerHTML =
        '<div class="ab-desktop__glow ab-desktop__glow--one" aria-hidden="true"></div>' +
        '<div class="ab-desktop__glow ab-desktop__glow--two" aria-hidden="true"></div>' +
        '<div class="ab-desktop__brand" aria-hidden="true"><strong>Abolfazl<span>.os</span></strong><small>Desktop Mode</small></div>' +
        '<nav class="ab-desktop__icons" aria-label="برنامه‌های دسکتاپ"></nav>' +
        '<div class="ab-desktop__windows"></div>' +
        '<section class="ab-desktop__start-menu" aria-label="منوی شروع" hidden>' +
            '<div class="ab-desktop__start-head">' +
                '<img src="images/profile.jpg" alt="تصویر پروفایل ابوالفضل چرخ‌تاب">' +
                '<div><strong>ابوالفضل چرخ‌تاب</strong><span>دانشجوی کاردانی کامپیوتر</span></div>' +
            '</div>' +
            '<div class="ab-desktop__start-apps"></div>' +
            '<div class="ab-desktop__start-actions">' +
                '<button type="button" class="ab-desktop__button" data-desktop-action="exit">↩ خروج از دسکتاپ</button>' +
                '<button type="button" class="ab-desktop__button" data-desktop-action="login">🔐 قفل کردن سایت</button>' +
            '</div>' +
        '</section>' +
        '<footer class="ab-desktop__taskbar">' +
            '<button type="button" class="ab-desktop__start" aria-expanded="false"><span aria-hidden="true">◆</span><span>شروع</span></button>' +
            '<div class="ab-desktop__tasks" aria-label="برنامه‌های باز"></div>' +
            '<div class="ab-desktop__clock" aria-label="ساعت و تاریخ"><strong>--:--</strong><span></span></div>' +
            '<button type="button" class="ab-desktop__exit" title="خروج از حالت دسکتاپ">↩ <span>خروج</span></button>' +
        '</footer>' +
        '<div class="ab-desktop__boot" aria-hidden="true"><div>' +
            '<div class="ab-desktop__boot-logo">Abolfazl<span>.os</span></div>' +
            '<p>DESKTOP MODE</p>' +
            '<div class="ab-desktop__boot-track"><div class="ab-desktop__boot-fill"></div></div>' +
        '</div></div>';
    document.body.appendChild(root);

    var iconsBox = root.querySelector(".ab-desktop__icons");
    var windowsBox = root.querySelector(".ab-desktop__windows");
    var startMenu = root.querySelector(".ab-desktop__start-menu");
    var startApps = root.querySelector(".ab-desktop__start-apps");
    var startButton = root.querySelector(".ab-desktop__start");
    var tasksBox = root.querySelector(".ab-desktop__tasks");
    var clockTime = root.querySelector(".ab-desktop__clock strong");
    var clockDate = root.querySelector(".ab-desktop__clock span");
    var boot = root.querySelector(".ab-desktop__boot");
    var launchButton = document.getElementById("desktop-open-btn");

    var openWindows = new Map();
    var zCounter = 10;
    var cascade = 0;
    var clockTimer = null;
    var bootedOnce = false;
    var lastFocusedElement = null;
    var desktopSettings = { wallpaper: "nebula", iconSize: "normal", clock24: true };
    try {
        var savedSettings = JSON.parse(localStorage.getItem("abolfazl_desktop_settings") || "{}");
        if (savedSettings && typeof savedSettings === "object") {
            desktopSettings.wallpaper = savedSettings.wallpaper || desktopSettings.wallpaper;
            desktopSettings.iconSize = savedSettings.iconSize || desktopSettings.iconSize;
            desktopSettings.clock24 = savedSettings.clock24 !== false;
        }
    } catch (error) {}

    function saveDesktopSettings() {
        try { localStorage.setItem("abolfazl_desktop_settings", JSON.stringify(desktopSettings)); } catch (error) {}
    }

    function applyDesktopSettings() {
        root.dataset.wallpaper = desktopSettings.wallpaper;
        root.dataset.iconSize = desktopSettings.iconSize;
    }

    function setDesktopTheme(themeName) {
        if (typeof window.applyTheme === "function") {
            window.applyTheme(themeName);
            return;
        }
        document.documentElement.setAttribute("data-theme", themeName);
        try { localStorage.setItem("abolfazl_theme", themeName); } catch (error) {}
    }

    applyDesktopSettings();

    function makeButton(className, html, label) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = className;
        button.innerHTML = html;
        if (label) button.setAttribute("aria-label", label);
        return button;
    }

    apps.forEach(function (app) {
        var icon = makeButton(
            "ab-desktop__icon",
            '<span class="ab-desktop__icon-art" aria-hidden="true">' + app.icon + '</span><span>' + app.title + '</span>',
            "باز کردن " + app.title
        );
        icon.dataset.appId = app.id;
        icon.addEventListener("click", function () { openApp(app.id); });
        iconsBox.appendChild(icon);

        var startApp = makeButton(
            "",
            '<span aria-hidden="true">' + app.icon + '</span><span>' + app.title + '</span>',
            "باز کردن " + app.title
        );
        startApp.addEventListener("click", function () {
            closeStartMenu();
            openApp(app.id);
        });
        startApps.appendChild(startApp);
    });

    function actionButton(label, action, primary) {
        return '<button type="button" class="ab-desktop__button' + (primary ? ' ab-desktop__button--primary' : '') +
            '" data-desktop-action="' + action + '">' + label + '</button>';
    }

    function profileContent() {
        return '<div class="ab-desktop__profile">' +
            '<img src="images/profile.jpg" alt="تصویر پروفایل ابوالفضل چرخ‌تاب">' +
            '<div><p class="ab-desktop__eyebrow">Abolfazl.os / Profile</p>' +
            '<h3>ابوالفضل چرخ‌تاب</h3>' +
            '<p>دانشجوی کاردانی کامپیوتر در موسسه آموزش عالی حکیم طوس؛ علاقه‌مند به توسعه وب، طراحی رابط کاربری، Python و ساخت تجربه‌های دیجیتال ماندگار.</p>' +
            '<div class="ab-desktop__chips"><span>UI/UX Architect</span><span>Web Developer</span><span>Python</span><span>C++</span></div>' +
            '<div class="ab-desktop__actions">' +
                actionButton("مشاهده پروژه‌ها", "section:projects", true) +
                actionButton("مهارت‌ها", "section:skills") +
                '<a class="ab-desktop__button" href="https://github.com/asadpoorab86" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' +
            '</div></div></div>';
    }

    function galleryContent() {
        var images = [1, 2, 3, 4].map(function (number) {
            return '<button type="button" data-desktop-action="section:gallery" aria-label="مشاهده گالری کامل">' +
                '<img src="images/slide' + number + '.jpg" alt="تصویر ' + number + ' گالری" loading="lazy"></button>';
        }).join("");
        return '<p class="ab-desktop__eyebrow">Gallery</p><h3>گالری تصاویر و مستندات</h3>' +
            '<p>برای مشاهده نسخه کامل و توضیح هر تصویر، گالری اصلی سایت را باز کن.</p>' +
            '<div class="ab-desktop__gallery">' + images + '</div>' +
            '<div class="ab-desktop__actions">' + actionButton("باز کردن گالری کامل", "section:gallery", true) + '</div>';
    }

    function skillsContent() {
        var skills = [
            ["HTML5", 92, "ساختار استاندارد، معنایی و دسترس‌پذیر"],
            ["CSS3 & UI Architecture", 90, "طراحی واکنش‌گرا، Grid/Flexbox و Glassmorphism"],
            ["Python", 84, "برنامه‌نویسی ساخت‌یافته، اتوماسیون و الگوریتم"],
            ["C++", 80, "ساختمان داده، مدیریت حافظه و الگوریتم‌های سریع"]
        ];
        return '<p class="ab-desktop__eyebrow">Technical Matrix</p><h3>مهارت‌ها و تکنولوژی‌ها</h3>' +
            '<p>تسلط فنی در حوزه‌های طراحی رابط کاربری و برنامه‌نویسی ساخت‌یافته.</p>' +
            skills.map(function (skill) {
                return '<div class="ab-desktop__skill"><div class="ab-desktop__skill-row"><span>' + skill[0] +
                    '</span><span>' + skill[1] + '%</span></div><div class="ab-desktop__skill-track">' +
                    '<div class="ab-desktop__skill-fill" style="width:' + skill[1] + '%"></div></div>' +
                    '<p>' + skill[2] + '</p></div>';
            }).join("") +
            '<div class="ab-desktop__actions">' + actionButton("مشاهده بخش کامل مهارت‌ها", "section:skills", true) + '</div>';
    }

    function projectsContent() {
        var projects = [
            ["وب‌سایت پورتفولیو و سیستم‌عامل تعاملی PWA", "پورتفولیو تعاملی با ترمینال زنده، رادار نقشه، مینی‌گیم، پالت دستورات و قابلیت نصب به‌صورت PWA.", "HTML5 · CSS3 · JavaScript"],
            ["مجموعه الگوریتم‌ها و ساختار داده‌ها", "پیاده‌سازی الگوریتم‌های بهینه و ساختار داده‌ها با Python و C++.", "Python · C++ · Algorithms"],
            ["سامانه هوشمند ثبت اطلاعات دانشجو", "ثبت مشخصات دانشجویان با نوار پیشرفت، اعتبارسنجی هوشمند و ارسال بدون بارگذاری مجدد صفحه.", "UI/UX · Validation · Web App"]
        ];
        return '<p class="ab-desktop__eyebrow">Selected Works</p><h3>پروژه‌های منتخب</h3>' +
            '<p>سه پروژه اصلی معرفی‌شده در سایت.</p><div class="ab-desktop__grid">' +
            projects.map(function (project) {
                return '<article class="ab-desktop__card"><strong>' + project[0] + '</strong><p>' + project[1] +
                    '</p><div class="ab-desktop__chips"><span>' + project[2] + '</span></div></article>';
            }).join("") + '</div><div class="ab-desktop__actions">' +
            actionButton("بررسی پروژه‌ها در سایت", "section:projects", true) + '</div>';
    }

    function terminalContent() {
        return '<p class="ab-desktop__eyebrow">Interactive CLI</p><h3>ترمینال Abolfazl.os</h3>' +
            '<p>دستور <span dir="ltr">help</span> را بنویس تا دستورهای این ترمینال کوچک را ببینی.</p>' +
            '<div class="ab-desktop__terminal" style="margin-top:18px">' +
                '<div class="ab-desktop__terminal-output" aria-live="polite"></div>' +
                '<form class="ab-desktop__terminal-form"><span>guest@abolfazl:~$</span>' +
                '<input type="text" autocomplete="off" spellcheck="false" aria-label="دستور ترمینال دسکتاپ"></form>' +
            '</div><div class="ab-desktop__actions">' + actionButton("باز کردن ترمینال کامل سایت", "section:about") + '</div>';
    }

    function snakeContent() {
        return '<p class="ab-desktop__eyebrow">Arcade</p><h3>مینی‌گیم مار سایبری</h3>' +
            '<p>نسخه کامل Neon Snake در بخش مینی‌گیم سایت قرار دارد؛ با کلیدهای جهت‌دار یا WASD بازی کن و با Space آن را متوقف کن.</p>' +
            '<canvas class="ab-desktop__snake-preview" width="560" height="280" aria-label="پیش‌نمایش بازی مار سایبری"></canvas>' +
            '<div class="ab-desktop__actions">' + actionButton("شروع بازی کامل", "section:arcade", true) + '</div>';
    }

    function toolsContent() {
        var tools = [
            ["🍅", "پومودورو", "تایمر تمرکز و استراحت برای مطالعه.", "pomodoro"],
            ["🔐", "رمزساز امن", "ساخت رمز تصادفی در مرورگر، بدون ذخیره‌سازی.", "password"],
            ["⌨️", "تست سرعت تایپ", "سنجش سرعت و دقت تایپ فارسی.", "typing"],
            ["🎓", "محاسبه معدل", "محاسبه میانگین وزنی نمره‌ها از ۲۰.", "gpa"]
        ];
        return '<p class="ab-desktop__eyebrow">Student Toolbox</p><h3>جعبه‌ابزار دانشجویی</h3>' +
            '<p>ابزار موردنظرت را انتخاب کن تا همان بخش در سایت اصلی باز شود.</p><div class="ab-desktop__grid">' +
            tools.map(function (tool) {
                return '<article class="ab-desktop__card"><strong>' + tool[0] + ' ' + tool[1] + '</strong><p>' + tool[2] +
                    '</p>' + actionButton("باز کردن", "tool:" + tool[3], true) + '</article>';
            }).join("") + '</div>';
    }

    function assistantContent() {
        return '<p class="ab-desktop__eyebrow">Smart Assistant</p><h3>دستیار هوشمند Abolfazl.os</h3>' +
            '<p>دستیار فارسی سایت می‌تواند درباره ابوالفضل، مهارت‌ها و پروژه‌ها راهنمایی کند، بین بخش‌های عمومی جابه‌جا شود، ابزارها را باز کند و تم سایت را تغییر دهد.</p>' +
            '<div class="ab-desktop__chips"><span>«پروژه‌ها رو نشون بده»</span><span>«پومودورو»</span><span>«حالت دسکتاپ»</span><span>«تم طلایی»</span></div>' +
            '<div class="ab-desktop__actions">' + actionButton("گفت‌وگو با دستیار", "assistant", true) + '</div>';
    }

    function contactContent() {
        return '<p class="ab-desktop__eyebrow">Student Form</p><h3>فرم اطلاعات دانشجو</h3>' +
            '<p>فرم اصلی سایت شامل مشخصات دانشجو، اعتبارسنجی کد ملی و نوار پیشرفت لحظه‌ای است.</p>' +
            '<div class="ab-desktop__actions">' + actionButton("تکمیل فرم در سایت", "section:contact", true) + '</div>';
    }

    function lockedContent(title, icon) {
        return '<div class="ab-desktop__locked"><div class="ab-desktop__locked-art" aria-hidden="true">' + icon + '</div>' +
            '<p class="ab-desktop__eyebrow">Private Area</p><h3>' + title + ' قفل است</h3>' +
            '<p>این بخش خصوصی است و از حالت دسکتاپ مستقیم باز نمی‌شود. برای ورود، به صفحه ورود برگرد و کد مخصوص همان بخش را خودت وارد کن.</p>' +
            '<div class="ab-desktop__actions">' + actionButton("رفتن به صفحه ورود", "login", true) + '</div></div>';
    }

    function explorerContent() {
        return '<p class="ab-desktop__eyebrow">File Explorer</p><h3>فایل‌ها و پوشه‌های Abolfazl.os</h3>' +
            '<p>پوشه‌ها و میان‌بُرهای بخش‌های عمومی سایت را از اینجا باز کن.</p>' +
            '<div class="ab-desktop__explorer-toolbar"><input class="ab-desktop__search" type="search" placeholder="جستجو در فایل‌ها..." aria-label="جستجو در فایل‌ها"></div>' +
            '<div class="ab-desktop__explorer-layout">' +
                '<aside class="ab-desktop__explorer-sidebar" aria-label="پوشه‌ها"></aside>' +
                '<div class="ab-desktop__file-grid"></div>' +
            '</div>';
    }

    function settingsContent() {
        return '<p class="ab-desktop__eyebrow">Settings</p><h3>تنظیمات دسکتاپ</h3>' +
            '<p>ظاهر Abolfazl.os را شخصی‌سازی کن؛ تنظیماتت در همین مرورگر ذخیره می‌شود.</p>' +
            '<section class="ab-desktop__settings-group"><h4>تم سایت و دسکتاپ</h4><div class="ab-desktop__choice-row">' +
                '<button type="button" class="ab-desktop__choice" data-setting-theme="cyan">🩵 فیروزه‌ای</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-theme="emerald">💚 زمردی</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-theme="violet">💜 بنفش</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-theme="gold">✨ طلایی</button>' +
            '</div></section>' +
            '<section class="ab-desktop__settings-group"><h4>پس‌زمینه دسکتاپ</h4><div class="ab-desktop__choice-row">' +
                '<button type="button" class="ab-desktop__choice" data-setting-wallpaper="nebula">🌌 سحابی</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-wallpaper="aurora">🌈 شفق قطبی</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-wallpaper="grid">▦ شبکه سایبری</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-wallpaper="minimal">◐ مینیمال</button>' +
            '</div></section>' +
            '<section class="ab-desktop__settings-group"><h4>اندازه آیکون‌ها</h4><div class="ab-desktop__choice-row">' +
                '<button type="button" class="ab-desktop__choice" data-setting-icon-size="compact">کوچک</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-icon-size="normal">معمولی</button>' +
                '<button type="button" class="ab-desktop__choice" data-setting-icon-size="large">بزرگ</button>' +
            '</div></section>' +
            '<label class="ab-desktop__switch-row"><span><strong>ساعت ۲۴ ساعته</strong><br><small>نمایش ساعت Taskbar در قالب ۲۴ ساعته</small></span>' +
            '<input type="checkbox" data-setting-clock></label>' +
            '<div class="ab-desktop__actions"><button type="button" class="ab-desktop__button" data-setting-reset>بازنشانی تنظیمات دسکتاپ</button></div>';
    }

    function notesContent() {
        return '<p class="ab-desktop__eyebrow">Notes</p><h3>یادداشت‌برداری</h3>' +
            '<p>یادداشتت به‌صورت خودکار فقط در مرورگر خودت ذخیره می‌شود.</p>' +
            '<textarea class="ab-desktop__notes" placeholder="اینجا بنویس..." aria-label="متن یادداشت"></textarea>' +
            '<p class="ab-desktop__notes-meta"></p>' +
            '<div class="ab-desktop__actions">' +
                '<button type="button" class="ab-desktop__button ab-desktop__button--primary" data-notes-action="download">دانلود یادداشت</button>' +
                '<button type="button" class="ab-desktop__button" data-notes-action="clear">پاک کردن</button>' +
            '</div>';
    }

    function calendarContent() {
        return '<p class="ab-desktop__eyebrow">Calendar</p><h3>تقویم و ساعت جهانی</h3>' +
            '<div class="ab-desktop__calendar-head"><div><strong data-calendar-title></strong><p data-calendar-today></p></div></div>' +
            '<div class="ab-desktop__calendar-grid" data-calendar-grid></div>' +
            '<div class="ab-desktop__world-clocks" data-world-clocks></div>';
    }

    function calculatorContent() {
        var keys = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "±", "0", ".", "="];
        return '<p class="ab-desktop__eyebrow">Calculator</p><h3>ماشین‌حساب</h3>' +
            '<input class="ab-desktop__calculator-display" type="text" value="0" readonly aria-label="نمایشگر ماشین‌حساب">' +
            '<div class="ab-desktop__calculator-grid">' + keys.map(function (key) {
                var cls = key === "=" ? "is-equals" : (["C", "⌫", "%", "÷", "×", "−", "+", "±"].indexOf(key) !== -1 ? "is-operator" : "");
                return '<button type="button" class="' + cls + '" data-calc-key="' + key + '">' + key + '</button>';
            }).join("") + '</div>';
    }

    function weatherContent() {
        return '<p class="ab-desktop__eyebrow">Weather</p><h3>آب‌وهوا</h3>' +
            '<p>شهر را انتخاب کن تا وضعیت فعلی هوا از Open-Meteo دریافت شود.</p>' +
            '<div class="ab-desktop__weather-controls">' +
                '<select class="ab-desktop__select" aria-label="انتخاب شهر">' +
                    '<option value="mashhad">مشهد</option><option value="tehran">تهران</option>' +
                    '<option value="isfahan">اصفهان</option><option value="shiraz">شیراز</option>' +
                    '<option value="tabriz">تبریز</option><option value="ahvaz">اهواز</option>' +
                '</select>' +
                '<button type="button" class="ab-desktop__button ab-desktop__button--primary" data-weather-refresh>به‌روزرسانی</button>' +
            '</div><div data-weather-result><p style="margin-top:20px">در حال دریافت آب‌وهوا...</p></div>';
    }

    function systemContent() {
        return '<p class="ab-desktop__eyebrow">System Monitor</p><h3>وضعیت سیستم</h3>' +
            '<p>اطلاعات مرورگر و دستگاه فعلی تو؛ هیچ اطلاعاتی به جایی ارسال نمی‌شود.</p>' +
            '<div class="ab-desktop__grid" data-system-cards></div>' +
            '<div class="ab-desktop__system-bars">' +
                '<div class="ab-desktop__skill-row"><span>پردازش رابط کاربری</span><span data-system-ui>—</span></div>' +
                '<div class="ab-desktop__system-bar"><span data-system-ui-bar style="width:42%"></span></div>' +
                '<div class="ab-desktop__skill-row"><span>حافظه مرورگر</span><span data-system-memory>—</span></div>' +
                '<div class="ab-desktop__system-bar"><span data-system-memory-bar style="width:28%"></span></div>' +
            '</div>';
    }

    function bindExplorer(windowEl) {
        var sidebar = windowEl.querySelector(".ab-desktop__explorer-sidebar");
        var grid = windowEl.querySelector(".ab-desktop__file-grid");
        var search = windowEl.querySelector(".ab-desktop__search");
        var folders = {
            home: { title: "🏠 خانه", files: [
                ["👤", "پروفایل", "برنامه", "app:profile"], ["🚀", "پروژه‌ها", "پوشه", "folder:projects"],
                ["🧰", "جعبه‌ابزار", "برنامه", "app:tools"], ["🗒️", "یادداشت‌ها", "برنامه", "app:notes"],
                ["⚙️", "تنظیمات", "برنامه", "app:settings"], ["📅", "تقویم", "برنامه", "app:calendar"]
            ]},
            projects: { title: "🚀 پروژه‌ها", files: [
                ["🖥️", "Abolfazl.os PWA", "پروژه وب", "section:projects"],
                ["🧠", "الگوریتم‌ها و ساختمان داده", "Python / C++", "section:projects"],
                ["🎓", "سامانه ثبت اطلاعات دانشجو", "پروژه دانشگاهی", "section:projects"],
                ["🐙", "GitHub", "حساب کاربری", "github"]
            ]},
            gallery: { title: "🖼️ گالری", files: [1, 2, 3, 4].map(function (number) {
                return ["🖼️", "تصویر " + number, "JPG", "section:gallery"];
            })},
            tools: { title: "🧰 ابزارها", files: [
                ["🍅", "پومودورو", "ابزار دانشجویی", "tool:pomodoro"],
                ["🔐", "رمزساز امن", "ابزار دانشجویی", "tool:password"],
                ["⌨️", "تست سرعت تایپ", "ابزار دانشجویی", "tool:typing"],
                ["🎓", "محاسبه معدل", "ابزار دانشجویی", "tool:gpa"],
                ["🧮", "ماشین‌حساب", "برنامه دسکتاپ", "app:calculator"]
            ]},
            documents: { title: "📄 اسناد", files: [
                ["👤", "معرفی ابوالفضل", "پروفایل", "app:profile"],
                ["⚡", "مهارت‌ها", "سند", "app:skills"],
                ["🎓", "سوابق تحصیلی", "بخش سایت", "section:education"],
                ["✏️", "فرم اطلاعات دانشجو", "فرم", "section:contact"],
                ["🗒️", "یادداشت من", "ذخیره محلی", "app:notes"]
            ]}
        };
        var currentFolder = "home";

        Object.keys(folders).forEach(function (folderId) {
            var button = document.createElement("button");
            button.type = "button";
            button.textContent = folders[folderId].title;
            button.dataset.folderId = folderId;
            button.addEventListener("click", function () {
                currentFolder = folderId;
                renderFiles();
            });
            sidebar.appendChild(button);
        });

        function renderFiles() {
            sidebar.querySelectorAll("button").forEach(function (button) {
                button.classList.toggle("is-active", button.dataset.folderId === currentFolder);
            });
            var query = search.value.trim().toLowerCase();
            var files = folders[currentFolder].files.filter(function (file) {
                return !query || (file[1] + " " + file[2]).toLowerCase().indexOf(query) !== -1;
            });
            grid.innerHTML = "";
            if (!files.length) {
                grid.innerHTML = '<div class="ab-desktop__empty">فایلی پیدا نشد.</div>';
                return;
            }
            files.forEach(function (file) {
                var button = document.createElement("button");
                button.type = "button";
                button.className = "ab-desktop__file";
                button.innerHTML = '<span aria-hidden="true">' + file[0] + '</span><span></span><small></small>';
                button.children[1].textContent = file[1];
                button.children[2].textContent = file[2];
                button.addEventListener("click", function () {
                    var action = file[3];
                    if (action.indexOf("folder:") === 0) {
                        currentFolder = action.slice(7);
                        search.value = "";
                        renderFiles();
                    } else if (action.indexOf("app:") === 0) {
                        openApp(action.slice(4));
                    } else if (action === "github") {
                        window.open("https://github.com/asadpoorab86", "_blank", "noopener,noreferrer");
                    } else {
                        root.dispatchEvent(new CustomEvent("ab-desktop-file-action", { detail: action }));
                        if (action.indexOf("section:") === 0) exitToSection(action.slice(8));
                        if (action.indexOf("tool:") === 0) {
                            if (typeof window.openStudentTool === "function") window.openStudentTool(action.slice(5));
                            exitToSection("tools");
                        }
                    }
                });
                grid.appendChild(button);
            });
        }
        search.addEventListener("input", renderFiles);
        renderFiles();
    }

    function bindSettings(windowEl) {
        function sync() {
            var theme = document.documentElement.getAttribute("data-theme") || "cyan";
            windowEl.querySelectorAll("[data-setting-theme]").forEach(function (button) {
                button.classList.toggle("is-active", button.dataset.settingTheme === theme);
            });
            windowEl.querySelectorAll("[data-setting-wallpaper]").forEach(function (button) {
                button.classList.toggle("is-active", button.dataset.settingWallpaper === desktopSettings.wallpaper);
            });
            windowEl.querySelectorAll("[data-setting-icon-size]").forEach(function (button) {
                button.classList.toggle("is-active", button.dataset.settingIconSize === desktopSettings.iconSize);
            });
            windowEl.querySelector("[data-setting-clock]").checked = desktopSettings.clock24 !== false;
        }
        windowEl.querySelectorAll("[data-setting-theme]").forEach(function (button) {
            button.addEventListener("click", function () {
                setDesktopTheme(button.dataset.settingTheme);
                sync();
            });
        });
        windowEl.querySelectorAll("[data-setting-wallpaper]").forEach(function (button) {
            button.addEventListener("click", function () {
                desktopSettings.wallpaper = button.dataset.settingWallpaper;
                saveDesktopSettings();
                applyDesktopSettings();
                sync();
            });
        });
        windowEl.querySelectorAll("[data-setting-icon-size]").forEach(function (button) {
            button.addEventListener("click", function () {
                desktopSettings.iconSize = button.dataset.settingIconSize;
                saveDesktopSettings();
                applyDesktopSettings();
                sync();
            });
        });
        windowEl.querySelector("[data-setting-clock]").addEventListener("change", function (event) {
            desktopSettings.clock24 = event.target.checked;
            saveDesktopSettings();
            updateClock();
        });
        windowEl.querySelector("[data-setting-reset]").addEventListener("click", function () {
            desktopSettings = { wallpaper: "nebula", iconSize: "normal", clock24: true };
            saveDesktopSettings();
            applyDesktopSettings();
            updateClock();
            sync();
        });
        sync();
    }

    function bindNotes(windowEl) {
        var textarea = windowEl.querySelector(".ab-desktop__notes");
        var meta = windowEl.querySelector(".ab-desktop__notes-meta");
        var storageKey = "abolfazl_desktop_notes";
        try { textarea.value = localStorage.getItem(storageKey) || ""; } catch (error) {}
        function sync() {
            var words = textarea.value.trim() ? textarea.value.trim().split(/\s+/).length : 0;
            meta.textContent = words.toLocaleString("fa-IR") + " واژه · " +
                textarea.value.length.toLocaleString("fa-IR") + " نویسه · ذخیره خودکار فعال است";
        }
        textarea.addEventListener("input", function () {
            try { localStorage.setItem(storageKey, textarea.value); } catch (error) {}
            sync();
        });
        windowEl.querySelector('[data-notes-action="clear"]').addEventListener("click", function () {
            textarea.value = "";
            try { localStorage.removeItem(storageKey); } catch (error) {}
            sync();
            textarea.focus();
        });
        windowEl.querySelector('[data-notes-action="download"]').addEventListener("click", function () {
            var blob = new Blob([textarea.value], { type: "text/plain;charset=utf-8" });
            var link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "abolfazl-notes.txt";
            link.click();
            window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 500);
        });
        sync();
    }

    function bindCalendar(windowEl) {
        var title = windowEl.querySelector("[data-calendar-title]");
        var todayText = windowEl.querySelector("[data-calendar-today]");
        var grid = windowEl.querySelector("[data-calendar-grid]");
        var clocks = windowEl.querySelector("[data-world-clocks]");
        var now = new Date();
        var parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
            year: "numeric", month: "numeric", day: "numeric"
        }).formatToParts(now);
        var values = {};
        parts.forEach(function (part) { values[part.type] = Number(part.value.replace(/[۰-۹]/g, function (digit) {
            return "۰۱۲۳۴۵۶۷۸۹".indexOf(digit);
        })); });
        var monthName = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long" }).format(now);
        title.textContent = monthName + " " + values.year.toLocaleString("fa-IR", { useGrouping: false });
        todayText.textContent = now.toLocaleDateString("fa-IR", {
            weekday: "long", day: "numeric", month: "long", year: "numeric"
        });
        var daysInMonth = values.month <= 6 ? 31 : (values.month <= 11 ? 30 : 30);
        var firstDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (values.day - 1));
        var firstWeekday = (firstDay.getDay() + 1) % 7; /* Saturday = 0 */
        grid.innerHTML = ["ش", "ی", "د", "س", "چ", "پ", "ج"].map(function (day) {
            return "<span>" + day + "</span>";
        }).join("");
        for (var blank = 0; blank < firstWeekday; blank += 1) grid.appendChild(document.createElement("span"));
        for (var day = 1; day <= daysInMonth; day += 1) {
            var cell = document.createElement("strong");
            cell.textContent = day.toLocaleString("fa-IR");
            if (day === values.day) cell.className = "is-today";
            grid.appendChild(cell);
        }
        var cities = [
            ["تهران", "Asia/Tehran"], ["لندن", "Europe/London"],
            ["نیویورک", "America/New_York"], ["توکیو", "Asia/Tokyo"]
        ];
        function renderClocks() {
            if (!document.body.contains(clocks)) return false;
            clocks.innerHTML = cities.map(function (city) {
                var time = new Date().toLocaleTimeString("fa-IR", {
                    timeZone: city[1], hour: "2-digit", minute: "2-digit", second: "2-digit",
                    hour12: desktopSettings.clock24 === false
                });
                return '<article class="ab-desktop__card"><strong>' + city[0] + '</strong><p dir="ltr">' + time + '</p></article>';
            }).join("");
            return true;
        }
        renderClocks();
        var timer = window.setInterval(function () {
            if (!renderClocks()) window.clearInterval(timer);
        }, 1000);
    }

    function evaluateExpression(expression) {
        var tokens = expression.match(/\d+(?:\.\d+)?|[+\-×÷%()]/g) || [];
        var position = 0;
        function peek() { return tokens[position]; }
        function consume(value) {
            if (tokens[position] === value) { position += 1; return true; }
            return false;
        }
        function parsePrimary() {
            if (consume("(")) {
                var value = parseExpression();
                if (!consume(")")) throw new Error("Invalid expression");
                return value;
            }
            if (consume("-")) return -parsePrimary();
            if (consume("+")) return parsePrimary();
            var number = Number(tokens[position]);
            if (!isFinite(number)) throw new Error("Invalid expression");
            position += 1;
            return number;
        }
        function parseTerm() {
            var value = parsePrimary();
            while (peek() === "×" || peek() === "÷" || peek() === "%") {
                var operator = tokens[position++];
                var next = parsePrimary();
                if (operator === "×") value *= next;
                else if (operator === "÷") value /= next;
                else value %= next;
            }
            return value;
        }
        function parseExpression() {
            var value = parseTerm();
            while (peek() === "+" || peek() === "-") {
                var operator = tokens[position++];
                var next = parseTerm();
                value = operator === "+" ? value + next : value - next;
            }
            return value;
        }
        var result = parseExpression();
        if (position !== tokens.length || !isFinite(result)) throw new Error("Invalid expression");
        return result;
    }

    function bindCalculator(windowEl) {
        var display = windowEl.querySelector(".ab-desktop__calculator-display");
        var expression = "";
        function render() { display.value = expression || "0"; }
        windowEl.querySelectorAll("[data-calc-key]").forEach(function (button) {
            button.addEventListener("click", function () {
                var key = button.dataset.calcKey;
                if (key === "C") expression = "";
                else if (key === "⌫") expression = expression.slice(0, -1);
                else if (key === "±") expression = expression ? "-(" + expression + ")" : "-";
                else if (key === "=") {
                    try {
                        var result = evaluateExpression(expression.replace(/−/g, "-"));
                        expression = String(Math.round(result * 10000000000) / 10000000000);
                    } catch (error) {
                        expression = "";
                        display.value = "خطا";
                        return;
                    }
                } else if (key === "−") expression += "-";
                else expression += key;
                render();
            });
        });
        render();
    }

    function bindWeather(windowEl) {
        var select = windowEl.querySelector(".ab-desktop__select");
        var result = windowEl.querySelector("[data-weather-result]");
        var cities = {
            mashhad: ["مشهد", 36.2605, 59.6168], tehran: ["تهران", 35.6892, 51.3890],
            isfahan: ["اصفهان", 32.6546, 51.6680], shiraz: ["شیراز", 29.5918, 52.5837],
            tabriz: ["تبریز", 38.0962, 46.2738], ahvaz: ["اهواز", 31.3183, 48.6706]
        };
        function describe(code) {
            if (code === 0) return ["☀️", "آفتابی"];
            if ([1, 2].indexOf(code) !== -1) return ["🌤️", "کمی ابری"];
            if (code === 3) return ["☁️", "ابری"];
            if ([45, 48].indexOf(code) !== -1) return ["🌫️", "مه‌آلود"];
            if ([51, 53, 55, 56, 57].indexOf(code) !== -1) return ["🌦️", "باران خفیف"];
            if ([61, 63, 65, 66, 67, 80, 81, 82].indexOf(code) !== -1) return ["🌧️", "بارانی"];
            if ([71, 73, 75, 77, 85, 86].indexOf(code) !== -1) return ["🌨️", "برفی"];
            if ([95, 96, 99].indexOf(code) !== -1) return ["⛈️", "رعدوبرق"];
            return ["🌡️", "نامشخص"];
        }
        function load() {
            var city = cities[select.value];
            result.innerHTML = '<p style="margin-top:20px">در حال دریافت آب‌وهوای ' + city[0] + '...</p>';
            var url = "https://api.open-meteo.com/v1/forecast?latitude=" + city[1] + "&longitude=" + city[2] +
                "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FTehran";
            fetch(url).then(function (response) {
                if (!response.ok) throw new Error("Weather request failed");
                return response.json();
            }).then(function (data) {
                var current = data.current;
                var condition = describe(current.weather_code);
                result.innerHTML =
                    '<div class="ab-desktop__weather-main"><div class="ab-desktop__weather-icon" aria-hidden="true">' + condition[0] + '</div>' +
                    '<div><div class="ab-desktop__weather-temp">' + Math.round(current.temperature_2m).toLocaleString("fa-IR") + '°</div>' +
                    '<strong>' + city[0] + ' · ' + condition[1] + '</strong>' +
                    '<p>دمای محسوس: ' + Math.round(current.apparent_temperature).toLocaleString("fa-IR") + ' درجه</p></div></div>' +
                    '<div class="ab-desktop__grid">' +
                        '<article class="ab-desktop__card"><strong>رطوبت</strong><p>' + Math.round(current.relative_humidity_2m).toLocaleString("fa-IR") + '٪</p></article>' +
                        '<article class="ab-desktop__card"><strong>سرعت باد</strong><p>' + Math.round(current.wind_speed_10m).toLocaleString("fa-IR") + ' کیلومتر بر ساعت</p></article>' +
                    '</div>';
            }).catch(function () {
                result.innerHTML = '<div class="ab-desktop__empty" style="margin-top:18px">دریافت آب‌وهوا ممکن نشد؛ اتصال اینترنت را بررسی و دوباره تلاش کن.</div>';
            });
        }
        select.addEventListener("change", load);
        windowEl.querySelector("[data-weather-refresh]").addEventListener("click", load);
        load();
    }

    function bindSystem(windowEl) {
        var cards = windowEl.querySelector("[data-system-cards]");
        var memory = performance.memory;
        var memoryPercent = memory ? Math.min(100, Math.round(memory.usedJSHeapSize / memory.jsHeapSizeLimit * 100)) : 28;
        var uiPercent = 34 + Math.floor(Math.random() * 24);
        var items = [
            ["وضعیت اتصال", navigator.onLine ? "آنلاین" : "آفلاین"],
            ["زبان مرورگر", navigator.language || "نامشخص"],
            ["ابعاد نمایشگر", window.innerWidth.toLocaleString("fa-IR") + " × " + window.innerHeight.toLocaleString("fa-IR")],
            ["هسته‌های پردازنده", navigator.hardwareConcurrency ? navigator.hardwareConcurrency.toLocaleString("fa-IR") : "نامشخص"],
            ["باتری", "در حال بررسی..."],
            ["حالت نمایش", window.matchMedia("(display-mode: standalone)").matches ? "برنامه نصب‌شده" : "مرورگر"]
        ];
        cards.innerHTML = items.map(function (item, index) {
            return '<article class="ab-desktop__card"><strong>' + item[0] + '</strong><p data-system-item="' + index + '">' + item[1] + '</p></article>';
        }).join("");
        windowEl.querySelector("[data-system-ui]").textContent = uiPercent.toLocaleString("fa-IR") + "٪";
        windowEl.querySelector("[data-system-ui-bar]").style.width = uiPercent + "%";
        windowEl.querySelector("[data-system-memory]").textContent = memory ? memoryPercent.toLocaleString("fa-IR") + "٪" : "نامشخص";
        windowEl.querySelector("[data-system-memory-bar]").style.width = memoryPercent + "%";
        if (navigator.getBattery) {
            navigator.getBattery().then(function (battery) {
                var target = windowEl.querySelector('[data-system-item="4"]');
                if (target) target.textContent = Math.round(battery.level * 100).toLocaleString("fa-IR") + "٪" +
                    (battery.charging ? " · در حال شارژ" : "");
            }).catch(function () {});
        } else {
            windowEl.querySelector('[data-system-item="4"]').textContent = "پشتیبانی نمی‌شود";
        }
    }

    function contentFor(appId) {
        switch (appId) {
            case "profile": return profileContent();
            case "gallery": return galleryContent();
            case "skills": return skillsContent();
            case "projects": return projectsContent();
            case "terminal": return terminalContent();
            case "snake": return snakeContent();
            case "tools": return toolsContent();
            case "assistant": return assistantContent();
            case "explorer": return explorerContent();
            case "settings": return settingsContent();
            case "notes": return notesContent();
            case "calendar": return calendarContent();
            case "calculator": return calculatorContent();
            case "weather": return weatherContent();
            case "system": return systemContent();
            case "contact": return contactContent();
            case "chat": return lockedContent("چت خصوصی", "🔐");
            case "gameroom": return lockedContent("گیم‌روم خصوصی", "🎮");
            default: return "";
        }
    }

    function syncTaskbar() {
        openWindows.forEach(function (record, appId) {
            var isActive = record.window.classList.contains("is-active") && !record.window.classList.contains("is-minimized");
            record.task.classList.toggle("is-active", isActive);
            record.task.classList.toggle("is-minimized", record.window.classList.contains("is-minimized"));
            record.task.setAttribute("aria-pressed", isActive ? "true" : "false");
            record.task.title = appById[appId].title;
        });
    }

    function focusWindow(appId) {
        var record = openWindows.get(appId);
        if (!record) return;
        record.window.classList.remove("is-minimized");
        openWindows.forEach(function (item) { item.window.classList.remove("is-active"); });
        record.window.classList.add("is-active");
        record.window.style.zIndex = String(++zCounter);
        syncTaskbar();
    }

    function closeWindow(appId) {
        var record = openWindows.get(appId);
        if (!record) return;
        record.window.remove();
        record.task.remove();
        openWindows.delete(appId);

        var remaining = Array.from(openWindows.values()).filter(function (item) {
            return !item.window.classList.contains("is-minimized");
        });
        if (remaining.length) {
            remaining.sort(function (a, b) {
                return Number(b.window.style.zIndex || 0) - Number(a.window.style.zIndex || 0);
            });
            focusWindow(remaining[0].app.id);
        } else {
            syncTaskbar();
        }
    }

    function toggleMaximize(record) {
        record.window.classList.toggle("is-maximized");
        var button = record.window.querySelector('[data-window-action="maximize"]');
        var maximized = record.window.classList.contains("is-maximized");
        button.textContent = maximized ? "❐" : "□";
        button.setAttribute("aria-label", maximized ? "بازگرداندن اندازه پنجره" : "تمام‌صفحه کردن پنجره");
        focusWindow(record.app.id);
    }

    function drawSnakePreview(canvas) {
        if (!canvas || !canvas.getContext) return;
        var ctx = canvas.getContext("2d");
        var accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-primary").trim() || "#38bdf8";
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = "rgba(148,163,184,0.13)";
        ctx.lineWidth = 1;
        for (var x = 0; x <= canvas.width; x += 28) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (var y = 0; y <= canvas.height; y += 28) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }
        var snake = [[5,7],[6,7],[7,7],[8,7],[9,7],[10,6],[11,6],[12,6],[13,5],[14,5]];
        snake.forEach(function (part, index) {
            ctx.fillStyle = index === snake.length - 1 ? "#f8fafc" : accent;
            ctx.shadowColor = accent;
            ctx.shadowBlur = index === snake.length - 1 ? 18 : 10;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(part[0] * 28 + 3, part[1] * 28 + 3, 22, 22, 7);
            else ctx.rect(part[0] * 28 + 3, part[1] * 28 + 3, 22, 22);
            ctx.fill();
        });
        ctx.shadowBlur = 16;
        ctx.shadowColor = "#f472b6";
        ctx.fillStyle = "#f472b6";
        ctx.beginPath();
        ctx.arc(16 * 28 + 14, 4 * 28 + 14, 9, 0, Math.PI * 2);
        ctx.fill();
    }

    function bindTerminal(windowEl) {
        var output = windowEl.querySelector(".ab-desktop__terminal-output");
        var form = windowEl.querySelector(".ab-desktop__terminal-form");
        var input = form ? form.querySelector("input") : null;
        if (!output || !form || !input) return;

        function print(text) {
            output.textContent += text + "\n";
            output.scrollTop = output.scrollHeight;
        }
        print("Abolfazl.os Desktop Terminal");
        print("Type 'help' to see available commands.");

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var raw = input.value.trim();
            var command = raw.toLowerCase();
            input.value = "";
            if (!raw) return;
            print("guest@abolfazl:~$ " + raw);

            if (command === "clear") {
                output.textContent = "";
            } else if (command === "help") {
                print("whoami | skills | projects | tools | desktop | date | clear | exit");
            } else if (command === "whoami") {
                print("Abolfazl Charkhtab — Computer Science Student, Web Developer.");
            } else if (command === "skills") {
                print("HTML5 92% | CSS3/UI 90% | Python 84% | C++ 80%");
            } else if (command === "projects") {
                print("01 Abolfazl.os PWA | 02 Algorithms | 03 Student Portal");
            } else if (command === "tools") {
                print("Pomodoro | Password Generator | Typing Test | GPA Calculator");
            } else if (command === "desktop") {
                print("You are already inside Abolfazl.os Desktop Mode.");
            } else if (command === "date") {
                print(new Date().toLocaleString("fa-IR"));
            } else if (command === "exit") {
                closeDesktopMode();
            } else {
                print("Command not found: " + raw + " — type 'help'.");
            }
        });
    }

    function enableDragging(record) {
        var titlebar = record.window.querySelector(".ab-desktop__titlebar");
        titlebar.addEventListener("pointerdown", function (event) {
            if (event.button !== 0 || event.target.closest("button")) return;
            if (record.window.classList.contains("is-maximized") || window.innerWidth <= 760) return;
            focusWindow(record.app.id);

            var rect = record.window.getBoundingClientRect();
            var offsetX = event.clientX - rect.left;
            var offsetY = event.clientY - rect.top;
            titlebar.setPointerCapture(event.pointerId);

            function move(moveEvent) {
                var maxLeft = Math.max(0, window.innerWidth - 120);
                var maxTop = Math.max(0, window.innerHeight - 130);
                var left = Math.min(maxLeft, Math.max(-rect.width + 120, moveEvent.clientX - offsetX));
                var top = Math.min(maxTop, Math.max(0, moveEvent.clientY - offsetY));
                record.window.style.left = left + "px";
                record.window.style.top = top + "px";
            }
            function up() {
                titlebar.removeEventListener("pointermove", move);
                titlebar.removeEventListener("pointerup", up);
                titlebar.removeEventListener("pointercancel", up);
            }
            titlebar.addEventListener("pointermove", move);
            titlebar.addEventListener("pointerup", up);
            titlebar.addEventListener("pointercancel", up);
        });
        titlebar.addEventListener("dblclick", function (event) {
            if (!event.target.closest("button") && window.innerWidth > 760) toggleMaximize(record);
        });
    }

    function openApp(appId) {
        var app = appById[appId];
        if (!app || root.hidden) return;
        closeStartMenu();

        if (openWindows.has(appId)) {
            focusWindow(appId);
            return;
        }

        var windowEl = document.createElement("article");
        windowEl.className = "ab-desktop__window";
        windowEl.dataset.appId = appId;
        windowEl.setAttribute("role", "dialog");
        windowEl.setAttribute("aria-label", app.title);
        windowEl.innerHTML =
            '<header class="ab-desktop__titlebar">' +
                '<div class="ab-desktop__window-title"><span aria-hidden="true">' + app.icon + '</span><span>' + app.title + '</span></div>' +
                '<div class="ab-desktop__window-controls">' +
                    '<button type="button" data-window-action="minimize" aria-label="کوچک کردن پنجره">−</button>' +
                    '<button type="button" data-window-action="maximize" aria-label="تمام‌صفحه کردن پنجره">□</button>' +
                    '<button type="button" data-window-action="close" aria-label="بستن پنجره">×</button>' +
                '</div>' +
            '</header>' +
            '<div class="ab-desktop__content">' + contentFor(appId) + '</div>';

        var width = Math.min(app.width, Math.max(320, window.innerWidth - 330));
        var height = Math.min(app.height, Math.max(300, window.innerHeight - 120));
        var offset = (cascade % 6) * 28;
        cascade += 1;
        windowEl.style.width = width + "px";
        windowEl.style.height = height + "px";
        windowEl.style.left = Math.max(18, Math.round((window.innerWidth - width) / 2 - 90 + offset)) + "px";
        windowEl.style.top = Math.max(24, Math.round((window.innerHeight - height) / 2 - 34 + offset)) + "px";
        windowsBox.appendChild(windowEl);

        var task = makeButton(
            "ab-desktop__task",
            '<span aria-hidden="true">' + app.icon + '</span><span>' + app.title + '</span>',
            app.title
        );
        tasksBox.appendChild(task);

        var record = { app: app, window: windowEl, task: task };
        openWindows.set(appId, record);

        windowEl.addEventListener("pointerdown", function () { focusWindow(appId); });
        windowEl.querySelector('[data-window-action="close"]').addEventListener("click", function () { closeWindow(appId); });
        windowEl.querySelector('[data-window-action="minimize"]').addEventListener("click", function () {
            windowEl.classList.add("is-minimized");
            windowEl.classList.remove("is-active");
            syncTaskbar();
        });
        windowEl.querySelector('[data-window-action="maximize"]').addEventListener("click", function () { toggleMaximize(record); });
        task.addEventListener("click", function () {
            if (windowEl.classList.contains("is-active") && !windowEl.classList.contains("is-minimized")) {
                windowEl.classList.add("is-minimized");
                windowEl.classList.remove("is-active");
                syncTaskbar();
            } else {
                focusWindow(appId);
            }
        });

        enableDragging(record);
        if (appId === "terminal") bindTerminal(windowEl);
        if (appId === "snake") drawSnakePreview(windowEl.querySelector(".ab-desktop__snake-preview"));
        if (appId === "explorer") bindExplorer(windowEl);
        if (appId === "settings") bindSettings(windowEl);
        if (appId === "notes") bindNotes(windowEl);
        if (appId === "calendar") bindCalendar(windowEl);
        if (appId === "calculator") bindCalculator(windowEl);
        if (appId === "weather") bindWeather(windowEl);
        if (appId === "system") bindSystem(windowEl);
        focusWindow(appId);
    }

    function closeStartMenu() {
        startMenu.hidden = true;
        startButton.setAttribute("aria-expanded", "false");
    }

    function toggleStartMenu() {
        var willOpen = startMenu.hidden;
        startMenu.hidden = !willOpen;
        startButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
    }

    function updateClock() {
        var now = new Date();
        clockTime.textContent = now.toLocaleTimeString("fa-IR", {
            hour: "2-digit", minute: "2-digit", hour12: desktopSettings.clock24 === false
        });
        clockDate.textContent = now.toLocaleDateString("fa-IR", { weekday: "long", day: "numeric", month: "long" });
    }

    function openDesktopMode() {
        if (!document.body.classList.contains("authenticated")) return false;
        lastFocusedElement = document.activeElement;
        root.hidden = false;
        document.body.classList.add("ab-desktop-open");
        updateClock();
        if (!clockTimer) clockTimer = window.setInterval(updateClock, 10000);

        var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!bootedOnce && !reducedMotion) {
            boot.classList.remove("is-done");
            window.setTimeout(function () {
                boot.classList.add("is-done");
                bootedOnce = true;
                if (!openWindows.size) openApp("profile");
            }, 820);
        } else {
            boot.classList.add("is-done");
            bootedOnce = true;
            if (!openWindows.size) openApp("profile");
        }
        return true;
    }

    function closeDesktopMode() {
        if (root.hidden) return;
        closeStartMenu();
        root.hidden = true;
        document.body.classList.remove("ab-desktop-open");
        if (clockTimer) {
            window.clearInterval(clockTimer);
            clockTimer = null;
        }
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus({ preventScroll: true });
        }
    }

    function exitToSection(sectionId) {
        closeDesktopMode();
        window.setTimeout(function () {
            var section = document.getElementById(sectionId);
            if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
    }

    function returnToLogin() {
        var assistantPanel = document.getElementById("ab-assistant-panel");
        var assistantToggle = document.querySelector(".ab-assistant__toggle");
        if (assistantPanel) assistantPanel.hidden = true;
        if (assistantToggle) assistantToggle.setAttribute("aria-expanded", "false");
        closeDesktopMode();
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
    }

    function openAssistant() {
        var panel = document.getElementById("ab-assistant-panel");
        var toggle = document.querySelector(".ab-assistant__toggle");
        if (toggle && (!panel || panel.hidden)) toggle.click();
    }

    root.addEventListener("click", function (event) {
        var actionEl = event.target.closest("[data-desktop-action]");
        if (actionEl) {
            var action = actionEl.dataset.desktopAction;
            if (action === "exit") closeDesktopMode();
            else if (action === "login") returnToLogin();
            else if (action === "assistant") openAssistant();
            else if (action.indexOf("app:") === 0) openApp(action.slice(4));
            else if (action.indexOf("section:") === 0) exitToSection(action.slice(8));
            else if (action.indexOf("tool:") === 0) {
                if (typeof window.openStudentTool === "function") window.openStudentTool(action.slice(5));
                exitToSection("tools");
            }
            return;
        }
        if (!event.target.closest(".ab-desktop__start-menu") && !event.target.closest(".ab-desktop__start")) {
            closeStartMenu();
        }
    });

    startButton.addEventListener("click", toggleStartMenu);
    root.querySelector(".ab-desktop__exit").addEventListener("click", closeDesktopMode);
    if (launchButton) launchButton.addEventListener("click", openDesktopMode);

    document.addEventListener("keydown", function (event) {
        if ((event.ctrlKey || event.metaKey) && event.altKey && event.key.toLowerCase() === "d") {
            event.preventDefault();
            if (root.hidden) openDesktopMode();
            else closeDesktopMode();
            return;
        }
        if (root.hidden || event.key !== "Escape") return;
        var assistantPanel = document.getElementById("ab-assistant-panel");
        if (assistantPanel && !assistantPanel.hidden) return;
        if (!startMenu.hidden) {
            closeStartMenu();
            return;
        }
        var active = Array.from(openWindows.values()).find(function (record) {
            return record.window.classList.contains("is-active") && !record.window.classList.contains("is-minimized");
        });
        if (active) closeWindow(active.app.id);
    });

    window.openDesktopMode = openDesktopMode;
    window.closeDesktopMode = closeDesktopMode;
    window.openDesktopApp = openApp;
})();
