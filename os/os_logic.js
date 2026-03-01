// ============================================
// os_logic.js — DevOS Window Manager
// Genie Effect + Taskbar Preview + Window Mgmt
// ============================================

let zIndex = 10;
const windowStates = {};
const minimizedWindows = {};

// ============================================
//  GENIE TARGET — find the taskbar icon center
// ============================================
function getGenieTarget(id) {
    const icon = document.querySelector(`.taskbar-icon[data-window="${id}"]`);
    if (!icon) return { x: window.innerWidth / 2, y: window.innerHeight };
    const r = icon.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// ============================================
//  GENIE MINIMIZE — window shrinks into icon
// ============================================
function minimizeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    win.classList.remove('focused');

    const winRect = win.getBoundingClientRect();
    const target = getGenieTarget(id);

    // Offset from window center to taskbar icon center
    const dx = target.x - (winRect.left + winRect.width / 2);
    const dy = target.y - (winRect.top + winRect.height / 2);

    // Web Animations API — translate FIRST then scale (translate is in screen coords)
    const anim = win.animate([
        {
            transform: 'translate(0, 0) scale(1, 1)',
            opacity: 1,
            offset: 0
        },
        {
            transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(0.6, 0.55)`,
            opacity: 0.9,
            offset: 0.35
        },
        {
            transform: `translate(${dx * 0.75}px, ${dy * 0.75}px) scale(0.25, 0.18)`,
            opacity: 0.5,
            offset: 0.7
        },
        {
            transform: `translate(${dx}px, ${dy}px) scale(0.04, 0.02)`,
            opacity: 0,
            offset: 1
        }
    ], {
        duration: 420,
        easing: 'cubic-bezier(0.4, 0, 0.7, 0.2)',
        fill: 'forwards'
    });

    anim.onfinish = () => {
        anim.cancel();
        win.style.display = 'none';
        windowStates[id] = true;
        minimizedWindows[id] = true;
        updateTaskbarState();
    };
}

// ============================================
//  GENIE RESTORE — window emerges from icon
// ============================================
function restoreWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    // Make visible first so we can calculate position
    win.style.display = '';
    win.classList.remove('hidden');

    const winRect = win.getBoundingClientRect();
    const target = getGenieTarget(id);

    const dx = target.x - (winRect.left + winRect.width / 2);
    const dy = target.y - (winRect.top + winRect.height / 2);

    zIndex++;
    win.style.zIndex = zIndex;

    document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
    win.classList.add('focused');

    const anim = win.animate([
        {
            transform: `translate(${dx}px, ${dy}px) scale(0.04, 0.02)`,
            opacity: 0,
            offset: 0
        },
        {
            transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) scale(0.5, 0.45)`,
            opacity: 0.7,
            offset: 0.4
        },
        {
            transform: `translate(${dx * 0.1}px, ${dy * 0.1}px) scale(0.9, 0.92)`,
            opacity: 0.95,
            offset: 0.75
        },
        {
            transform: 'translate(0, 0) scale(1, 1)',
            opacity: 1,
            offset: 1
        }
    ], {
        duration: 400,
        easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
        fill: 'forwards'
    });

    anim.onfinish = () => {
        anim.cancel();
        win.style.transform = '';
    };

    minimizedWindows[id] = false;
    windowStates[id] = true;
    updateTaskbarState();
}

// ============================================
//  CLOSE WINDOW — exact reverse of open animation
// ============================================
function closeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    win.classList.remove('focused');

    const winRect = win.getBoundingClientRect();
    const target = getGenieTarget(id);

    const dx = target.x - (winRect.left + winRect.width / 2);
    const dy = target.y - (winRect.top + winRect.height / 2);

    // Exact reverse of the open animation keyframes:
    // Open:  tiny(0%) → 0.55(40%) → 1.02 bounce(85%) → 1.0(100%)
    // Close: 1.0(0%) → 1.02 expand(15%) → 0.55(60%) → tiny(100%)
    const anim = win.animate([
        {
            transform: 'translate(0, 0) scale(1, 1)',
            opacity: 1,
            offset: 0
        },
        {
            transform: 'translate(0, 0) scale(1.02, 1.01)',
            opacity: 1,
            offset: 0.15
        },
        {
            transform: `translate(${dx * 0.7}px, ${dy * 0.7}px) scale(0.55, 0.5)`,
            opacity: 0.7,
            offset: 0.6
        },
        {
            transform: `translate(${dx}px, ${dy}px) scale(0.04, 0.02)`,
            opacity: 0,
            offset: 1
        }
    ], {
        duration: 380,
        easing: 'cubic-bezier(0.4, 0, 0.7, 0.2)',
        fill: 'forwards'
    });

    anim.onfinish = () => {
        anim.cancel();
        win.classList.add('hidden');
        win.style.display = '';

        // Reset maximize
        if (win.dataset.maximized === 'true') {
            win.style.top = win.dataset.restoreTop;
            win.style.left = win.dataset.restoreLeft;
            win.style.width = win.dataset.restoreWidth;
            win.style.height = win.dataset.restoreHeight;
            win.style.borderRadius = '10px';
            win.dataset.maximized = 'false';
        }

        windowStates[id] = false;
        minimizedWindows[id] = false;
        updateTaskbarState();
    };
}

