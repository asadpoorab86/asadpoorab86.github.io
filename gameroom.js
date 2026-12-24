/* =========================================
   1. AUDIO SFX ENGINE & TOASTS
   ========================================= */
let soundEnabled = true;
let audioCtx = null;

function playGameroomSound(type = "click", pitchBoost = 0) {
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
            osc.frequency.setValueAtTime(640, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === "lever") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
            gain.gain.setValueAtTime(0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.18);
        } else if (type === "tick") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(820, now);
            gain.gain.setValueAtTime(0.025, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
            osc.start(now);
            osc.stop(now + 0.03);
        } else if (type === "diamond") {
            osc.type = "sine";
            const base = 580 + pitchBoost * 55;
            osc.frequency.setValueAtTime(base, now);
            osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.14);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.start(now);
            osc.stop(now + 0.16);
        } else if (type === "win") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.09);
            osc.frequency.setValueAtTime(783.99, now + 0.18);
            osc.frequency.setValueAtTime(1046.5, now + 0.27);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.46);
        } else if (type === "lose") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(75, now + 0.3);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            osc.start(now);
            osc.stop(now + 0.33);
        }
    } catch (_) {}
}

function showToast(msg) {
    const box = document.getElementById("toast-box");
    if (!box) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = msg;
    box.appendChild(item);
    setTimeout(() => item.remove(), 3000);
}

const soundBtn = document.getElementById("sound-toggle-btn");
if (soundBtn) {
    soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundBtn.classList.toggle("active", soundEnabled);
        if (soundEnabled) playGameroomSound("click");
    });
}

/* =========================================
   2. CELEBRATION CONFETTI & COIN BURST FX
   ========================================= */
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
let fxParticles = [];

function resizeFxCanvas() {
    if (!fxCanvas) return;
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeFxCanvas);
resizeFxCanvas();

function triggerScoreBurst(intensity = 55) {
    if (!fxCanvas) return;
    const colors = ["#fbbf24", "#38bdf8", "#10b981", "#c084fc", "#f43f5e", "#fde68a"];
    const cx = fxCanvas.width / 2;
    const cy = fxCanvas.height * 0.45;

    for (let i = 0; i < intensity; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 11;
        fxParticles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 4,
            size: 5 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.25,
            life: 1
        });
    }
}

(function fxLoop() {
    if (fxCtx && fxParticles.length > 0) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let i = fxParticles.length - 1; i >= 0; i--) {
            const p = fxParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.28;
            p.vx *= 0.99;
            p.rot += p.vRot;
            p.life -= 0.015;

            if (p.life <= 0) {
                fxParticles.splice(i, 1);
                continue;
            }

            fxCtx.save();
            fxCtx.translate(p.x, p.y);
            fxCtx.rotate(p.rot);
            fxCtx.globalAlpha = p.life;
            fxCtx.fillStyle = p.color;
            fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
            fxCtx.restore();
        }
    } else if (fxCtx) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
    requestAnimationFrame(fxLoop);
})();

/* =========================================
   3. THEME & AMBIENT BACKGROUND PARTICLES
   ========================================= */
const themeRgbMap = {
    gold: "251, 191, 36",
    cyan: "56, 189, 248",
    emerald: "16, 185, 129",
    violet: "192, 132, 252"
};
let currentRgb = themeRgbMap.gold;

document.querySelectorAll(".theme-dot").forEach(dot => {
    dot.addEventListener("click", () => {
        const t = dot.dataset.setTheme;
        if (!themeRgbMap[t]) return;
        document.documentElement.setAttribute("data-theme", t);
        currentRgb = themeRgbMap[t];
        document.querySelectorAll(".theme-dot").forEach(d => d.classList.toggle("active", d === dot));
        playGameroomSound("click");
        drawFortuneWheel();
    });
});

