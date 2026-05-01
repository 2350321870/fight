class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.inputSystem = new InputSystem();
        
        this.state = Constants.GAME_STATES.MENU;
        this.selectedShipType = 0;
        
        this.gameDataManager = new GameDataManager();
        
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
        this.updateCurrencyDisplay();
        
        this.init();
    }
    
    initUI() {
        return {
            startScreen: document.getElementById('start-screen'),
            selectScreen: document.getElementById('select-screen'),
            scoresScreen: document.getElementById('scores-screen'),
            helpScreen: document.getElementById('help-screen'),
            equipmentScreen: document.getElementById('equipment-screen'),
            pilotScreen: document.getElementById('pilot-screen'),
            gachaScreen: document.getElementById('gacha-screen'),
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
        document.getElementById('equipmentBtn').addEventListener('click', () => this.showEquipmentScreen());
        document.getElementById('pilotBtn').addEventListener('click', () => this.showPilotScreen());
        document.getElementById('gachaBtn').addEventListener('click', () => this.showGachaScreen());
        document.getElementById('scoresBtn').addEventListener('click', () => this.showScoresScreen());
        document.getElementById('helpBtn').addEventListener('click', () => this.showHelpScreen());
        
        document.getElementById('backToMenuBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('confirmShipBtn').addEventListener('click', () => this.startGame(0));
        document.getElementById('continueFromHighestBtn').addEventListener('click', () => {
            const highestWave = this.gameDataManager.highestWaveIndex || 0;
            this.startGame(highestWave);
        });
        
        document.querySelectorAll('.ship-card').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.ship-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedShipType = parseInt(card.dataset.ship);
            });
        });
        
        document.getElementById('backFromScoresBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('backFromHelpBtn').addEventListener('click', () => this.showStartScreen());
        
        document.getElementById('backFromEquipBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('sellAllUnequipBtn').addEventListener('click', () => this.doSellAllUnequipped());
        document.getElementById('backFromPilotBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('backFromGachaBtn').addEventListener('click', () => this.showStartScreen());
        
        document.getElementById('gachaSingleBtn').addEventListener('click', () => this.doGachaSingle());
        document.getElementById('gachaTenBtn').addEventListener('click', () => this.doGachaTen());
        
        document.getElementById('resumeBtn').addEventListener('click', () => this.resumeGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('quitBtn').addEventListener('click', () => this.showStartScreen());
        
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('backToMenuFromOverBtn').addEventListener('click', () => this.showStartScreen());
        document.getElementById('submitScoreBtn').addEventListener('click', () => this.submitScore());
    }
    
    updateCurrencyDisplay() {
        const currency = this.gameDataManager.currency;
        const mainDisplay = document.querySelector('#mainCurrency .currency-value');
        const equipDisplay = document.querySelector('#equipCurrency .currency-value');
        const gachaDisplay = document.querySelector('#gachaCurrency .currency-value');
        
        if (mainDisplay) mainDisplay.textContent = currency;
        if (equipDisplay) equipDisplay.textContent = currency;
        if (gachaDisplay) gachaDisplay.textContent = currency;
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
            bullet.update(deltaTime, this.player.x, this.player.y);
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
        
        const enemy = new Enemy(enemyType.type, null, null, this.waveIndex);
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
                        
                        if (enemy.shouldDropEquipment()) {
                            const dropCount = enemy.getEquipmentDropCount();
                            for (let i = 0; i < dropCount; i++) {
                                const rarity = enemy.getEquipmentDropRarity();
                                const offsetX = Utils.random(-40, 40);
                                const offsetY = Utils.random(-20, 20);
                                
                                const equipBox = new PowerUp(
                                    Constants.POWERUP_TYPES.EQUIPMENT_BOX,
                                    enemy.x + offsetX,
                                    enemy.y + offsetY,
                                    { rarity: rarity }
                                );
                                this.powerUps.push(equipBox);
                            }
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
                    
                    const wasDestroyed = enemyBullet.takeDamage(1);
                    
                    if (wasDestroyed) {
                        const explosionSize = enemyBullet.fromBoss ? 25 : 15;
                        this.createExplosion(
                            (playerBullet.x + enemyBullet.x) / 2,
                            (playerBullet.y + enemyBullet.y) / 2,
                            explosionSize
                        );
                    }
                    break;
                }
            }
        }
        
        for (const bullet of this.enemyBullets) {
            if (CollisionSystem.checkEnemyBulletVsPlayer(bullet, this.player)) {
                bullet.destroy();
                this.player.takeDamage(bullet.damage);
            }
        }
        
        for (const enemy of this.enemies) {
            if (CollisionSystem.checkEnemyVsPlayer(enemy, this.player)) {
                const collisionDamage = enemy.type === 'boss' ? 30 : 20;
                this.player.takeDamage(collisionDamage);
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
                if (powerUp.name === 'equipmentBox') {
                    this.collectEquipmentBox(powerUp);
                } else {
                    powerUp.applyEffect(this.player);
                }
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
        
        this.removeInactive(this.enemies);
        this.removeInactive(this.playerBullets);
        this.removeInactive(this.enemyBullets);
        this.removeInactive(this.powerUps);
        this.removeInactive(this.explosions);
    }
    
    removeInactive(array) {
        let writeIndex = 0;
        for (let readIndex = 0; readIndex < array.length; readIndex++) {
            const item = array[readIndex];
            if (item.isActive) {
                if (writeIndex !== readIndex) {
                    array[writeIndex] = item;
                }
                writeIndex++;
            }
        }
        const originalLength = array.length;
        array.length = writeIndex;
        
        for (let i = writeIndex; i < originalLength; i++) {
            array[i] = null;
        }
    }
    
    checkWaveComplete() {
        if (this.enemiesRemaining <= 0 && this.enemies.length === 0) {
            this.nextWave();
        }
    }
    
    nextWave() {
        this.waveIndex++;
        
        const wavesPerLevel = Constants.DIFFICULTY_CONFIG.wavesPerLevel;
        this.level = Math.floor(this.waveIndex / wavesPerLevel) + 1;
        const waveInLevel = (this.waveIndex % wavesPerLevel) + 1;
        
        this.gameDataManager.updateHighestWave(this.waveIndex);
        
        this.giveWaveReward();
        
        const waveConfig = Constants.WAVE_CONFIG[this.waveIndex % Constants.WAVE_CONFIG.length];
        this.enemiesRemaining = waveConfig.enemies.reduce((sum, e) => sum + e.count, 0);
        this.spawnDelay = waveConfig.delay;
        this.lastSpawnTime = 0;
        
        this.showWaveAnnounce(`关卡 ${this.level} - 第 ${waveInLevel} 波`);
    }
    
    giveWaveReward() {
        const rewardConfig = Constants.WAVE_REWARD_CONFIG;
        if ((this.waveIndex + 1) % rewardConfig.everyNthWave !== 0) {
            return;
        }
        
        const reward = rewardConfig.reward;
        if (reward.type === 'equipmentBox') {
            for (let i = 0; i < reward.count; i++) {
                const rarity = reward.guaranteedRarity || 'BLUE';
                const slot = Utils.getRandomEquipmentSlot();
                const equipment = Utils.getEquipmentBySlotAndRarity(slot, rarity);
                
                if (equipment) {
                    const newItem = this.gameDataManager.addEquipment(slot, equipment);
                    setTimeout(() => {
                        this.showEquipmentGainPopup(newItem);
                    }, i * 500);
                }
            }
        }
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
    
    collectEquipmentBox(powerUp) {
        const rarity = powerUp.extraData && powerUp.extraData.rarity ? 
                       powerUp.extraData.rarity : 'COMMON';
        
        const slot = Utils.getRandomEquipmentSlot();
        const equipment = Utils.getEquipmentBySlotAndRarity(slot, rarity);
        
        if (equipment) {
            const newItem = this.gameDataManager.addEquipment(slot, equipment);
            this.showEquipmentGainPopup(newItem);
        }
    }
    
    showEquipmentGainPopup(item) {
        if (!item) return;
        
        const rarityColors = {
            'COMMON': '#aaa',
            'GREEN': '#00ff00',
            'BLUE': '#00aaff',
            'PURPLE': '#aa00ff',
            'ORANGE': '#ff6600'
        };
        const rarityNames = {
            'COMMON': '普通',
            'GREEN': '精良',
            'BLUE': '稀有',
            'PURPLE': '史诗',
            'ORANGE': '传说'
        };
        
        const color = rarityColors[item.rarity] || '#aaa';
        const rarityName = rarityNames[item.rarity] || '';
        
        console.log(`🎁 获得装备: ${item.name} [${rarityName}]`);
        
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.5);
            border: 3px solid ${color};
            border-radius: 15px;
            padding: 25px 40px;
            z-index: 1000;
            text-align: center;
            animation: equipmentPopup 2.5s ease-out forwards;
            pointer-events: none;
        `;
        
        popup.innerHTML = `
            <div style="color: ${color}; font-size: 16px; margin-bottom: 5px;">获得装备</div>
            <div style="color: ${color}; font-size: 24px; font-weight: bold;">${item.name}</div>
            <div style="color: #888; font-size: 12px; margin-top: 5px;">[${rarityName}]</div>
        `;
        
        if (!document.getElementById('equipPopupStyle')) {
            const style = document.createElement('style');
            style.id = 'equipPopupStyle';
            style.textContent = `
                @keyframes equipmentPopup {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    15% { opacity: 0.5; transform: translate(-50%, -50%) scale(1.1); }
                    25% { transform: translate(-50%, -50%) scale(1); }
                    75% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -60%) scale(0.8); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(popup);
        
        setTimeout(() => {
            if (popup.parentNode) {
                popup.remove();
            }
        }, 2500);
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
        
        if (this.player) {
            this.renderer.drawHPBar(this.player);
        }
        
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
        this.updateCurrencyDisplay();
    }
    
    showSelectScreen() {
        this.state = Constants.GAME_STATES.SELECT;
        this.hideAllScreens();
        this.uiElements.selectScreen.classList.remove('hidden');
        
        const highestWave = this.gameDataManager.highestWaveIndex || 0;
        const wavesPerLevel = Constants.DIFFICULTY_CONFIG.wavesPerLevel;
        const highestLevel = Math.floor(highestWave / wavesPerLevel) + 1;
        const waveInLevel = (highestWave % wavesPerLevel) + 1;
        
        const levelDisplay = document.getElementById('highestLevelDisplay');
        const waveDisplay = document.getElementById('highestWaveDisplay');
        const continueBtn = document.getElementById('continueFromHighestBtn');
        
        if (levelDisplay) {
            levelDisplay.textContent = `关卡 ${highestLevel}`;
        }
        if (waveDisplay) {
            waveDisplay.textContent = highestWave === 0 ? '(未开始)' : `(第 ${waveInLevel} 波)`;
        }
        if (continueBtn) {
            if (highestWave === 0) {
                continueBtn.style.display = 'none';
            } else {
                continueBtn.style.display = '';
                continueBtn.textContent = `从关卡 ${highestLevel} 继续`;
            }
        }
    }
    
    showEquipmentScreen() {
        this.hideAllScreens();
        this.uiElements.equipmentScreen.classList.remove('hidden');
        this.updateCurrencyDisplay();
        this.renderEquipmentScreen();
    }
    
    showPilotScreen() {
        this.hideAllScreens();
        this.uiElements.pilotScreen.classList.remove('hidden');
        this.renderPilotScreen();
    }
    
    showGachaScreen() {
        this.hideAllScreens();
        this.uiElements.gachaScreen.classList.remove('hidden');
        this.updateCurrencyDisplay();
        document.getElementById('resultCards').innerHTML = '';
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
    
    showHelpScreen() {
        this.hideAllScreens();
        this.uiElements.helpScreen.classList.remove('hidden');
    }
    
    hideAllScreens() {
        this.uiElements.startScreen.classList.add('hidden');
        this.uiElements.selectScreen.classList.add('hidden');
        this.uiElements.scoresScreen.classList.add('hidden');
        this.uiElements.helpScreen.classList.add('hidden');
        this.uiElements.equipmentScreen.classList.add('hidden');
        this.uiElements.pilotScreen.classList.add('hidden');
        this.uiElements.gachaScreen.classList.add('hidden');
        this.uiElements.pauseScreen.classList.add('hidden');
        this.uiElements.gameoverScreen.classList.add('hidden');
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
    
    renderEquipmentScreen() {
        const gdm = this.gameDataManager;
        
        ['weapon', 'armor', 'engine', 'chip'].forEach(slot => {
            const slotElement = document.getElementById(`${slot}Slot`);
            const equippedItem = gdm.equipment[slot];
            
            if (equippedItem) {
                slotElement.innerHTML = `
                    <span class="equip-name">${equippedItem.name}</span>
                    <span class="equip-level">Lv.${equippedItem.level}</span>
                `;
                slotElement.className = `slot-item rarity-${equippedItem.rarity}`;
            } else {
                slotElement.innerHTML = '<span class="empty-text">空</span>';
                slotElement.className = 'slot-item';
            }
        });
        
        const inventoryGrid = document.getElementById('equipInventory');
        if (gdm.inventory.equipment.length === 0) {
            inventoryGrid.innerHTML = '<p class="empty-text">暂无装备</p>';
        } else {
            let html = '';
            gdm.inventory.equipment.forEach(item => {
                const slotInfo = Constants.EQUIPMENT_TYPES[item.slot.toUpperCase()];
                const icon = slotInfo ? slotInfo.icon : '📦';
                
                const isEquipped = gdm.equipment[item.slot] && gdm.equipment[item.slot].id === item.id;
                const selectedClass = isEquipped ? 'selected' : '';
                
                html += `
                    <div class="inventory-item rarity-${item.rarity} ${selectedClass}" 
                         data-item-id="${item.id}" data-slot="${item.slot}">
                        <span class="item-icon">${icon}</span>
                        <span class="item-name">${item.name}</span>
                        <span class="item-level">Lv.${item.level}</span>
                    </div>
                `;
            });
            inventoryGrid.innerHTML = html;
            
            inventoryGrid.querySelectorAll('.inventory-item').forEach(el => {
                el.addEventListener('click', (e) => {
                    const itemId = parseFloat(e.currentTarget.dataset.itemId);
                    const slot = e.currentTarget.dataset.slot;
                    this.showEquipmentDetail(itemId, slot);
                });
            });
        }
    }
    
    showEquipmentDetail(itemId, slot) {
        const item = this.gameDataManager.inventory.equipment.find(e => e.id === itemId);
        if (!item) return;
        
        const isEquipped = this.gameDataManager.equipment[slot] && 
                          this.gameDataManager.equipment[slot].id === itemId;
        
        const statsHtml = this.getEquipmentStatsHtml(item);
        const upgradeCost = item.level * 50;
        const canUpgrade = item.level < item.maxLevel && this.gameDataManager.currency >= upgradeCost;
        const sellPrice = this.gameDataManager.getSellPrice(item);
        
        const overlay = document.createElement('div');
        overlay.className = 'popup-overlay';
        overlay.id = 'equipPopup';
        
        const popup = document.createElement('div');
        popup.className = 'item-detail-popup';
        popup.innerHTML = `
            <h3>${item.name} <small>Lv.${item.level}/${item.maxLevel}</small></h3>
            <div class="item-stats">
                ${statsHtml}
                <div class="stat-row" style="border-top: 2px solid #444; margin-top: 10px; padding-top: 10px;">
                    <span class="stat-name">出售价格</span>
                    <span class="stat-value" style="color: #ffaa00;">${sellPrice}💎</span>
                </div>
            </div>
            <div class="popup-buttons">
                ${isEquipped ? 
                    `<button class="popup-btn close-btn" id="unequipBtn">卸下</button>` :
                    `<button class="popup-btn equip-btn" id="equipBtn">装备</button>`
                }
                ${item.level < item.maxLevel ? 
                    `<button class="popup-btn upgrade-btn" id="upgradeBtn" ${!canUpgrade ? 'style="opacity:0.5"' : ''}>
                        升级 (${upgradeCost}💎)
                    </button>` : ''
                }
                <button class="popup-btn" id="sellBtn" style="background: linear-gradient(to bottom, #ff4400, #cc2200); color: #fff;">
                    出售 (+${sellPrice}💎)
                </button>
                <button class="popup-btn close-btn" id="closeDetailBtn">关闭</button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        document.body.appendChild(popup);
        
        const closePopup = () => {
            popup.remove();
            overlay.remove();
        };
        
        overlay.addEventListener('click', closePopup);
        document.getElementById('closeDetailBtn').addEventListener('click', closePopup);
        
        const equipBtn = document.getElementById('equipBtn');
        if (equipBtn) {
            equipBtn.addEventListener('click', () => {
                this.gameDataManager.equipItem(slot, itemId);
                closePopup();
                this.renderEquipmentScreen();
                this.updateCurrencyDisplay();
            });
        }
        
        const unequipBtn = document.getElementById('unequipBtn');
        if (unequipBtn) {
            unequipBtn.addEventListener('click', () => {
                this.gameDataManager.unequipItem(slot);
                closePopup();
                this.renderEquipmentScreen();
            });
        }
        
        const upgradeBtn = document.getElementById('upgradeBtn');
        if (upgradeBtn && canUpgrade) {
            upgradeBtn.addEventListener('click', () => {
                if (this.gameDataManager.upgradeItem(itemId)) {
                    closePopup();
                    this.renderEquipmentScreen();
                    this.updateCurrencyDisplay();
                }
            });
        }
        
        const sellBtn = document.getElementById('sellBtn');
        if (sellBtn) {
            sellBtn.addEventListener('click', () => {
                const result = this.gameDataManager.sellItem(itemId);
                if (result) {
                    this.showSellResultPopup(result);
                    this.showToast(`出售成功！+${result.price} 💎`, 'success');
                }
                closePopup();
                this.renderEquipmentScreen();
                this.updateCurrencyDisplay();
            });
        }
    }
    
    showSellResultPopup(result) {
        if (!result || !result.success) return;
        
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.95);
            border: 3px solid #ffaa00;
            border-radius: 15px;
            padding: 25px 40px;
            z-index: 2000;
            text-align: center;
            animation: sellPopup 2s ease-out forwards;
            pointer-events: none;
        `;
        
        popup.innerHTML = `
            <div style="color: #ffaa00; font-size: 18px; font-weight: bold;">出售成功！</div>
            <div style="color: #fff; font-size: 16px; margin: 10px 0;">
                「${result.item.name}」已出售
            </div>
            <div style="color: #00ff00; font-size: 22px; font-weight: bold;">
                +${result.price} 💎
            </div>
        `;
        
        if (!document.getElementById('sellPopupStyle')) {
            const style = document.createElement('style');
            style.id = 'sellPopupStyle';
            style.textContent = `
                @keyframes sellPopup {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    20% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                    35% { transform: translate(-50%, -50%) scale(1); }
                    70% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -40%) scale(0.9); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(popup);
        
        setTimeout(() => {
            if (popup.parentNode) {
                popup.remove();
            }
        }, 2000);
    }
    
    doSellAllUnequipped() {
        const gdm = this.gameDataManager;
        const equippedIds = new Set();
        for (const slot in gdm.equipment) {
            if (gdm.equipment[slot]) {
                equippedIds.add(gdm.equipment[slot].id);
            }
        }
        
        let unequippedCount = 0;
        let estimatedTotal = 0;
        gdm.inventory.equipment.forEach(item => {
            if (!equippedIds.has(item.id)) {
                unequippedCount++;
                estimatedTotal += gdm.getSellPrice(item);
            }
        });
        
        if (unequippedCount === 0) {
            this.showToast('暂无可出售的未装备物品', 'info');
            return;
        }
        
        const result = gdm.sellAllUnequipped();
        if (result.count > 0) {
            this.showSellAllResultPopup(result);
            this.showToast(`成功出售 ${result.count} 件装备！+${result.totalPrice} 💎`, 'success');
        }
        this.renderEquipmentScreen();
        this.updateCurrencyDisplay();
    }
    
    showSellAllResultPopup(result) {
        if (!result || result.count === 0) return;
        
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.95);
            border: 3px solid #ffaa00;
            border-radius: 15px;
            padding: 30px 50px;
            z-index: 2000;
            text-align: center;
            animation: sellPopup 2s ease-out forwards;
            pointer-events: none;
        `;
        
        popup.innerHTML = `
            <div style="color: #ffaa00; font-size: 20px; font-weight: bold;">一键出售成功！</div>
            <div style="color: #fff; font-size: 16px; margin: 12px 0;">
                共出售 ${result.count} 件装备
            </div>
            <div style="color: #00ff00; font-size: 26px; font-weight: bold;">
                +${result.totalPrice} 💎
            </div>
        `;
        
        if (!document.getElementById('sellPopupStyle')) {
            const style = document.createElement('style');
            style.id = 'sellPopupStyle';
            style.textContent = `
                @keyframes sellPopup {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    20% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                    35% { transform: translate(-50%, -50%) scale(1); }
                    70% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -40%) scale(0.9); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(popup);
        
        setTimeout(() => {
            if (popup.parentNode) {
                popup.remove();
            }
        }, 2000);
    }
    
    showToast(message, type = 'info') {
        const typeStyles = {
            info: { bg: 'rgba(0, 0, 0, 0.85)', border: '#666', color: '#fff' },
            success: { bg: 'rgba(0, 100, 0, 0.85)', border: '#00aa00', color: '#00ff00' },
            error: { bg: 'rgba(100, 0, 0, 0.85)', border: '#aa0000', color: '#ff6666' },
            warning: { bg: 'rgba(100, 80, 0, 0.85)', border: '#aa8800', color: '#ffcc00' }
        };
        
        const style = typeStyles[type] || typeStyles.info;
        
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 150px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            background: ${style.bg};
            border: 2px solid ${style.border};
            border-radius: 8px;
            padding: 12px 25px;
            z-index: 2000;
            text-align: center;
            color: ${style.color};
            font-size: 15px;
            opacity: 0;
            transition: opacity 0.3s ease, transform 0.3s ease;
            pointer-events: none;
            white-space: nowrap;
        `;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        }, 10);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(-20px)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 2000);
    }
    
    showInfoPopup(message) {
        this.showToast(message, 'info');
    }
    
    getEquipmentStatsHtml(item) {
        let html = '';
        if (item.atk) html += `<div class="stat-row"><span class="stat-name">攻击力</span><span class="stat-value">+${item.atk}</span></div>`;
        if (item.def) html += `<div class="stat-row"><span class="stat-name">防御力</span><span class="stat-value">+${item.def}</span></div>`;
        if (item.hp) html += `<div class="stat-row"><span class="stat-name">生命值</span><span class="stat-value">+${item.hp}</span></div>`;
        if (item.speed) html += `<div class="stat-row"><span class="stat-name">移动速度</span><span class="stat-value">+${item.speed}</span></div>`;
        if (item.critRate) html += `<div class="stat-row"><span class="stat-name">暴击率</span><span class="stat-value">+${(item.critRate * 100).toFixed(0)}%</span></div>`;
        if (item.critDmg) html += `<div class="stat-row"><span class="stat-name">暴击伤害</span><span class="stat-value">+${(item.critDmg * 100).toFixed(0)}%</span></div>`;
        return html || '<p style="color:#666">无属性加成</p>';
    }
    
    renderPilotScreen() {
        const gdm = this.gameDataManager;
        const currentPilot = gdm.pilot;
        const currentSlot = document.getElementById('currentPilotSlot');
        
        const getStarsHtml = (stars, maxStars) => {
            return `<span class="star-symbol">★</span><span class="star-count">${stars}</span>`;
        };
        
        const getAvatarHtml = (pilot) => {
            if (pilot && pilot.avatar) {
                return `<img src="${pilot.avatar}" alt="${pilot.name}" 
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <span class="avatar-fallback" style="display:none;">👩‍✈️</span>`;
            }
            return '<span>👩‍✈️</span>';
        };
        
        if (currentPilot) {
            const totalStats = gdm.getPilotTotalStats(currentPilot);
            const statsText = this.getPilotStatsText(totalStats);
            const pilotLevel = currentPilot.level || 1;
            const pilotStars = currentPilot.stars || 0;
            const starsHtml = getStarsHtml(pilotStars, Constants.PILOT_MAX_STARS);
            
            currentSlot.innerHTML = `
                <div class="pilot-avatar rarity-${currentPilot.rarity}" data-pilot-id="${currentPilot.id}">
                    ${getAvatarHtml(currentPilot)}
                </div>
                <div class="pilot-info">
                    <div class="pilot-name rarity-${currentPilot.rarity}">
                        ${currentPilot.name}
                        <span class="pilot-level">Lv.${pilotLevel}</span>
                        <span class="pilot-stars">${starsHtml}</span>
                    </div>
                    <div class="pilot-skill">技能: ${currentPilot.skill}</div>
                    <div class="pilot-stats">${statsText}</div>
                </div>
            `;
            
            const currentAvatar = currentSlot.querySelector('.pilot-avatar');
            if (currentAvatar) {
                currentAvatar.addEventListener('click', (e) => {
                    const pilotId = parseInt(e.currentTarget.dataset.pilotId);
                    this.showPilotDetail(pilotId);
                });
            }
        } else {
            currentSlot.innerHTML = `
                <div class="pilot-avatar"><span>👩‍✈️</span></div>
                <div class="pilot-info">
                    <div class="pilot-name">无</div>
                    <div class="pilot-skill">-</div>
                </div>
            `;
        }
        
        const pilotGrid = document.getElementById('pilotInventory');
        if (gdm.inventory.pilots.length === 0) {
            pilotGrid.innerHTML = '<p class="empty-text">暂无驾驶员，快去招募吧！</p>';
        } else {
            let html = '';
            gdm.inventory.pilots.forEach(pilot => {
                const isEquipped = currentPilot && currentPilot.id === pilot.id;
                const selectedClass = isEquipped ? 'selected' : '';
                const totalStats = gdm.getPilotTotalStats(pilot);
                const statsText = this.getPilotStatsShort(totalStats);
                const pilotLevel = pilot.level || 1;
                const pilotStars = pilot.stars || 0;
                const pilotDuplicates = pilot.duplicates || 0;
                const cardStarsHtml = getStarsHtml(pilotStars, Constants.PILOT_MAX_STARS);
                
                html += `
                    <div class="pilot-card ${selectedClass}" data-pilot-id="${pilot.id}">
                        <div class="pilot-avatar rarity-${pilot.rarity}">${getAvatarHtml(pilot)}</div>
                        <div class="pilot-name rarity-${pilot.rarity}">
                            ${pilot.name}
                            <span class="pilot-level">Lv.${pilotLevel}</span>
                            <span class="pilot-stars">${cardStarsHtml}</span>
                        </div>
                        <div class="pilot-skill">${pilot.skill} ${pilotDuplicates > 0 ? `(×${pilotDuplicates + 1})` : ''}</div>
                        <div class="pilot-stats">${statsText}</div>
                    </div>
                `;
            });
            pilotGrid.innerHTML = html;
            
            pilotGrid.querySelectorAll('.pilot-card').forEach(el => {
                el.addEventListener('click', (e) => {
                    const pilotId = parseInt(e.currentTarget.dataset.pilotId);
                    this.showPilotDetail(pilotId);
                });
            });
        }
    }
    
    getPilotStatsText(stats) {
        let text = '';
        if (stats.atk) text += `<span class="pilot-stat">攻击+${stats.atk}</span>`;
        if (stats.def) text += `<span class="pilot-stat">防御+${stats.def}</span>`;
        if (stats.hp) text += `<span class="pilot-stat">生命+${stats.hp}</span>`;
        if (stats.speed) text += `<span class="pilot-stat">速度+${stats.speed}</span>`;
        if (stats.critRate) text += `<span class="pilot-stat">暴击+${(stats.critRate * 100).toFixed(0)}%</span>`;
        if (stats.critDmg) text += `<span class="pilot-stat">暴伤+${(stats.critDmg * 100).toFixed(0)}%</span>`;
        return text;
    }
    
    getPilotStatsShort(stats) {
        let text = '';
        if (stats.atk) text += `攻${stats.atk} `;
        if (stats.def) text += `防${stats.def} `;
        if (stats.hp) text += `血${stats.hp} `;
        if (stats.critRate) text += `暴${(stats.critRate * 100).toFixed(0)}%`;
        return text.trim();
    }
    
    equipPilot(pilotId) {
        const gdm = this.gameDataManager;
        if (gdm.pilot && gdm.pilot.id === pilotId) {
            gdm.unequipPilot();
        } else {
            gdm.equipPilot(pilotId);
        }
        this.renderPilotScreen();
    }
    
    showPilotDetail(pilotId) {
        const gdm = this.gameDataManager;
        const pilot = gdm.inventory.pilots.find(p => p.id === pilotId);
        if (!pilot) return;
        
        const getStarsHtml = (stars, maxStars) => {
            return `<span class="star-symbol">★</span><span class="star-count">${stars}</span>`;
        };
        
        const isEquipped = gdm.pilot && gdm.pilot.id === pilotId;
        const totalStats = gdm.getPilotTotalStats(pilot);
        const statsText = this.getPilotStatsText(totalStats);
        
        const pilotLevel = pilot.level || 1;
        const pilotStars = pilot.stars || 0;
        const pilotDuplicates = pilot.duplicates || 0;
        
        const maxLevel = Constants.PILOT_MAX_LEVEL;
        const maxStars = Constants.PILOT_MAX_STARS;
        const starsHtml = getStarsHtml(pilotStars, maxStars);
        
        const upgradeCost = gdm.getPilotUpgradeCost(pilot);
        const promoteCost = gdm.getPilotPromoteCost(pilot);
        
        const isMaxLevel = upgradeCost === null;
        const isMaxStars = promoteCost === null;
        
        const currentDiamonds = gdm.currency;
        const hasEnoughForUpgrade = !isMaxLevel && currentDiamonds >= upgradeCost;
        const hasEnoughForPromote = !isMaxStars && pilotDuplicates >= promoteCost.pilotsNeeded && currentDiamonds >= promoteCost.diamondsNeeded;
        
        const rarityNames = { 'R': 'R', 'SR': 'SR', 'SSR': 'SSR', 'UR': 'UR' };
        const rarityName = rarityNames[pilot.rarity] || 'R';
        
        const overlay = document.createElement('div');
        overlay.className = 'popup-overlay';
        overlay.id = 'pilotPopup';
        
        const popup = document.createElement('div');
        popup.className = 'pilot-detail-popup';
        popup.innerHTML = `
            <div class="pilot-detail-header">
                <span class="pilot-detail-rarity rarity-${pilot.rarity}">${rarityName}</span>
                <span class="pilot-detail-name">${pilot.name}</span>
            </div>
            <div class="pilot-detail-level-stars">
                <span class="detail-level">Lv.${pilotLevel}/${maxLevel}</span>
                <span class="detail-stars">
                    ${starsHtml}
                </span>
                <span class="detail-duplicates">持有: ${pilotDuplicates + 1}</span>
            </div>
            <div class="pilot-detail-image">
                <img src="${pilot.avatar}" alt="${pilot.name}" onerror="this.style.display='none'; this.parentElement.querySelector('.fallback-text').style.display='block';">
                <span class="fallback-text" style="display:none; color:#888; font-size:16px;">暂无图片</span>
            </div>
            <div class="pilot-detail-info">
                <div class="pilot-detail-skill">
                    <span class="skill-label">技能:</span>
                    <span class="skill-name">${pilot.skill}</span>
                </div>
                <div class="pilot-detail-stats">
                    <span class="stats-label">属性加成:</span>
                    <div class="stats-list">${statsText}</div>
                </div>
            </div>
            <div class="pilot-upgrade-section">
                <div class="upgrade-row">
                    <div class="upgrade-info">
                        <span class="upgrade-label">升级:</span>
                        ${!isMaxLevel ? 
                            `<span class="upgrade-cost ${hasEnoughForUpgrade ? 'can-afford' : 'cannot-afford'}">
                                ${upgradeCost} 💎
                            </span>` :
                            `<span class="upgrade-max">已满级</span>`
                        }
                    </div>
                    <button class="upgrade-btn ${isMaxLevel ? 'disabled' : !hasEnoughForUpgrade ? 'disabled' : ''}" 
                            id="pilotUpgradeBtn" ${isMaxLevel || !hasEnoughForUpgrade ? 'disabled' : ''}>
                        升级
                    </button>
                </div>
                <div class="upgrade-row">
                    <div class="upgrade-info">
                        <span class="upgrade-label">升星:</span>
                        ${!isMaxStars ? 
                            `<span class="upgrade-cost ${hasEnoughForPromote ? 'can-afford' : 'cannot-afford'}">
                                ${promoteCost.pilotsNeeded}张 + ${promoteCost.diamondsNeeded}💎
                            </span>` :
                            `<span class="upgrade-max">已满星</span>`
                        }
                    </div>
                    <button class="promote-btn ${isMaxStars ? 'disabled' : !hasEnoughForPromote ? 'disabled' : ''}" 
                            id="pilotPromoteBtn" ${isMaxStars || !hasEnoughForPromote ? 'disabled' : ''}>
                        升星
                    </button>
                </div>
            </div>
            <div class="pilot-detail-buttons">
                ${isEquipped ? 
                    `<button class="popup-btn close-btn" id="pilotUnequipBtn">卸下驾驶员</button>` :
                    `<button class="popup-btn equip-btn" id="pilotEquipBtn">装备驾驶员</button>`
                }
                <button class="popup-btn close-btn" id="pilotCloseBtn">关闭</button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        document.body.appendChild(popup);
        
        const closePopup = () => {
            popup.remove();
            overlay.remove();
        };
        
        const refreshDetail = () => {
            closePopup();
            this.showPilotDetail(pilotId);
        };
        
        overlay.addEventListener('click', closePopup);
        document.getElementById('pilotCloseBtn').addEventListener('click', closePopup);
        
        const equipBtn = document.getElementById('pilotEquipBtn');
        if (equipBtn) {
            equipBtn.addEventListener('click', () => {
                gdm.equipPilot(pilotId);
                closePopup();
                this.renderPilotScreen();
            });
        }
        
        const unequipBtn = document.getElementById('pilotUnequipBtn');
        if (unequipBtn) {
            unequipBtn.addEventListener('click', () => {
                gdm.unequipPilot();
                closePopup();
                this.renderPilotScreen();
            });
        }
        
        const upgradeBtn = document.getElementById('pilotUpgradeBtn');
        if (upgradeBtn && !isMaxLevel && hasEnoughForUpgrade) {
            upgradeBtn.addEventListener('click', () => {
                const result = gdm.upgradePilot(pilotId);
                if (result.success) {
                    this.updateCurrencyDisplay();
                    refreshDetail();
                } else {
                    this.showToast(`升级失败: ${result.reason}`, 'error');
                }
            });
        }
        
        const promoteBtn = document.getElementById('pilotPromoteBtn');
        if (promoteBtn && !isMaxStars && hasEnoughForPromote) {
            promoteBtn.addEventListener('click', () => {
                const result = gdm.promotePilot(pilotId);
                if (result.success) {
                    this.updateCurrencyDisplay();
                    refreshDetail();
                } else {
                    this.showToast(`升星失败: ${result.reason}`, 'error');
                }
            });
        }
    }
    
    doGachaSingle() {
        const gdm = this.gameDataManager;
        if (gdm.currency < Constants.GACHA_COST.single) {
            this.showToast('钻石不足！', 'warning');
            return;
        }
        
        const pilot = gdm.gachaSingle();
        if (!pilot) {
            this.showToast('钻石不足！', 'warning');
            return;
        }
        
        this.updateCurrencyDisplay();
        this.renderGachaResults([pilot]);
    }
    
    doGachaTen() {
        const gdm = this.gameDataManager;
        if (gdm.currency < Constants.GACHA_COST.ten) {
            this.showToast('钻石不足！', 'warning');
            return;
        }
        
        const results = gdm.gachaTen();
        if (!results) {
            this.showToast('钻石不足！', 'warning');
            return;
        }
        
        this.updateCurrencyDisplay();
        this.renderGachaResults(results);
    }
    
    renderGachaResults(results) {
        const resultCards = document.getElementById('resultCards');
        resultCards.innerHTML = '';
        
        const getAvatarHtml = (pilot, size = 45) => {
            if (pilot && pilot.avatar) {
                return `<img src="${pilot.avatar}" alt="${pilot.name}" 
                    onerror="this.style.display='none'; this.parentElement.querySelector('.avatar-fallback').style.display='block';"
                    style="width:100%; height:100%; object-fit:cover; border-radius:50%;">
                    <span class="avatar-fallback" style="display:none; font-size:20px;">👩‍✈️</span>`;
            }
            return '<span style="font-size:20px;">👩‍✈️</span>';
        };
        
        results.forEach((pilot, index) => {
            setTimeout(() => {
                const card = document.createElement('div');
                const newBadge = pilot.isNew ? 'new-badge' : '';
                card.className = `gacha-card rarity-${pilot.rarity} ${newBadge}`;
                card.innerHTML = `
                    <div class="pilot-avatar rarity-${pilot.rarity}">${getAvatarHtml(pilot, 45)}</div>
                    <div class="pilot-name rarity-${pilot.rarity}">${pilot.name}</div>
                    <div class="pilot-skill">${pilot.skill}</div>
                `;
                resultCards.appendChild(card);
            }, index * 300);
        });
    }
    
    startGame(startWaveIndex = 0) {
        this.player = new Player(this.selectedShipType);
        
        this.gameDataManager.applyToPlayer(this.player);
        
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.explosions = [];
        
        this.waveIndex = startWaveIndex;
        const wavesPerLevel = Constants.DIFFICULTY_CONFIG.wavesPerLevel;
        this.level = Math.floor(this.waveIndex / wavesPerLevel) + 1;
        const waveInLevel = (this.waveIndex % wavesPerLevel) + 1;
        
        this.lastSpawnTime = 0;
        
        const waveConfig = Constants.WAVE_CONFIG[this.waveIndex % Constants.WAVE_CONFIG.length];
        this.enemiesRemaining = waveConfig.enemies.reduce((sum, e) => sum + e.count, 0);
        this.spawnDelay = waveConfig.delay;
        
        this.bombEffect = null;
        
        this.state = Constants.GAME_STATES.PLAYING;
        this.hideAllScreens();
        this.uiElements.hud.classList.remove('hidden');
        this.uiElements.mobileControls.classList.remove('hidden');
        
        if (this.waveIndex === 0) {
            this.showWaveAnnounce('关卡 1 - 第 1 波');
        } else {
            this.showWaveAnnounce(`关卡 ${this.level} - 第 ${waveInLevel} 波`);
        }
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
            this.showToast('请输入你的名字！', 'warning');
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
            this.showToast('分数已提交！', 'success');
        } catch (e) {
            this.showToast('提交失败，请稍后重试', 'error');
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}
