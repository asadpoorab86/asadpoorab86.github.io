/* =========================================
   1. AUDIO SFX & TOAST NOTIFICATIONS
   ========================================= */
let soundEnabled = true;
let audioCtx = null;

function playChatSound(type = "click") {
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
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
            gain.gain.setValueAtTime(0.035, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        } else if (type === "send") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(480, now);
            osc.frequency.exponentialRampToValueAtTime(840, now + 0.09);
            gain.gain.setValueAtTime(0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.11);
        } else if (type === "receive") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(660, now);
            osc.frequency.setValueAtTime(880, now + 0.07);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.19);
        } else if (type === "connect") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.setValueAtTime(659.25, now + 0.08);
            osc.frequency.setValueAtTime(783.99, now + 0.16);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.start(now);
            osc.stop(now + 0.29);
        } else if (type === "error") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(210, now);
            osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
            gain.gain.setValueAtTime(0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
            osc.start(now);
            osc.stop(now + 0.25);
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

document.getElementById("sound-toggle-btn")?.addEventListener("click", (e) => {
    soundEnabled = !soundEnabled;
    e.currentTarget.classList.toggle("active", soundEnabled);
    if (soundEnabled) playChatSound("click");
});

/* =========================================
   2. THEME SYNC & AMBIENT PARTICLES
   ========================================= */
const themeRgbMap = {
    cyan: "56, 189, 248",
    emerald: "16, 185, 129",
    violet: "192, 132, 252",
    gold: "251, 191, 36"
};
let currentRgb = themeRgbMap.cyan;

function applyChatTheme(themeName, silent = false) {
    if (!themeRgbMap[themeName]) return;
    document.documentElement.setAttribute("data-theme", themeName);
    currentRgb = themeRgbMap[themeName];
    document.querySelectorAll(".theme-dot").forEach(d => {
        d.classList.toggle("active", d.dataset.setTheme === themeName);
    });
    try { localStorage.setItem("abolfazl_theme", themeName); } catch (_) {}
    if (!silent) playChatSound("click");
}

document.querySelectorAll(".theme-dot").forEach(dot => {
    dot.addEventListener("click", () => applyChatTheme(dot.dataset.setTheme));
});

try {
    const savedTheme = localStorage.getItem("abolfazl_theme");
    if (savedTheme && themeRgbMap[savedTheme]) applyChatTheme(savedTheme, true);
} catch (_) {}

(function initChatBgCanvas() {
    const canvas = document.getElementById("chat-bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, dots;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        dots = Array.from({ length: 38 }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.38,
            vy: (Math.random() - 0.5) * 0.38,
            r: Math.random() * 1.9 + 0.9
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
   3. USER IDENTITY, HISTORY & CONVERSATIONS
   ========================================= */
const NAME_STORAGE_KEY = "abolfazl_chat_username";
const HISTORY_STORAGE_KEY = "abolfazl_chat_histories";
const PEER_ID_SESSION_KEY = "abolfazl_chat_peer_id";

const PUBLIC_ROOM_ID = "room:general";

function generateNodeId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return `ABOL-${code}`;
}

let myNodeId = "";
try {
    myNodeId = sessionStorage.getItem(PEER_ID_SESSION_KEY) || generateNodeId();
    sessionStorage.setItem(PEER_ID_SESSION_KEY, myNodeId);
} catch (_) {
    myNodeId = generateNodeId();
}

let myDisplayName = "کاربر ابوالفضل";
try {
    const savedName = localStorage.getItem(NAME_STORAGE_KEY);
    if (savedName && savedName.trim()) myDisplayName = savedName.trim();
} catch (_) {}

const nameInput = document.getElementById("user-name-input");
if (nameInput) nameInput.value = myDisplayName;

document.getElementById("save-name-btn")?.addEventListener("click", () => {
    const val = nameInput?.value.trim();
    if (!val) {
        showToast("لطفاً یک نام نمایشی وارد کنید.");
        return;
    }
    myDisplayName = val;
    try { localStorage.setItem(NAME_STORAGE_KEY, myDisplayName); } catch (_) {}
    playChatSound("click");
    showToast(`نام نمایشی به «${myDisplayName}» تغییر یافت.`);

    // Notify connected peers of updated display name
    Object.values(activeConnections).forEach(conn => {
        if (conn && conn.open) {
            conn.send({ type: "hello", name: myDisplayName });
        }
    });
});

let chatHistories = {};
try {
    chatHistories = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "{}") || {};
} catch (_) {
    chatHistories = {};
}

if (!Array.isArray(chatHistories[PUBLIC_ROOM_ID]) || chatHistories[PUBLIC_ROOM_ID].length === 0) {
    chatHistories[PUBLIC_ROOM_ID] = [
        {
            type: "system",
            text: "به پیام‌رسان Abolfazl.chat خوش آمدید! برای چت بین دو دستگاه مختلف، شناسه نود خود را برای دوستتان بفرستید."
        }
    ];
}

function saveHistories() {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(chatHistories));
    } catch (_) {}
}

