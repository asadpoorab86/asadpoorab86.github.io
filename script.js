/* =========================================
   1. TOAST HELPER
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
        item.style.transform = "translateY(10px)";
        item.style.transition = "0.3s ease";
        setTimeout(() => item.remove(), 300);
    }, 2800);
}

/* =========================================
   2. NEURAL PARTICLE CANVAS BACKGROUND
   ========================================= */
(function initNeuralCanvas() {
    const canvas = document.getElementById("neural-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height, particles;
    const mouse = { x: null, y: null };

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
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    function draw() {
        ctx.clearRect(0, 0, width, height);
        const rgb = getComputedStyle(document.documentElement)
            .getPropertyValue("--accent-rgb").trim() || "56, 189, 248";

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
        requestAnimationFrame(draw);
    }

    resize();
    draw();
})();

/* =========================================
   3. CUSTOM MAGNETIC CURSOR
   ========================================= */
(function initCustomCursor() {
    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    if (!dot || !ring || window.matchMedia("(pointer: coarse)").matches) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        document.body.classList.add("cursor-active");
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        requestAnimationFrame(animateRing);
    }
    animateRing();

    document.querySelectorAll("a, button, input, select, textarea, .project-card, .radio-card").forEach(el => {
        el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
        el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
})();

/* =========================================
   4. 3D TILT PHYSICS & MAGNETIC BUTTONS
   ========================================= */
document.querySelectorAll(".tilt-element").forEach(el => {
    el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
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
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
    });

    btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0, 0)";
    });
});

/* =========================================
   5. THEME SWITCHER
   ========================================= */
const themeDots = document.querySelectorAll(".theme-dot");
const themeNames = {
    cyan: "پالت فیروزه‌ای سایبری فعال شد",
    emerald: "پالت زمردی مدرن فعال شد",
    violet: "پالت بنفش کهکشانی فعال شد"
};

themeDots.forEach(dot => {
    dot.addEventListener("click", () => {
        const chosen = dot.dataset.setTheme;
        document.documentElement.setAttribute("data-theme", chosen);
        themeDots.forEach(d => d.classList.remove("active"));
        dot.classList.add("active");
        showToast(themeNames[chosen]);
    });
});

/* =========================================
   6. HERO DYNAMIC TYPING EFFECT
   ========================================= */
(function initTypingEffect() {
    const target = document.getElementById("typing-text");
    if (!target) return;

    const phrases = [
        "دانشجوی کاردانی کامپیوتر",
        "توسعه‌دهنده رابط کاربری وب",
        "علاقه‌مند به الگوریتم و پایتون",
        "طراح تجربه‌های دیجیتال مدرن"
    ];

    let phraseIdx = 0;
    let charIdx = phrases[0].length;
    let isDeleting = true;

    function tick() {
        const current = phrases[phraseIdx];
        if (isDeleting) {
            charIdx--;
        } else {
            charIdx++;
        }

        target.textContent = current.slice(0, charIdx);

        let delay = isDeleting ? 45 : 85;

        if (!isDeleting && charIdx === current.length) {
            delay = 2200;
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            delay = 350;
        }

        setTimeout(tick, delay);
    }

    setTimeout(tick, 2200);
})();

/* =========================================
   7. CINEMATIC SLIDER (SWIPE + PROGRESS BAR)
   ========================================= */
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const sliderContainer = document.getElementById("slider-container");
const timerBar = document.getElementById("slider-timer-bar");
const SLIDE_DURATION = 5000;
let slideInterval;

function restartProgressBar() {
    if (!timerBar) return;
    timerBar.style.transition = "none";
    timerBar.style.width = "0%";
    void timerBar.offsetWidth;
    timerBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
    timerBar.style.width = "100%";
}

function showSlide(index) {
    if (!slides.length) return;
    slideIndex = (index + slides.length) % slides.length;

    slides.forEach(s => s.classList.remove("active"));
    dots.forEach(d => d.classList.remove("active"));

    slides[slideIndex].classList.add("active");
    if (dots[slideIndex]) dots[slideIndex].classList.add("active");
    restartProgressBar();
}

