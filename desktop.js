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
        { id: "contact", title: "فرم اطلاعات", icon: "📝", width: 580, height: 450 },
        { id: "chat", title: "چت خصوصی", icon: "🔐", width: 520, height: 450 },
        { id: "casino", title: "کازینو خصوصی", icon: "🎰", width: 520, height: 450 }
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
            case "contact": return contactContent();
            case "chat": return lockedContent("چت خصوصی", "🔐");
            case "casino": return lockedContent("کازینو خصوصی", "🎰");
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

        var width = Math.min(app.width, Math.max(320, window.innerWidth - 250));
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
        clockTime.textContent = now.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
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
