// 🐟 3D Smart Fishing Game - script.js
// تطوير: MiniMax Agent

// ========================================
// 🎮 متغيرات اللعبة الأساسية
// ========================================
let scene, camera, renderer;
let gameState = 'loading'; // loading, waiting, playing, ended
let score = 0;
let highScore = localStorage.getItem('fishingGame3DHighScore') || 0;
let timeLeft = 60;
let gameTimer = null;
let fishCaught = 0;

// ========================================
// 🎯 متغيرات Three.js
// ========================================
let boat, fishingLine, hook, fish, waterSurface;
let fishAIState = 'CAUTIOUS';
let gameArea, raycaster, mouse;
let fishPositions = [];

// ========================================
// 🔊 متغيرات الصوت
// ========================================
let audioContext, oceanAudio, currentTone = null;

// ========================================
// ⚡ متغيرات التوقيت
// ========================================
let stateChangeTimer = null;
let clickWindowTimer = null;
let biteTriggered = false;
let wasInClickWindow = false;
let fishNearBait = false;

// ========================================
// 🎵 حالات السمكة الذكي
// ========================================
const FISH_AI_STATES = {
    CAUTIOUS: 'cautious',
    EXCITED: 'excited',
    TEMPTED: 'tempted',
    HITTING: 'hitting',
    BITE: 'bite',
    ESCAPE: 'escape',
    CAUGHT: 'caught'
};

// ========================================
// 🌊 Element References
// ========================================
const loadingScreen = document.getElementById('loadingScreen');
const gameUI = document.getElementById('gameUI');
const startScreen = document.getElementById('startScreen');
const resultsModal = document.getElementById('resultsModal');
const sceneContainer = document.getElementById('sceneContainer');
const messagesContainer = document.getElementById('messagesContainer');

// ========================================
// 🎮 DOM Elements
// ========================================
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const menuBtn = document.getElementById('menuBtn');
const timerElement = document.getElementById('timer');
const scoreElement = document.getElementById('score');
const fishCaughtElement = document.getElementById('fishCaught');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const bestScoreElement = document.getElementById('bestScore');
const fishCountElement = document.getElementById('fishCount');
const resultTitle = document.getElementById('resultTitle');
const resultIcon = document.getElementById('resultIcon');

// ========================================
// 🚀 تهيئة اللعبة
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎣 تهيئة لعبة الصيد ثلاثية الأبعاد...');
    initGame();
});

function initGame() {
    init3DScene();
    initAudio();
    initEventListeners();
    startLoadingAnimation();
    updateHighScore();
}

// ========================================
// 🎬 تحميل وتنشيط 3D Scene
// ========================================
function init3DScene() {
    // إنشاء Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x87CEEB, 10, 50);
    
    // إعداد Camera
    camera = new THREE.PerspectiveCamera(
        75, 
        window.innerWidth / window.innerHeight, 
        0.1, 
        1000
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);
    
    // إعداد Renderer
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x87CEEB, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.physicallyCorrectLights = true;
    sceneContainer.appendChild(renderer.domElement);
    
    // إضاءة طبيعية
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(-10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // إنشاء الماء
    createWater();
    
    // إنشاء القارب
    createBoat();
    
    // إنشاء الخطافات والطعم
    createFishingEquipment();
    
    // إنشاء السمكة الأولى
    createFish();
    
    // إعداد التفاعل
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    console.log('✅ تم تهيئة 3D Scene بنجاح');
}

// ========================================
// 🌊 إنشاء بيئة الماء
// ========================================
function createWater() {
    // سطح الماء
    const waterGeometry = new THREE.PlaneGeometry(50, 50, 32, 32);
    const waterMaterial = new THREE.MeshPhongMaterial({
        color: 0x005C97,
        transparent: true,
        opacity: 0.8,
        shininess: 100,
        specular: 0x87CEEB
    });
    
    waterSurface = new THREE.Mesh(waterGeometry, waterMaterial);
    waterSurface.rotation.x = -Math.PI / 2;
    waterSurface.position.y = 0;
    scene.add(waterSurface);
    
    // إضافة موجات للسطح
    animateWater();
}

// ========================================
// 🏠 إنشاء القارب
// ========================================
function createBoat() {
    // هيكل القارب
    const boatGeometry = new THREE.BoxGeometry(3, 0.5, 6);
    const boatMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
    boat = new THREE.Mesh(boatGeometry, boatMaterial);
    boat.position.set(0, 2, 5);
    boat.castShadow = true;
    scene.add(boat);
    
    // برج القارب
    const towerGeometry = new THREE.CylinderGeometry(0.3, 0.3, 2, 8);
    const towerMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
    const tower = new THREE.Mesh(towerGeometry, towerMaterial);
    tower.position.set(0, 3, 5);
    scene.add(tower);
    
    // السقف
    const roofGeometry = new THREE.ConeGeometry(1, 1, 4);
    const roofMaterial = new THREE.MeshPhongMaterial({ color: 0xCD853F });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.set(0, 4, 5);
    scene.add(roof);
}

// ========================================
// 🎣 إنشاء خطافات الصيد
// ========================================
function createFishingEquipment() {
    // الخط (rope)
    const lineGeometry = new THREE.CylinderGeometry(0.02, 0.02, 5);
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x2F4F4F });
    fishingLine = new THREE.Mesh(lineGeometry, lineMaterial);
    fishingLine.position.set(0, 0.5, 3);
    scene.add(fishingLine);
    
    // السنارة (hook)
    const hookGeometry = new THREE.TorusGeometry(0.15, 0.05, 8, 16);
    const hookMaterial = new THREE.MeshPhongMaterial({ color: 0xC0C0C0 });
    hook = new THREE.Mesh(hookGeometry, hookMaterial);
    hook.position.set(0, -1.5, 3);
    hook.rotation.x = Math.PI / 2;
    scene.add(hook);
    
    // الطعم (bait)
    const baitGeometry = new THREE.SphereGeometry(0.1);
    const baitMaterial = new THREE.MeshPhongMaterial({ color: 0xFFB6C1 });
    const bait = new THREE.Mesh(baitGeometry, baitMaterial);
    bait.position.set(0, -1.3, 3);
    scene.add(bait);
}

