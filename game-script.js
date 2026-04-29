const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Game variables
const groundY = canvas.height - 100;
const stickmanX = 100;
let stickmanY = groundY;
let velocityY = 0;
const gravity = 0.6;
const jumpStrength = 15;
let isJumping = false;
let isBending = false;

// Input handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Stickman object
const stickman = {
    x: stickmanX,
    y: stickmanY,
    width: 30,
    height: 60,
    velocityX: 5,
};

// Void circles array
let voidCircles = [];
const voidCircleRadius = 40;

// Game state
let gameRunning = true;
let circleSpawnTimer = 0;
const circleSpawnInterval = 3000; // 3 seconds

// Draw ground
function drawGround() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, groundY + 50, canvas.width, 50);
    
    // Add a pattern to ground
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, groundY + 50);
        ctx.lineTo(i, groundY + 100);
        ctx.stroke();
    }
}

// Draw stickman
function drawStickman(x, y, bending = false) {
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 3;
    
    // Head
    ctx.beginPath();
    ctx.arc(x, y - 40, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Body (changes with bending)
    if (bending) {
        ctx.beginPath();
        ctx.moveTo(x, y - 32);
        ctx.lineTo(x, y - 15);
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(x, y - 32);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
    
    // Arms
    if (!bending) {
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 20);
        ctx.lineTo(x - 20, y - 15);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x + 5, y - 20);
        ctx.lineTo(x + 20, y - 15);
        ctx.stroke();
    }
    
    // Legs
    if (!bending) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 10, y + 15);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 10, y + 15);
        ctx.stroke();
    }
}

// Draw void circles
function drawVoidCircles() {
    voidCircles.forEach(circle => {
        // Outer glow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.radius + 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Main void circle
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Border glow
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
        ctx.stroke();
    });
}

// Spawn void circle
function spawnVoidCircle() {
    const randomX = Math.random() * (canvas.width - 200) + 150;
    const randomY = groundY - voidCircleRadius - Math.random() * 100;
    
    voidCircles.push({
        x: randomX,
        y: randomY,
        radius: voidCircleRadius,
        velocityX: -2,
    });
}

// Update void circles
function updateVoidCircles() {
    voidCircles.forEach((circle, index) => {
        circle.x += circle.velocityX;
        
        // Remove circles that are off-screen
        if (circle.x + circle.radius < 0) {
            voidCircles.splice(index, 1);
        }
    });
}

// Check collision with void circle
function checkCollision() {
    voidCircles.forEach(circle => {
        const distance = Math.hypot(
            stickman.x - circle.x,
            (groundY - 15) - circle.y
        );
        
        if (distance < circle.radius + 15) {
            // Game over - hit by void
            gameOver();
        }
    });
}

// Game over function
function gameOver() {
    gameRunning = false;
    window.location.href = 'prank.html';
}

// Update game
function update() {
    if (!gameRunning) return;
    
    // Handle left/right movement
    if (keys['ArrowRight']) {
        // Stickman moves right (running forward)
        // No position change needed as camera follows, but visual feedback
    }
    if (keys['ArrowLeft']) {
        // Stickman moves left (running backward)
    }
    
    // Handle jump
    if (keys['ArrowUp'] && !isJumping && !isBending) {
        velocityY = -jumpStrength;
        isJumping = true;
    }
    
    // Handle bending
    if (keys['ArrowDown']) {
        isBending = true;
    } else {
        isBending = false;
    }
    
    // Apply gravity
    if (stickmanY < groundY) {
        velocityY += gravity;
    } else {
        stickmanY = groundY;
        velocityY = 0;
        isJumping = false;
    }
    
    stickmanY += velocityY;
    
    // Spawn circles every 3 seconds
    circleSpawnTimer += 1000 / 60; // Assuming 60 FPS
    if (circleSpawnTimer >= circleSpawnInterval) {
        spawnVoidCircle();
        circleSpawnTimer = 0;
    }
    
    // Update void circles
    updateVoidCircles();
    
    // Check collisions
    checkCollision();
}

// Draw game
function draw() {
    // Clear canvas with white background
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw sky (gradient effect with gray)
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(0, 0, canvas.width, groundY);
    
    // Draw elements
    drawGround();
    drawVoidCircles();
    drawStickman(stickman.x, stickmanY, isBending);
    
    // Draw score/timer
    ctx.fillStyle = '#000';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('LOOPS', 20, 40);
    ctx.font = '16px Arial';
    ctx.fillText('Dodge the void circles!', 20, 70);
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Start game
gameLoop();