// ============================================
//  OPEN WINDOW
// ============================================
function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    if (minimizedWindows[id]) { restoreWindow(id); return; }

    win.classList.remove('hidden');
    win.style.display = '';
    zIndex++;
    win.style.zIndex = zIndex;

    // Open animation — emerge from icon
    const winRect = win.getBoundingClientRect();
    const target = getGenieTarget(id);
    const dx = target.x - (winRect.left + winRect.width / 2);
    const dy = target.y - (winRect.top + winRect.height / 2);

    const anim = win.animate([
        {
            transform: `translate(${dx}px, ${dy}px) scale(0.04, 0.02)`,
            opacity: 0,
            offset: 0
        },
        {
            transform: `translate(${dx * 0.3}px, ${dy * 0.3}px) scale(0.55, 0.5)`,
            opacity: 0.7,
            offset: 0.4
        },
        {
            transform: 'translate(0, 0) scale(1.02, 1.01)',
            opacity: 1,
            offset: 0.85
        },
        {
            transform: 'translate(0, 0) scale(1, 1)',
            opacity: 1,
            offset: 1
        }
    ], {
        duration: 380,
        easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
        fill: 'forwards'
    });

    anim.onfinish = () => {
        anim.cancel();
        win.style.transform = '';
    };

    document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
    win.classList.add('focused');
    document.getElementById('start-menu').classList.add('hidden');

    windowStates[id] = true;
    minimizedWindows[id] = false;
    updateTaskbarState();
}

// ============================================
//  MAXIMIZE
// ============================================
function maximizeWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;

    if (win.dataset.maximized === 'true') {
        win.style.transition = 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)';
        win.style.top = win.dataset.restoreTop;
        win.style.left = win.dataset.restoreLeft;
        win.style.width = win.dataset.restoreWidth;
        win.style.height = win.dataset.restoreHeight;
        win.style.borderRadius = '10px';
        win.dataset.maximized = 'false';
        setTimeout(() => { win.style.transition = ''; }, 300);
    } else {
        win.dataset.restoreTop = win.style.top;
        win.dataset.restoreLeft = win.style.left;
        win.dataset.restoreWidth = win.style.width;
        win.dataset.restoreHeight = win.style.height;

        win.style.transition = 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)';
        win.style.top = '0px';
        win.style.left = '0px';
        win.style.width = '100vw';
        win.style.height = 'calc(100vh - 52px)';
        win.style.borderRadius = '0';
        win.dataset.maximized = 'true';
        setTimeout(() => { win.style.transition = ''; }, 300);
    }

    zIndex++;
    win.style.zIndex = zIndex;
}

function toggleStartMenu() {
    document.getElementById('start-menu').classList.toggle('hidden');
}

// ============================================
//  TASKBAR STATE
// ============================================
function updateTaskbarState() {
    document.querySelectorAll('.taskbar-icon[data-window]').forEach(icon => {
        const winId = icon.dataset.window;
        if (windowStates[winId]) {
            icon.classList.add('active');
            icon.classList.toggle('minimized', !!minimizedWindows[winId]);
        } else {
            icon.classList.remove('active', 'minimized');
        }
    });
}

function taskbarToggle(id) {
    const win = document.getElementById(id);
    if (!win) return;

    if (minimizedWindows[id]) {
        restoreWindow(id);
    } else if (windowStates[id] && win.classList.contains('focused')) {
        minimizeWindow(id);
    } else if (windowStates[id]) {
        zIndex++;
        win.style.zIndex = zIndex;
        document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
        win.classList.add('focused');
    } else {
        openWindow(id);
    }
}

// ============================================
//  DRAGGABLE
// ============================================
let isDragging = false;
let currentWindow = null;
let offset = [0, 0];

