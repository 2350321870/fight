class Enemy extends Entity {
    constructor(type = 'SMALL', x, y) {
        const enemyData = Constants.ENEMY_TYPES[type] || Constants.ENEMY_TYPES.SMALL;
        
        super(
            x || Utils.random(enemyData.width / 2, Constants.CANVAS_WIDTH - enemyData.width / 2),
            y || -50,
            enemyData.width,
            enemyData.height
        );
        
        this.type = enemyData.name;
        this.hp = enemyData.hp;
        this.maxHp = enemyData.hp;
        this.speed = enemyData.speed;
        this.score = enemyData.score;
        this.color = enemyData.color;
        this.fireRate = enemyData.fireRate;
        this.bulletSpeed = enemyData.bulletSpeed;
        this.bulletDamage = enemyData.bulletDamage;
        
        this.lastFireTime = Utils.getTimestamp();
        
        this.movePattern = this.type === 'boss' ? 'zigzag' : 'straight';
        this.moveTimer = 0;
        this.directionX = Utils.random(-1, 1);
        
        if (this.type === 'boss') {
            this.y = -this.height;
            this.targetY = 100;
            this.isEntering = true;
        }
    }
    
    update(deltaTime, playerX, playerY) {
        if (!this.isActive) return;
        
        if (this.type === 'boss' && this.isEntering) {
            this.y += this.speed;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.isEntering = false;
            }
            return;
        }
        
        this.moveTimer += deltaTime;
        
        if (this.movePattern === 'straight') {
            this.y += this.speed;
        } else if (this.movePattern === 'zigzag') {
            this.y += this.speed * 0.5;
            
            if (this.moveTimer > 1000) {
                this.moveTimer = 0;
                this.directionX *= -1;
            }
            
            this.x += this.directionX * this.speed;
            
            if (this.x < this.width / 2) {
                this.x = this.width / 2;
                this.directionX = 1;
            }
            if (this.x > Constants.CANVAS_WIDTH - this.width / 2) {
                this.x = Constants.CANVAS_WIDTH - this.width / 2;
                this.directionX = -1;
            }
        } else if (this.movePattern === 'chase') {
            const dx = playerX - this.x;
            const dy = playerY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 0) {
                this.x += (dx / dist) * this.speed * 0.5;
                this.y += this.speed;
            }
        }
    }
    
    canFire(currentTime) {
        if (this.isEntering) return false;
        return currentTime - this.lastFireTime >= this.fireRate;
    }
    
    fire(currentTime, playerX, playerY) {
        this.lastFireTime = currentTime;
        
        const bullets = [];
        
        if (this.type === 'boss') {
            for (let i = -2; i <= 2; i++) {
                const angle = 90 + i * 20;
                const radians = Utils.degToRad(angle);
                const bullet = new Bullet(
                    this.x,
                    this.y + this.height / 2,
                    this.bulletSpeed,
                    this.bulletDamage,
                    '#ff0066',
                    false,
                    Math.cos(radians) * this.bulletSpeed,
                    Math.sin(radians) * this.bulletSpeed
                );
                bullets.push(bullet);
            }
        } else {
            const dx = playerX - this.x;
            const dy = playerY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            let vx = 0;
            let vy = this.bulletSpeed;
            
            if (dist > 0 && this.type !== 'small') {
                vx = (dx / dist) * this.bulletSpeed * 0.5;
                vy = Math.max(Math.abs(vy), Math.abs((dy / dist) * this.bulletSpeed));
            }
            
            const bullet = new Bullet(
                this.x,
                this.y + this.height / 2,
                this.bulletSpeed,
                this.bulletDamage,
                '#ff4444',
                false,
                vx,
                vy
            );
            bullets.push(bullet);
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
        if (this.type === 'boss') {
            return true;
        }
        return Utils.shouldSpawnPowerUp(0);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Enemy;
}