// ========================================
// 🐟 إنشاء السمكة
// ========================================
function createFish() {
    // إنشاء geometry للسمكة
    const fishGeometry = new THREE.CapsuleGeometry(0.8, 2, 4, 8);
    const fishMaterial = new THREE.MeshPhongMaterial({ 
        color: 0xFFD700,
        shininess: 100
    });
    
    fish = new THREE.Mesh(fishGeometry, fishMaterial);
    fish.position.set(5, -2, 0);
    fish.castShadow = true;
    fish.receiveShadow = true;
    scene.add(fish);
    
    // إضافة ذيل للسمكة
    const tailGeometry = new THREE.ConeGeometry(0.4, 1, 6);
    const tailMaterial = new THREE.MeshPhongMaterial({ color: 0xFF8C00 });
    const tail = new THREE.Mesh(tailGeometry, tailMaterial);
    tail.position.set(1.8, 0, 0);
    tail.rotation.z = Math.PI / 2;
    fish.add(tail);
    
    // إضافة عيون للسمكة
    const eyeGeometry = new THREE.SphereGeometry(0.1);
    const eyeMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.5, 0.3, 0.3);
    
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(-0.5, 0.3, -0.3);
    
    fish.add(leftEye);
    fish.add(rightEye);
    
    console.log('✅ تم إنشاء السمكة بنجاح');
}

// ========================================
// 🎵 تهيئة النظام الصوتي
// ========================================
function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        createOceanSound();
        console.log('🔊 تم تهيئة النظام الصوتي');
    } catch (e) {
        console.log('⚠️ الصوت غير مدعوم');
    }
}

function createOceanSound() {
    if (!audioContext) return;
    
    const oscillator1 = audioContext.createOscillator();
    const oscillator2 = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator1.type = 'sine';
    oscillator2.type = 'sine';
    oscillator1.frequency.setValueAtTime(55, audioContext.currentTime);
    oscillator2.frequency.setValueAtTime(82, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    
    oscillator1.connect(gainNode);
    oscillator2.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator1.start();
    oscillator2.start();
    currentTone = { oscillator1, oscillator2, gainNode };
}

// ========================================
// 🎮 إعداد مستمعي الأحداث
// ========================================
function initEventListeners() {
    // بدء الصوت عند أول تفاعل
    document.addEventListener('click', resumeAudio, { once: true });
    document.addEventListener('keydown', resumeAudio, { once: true });
    
    // أزرار اللعبة
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    menuBtn.addEventListener('click', goToMenu);
    
    // التحكم في الصيد
    document.addEventListener('keydown', handleFishing);
    
    // تحريك القارب
    document.addEventListener('keydown', handleBoatMovement);
    
    // تحريك الفأرة
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleFishingClick);
    
    // تغيير حجم النافذة
    window.addEventListener('resize', onWindowResize);
    
    console.log('✅ تم إعداد مستمعي الأحداث');
}