// Contacts registry
const contacts = {
    [PUBLIC_ROOM_ID]: {
        id: PUBLIC_ROOM_ID,
        name: "اتاق عمومی Abolfazl.os",
        subtitle: "همگام‌سازی زنده بین تب‌ها و تست سریع",
        avatar: "🌐",
        online: true,
        unread: 0,
        isRoom: true
    }
};

let activeChatId = PUBLIC_ROOM_ID;
const activeConnections = {}; // peerId -> DataConnection

function formatNowTime() {
    return new Date().toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function renderContactsList() {
    const listEl = document.getElementById("contacts-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    Object.values(contacts).forEach(contact => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "contact-item" + (contact.id === activeChatId ? " active" : "");

        const mainDiv = document.createElement("div");
        mainDiv.className = "contact-main";

        const iconDiv = document.createElement("div");
        iconDiv.className = "contact-icon";
        iconDiv.textContent = contact.avatar;

        const infoDiv = document.createElement("div");
        infoDiv.className = "contact-info";

        const nameSpan = document.createElement("span");
        nameSpan.className = "contact-name";
        nameSpan.textContent = contact.name;

        const prevSpan = document.createElement("span");
        prevSpan.className = "contact-preview";
        const msgs = chatHistories[contact.id] || [];
        const lastMsg = msgs[msgs.length - 1];
        prevSpan.textContent = lastMsg ? lastMsg.text : contact.subtitle;

        infoDiv.appendChild(nameSpan);
        infoDiv.appendChild(prevSpan);
        mainDiv.appendChild(iconDiv);
        mainDiv.appendChild(infoDiv);
        btn.appendChild(mainDiv);

        if (contact.unread > 0) {
            const badge = document.createElement("span");
            badge.className = "unread-badge mono";
            badge.textContent = String(contact.unread);
            btn.appendChild(badge);
        }

        btn.addEventListener("click", () => {
            switchActiveChat(contact.id);
            playChatSound("click");
        });

        listEl.appendChild(btn);
    });
}

function renderMessagesFeed() {
    const feed = document.getElementById("chat-messages");
    if (!feed) return;
    feed.innerHTML = "";

    const msgs = chatHistories[activeChatId] || [];
    msgs.forEach(item => {
        if (item.type === "system") {
            const pill = document.createElement("div");
            pill.className = "system-pill";
            pill.textContent = item.text;
            feed.appendChild(pill);
            return;
        }

        const isOutgoing = item.senderId === myNodeId;
        const row = document.createElement("div");
        row.className = `msg-row ${isOutgoing ? "outgoing" : "incoming"}`;

        const senderEl = document.createElement("span");
        senderEl.className = "msg-sender";
        senderEl.textContent = isOutgoing ? `${myDisplayName} (شما)` : (item.senderName || "کاربر");

        const bubbleEl = document.createElement("div");
        bubbleEl.className = "msg-bubble";
        bubbleEl.textContent = item.text;

        const timeEl = document.createElement("span");
        timeEl.className = "msg-time mono";
        timeEl.textContent = item.time || "";

        row.appendChild(senderEl);
        row.appendChild(bubbleEl);
        row.appendChild(timeEl);
        feed.appendChild(row);
    });

    feed.scrollTop = feed.scrollHeight;
}

