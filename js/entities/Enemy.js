class Enemy extends Entity {
    constructor(type = 'SMALL', x, y, waveIndex = 0) {
        const enemyData = Constants.ENEMY_TYPES[type] || Constants.ENEMY_TYPES.SMALL;
        
        const isBoss = type === 'BOSS' || type === 'MINI_BOSS';
        const scaling = Enemy.getScaling(type, waveIndex);
        
        const scaledHp = Math.floor(enemyData.hp * scaling.hp);
        const scaledSpeed = enemyData.speed * scaling.speed;
        const scaledScore = Math.floor(enemyData.score * scaling.score);
        const scaledBulletDamage = Math.floor(enemyData.bulletDamage * scaling.bulletDamage);
        const scaledBulletSpeed = enemyData.bulletSpeed * Math.min(scaling.speed, 1.5);
        
        const scaledFireRate = isBoss 
            ? Math.max(300, enemyData.fireRate * Math.max(0.7, 1 - (scaling.hp - 1) * 0.05))
            : enemyData.fireRate;
        
        const startX = x || Utils.random(enemyData.width / 2, Constants.CANVAS_WIDTH - enemyData.width / 2);
        const startY = y || -50;
        
        super(startX, startY, enemyData.width, enemyData.height);
        
        this.type = enemyData.name;
        this.hp = scaledHp;
        this.maxHp = scaledHp;
        this.speed = scaledSpeed;
        this.score = scaledScore;
        this.color = enemyData.color;
        this.fireRate = Math.floor(scaledFireRate);
        this.bulletSpeed = scaledBulletSpeed;
        this.bulletDamage = scaledBulletDamage;
        
        this.waveIndex = waveIndex;
        this.scaling = scaling;
        this.isBossEnemy = isBoss;
        
        this.lastFireTime = Utils.getTimestamp();
        
        this.moveTimer = 0;
        this.directionX = Utils.random(-1, 1);
        
        this.phase = Utils.random(0, Math.PI * 2);
        this.phaseSpeed = Utils.random(0.02, 0.05);
        
        this.sineAmplitude = Utils.random(50, 100);
        this.sineSpeed = Utils.random(0.01, 0.03);
        
        this.isPaused = false;
        this.pauseTimer = 0;
        this.pauseDuration = Utils.randomInt(500, 1500);
        this.pauseInterval = Utils.randomInt(2000, 4000);
        
        this.dashTimer = 0;
        this.isDashing = false;
        this.dashDirection = 0;
        
        this.startX = this.x;
        this.totalDistance = 0;
        
        this.movePattern = this.getMovePatternByType();
        
        this.reappearCount = 0;
        this.maxReappears = 1;
        
        if (this.type === 'boss' || this.type === 'miniboss') {
            this.y = -this.height;
            this.targetY = this.type === 'miniboss' ? 80 : 100;
            this.isEntering = true;
            
            this.skillCooldownTimer = 0;
            this.skillCooldownDuration = this.type === 'miniboss' ? 4000 : 3000;
            this.isChargingSkill = false;
            this.chargingSkillTimer = 0;
            this.chargingSkillDuration = 800;
            this.currentChargingSkill = null;
            
            this.spiralAngle = 0;
            this.lastUsedSkill = null;
        }
    }
    
    static getScaling(type, waveIndex) {
        const isBoss = type === 'BOSS' || type === 'MINI_BOSS';
        const wavesPerLevel = Constants.DIFFICULTY_CONFIG.wavesPerLevel;
        
        const level = Math.floor(waveIndex / wavesPerLevel) + 1;
        const waveInLevel = waveIndex % wavesPerLevel;
        
        const config = isBoss 
            ? Constants.DIFFICULTY_CONFIG.bossScaling 
            : Constants.DIFFICULTY_CONFIG.normalEnemyScaling;
        
        const getMultiplier = (stat) => {
            const levelMult = 1 + (level - 1) * config[stat].levelMultiplier;
            const waveMult = 1 + waveInLevel * config[stat].waveMultiplier;
            return levelMult * waveMult;
        };
        
        return {
            hp: getMultiplier('hp'),
            bulletDamage: getMultiplier('bulletDamage'),
            speed: getMultiplier('speed'),
            score: getMultiplier('score')
        };
    }
    
    getMovePatternByType() {
        switch (this.type) {
            case 'small':
                return 'wobble';
            case 'medium':
                return 'zigzag';
            case 'large':
                return 'sine';
            case 'boss':
            case 'miniboss':
                return 'bossPattern';
            default:
                return 'straight';
        }
    }
    
    update(deltaTime, playerX, playerY) {
        if (!this.isActive) return;
        
        if ((this.type === 'boss' || this.type === 'miniboss') && this.isEntering) {
            this.y += this.speed;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.isEntering = false;
            }
            return;
        }
        
        this.moveTimer += deltaTime;
        this.phase += this.phaseSpeed;
        
        if (this.movePattern === 'straight') {
            this.y += this.speed;
            
        } else if (this.movePattern === 'wobble') {
            this.y += this.speed;
            this.x += Math.sin(this.phase) * 0.5;
            
            this.dashTimer += deltaTime;
            if (!this.isDashing && this.dashTimer > 2000) {
                if (Utils.chance(0.3)) {
                    this.isDashing = true;
                    this.dashTimer = 0;
                    this.dashDirection = playerX > this.x ? 1 : -1;
                }
            }
            
            if (this.isDashing) {
                this.x += this.dashDirection * 3;
                if (this.dashTimer > 300) {
                    this.isDashing = false;
                    this.dashTimer = 0;
                }
            }
            
            if (this.x < this.width / 2) {
                this.x = this.width / 2;
                this.dashDirection = 1;
            }
            if (this.x > Constants.CANVAS_WIDTH - this.width / 2) {
                this.x = Constants.CANVAS_WIDTH - this.width / 2;
                this.dashDirection = -1;
            }
            
        } else if (this.movePattern === 'zigzag') {
            this.y += this.speed * 0.8;
            
            if (this.moveTimer > 800) {
                this.moveTimer = 0;
                this.directionX *= -1;
            }
            
            this.x += this.directionX * this.speed * 1.5;
            
            if (this.x < this.width / 2) {
                this.x = this.width / 2;
                this.directionX = 1;
            }
            if (this.x > Constants.CANVAS_WIDTH - this.width / 2) {
                this.x = Constants.CANVAS_WIDTH - this.width / 2;
                this.directionX = -1;
            }
            
        } else if (this.movePattern === 'sine') {
            this.y += this.speed;
            
            this.totalDistance += this.speed;
            const sineOffset = Math.sin(this.totalDistance * this.sineSpeed) * this.sineAmplitude;
            this.x = this.startX + sineOffset;
            
            if (this.x < this.width / 2) {
                this.x = this.width / 2;
                this.startX = this.x;
                this.totalDistance = 0;
            }
            if (this.x > Constants.CANVAS_WIDTH - this.width / 2) {
                this.x = Constants.CANVAS_WIDTH - this.width / 2;
                this.startX = this.x;
                this.totalDistance = 0;
            }
            
            const distToPlayer = Utils.distance(this.x, this.y, playerX, playerY);
            if (distToPlayer < 200 && Utils.chance(0.02)) {
                const dx = playerX - this.x;
                if (Math.abs(dx) > 20) {
                    this.startX += (dx > 0 ? 5 : -5);
                }
            }
            
        } else if (this.movePattern === 'bossPattern') {
            if (!this.isPaused) {
                this.pauseTimer += deltaTime;
                
                this.y = this.targetY + Math.sin(this.phase * 0.5) * 30;
                
                if (this.moveTimer > 600) {
                    this.moveTimer = 0;
                    this.directionX *= -1;
                }
                
                this.x += this.directionX * this.speed * 2;
                
                if (this.x < this.width / 2 + 50) {
                    this.x = this.width / 2 + 50;
                    this.directionX = 1;
                }
                if (this.x > Constants.CANVAS_WIDTH - this.width / 2 - 50) {
                    this.x = Constants.CANVAS_WIDTH - this.width / 2 - 50;
                    this.directionX = -1;
                }
                
                if (this.isChargingSkill) {
                    this.chargingSkillTimer += deltaTime;
                    if (this.chargingSkillTimer >= this.chargingSkillDuration) {
                        this.isChargingSkill = false;
                        this.chargingSkillTimer = 0;
                    }
                } else {
                    this.skillCooldownTimer += deltaTime;
                    if (this.skillCooldownTimer >= this.skillCooldownDuration && Utils.chance(0.03)) {
                        this.isChargingSkill = true;
                        this.chargingSkillTimer = 0;
                        
                        const skillPool = ['ring', 'spiral', 'homing', 'cross'];
                        if (this.lastUsedSkill) {
                            const idx = skillPool.indexOf(this.lastUsedSkill);
                            if (idx > -1) {
                                skillPool.splice(idx, 1);
                            }
                        }
                        this.currentChargingSkill = skillPool[Utils.randomInt(0, skillPool.length - 1)];
                    }
                }
                
                if (this.pauseTimer > this.pauseInterval) {
                    if (Utils.chance(0.05)) {
                        this.isPaused = true;
                        this.pauseTimer = 0;
                    }
                }
            } else {
                this.pauseTimer += deltaTime;
                if (this.pauseTimer > this.pauseDuration) {
                    this.isPaused = false;
                    this.pauseTimer = 0;
                    this.pauseDuration = Utils.randomInt(800, 2000);
                    this.pauseInterval = Utils.randomInt(3000, 6000);
                }
            }
        }
    }
    
    canFire(currentTime) {
        if (this.isEntering) return false;
        if (this.isPaused) return false;
        
        if ((this.type === 'boss' || this.type === 'miniboss') && this.currentChargingSkill && this.chargingSkillTimer === 0) {
            return true;
        }
        
        return currentTime - this.lastFireTime >= this.fireRate;
    }
    
    fire(currentTime, playerX, playerY) {
        this.lastFireTime = currentTime;
        
        const bullets = [];
        
        if (this.type === 'boss' || this.type === 'miniboss') {
            if (this.currentChargingSkill && this.chargingSkillTimer === 0) {
                const skill = this.currentChargingSkill;
                this.lastUsedSkill = skill;
                this.skillCooldownTimer = 0;
                this.currentChargingSkill = null;
                
                switch (skill) {
                    case 'ring':
                        bullets.push(...this.createRingBarrage(playerX, playerY));
                        break;
                    case 'spiral':
                        bullets.push(...this.createSpiralBarrage(playerX, playerY));
                        break;
                    case 'homing':
                        bullets.push(...this.createHomingBarrage(playerX, playerY));
                        break;
                    case 'cross':
                        bullets.push(...this.createCrossBarrage(playerX, playerY));
                        break;
                }
            } else {
                const pattern = Utils.randomInt(0, 4);
                
                switch (pattern) {
                    case 0:
                        for (let i = -3; i <= 3; i++) {
                            const angle = 90 + i * 25;
                            const radians = Utils.degToRad(angle);
                            const bullet = new Bullet(
                                this.x,
                                this.y + this.height / 2,
                                this.bulletSpeed,
                                this.bulletDamage,
                                '#ff0066',
                                false,
                                Math.cos(radians) * this.bulletSpeed,
                                Math.sin(radians) * this.bulletSpeed,
                                true
                            );
                            bullets.push(bullet);
                        }
                        break;
                        
                    case 1:
                        const angles = [70, 80, 90, 100, 110];
                        for (const angle of angles) {
                            const radians = Utils.degToRad(angle);
                            const bullet = new Bullet(
                                this.x,
                                this.y + this.height / 2,
                                this.bulletSpeed * 1.2,
                                this.bulletDamage,
                                '#ff6600',
                                false,
                                Math.cos(radians) * this.bulletSpeed * 1.2,
                                Math.sin(radians) * this.bulletSpeed * 1.2,
                                true
                            );
                            bullets.push(bullet);
                        }
                        break;
                        
                    case 2:
                        const dx = playerX - this.x;
                        const dy = playerY - this.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        
                        if (dist > 0) {
                            const baseAngle = Math.atan2(dy, dx);
                            for (let i = -1; i <= 1; i++) {
                                const angle = baseAngle + i * 0.2;
                                const bullet = new Bullet(
                                    this.x,
                                    this.y + this.height / 2,
                                    this.bulletSpeed * 1.3,
                                    this.bulletDamage,
                                    '#ffff00',
                                    false,
                                    Math.cos(angle) * this.bulletSpeed * 1.3,
                                    Math.sin(angle) * this.bulletSpeed * 1.3,
                                    true
                                );
                                bullets.push(bullet);
                            }
                        }
                        break;
                        
                    case 3:
                        const spreadAngles = [85, 90, 95, 80, 100];
                        const colors = ['#ff00ff', '#ff0066', '#ff6600', '#ffff00', '#00ffff'];
                        for (let i = 0; i < spreadAngles.length; i++) {
                            const radians = Utils.degToRad(spreadAngles[i]);
                            const speed = this.bulletSpeed * (1 + i * 0.1);
                            const bullet = new Bullet(
                                this.x,
                                this.y + this.height / 2,
                                speed,
                                this.bulletDamage,
                                colors[i],
                                false,
                                Math.cos(radians) * speed,
                                Math.sin(radians) * speed,
                                true
                            );
                            bullets.push(bullet);
                        }
                        break;
                }
            }
        } else {
            const dx = playerX - this.x;
            const dy = playerY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            let vx = 0;
            let vy = this.bulletSpeed;
            
            if (dist > 0 && this.type !== 'small') {
                const accuracy = this.type === 'large' ? 0.7 : 0.4;
                const randomOffset = Utils.random(-0.3, 0.3);
                vx = (dx / dist) * this.bulletSpeed * accuracy + randomOffset;
                vy = Math.max(Math.abs(vy), Math.abs((dy / dist) * this.bulletSpeed * accuracy));
            }
            
            const bulletColor = this.type === 'large' ? '#aa00ff' : 
                               this.type === 'medium' ? '#ffaa00' : '#ff4444';
            
            const bullet = new Bullet(
                this.x,
                this.y + this.height / 2,
                this.bulletSpeed,
                this.bulletDamage,
                bulletColor,
                false,
                vx,
                vy,
                false
            );
            bullets.push(bullet);
            
            if (this.type === 'large' && Utils.chance(0.4)) {
                const bullet2 = new Bullet(
                    this.x - 15,
                    this.y + this.height / 2,
                    this.bulletSpeed,
                    this.bulletDamage,
                    '#aa00ff',
                    false,
                    -0.5,
                    this.bulletSpeed,
                    false
                );
                const bullet3 = new Bullet(
                    this.x + 15,
                    this.y + this.height / 2,
                    this.bulletSpeed,
                    this.bulletDamage,
                    '#aa00ff',
                    false,
                    0.5,
                    this.bulletSpeed,
                    false
                );
                bullets.push(bullet2, bullet3);
            }
        }
        
        return bullets;
    }
    
    createRingBarrage(playerX, playerY) {
        const bullets = [];
        const bulletCount = this.type === 'miniboss' ? 12 : 16;
        const speed = this.bulletSpeed * 0.9;
        
        for (let i = 0; i < bulletCount; i++) {
            const angle = (360 / bulletCount) * i;
            const radians = Utils.degToRad(angle);
            
            const bullet = new Bullet(
                this.x,
                this.y + this.height / 2,
                speed,
                this.bulletDamage,
                '#ff00ff',
                false,
                Math.cos(radians) * speed,
                Math.sin(radians) * speed,
                true
            );
            bullets.push(bullet);
        }
        
        return bullets;
    }
    
    createSpiralBarrage(playerX, playerY) {
        const bullets = [];
        const arms = this.type === 'miniboss' ? 2 : 3;
        const bulletsPerArm = this.type === 'miniboss' ? 4 : 5;
        const baseSpeed = this.bulletSpeed * 0.85;
        
        this.spiralAngle += 0.5;
        
        for (let arm = 0; arm < arms; arm++) {
            const armAngle = this.spiralAngle + (360 / arms) * arm;
            
            for (let i = 0; i < bulletsPerArm; i++) {
                const angle = armAngle + i * 15;
                const radians = Utils.degToRad(angle);
                const speed = baseSpeed + i * 0.4;
                
                const bullet = new Bullet(
                    this.x,
                    this.y + this.height / 2,
                    speed,
                    this.bulletDamage,
                    '#00ffff',
                    false,
                    Math.cos(radians) * speed,
                    Math.sin(radians) * speed,
                    true
                );
                bullets.push(bullet);
            }
        }
        
        return bullets;
    }
    
    createHomingBarrage(playerX, playerY) {
        const bullets = [];
        const missileCount = this.type === 'miniboss' ? 3 : 4;
        
        for (let i = 0; i < missileCount; i++) {
            const offsetX = (i - 2) * 20;
            const angle = 90 + (i - 2) * 15;
            const radians = Utils.degToRad(angle);
            const speed = this.bulletSpeed * 1.1;
            
            const bullet = new Bullet(
                this.x + offsetX,
                this.y + this.height / 2,
                speed,
                this.bulletDamage,
                '#ff4400',
                false,
                Math.cos(radians) * speed,
                Math.sin(radians) * speed,
                true
            );
            
            bullet.setHoming(playerX, playerY);
            bullet.homingTurnSpeed = 0.04;
            bullet.homingLifetime = 4000;
            
            bullets.push(bullet);
        }
        
        return bullets;
    }
    
    createCrossBarrage(playerX, playerY) {
        const bullets = [];
        const isMiniBoss = this.type === 'miniboss';
        const linesPerCross = isMiniBoss ? 2 : 3;
        const bulletsPerLine = isMiniBoss ? 4 : 5;
        const baseSpeed = this.bulletSpeed * 0.95;
        
        const crosses = [
            { angle1: 45, angle2: 135, color: '#ff0066' }
        ];
        
        for (const cross of crosses) {
            for (let line = 0; line < linesPerCross; line++) {
                const angleOffset1 = cross.angle1 + (line - Math.floor(linesPerCross / 2)) * 12;
                const angleOffset2 = cross.angle2 + (line - Math.floor(linesPerCross / 2)) * 12;
                
                for (let i = 0; i < bulletsPerLine; i++) {
                    const radians1 = Utils.degToRad(angleOffset1);
                    const speed1 = baseSpeed + i * 0.3;
                    
                    const bullet1 = new Bullet(
                        this.x,
                        this.y + this.height / 2,
                        speed1,
                        this.bulletDamage,
                        cross.color,
                        false,
                        Math.cos(radians1) * speed1,
                        Math.sin(radians1) * speed1,
                        true
                    );
                    bullets.push(bullet1);
                    
                    const radians2 = Utils.degToRad(angleOffset2);
                    const speed2 = baseSpeed + i * 0.3;
                    
                    const bullet2 = new Bullet(
                        this.x,
                        this.y + this.height / 2,
                        speed2,
                        this.bulletDamage,
                        cross.color,
                        false,
                        Math.cos(radians2) * speed2,
                        Math.sin(radians2) * speed2,
                        true
                    );
                    bullets.push(bullet2);
                }
            }
        }
        
        return bullets;
    }
    
    takeDamage(damage) {
        this.hp -= damage;
        
        if (this.hp <= 0) {
            this.isActive = false;
            return true;
        }
        
        return false;
    }
    
    shouldDropPowerUp() {
        if (this.type === 'boss' || this.type === 'miniboss') {
            return true;
        }
        
        const dropChance = this.type === 'large' ? 0.4 : 
                          this.type === 'medium' ? 0.2 : 0.1;
        
        return Utils.chance(dropChance);
    }
    
    shouldDropEquipment() {
        const typeUpper = this.type.toUpperCase();
        const config = Constants.EQUIPMENT_DROP_CONFIG[typeUpper];
        
        if (!config) {
            return false;
        }
        
        return Utils.chance(config.dropChance);
    }
    
    getEquipmentDropCount() {
        if (this.type === 'boss') {
            const config = Constants.EQUIPMENT_DROP_CONFIG.BOSS;
            return Utils.randomInt(config.dropCount[0], config.dropCount[1]);
        } else if (this.type === 'miniboss') {
            const config = Constants.EQUIPMENT_DROP_CONFIG.MINI_BOSS;
            return Utils.randomInt(config.dropCount[0], config.dropCount[1]);
        }
        return 1;
    }
    
    getEquipmentDropRarity() {
        const typeUpper = this.type.toUpperCase();
        const config = Constants.EQUIPMENT_DROP_CONFIG[typeUpper];
        
        if (!config) {
            return 'COMMON';
        }
        
        return Utils.getRandomRarityFromConfig(config.rarities);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Enemy;
}
