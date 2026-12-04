/* =========================================
   IMAGE SLIDER (WITH HOVER PAUSE & KEYBOARD)
   ========================================= */
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const sliderContainer = document.getElementById("slider-container");

function showSlide(index) {
    if (!slides.length) return;

    if (index >= slides.length) {
        slideIndex = 0;
    } else if (index < 0) {
        slideIndex = slides.length - 1;
    } else {
        slideIndex = index;
    }

    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    slides[slideIndex].classList.add("active");
    if (dots[slideIndex]) {
        dots[slideIndex].classList.add("active");
    }
}

function changeSlide(direction) {
    showSlide(slideIndex + direction);
}

function currentSlide(index) {
    showSlide(index);
}

let autoSlideTimer = setInterval(() => changeSlide(1), 4500);

if (sliderContainer) {
    sliderContainer.addEventListener("mouseenter", () => clearInterval(autoSlideTimer));
    sliderContainer.addEventListener("mouseleave", () => {
        autoSlideTimer = setInterval(() => changeSlide(1), 4500);
    });
}

document.addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("authenticated")) return;
    if (e.key === "ArrowLeft") changeSlide(1);
    if (e.key === "ArrowRight") changeSlide(-1);
});

/* =========================================
   SCROLL PROGRESS & ACTIVE NAV LINK
   ========================================= */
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
        const top = sec.offsetTop - 140;
        const height = sec.offsetHeight;
        const id = sec.getAttribute("id");

        if (scrollTop >= top && scrollTop < top + height) {
            navLinks.forEach(link => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${id}`) {
                    link.classList.add("active");
                }
            });
        }
    });
});

/* =========================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================= */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* =========================================
   MOUSE SPOTLIGHT EFFECT ON CARDS
   ========================================= */
document.querySelectorAll(".spotlight-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
    });
});

/* =========================================
   CLOSE MOBILE MENU ON LINK CLICK
   ========================================= */
const menuToggle = document.getElementById("menu-toggle");
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        if (menuToggle) menuToggle.checked = false;
    });
});
