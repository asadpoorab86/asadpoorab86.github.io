/* =========================================
   1. WEB AUDIO MICRO-SFX SYNTHESIZER
   ========================================= */
let soundEnabled = true;
let audioCtx = null;

function playUiSound(type = "click") {
    if (!soundEnabled) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        if (type === "click") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === "success") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.setValueAtTime(780, now + 0.08);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.start(now);
            osc.stop(now + 0.23);
        }
    } catch (_) {}
}

const soundToggleBtn = document.getElementById("sound-toggle-btn");
if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundToggleBtn.classList.toggle("active", soundEnabled);
        if (soundEnabled) playUiSound("click");
        showToast(soundEnabled ? "افکت صوتی رابط کاربری روشن شد" : "افکت صوتی بی‌صدا شد");
    });
}

/* =========================================
   2. TOAST NOTIFICATION SYSTEM
   ========================================= */
function showToast(message) {
    const box = document.getElementById("toast-box");
    if (!box) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = message;
    box.appendChild(item);
    setTimeout(() => {
        item.style.opacity = "0";
        item.style.transform = "translateY(-8px)";
        item.style.transition = "0.28s ease";
        setTimeout(() => item.remove(), 280);
    }, 2600);
}

/* =========================================
   3. DUAL-MODE CANVAS (NEURAL WEB / MATRIX)
   ========================================= */
let canvasMode = "neural"; // 'neural' or 'matrix'

(function initBackgroundCanvas() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height, particles, drops;
    const mouse = { x: null, y: null };
    const chars = "01ABOLFAZL<>/{}PYTHONC++";

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

        const count = Math.min(55, Math.floor((width * height) / 22000));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.8 + 0.8
        }));

        const columns = Math.floor(width / 22);
        drops = Array(columns).fill(1);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    function render() {
        const rgb = getComputedStyle(document.documentElement)
            .getPropertyValue("--accent-rgb").trim() || "56, 189, 248";

        if (canvasMode === "matrix") {
            ctx.fillStyle = "rgba(2, 4, 10, 0.08)";
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = `rgba(${rgb}, 0.65)`;
            ctx.font = "14px JetBrains Mono, monospace";

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * 22, drops[i] * 22);
                if (drops[i] * 22 > height && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            }
        } else {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, 0.55)`;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (dist < 130) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 130) * 0.16})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                if (mouse.x !== null) {
                    const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                    if (mDist < 160) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(${rgb}, ${(1 - mDist / 160) * 0.28})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }
        }
        requestAnimationFrame(render);
    }

    resize();
    render();
})();

function toggleMatrixMode() {
    canvasMode = canvasMode === "neural" ? "matrix" : "neural";
    showToast(canvasMode === "matrix" ? "حالت ماتریکس در پس‌زمینه فعال شد" : "بازگشت به شبکه عصبی");
}

/* =========================================
   4. CUSTOM CURSOR, 3D TILT & MAGNETIC BTNS
   ========================================= */
(function initCursorAndPhysics() {
    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");

    if (dot && ring && !window.matchMedia("(pointer: coarse)").matches) {
        let mx = 0, my = 0, rx = 0, ry = 0;
        document.addEventListener("mousemove", (e) => {
            mx = e.clientX;
            my = e.clientY;
            document.body.classList.add("cursor-active");
            dot.style.left = `${mx}px`;
            dot.style.top = `${my}px`;
        });
        (function loop() {
            rx += (mx - rx) * 0.16;
            ry += (my - ry) * 0.16;
            ring.style.left = `${rx}px`;
            ring.style.top = `${ry}px`;
            requestAnimationFrame(loop);
        })();

        document.querySelectorAll("a, button, input, select, textarea, .project-card, .radio-card").forEach(el => {
            el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
            el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
        });
    }

    document.querySelectorAll(".tilt-element").forEach(el => {
        el.addEventListener("mousemove", (e) => {
            const rect = el.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            el.style.transform = `perspective(900px) rotateY(${x * 11}deg) rotateX(${-y * 11}deg)`;
        });
        el.addEventListener("mouseleave", () => {
            el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
        });
    });

    document.querySelectorAll(".magnetic-btn").forEach(btn => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.16}px, ${y * 0.2}px)`;
        });
        btn.addEventListener("mouseleave", () => {
            btn.style.transform = "translate(0, 0)";
        });
    });
})();

/* =========================================
   5. THEME SWITCHER
   ========================================= */
