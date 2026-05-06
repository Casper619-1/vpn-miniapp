/**
 * SecureVPN MiniApp - Main JavaScript
 * Telegram WebApp integration, animations, navigation
 */

// ============================================
// Telegram WebApp Initialization
// ============================================
let tg = null;
let tgReady = false;

try {
    if (window.Telegram && window.Telegram.WebApp) {
        tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();
        
        // Set theme colors
        tg.setHeaderColor('#0a0a0f');
        tg.setBackgroundColor('#0a0a0f');
        
        // Enable closing confirmation
        tg.enableClosingConfirmation();
        
        tgReady = true;
        console.log('Telegram WebApp initialized');
    }
} catch (e) {
    console.warn('Telegram WebApp not available:', e);
}

// ============================================
// App Data
// ============================================
const appData = {
    subscription: {
        link: 'https://api.securevpn.app/sub/vless/abc123xyz@premium.server.com:443?encryption=none&security=tls&type=ws&host=premium.server.com&path=/vpn#SecureVPN-Premium',
        plan: 'Premium Shield',
        expires: '15.06.2026',
        protocol: 'VLESS',
        encryption: 'TLS 1.3',
        server: 'premium.server.com'
    },
    plans: [
        { id: 'basic', name: 'Basic Guard', price: 299, period: 'мес', icon: '🛡️' },
        { id: 'premium', name: 'Premium Shield', price: 599, period: 'мес', icon: '⚡' },
        { id: 'ultra', name: 'Ultra Armor', price: 999, period: 'мес', icon: '👑' }
    ]
};

// ============================================
// Screen Navigation
// ============================================
const screens = {
    main: document.getElementById('screenMain'),
    plans: document.getElementById('screenPlans'),
    subscription: document.getElementById('screenSubscription'),
    instructions: document.getElementById('screenInstructions')
};

let currentScreen = 'main';
let touchStartX = 0;
let touchEndX = 0;

function showScreen(screenName) {
    if (!screens[screenName]) return;
    
    // Hide current screen
    Object.values(screens).forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show new screen
    setTimeout(() => {
        screens[screenName].classList.add('active');
        currentScreen = screenName;
        
        // Scroll to top
        screens[screenName].scrollTop = 0;
        
        // Haptic feedback
        haptic('light');
        
        // Update back button if in Telegram
        if (tgReady) {
            if (screenName === 'main') {
                tg.BackButton.hide();
            } else {
                tg.BackButton.show();
            }
        }
    }, 50);
}

// Back button handler for Telegram
if (tgReady) {
    tg.BackButton.onClick(() => {
        if (currentScreen !== 'main') {
            showScreen('main');
        }
    });
}

// Swipe gesture support
Object.values(screens).forEach(screen => {
    screen.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    screen.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
});

function handleSwipe() {
    const swipeThreshold = 100;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0 && currentScreen === 'plans') {
            // Swipe left on plans - handled by scroll
        } else if (diff < 0 && currentScreen !== 'main') {
            // Swipe right - go back
            showScreen('main');
        }
    }
}

// ============================================
// Copy Subscription
// ============================================
async function copySubscription() {
    const link = appData.subscription.link;
    
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(link);
        } else {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = link;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }
        
        showToast('Подписка скопирована!', '✓');
        haptic('success');
        
        // Trigger particle explosion
        createCopyParticles();
        
    } catch (err) {
        console.error('Copy failed:', err);
        showToast('Ошибка копирования', '✕');
        haptic('error');
    }
}

function createCopyParticles() {
    const container = document.getElementById('copyParticles');
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'copy-particle';
        
        const angle = (Math.PI * 2 * i) / 20;
        const velocity = 60 + Math.random() * 40;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;
        
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.transform = 'translate(-50%, -50%)';
        
        container.appendChild(particle);
        
        // Animate
        particle.animate([
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
        ], {
            duration: 600 + Math.random() * 200,
            easing: 'cubic-bezier(0, 0.9, 0.3, 1)',
            fill: 'forwards'
        });
    }
    
    setTimeout(() => {
        container.innerHTML = '';
    }, 1000);
}