function switchActiveChat(chatId) {
    if (!contacts[chatId]) return;
    activeChatId = chatId;
    contacts[chatId].unread = 0;

    const contact = contacts[chatId];
    document.getElementById("active-chat-avatar").textContent = contact.avatar;
    document.getElementById("active-chat-title").textContent = contact.name;
    document.getElementById("active-chat-subtitle").textContent = contact.isRoom
        ? contact.subtitle
        : (contact.online ? `متصل • رمزنگاری مستقیم P2P (${contact.id})` : `آفلاین (${contact.id})`);

    const disconnectBtn = document.getElementById("disconnect-peer-btn");
    if (disconnectBtn) {
        disconnectBtn.hidden = contact.isRoom || !contact.online;
    }

    hideTypingIndicator();
    renderContactsList();
    renderMessagesFeed();
}

function pushMessageToChat(chatId, messageObj) {
    if (!chatHistories[chatId]) chatHistories[chatId] = [];
    chatHistories[chatId].push(messageObj);
    if (chatHistories[chatId].length > 150) {
        chatHistories[chatId].shift();
    }
    saveHistories();

    if (chatId === activeChatId) {
        renderMessagesFeed();
    } else if (contacts[chatId] && messageObj.type !== "system") {
        contacts[chatId].unread = (contacts[chatId].unread || 0) + 1;
    }
    renderContactsList();
}

/* =========================================
   4. MULTI-TAB BROADCAST CHANNEL (INSTANT SYNC)
   ========================================= */
const roomChannel = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("abolfazl_os_chat_channel")
    : null;

if (roomChannel) {
    roomChannel.onmessage = (event) => {
        const data = event.data;
        if (!data || data.senderId === myNodeId) return;

        if (data.type === "room_msg") {
            pushMessageToChat(PUBLIC_ROOM_ID, {
                type: "msg",
                senderId: data.senderId,
                senderName: data.senderName,
                text: data.text,
                time: data.time
            });
            if (activeChatId === PUBLIC_ROOM_ID) hideTypingIndicator();
            playChatSound("receive");
        } else if (data.type === "room_typing" && activeChatId === PUBLIC_ROOM_ID) {
            showTypingIndicator(data.senderName);
        }
    };
}

/* =========================================
   5. WEBRTC P2P DIRECT MESSENGER (PEERJS)
   ========================================= */
let peerInstance = null;
const myIdEl = document.getElementById("my-peer-id");
const statusPill = document.getElementById("conn-status-pill");
const statusText = document.getElementById("conn-status-text");

if (myIdEl) myIdEl.textContent = myNodeId;

function ensurePeerContact(peerId, peerName = null) {
    if (!contacts[peerId]) {
        contacts[peerId] = {
            id: peerId,
            name: peerName || `نود ${peerId}`,
            subtitle: `گفتگوی خصوصی P2P`,
            avatar: "🔐",
            online: true,
            unread: 0,
            isRoom: false
        };
    } else if (peerName) {
        contacts[peerId].name = peerName;
    }
}

