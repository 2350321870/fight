class Player extends Entity {
    constructor(shipType = 0) {
        const shipData = Constants.SHIP_TYPES[shipType] || Constants.SHIP_TYPES[0];
        
        super(
            Constants.PLAYER_START_X,
            Constants.PLAYER_START_Y,
            40,
            50
        );
        
        this.shipType = shipType;
        this.color = shipData.color;
        this.speed = shipData.speed;
        this.fireRate = shipData.fireRate;
        this.bulletSpeed = shipData.bulletSpeed;
        this.bulletDamage = shipData.bulletDamage;
        this.bulletColor = shipData.bulletColor;
        this.maxHp = shipData.maxHp;
        
        this.lives = Constants.PLAYER_INITIAL_LIVES;
        this.bombs = Constants.PLAYER_INITIAL_BOMBS;
        this.weaponLevel = 0;
        this.score = 0;
        this.kills = 0;
        
        this.invincible = false;
        this.invincibleEndTime = 0;
        this.hasShield = false;
        this.shieldEndTime = 0;
        
        this.lastFireTime = 0;
        this.isShooting = false;
        
        this.combo = 0;
        this.maxCombo = 0;
        this.lastKillTime = 0;
    }
    
    update(deltaTime, inputSystem) {
        if (!this.isActive) return;
        
        const direction = inputSystem.getDirection();
        this.vx = direction.x * this.speed;
        this.vy = direction.y * this.speed;
        
        this.x += this.vx;
        this.y += this.vy;
        
        CollisionSystem.clampToBounds(this, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
        
        this.isShooting = inputSystem.wantsShoot();
        
        const now = Utils.getTimestamp();
        if (this.invincible && now > this.invincibleEndTime) {
            this.invincible = false;
        }
        if (this.hasShield && now > this.shieldEndTime) {
            this.hasShield = false;
        }
        
        if (now - this.lastKillTime > Constants.COMBO_TIMEOUT) {
            this.combo = 0;
        }
    }
    
    canFire(currentTime) {
        if (!this.isShooting) return false;
        
        const weaponConfig = Constants.WEAPON_LEVELS[this.weaponLevel];
        const actualFireRate = Math.min(this.fireRate, weaponConfig.fireRate);
        
        return currentTime - this.lastFireTime >= actualFireRate;
    }
    
    fire(currentTime) {
        this.lastFireTime = currentTime;
        
        const bullets = [];
        const weaponConfig = Constants.WEAPON_LEVELS[this.weaponLevel];
        const bulletCount = weaponConfig.bulletCount;
        const spread = weaponConfig.spread;
        
        for (let i = 0; i < bulletCount; i++) {
            let angle = -90;
            
            if (bulletCount === 2) {
                angle = i === 0 ? -90 - spread : -90 + spread;
            } else if (bulletCount === 3) {
                if (i === 0) angle = -90 - spread;
                else if (i === 1) angle = -90;
                else angle = -90 + spread;
            }
            
            const radians = Utils.degToRad(angle);
            const bullet = new Bullet(
                this.x,
                this.y - this.height / 2,
                this.bulletSpeed,
                this.bulletDamage,
                this.bulletColor,
                true,
                Math.cos(radians) * this.bulletSpeed,
                Math.sin(radians) * this.bulletSpeed
            );
            bullets.push(bullet);
        }
        
        return bullets;
    }
    
    takeDamage() {
        if (this.invincible) return false;
        
        if (this.hasShield) {
            this.hasShield = false;
            return false;
        }
        
        this.lives--;
        
        if (this.lives <= 0) {
            this.isActive = false;
            return true;
        }
        
        this.setInvincible();
        this.downgradeWeapon();
        
        return false;
    }
    
    setInvincible(duration = 2000) {
        this.invincible = true;
        this.invincibleEndTime = Utils.getTimestamp() + duration;
    }
    
    setShield(duration = 5000) {
        this.hasShield = true;
        this.shieldEndTime = Utils.getTimestamp() + duration;
    }
    
    upgradeWeapon() {
        if (this.weaponLevel < Constants.PLAYER_MAX_WEAPON_LEVEL - 1) {
            this.weaponLevel++;
        }
    }
    
    downgradeWeapon() {
        if (this.weaponLevel > 0) {
            this.weaponLevel--;
        }
    }
    
    addScore(points) {
        const now = Utils.getTimestamp();
        
        if (now - this.lastKillTime < Constants.COMBO_TIMEOUT) {
            this.combo++;
            if (this.combo > this.maxCombo) {
                this.maxCombo = this.combo;
            }
            const comboMultiplier = 1 + this.combo * 0.1;
            points = Math.floor(points * comboMultiplier);
        } else {
            this.combo = 1;
        }
        
        this.score += points;
        this.lastKillTime = now;
    }
    
    addKill() {
        this.kills++;
    }
    
    addLife() {
        this.lives = Math.min(this.lives + 1, 5);
    }
    
    addBomb() {
        this.bombs = Math.min(this.bombs + 1, 5);
    }
    
    useBomb() {
        if (this.bombs > 0) {
            this.bombs--;
            return true;
        }
        return false;
    }
    
    getWeaponLevelName() {
        return Constants.WEAPON_LEVELS[this.weaponLevel].name;
    }
    
    reset() {
        this.x = Constants.PLAYER_START_X;
        this.y = Constants.PLAYER_START_Y;
        this.vx = 0;
        this.vy = 0;
        this.isActive = true;
        this.lives = Constants.PLAYER_INITIAL_LIVES;
        this.bombs = Constants.PLAYER_INITIAL_BOMBS;
        this.weaponLevel = 0;
        this.score = 0;
        this.kills = 0;
        this.invincible = false;
        this.hasShield = false;
        this.combo = 0;
        this.maxCombo = 0;
        this.lastFireTime = 0;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Player;
}