// ========================================
// 🔄 استمرار الصوت
// ========================================
function resumeAudio() {
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

// ========================================
// 🎬 شاشة التحميل
// ========================================
function startLoadingAnimation() {
    let progress = 0;
    const progressBar = document.querySelector('.loading-progress');
    
    const loadingInterval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadingInterval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                startScreen.classList.remove('hidden');
                gameState = 'waiting';
                animate();
            }, 500);
        }
        progressBar.style.width = progress + '%';
    }, 200);
}

// ========================================
// 🚀 بدء اللعبة
// ========================================
function startGame() {
    startScreen.classList.add('hidden');
    resultsModal.classList.add('hidden');
    gameUI.classList.remove('hidden');
    gameState = 'playing';
    
    // إعادة تهيئة المتغيرات
    score = 0;
    fishCaught = 0;
    timeLeft = 60;
    fishAIState = FISH_AI_STATES.CAUTIOUS;
    fishNearBait = false;
    biteTriggered = false;
    wasInClickWindow = false;
    
    updateScore();
    updateTimer();
    startGameTimer();
    startFishAI();
    
    showMessage('🎣 ابدأ الصيد! السمكة ذكية جداً 🐟', 'success');
    console.log('🎮 تم بدء اللعبة بنجاح');
}

// ========================================
// 🔄 إعادة البدء
// ========================================
function restartGame() {
    resultsModal.classList.add('hidden');
    startGame();
}

// ========================================
// 🏠 القائمة الرئيسية
// ========================================
function goToMenu() {
    resultsModal.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameUI.classList.add('hidden');
    gameState = 'waiting';
    
    // إعادة تعيين السمكة
    if (fish) {
        fish.position.set(5, -2, 0);
    }
}