const themeDots = document.querySelectorAll(".theme-dot");
const themeLabels = {
    cyan: "پالت فیروزه‌ای سایبری فعال شد",
    emerald: "پالت زمردی مدرن فعال شد",
    violet: "پالت بنفش کهکشانی فعال شد",
    gold: "پالت طلایی سلطنتی (Solar Gold) فعال شد"
};

function applyTheme(themeName) {
    document.documentElement.setAttribute("data-theme", themeName);
    themeDots.forEach(d => d.classList.toggle("active", d.dataset.setTheme === themeName));
    playUiSound("click");
    showToast(themeLabels[themeName] || "تم تغییر کرد");
}

themeDots.forEach(dot => {
    dot.addEventListener("click", () => applyTheme(dot.dataset.setTheme));
});

/* =========================================
   6. HERO DYNAMIC TYPING EFFECT
   ========================================= */
(function initTyping() {
    const target = document.getElementById("typing-text");
    if (!target) return;

    const phrases = [
        "دانشجوی کاردانی کامپیوتر",
        "توسعه‌دهنده رابط کاربری وب",
        "برنامه‌نویس Python و C++",
        "معمار تجربه‌های دیجیتال مدرن"
    ];

    let idx = 0, char = phrases[0].length, deleting = true;

    function tick() {
        const text = phrases[idx];
        char += deleting ? -1 : 1;
        target.textContent = text.slice(0, char);

        let delay = deleting ? 45 : 85;
        if (!deleting && char === text.length) {
            delay = 2200;
            deleting = true;
        } else if (deleting && char === 0) {
            deleting = false;
            idx = (idx + 1) % phrases.length;
            delay = 350;
        }
        setTimeout(tick, delay);
    }
    setTimeout(tick, 2200);
})();

/* =========================================
   7. CINEMATIC SLIDER (SWIPE + TIMER)
   ========================================= */
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const sliderContainer = document.getElementById("slider-container");
const timerBar = document.getElementById("slider-timer-bar");
const SLIDE_TIME = 5000;
let slideTimer;

function restartSliderBar() {
    if (!timerBar) return;
    timerBar.style.transition = "none";
    timerBar.style.width = "0%";
    void timerBar.offsetWidth;
    timerBar.style.transition = `width ${SLIDE_TIME}ms linear`;
    timerBar.style.width = "100%";
}

function showSlide(index) {
    if (!slides.length) return;
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach(s => s.classList.remove("active"));
    dots.forEach(d => d.classList.remove("active"));
    slides[slideIndex].classList.add("active");
    if (dots[slideIndex]) dots[slideIndex].classList.add("active");
    restartSliderBar();
}

function changeSlide(dir) {
    playUiSound("click");
    showSlide(slideIndex + dir);
    resetSliderLoop();
}

function currentSlide(idx) {
    playUiSound("click");
    showSlide(idx);
    resetSliderLoop();
}

function resetSliderLoop() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => showSlide(slideIndex + 1), SLIDE_TIME);
}

if (slides.length) {
    restartSliderBar();
    resetSliderLoop();
}

if (sliderContainer) {
    sliderContainer.addEventListener("mouseenter", () => clearInterval(slideTimer));
    sliderContainer.addEventListener("mouseleave", resetSliderLoop);

    let startX = 0;
    sliderContainer.addEventListener("touchstart", e => { startX = e.changedTouches[0].screenX; }, { passive: true });
    sliderContainer.addEventListener("touchend", e => {
        const diff = e.changedTouches[0].screenX - startX;
        if (Math.abs(diff) > 45) changeSlide(diff > 0 ? -1 : 1);
    }, { passive: true });
}

/* =========================================
   8. INTERACTIVE CLI TERMINAL
   ========================================= */
const termOutput = document.getElementById("terminal-output");
const termForm = document.getElementById("terminal-form");
const termInput = document.getElementById("terminal-input");

const cliResponses = {
    help: "Available commands: <span class='term-accent'>whoami</span>, <span class='term-accent'>skills</span>, <span class='term-accent'>edu</span>, <span class='term-accent'>matrix</span>, <span class='term-accent'>clear</span>",
    whoami: "Abolfazl Charkhtab — Computer Science Student @ Hakim Toos Institute. Focused on Modern Web & Algorithms.",
    skills: "[✓] HTML5 (92%)  [✓] CSS3/UI (90%)  [✓] Python (84%)  [✓] C++ (80%)",
    edu: "Associate Degree in Computer Engineering (1404 - Present) | Hakim Toos Institute.",
    projects: "01. AbolfazlOS Portfolio PWA | 02. Python & C++ Algorithms | 03. Student Portal System."
};