document.addEventListener('mousedown', (e) => {
    const titleBar = e.target.closest('.title-bar');
    if (titleBar) {
        const parentWin = titleBar.parentElement;
        if (parentWin.dataset.maximized === 'true') return;
        if (e.target.closest('.win-btn')) return;

        isDragging = true;
        currentWindow = parentWin;
        zIndex++;
        currentWindow.style.zIndex = zIndex;

        document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
        currentWindow.classList.add('focused');

        const rect = currentWindow.getBoundingClientRect();
        offset = [rect.left - e.clientX, rect.top - e.clientY];
        e.preventDefault();
    }
});

document.addEventListener('mouseup', () => { isDragging = false; currentWindow = null; });

document.addEventListener('mousemove', (e) => {
    if (isDragging && currentWindow) {
        currentWindow.style.left = (e.clientX + offset[0]) + 'px';
        currentWindow.style.top = Math.max(0, e.clientY + offset[1]) + 'px';
    }
});

// Focus on click
document.addEventListener('mousedown', (e) => {
    const win = e.target.closest('.window');
    if (win && !win.classList.contains('hidden') && win.style.display !== 'none') {
        zIndex++;
        win.style.zIndex = zIndex;
        document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
        win.classList.add('focused');
    }
});

// ============================================
//  BROWSER
// ============================================
function openBrowser(url) {
    if (url.startsWith('http')) {
        window.open(url, '_blank');
    } else {
        document.getElementById('browser-frame').src = url;
        document.getElementById('browser-url').value = url;
        openWindow('window-browser');
    }
}

// ============================================
//  CLOCK
// ============================================
function updateClock() {
    const now = new Date();
    const el = document.getElementById('clock');
    if (el) el.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const d = document.getElementById('tray-date');
    if (d) d.innerText = now.toLocaleDateString([], { month: 'short', day: 'numeric' });
}
setInterval(updateClock, 1000);
updateClock();

// ============================================
//  EASTER EGG
// ============================================
let keySeq = [];
const secretCode = ['s', 'u', 'd', 'o', ' ', 'r', 'm', ' ', '-', 'r', 'f', ' ', '/'];
document.addEventListener('keydown', (e) => {
    keySeq.push(e.key);
    if (keySeq.length > secretCode.length) keySeq.shift();
    if (JSON.stringify(keySeq) === JSON.stringify(secretCode)) triggerEasterEgg();
});
function triggerEasterEgg() {
    document.getElementById('glitch-overlay').style.display = 'flex';
    setTimeout(() => location.reload(), 2500);
}

// ============================================
//  CLOSE START MENU ON OUTSIDE CLICK
// ============================================
document.addEventListener('click', (e) => {
    const sm = document.getElementById('start-menu');
    if (!e.target.closest('.start-btn') && !e.target.closest('#start-menu') && !sm.classList.contains('hidden')) {
        sm.classList.add('hidden');
    }
});

// ============================================
//  TASKBAR HOVER PREVIEW (live mini window)
// ============================================
let previewTimeout = null;

document.querySelectorAll('.taskbar-icon[data-window]').forEach(icon => {
    icon.addEventListener('mouseenter', () => {
        const winId = icon.dataset.window;
        if (!windowStates[winId]) return;
        previewTimeout = setTimeout(() => showTaskbarPreview(winId, icon), 350);
    });
    icon.addEventListener('mouseleave', () => {
        clearTimeout(previewTimeout);
        hideTaskbarPreview();
    });
});