// ========================================
// ⏰ مؤقت اللعبة
// ========================================
function startGameTimer() {
    gameTimer = setInterval(() => {
        timeLeft--;
        updateTimer();
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// ========================================
// 🏆 نهاية اللعبة
// ========================================
function endGame() {
    gameState = 'ended';
    clearInterval(gameTimer);
    clearTimeout(stateChangeTimer);
    clearTimeout(clickWindowTimer);
    
    // تحديث الرقم القياسي
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('fishingGame3DHighScore', highScore);
        resultTitle.textContent = '🏆 ممتاز! رقم قياسي جديد!';
        resultIcon.textContent = '🎉';
    } else {
        resultTitle.textContent = 'انتهى الوقت!';
        resultIcon.textContent = '⏰';
    }
    
    // عرض النتائج
    finalScoreElement.textContent = score;
    bestScoreElement.textContent = highScore;
    fishCountElement.textContent = fishCaught;
    
    resultsModal.classList.remove('hidden');
    
    // إيقاف الأصوات
    if (currentTone) {
        currentTone.gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    }
    
    console.log('🏁 انتهت اللعبة');
}

// ========================================
// 📊 تحديث النتائج
// ========================================
function updateScore() {
    scoreElement.textContent = score;
}

function updateTimer() {
    timerElement.textContent = timeLeft;
}

function updateFishCaught() {
    fishCaughtElement.textContent = fishCaught;
}

function updateHighScore() {
    highScoreElement.textContent = highScore;
}

// ========================================
// 🤖 ذكاء السمكة الاصطناعي
// ========================================
function startFishAI() {
    if (gameState !== 'playing') return;
    
    // اختيار حالة عشوائية
    const states = [
        FISH_AI_STATES.CAUTIOUS,
        FISH_AI_STATES.EXCITED,
        FISH_AI_STATES.TEMPTED,
        FISH_AI_STATES.HITTING
    ];
    
    fishAIState = states[Math.floor(Math.random() * states.length)];
    
    let stateDuration;
    switch (fishAIState) {
        case FISH_AI_STATES.CAUTIOUS:
            stateDuration = Math.random() * 3000 + 2000;
            fishNearBait = false;
            break;
        case FISH_AI_STATES.EXCITED:
            stateDuration = Math.random() * 2000 + 1000;
            fishNearBait = true;
            break;
        case FISH_AI_STATES.TEMPTED:
            stateDuration = Math.random() * 1500 + 500;
            fishNearBait = true;
            break;
        case FISH_AI_STATES.HITTING:
            stateDuration = 600;
            fishNearBait = true;
            handleFishHitting();
            break;
    }
    
    // نافذة النقر
    if ((fishAIState === FISH_AI_STATES.TEMPTED || fishAIState === FISH_AI_STATES.HITTING) && Math.random() < 0.7) {
        wasInClickWindow = true;
        clickWindowTimer = setTimeout(() => {
            if (wasInClickWindow) {
                fishEscape();
                wasInClickWindow = false;
            }
        }, 800);
    } else {
        wasInClickWindow = false;
    }
    
    // الانتقال للحالة التالية
    stateChangeTimer = setTimeout(() => {
        startFishAI();
    }, stateDuration);
}

// ========================================
// 🐟 تحكم في حالة السمكة
// ========================================
function handleFishHitting() {
    if (!fishNearBait) return;
    
    fishAIState = FISH_AI_STATES.BITE;
    triggerBiteEffect();
    playSound('bite');
    
    setTimeout(() => {
        if (Math.random() > 0.6) {
            fishEscape();
        }
    }, 500);
}

function fishEscape() {
    if (gameState !== 'playing') return;
    
    fishAIState = FISH_AI_STATES.ESCAPE;
    wasInClickWindow = false;
    
    showMessage('🐟 السمكة أكلت الخيط وهربت!', 'warning');
    playSound('escape');
    
    // إخفاء السمكة وإظهارها في مكان آخر
    fish.visible = false;
    setTimeout(() => {
        fish.position.set(
            Math.random() * 10 - 5,
            Math.random() * 3 - 3,
            Math.random() * 6 - 3
        );
        fish.visible = true;
        fishAIState = FISH_AI_STATES.CAUTIOUS;
    }, 1000);
    
    score = Math.max(0, score - 10);
    updateScore();
}

function catchFish() {
    fishAIState = FISH_AI_STATES.CAUGHT;
    
    let points;
    switch (fishAIState) {
        case FISH_AI_STATES.HITTING:
        case FISH_AI_STATES.BITE:
            points = 150;
            break;
        case FISH_AI_STATES.TEMPTED:
            points = 100;
            break;
        case FISH_AI_STATES.EXCITED:
            points = 75;
            break;
        default:
            points = 50;
    }
    
    score += points;
    fishCaught++;
    updateScore();
    updateFishCaught();
    
    showPoints(points);
    showMessage(`🎉 ممتاز! +${points} نقطة`, 'success');
    playSound('catch');
    
    // إعادة تعيين السمكة
    setTimeout(() => {
        fish.position.set(
            Math.random() * 10 - 5,
            Math.random() * 3 - 3,
            Math.random() * 6 - 3
        );
        fishAIState = FISH_AI_STATES.CAUTIOUS;
    }, 1000);
}

// ========================================
// 🎣 تحكم في الصيد
// ========================================
function handleFishing(event) {
    if (gameState === 'playing' && (event.code === 'Space' || event.code === 'Enter')) {
        attemptCatch();
    }
}

function handleFishingClick(event) {
    if (gameState === 'playing') {
        attemptCatch();
    }
}

function attemptCatch() {
    if (!fish || wasInClickWindow === null) return;
    
    clearTimeout(clickWindowTimer);
    
    if (wasInClickWindow) {
        catchFish();
        wasInClickWindow = false;
    } else {
        showMessage('⚠️ فوت التوقيت!', 'warning');
        playSound('warning');
        wasInClickWindow = false;
    }
}

// ========================================
// 🏠 تحكم في القارب
// ========================================
function handleBoatMovement(event) {
    if (gameState !== 'playing') return;
    
    const moveSpeed = 0.2;
    
    switch (event.code) {
        case 'ArrowLeft':
            boat.position.x = Math.max(-8, boat.position.x - moveSpeed);
            fishingLine.position.x = boat.position.x;
            hook.position.x = boat.position.x;
            break;
        case 'ArrowRight':
            boat.position.x = Math.min(8, boat.position.x + moveSpeed);
            fishingLine.position.x = boat.position.x;
            hook.position.x = boat.position.x;
            break;
    }
}

// ========================================
// 🖱️ تحكم بالماوس
// ========================================
function handleMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // تحديث زاوية الكاميرا
    camera.position.x = mouse.x * 5;
    camera.lookAt(0, 0, 0);
}

// ========================================
// 🎨 التأثيرات البصرية
// ========================================
function triggerBiteEffect() {
    // تأثير العض
    biteTriggered = true;
    
    // اهتزاز الخط
    if (fishingLine) {
        fishingLine.rotation.x += 0.1;
        setTimeout(() => {
            fishingLine.rotation.x = 0;
        }, 200);
    }
    
    // تأثير الموجة
    createWaterRipple();
    
    setTimeout(() => {
        biteTriggered = false;
    }, 800);
}

function createWaterRipple() {
    const rippleGeometry = new THREE.RingGeometry(0, 2, 16);
    const rippleMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0.6
    });
    
    const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
    ripple.position.set(0, 0.01, 0);
    ripple.rotation.x = -Math.PI / 2;
    scene.add(ripple);
    
    // إزالة التأثير
    setTimeout(() => {
        scene.remove(ripple);
    }, 1000);
}

