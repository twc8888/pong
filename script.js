// Canvas setup
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let gameRunning = false;
let playerScore = 0;
let computerScore = 0;

// Paddle properties
const paddleWidth = 10;
const paddleHeight = 80;
const paddleSpeed = 6;

// Player paddle (left)
const player = {
    x: 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0
};

// Computer paddle (right)
const computer = {
    x: canvas.width - paddleWidth - 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0
};

// Ball properties
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 7,
    dx: 5,
    dy: 5,
    speed: 5
};

// Keyboard input handling
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse tracking for player paddle
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    const targetY = mouseY - player.height / 2;
    
    // Smooth movement towards mouse position
    const diff = targetY - player.y;
    if (Math.abs(diff) > 2) {
        player.dy = diff > 0 ? paddleSpeed : -paddleSpeed;
    } else {
        player.dy = 0;
    }
});

// Arrow key controls
function handleKeyboardInput() {
    if (keys['ArrowUp']) {
        player.dy = -paddleSpeed;
    } else if (keys['ArrowDown']) {
        player.dy = paddleSpeed;
    } else {
        if (player.dy !== 0 && !keys['ArrowUp'] && !keys['ArrowDown']) {
            player.dy = 0;
        }
    }
}

// Update player paddle position
function updatePlayer() {
    handleKeyboardInput();
    player.y += player.dy;
    
    // Boundary collision
    if (player.y < 0) {
        player.y = 0;
    }
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

// AI for computer paddle
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;
    
    if (computerCenter < ballCenter - 35) {
        computer.y += paddleSpeed;
    } else if (computerCenter > ballCenter + 35) {
        computer.y -= paddleSpeed;
    }
    
    // Boundary collision
    if (computer.y < 0) {
        computer.y = 0;
    }
    if (computer.y + computer.height > canvas.height) {
        computer.y = canvas.height - computer.height;
    }
}

// Update ball position and handle collisions
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Top and bottom wall collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = ball.y - ball.radius < 0 ? ball.radius : canvas.height - ball.radius;
    }
    
    // Player paddle collision
    if (ball.x - ball.radius < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height) {
        ball.dx = Math.abs(ball.dx);
        ball.x = player.x + player.width + ball.radius;
        
        // Add spin based on where the ball hits the paddle
        const hitPos = (ball.y - player.y) / player.height - 0.5;
        ball.dy += hitPos * 4;
    }
    
    // Computer paddle collision
    if (ball.x + ball.radius > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + computer.height) {
        ball.dx = -Math.abs(ball.dx);
        ball.x = computer.x - ball.radius;
        
        // Add spin based on where the ball hits the paddle
        const hitPos = (ball.y - computer.y) / computer.height - 0.5;
        ball.dy += hitPos * 4;
    }
    
    // Limit ball speed
    const maxSpeed = ball.speed * 1.5;
    if (Math.abs(ball.dy) > maxSpeed) {
        ball.dy = ball.dy > 0 ? maxSpeed : -maxSpeed;
    }
    
    // Score points
    if (ball.x < 0) {
        computerScore++;
        resetBall();
        document.getElementById('computerScore').textContent = computerScore;
    }
    if (ball.x > canvas.width) {
        playerScore++;
        resetBall();
        document.getElementById('playerScore').textContent = playerScore;
    }
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
}

// Draw functions
function drawRect(x, y, width, height, color = 'white') {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color = 'white') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawDottedLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([5, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Main render function
function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    drawDottedLine();
    
    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height, '#00FF41');
    drawRect(computer.x, computer.y, computer.width, computer.height, '#FF006E');
    
    // Draw ball
    drawCircle(ball.x, ball.y, ball.radius, '#FFD700');
}

// Main game loop
function gameLoop() {
    if (gameRunning) {
        updatePlayer();
        updateComputer();
        updateBall();
    }
    
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game button
document.getElementById('startBtn').addEventListener('click', () => {
    gameRunning = !gameRunning;
    const btn = document.getElementById('startBtn');
    btn.textContent = gameRunning ? 'Pause Game' : 'Resume Game';
    
    if (gameRunning && ball.x === canvas.width / 2 && ball.y === canvas.height / 2) {
        resetBall();
    }
});

// Initialize game
gameLoop();