function changeSlide(dir) {
    showSlide(slideIndex + dir);
    resetSliderTimer();
}

function currentSlide(idx) {
    showSlide(idx);
    resetSliderTimer();
}

function resetSliderTimer() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => showSlide(slideIndex + 1), SLIDE_DURATION);
}

if (slides.length) {
    restartProgressBar();
    resetSliderTimer();
}

if (sliderContainer) {
    sliderContainer.addEventListener("mouseenter", () => clearInterval(slideInterval));
    sliderContainer.addEventListener("mouseleave", resetSliderTimer);

    // Touch Swipe Support for Mobile / GoNative
    let touchStartX = 0;
    sliderContainer.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    sliderContainer.addEventListener("touchend", (e) => {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 45) {
            changeSlide(diff > 0 ? -1 : 1);
        }
    }, { passive: true });
}

/* =========================================
   8. LIVE TEHRAN CLOCK & COPY JSON
   ========================================= */
function updateTehranClock() {
    const clockEl = document.getElementById("live-clock");
    if (!clockEl) return;
    try {
        const now = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Tehran",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }).format(new Date());
        clockEl.textContent = now;
    } catch (_) {
        clockEl.textContent = new Date().toLocaleTimeString("en-GB");
    }
}
setInterval(updateTehranClock, 1000);
updateTehranClock();

const copyJsonBtn = document.getElementById("copy-json-btn");
if (copyJsonBtn) {
    copyJsonBtn.addEventListener("click", () => {
        const rawText = document.getElementById("json-source")?.innerText || "";
        navigator.clipboard?.writeText(rawText).then(() => {
            copyJsonBtn.textContent = "Copied!";
            showToast("اطلاعات JSON در کلیپ‌بورد کپی شد");
            setTimeout(() => { copyJsonBtn.textContent = "Copy"; }, 2000);
        });
    });
}

/* =========================================
   9. SKILL FILTER TABS & SCROLL ANIMATIONS
   ========================================= */
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;

        document.querySelectorAll(".skill-card").forEach(card => {
            if (filter === "all" || card.dataset.category === filter) {
                card.classList.remove("hidden-skill");
            } else {
                card.classList.add("hidden-skill");
            }
        });
    });
});

// Scroll Progress & Active Nav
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
            navLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        }
    });
});

// Reveal Observer (Triggers Skill Bars & Number Counters)
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");

        // Fill skill progress bars
        entry.target.querySelectorAll(".skill-bar span").forEach(bar => {
            bar.style.width = bar.dataset.width || "80%";
        });

        // Animate number counters
        entry.target.querySelectorAll(".counter").forEach(counter => {
            if (counter.dataset.animated) return;
            counter.dataset.animated = "true";
            const target = parseInt(counter.dataset.target, 10);
            const prefix = counter.dataset.prefix || "";
            const suffix = counter.dataset.suffix || "";
            let current = 0;
            const step = Math.max(1, Math.ceil(target / 35));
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

// Spotlight Card Tracking
document.querySelectorAll(".spotlight-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
});

/* =========================================
   10. PROJECT DETAILS MODAL & FORM VALIDATION
   ========================================= */
const modal = document.getElementById("project-modal");
const modalClose = document.getElementById("modal-close");

document.querySelectorAll(".project-card").forEach(card => {
    card.addEventListener("click", () => {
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

        modal.classList.add("open");
    });
});

if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
    });
}

// National Code Live Counter
const ncInput = document.getElementById("nationalcode");
const ncStatus = document.getElementById("nc-status");
if (ncInput && ncStatus) {
    ncInput.addEventListener("input", () => {
        ncInput.value = ncInput.value.replace(/\D/g, "").slice(0, 10);
        const len = ncInput.value.length;
        ncStatus.textContent = `${len} / 10`;
        ncStatus.classList.toggle("valid", len === 10);
    });
}

// Close Mobile Menu on Click
const menuToggle = document.getElementById("menu-toggle");
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        if (menuToggle) menuToggle.checked = false;
    });
});