function setupDataConnection(conn) {
    const remoteId = conn.peer;
    activeConnections[remoteId] = conn;
    ensurePeerContact(remoteId);

    conn.on("open", () => {
        contacts[remoteId].online = true;
        conn.send({ type: "hello", name: myDisplayName });

        pushMessageToChat(remoteId, {
            type: "system",
            text: `اتصال رمزنگاری‌شده با ${contacts[remoteId].name} برقرار شد.`
        });
        switchActiveChat(remoteId);
        playChatSound("connect");
        showToast(`اتصال زنده با ${remoteId} برقرار شد!`);
    });

    conn.on("data", (data) => {
        if (!data || typeof data !== "object") return;

        if (data.type === "hello" && data.name) {
            ensurePeerContact(remoteId, data.name);
            if (activeChatId === remoteId) {
                document.getElementById("active-chat-title").textContent = data.name;
            }
            renderContactsList();
        } else if (data.type === "msg" && typeof data.text === "string") {
            pushMessageToChat(remoteId, {
                type: "msg",
                senderId: remoteId,
                senderName: contacts[remoteId]?.name || remoteId,
                text: data.text,
                time: data.time || formatNowTime()
            });
            if (activeChatId === remoteId) hideTypingIndicator();
            playChatSound("receive");
        } else if (data.type === "typing" && activeChatId === remoteId) {
            showTypingIndicator(contacts[remoteId]?.name || remoteId);
        }
    });

    conn.on("close", () => {
        if (contacts[remoteId]) contacts[remoteId].online = false;
        delete activeConnections[remoteId];
        pushMessageToChat(remoteId, {
            type: "system",
            text: "ارتباط کاربر مقابل قطع شد."
        });
        if (activeChatId === remoteId) switchActiveChat(remoteId);
    });
}

function connectToRemotePeer(targetIdRaw) {
    const targetId = targetIdRaw.trim().toUpperCase();
    if (!targetId) return;

    if (targetId === myNodeId) {
        playChatSound("error");
        showToast("نمی‌توانید به شناسه خودتان متصل شوید!");
        return;
    }

    if (!peerInstance || peerInstance.disconnected) {
        playChatSound("error");
        showToast("شبکه P2P هنوز آماده نیست؛ اتصال اینترنت را بررسی کنید.");
        return;
    }

    if (activeConnections[targetId] && activeConnections[targetId].open) {
        switchActiveChat(targetId);
        showToast("هم‌اکنون به این کاربر متصل هستید.");
        return;
    }

    showToast(`در حال برقراری ارتباط با ${targetId}...`);
    const conn = peerInstance.connect(targetId, { reliable: true });
    setupDataConnection(conn);
}

(function initPeerNetwork() {
    if (typeof Peer === "undefined") {
        if (statusText) statusText.textContent = "LOCAL CHANNEL MODE";
        return;
    }

    try {
        peerInstance = new Peer(myNodeId, { debug: 0 });

        peerInstance.on("open", (id) => {
            myNodeId = id;
            if (myIdEl) myIdEl.textContent = id;
            if (statusPill) statusPill.classList.add("online");
            if (statusText) statusText.textContent = "ONLINE // P2P READY";

            // Auto-connect if opened via invite link (?connect=ABOL-XXXX)
            const params = new URLSearchParams(window.location.search);
            const inviteTarget = params.get("connect");
            if (inviteTarget && inviteTarget.trim().toUpperCase() !== id) {
                const targetInput = document.getElementById("target-peer-input");
                if (targetInput) targetInput.value = inviteTarget.trim().toUpperCase();
                connectToRemotePeer(inviteTarget);
            }
        });

        peerInstance.on("connection", (conn) => {
            setupDataConnection(conn);
        });

        peerInstance.on("error", (err) => {
            playChatSound("error");
            if (err.type === "peer-unavailable") {
                showToast("کاربر مقابل آنلاین نیست یا شناسه واردشده اشتباه است.");
            } else {
                if (statusText) statusText.textContent = "LOCAL CHANNEL MODE";
                showToast("خطا در اتصال P2P؛ حالت اتاق عمومی فعال است.");
            }
        });
    } catch (_) {
        if (statusText) statusText.textContent = "LOCAL CHANNEL MODE";
    }
})();