function runCliCommand(rawCmd) {
    if (!termOutput) return;
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    playUiSound("click");

    if (cmd === "clear") {
        termOutput.innerHTML = "";
        return;
    }

    const cmdLine = document.createElement("div");
    cmdLine.className = "term-line";
    cmdLine.innerHTML = `<span style="color:#4ade80">guest@abolfazl:~$</span> ${cmd}`;
    termOutput.appendChild(cmdLine);

    const resLine = document.createElement("div");
    resLine.className = "term-line muted";

    if (cmd === "matrix") {
        toggleMatrixMode();
        resLine.innerHTML = `Background visual mode switched to: <span class="term-accent">${canvasMode.toUpperCase()}</span>`;
    } else if (cliResponses[cmd]) {
        resLine.innerHTML = cliResponses[cmd];
    } else {
        resLine.innerHTML = `Command not found: '${cmd}'. Type <span class="term-accent">help</span> for available commands.`;
    }

    termOutput.appendChild(resLine);
    termOutput.scrollTop = termOutput.scrollHeight;
}

if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runCliCommand(termInput.value);
        termInput.value = "";
    });
}

document.querySelectorAll("[data-cli-cmd]").forEach(btn => {
    btn.addEventListener("click", () => runCliCommand(btn.dataset.cliCmd));
});

/* =========================================
   9. TEHRAN CLOCK, COPY JSON & FPS MONITOR
   ========================================= */
function updateClock() {
    const el = document.getElementById("live-clock");
    if (!el) return;
    try {
        el.textContent = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Tehran",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }).format(new Date());
    } catch (_) {
        el.textContent = new Date().toLocaleTimeString("en-GB");
    }
}
setInterval(updateClock, 1000);
updateClock();

const copyJsonBtn = document.getElementById("copy-json-btn");
if (copyJsonBtn) {
    copyJsonBtn.addEventListener("click", () => {
        const text = document.getElementById("json-source")?.innerText || "";
        navigator.clipboard?.writeText(text).then(() => {
            playUiSound("success");
            copyJsonBtn.textContent = "Copied!";
            showToast("فایل JSON در حافظه کپی شد");
            setTimeout(() => { copyJsonBtn.textContent = "Copy JSON"; }, 2000);
        });
    });
}

// Live FPS Telemetry
(function initFpsMonitor() {
    const fpsEl = document.getElementById("fps-monitor");
    if (!fpsEl) return;
    let frames = 0, lastTime = performance.now();
    function tick(now) {
        frames++;
        if (now - lastTime >= 1000) {
            fpsEl.textContent = `${frames} FPS`;
            frames = 0;
            lastTime = now;
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
})();

/* =========================================
   10. SKILLS FILTER, SCROLL REVEAL & SPOTLIGHT
   ========================================= */
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        playUiSound("click");
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;
        document.querySelectorAll(".skill-card").forEach(card => {
            card.classList.toggle("hidden-skill", filter !== "all" && card.dataset.category !== filter);
        });
    });
});

const scrollProgress = document.getElementById("scroll-progress");
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
        scrollProgress.style.width = `${(scrollTop / docHeight) * 100}%`;
    }

    sections.forEach(sec => {
        const top = sec.offsetTop - 160;
        const height = sec.offsetHeight;
        const id = sec.getAttribute("id");
        if (scrollTop >= top && scrollTop < top + height) {
            navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
        }
    });
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");

        entry.target.querySelectorAll(".skill-bar span").forEach(bar => {
            bar.style.width = bar.dataset.width || "80%";
        });

        entry.target.querySelectorAll(".counter").forEach(counter => {
            if (counter.dataset.animated) return;
            counter.dataset.animated = "true";
            const target = parseInt(counter.dataset.target, 10);
            const prefix = counter.dataset.prefix || "";
            const suffix = counter.dataset.suffix || "";
            let current = 0;
            const step = Math.max(1, Math.ceil(target / 30));
            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                counter.textContent = `${prefix}${current}${suffix}`;
            }, 30);
        });
    });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

document.querySelectorAll(".spotlight-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
});

/* =========================================
   11. PROJECT MODAL & COMMAND PALETTE (CTRL+K)
   ========================================= */
const projectModal = document.getElementById("project-modal");
const modalClose = document.getElementById("modal-close");

