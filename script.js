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
        } else if (type === "eat") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(580, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.11);
        } else if (type === "gameover") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(260, now);
            osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.31);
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
    }, 2800);
}

/* =========================================
   3. DUAL-MODE CANVAS (NEURAL WEB / MATRIX)
   ========================================= */
let canvasMode = "neural";
let currentAccentRgb = "56, 189, 248";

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

        const count = Math.min(50, Math.floor((width * height) / 24000));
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
        if (!document.hidden) {
            const rgb = currentAccentRgb;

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

        document.querySelectorAll("a, button, input, select, textarea, .project-card, .radio-card, .slide").forEach(el => {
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
   5. THEME SWITCHER (WITH PERSISTENCE)
   ========================================= */
const themeDots = document.querySelectorAll(".theme-dot");
const themeRgbMap = {
    cyan: "56, 189, 248",
    emerald: "16, 185, 129",
    violet: "192, 132, 252",
    gold: "251, 191, 36"
};
const themeLabels = {
    cyan: "پالت فیروزه‌ای سایبری فعال شد",
    emerald: "پالت زمردی مدرن فعال شد",
    violet: "پالت بنفش کهکشانی فعال شد",
    gold: "پالت طلایی سلطنتی (Solar Gold) فعال شد"
};

function applyTheme(themeName, silent = false) {
    if (!themeRgbMap[themeName]) return;
    document.documentElement.setAttribute("data-theme", themeName);
    currentAccentRgb = themeRgbMap[themeName];
    themeDots.forEach(d => d.classList.toggle("active", d.dataset.setTheme === themeName));
    try { localStorage.setItem("abolfazl_theme", themeName); } catch (_) {}
    if (!silent) {
        playUiSound("click");
        showToast(themeLabels[themeName] || "تم تغییر کرد");
    }
}

themeDots.forEach(dot => {
    dot.addEventListener("click", () => applyTheme(dot.dataset.setTheme));
});

try {
    const savedTheme = localStorage.getItem("abolfazl_theme");
    if (savedTheme && themeRgbMap[savedTheme]) applyTheme(savedTheme, true);
} catch (_) {}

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
   7. CINEMATIC SLIDER & GALLERY LIGHTBOX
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

const lightboxModal = document.getElementById("lightbox-modal");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxDesc = document.getElementById("lightbox-desc");

function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

slides.forEach(slide => {
    slide.addEventListener("click", () => {
        if (!lightboxModal) return;
        playUiSound("click");
        lightboxImg.src = slide.dataset.fullSrc || "";
        lightboxTitle.textContent = slide.dataset.fullTitle || "";
        lightboxDesc.textContent = slide.dataset.fullDesc || "";
        openModal(lightboxModal);
    });
});

if (lightboxClose && lightboxModal) {
    lightboxClose.addEventListener("click", () => closeModal(lightboxModal));
    lightboxModal.addEventListener("click", (e) => {
        if (e.target === lightboxModal) closeModal(lightboxModal);
    });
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
   8. GLOBAL GEO-RADAR & SATELLITE MAP HUB
   ========================================= */
const geoNodes = {
    silicon: {
        code: "NODE // US-CA-SV01",
        title: "سیلیکون ولی، کالیفرنیا",
        desc: "قلب تپنده نوآوری، هوش مصنوعی و شرکت‌های پیشرو فناوری جهان در خلیج سانفرانسیسکو.",
        coords: "37.3875° N, 122.0575° W",
        lat: "37.3875",
        lng: "-122.0575",
        zoom: "12",
        tz: "America/Los_Angeles",
        ping: "18 ms",
        elevation: "32 m",
        sector: "TECH HQ"
    },
    mashhad: {
        code: "NODE // IR-KH-MSH02",
        title: "مشهد • موسسه آموزش عالی حکیم طوس",
        desc: "پایگاه علمی و دانشگاهی در خراسان رضوی؛ محل تحصیل و توسعه پروژه‌های نرم‌افزاری.",
        coords: "36.3350° N, 59.5200° E",
        lat: "36.3350",
        lng: "59.5200",
        zoom: "14",
        tz: "Asia/Tehran",
        ping: "12 ms",
        elevation: "995 m",
        sector: "ACADEMIC"
    },
    tokyo: {
        code: "NODE // JP-TYO-SH03",
        title: "توکیو، شیبویا (ژاپن)",
        desc: "یکی از پیشرفته‌ترین قطب‌های رباتیک، الکترونیک و معماری مدرن دیجیتال در شرق آسیا.",
        coords: "35.6580° N, 139.7016° E",
        lat: "35.6580",
        lng: "139.7016",
        zoom: "13",
        tz: "Asia/Tokyo",
        ping: "34 ms",
        elevation: "20 m",
        sector: "ROBOTICS"
    },
    zurich: {
        code: "NODE // CH-ZRH-AI04",
        title: "زوریخ، سوئیس",
        desc: "مرکز پژوهش‌های الگوریتمی، امنیت سایبری و مهندسی دقیق در قلب اروپا.",
        coords: "47.3769° N, 8.5417° E",
        lat: "47.3769",
        lng: "8.5417",
        zoom: "13",
        tz: "Europe/Zurich",
        ping: "24 ms",
        elevation: "408 m",
        sector: "AI LAB"
    }
};

let activeGeoKey = "silicon";

function selectGeoNode(nodeKey, silent = false) {
    const node = geoNodes[nodeKey];
    if (!node) return;
    activeGeoKey = nodeKey;

    const mapFrame = document.getElementById("google-map-frame");
    const coordsEl = document.getElementById("geo-coords-readout");
    const extLink = document.getElementById("geo-external-link");
    const codeEl = document.getElementById("geo-node-code");
    const titleEl = document.getElementById("geo-node-title");
    const descEl = document.getElementById("geo-node-desc");
    const pingEl = document.getElementById("geo-ping");
    const elevEl = document.getElementById("geo-elevation");
    const sectorEl = document.getElementById("geo-sector");

    if (mapFrame) {
        mapFrame.src = `https://maps.google.com/maps?q=${node.lat},${node.lng}&hl=fa&z=${node.zoom}&output=embed`;
    }
    if (coordsEl) coordsEl.textContent = node.coords;
    if (extLink) extLink.href = `https://www.google.com/maps/search/?api=1&query=${node.lat},${node.lng}`;
    if (codeEl) codeEl.textContent = node.code;
    if (titleEl) titleEl.textContent = node.title;
    if (descEl) descEl.textContent = node.desc;
    if (pingEl) pingEl.textContent = node.ping;
    if (elevEl) elevEl.textContent = node.elevation;
    if (sectorEl) sectorEl.textContent = node.sector;

    document.querySelectorAll(".geo-node-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.node === nodeKey);
    });

    updateAllClocks();
    if (!silent) {
        playUiSound("click");
        showToast(`موقعیت نقشه به ${node.title} منتقل شد`);
    }
}

document.querySelectorAll(".geo-node-btn").forEach(btn => {
    btn.addEventListener("click", () => selectGeoNode(btn.dataset.node));
});

const mapStyleToggle = document.getElementById("map-style-toggle");
const mapContainer = document.getElementById("map-container");
if (mapStyleToggle && mapContainer) {
    mapStyleToggle.addEventListener("click", () => {
        const isDark = mapContainer.classList.toggle("dark-cyber-map");
        mapStyleToggle.textContent = isDark ? "حالت روشن نقشه" : "حالت تاریک سایبری";
        playUiSound("click");
    });
}

/* =========================================
   9. INTERACTIVE CLI TERMINAL (SECURE)
   ========================================= */
const termOutput = document.getElementById("terminal-output");
const termForm = document.getElementById("terminal-form");
const termInput = document.getElementById("terminal-input");
const cmdHistory = [];
let historyIdx = -1;

const cliResponses = {
    help: "Commands: whoami, skills, edu, projects, neofetch, locate <silicon|mashhad|tokyo|zurich>, matrix, game, theme <cyan|emerald|violet|gold>, clear",
    whoami: "Abolfazl Charkhtab — Computer Science Student @ Hakim Toos Institute. Focused on Modern Web & Algorithms.",
    skills: "[✓] HTML5 (92%)  [✓] CSS3/UI (90%)  [✓] Python (84%)  [✓] C++ (80%)",
    edu: "Associate Degree in Computer Engineering (1404 - Present) | Hakim Toos Institute.",
    projects: "01. AbolfazlOS Portfolio PWA | 02. Python & C++ Algorithms | 03. Student Portal System."
};

function appendTermLine(text, isMuted = false, isAccent = false) {
    const div = document.createElement("div");
    div.className = "term-line" + (isMuted ? " muted" : "") + (isAccent ? " term-accent" : "");
    div.textContent = text;
    termOutput.appendChild(div);
}

function runCliCommand(rawCmd) {
    if (!termOutput) return;
    const trimmed = rawCmd.trim();
    const cmd = trimmed.toLowerCase();
    if (!cmd) return;

    cmdHistory.unshift(trimmed);
    historyIdx = -1;
    playUiSound("click");

    if (cmd === "clear") {
        termOutput.innerHTML = "";
        return;
    }

    const cmdLine = document.createElement("div");
    cmdLine.className = "term-line";
    const promptSpan = document.createElement("span");
    promptSpan.style.color = "#4ade80";
    promptSpan.textContent = "guest@abolfazl:~$ ";
    cmdLine.appendChild(promptSpan);
    cmdLine.appendChild(document.createTextNode(trimmed));
    termOutput.appendChild(cmdLine);

    if (cmd === "matrix") {
        toggleMatrixMode();
        appendTermLine(`Background visual mode switched to: ${canvasMode.toUpperCase()}`, true);
    } else if (cmd === "game" || cmd === "play" || cmd === "snake") {
        appendTermLine("Launching Cyber Arcade (Neon Snake)...", false, true);
        document.getElementById("arcade")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => startSnakeGame(), 500);
    } else if (cmd === "locate" || cmd.startsWith("locate ")) {
        const target = cmd === "locate" ? "silicon" : cmd.replace("locate ", "").trim();
        if (geoNodes[target]) {
            selectGeoNode(target);
            appendTermLine(`Geo-Radar locked on: ${geoNodes[target].coords}`, false, true);
            document.getElementById("location")?.scrollIntoView({ behavior: "smooth" });
        } else {
            appendTermLine("Available nodes: silicon, mashhad, tokyo, zurich", true);
        }
    } else if (cmd === "neofetch") {
        const res = `${window.screen.width}x${window.screen.height}`;
        const theme = document.documentElement.getAttribute("data-theme") || "cyan";
        const info = [
            "   ___   ___   OS: AbolfazlOS v7.0 Spatial",
            "  / _ | / _ \\  Host: Hakim Toos CS Node",
            ` / __ |/ ___/  Resolution: ${res} | Geo: ${activeGeoKey.toUpperCase()}`,
            `/_/ |_/_/      Theme: ${theme.toUpperCase()} | Arcade: Ready`
        ].join("\n");
        appendTermLine(info, false, true);
    } else if (cmd.startsWith("theme ")) {
        const targetTheme = cmd.replace("theme ", "").trim();
        if (themeRgbMap[targetTheme]) {
            applyTheme(targetTheme);
            appendTermLine(`Theme switched to '${targetTheme}'.`, true);
        } else {
            appendTermLine("Available themes: cyan, emerald, violet, gold", true);
        }
    } else if (cliResponses[cmd]) {
        appendTermLine(cliResponses[cmd], true);
    } else {
        appendTermLine(`Command not found: '${trimmed}'. Type 'help' for available commands.`, true);
    }

    termOutput.scrollTop = termOutput.scrollHeight;
}

if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runCliCommand(termInput.value);
        termInput.value = "";
    });

    termInput.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && cmdHistory.length) {
            e.preventDefault();
            historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
            termInput.value = cmdHistory[historyIdx];
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            historyIdx = Math.max(historyIdx - 1, -1);
            termInput.value = historyIdx >= 0 ? cmdHistory[historyIdx] : "";
        }
    });
}