/* =========================================
   6. UI ACTIONS: COPY, SEND, TYPING & EMOJIS
   ========================================= */
document.getElementById("copy-id-btn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(myNodeId).then(() => {
        playChatSound("click");
        showToast(`شناسه ${myNodeId} در حافظه کپی شد!`);
    });
});

document.getElementById("copy-link-btn")?.addEventListener("click", () => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?connect=${encodeURIComponent(myNodeId)}`;
    navigator.clipboard?.writeText(inviteUrl).then(() => {
        playChatSound("click");
        showToast("لینک دعوت مستقیم کپی شد! برای دوستتان بفرستید.");
    });
});

document.getElementById("connect-peer-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("target-peer-input");
    if (!input) return;
    connectToRemotePeer(input.value);
    input.value = "";
});

document.getElementById("disconnect-peer-btn")?.addEventListener("click", () => {
    const conn = activeConnections[activeChatId];
    if (conn) {
        conn.close();
        playChatSound("click");
        showToast("اتصال با کاربر قطع شد.");
    }
});

document.getElementById("clear-chat-btn")?.addEventListener("click", () => {
    chatHistories[activeChatId] = [
        { type: "system", text: "تاریخچه این گفتگو پاک شد." }
    ];
    saveHistories();
    renderMessagesFeed();
    renderContactsList();
    playChatSound("click");
});

// Typing indicator logic
let typingClearTimer = null;
let lastTypingSent = 0;

function showTypingIndicator(senderName) {
    const bar = document.getElementById("typing-indicator");
    const textEl = document.getElementById("typing-user-text");
    if (!bar || !textEl) return;

    textEl.textContent = `${senderName} در حال نوشتن است...`;
    bar.hidden = false;
    clearTimeout(typingClearTimer);
    typingClearTimer = setTimeout(hideTypingIndicator, 2200);
}

function hideTypingIndicator() {
    const bar = document.getElementById("typing-indicator");
    if (bar) bar.hidden = true;
}

const chatInput = document.getElementById("chat-input");
if (chatInput) {
    chatInput.addEventListener("input", () => {
        const now = Date.now();
        if (now - lastTypingSent < 1200) return;
        lastTypingSent = now;

        if (activeChatId === PUBLIC_ROOM_ID && roomChannel) {
            roomChannel.postMessage({
                type: "room_typing",
                senderId: myNodeId,
                senderName: myDisplayName
            });
        } else if (activeConnections[activeChatId]?.open) {
            activeConnections[activeChatId].send({ type: "typing" });
        }
    });
}

document.querySelectorAll(".emoji-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        if (!chatInput) return;
        chatInput.value += btn.dataset.emoji || "";
        chatInput.focus();
        playChatSound("click");
    });
});

document.getElementById("chat-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!chatInput) return;

    const text = chatInput.value.trim();
    if (!text) return;

    const timeStr = formatNowTime();
    const msgPayload = {
        type: "msg",
        senderId: myNodeId,
        senderName: myDisplayName,
        text,
        time: timeStr
    };

    if (activeChatId === PUBLIC_ROOM_ID) {
        pushMessageToChat(PUBLIC_ROOM_ID, msgPayload);
        if (roomChannel) {
            roomChannel.postMessage({
                type: "room_msg",
                ...msgPayload
            });
        }
        playChatSound("send");
        chatInput.value = "";
        return;
    }

    const conn = activeConnections[activeChatId];
    if (!conn || !conn.open) {
        playChatSound("error");
        showToast("کاربر مقابل متصل نیست! ابتدا شناسه را متصل کنید یا در اتاق عمومی پیام دهید.");
        return;
    }

    conn.send({
        type: "msg",
        text,
        time: timeStr
    });
    pushMessageToChat(activeChatId, msgPayload);
    playChatSound("send");
    chatInput.value = "";
});

// Initial render
switchActiveChat(PUBLIC_ROOM_ID);