// ============================================
// Toast Notifications
// ============================================
let toastTimeout;

function showToast(message, icon = '✓') {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toastText');
    const toastIcon = document.getElementById('toastIcon');
    
    if (!toast) return;
    
    toastText.textContent = message;
    toastIcon.textContent = icon;
    
    toast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ============================================
// Plan Selection
// ============================================
function selectPlan(planId) {
    const plan = appData.plans.find(p => p.id === planId);
    if (!plan) return;
    
    appData.subscription.plan = plan.name;
    
    // Update UI
    document.getElementById('activePlanName').textContent = plan.name;
    document.getElementById('infoPlan').textContent = plan.name;
    
    const descriptions = {
        basic: 'Базовая защита для повседневного использования',
        premium: 'Максимальная защита и скорость',
        ultra: 'VIP-уровень безопасности'
    };
    document.getElementById('activePlanDesc').textContent = descriptions[planId] || '';
    
    showToast(`Выбран тариф ${plan.name}`, '✓');
    haptic('success');
    
    setTimeout(() => showScreen('main'), 800);
}

// ============================================
// Plans Carousel Dots
// ============================================
const plansScroll = document.getElementById('plansScroll');
const plansDots = document.getElementById('plansDots');

if (plansScroll && plansDots) {
    plansScroll.addEventListener('scroll', () => {
        const scrollLeft = plansScroll.scrollLeft;
        const cardWidth = plansScroll.offsetWidth * 0.85 + 16;
        const activeIndex = Math.round(scrollLeft / cardWidth);
        
        const dots = plansDots.querySelectorAll('.dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === activeIndex);
        });
    }, { passive: true });
    
    // Dot click navigation
    plansDots.querySelectorAll('.dot').forEach((dot, i) => {
        dot.addEventListener('click', () => {
            const cardWidth = plansScroll.offsetWidth * 0.85 + 16;
            plansScroll.scrollTo({
                left: cardWidth * i,
                behavior: 'smooth'
            });
        });
    });
}

// ============================================
// Router Instructions
// ============================================
function openRouterInstructions() {
    // In a real app, this could open a webview or external link
    showToast('Инструкция открыта', '📖');
    haptic('light');
    
    if (tgReady) {
        tg.openLink('https://securevpn.app/instructions');
    }
}

// ============================================
// Haptic Feedback
// ============================================
function haptic(type) {
    if (!tgReady) return;
    
    try {
        switch (type) {
            case 'light':
                tg.HapticFeedback.impactOccurred('light');
                break;
            case 'medium':
                tg.HapticFeedback.impactOccurred('medium');
                break;
            case 'success':
                tg.HapticFeedback.notificationOccurred('success');
                break;
            case 'error':
                tg.HapticFeedback.notificationOccurred('error');
                break;
        }
    } catch (e) {
        // Haptic not supported
    }
}

// ============================================
// Planet Canvas Animation
// ============================================
const planetCanvas = document.getElementById('planetCanvas');
let planetCtx = null;
let planetAnimationId = null;
let planetAngle = 0;

function initPlanetAnimation() {
    if (!planetCanvas) return;
    
    planetCtx = planetCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = planetCanvas.getBoundingClientRect();
    
    planetCanvas.width = rect.width * dpr;
    planetCanvas.height = rect.height * dpr;
    planetCtx.scale(dpr, dpr);
    
    animatePlanet();
}