document.querySelectorAll("[data-cli-cmd]").forEach(btn => {
    btn.addEventListener("click", () => runCliCommand(btn.dataset.cliCmd));
});

/* =========================================
   10. LIVE CLOCKS, COPY JSON & FPS MONITOR
   ========================================= */
function formatZoneTime(tz) {
    try {
        return new Intl.DateTimeFormat("en-GB", {
            timeZone: tz,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }).format(new Date());
    } catch (_) {
        return new Date().toLocaleTimeString("en-GB");
    }
}

function updateAllClocks() {
    const tehranEl = document.getElementById("live-clock");
    if (tehranEl) tehranEl.textContent = formatZoneTime("Asia/Tehran");

    const geoTimeEl = document.getElementById("geo-local-time");
    const activeNode = geoNodes[activeGeoKey];
    if (geoTimeEl && activeNode) {
        geoTimeEl.textContent = formatZoneTime(activeNode.tz);
    }
}
setInterval(updateAllClocks, 1000);
updateAllClocks();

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
   11. CYBER ARCADE MINI-GAME (NEON SNAKE)
   ========================================= */
const snakeStage = document.getElementById("snake-stage");
const snakeCanvas = document.getElementById("snake-canvas");
const snakeScoreEl = document.getElementById("snake-score");
const snakeBestEl = document.getElementById("snake-best");
const snakeOverlay = document.getElementById("snake-overlay");
const snakeOverlayTitle = document.getElementById("snake-overlay-title");
const snakeOverlaySub = document.getElementById("snake-overlay-sub");
const snakeOverlayBtn = document.getElementById("snake-overlay-btn");
const snakeStartBtn = document.getElementById("snake-start-btn");
const snakePauseBtn = document.getElementById("snake-pause-btn");

