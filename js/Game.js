class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.inputSystem = new InputSystem();
        
        this.state = Constants.GAME_STATES.MENU;
        this.selectedShipType = 0;
        
        this.player = null;
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.explosions = [];
        
        this.stars = [];
        
        this.level = 1;
        this.waveIndex = 0;
        this.enemiesRemaining = 0;
        this.waveStartTime = 0;
        this.spawnDelay = 1000;
        this.lastSpawnTime = 0;
        
        this.bombEffect = null;
        this.bombEffectTime = 0;
        
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.uiElements = this.initUI();
        this.bindEvents();
        
        this.init();
    }
    
    initUI() {
        return {
            startScreen: document.getElementById('start-screen'),
            selectScreen: document.getElementById('select-screen'),
            scoresScreen: document.getElementById('scores-screen'),
            helpScreen: document.getElementById('help-screen'),
            pauseScreen: document.getElementById('pause-screen'),
            gameoverScreen: document.getElementById('gameover-screen'),
            hud: document.getElementById('hud'),
            mobileControls: document.getElementById('mobile-controls'),
            waveAnnounce: document.getElementById('wave-announce'),
            scoresList: document.getElementById('scoresList'),
            scoreDisplay: document.getElementById('scoreDisplay'),
            levelDisplay: document.getElementById('levelDisplay'),
            livesDisplay: document.getElementById('livesDisplay'),
            bombsDisplay: document.getElementById('bombsDisplay'),
            weaponLevel: document.getElementById('weaponLevel'),
            comboText: document.getElementById('comboText'),
            finalScore: document.getElementById('finalScore'),
            finalCombo: document.getElementById('finalCombo'),
            finalKills: document.getElementById('finalKills'),
            playerName: document.getElementById('playerName'),
            nameInput: document.getElementById('nameInput')
        };
    }
    
    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.showSelectScreen());
        document.getElementById('scoresBtn').addEventListener('click', () => this.showScoresScreen());
        document.getElementById('helpBtn').addEventListener('click', () => this.showHelpScreen());
        
        document.getElementById('backToMenuBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('confirmShipBtn').addEventListener('click', () => this.startGame());
        
        document.querySelectorAll('.ship-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.ship-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedShipType = parseInt(card.dataset.ship);
            });
        });
        
        document.getElementById('backFromScoresBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('backFromHelpBtn').addEventListener('click', () => this.showStartScreen());
        
        document.getElementById('resumeBtn').addEventListener('click', () => this.resumeGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('quitBtn').addEventListener('click', () => this.showStartScreen());
        
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('backToMenuFromOverBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('submitScoreBtn').addEventListener('click', () => this.submitScore());
    }
    
    init() {
        this.stars = Utils.createStars(
            Constants.STAR_COUNT,
            Constants.CANVAS_WIDTH,
            Constants.CANVAS_HEIGHT
        );
        
        this.gameLoop();
    }
    
    gameLoop(currentTime = 0) {
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(this.deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        if (this.state === Constants.GAME_STATES.PLAYING) {
            this.updateGame(deltaTime);
        }
        
        this.inputSystem.update();
        Utils.updateStars(this.stars, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
    }
    
    updateGame(deltaTime) {
        if (this.inputSystem.wantsPause()) {
            this.pauseGame();
            return;
        }
        
        if (this.inputSystem.wantsBomb()) {
            this.useBomb();
        }
        
        const currentTime = Utils.getTimestamp();
        
        this.player.update(deltaTime, this.inputSystem);
        
        if (this.player.canFire(currentTime)) {
            const bullets = this.player.fire(currentTime);
            this.playerBullets.push(...bullets);
        }
        
        this.updateEnemySpawn(currentTime);
        
        for (const enemy of this.enemies) {
            enemy.update(deltaTime, this.player.x, this.player.y);
            
            if (enemy.canFire(currentTime)) {
                const bullets = enemy.fire(currentTime, this.player.x, this.player.y);
                this.enemyBullets.push(...bullets);
            }
        }
        
        for (const bullet of this.playerBullets) {
            bullet.update(deltaTime);
        }
        for (const bullet of this.enemyBullets) {
            bullet.update(deltaTime);
        }
        
        for (const powerUp of this.powerUps) {
            powerUp.update(deltaTime);
        }
        
        for (const explosion of this.explosions) {
            explosion.update(deltaTime);
        }
        
        this.checkCollisions();
        this.cleanupEntities();
        this.updateHUD();
        this.checkWaveComplete();
        
        if (this.bombEffect !== null) {
            const elapsed = currentTime - this.bombEffectTime;
            this.bombEffect = Math.min(elapsed / 800, 1);
            if (this.bombEffect >= 1) {
                this.bombEffect = null;
            }
        }
        
        if (!this.player.isActive) {
            this.gameOver();
        }
    }
    
    updateEnemySpawn(currentTime) {
        if (this.enemiesRemaining <= 0) return;
        
        if (currentTime - this.lastSpawnTime < this.spawnDelay) return;
        
        this.lastSpawnTime = currentTime;
        
        const waveConfig = Constants.WAVE_CONFIG[this.waveIndex % Constants.WAVE_CONFIG.length];
        const enemyType = Utils.pickRandom(waveConfig.enemies);
        
        const enemy = new Enemy(enemyType.type);
        this.enemies.push(enemy);
        this.enemiesRemaining--;
    }
    
    checkCollisions() {
        for (const bullet of this.playerBullets) {
            if (!bullet.isActive) continue;
            
            for (const enemy of this.enemies) {
                if (!enemy.isActive) continue;
                
                if (CollisionSystem.checkBulletVsEnemy(bullet, enemy)) {
                    if (!bullet.isPiercing) {
                        bullet.destroy();
                    }
                    
                    if (enemy.takeDamage(bullet.damage)) {
                        this.player.addScore(enemy.score);
                        this.player.addKill();
                        this.createExplosion(enemy.x, enemy.y, enemy.width);
                        
                        if (enemy.shouldDropPowerUp()) {
                            const powerUp = new PowerUp(null, enemy.x, enemy.y);
                            this.powerUps.push(powerUp);
                        }
                    }
                    
                    if (!bullet.isPiercing) {
                        break;
                    }
                }
            }
        }
        
        for (const playerBullet of this.playerBullets) {
            if (!playerBullet.isActive) continue;
            
            for (const enemyBullet of this.enemyBullets) {
                if (!enemyBullet.isActive) continue;
                
                if (CollisionSystem.checkEntityCollision(playerBullet, enemyBullet, 'circle')) {
                    if (!playerBullet.isPiercing) {
                        playerBullet.destroy();
                    }
                    enemyBullet.destroy();
                    
                    this.createExplosion(
                        (playerBullet.x + enemyBullet.x) / 2,
                        (playerBullet.y + enemyBullet.y) / 2,
                        15
                    );
                    break;
                }
            }
        }
        
        for (const bullet of this.enemyBullets) {
            if (CollisionSystem.checkEnemyBulletVsPlayer(bullet, this.player)) {
                bullet.destroy();
                this.player.takeDamage();
            }
        }
        
        for (const enemy of this.enemies) {
            if (CollisionSystem.checkEnemyVsPlayer(enemy, this.player)) {
                this.player.takeDamage();
                if (enemy.type !== 'boss') {
                    enemy.takeDamage(enemy.hp);
                    this.createExplosion(enemy.x, enemy.y, enemy.width);
                }
            }
        }
        
        for (const powerUp of this.powerUps) {
            if (this.player.hasMagnet) {
                const dx = this.player.x - powerUp.x;
                const dy = this.player.y - powerUp.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < this.player.magnetRange && dist > 0) {
                    const magnetSpeed = 8;
                    powerUp.x += (dx / dist) * magnetSpeed;
                    powerUp.y += (dy / dist) * magnetSpeed;
                }
            }
            
            if (CollisionSystem.checkPowerUpVsPlayer(powerUp, this.player)) {
                powerUp.applyEffect(this.player);
                powerUp.destroy();
            }
        }
    }
    
    cleanupEntities() {
        for (const enemy of this.enemies) {
            if (!enemy.isActive) continue;
            
            if (enemy.type !== 'boss' && 
                CollisionSystem.isBelowScreen(enemy, Constants.CANVAS_HEIGHT, 50)) {
                
                if (enemy.reappearCount < enemy.maxReappears) {
                    enemy.reappearCount++;
                    
                    enemy.y = -enemy.height - Utils.random(50, 100);
                    enemy.x = Utils.random(
                        enemy.width / 2, 
                        Constants.CANVAS_WIDTH - enemy.width / 2
                    );
                    
                    enemy.startX = enemy.x;
                    enemy.totalDistance = 0;
                    enemy.phase = Utils.random(0, Math.PI * 2);
                    enemy.moveTimer = 0;
                    enemy.dashTimer = 0;
                    enemy.isDashing = false;
                    
                } else {
                    enemy.destroy();
                }
            }
        }
        
        this.enemies = this.enemies.filter(e => e.isActive);
        this.playerBullets = this.playerBullets.filter(b => b.isActive);
        this.enemyBullets = this.enemyBullets.filter(b => b.isActive);
        this.powerUps = this.powerUps.filter(p => p.isActive);
        this.explosions = this.explosions.filter(e => e.isActive);
    }
    
    checkWaveComplete() {
        if (this.enemiesRemaining <= 0 && this.enemies.length === 0) {
            this.nextWave();
        }
    }
    
    nextWave() {
        this.waveIndex++;
        this.level = Math.floor(this.waveIndex / Constants.WAVE_CONFIG.length) + 1;
        
        const waveConfig = Constants.WAVE_CONFIG[this.waveIndex % Constants.WAVE_CONFIG.length];
        this.enemiesRemaining = waveConfig.enemies.reduce((sum, e) => sum + e.count, 0);
        this.spawnDelay = waveConfig.delay;
        this.lastSpawnTime = 0;
        
        this.showWaveAnnounce(`第 ${this.waveIndex + 1} 波`);
    }
    
    showWaveAnnounce(text) {
        const waveText = this.uiElements.waveAnnounce.querySelector('.wave-text');
        waveText.textContent = text;
        this.uiElements.waveAnnounce.classList.remove('hidden');
        
        setTimeout(() => {
            this.uiElements.waveAnnounce.classList.add('hidden');
        }, 2000);
    }
    
    createExplosion(x, y, size = 30) {
        const explosion = new Explosion(x, y, size);
        this.explosions.push(explosion);
    }
    
    useBomb() {
        if (!this.player.useBomb()) return;
        
        const currentTime = Utils.getTimestamp();
        this.bombEffect = 0;
        this.bombEffectTime = currentTime;
        
        for (const enemy of this.enemies) {
            if (enemy.type !== 'boss') {
                this.player.addScore(Math.floor(enemy.score / 2));
                this.createExplosion(enemy.x, enemy.y, enemy.width);
                enemy.destroy();
            }
        }
        
        for (const bullet of this.enemyBullets) {
            bullet.destroy();
        }
    }
    
    updateHUD() {
        this.uiElements.scoreDisplay.textContent = Utils.formatScore(this.player.score);
        this.uiElements.levelDisplay.textContent = this.level;
        this.uiElements.livesDisplay.textContent = '❤'.repeat(this.player.lives);
        this.uiElements.bombsDisplay.textContent = '💣'.repeat(this.player.bombs);
        this.uiElements.weaponLevel.textContent = this.player.getWeaponLevelName();
        
        if (this.player.combo > 1) {
            this.uiElements.comboText.textContent = `${this.player.combo} COMBO!`;
            this.uiElements.comboText.classList.remove('hidden');
        } else {
            this.uiElements.comboText.classList.add('hidden');
        }
    }
    
    render() {
        this.renderer.clear();
        this.renderer.drawStars(this.stars);
        
        if (this.state === Constants.GAME_STATES.PLAYING || 
            this.state === Constants.GAME_STATES.PAUSED) {
            this.renderGame();
        }
    }
    
    renderGame() {
        for (const powerUp of this.powerUps) {
            this.renderer.drawPowerUp(powerUp);
        }
        
        for (const explosion of this.explosions) {
            this.renderer.drawExplosion(explosion);
        }
        
        for (const enemy of this.enemies) {
            this.renderer.drawEnemy(enemy);
        }
        
        this.renderer.drawPlayer(this.player);
        
        for (const bullet of this.playerBullets) {
            this.renderer.drawBullet(bullet);
        }
        for (const bullet of this.enemyBullets) {
            this.renderer.drawBullet(bullet);
        }
        
        this.renderer.drawStatusIndicators(this.player);
        
        if (this.bombEffect !== null) {
            this.renderer.drawBombEffect(this.bombEffect);
        }
    }
    
    showStartScreen() {
        this.state = Constants.GAME_STATES.MENU;
        this.hideAllScreens();
        this.uiElements.startScreen.classList.remove('hidden');
        this.uiElements.hud.classList.add('hidden');
        this.uiElements.mobileControls.classList.add('hidden');
    }
    
    showSelectScreen() {
        this.state = Constants.GAME_STATES.SELECT;
        this.hideAllScreens();
        this.uiElements.selectScreen.classList.remove('hidden');
    }
    
    async showScoresScreen() {
        this.hideAllScreens();
        this.uiElements.scoresScreen.classList.remove('hidden');
        
        try {
            const response = await fetch('/api/scores');
            const data = await response.json();
            
            if (data.success) {
                this.renderScores(data.scores);
            }
        } catch (e) {
            this.uiElements.scoresList.innerHTML = '<p class="loading">无法加载排行榜</p>';
        }
    }
    
    renderScores(scores) {
        if (!scores || scores.length === 0) {
            this.uiElements.scoresList.innerHTML = '<p class="loading">暂无记录</p>';
            return;
        }
        
        let html = '';
        scores.forEach((score, index) => {
            html += `
                <div class="score-item">
                    <span class="score-rank">${index + 1}</span>
                    <span class="score-name">${score.name}</span>
                    <span class="score-value">${Utils.formatScore(score.score)}</span>
                </div>
            `;
        });
        this.uiElements.scoresList.innerHTML = html;
    }
    
    showHelpScreen() {
        this.hideAllScreens();
        this.uiElements.helpScreen.classList.remove('hidden');
    }
    
    hideAllScreens() {
        this.uiElements.startScreen.classList.add('hidden');
        this.uiElements.selectScreen.classList.add('hidden');
        this.uiElements.scoresScreen.classList.add('hidden');
        this.uiElements.helpScreen.classList.add('hidden');
        this.uiElements.pauseScreen.classList.add('hidden');
        this.uiElements.gameoverScreen.classList.add('hidden');
    }
    
    startGame() {
        this.player = new Player(this.selectedShipType);
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.explosions = [];
        
        this.level = 1;
        this.waveIndex = 0;
        this.lastSpawnTime = 0;
        
        const waveConfig = Constants.WAVE_CONFIG[0];
        this.enemiesRemaining = waveConfig.enemies.reduce((sum, e) => sum + e.count, 0);
        this.spawnDelay = waveConfig.delay;
        
        this.bombEffect = null;
        
        this.state = Constants.GAME_STATES.PLAYING;
        this.hideAllScreens();
        this.uiElements.hud.classList.remove('hidden');
        this.uiElements.mobileControls.classList.remove('hidden');
        
        this.showWaveAnnounce('第 1 波');
    }
    
    pauseGame() {
        this.state = Constants.GAME_STATES.PAUSED;
        this.uiElements.pauseScreen.classList.remove('hidden');
        this.uiElements.mobileControls.classList.add('hidden');
    }
    
    resumeGame() {
        this.state = Constants.GAME_STATES.PLAYING;
        this.uiElements.pauseScreen.classList.add('hidden');
        this.uiElements.mobileControls.classList.remove('hidden');
    }
    
    restartGame() {
        this.hideAllScreens();
        this.startGame();
    }
    
    gameOver() {
        this.state = Constants.GAME_STATES.GAMEOVER;
        this.uiElements.mobileControls.classList.add('hidden');
        
        this.uiElements.finalScore.textContent = Utils.formatScore(this.player.score);
        this.uiElements.finalCombo.textContent = this.player.maxCombo;
        this.uiElements.finalKills.textContent = this.player.kills;
        
        this.uiElements.playerName.value = '';
        this.uiElements.nameInput.classList.remove('hidden');
        
        this.uiElements.gameoverScreen.classList.remove('hidden');
    }
    
    async submitScore() {
        const name = this.uiElements.playerName.value.trim();
        if (!name) {
            alert('请输入你的名字！');
            return;
        }
        
        try {
            await fetch('/api/scores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    score: this.player.score
                })
            });
            
            this.uiElements.nameInput.classList.add('hidden');
            alert('分数已提交！');
        } catch (e) {
            alert('提交失败，请稍后重试');
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}