function showTaskbarPreview(winId, iconEl) {
    hideTaskbarPreview();
    const win = document.getElementById(winId);
    if (!win) return;

    const preview = document.createElement('div');
    preview.className = 'taskbar-preview';
    preview.id = 'taskbar-preview-popup';

    // Get window title
    const titleEl = win.querySelector('.window-title');
    const title = titleEl ? titleEl.textContent.trim() : winId;

    // Build the preview thumbnail
    const previewContent = document.createElement('div');
    previewContent.className = 'preview-clone-wrap';

    const hasIframe = win.querySelector('iframe');

    if (hasIframe) {
        // For the browser window: build a nice mini browser replica
        previewContent.innerHTML = `
            <div style="
                width: 240px; height: 150px;
                background: #0c0e14;
                border-radius: 0 0 6px 6px;
                overflow: hidden;
                position: relative;
            ">
                <div style="
                    height: 22px;
                    background: rgba(0,0,0,0.4);
                    display: flex;
                    align-items: center;
                    padding: 0 8px;
                    gap: 4px;
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                ">
                    <span style="width:5px;height:5px;border-radius:50%;background:#ff5f56;"></span>
                    <span style="width:5px;height:5px;border-radius:50%;background:#ffbd2e;"></span>
                    <span style="width:5px;height:5px;border-radius:50%;background:#27c93f;"></span>
                    <span style="
                        flex:1; margin-left:6px;
                        height:12px; border-radius:3px;
                        background: rgba(255,255,255,0.06);
                        font-size:6px; color:rgba(255,255,255,0.25);
                        display:flex; align-items:center; padding:0 4px;
                        font-family:'JetBrains Mono',monospace;
                    ">devos://portfolio</span>
                </div>
                <div style="padding: 10px 12px;">
                    <div style="width:45%;height:6px;border-radius:2px;background:rgba(61,174,233,0.2);margin-bottom:6px;"></div>
                    <div style="width:70%;height:4px;border-radius:2px;background:rgba(255,255,255,0.06);margin-bottom:4px;"></div>
                    <div style="width:55%;height:4px;border-radius:2px;background:rgba(255,255,255,0.04);margin-bottom:4px;"></div>
                    <div style="width:62%;height:4px;border-radius:2px;background:rgba(255,255,255,0.04);margin-bottom:8px;"></div>
                    <div style="display:flex;gap:5px;">
                        <div style="flex:1;height:28px;border-radius:4px;background:rgba(61,174,233,0.06);border:1px solid rgba(61,174,233,0.1);"></div>
                        <div style="flex:1;height:28px;border-radius:4px;background:rgba(123,104,238,0.06);border:1px solid rgba(123,104,238,0.1);"></div>
                    </div>
                </div>
            </div>
        `;
    } else {
        // For terminal/projects: clone the real DOM content (works great)
        const clone = win.cloneNode(true);
        clone.removeAttribute('id');
        clone.classList.remove('hidden', 'focused');
        clone.style.cssText = `
            position: absolute; top: 0; left: 0;
            width: ${win.offsetWidth}px;
            height: ${win.offsetHeight}px;
            pointer-events: none;
            display: flex !important;
            opacity: 1 !important;
            transform: none !important;
        `;

        const maxW = 240;
        const maxH = 160;
        const scaleX = maxW / Math.max(win.offsetWidth, 1);
        const scaleY = maxH / Math.max(win.offsetHeight, 1);
        const scale = Math.min(scaleX, scaleY);

        previewContent.style.cssText = `
            width: ${win.offsetWidth * scale}px;
            height: ${win.offsetHeight * scale}px;
            overflow: hidden;
            position: relative;
            border-radius: 0 0 6px 6px;
        `;

        const innerWrap = document.createElement('div');
        innerWrap.style.cssText = `
            transform: scale(${scale});
            transform-origin: top left;
            width: ${win.offsetWidth}px;
            height: ${win.offsetHeight}px;
        `;
        innerWrap.appendChild(clone);
        previewContent.appendChild(innerWrap);
    }

    preview.innerHTML = `<div class="preview-title">${title}</div>`;
    preview.appendChild(previewContent);

    // Position above icon
    const iconRect = iconEl.getBoundingClientRect();
    preview.style.left = (iconRect.left + iconRect.width / 2) + 'px';
    preview.style.bottom = (window.innerHeight - iconRect.top + 10) + 'px';

    document.body.appendChild(preview);

    // Keep in viewport
    requestAnimationFrame(() => {
        const pr = preview.getBoundingClientRect();
        if (pr.left < 8) preview.style.left = (8 + pr.width / 2) + 'px';
        if (pr.right > window.innerWidth - 8) preview.style.left = (window.innerWidth - 8 - pr.width / 2) + 'px';
    });

    // Click preview to restore/focus
    preview.addEventListener('click', () => {
        if (minimizedWindows[winId]) restoreWindow(winId);
        else {
            zIndex++;
            win.style.zIndex = zIndex;
            document.querySelectorAll('.window').forEach(w => w.classList.remove('focused'));
            win.classList.add('focused');
        }
        hideTaskbarPreview();
    });

    preview.addEventListener('mouseenter', () => clearTimeout(previewTimeout));
    preview.addEventListener('mouseleave', () => hideTaskbarPreview());
}

function hideTaskbarPreview() {
    const el = document.getElementById('taskbar-preview-popup');
    if (el) el.remove();
}

// ============================================
//  BOOT
// ============================================
window.onload = () => {
    const splash = document.getElementById('splash-overlay');
    if (splash) {
        setTimeout(() => {
            splash.classList.add('fade-out');
            setTimeout(() => {
                splash.style.display = 'none';
                openWindow('window-browser');
            }, 800);
        }, 2200);
    } else {
        setTimeout(() => openWindow('window-browser'), 500);
    }
};