(function initGameroomBg() {
    const canvas = document.getElementById("gameroom-bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, dots;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        dots = Array.from({ length: 42 }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 2 + 1
        }));
    }
    window.addEventListener("resize", resize);
    resize();

    function loop() {
        if (!document.hidden) {
            ctx.clearRect(0, 0, w, h);
            dots.forEach(d => {
                d.x += d.vx;
                d.y += d.vy;
                if (d.x < 0 || d.x > w) d.vx *= -1;
                if (d.y < 0 || d.y > h) d.vy *= -1;
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${currentRgb}, 0.45)`;
                ctx.fill();
            });
        }
        requestAnimationFrame(loop);
    }
    loop();
})();

/* =========================================
   4. VIRTUAL SCORE, PLAYER RANK & ENTRY CONTROLS
   ========================================= */
const SCORE_KEY = "abolfazl_gameroom_points";
let balance = 1000;
let currentEntry = 50;

try {
    const saved = parseInt(localStorage.getItem(SCORE_KEY), 10);
    if (!isNaN(saved) && saved >= 0) balance = saved;
} catch (_) {}

function updatePlayerRank(points) {
    const iconEl = document.getElementById("player-rank-icon");
    const labelEl = document.getElementById("player-rank-label");
    if (!iconEl || !labelEl) return;

    if (points >= 15000) {
        iconEl.textContent = "👑";
        labelEl.textContent = "MASTER";
    } else if (points >= 7500) {
        iconEl.textContent = "💎";
        labelEl.textContent = "PLATINUM";
    } else if (points >= 3500) {
        iconEl.textContent = "🥇";
        labelEl.textContent = "GOLD";
    } else if (points >= 1500) {
        iconEl.textContent = "🥈";
        labelEl.textContent = "SILVER";
    } else {
        iconEl.textContent = "🥉";
        labelEl.textContent = "BRONZE";
    }
}

function setEntryPoints(amount) {
    currentEntry = Math.max(10, Math.min(5000, Math.round(amount)));
    const disp = document.getElementById("current-entry-display");
    if (disp) disp.textContent = `${currentEntry.toLocaleString("en-US")} امتیاز`;

    document.querySelectorAll(".entry-chip[data-entry]").forEach(c => {
        c.classList.toggle("active", parseInt(c.dataset.entry, 10) === currentEntry);
    });
}

function updateScore(newAmount) {
    balance = Math.max(0, Math.round(newAmount));
    const el = document.getElementById("score-balance");
    if (el) el.textContent = balance.toLocaleString("en-US");
    updatePlayerRank(balance);
    try { localStorage.setItem(SCORE_KEY, String(balance)); } catch (_) {}
}
updateScore(balance);

function pushTickerWin(gameTitle, mult, winPoints) {
    const track = document.getElementById("live-ticker-track");
    if (!track) return;
    const span = document.createElement("span");
    span.innerHTML = `🔥 شما در <strong>${gameTitle}</strong> ضریب <strong>${mult}x</strong> زدید (+${winPoints.toLocaleString("en-US")} امتیاز)`;
    track.prepend(span);
}

document.getElementById("refill-score-btn")?.addEventListener("click", () => {
    if (balance >= 500) {
        showToast("امتیاز شما کافی است! هر زمان زیر ۵۰۰ امتیاز شد می‌توانید امتیاز رایگان بگیرید.");
        return;
    }
    updateScore(balance + 1000);
    playGameroomSound("win");
    triggerScoreBurst(35);
    showToast("۱,۰۰۰ امتیاز مجازی رایگان به حساب امتیاز شما اضافه شد!");
});

document.querySelectorAll(".entry-chip[data-entry]").forEach(chip => {
    chip.addEventListener("click", () => {
        setEntryPoints(parseInt(chip.dataset.entry, 10) || 50);
        playGameroomSound("click");
    });
});

document.getElementById("entry-double-btn")?.addEventListener("click", () => {
    setEntryPoints(Math.min(balance || 500, currentEntry * 2));
    playGameroomSound("click");
});

document.getElementById("entry-max-btn")?.addEventListener("click", () => {
    setEntryPoints(Math.max(10, balance));
    playGameroomSound("click");
});

function checkCanPlay() {
    if (balance < currentEntry) {
        playGameroomSound("lose");
        showToast("موجودی امتیاز کافی نیست! امتیاز هر دور را کم کنید یا دکمه «+ امتیاز» را بزنید.");
        return false;
    }
    return true;
}

/* =========================================
   5. LOBBY <-> GAME VIEW ROUTING
   ========================================= */
const lobbyView = document.getElementById("lobby-view");
const gameArena = document.getElementById("game-arena");
const panels = {
    rocket: document.getElementById("panel-rocket"),
    mines: document.getElementById("panel-mines"),
    reels: document.getElementById("panel-reels"),
    wheel: document.getElementById("panel-wheel"),
    dice: document.getElementById("panel-dice")
};

function openGame(gameKey) {
    if (!panels[gameKey]) return;
    playGameroomSound("click");
    lobbyView.hidden = true;
    gameArena.hidden = false;

    Object.keys(panels).forEach(k => {
        panels[k].hidden = (k !== gameKey);
    });

    document.querySelectorAll(".switch-pill").forEach(pill => {
        pill.classList.toggle("active", pill.dataset.openGame === gameKey);
    });

    if (gameKey === "wheel") drawFortuneWheel();
    if (gameKey === "rocket") drawRocketIdle();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-open-game]").forEach(btn => {
    btn.addEventListener("click", () => openGame(btn.dataset.openGame));
});

document.getElementById("back-to-lobby-btn")?.addEventListener("click", () => {
    playGameroomSound("click");
    gameArena.hidden = true;
    lobbyView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================
   6. GAME 1: ROCKET FLIGHT (ROCKET ENGINE)
   ========================================= */
let rocketState = "idle"; // idle | running | cashed
let rocketBet = 0;
let rocketCurrentMult = 1.0;
let rocketTargetPoint = 2.0;
let rocketStartTime = 0;
let rocketRafId = null;

function drawRocketIdle() {
    const canvas = document.getElementById("rocket-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 40; y < canvas.height; y += 50) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
}
drawRocketIdle();

function addRocketHistory(mult, won) {
    const box = document.getElementById("rocket-history");
    if (!box) return;
    const pill = document.createElement("span");
    pill.className = `hist-pill ${won ? "win" : "lose"}`;
    pill.textContent = `${mult.toFixed(2)}x`;
    box.prepend(pill);
    while (box.children.length > 6) box.lastElementChild.remove();
}

document.getElementById("rocket-action-btn")?.addEventListener("click", () => {
    const btn = document.getElementById("rocket-action-btn");
    const multEl = document.getElementById("rocket-mult-display");
    const statusEl = document.getElementById("rocket-status-text");
    const canvas = document.getElementById("rocket-canvas");
    const ctx = canvas.getContext("2d");

    // CASH OUT ACTION
    if (rocketState === "running") {
        rocketState = "cashed";
        const winPoints = Math.round(rocketBet * rocketCurrentMult);
        updateScore(balance + winPoints);
        playGameroomSound("win");
        triggerScoreBurst(65);
        multEl.classList.add("cashed");
        statusEl.textContent = `ثبت موفق امتیاز در ${rocketCurrentMult.toFixed(2)}x! (+${winPoints} امتیاز)`;
        btn.disabled = true;
        btn.classList.remove("cashout-mode");
        btn.innerHTML = `<span>منتظر پایان پرواز...</span>`;
        pushTickerWin("پرواز موشکی", rocketCurrentMult.toFixed(2), winPoints);
        showToast(`عالی! در ضریب ${rocketCurrentMult.toFixed(2)}x امتیاز را ثبت کردید (+${winPoints} امتیاز)`);
        return;
    }

    // START FLIGHT ACTION
    if (rocketState !== "idle" || !checkCanPlay()) return;
    rocketBet = currentEntry;
    updateScore(balance - rocketBet);

    const r = Math.random();
    rocketTargetPoint = r < 0.06 ? 1.02 : Math.min(50, +(0.96 / (1 - r)).toFixed(2));
    rocketCurrentMult = 1.0;
    rocketState = "running";
    rocketStartTime = performance.now();

    multEl.className = "rocket-mult mono";
    multEl.textContent = "1.00x";
    statusEl.textContent = "در حال اوج‌گیری... قبل از سقوط موشک امتیاز را ثبت کنید!";
    btn.classList.add("cashout-mode");
    playGameroomSound("lever");

    let lastTick = 0;

    function step(now) {
        const elapsed = (now - rocketStartTime) / 1000;
        rocketCurrentMult = +(1 + Math.pow(elapsed, 1.65) * 0.36).toFixed(2);

        if (rocketCurrentMult >= rocketTargetPoint) {
            // ROCKETED!
            const wasCashed = (rocketState === "cashed");
            rocketState = "idle";
            btn.disabled = false;
            btn.classList.remove("cashout-mode");
            btn.innerHTML = `<span>🚀 شروع پرواز مجدد</span>`;

            multEl.textContent = `${rocketTargetPoint.toFixed(2)}x`;
            if (!wasCashed) {
                multEl.classList.add("rocketed");
                statusEl.textContent = `بوم! موشک در ضریب ${rocketTargetPoint.toFixed(2)}x منفجر شد`;
                playGameroomSound("lose");
            } else {
                statusEl.textContent = `موشک در ${rocketTargetPoint.toFixed(2)}x منفجر شد (شما قبلاً امتیاز را ثبت کردید!)`;
            }
            addRocketHistory(rocketTargetPoint, wasCashed);
            return;
        }

        multEl.textContent = `${rocketCurrentMult.toFixed(2)}x`;
        if (rocketState === "running") {
            const livePoints = Math.round(rocketBet * rocketCurrentMult);
            btn.innerHTML = `<span>⭐ ثبت امتیاز (+${livePoints} امتیاز)</span>`;
        }

        if (Math.floor(rocketCurrentMult * 4) > lastTick) {
            lastTick = Math.floor(rocketCurrentMult * 4);
            playGameroomSound("tick");
        }

        // Draw Trajectory Curve
        drawRocketIdle();
        const progress = Math.min(1, elapsed / 7);
        const endX = 45 + progress * (canvas.width - 100);
        const endY = canvas.height - 35 - Math.pow(progress, 1.45) * (canvas.height - 85);

        ctx.beginPath();
        ctx.moveTo(45, canvas.height - 35);
        ctx.quadraticCurveTo(45 + (endX - 45) * 0.55, canvas.height - 35, endX, endY);
        ctx.strokeStyle = rocketState === "cashed" ? "#10b981" : `rgb(${currentRgb})`;
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.font = "26px serif";
        ctx.fillText("🚀", endX - 12, endY + 8);

        rocketRafId = requestAnimationFrame(step);
    }

    if (rocketRafId) cancelAnimationFrame(rocketRafId);
    rocketRafId = requestAnimationFrame(step);
});

/* =========================================
   7. GAME 2: DIAMOND MINES (5x5)
   ========================================= */
let selectedMineCount = 3;
let minesActive = false;
let minesBet = 0;
let minePositions = new Set();
let revealedSafeCount = 0;
let minesCurrentMult = 1.0;

document.querySelectorAll(".mine-opt").forEach(btn => {
    btn.addEventListener("click", () => {
        if (minesActive) return;
        document.querySelectorAll(".mine-opt").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedMineCount = parseInt(btn.dataset.mines, 10) || 3;
        playGameroomSound("click");
    });
});

function calculateMinesMultiplier(safeRevealed, bombs) {
    let prob = 1;
    for (let i = 0; i < safeRevealed; i++) {
        prob *= (25 - bombs - i) / (25 - i);
    }
    return Math.max(1.08, +(0.96 / prob).toFixed(2));
}

function buildMinesBoard() {
    const grid = document.getElementById("mines-grid");
    if (!grid) return;
    grid.innerHTML = "";

    for (let i = 0; i < 25; i++) {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "mine-tile";
        tile.dataset.idx = String(i);
        tile.addEventListener("click", () => handleMineTileClick(i, tile));
        grid.appendChild(tile);
    }
}
buildMinesBoard();

function revealAllMines(hitIndex = -1) {
    document.querySelectorAll(".mine-tile").forEach((tile, idx) => {
        if (tile.classList.contains("revealed")) return;
        tile.classList.add("revealed", "dim");
        if (minePositions.has(idx)) {
            tile.classList.add("bomb");
            tile.textContent = "💣";
        } else {
            tile.textContent = "💎";
        }
    });
}

function finishMinesCashout() {
    if (!minesActive || revealedSafeCount === 0) return;
    minesActive = false;
    const winPoints = Math.round(minesBet * minesCurrentMult);
    updateScore(balance + winPoints);
    playGameroomSound("win");
    triggerScoreBurst(65);
    revealAllMines();

    const mainBtn = document.getElementById("mines-main-btn");
    const msgEl = document.getElementById("mines-status-msg");
    mainBtn.classList.remove("cashout-mode");
    mainBtn.innerHTML = `<span>💎 شروع بازی جدید</span>`;
    msgEl.textContent = `امتیاز ثبت شد! +${winPoints} امتیاز (${minesCurrentMult}x)`;
    pushTickerWin("مین‌روب الماس", minesCurrentMult.toFixed(2), winPoints);
    showToast(`تبریک! ${winPoints} امتیاز از مین‌روب گرفتید`);
}

function handleMineTileClick(idx, tile) {
    if (!minesActive || tile.classList.contains("revealed")) return;

    tile.classList.add("revealed");
    const mainBtn = document.getElementById("mines-main-btn");
    const msgEl = document.getElementById("mines-status-msg");

    if (minePositions.has(idx)) {
        // HIT BOMB
        minesActive = false;
        tile.classList.add("bomb");
        tile.textContent = "💥";
        playGameroomSound("lose");
        revealAllMines(idx);
        mainBtn.classList.remove("cashout-mode");
        mainBtn.innerHTML = `<span>💎 تلاش مجدد</span>`;
        msgEl.textContent = "بمب منفجر شد! شانس بعدی";
        return;
    }

    // FOUND DIAMOND
    tile.classList.add("diamond");
    tile.textContent = "💎";
    revealedSafeCount++;
    minesCurrentMult = calculateMinesMultiplier(revealedSafeCount, selectedMineCount);
    const livePoints = Math.round(minesBet * minesCurrentMult);

    playGameroomSound("diamond", revealedSafeCount);
    document.getElementById("mines-mult-display").textContent = `${minesCurrentMult.toFixed(2)}x`;
    document.getElementById("mines-score-display").textContent = `${livePoints} امتیاز`;
    msgEl.textContent = `${revealedSafeCount} الماس پیدا شد!`;

    mainBtn.classList.add("cashout-mode");
    mainBtn.innerHTML = `<span>⭐ ثبت امتیاز (+${livePoints} امتیاز)</span>`;

    if (revealedSafeCount >= 25 - selectedMineCount) {
        finishMinesCashout();
    }
}

document.getElementById("mines-main-btn")?.addEventListener("click", () => {
    if (minesActive) {
        if (revealedSafeCount === 0) {
            showToast("حداقل یک خانه را باز کنید!");
            return;
        }
        finishMinesCashout();
        return;
    }

    if (!checkCanPlay()) return;
    minesBet = currentEntry;
    updateScore(balance - minesBet);

    minePositions.clear();
    while (minePositions.size < selectedMineCount) {
        minePositions.add(Math.floor(Math.random() * 25));
    }

    revealedSafeCount = 0;
    minesCurrentMult = 1.0;
    minesActive = true;
    buildMinesBoard();

    document.getElementById("mines-mult-display").textContent = "1.00x";
    document.getElementById("mines-score-display").textContent = "0";
    document.getElementById("mines-status-msg").textContent = "روی خانه‌های مشکوک کلیک کنید...";

    const mainBtn = document.getElementById("mines-main-btn");
    mainBtn.classList.remove("cashout-mode");
    mainBtn.innerHTML = `<span>در انتظار انتخاب خانه...</span>`;
    playGameroomSound("click");
});

/* =========================================
   8. GAME 3: REEL MACHINE + PULL LEVER
   ========================================= */
const reelSymbols = ["⭐", "💎", "👑", "⚡", "🍒"];
const reelMultipliers = { "⭐": 25, "💎": 15, "👑": 10, "⚡": 5, "🍒": 3 };
let reelSpinning = false;

function triggerReelSpin() {
    if (reelSpinning || !checkCanPlay()) return;
    reelSpinning = true;

    const entryPoints = currentEntry;
    updateScore(balance - entryPoints);

    const lever = document.getElementById("reel-lever");
    const spinBtn = document.getElementById("spin-reels-btn");
    const stage = document.getElementById("reels-stage");
    const msgEl = document.getElementById("reel-result-msg");
    const reelEls = [
        document.getElementById("reel-0"),
        document.getElementById("reel-1"),
        document.getElementById("reel-2")
    ];

    if (lever) {
        lever.classList.add("pulled");
        setTimeout(() => lever.classList.remove("pulled"), 420);
    }
    playGameroomSound("lever");

    spinBtn.disabled = true;
    stage.classList.add("spinning");
    msgEl.textContent = "در حال چرخش...";

    const finalResults = [
        reelSymbols[Math.floor(Math.random() * reelSymbols.length)],
        reelSymbols[Math.floor(Math.random() * reelSymbols.length)],
        reelSymbols[Math.floor(Math.random() * reelSymbols.length)]
    ];

    const timers = reelEls.map((el, idx) => {
        return setInterval(() => {
            el.textContent = reelSymbols[Math.floor(Math.random() * reelSymbols.length)];
            if (idx === 0) playGameroomSound("tick");
        }, 75);
    });

    [900, 1350, 1800].forEach((stopTime, idx) => {
        setTimeout(() => {
            clearInterval(timers[idx]);
            reelEls[idx].textContent = finalResults[idx];
            playGameroomSound("click");

            if (idx === 2) {
                stage.classList.remove("spinning");
                spinBtn.disabled = false;
                reelSpinning = false;

                const [a, b, c] = finalResults;
                if (a === b && b === c) {
                    const mult = reelMultipliers[a] || 5;
                    const win = entryPoints * mult;
                    updateScore(balance + win);
                    playGameroomSound("win");
                    triggerScoreBurst(80);
                    msgEl.textContent = `جایزه ویژه! +${win} امتیاز (${mult}x)`;
                    pushTickerWin("دستگاه شانس", mult, win);
                    showToast(`جایزه ویژه فوق‌العاده! ${win} امتیاز برنده شدید!`);
                } else if (a === b || b === c || a === c) {
                    const win = Math.round(entryPoints * 1.5);
                    updateScore(balance + win);
                    playGameroomSound("win");
                    triggerScoreBurst(30);
                    msgEl.textContent = `برد جفت! +${win} امتیاز (1.5x)`;
                } else {
                    playGameroomSound("lose");
                    msgEl.textContent = "شانس بعدی! دوباره اهرم را بکشید";
                }
            }
        }, stopTime);
    });
}

document.getElementById("spin-reels-btn")?.addEventListener("click", triggerReelSpin);
document.getElementById("reel-lever")?.addEventListener("click", triggerReelSpin);

/* =========================================
   9. GAME 4: WHEEL OF FORTUNE
   ========================================= */
const wheelSegments = [
    { label: "10x", mult: 10, color: "#f59e0b" },
    { label: "0x", mult: 0, color: "#1e293b" },
    { label: "2x", mult: 2, color: "#0284c7" },
    { label: "0.5x", mult: 0.5, color: "#334155" },
    { label: "5x", mult: 5, color: "#10b981" },
    { label: "0x", mult: 0, color: "#0f172a" },
    { label: "3x", mult: 3, color: "#8b5cf6" },
    { label: "1.5x", mult: 1.5, color: "#2563eb" }
];

let wheelAngle = 0;
let wheelSpinning = false;

function drawFortuneWheel() {
    const canvas = document.getElementById("wheel-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 8;
    const slice = (Math.PI * 2) / wheelSegments.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    wheelSegments.forEach((seg, i) => {
        const start = wheelAngle + i * slice;
        const end = start + slice;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, start, end);
        ctx.closePath();
        ctx.fillStyle = seg.color;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + slice / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px JetBrains Mono, monospace";
        ctx.fillText(seg.label, r - 24, 6);
        ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#030612";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();
}
drawFortuneWheel();

document.getElementById("spin-wheel-btn")?.addEventListener("click", () => {
    if (wheelSpinning || !checkCanPlay()) return;
    wheelSpinning = true;

    const entryPoints = currentEntry;
    updateScore(balance - entryPoints);
    const btn = document.getElementById("spin-wheel-btn");
    const msgEl = document.getElementById("wheel-result-msg");
    btn.disabled = true;
    msgEl.textContent = "گردونه در حال چرخش است...";

    const extraSpins = (5 + Math.random() * 4) * Math.PI * 2;
    const startAngle = wheelAngle;
    const targetAngle = startAngle + extraSpins;
    const duration = 3400;
    const startTime = performance.now();
    let lastTickStep = 0;

    function animateWheel(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const easeOut = 1 - Math.pow(1 - t, 3.2);

        wheelAngle = startAngle + (targetAngle - startAngle) * easeOut;
        drawFortuneWheel();

        const step = Math.floor(wheelAngle / (Math.PI / 4));
        if (step !== lastTickStep) {
            lastTickStep = step;
            playGameroomSound("tick");
        }

        if (t < 1) {
            requestAnimationFrame(animateWheel);
        } else {
            wheelSpinning = false;
            btn.disabled = false;

            const pointerAngle = (Math.PI * 1.5 - (wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
            const slice = (Math.PI * 2) / wheelSegments.length;
            const winIdx = Math.floor(pointerAngle / slice) % wheelSegments.length;
            const wonSeg = wheelSegments[winIdx];

            if (wonSeg.mult > 0) {
                const winAmount = Math.round(entryPoints * wonSeg.mult);
                updateScore(balance + winAmount);
                playGameroomSound("win");
                if (wonSeg.mult >= 2) triggerScoreBurst(65);
                msgEl.textContent = `برنده شدید! ضریب ${wonSeg.label} (+${winAmount} امتیاز)`;
                if (wonSeg.mult >= 3) pushTickerWin("گردونه شانس", wonSeg.mult, winAmount);
                showToast(`گردونه امتیاز روی ${wonSeg.label} ایستاد! +${winAmount} امتیاز`);
            } else {
                playGameroomSound("lose");
                msgEl.textContent = "روی 0x ایستاد! دوباره بچرخانید";
            }
        }
    }
    requestAnimationFrame(animateWheel);
});

/* =========================================
   10. GAME 5: CYBER DICE HI-LO
   ========================================= */
let currentDice = 6;
let diceRolling = false;

function updateDiceOdds() {
    const lowCount = currentDice - 1;
    const highCount = 12 - currentDice;

    const lowBtn = document.getElementById("dice-low-btn");
    const highBtn = document.getElementById("dice-high-btn");
    const lowMultEl = document.getElementById("low-multiplier");
    const highMultEl = document.getElementById("high-multiplier");
    const lowMaxEl = document.getElementById("low-range-max");
    const highMinEl = document.getElementById("high-range-min");

    if (lowCount <= 0) {
        lowBtn.disabled = true;
        lowMaxEl.parentElement.style.display = "none";
        lowMultEl.textContent = "غیرممکن (0%)";
    } else {
        lowBtn.disabled = false;
        lowMaxEl.parentElement.style.display = ""; lowMaxEl.textContent = String(currentDice - 1);
        const mult = Math.max(1.15, +(11.4 / lowCount).toFixed(2));
        lowMultEl.textContent = `ضریب: ${mult}x`;
        lowBtn.dataset.mult = String(mult);
    }

    if (highCount <= 0) {
        highBtn.disabled = true;
        highMinEl.parentElement.style.display = "none";
        highMultEl.textContent = "غیرممکن (0%)";
    } else {
        highBtn.disabled = false;
        highMinEl.parentElement.style.display = ""; highMinEl.textContent = String(currentDice + 1);
        const mult = Math.max(1.15, +(11.4 / highCount).toFixed(2));
        highMultEl.textContent = `ضریب: ${mult}x`;
        highBtn.dataset.mult = String(mult);
    }
}
updateDiceOdds();

function playDiceRound(direction) {
    if (diceRolling || !checkCanPlay()) return;
    const btn = direction === "low" ? document.getElementById("dice-low-btn") : document.getElementById("dice-high-btn");
    const mult = parseFloat(btn.dataset.mult || "1.5");

    diceRolling = true;
    const entryPoints = currentEntry;
    updateScore(balance - entryPoints);

    const cube = document.getElementById("dice-cube");
    const numEl = document.getElementById("dice-current-num");
    const msgEl = document.getElementById("dice-result-msg");

    cube.classList.add("roll-anim");
    playGameroomSound("tick");

    setTimeout(() => {
        const nextDice = Math.floor(Math.random() * 12) + 1;
        const won = direction === "low" ? nextDice < currentDice : nextDice > currentDice;

        currentDice = nextDice;
        numEl.textContent = String(currentDice);
        cube.classList.remove("roll-anim");
        diceRolling = false;
        updateDiceOdds();

        if (won) {
            const winAmount = Math.round(entryPoints * mult);
            updateScore(balance + winAmount);
            playGameroomSound("win");
            triggerScoreBurst(45);
            msgEl.textContent = `درست حدس زدید! عدد ${nextDice} آمد (+${winAmount} امتیاز)`;
            showToast(`پیش‌بینی درست! +${winAmount} امتیاز برنده شدید`);
        } else {
            playGameroomSound("lose");
            msgEl.textContent = `عدد ${nextDice} آمد! پیش‌بینی ناموفق بود`;
        }
    }, 380);
}

document.getElementById("dice-low-btn")?.addEventListener("click", () => playDiceRound("low"));
document.getElementById("dice-high-btn")?.addEventListener("click", () => playDiceRound("high"));
