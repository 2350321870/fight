class Player extends Entity {
    constructor(shipType = 0) {
        const shipData = Constants.SHIP_TYPES[shipType] || Constants.SHIP_TYPES[0];
        const playerDims = Constants.PLAYER_DIMENSIONS;
        
        super(
            Constants.PLAYER_START_X,
            Constants.PLAYER_START_Y,
            playerDims.WIDTH,
            playerDims.HEIGHT
        );
        
        this.shipType = shipType;
        this.color = shipData.color;
        this.baseSpeed = shipData.speed;
        this.speed = shipData.speed;
        this.fireRate = shipData.fireRate;
        this.bulletSpeed = shipData.bulletSpeed;
        this.baseBulletDamage = shipData.bulletDamage;
        this.bulletColor = shipData.bulletColor;
        this.maxHp = shipData.maxHp;
        
        this.baseStats = { ...shipData.baseStats };
        
        this.hp = this.baseStats.hp;
        this.maxHpPerLife = this.baseStats.hp;
        
        this.totalStats = {
            hp: this.baseStats.hp,
            atk: this.baseStats.atk,
            def: this.baseStats.def,
            critRate: this.baseStats.critRate,
            critDmg: this.baseStats.critDmg,
            speed: this.baseSpeed
        };
        
        this.equipment = {
            weapon: null,
            armor: null,
            engine: null,
            chip: null
        };
        
        this.pilot = null;
        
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
        
        this.isRage = false;
        this.rageEndTime = 0;
        this.rageMultiplier = 2;
        
        this.wingmen = [];
        this.maxWingmen = 2;
        
        this.isCharging = false;
        this.chargeStartTime = 0;
        this.chargeLevel = 0;
        this.maxChargeLevel = 3;
        
        this.hasMagnet = false;
        this.magnetEndTime = 0;
        this.magnetRange = 200;
        
        this.trailParticles = [];
        this.trailTimer = 0;
        
        this.recalculateStats();
    }
    
    update(deltaTime, inputSystem) {
        if (!this.isActive) return;
        
        const direction = inputSystem.getDirection(this.x, this.y);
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
        if (this.isRage && now > this.rageEndTime) {
            this.isRage = false;
        }
        if (this.hasMagnet && now > this.magnetEndTime) {
            this.hasMagnet = false;
        }
        
        if (now - this.lastKillTime > Constants.COMBO_TIMEOUT) {
            this.combo = 0;
        }
        
        this.updateWingmen(deltaTime);
        
        this.trailTimer += deltaTime;
        if (this.trailTimer > 50) {
            this.trailTimer = 0;
            if (this.vx !== 0 || this.vy !== 0) {
                this.trailParticles.push({
                    x: this.x + Utils.random(-5, 5),
                    y: this.y + this.height / 2,
                    alpha: 1,
                    size: Utils.random(3, 6),
                    decay: 0.02 + Utils.random(0, 0.01)
                });
            }
        }
        
        this.trailParticles = this.trailParticles.filter(p => {
            p.alpha -= p.decay;
            p.y += 1;
            return p.alpha > 0;
        });
        
        if (this.isCharging) {
            const chargeTime = now - this.chargeStartTime;
            this.chargeLevel = Math.min(
                this.maxChargeLevel,
                Math.floor(chargeTime / 1000)
            );
        }
    }
    
    updateWingmen(deltaTime) {
        const time = Utils.getTimestamp();
        
        this.wingmen.forEach((wingman, index) => {
            const side = index === 0 ? -1 : 1;
            const offsetX = side * 50;
            const offsetY = 20;
            
            const targetX = this.x + offsetX;
            const targetY = this.y + offsetY;
            
            wingman.x += (targetX - wingman.x) * 0.1;
            wingman.y += (targetY - wingman.y) * 0.1;
            
            wingman.x += Math.sin(time * 0.005 + index) * 0.3;
            
            if (wingman.canFire(time)) {
                wingman.lastFireTime = time;
            }
        });
    }
    
    canFire(currentTime) {
        if (!this.isShooting) return false;
        
        const weaponConfig = Constants.WEAPON_LEVELS[this.weaponLevel];
        let actualFireRate = Math.min(this.fireRate, weaponConfig.fireRate);
        
        if (this.isRage) {
            actualFireRate *= 0.6;
        }
        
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
            
            const damageResult = this.calculateDamage();
            let bulletColor = this.bulletColor;
            
            if (this.isRage) {
                bulletColor = '#ff6600';
            }
            
            if (damageResult.isCrit) {
                bulletColor = '#ffff00';
            }
            
            const radians = Utils.degToRad(angle);
            const bullet = new Bullet(
                this.x,
                this.y - this.height / 2,
                this.bulletSpeed,
                damageResult.damage,
                bulletColor,
                true,
                Math.cos(radians) * this.bulletSpeed,
                Math.sin(radians) * this.bulletSpeed
            );
            
            if (this.isRage) {
                bullet.size = 6;
                bullet.isPiercing = true;
            }
            
            if (damageResult.isCrit) {
                bullet.isCrit = true;
                bullet.size = 5;
            }
            
            bullets.push(bullet);
        }
        
        this.wingmen.forEach(wingman => {
            const wingmanBullets = wingman.fire(currentTime);
            bullets.push(...wingmanBullets);
        });
        
        return bullets;
    }
    
    startCharge() {
        if (this.isCharging) return;
        this.isCharging = true;
        this.chargeStartTime = Utils.getTimestamp();
        this.chargeLevel = 0;
    }
    
    releaseCharge() {
        if (!this.isCharging) return null;
        
        const bullets = [];
        
        if (this.chargeLevel > 0) {
            const chargeDamage = this.bulletDamage * (this.chargeLevel + 1) * 3;
            const chargeSpeed = this.bulletSpeed * 0.8;
            
            if (this.chargeLevel >= 3) {
                for (let i = -4; i <= 4; i++) {
                    const angle = -90 + i * 10;
                    const radians = Utils.degToRad(angle);
                    const bullet = new Bullet(
                        this.x,
                        this.y - this.height / 2,
                        chargeSpeed,
                        chargeDamage,
                        '#ffff00',
                        true,
                        Math.cos(radians) * chargeSpeed,
                        Math.sin(radians) * chargeSpeed
                    );
                    bullet.size = 8;
                    bullet.isPiercing = true;
                    bullet.isCharged = true;
                    bullets.push(bullet);
                }
            } else if (this.chargeLevel >= 2) {
                for (let i = -2; i <= 2; i++) {
                    const angle = -90 + i * 15;
                    const radians = Utils.degToRad(angle);
                    const bullet = new Bullet(
                        this.x,
                        this.y - this.height / 2,
                        chargeSpeed,
                        chargeDamage,
                        '#00ffff',
                        true,
                        Math.cos(radians) * chargeSpeed,
                        Math.sin(radians) * chargeSpeed
                    );
                    bullet.size = 7;
                    bullet.isPiercing = true;
                    bullet.isCharged = true;
                    bullets.push(bullet);
                }
            } else {
                const bullet = new Bullet(
                    this.x,
                    this.y - this.height / 2,
                    chargeSpeed,
                    chargeDamage,
                    '#ffffff',
                    true,
                    0,
                    -chargeSpeed
                );
                bullet.size = 10;
                bullet.isPiercing = true;
                bullet.isCharged = true;
                bullets.push(bullet);
            }
        }
        
        this.isCharging = false;
        this.chargeLevel = 0;
        
        return bullets;
    }
    
    recalculateStats() {
        this.totalStats = {
            hp: this.baseStats.hp,
            atk: this.baseStats.atk,
            def: this.baseStats.def,
            critRate: this.baseStats.critRate,
            critDmg: this.baseStats.critDmg,
            speed: this.baseSpeed
        };
        
        for (const slot in this.equipment) {
            const equip = this.equipment[slot];
            if (equip) {
                this.addEquipmentStats(equip);
            }
        }
        
        if (this.pilot) {
            this.addPilotStats(this.pilot);
        }
        
        this.speed = this.totalStats.speed;
        this.maxHpPerLife = this.totalStats.hp;
    }
    
    addEquipmentStats(equip) {
        if (equip.atk) this.totalStats.atk += equip.atk;
        if (equip.def) this.totalStats.def += equip.def;
        if (equip.hp) this.totalStats.hp += equip.hp;
        if (equip.speed) this.totalStats.speed += equip.speed;
        if (equip.critRate) this.totalStats.critRate += equip.critRate;
        if (equip.critDmg) this.totalStats.critDmg += equip.critDmg;
    }
    
    addPilotStats(pilot) {
        const stats = pilot.stats;
        if (stats.atk) this.totalStats.atk += stats.atk;
        if (stats.def) this.totalStats.def += stats.def;
        if (stats.hp) this.totalStats.hp += stats.hp;
        if (stats.speed) this.totalStats.speed += stats.speed;
        if (stats.critRate) this.totalStats.critRate += stats.critRate;
        if (stats.critDmg) this.totalStats.critDmg += stats.critDmg;
    }
    
    takeDamage(baseDamage = 10) {
        if (this.invincible) return false;
        
        if (this.hasShield) {
            this.hasShield = false;
            return false;
        }
        
        if (this.isRage) {
            this.isRage = false;
            this.setInvincible(1000);
            return false;
        }
        
        const actualDamage = Math.max(1, baseDamage - this.totalStats.def);
        this.hp -= actualDamage;
        
        if (this.hp <= 0) {
            this.lives--;
            
            if (this.lives <= 0) {
                this.isActive = false;
                return true;
            }
            
            this.hp = this.maxHpPerLife;
            this.setInvincible();
            this.downgradeWeapon();
            
            if (this.isRage) {
                this.isRage = false;
            }
        }
        
        return false;
    }
    
    calculateDamage() {
        let baseDamage = this.totalStats.atk + this.baseBulletDamage;
        
        if (this.isRage) {
            baseDamage *= this.rageMultiplier;
        }
        
        const isCrit = Math.random() < this.totalStats.critRate;
        let finalDamage = baseDamage;
        
        if (isCrit) {
            finalDamage *= this.totalStats.critDmg;
        }
        
        return {
            damage: Math.floor(finalDamage),
            isCrit: isCrit
        };
    }
    
    equipItem(slot, item) {
        this.equipment[slot] = item;
        this.recalculateStats();
    }
    
    unequipItem(slot) {
        this.equipment[slot] = null;
        this.recalculateStats();
    }
    
    setPilot(pilot) {
        this.pilot = pilot;
        this.recalculateStats();
    }
    
    removePilot() {
        this.pilot = null;
        this.recalculateStats();
    }
    
    setInvincible(duration = 2000) {
        this.invincible = true;
        this.invincibleEndTime = Utils.getTimestamp() + duration;
    }
    
    setShield(duration = 8000) {
        this.hasShield = true;
        this.shieldEndTime = Utils.getTimestamp() + duration;
    }
    
    setRage(duration = 10000) {
        this.isRage = true;
        this.rageEndTime = Utils.getTimestamp() + duration;
    }
    
    setMagnet(duration = 8000) {
        this.hasMagnet = true;
        this.magnetEndTime = Utils.getTimestamp() + duration;
    }
    
    addWingman() {
        if (this.wingmen.length >= this.maxWingmen) {
            return false;
        }
        
        const side = this.wingmen.length === 0 ? -1 : 1;
        const wingman = new Wingman(
            this.x + side * 50,
            this.y + 20,
            this.bulletColor
        );
        
        this.wingmen.push(wingman);
        return true;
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
        
        if (this.wingmen.length > 0) {
            this.wingmen.pop();
        }
    }
    
    addScore(points) {
        const now = Utils.getTimestamp();
        
        if (now - this.lastKillTime < Constants.COMBO_TIMEOUT) {
            this.combo++;
            if (this.combo > this.maxCombo) {
                this.maxCombo = this.combo;
            }
            let comboMultiplier = 1 + this.combo * 0.1;
            if (this.isRage) {
                comboMultiplier *= 1.5;
            }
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
    
    getRageRemaining() {
        if (!this.isRage) return 0;
        return Math.max(0, this.rageEndTime - Utils.getTimestamp());
    }
    
    getShieldRemaining() {
        if (!this.hasShield) return 0;
        return Math.max(0, this.shieldEndTime - Utils.getTimestamp());
    }
    
    getMagnetRemaining() {
        if (!this.hasMagnet) return 0;
        return Math.max(0, this.magnetEndTime - Utils.getTimestamp());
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
        this.isRage = false;
        this.hasMagnet = false;
        this.wingmen = [];
        this.trailParticles = [];
        this.combo = 0;
        this.maxCombo = 0;
        this.lastFireTime = 0;
        this.isCharging = false;
        this.chargeLevel = 0;
    }
}

class Wingman {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 25;
        this.color = color;
        this.lastFireTime = 0;
        this.fireRate = 300;
        this.bulletSpeed = 8;
        this.bulletDamage = 1;
    }
    
    canFire(currentTime) {
        return currentTime - this.lastFireTime >= this.fireRate;
    }
    
    fire(currentTime) {
        this.lastFireTime = currentTime;
        
        const bullets = [];
        const bullet = new Bullet(
            this.x,
            this.y - this.height / 2,
            this.bulletSpeed,
            this.bulletDamage,
            this.color,
            true,
            0,
            -this.bulletSpeed
        );
        bullet.size = 3;
        bullets.push(bullet);
        
        return bullets;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Player;
    module.exports.Wingman = Wingman;
}