let snakeRunning = false;
let snakePaused = false;
let snakeLoopTimer = null;
let snakeSpeedMs = 125;

(function initCyberSnake() {
    if (!snakeCanvas) return;
    const ctx = snakeCanvas.getContext("2d");
    const CELL = 20;
    const COLS = snakeCanvas.width / CELL;
    const ROWS = snakeCanvas.height / CELL;

    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 15, y: 9 };
    let score = 0;
    let bestScore = 0;
    let sparks = [];

    try {
        bestScore = parseInt(localStorage.getItem("abolfazl_snake_best") || "0", 10) || 0;
    } catch (_) {}
    if (snakeBestEl) snakeBestEl.textContent = bestScore;

    function triggerStageFlash(cls) {
        if (!snakeStage) return;
        snakeStage.classList.remove("pulse-eat", "pulse-dead");
        void snakeStage.offsetWidth;
        snakeStage.classList.add(cls);
        setTimeout(() => snakeStage.classList.remove(cls), 320);
    }

    function spawnFood() {
        let valid = false;
        while (!valid) {
            food.x = Math.floor(Math.random() * COLS);
            food.y = Math.floor(Math.random() * ROWS);
            valid = !snake.some(seg => seg.x === food.x && seg.y === food.y);
        }
    }

    function createBurst(gx, gy) {
        const cx = gx * CELL + CELL / 2;
        const cy = gy * CELL + CELL / 2;
        for (let i = 0; i < 14; i++) {
            const angle = (Math.PI * 2 * i) / 14;
            const spd = 1.6 + Math.random() * 2.6;
            sparks.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                life: 1
            });
        }
    }

    function drawBoard() {
        const rgb = currentAccentRgb;
        ctx.fillStyle = "#03060f";
        ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

        ctx.strokeStyle = `rgba(${rgb}, 0.08)`;
        ctx.lineWidth = 1;
        for (let x = 0; x <= snakeCanvas.width; x += CELL) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, snakeCanvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= snakeCanvas.height; y += CELL) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(snakeCanvas.width, y);
            ctx.stroke();
        }

        const fx = food.x * CELL + CELL / 2;
        const fy = food.y * CELL + CELL / 2;
        ctx.save();
        ctx.shadowColor = `rgb(${rgb})`;
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgb(${rgb})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(fx, fy, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        snake.forEach((seg, idx) => {
            const isHead = idx === 0;
            const alpha = Math.max(0.35, 1 - idx * 0.03);
            ctx.save();
            if (isHead) {
                ctx.shadowColor = `rgb(${rgb})`;
                ctx.shadowBlur = 14;
                ctx.fillStyle = "#ffffff";
            } else {
                ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
            }
            const pad = isHead ? 1.5 : 2.5;
            ctx.beginPath();
            ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 5);
            ctx.fill();
            ctx.restore();
        });

        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.08;
            if (s.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }
            ctx.fillStyle = `rgba(${rgb}, ${s.life})`;
            ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
        }
    }

    function endGame() {
        snakeRunning = false;
        clearInterval(snakeLoopTimer);
        playUiSound("gameover");
        triggerStageFlash("pulse-dead");
        if (score > bestScore) {
            bestScore = score;
            if (snakeBestEl) snakeBestEl.textContent = bestScore;
            try { localStorage.setItem("abolfazl_snake_best", String(bestScore)); } catch (_) {}
        }
        if (snakeOverlay && snakeOverlayTitle && snakeOverlaySub) {
            snakeOverlayTitle.textContent = `پایان بازی! امتیاز شما: ${score}`;
            snakeOverlaySub.textContent = score >= bestScore && score > 0
                ? "تبریک! یک رکورد جدید ثبت کردید."
                : "برای ثبت رکورد بالاتر دوباره تلاش کنید.";
            snakeOverlay.classList.remove("hidden");
        }
    }

    function step() {
        if (!snakeRunning || snakePaused) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
        const hitSelf = snake.some(seg => seg.x === head.x && seg.y === head.y);
        if (hitWall || hitSelf) {
            endGame();
            return;
        }

        snake.unshift(head);

        if (head.x === food.x && head.y === food.y) {
            score += 10;
            if (snakeScoreEl) snakeScoreEl.textContent = score;
            if (score > bestScore) {
                bestScore = score;
                if (snakeBestEl) snakeBestEl.textContent = bestScore;
            }
            playUiSound("eat");
            triggerStageFlash("pulse-eat");
            createBurst(food.x, food.y);
            spawnFood();
        } else {
            snake.pop();
        }

        drawBoard();
    }

    window.startSnakeGame = function () {
        snake = [
            { x: 8, y: 9 },
            { x: 7, y: 9 },
            { x: 6, y: 9 }
        ];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        score = 0;
        sparks = [];
        if (snakeScoreEl) snakeScoreEl.textContent = "0";
        spawnFood();
        snakeRunning = true;
        snakePaused = false;
        if (snakeOverlay) snakeOverlay.classList.add("hidden");
        playUiSound("click");
        drawBoard();
        clearInterval(snakeLoopTimer);
        snakeLoopTimer = setInterval(step, snakeSpeedMs);
    };

    function setDirection(newDir) {
        if (!snakeRunning || snakePaused) return;
        if (newDir === "UP" && dir.y !== 1) nextDir = { x: 0, y: -1 };
        if (newDir === "DOWN" && dir.y !== -1) nextDir = { x: 0, y: 1 };
        if (newDir === "LEFT" && dir.x !== 1) nextDir = { x: -1, y: 0 };
        if (newDir === "RIGHT" && dir.x !== -1) nextDir = { x: 1, y: 0 };
    }

    function togglePause() {
        if (!snakeRunning) return;
        snakePaused = !snakePaused;
        playUiSound("click");
        if (snakeOverlay && snakeOverlayTitle && snakeOverlaySub) {
            if (snakePaused) {
                snakeOverlayTitle.textContent = "بازی متوقف شد";
                snakeOverlaySub.textContent = "برای ادامه روی دکمه زیر یا کلید Space بزنید.";
                snakeOverlayBtn.querySelector("span").textContent = "ادامه بازی";
                snakeOverlay.classList.remove("hidden");
            } else {
                snakeOverlayBtn.querySelector("span").textContent = "شروع بازی";
                snakeOverlay.classList.add("hidden");
            }
        }
    }

    if (snakeOverlayBtn) {
        snakeOverlayBtn.addEventListener("click", () => {
            if (snakePaused) {
                togglePause();
            } else {
                snakeOverlayBtn.querySelector("span").textContent = "شروع بازی";
                window.startSnakeGame();
            }
        });
    }

    if (snakeStartBtn) {
        snakeStartBtn.addEventListener("click", () => {
            if (snakeOverlayBtn) snakeOverlayBtn.querySelector("span").textContent = "شروع بازی";
            window.startSnakeGame();
        });
    }

    if (snakePauseBtn) {
        snakePauseBtn.addEventListener("click", togglePause);
    }

    document.querySelectorAll(".speed-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".speed-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            snakeSpeedMs = parseInt(btn.dataset.speed, 10) || 125;
            playUiSound("click");
            if (snakeRunning && !snakePaused) {
                clearInterval(snakeLoopTimer);
                snakeLoopTimer = setInterval(step, snakeSpeedMs);
            }
        });
    });

    document.querySelectorAll(".dpad-btn").forEach(btn => {
        btn.addEventListener("click", () => setDirection(btn.dataset.dir));
    });

    let touchStartX = 0, touchStartY = 0;
    snakeCanvas.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    snakeCanvas.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) {
            setDirection(dx > 0 ? "RIGHT" : "LEFT");
        } else {
            setDirection(dy > 0 ? "DOWN" : "UP");
        }
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
        if (!snakeRunning) return;
        const key = e.key.toLowerCase();
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
            e.preventDefault();
        }
        if (key === "arrowup" || key === "w") setDirection("UP");
        else if (key === "arrowdown" || key === "s") setDirection("DOWN");
        else if (key === "arrowleft" || key === "a") setDirection("LEFT");
        else if (key === "arrowright" || key === "d") setDirection("RIGHT");
        else if (key === " ") togglePause();
    });

    snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }];
    drawBoard();
})();