function animatePlanet() {
    if (!planetCtx || !planetCanvas) return;
    
    const width = planetCanvas.width / (window.devicePixelRatio || 1);
    const height = planetCanvas.height / (window.devicePixelRatio || 1);
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;
    
    planetCtx.clearRect(0, 0, width, height);
    
    // Update rotation angle
    planetAngle += 0.005;
    
    // Draw shield rings (rotating)
    for (let i = 0; i < 3; i++) {
        const ringRadius = radius + 15 + i * 12;
        const ringAngle = planetAngle * (0.5 + i * 0.3) + (i * Math.PI * 2 / 3);
        
        planetCtx.beginPath();
        planetCtx.arc(centerX, centerY, ringRadius, ringAngle, ringAngle + Math.PI * 1.2);
        planetCtx.strokeStyle = `rgba(0, 212, 255, ${0.15 - i * 0.03})`;
        planetCtx.lineWidth = 1.5;
        planetCtx.stroke();
    }
    
    // Draw planet
    const planetGradient = planetCtx.createRadialGradient(
        centerX - radius * 0.3, centerY - radius * 0.3, 0,
        centerX, centerY, radius
    );
    planetGradient.addColorStop(0, '#1a3a5c');
    planetGradient.addColorStop(0.5, '#0d2137');
    planetGradient.addColorStop(1, '#050d14');
    
    planetCtx.beginPath();
    planetCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    planetCtx.fillStyle = planetGradient;
    planetCtx.fill();
    
    // Draw continent-like shapes (rotating)
    const numContinents = 5;
    for (let i = 0; i < numContinents; i++) {
        const continentAngle = planetAngle + (i * Math.PI * 2 / numContinents);
        const cx = centerX + Math.cos(continentAngle) * radius * 0.4;
        const cy = centerY + Math.sin(continentAngle) * radius * 0.3;
        const cr = radius * (0.2 + Math.sin(planetAngle * 2 + i) * 0.05);
        
        const continentGradient = planetCtx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        continentGradient.addColorStop(0, 'rgba(0, 255, 136, 0.25)');
        continentGradient.addColorStop(0.6, 'rgba(0, 212, 255, 0.15)');
        continentGradient.addColorStop(1, 'transparent');
        
        planetCtx.beginPath();
        planetCtx.arc(cx, cy, cr, 0, Math.PI * 2);
        planetCtx.fillStyle = continentGradient;
        planetCtx.fill();
    }
    
    // Draw atmosphere glow
    const glowGradient = planetCtx.createRadialGradient(
        centerX, centerY, radius * 0.8,
        centerX, centerY, radius * 1.4
    );
    glowGradient.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
    glowGradient.addColorStop(0.5, 'rgba(0, 255, 136, 0.1)');
    glowGradient.addColorStop(1, 'transparent');
    
    planetCtx.beginPath();
    planetCtx.arc(centerX, centerY, radius * 1.4, 0, Math.PI * 2);
    planetCtx.fillStyle = glowGradient;
    planetCtx.fill();
    
    // Draw shield hexagon pattern
    const hexRadius = radius * 1.15;
    const numHex = 8;
    for (let i = 0; i < numHex; i++) {
        const angle = planetAngle * 0.8 + (i * Math.PI * 2 / numHex);
        const hx = centerX + Math.cos(angle) * hexRadius;
        const hy = centerY + Math.sin(angle) * hexRadius;
        const hr = 8 + Math.sin(planetAngle * 3 + i) * 3;
        
        planetCtx.beginPath();
        for (let j = 0; j < 6; j++) {
            const hexAngle = j * Math.PI / 3;
            const x = hx + Math.cos(hexAngle) * hr;
            const y = hy + Math.sin(hexAngle) * hr;
            if (j === 0) planetCtx.moveTo(x, y);
            else planetCtx.lineTo(x, y);
        }
        planetCtx.closePath();
        planetCtx.strokeStyle = `rgba(0, 255, 136, ${0.3 + Math.sin(planetAngle * 2 + i) * 0.15})`;
        planetCtx.lineWidth = 1;
        planetCtx.stroke();
    }
    
    // Draw connection lines (data flow)
    const numLines = 12;
    for (let i = 0; i < numLines; i++) {
        const lineAngle = planetAngle * 2 + (i * Math.PI * 2 / numLines);
        const innerR = radius * 0.6;
        const outerR = radius * 1.3;
        
        const x1 = centerX + Math.cos(lineAngle) * innerR;
        const y1 = centerY + Math.sin(lineAngle) * innerR;
        const x2 = centerX + Math.cos(lineAngle) * outerR;
        const y2 = centerY + Math.sin(lineAngle) * outerR;
        
        const opacity = 0.1 + Math.sin(planetAngle * 4 + i * 2) * 0.1;
        
        planetCtx.beginPath();
        planetCtx.moveTo(x1, y1);
        planetCtx.lineTo(x2, y2);
        planetCtx.strokeStyle = `rgba(0, 212, 255, ${opacity})`;
        planetCtx.lineWidth = 1;
        planetCtx.stroke();
        
        // Data packet dot
        const packetProgress = (planetAngle * 3 + i * 0.5) % 1;
        const px = x1 + (x2 - x1) * packetProgress;
        const py = y1 + (y2 - y1) * packetProgress;
        
        planetCtx.beginPath();
        planetCtx.arc(px, py, 2, 0, Math.PI * 2);
        planetCtx.fillStyle = `rgba(0, 255, 136, ${0.5 + Math.sin(planetAngle * 6) * 0.3})`;
        planetCtx.fill();
    }
    
    planetAnimationId = requestAnimationFrame(animatePlanet);
}