document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("click", () => {
        playUiSound("click");
        document.getElementById("modal-title").textContent = card.dataset.projectTitle;
        document.getElementById("modal-role").textContent = card.dataset.projectRole;
        document.getElementById("modal-desc").textContent = card.dataset.projectDesc;

        const tagsBox = document.getElementById("modal-tags");
        tagsBox.innerHTML = "";
        (card.dataset.projectStack || "").split(",").forEach(tag => {
            const span = document.createElement("span");
            span.textContent = tag.trim();
            tagsBox.appendChild(span);
        });
        projectModal.classList.add("open");
    });
});

if (modalClose && projectModal) {
    modalClose.addEventListener("click", () => projectModal.classList.remove("open"));
    projectModal.addEventListener("click", (e) => {
        if (e.target === projectModal) projectModal.classList.remove("open");
    });
}

// Command Palette
const cmdModal = document.getElementById("cmd-modal");
const cmdOpenBtn = document.getElementById("cmd-open-btn");
const cmdCloseBtn = document.getElementById("cmd-close");
const cmdInput = document.getElementById("cmd-input");
const cmdItems = document.querySelectorAll(".cmd-item");

function openCmdPalette() {
    if (!cmdModal) return;
    playUiSound("click");
    cmdModal.classList.add("open");
    if (cmdInput) {
        cmdInput.value = "";
        cmdItems.forEach(i => i.style.display = "flex");
        setTimeout(() => cmdInput.focus(), 80);
    }
}

function closeCmdPalette() {
    if (cmdModal) cmdModal.classList.remove("open");
}

if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openCmdPalette);
if (cmdCloseBtn) cmdCloseBtn.addEventListener("click", closeCmdPalette);
if (cmdModal) {
    cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) closeCmdPalette(); });
}

document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        cmdModal?.classList.contains("open") ? closeCmdPalette() : openCmdPalette();
    } else if (e.key === "Escape") {
        closeCmdPalette();
        projectModal?.classList.remove("open");
    }
});

if (cmdInput) {
    cmdInput.addEventListener("input", () => {
        const q = cmdInput.value.trim().toLowerCase();
        cmdItems.forEach(item => {
            item.style.display = item.textContent.toLowerCase().includes(q) ? "flex" : "none";
        });
    });
}

cmdItems.forEach(item => {
    item.addEventListener("click", () => {
        const action = item.dataset.action || "";
        closeCmdPalette();
        if (action.startsWith("goto:")) {
            const target = document.querySelector(action.replace("goto:", ""));
            target?.scrollIntoView({ behavior: "smooth" });
        } else if (action.startsWith("theme:")) {
            applyTheme(action.replace("theme:", ""));
        } else if (action === "matrix") {
            toggleMatrixMode();
        } else if (action === "lock") {
            document.getElementById("lock-site-btn")?.click();
        }
    });
});

/* =========================================
   12. STUDENT FORM PROGRESS & VALIDATION
   ========================================= */
const studentForm = document.getElementById("student-form");
const ncInput = document.getElementById("nationalcode");
const ncStatus = document.getElementById("nc-status");
const formProgressFill = document.getElementById("form-progress-fill");
const formProgressText = document.getElementById("form-progress-text");

function updateFormProgress() {
    if (!studentForm || !formProgressFill || !formProgressText) return;
    const requiredFields = ["firstname", "lastname", "nationalcode", "studentid"];
    let filled = 0;

    requiredFields.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value.trim().length > 0) filled++;
    });

    const genderChecked = studentForm.querySelector('input[name="gender"]:checked');
    if (genderChecked) filled++;

    const percent = Math.round((filled / 5) * 100);
    formProgressFill.style.width = `${percent}%`;
    formProgressText.textContent = `${percent}%`;
}

if (ncInput && ncStatus) {
    ncInput.addEventListener("input", () => {
        ncInput.value = ncInput.value.replace(/\D/g, "").slice(0, 10);
        const len = ncInput.value.length;
        ncStatus.textContent = `${len} / 10`;
        ncStatus.classList.toggle("valid", len === 10);
    });
}

if (studentForm) {
    studentForm.addEventListener("input", updateFormProgress);
    studentForm.addEventListener("change", updateFormProgress);
    studentForm.addEventListener("reset", () => {
        setTimeout(() => {
            updateFormProgress();
            if (ncStatus) {
                ncStatus.textContent = "0 / 10";
                ncStatus.classList.remove("valid");
            }
        }, 20);
    });
}

// Close Mobile Menu on Link Click
const menuToggle = document.getElementById("menu-toggle");
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        if (menuToggle) menuToggle.checked = false;
    });
});
