/* Abolfazl.os student toolbox: Pomodoro, password generator,
   typing test and GPA calculator. Everything runs locally in the browser. */
(function () {
    "use strict";

    var toolbox = document.getElementById("student-toolbox");
    if (!toolbox) return;

    function $(selector) { return toolbox.querySelector(selector); }
    function $$(selector) { return Array.prototype.slice.call(toolbox.querySelectorAll(selector)); }
    function toFa(value) { return Number(value).toLocaleString("fa-IR"); }

    /* ---------- Tabs ---------- */
    var tabs = $$(".ab-tools__tab");
    var panels = $$(".ab-tools__panel");
    function openTool(name) {
        tabs.forEach(function (tab) {
            var active = tab.getAttribute("data-tool") === name;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach(function (panel) {
            panel.hidden = panel.getAttribute("data-panel") !== name;
        });
    }
    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () { openTool(tab.getAttribute("data-tool")); });
    });
    window.openStudentTool = openTool;

    /* ---------- Pomodoro ---------- */
    var pomodoroTime = $("#pomodoro-time");
    var pomodoroMode = $("#pomodoro-mode");
    var pomodoroBar = $("#pomodoro-progress-bar");
    var pomodoroToggle = $("#pomodoro-toggle");
    var pomodoroReset = $("#pomodoro-reset");
    var pomodoroSkip = $("#pomodoro-skip");
    var focusSelect = $("#pomodoro-focus-minutes");
    var cycleCountEl = $("#pomodoro-cycles");
    var todayCountEl = $("#pomodoro-today");
    var originalTitle = document.title;

    var mode = "focus"; /* focus | break | long-break */
    var running = false;
    var remainingMs = 25 * 60 * 1000;
    var totalMs = remainingMs;
    var endAt = 0;
    var timerId = null;
    var completedCycles = 0;

    function todayKey() {
        var now = new Date();
        return "abolfazl_pomodoro_" + now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    }
    function getTodayCount() {
        try { return parseInt(localStorage.getItem(todayKey()), 10) || 0; } catch (error) { return 0; }
    }
    function setTodayCount(value) {
        try { localStorage.setItem(todayKey(), String(value)); } catch (error) {}
    }
    function modeLabel() {
        if (mode === "focus") return "🎯 زمان تمرکز";
        if (mode === "long-break") return "🌿 استراحت طولانی";
        return "☕ استراحت کوتاه";
    }
    function durationFor(nextMode) {
        if (nextMode === "focus") return parseInt(focusSelect.value, 10) * 60 * 1000;
        if (nextMode === "long-break") return 15 * 60 * 1000;
        return 5 * 60 * 1000;
    }
    function renderPomodoro() {
        var seconds = Math.max(0, Math.ceil(remainingMs / 1000));
        var mm = String(Math.floor(seconds / 60)).padStart(2, "0");
        var ss = String(seconds % 60).padStart(2, "0");
        pomodoroTime.textContent = mm + ":" + ss;
        pomodoroMode.textContent = modeLabel() + (running ? "" : " • متوقف");
        pomodoroBar.style.width = (totalMs ? (remainingMs / totalMs) * 100 : 0) + "%";
        pomodoroToggle.textContent = running ? "توقف" : "شروع";
        cycleCountEl.textContent = toFa(completedCycles);
        todayCountEl.textContent = toFa(getTodayCount());
        document.title = running ? mm + ":" + ss + " • " + modeLabel() : originalTitle;
    }
    function beep() {
        try {
            var AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            var ctx = new AudioContext();
            [0, 0.25, 0.5].forEach(function (delay) {
                var osc = ctx.createOscillator();
                var gain = ctx.createGain();
                osc.frequency.value = 880;
                gain.gain.setValueAtTime(0.12, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
                osc.connect(gain).connect(ctx.destination);
                osc.start(ctx.currentTime + delay);
                osc.stop(ctx.currentTime + delay + 0.22);
            });
        } catch (error) {}
    }
    function setMode(nextMode, autoStart) {
        mode = nextMode;
        totalMs = durationFor(mode);
        remainingMs = totalMs;
        running = Boolean(autoStart);
        endAt = Date.now() + remainingMs;
        renderPomodoro();
    }
    function finishPomodoro() {
        beep();
        if (mode === "focus") {
            completedCycles += 1;
            setTodayCount(getTodayCount() + 1);
            setMode(completedCycles % 4 === 0 ? "long-break" : "break", true);
        } else {
            setMode("focus", true);
        }
    }
    function tickPomodoro() {
        if (!running) return;
        remainingMs = endAt - Date.now();
        if (remainingMs <= 0) {
            remainingMs = 0;
            renderPomodoro();
            finishPomodoro();
            return;
        }
        renderPomodoro();
    }
    pomodoroToggle.addEventListener("click", function () {
        running = !running;
        if (running) endAt = Date.now() + remainingMs;
        renderPomodoro();
    });
    pomodoroReset.addEventListener("click", function () { setMode(mode, false); });
    pomodoroSkip.addEventListener("click", function () {
        if (mode === "focus") setMode("break", false);
        else setMode("focus", false);
    });
    focusSelect.addEventListener("change", function () {
        if (mode === "focus" && !running) setMode("focus", false);
    });
    timerId = window.setInterval(tickPomodoro, 250);
    window.addEventListener("beforeunload", function () {
        window.clearInterval(timerId);
        document.title = originalTitle;
    });
    renderPomodoro();

    /* ---------- Password generator ---------- */
    var passwordOutput = $("#password-output");
    var passwordLength = $("#password-length");
    var passwordLengthValue = $("#password-length-value");
    var passwordStrength = $("#password-strength");
    var passwordSets = {
        upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
        lower: "abcdefghijkmnpqrstuvwxyz",
        numbers: "23456789",
        symbols: "!@#$%^&*()-_=+[]{}<>?"
    };
    function randomIndex(max) {
        var array = new Uint32Array(1);
        var limit = Math.floor(4294967296 / max) * max;
        do { window.crypto.getRandomValues(array); } while (array[0] >= limit);
        return array[0] % max;
    }
    function generatePassword() {
        var selected = Object.keys(passwordSets).filter(function (key) {
            return $("#password-" + key).checked;
        });
        if (!selected.length) {
            passwordOutput.value = "";
            passwordStrength.textContent = "حداقل یک نوع کاراکتر را انتخاب کن.";
            return;
        }
        var length = parseInt(passwordLength.value, 10);
        var pool = selected.map(function (key) { return passwordSets[key]; }).join("");
        var chars = selected.map(function (key) {
            var set = passwordSets[key];
            return set[randomIndex(set.length)];
        });
        while (chars.length < length) chars.push(pool[randomIndex(pool.length)]);
        for (var i = chars.length - 1; i > 0; i--) {
            var j = randomIndex(i + 1);
            var temp = chars[i]; chars[i] = chars[j]; chars[j] = temp;
        }
        passwordOutput.value = chars.join("");
        var bits = Math.round(length * Math.log2(pool.length));
        var label = bits < 60 ? "متوسط" : bits < 90 ? "قوی" : "خیلی قوی";
        passwordStrength.textContent = "قدرت رمز: " + label + " • حدود " + toFa(bits) + " بیت آنتروپی";
    }
    passwordLength.addEventListener("input", function () {
        passwordLengthValue.textContent = toFa(passwordLength.value);
        generatePassword();
    });
    Object.keys(passwordSets).forEach(function (key) {
        $("#password-" + key).addEventListener("change", generatePassword);
    });
    $("#password-generate").addEventListener("click", generatePassword);
    $("#password-copy").addEventListener("click", function () {
        if (!passwordOutput.value) return;
        function done() { passwordStrength.textContent = "رمز کپی شد ✅"; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(passwordOutput.value).then(done).catch(function () {
                passwordOutput.select();
                document.execCommand("copy");
                done();
            });
        } else {
            passwordOutput.select();
            document.execCommand("copy");
            done();
        }
    });
    passwordLengthValue.textContent = toFa(passwordLength.value);
    generatePassword();

    /* ---------- Typing test ---------- */
    var sentences = [
        "برنامه نویسی یعنی تبدیل ایده های ذهنی به محصولی دقیق سریع و کاربردی برای کاربران",
        "یادگیری عمیق با تمرین مداوم تمرکز بالا و مرور اشتباه ها به دست می آید",
        "یک رابط کاربری خوب ساده سریع قابل فهم و لذت بخش است",
        "الگوریتم خوب مسئله را با کمترین زمان و حافظه ممکن حل می کند"
    ];
    var typingSentence = $("#typing-sentence");
    var typingInput = $("#typing-input");
    var typingTime = $("#typing-time");
    var typingWpm = $("#typing-wpm");
    var typingAccuracy = $("#typing-accuracy");
    var typingStartedAt = 0;
    var typingTimer = null;
    var typingFinished = false;
    var sentenceIndex = 0;

    function typingStats() {
        var target = typingSentence.textContent;
        var typed = typingInput.value;
        var correct = 0;
        for (var i = 0; i < typed.length; i++) {
            if (typed[i] === target[i]) correct += 1;
        }
        var elapsedMinutes = typingStartedAt ? Math.max((Date.now() - typingStartedAt) / 60000, 1 / 60) : 0;
        var wpm = elapsedMinutes ? Math.round((correct / 5) / elapsedMinutes) : 0;
        var accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
        typingWpm.textContent = toFa(wpm);
        typingAccuracy.textContent = toFa(accuracy) + "٪";
        return { correct: correct, wpm: wpm, accuracy: accuracy };
    }
    function finishTyping() {
        if (typingFinished) return;
        typingFinished = true;
        window.clearInterval(typingTimer);
        typingInput.disabled = true;
        typingTime.textContent = "۰";
        typingStats();
    }
    function resetTyping(next) {
        window.clearInterval(typingTimer);
        if (next) sentenceIndex = (sentenceIndex + 1) % sentences.length;
        typingSentence.textContent = sentences[sentenceIndex];
        typingInput.value = "";
        typingInput.disabled = false;
        typingStartedAt = 0;
        typingFinished = false;
        typingTime.textContent = "۳۰";
        typingWpm.textContent = "۰";
        typingAccuracy.textContent = "۱۰۰٪";
    }
    typingInput.addEventListener("input", function () {
        if (typingFinished) return;
        if (!typingStartedAt) {
            typingStartedAt = Date.now();
            typingTimer = window.setInterval(function () {
                var left = 30 - Math.floor((Date.now() - typingStartedAt) / 1000);
                typingTime.textContent = toFa(Math.max(0, left));
                typingStats();
                if (left <= 0) finishTyping();
            }, 250);
        }
        typingStats();
        if (typingInput.value.length >= typingSentence.textContent.length) finishTyping();
    });
    $("#typing-new").addEventListener("click", function () { resetTyping(true); typingInput.focus(); });
    $("#typing-reset").addEventListener("click", function () { resetTyping(false); typingInput.focus(); });
    resetTyping(false);

    /* ---------- GPA calculator ---------- */
    var gpaRows = $("#gpa-rows");
    var gpaResult = $("#gpa-result");
    function addGpaRow(name, units, grade) {
        var row = document.createElement("div");
        row.className = "ab-tools__gpa-row";

        var nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.placeholder = "نام درس";
        nameInput.value = name || "";
        nameInput.setAttribute("aria-label", "نام درس");

        var unitsInput = document.createElement("input");
        unitsInput.type = "number";
        unitsInput.min = "0.5";
        unitsInput.step = "0.5";
        unitsInput.placeholder = "واحد";
        unitsInput.value = units || "";
        unitsInput.setAttribute("aria-label", "تعداد واحد");

        var gradeInput = document.createElement("input");
        gradeInput.type = "number";
        gradeInput.min = "0";
        gradeInput.max = "20";
        gradeInput.step = "0.25";
        gradeInput.placeholder = "نمره";
        gradeInput.value = grade || "";
        gradeInput.setAttribute("aria-label", "نمره از ۲۰");

        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "ab-tools__remove";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "حذف درس");
        remove.addEventListener("click", function () {
            row.remove();
            calculateGpa();
        });

        [nameInput, unitsInput, gradeInput].forEach(function (input) {
            input.addEventListener("input", calculateGpa);
        });
        row.appendChild(nameInput);
        row.appendChild(unitsInput);
        row.appendChild(gradeInput);
        row.appendChild(remove);
        gpaRows.appendChild(row);
    }
    function calculateGpa() {
        var totalUnits = 0;
        var weighted = 0;
        var valid = true;
        $$(".ab-tools__gpa-row").forEach(function (row) {
            var inputs = row.querySelectorAll("input");
            var units = parseFloat(inputs[1].value);
            var grade = parseFloat(inputs[2].value);
            if (inputs[1].value === "" && inputs[2].value === "") return;
            if (!(units > 0) || !(grade >= 0 && grade <= 20)) { valid = false; return; }
            totalUnits += units;
            weighted += units * grade;
        });
        if (!valid) {
            gpaResult.textContent = "واحد باید بیشتر از صفر و نمره بین ۰ تا ۲۰ باشد.";
            return;
        }
        if (!totalUnits) {
            gpaResult.textContent = "درس‌ها و نمره‌ها را وارد کن تا معدلت را حساب کنم.";
            return;
        }
        var gpa = weighted / totalUnits;
        var status = gpa >= 17 ? "عالی 🌟" : gpa >= 14 ? "خوب 👍" : gpa >= 12 ? "قابل قبول" : "نیاز به تلاش بیشتر";
        gpaResult.textContent = "معدل تو: " + gpa.toLocaleString("fa-IR", { maximumFractionDigits: 2 }) +
            " از ۲۰ • مجموع واحدها: " + toFa(totalUnits) + " • وضعیت: " + status;
    }
    $("#gpa-add").addEventListener("click", function () { addGpaRow("", "", ""); });
    $("#gpa-clear").addEventListener("click", function () {
        gpaRows.innerHTML = "";
        addGpaRow("", "", "");
        addGpaRow("", "", "");
        addGpaRow("", "", "");
        calculateGpa();
    });
    addGpaRow("برنامه‌سازی", 3, "");
    addGpaRow("ریاضی", 3, "");
    addGpaRow("زبان", 2, "");
    calculateGpa();
})();
