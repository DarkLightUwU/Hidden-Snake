const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const gameOverEl = document.getElementById('gameOver');
const restartBtn = document.getElementById('restartBtn');
const speedBtns = document.querySelectorAll('.speed-btn');
const foodBtns = document.querySelectorAll('.food-btn');
const snakeSkinGrid = document.getElementById('snakeSkinGrid');
const fruitSkinGrid = document.getElementById('fruitSkinGrid');
const secretApple = document.getElementById('secretApple');
const mainSite = document.getElementById('mainSite');
const gameContainer = document.getElementById('gameContainer');
const backBtn = document.getElementById('backBtn');
const snakeAnimCanvas = document.getElementById('snakeAnimation');
const snakeAnimCtx = snakeAnimCanvas.getContext('2d');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let gameSpeed = 120;
let maxFoodCount = 1;
let snake = [{x: 10, y: 10}];
let velocityX = 1;
let velocityY = 0;
let foods = [];
let score = 0;
let gameRunning = true;
let gameLoop = null;
let gameStarted = false;
let currentSnakeSkin = 'classic';
let currentFruitSkin = 'apple';
let secretActivated = false;

// Définition des skins
const snakeSkins = {
    classic: { 
        name: 'Classique',
        head: '#ff3838', 
        bodyStart: [46, 213, 115], 
        bodyEnd: [66, 163, 135] 
    },
    neon: { 
        name: 'Néon',
        head: '#ff00ff', 
        bodyStart: [0, 255, 255], 
        bodyEnd: [255, 0, 255] 
    },
    ocean: { 
        name: 'Océan',
        head: '#1e90ff', 
        bodyStart: [30, 144, 255], 
        bodyEnd: [0, 191, 255] 
    },
    fire: { 
        name: 'Feu',
        head: '#ff4500', 
        bodyStart: [255, 69, 0], 
        bodyEnd: [255, 215, 0] 
    }
};

const fruitSkins = {
    apple: { name: 'Pomme', emoji: '🍎' },
    star: { name: 'Étoile', emoji: '⭐' },
    diamond: { name: 'Diamant', emoji: '💎' },
    cherry: { name: 'Cerise', emoji: '🍒' }
};