// ============================================
// Background Particles
// ============================================
function initBackgroundParticles() {
    const container = document.getElementById('bgParticles');
    if (!container) return;
    
    const particleCount = 25;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const left = Math.random() * 100;
        const delay = Math.random() * 15;
        const duration = 10 + Math.random() * 20;
        const size = 1 + Math.random() * 3;
        
        particle.style.left = `${left}%`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Random colors
        const colors = ['#00d4ff', '#00ff88', '#a855f7', '#00ffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particle.style.background = color;
        particle.style.boxShadow = `0 0 ${size * 3}px ${color}, 0 0 ${size * 6}px ${color}`;
        
        container.appendChild(particle);
    }
}

// ============================================
// Connection Status Animation
// ============================================
function animateConnectionStatus() {
    const statusText = document.querySelector('.status-text');
    if (!statusText) return;
    
    const statuses = ['Защищено', 'Безопасно', 'Анонимно'];
    let index = 0;
    
    setInterval(() => {
        index = (index + 1) % statuses.length;
        if (statusText) {
            statusText.style.opacity = '0';
            setTimeout(() => {
                statusText.textContent = statuses[index];
                statusText.style.opacity = '1';
            }, 200);
        }
    }, 4000);
}

// ============================================
// Subscription Link Typewriter Effect
// ============================================
function typewriterEffect() {
    const linkElement = document.getElementById('subLink');
    if (!linkElement) return;
    
    const fullText = appData.subscription.link;
    let currentIndex = 0;
    
    function type() {
        if (currentIndex < fullText.length) {
            linkElement.textContent = fullText.substring(0, currentIndex + 1);
            currentIndex++;
            setTimeout(type, 15);
        }
    }
    
    // Start when subscription screen is shown
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList.contains('active') && 
                mutation.target.id === 'screenSubscription') {
                currentIndex = 0;
                type();
            }
        });
    });
    
    if (screens.subscription) {
        observer.observe(screens.subscription, { attributes: true, attributeFilter: ['class'] });
    }
}

// ============================================
// Initialization
// ============================================
function init() {
    initPlanetAnimation();
    initBackgroundParticles();
    animateConnectionStatus();
    typewriterEffect();
    
    // Handle visibility change (pause/resume animations)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (planetAnimationId) cancelAnimationFrame(planetAnimationId);
        } else {
            animatePlanet();
        }
    });
    
    // Handle resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (planetAnimationId) cancelAnimationFrame(planetAnimationId);
            initPlanetAnimation();
        }, 250);
    });
    
    // Initialize Telegram MainButton if available
    if (tgReady) {
        tg.MainButton.setText('Скопировать подписку');
        tg.MainButton.setParams({
            color: '#00ff88',
            text_color: '#0a0a0f'
        });
        tg.MainButton.onClick(() => {
            copySubscription();
        });
    }
    
    console.log('SecureVPN MiniApp initialized');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