/* =========================================
   12. SKILLS FILTER, SCROLL REVEAL & SPOTLIGHT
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
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

document.querySelectorAll(".spotlight-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
});

/* =========================================
   13. PROJECT MODAL & COMMAND PALETTE (CTRL+K)
   ========================================= */
const projectModal = document.getElementById("project-modal");
const modalClose = document.getElementById("modal-close");

function showProjectDetails(card) {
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
    openModal(projectModal);
}

document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("click", () => showProjectDetails(card));
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            showProjectDetails(card);
        }
    });
});

if (modalClose && projectModal) {
    modalClose.addEventListener("click", () => closeModal(projectModal));
    projectModal.addEventListener("click", (e) => {
        if (e.target === projectModal) closeModal(projectModal);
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
    openModal(cmdModal);
    if (cmdInput) {
        cmdInput.value = "";
        cmdItems.forEach(i => i.style.display = "flex");
        setTimeout(() => cmdInput.focus(), 80);
    }
}

function closeCmdPalette() {
    closeModal(cmdModal);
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
        closeModal(projectModal);
        closeModal(lightboxModal);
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
        } else if (action === "desktop") {
            if (typeof window.openDesktopMode === "function") window.openDesktopMode();
        } else if (action === "lock") {
            document.getElementById("lock-site-btn")?.click();
        }
    });
});