// Créer les cartes de skins pour les serpents
function createSnakeSkinCards() {
    Object.keys(snakeSkins).forEach(skinKey => {
        const skin = snakeSkins[skinKey];
        const card = document.createElement('div');
        card.className = `skin-card ${skinKey === 'classic' ? 'active' : ''}`;
        card.dataset.snakeSkin = skinKey;
        
        const preview = document.createElement('div');
        preview.className = 'skin-preview';
        
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 60;
        const ctx = canvas.getContext('2d');
        
        // Dessiner un mini serpent avec dégradé
        const segments = 5;
        for (let i = 0; i < segments; i++) {
            const segmentRatio = i / segments;
            const r = Math.floor(skin.bodyStart[0] + segmentRatio * (skin.bodyEnd[0] - skin.bodyStart[0]));
            const g = Math.floor(skin.bodyStart[1] + segmentRatio * (skin.bodyEnd[1] - skin.bodyStart[1]));
            const b = Math.floor(skin.bodyStart[2] + segmentRatio * (skin.bodyEnd[2] - skin.bodyStart[2]));
            
            const gradient = ctx.createRadialGradient(
                15 + i * 12, 30, 2,
                15 + i * 12, 30, 7
            );
            gradient.addColorStop(0, `rgb(${r + 30}, ${g + 30}, ${b + 30})`);
            gradient.addColorStop(1, `rgb(${r}, ${g}, ${b})`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(15 + i * 12, 30, 7, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Tête avec dégradé
        const headGradient = ctx.createRadialGradient(75, 30, 2, 75, 30, 9);
        headGradient.addColorStop(0, skin.head);
        headGradient.addColorStop(1, skin.head + '99');
        ctx.fillStyle = headGradient;
        ctx.beginPath();
        ctx.arc(75, 30, 9, 0, Math.PI * 2);
        ctx.fill();
        
        // Yeux
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(78, 27, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(78, 33, 2.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(78, 27, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(78, 33, 1.2, 0, Math.PI * 2);
        ctx.fill();
        
        preview.appendChild(canvas);
        
        const name = document.createElement('div');
        name.className = 'skin-name';
        name.textContent = skin.name;
        
        card.appendChild(preview);
        card.appendChild(name);
        
        card.addEventListener('click', () => {
            if (gameStarted) return;
            document.querySelectorAll('.skin-card[data-snake-skin]').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            currentSnakeSkin = skinKey;
        });
        
        snakeSkinGrid.appendChild(card);
    });
}

// Créer les cartes de skins pour les fruits
function createFruitSkinCards() {
    Object.keys(fruitSkins).forEach(skinKey => {
        const skin = fruitSkins[skinKey];
        const card = document.createElement('div');
        card.className = `skin-card ${skinKey === 'apple' ? 'active' : ''}`;
        card.dataset.fruitSkin = skinKey;
        
        const preview = document.createElement('div');
        preview.className = 'skin-preview';
        
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 60;
        const ctx = canvas.getContext('2d');
        
        // Dessiner le fruit
        drawFruitPreview(ctx, 40, 30, skinKey);
        
        preview.appendChild(canvas);
        
        const name = document.createElement('div');
        name.className = 'skin-name';
        name.textContent = skin.name;
        
        card.appendChild(preview);
        card.appendChild(name);
        
        card.addEventListener('click', () => {
            if (gameStarted) return;
            document.querySelectorAll('.skin-card[data-fruit-skin]').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            currentFruitSkin = skinKey;
        });
        
        fruitSkinGrid.appendChild(card);
    });
}

function drawFruitPreview(ctx, x, y, type) {
    const radius = 12;
    
    if (type === 'apple') {
        const gradient = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, radius);
        gradient.addColorStop(0, '#ff9999');
        gradient.addColorStop(1, '#ff6b6b');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(x - 4, y - 4, 4, 0, Math.PI * 2);
        ctx.fill();
        
    } else if (type === 'star') {
        const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
        gradient.addColorStop(0, '#ffed4e');
        gradient.addColorStop(1, '#ffd700');
        ctx.fillStyle = gradient;
        
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const r = i % 2 === 0 ? radius : radius / 2;
            const px = x + r * Math.cos(angle);
            const py = y + r * Math.sin(angle);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        
    } else if (type === 'diamond') {
        const gradient = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
        gradient.addColorStop(0, '#00ffff');
        gradient.addColorStop(0.5, '#ffffff');
        gradient.addColorStop(1, '#00bfff');
        ctx.fillStyle = gradient;
        
        ctx.beginPath();
        ctx.moveTo(x, y - radius);
        ctx.lineTo(x + radius, y);
        ctx.lineTo(x, y + radius);
        ctx.lineTo(x - radius, y);
        ctx.closePath();
        ctx.fill();
        
    } else if (type === 'cherry') {
        const gradient1 = ctx.createRadialGradient(x - 5, y, 2, x - 5, y, 10);
        gradient1.addColorStop(0, '#ff6b9d');
        gradient1.addColorStop(1, '#dc143c');
        ctx.fillStyle = gradient1;
        ctx.beginPath();
        ctx.arc(x - 5, y, 10, 0, Math.PI * 2);
        ctx.fill();
        
        const gradient2 = ctx.createRadialGradient(x + 5, y, 2, x + 5, y, 10);
        gradient2.addColorStop(0, '#ff6b9d');
        gradient2.addColorStop(1, '#dc143c');
        ctx.fillStyle = gradient2;
        ctx.beginPath();
        ctx.arc(x + 5, y, 10, 0, Math.PI * 2);
        ctx.fill();
    }
} // Pour savoir si la partie a commencé

function drawGame() {
    if (!gameRunning) return;

    moveSnake();
    
    if (checkCollision()) {
        gameOver();
        return;
    }

    let foodEaten = false;
    foods = foods.filter(food => {
        if (snake[0].x === food.x && snake[0].y === food.y) {
            score++;
            scoreEl.textContent = 'Score: ' + score;
            foodEaten = true;
            return false;
        }
        return true;
    });
    
    while (foods.length < maxFoodCount) {
        generateFood();
    }
    
    if (!foodEaten) {
        snake.pop();
    }

    clearCanvas();
    drawFoods();
    drawSnake();
}

function clearCanvas() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    const skin = snakeSkins[currentSnakeSkin];
    
    // Dessiner les jointures avec dégradés
    for (let i = 0; i < snake.length - 1; i++) {
        const current = snake[i];
        const next = snake[i + 1];
        
        const x1 = current.x * gridSize + gridSize / 2;
        const y1 = current.y * gridSize + gridSize / 2;
        const x2 = next.x * gridSize + gridSize / 2;
        const y2 = next.y * gridSize + gridSize / 2;
        
        if (i === 0) {
            // Dégradé entre la tête et le corps
            const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
            gradient.addColorStop(0, skin.head);
            gradient.addColorStop(1, `rgb(${skin.bodyStart[0]}, ${skin.bodyStart[1]}, ${skin.bodyStart[2]})`);
            ctx.strokeStyle = gradient;
        } else {
            const segmentRatio = i / snake.length;
            const r = Math.floor(skin.bodyStart[0] + segmentRatio * (skin.bodyEnd[0] - skin.bodyStart[0]));
            const g = Math.floor(skin.bodyStart[1] + segmentRatio * (skin.bodyEnd[1] - skin.bodyStart[1]));
            const b = Math.floor(skin.bodyStart[2] + segmentRatio * (skin.bodyEnd[2] - skin.bodyStart[2]));
            ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        }
        
        ctx.lineWidth = gridSize - 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    // Dessiner les segments avec dégradés radiaux
    snake.forEach((segment, index) => {
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;
        const size = gridSize - 4;
        const centerX = x + gridSize / 2;
        const centerY = y + gridSize / 2;
        
        if (index === 0) {
            // Tête avec dégradé radial
            const gradient = ctx.createRadialGradient(centerX - 2, centerY - 2, 2, centerX, centerY, size / 2 + 1);
            gradient.addColorStop(0, skin.head);
            gradient.addColorStop(1, skin.head + '99');
            
            ctx.fillStyle = gradient;
            ctx.shadowBlur = 10;
            ctx.shadowColor = skin.head;
            
            ctx.beginPath();
            ctx.ellipse(centerX, centerY, size/2 + 1, size/2 + 1, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            // Yeux
            ctx.fillStyle = '#ffffff';
            let eye1X, eye1Y, eye2X, eye2Y;
            const eyeRadius = 3.5;
            
            if (velocityX === 1) {
                eye1X = x + 14; eye1Y = y + 7;
                eye2X = x + 14; eye2Y = y + 13;
            } else if (velocityX === -1) {
                eye1X = x + 6; eye1Y = y + 7;
                eye2X = x + 6; eye2Y = y + 13;
            } else if (velocityY === 1) {
                eye1X = x + 7; eye1Y = y + 14;
                eye2X = x + 13; eye2Y = y + 14;
            } else {
                eye1X = x + 7; eye1Y = y + 6;
                eye2X = x + 13; eye2Y = y + 6;
            }
            
            ctx.beginPath();
            ctx.arc(eye1X, eye1Y, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(eye2X, eye2Y, eyeRadius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#1a1a2e';
            ctx.beginPath();
            ctx.arc(eye1X, eye1Y, 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(eye2X, eye2Y, 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(eye1X - 1, eye1Y - 1, 1, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(eye2X - 1, eye2Y - 1, 1, 0, Math.PI * 2);
            ctx.fill();
            
        } else {
            // Corps avec dégradé radial fluide
            const segmentRatio = index / snake.length;
            const r = Math.floor(skin.bodyStart[0] + segmentRatio * (skin.bodyEnd[0] - skin.bodyStart[0]));
            const g = Math.floor(skin.bodyStart[1] + segmentRatio * (skin.bodyEnd[1] - skin.bodyStart[1]));
            const b = Math.floor(skin.bodyStart[2] + segmentRatio * (skin.bodyEnd[2] - skin.bodyStart[2]));
            
            const gradient = ctx.createRadialGradient(centerX - 2, centerY - 2, 2, centerX, centerY, size / 2);
            gradient.addColorStop(0, `rgb(${Math.min(r + 30, 255)}, ${Math.min(g + 30, 255)}, ${Math.min(b + 30, 255)})`);
            gradient.addColorStop(1, `rgb(${r}, ${g}, ${b})`);
            
            ctx.fillStyle = gradient;
            ctx.shadowBlur = 5;
            ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;
            
            ctx.beginPath();
            ctx.arc(centerX, centerY, size/2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            if (index % 2 === 0) {
                ctx.fillStyle = `rgba(255, 255, 255, 0.15)`;
                ctx.beginPath();
                ctx.arc(centerX, centerY - 2, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    });
}

function drawFoods() {
    foods.forEach(food => {
        const x = food.x * gridSize + gridSize / 2;
        const y = food.y * gridSize + gridSize / 2;
        const radius = 7;
        
        if (currentFruitSkin === 'apple') {
            // Pomme avec dégradé
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffd93d';
            
            const gradient = ctx.createRadialGradient(x - 2, y - 2, 2, x, y, radius);
            gradient.addColorStop(0, '#ff9999');
            gradient.addColorStop(1, '#ff6b6b');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(x - 2, y - 2, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#8b4513';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y - radius);
            ctx.lineTo(x + 1, y - radius - 3);
            ctx.stroke();
            
            ctx.fillStyle = '#27ae60';
            ctx.beginPath();
            ctx.ellipse(x + 3, y - radius - 2, 3, 2, Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();
            
        } else if (currentFruitSkin === 'star') {
            // Étoile avec dégradé
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ffd700';
            
            const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
            gradient.addColorStop(0, '#ffed4e');
            gradient.addColorStop(1, '#ffd700');
            ctx.fillStyle = gradient;
            
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                const r = i % 2 === 0 ? radius + 2 : (radius + 2) / 2;
                const px = x + r * Math.cos(angle);
                const py = y + r * Math.sin(angle);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            
        } else if (currentFruitSkin === 'diamond') {
            // Diamant avec dégradé
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ffff';
            
            const gradient = ctx.createLinearGradient(x - radius - 2, y - radius - 2, x + radius + 2, y + radius + 2);
            gradient.addColorStop(0, '#00ffff');
            gradient.addColorStop(0.5, '#ffffff');
            gradient.addColorStop(1, '#00bfff');
            ctx.fillStyle = gradient;
            
            ctx.beginPath();
            ctx.moveTo(x, y - radius - 2);
            ctx.lineTo(x + radius + 2, y);
            ctx.lineTo(x, y + radius + 2);
            ctx.lineTo(x - radius - 2, y);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            
        } else if (currentFruitSkin === 'cherry') {
            // Cerises avec dégradés
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#dc143c';
            
            // Première cerise
            const gradient1 = ctx.createRadialGradient(x - 3, y + 2, 2, x - 3, y + 2, radius - 2);
            gradient1.addColorStop(0, '#ff6b9d');
            gradient1.addColorStop(1, '#dc143c');
            ctx.fillStyle = gradient1;
            ctx.beginPath();
            ctx.arc(x - 3, y + 2, radius - 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Deuxième cerise
            const gradient2 = ctx.createRadialGradient(x + 3, y + 2, 2, x + 3, y + 2, radius - 2);
            gradient2.addColorStop(0, '#ff6b9d');
            gradient2.addColorStop(1, '#dc143c');
            ctx.fillStyle = gradient2;
            ctx.beginPath();
            ctx.arc(x + 3, y + 2, radius - 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
            
            // Reflets
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(x - 4, y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 2, y, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Tiges
            ctx.strokeStyle = '#8b4513';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x - 3, y - 3);
            ctx.lineTo(x, y - 6);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + 3, y - 3);
            ctx.lineTo(x, y - 6);
            ctx.stroke();
        }
    });
}

function moveSnake() {
    const head = {x: snake[0].x + velocityX, y: snake[0].y + velocityY};
    snake.unshift(head);
}

function checkCollision() {
    if (snake[0].x < 0 || snake[0].x >= tileCount || 
        snake[0].y < 0 || snake[0].y >= tileCount) {
        return true;
    }
    
    for (let i = 1; i < snake.length; i++) {
        if (snake[0].x === snake[i].x && snake[0].y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

function generateFood() {
    let newFood = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    let isValid = true;
    for (let segment of snake) {
        if (newFood.x === segment.x && newFood.y === segment.y) {
            isValid = false;
            break;
        }
    }
    for (let food of foods) {
        if (newFood.x === food.x && newFood.y === food.y) {
            isValid = false;
            break;
        }
    }
    
    if (isValid) {
        foods.push(newFood);
    } else {
        generateFood();
    }
}

function gameOver() {
    gameRunning = false;
    gameStarted = false;
    clearInterval(gameLoop);
    gameOverEl.style.display = 'block';
    restartBtn.style.display = 'block';
    
    // Réactiver les boutons
    speedBtns.forEach(btn => btn.disabled = false);
    foodBtns.forEach(btn => btn.disabled = false);
    document.querySelectorAll('.skin-card').forEach(card => card.style.pointerEvents = 'auto');
}

function restartGame() {
    snake = [{x: 10, y: 10}];
    velocityX = 1;
    velocityY = 0;
    foods = [];
    for (let i = 0; i < maxFoodCount; i++) {
        generateFood();
    }
    score = 0;
    gameRunning = true;
    gameStarted = false; // Réinitialiser l'état
    scoreEl.textContent = 'Score: 0';
    gameOverEl.style.display = 'none';
    restartBtn.style.display = 'none';
    
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    gameLoop = setInterval(drawGame, gameSpeed);
}

// Gestion des boutons de vitesse
speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (gameStarted) return; // Bloquer si le jeu a commencé
        
        speedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gameSpeed = parseInt(btn.dataset.speed);
        
        if (gameRunning && gameLoop) {
            clearInterval(gameLoop);
            gameLoop = setInterval(drawGame, gameSpeed);
        }
    });
});

// Gestion des boutons de nourriture
foodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (gameStarted) return; // Bloquer si le jeu a commencé
        
        foodBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        maxFoodCount = parseInt(btn.dataset.food);
        
        if (gameRunning) {
            while (foods.length < maxFoodCount) {
                generateFood();
            }
            if (foods.length > maxFoodCount) {
                foods = foods.slice(0, maxFoodCount);
            }
        }
    });
});

document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    // Marquer le jeu comme commencé dès la première touche
    if (!gameStarted) {
        gameStarted = true;
        // Désactiver les boutons
        speedBtns.forEach(btn => btn.disabled = true);
        foodBtns.forEach(btn => btn.disabled = true);
        document.querySelectorAll('.skin-card').forEach(card => {
            card.style.pointerEvents = 'none';
            card.style.opacity = '0.6';
        });
    }
    
    switch(e.key) {
        case 'ArrowUp':
            if (velocityY !== 1) {
                velocityX = 0;
                velocityY = -1;
            }
            e.preventDefault();
            break;
        case 'ArrowDown':
            if (velocityY !== -1) {
                velocityX = 0;
                velocityY = 1;
            }
            e.preventDefault();
            break;
        case 'ArrowLeft':
            if (velocityX !== 1) {
                velocityX = -1;
                velocityY = 0;
            }
            e.preventDefault();
            break;
        case 'ArrowRight':
            if (velocityX !== -1) {
                velocityX = 1;
                velocityY = 0;
            }
            e.preventDefault();
            break;
    }
});

restartBtn.addEventListener('click', () => {
    // Réactiver visuellement les skins
    document.querySelectorAll('.skin-card').forEach(card => {
        card.style.opacity = '1';
    });
    restartGame();
});

// Gestion du secret Easter Egg
secretApple.addEventListener('click', () => {
    if (secretActivated) return;
    secretActivated = true;
    
    // Attendre la flèche gauche
    const waitForArrow = (e) => {
        if (e.key === 'ArrowLeft') {
            document.removeEventListener('keydown', waitForArrow);
            activateSecretGame();
        }
    };
    
    document.addEventListener('keydown', waitForArrow);
    
    // Indication visuelle (pomme brille)
    secretApple.style.filter = 'drop-shadow(0 0 20px rgba(255, 215, 0, 1))';
    
    // Réinitialiser après 5 secondes si pas activé
    setTimeout(() => {
        if (!gameContainer.classList.contains('active')) {
            secretApple.style.filter = '';
            secretActivated = false;
            document.removeEventListener('keydown', waitForArrow);
        }
    }, 5000);
});

function activateSecretGame() {
    // Position de la pomme
    const appleRect = secretApple.getBoundingClientRect();
    const targetX = -150; // Sort complètement à gauche de l'écran
    const targetY = appleRect.top + 25;
    
    // Préparer le canvas d'animation
    snakeAnimCanvas.style.display = 'block';
    snakeAnimCanvas.width = window.innerWidth;
    snakeAnimCanvas.height = window.innerHeight;
    snakeAnimCanvas.style.left = '0';
    snakeAnimCanvas.style.top = '0';
    
    // Créer le serpent d'animation - part de la DROITE
    const animSnake = [];
    const startX = window.innerWidth + 100;
    const startY = targetY;
    
    for (let i = 0; i < 12; i++) {
        animSnake.push({ x: startX + i * 18, y: startY });
    }
    
    let progress = 0;
    const duration = 2000; // 2 secondes
    const startTime = Date.now();
    
    const animateSnake = () => {
        const elapsed = Date.now() - startTime;
        progress = Math.min(elapsed / duration, 1);
        
        // Easing pour un mouvement fluide
        const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        
        // Effacement
        snakeAnimCtx.clearRect(0, 0, snakeAnimCanvas.width, snakeAnimCanvas.height);
        
        // Déplacer la tête vers la gauche (sort de l'écran)
        const currentX = startX - (startX - targetX) * easeProgress;
        animSnake[0].x = currentX;
        animSnake[0].y = startY;
        
        // Faire suivre le corps
        for (let i = 1; i < animSnake.length; i++) {
            const dx = animSnake[i - 1].x - animSnake[i].x;
            const dy = animSnake[i - 1].y - animSnake[i].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 18) {
                const angle = Math.atan2(dy, dx);
                animSnake[i].x = animSnake[i - 1].x - Math.cos(angle) * 18;
                animSnake[i].y = animSnake[i - 1].y - Math.sin(angle) * 18;
            }
        }
        
        // Dessiner les jointures
        snakeAnimCtx.strokeStyle = '#2ed573';
        snakeAnimCtx.lineWidth = 22;
        snakeAnimCtx.lineCap = 'round';
        snakeAnimCtx.beginPath();
        snakeAnimCtx.moveTo(animSnake[0].x, animSnake[0].y);
        for (let i = 1; i < animSnake.length; i++) {
            snakeAnimCtx.lineTo(animSnake[i].x, animSnake[i].y);
        }
        snakeAnimCtx.stroke();
        
        // Dessiner les segments
        animSnake.forEach((segment, index) => {
            const gradient = snakeAnimCtx.createRadialGradient(
                segment.x, segment.y, 3,
                segment.x, segment.y, 14
            );
            
            if (index === 0) {
                // Tête rouge
                gradient.addColorStop(0, '#ff6b6b');
                gradient.addColorStop(1, '#ff3838');
                snakeAnimCtx.fillStyle = gradient;
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x, segment.y, 14, 0, Math.PI * 2);
                snakeAnimCtx.fill();
                
                // Yeux (regardent vers la gauche)
                snakeAnimCtx.fillStyle = 'white';
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x - 6, segment.y - 4, 4, 0, Math.PI * 2);
                snakeAnimCtx.fill();
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x - 6, segment.y + 4, 4, 0, Math.PI * 2);
                snakeAnimCtx.fill();
                
                snakeAnimCtx.fillStyle = 'black';
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x - 7, segment.y - 4, 2, 0, Math.PI * 2);
                snakeAnimCtx.fill();
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x - 7, segment.y + 4, 2, 0, Math.PI * 2);
                snakeAnimCtx.fill();
            } else {
                // Corps vert
                gradient.addColorStop(0, '#7bed9f');
                gradient.addColorStop(1, '#2ed573');
                snakeAnimCtx.fillStyle = gradient;
                snakeAnimCtx.beginPath();
                snakeAnimCtx.arc(segment.x, segment.y, 12, 0, Math.PI * 2);
                snakeAnimCtx.fill();
            }
        });
        
        // Déplacer la page EXACTEMENT en même temps (même easing)
        const pageOffset = window.innerWidth * easeProgress;
        mainSite.style.transform = `translateX(${pageOffset}px)`;
        gameContainer.style.left = `${100 - (100 * easeProgress)}%`;
        
        if (progress < 1) {
            requestAnimationFrame(animateSnake);
        } else {
            // Animation terminée
            setTimeout(() => {
                snakeAnimCanvas.style.display = 'none';
                secretApple.style.opacity = '0';
                mainSite.classList.add('hidden');
                gameContainer.classList.add('active');
            }, 200);
        }
    };
    
    animateSnake();
}

// Bouton retour
backBtn.addEventListener('click', () => {
    // Transition CSS fluide pour le retour
    mainSite.style.transition = 'transform 1s ease-in-out';
    gameContainer.style.transition = 'left 1s ease-in-out';
    
    // Ramener les positions
    mainSite.style.transform = 'translateX(0)';
    gameContainer.style.left = '100%';
    
    // Après la transition, nettoyer
    setTimeout(() => {
        gameContainer.classList.remove('active');
        mainSite.classList.remove('hidden');
        secretApple.style.opacity = '1';
        secretApple.style.filter = '';
        secretActivated = false;
        
        // Retirer les transitions pour les prochaines animations
        mainSite.style.transition = '';
        gameContainer.style.transition = '';
    }, 1000);
    
    // Pause le jeu
    if (gameRunning && gameStarted) {
        clearInterval(gameLoop);
        gameRunning = false;
    }
});

// Initialisation
function initGame() {
    createSnakeSkinCards();
    createFruitSkinCards();
    
    foods = [];
    for (let i = 0; i < maxFoodCount; i++) {
        generateFood();
    }
    if (gameLoop) {
        clearInterval(gameLoop);
    }
    gameLoop = setInterval(drawGame, gameSpeed);
}

// Attendre que le DOM soit chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}