function showPoints(points) {
    const pointsDiv = document.createElement('div');
    pointsDiv.className = 'score-popup';
    pointsDiv.textContent = `+${points}`;
    pointsDiv.style.left = '60%';
    pointsDiv.style.top = '50%';
    pointsDiv.style.position = 'absolute';
    
    messagesContainer.appendChild(pointsDiv);
    
    setTimeout(() => {
        if (pointsDiv.parentNode) {
            pointsDiv.parentNode.removeChild(pointsDiv);
        }
    }, 2000);
}

// ========================================
// 💬 الرسائل
// ========================================
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    messagesContainer.appendChild(messageDiv);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 2000);
}

// ========================================
// 🔊 الأصوات
// ========================================
function playSound(type) {
    if (!audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch (type) {
        case 'bite':
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            break;
        case 'catch':
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            break;
        case 'escape':
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            break;
        case 'warning':
            oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            break;
    }
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
}

// ========================================
// 🌊 تحريك الماء
// ========================================
function animateWater() {
    if (!waterSurface) return;
    
    const time = Date.now() * 0.001;
    const positions = waterSurface.geometry.attributes.position;
    
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        
        const wave = Math.sin(x * 0.5 + time) * 0.1 + 
                     Math.sin(y * 0.3 + time * 0.7) * 0.05;
        
        positions.setZ(i, wave);
    }
    
    positions.needsUpdate = true;
}

// ========================================
// 🐟 تحريك السمكة
// ========================================
function animateFish() {
    if (!fish || gameState !== 'playing') return;
    
    const time = Date.now() * 0.001;
    
    // حركة السمكة حسب الحالة
    switch (fishAIState) {
        case FISH_AI_STATES.CAUTIOUS:
            fish.position.x += Math.sin(time) * 0.02;
            fish.position.z += Math.cos(time * 0.7) * 0.01;
            break;
        case FISH_AI_STATES.EXCITED:
            if (fishNearBait) {
                fish.position.x -= 0.05;
                fish.lookAt(0, -1.5, 3);
            } else {
                fish.position.x += Math.sin(time * 2) * 0.03;
            }
            break;
        case FISH_AI_STATES.TEMPTED:
            if (fishNearBait) {
                fish.position.x -= 0.08;
                fish.lookAt(0, -1.3, 3);
            }
            break;
        case FISH_AI_STATES.BITE:
            if (biteTriggered) {
                fish.position.x += Math.sin(time * 10) * 0.02;
            }
            break;
        case FISH_AI_STATES.ESCAPE:
            fish.position.x += 0.1;
            fish.position.y += 0.05;
            break;
    }
    
    // حدود اللعبة
    if (fish.position.x > 8 || fish.position.x < -8) {
        fish.position.x = Math.sign(fish.position.x) * 8;
    }
    if (fish.position.y > 3 || fish.position.y < -5) {
        fish.position.y = Math.sign(fish.position.y) * 3;
    }
}

// ========================================
// 🔄 حلق التحريك الرئيسية
// ========================================
function animate() {
    requestAnimationFrame(animate);
    
    if (gameState !== 'loading') {
        animateWater();
        animateFish();
        
        // تدوير الكاميرا
        const time = Date.now() * 0.0002;
        camera.position.x = Math.sin(time) * 3;
        camera.position.z = Math.cos(time) * 3;
        camera.lookAt(0, 0, 0);
    }
    
    renderer.render(scene, camera);
}

// ========================================
// 📱 إعادة تحجيم النافذة
// ========================================
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ========================================
// 🧹 تنظيف الموارد
// ========================================
function cleanup() {
    clearInterval(gameTimer);
    clearTimeout(stateChangeTimer);
    clearTimeout(clickWindowTimer);
    
    if (currentTone && audioContext) {
        currentTone.gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    }
}

window.addEventListener('beforeunload', cleanup);

// ========================================
// 🎮 بدء اللعبة التلقائي
// ========================================
console.log('🎣 3D Smart Fishing Game محمل بنجاح!');
console.log('🤖 تطوير: MiniMax Agent');
console.log('🎯 متوفر: Three.js + Audio Web API');