/* =========================================
   14. STUDENT FORM PROGRESS, VALIDATION & WEB3FORMS AJAX
   ========================================= */
const studentForm = document.getElementById("student-form");
const ncInput = document.getElementById("nationalcode");
const ncStatus = document.getElementById("nc-status");
const formProgressFill = document.getElementById("form-progress-fill");
const formProgressText = document.getElementById("form-progress-text");

function toEnglishDigits(str) {
    return str
        .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function updateFormProgress() {
    if (!studentForm || !formProgressFill || !formProgressText) return;
    let filled = 0;

    ["firstname", "lastname", "studentid"].forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value.trim().length > 0) filled++;
    });

    if (ncInput && ncInput.value.trim().length === 10) filled++;

    const genderChecked = studentForm.querySelector('input[name="gender"]:checked');
    if (genderChecked) filled++;

    const percent = Math.round((filled / 5) * 100);
    formProgressFill.style.width = `${percent}%`;
    formProgressText.textContent = `${percent}%`;
}

if (ncInput && ncStatus) {
    ncInput.addEventListener("input", () => {
        ncInput.value = toEnglishDigits(ncInput.value).replace(/\D/g, "").slice(0, 10);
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

    studentForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const submitBtn = studentForm.querySelector(".submit-btn");
        const submitSpan = submitBtn?.querySelector("span");
        const formData = new FormData(studentForm);
        formData.set("access_key", "51a5faf8-d987-41eb-af73-dd6f7324eb34");

        if (submitBtn) submitBtn.disabled = true;
        if (submitSpan) submitSpan.textContent = "در حال ارسال اطلاعات...";

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Accept": "application/json" },
                body: formData
            });
            const result = await response.json();

            if (response.ok && result.success) {
                playUiSound("success");
                showToast("اطلاعات دانشجو با موفقیت ثبت و ارسال شد!");
                studentForm.reset();
            } else {
                showToast("خطا در ارسال فرم: " + (result.message || "مجدداً تلاش کنید."));
            }
        } catch (_) {
            showToast("ارتباط با سرور برقرار نشد! اتصال اینترنت را بررسی کنید.");
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitSpan) submitSpan.textContent = "ثبت اطلاعات";
        }
    });
}

// Close Mobile Menu on Link Click
const menuToggle = document.getElementById("menu-toggle");
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        if (menuToggle) menuToggle.checked = false;
    });
});
