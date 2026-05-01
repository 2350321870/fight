class Bullet extends Entity {
    constructor(
        x,
        y,
        speed = 10,
        damage = 1,
        color = '#00ff00',
        isPlayerBullet = true,
        vx = 0,
        vy = -10,
        fromBoss = false
    ) {
        const baseSize = isPlayerBullet ? { w: 6, h: 20 } : (fromBoss ? { w: 14, h: 14 } : { w: 10, h: 10 });
        
        super(x, y, baseSize.w, baseSize.h);
        
        this.speed = speed;
        this.damage = damage;
        this.color = color;
        this.isPlayerBullet = isPlayerBullet;
        
        this.vx = vx;
        this.vy = vy;
        
        this.fromBoss = fromBoss;
        
        if (this.isPlayerBullet) {
            this.hp = 1;
            this.maxHp = 1;
        } else if (this.fromBoss) {
            this.hp = 3;
            this.maxHp = 3;
        } else {
            this.hp = 1;
            this.maxHp = 1;
        }
        
        this.isHoming = false;
        this.homingTargetX = null;
        this.homingTargetY = null;
        this.homingTurnSpeed = 0.05;
        this.homingLifetime = 3000;
        this.homingStartTime = 0;
        
        this.trail = [];
        this.maxTrailLength = 8;
        
        this.flashTimer = 0;
        this.isFlashing = false;
        
        this.isPiercing = false;
        this.isCharged = false;
        this.isCrit = false;
        this.size = 0;
    }
    
    reset(
        x,
        y,
        speed = 10,
        damage = 1,
        color = '#00ff00',
        isPlayerBullet = true,
        vx = 0,
        vy = -10,
        fromBoss = false
    ) {
        this.x = x;
        this.y = y;
        
        const baseSize = isPlayerBullet ? { w: 6, h: 20 } : (fromBoss ? { w: 14, h: 14 } : { w: 10, h: 10 });
        this.width = baseSize.w;
        this.height = baseSize.h;
        
        this.speed = speed;
        this.damage = damage;
        this.color = color;
        this.isPlayerBullet = isPlayerBullet;
        
        this.vx = vx;
        this.vy = vy;
        
        this.fromBoss = fromBoss;
        
        if (this.isPlayerBullet) {
            this.hp = 1;
            this.maxHp = 1;
        } else if (this.fromBoss) {
            this.hp = 3;
            this.maxHp = 3;
        } else {
            this.hp = 1;
            this.maxHp = 1;
        }
        
        this.isHoming = false;
        this.homingTargetX = null;
        this.homingTargetY = null;
        this.homingTurnSpeed = 0.05;
        this.homingLifetime = 3000;
        this.homingStartTime = 0;
        
        this.trail.length = 0;
        
        this.flashTimer = 0;
        this.isFlashing = false;
        
        this.isPiercing = false;
        this.isCharged = false;
        this.isCrit = false;
        this.size = 0;
        
        this.isActive = true;
        this.createdAt = Utils.getTimestamp();
    }
    
    takeDamage(amount = 1) {
        this.hp -= amount;
        
        this.isFlashing = true;
        this.flashTimer = 100;
        
        if (this.hp <= 0) {
            this.isActive = false;
            return true;
        }
        return false;
    }
    
    setHoming(targetX, targetY, startTime = null) {
        this.isHoming = true;
        this.homingTargetX = targetX;
        this.homingTargetY = targetY;
        this.homingStartTime = startTime || Utils.getTimestamp();
    }
    
    updateHoming(currentTime, playerX, playerY) {
        if (!this.isHoming) return;
        
        const elapsed = currentTime - this.homingStartTime;
        if (elapsed > this.homingLifetime) {
            this.isHoming = false;
            return;
        }
        
        const targetX = this.homingTargetX !== null ? this.homingTargetX : playerX;
        const targetY = this.homingTargetY !== null ? this.homingTargetY : playerY;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 0) {
            const targetAngle = Math.atan2(dy, dx);
            const currentAngle = Math.atan2(this.vy, this.vx);
            
            let angleDiff = targetAngle - currentAngle;
            while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            const turnAmount = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), this.homingTurnSpeed);
            const newAngle = currentAngle + turnAmount;
            
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            this.vx = Math.cos(newAngle) * speed;
            this.vy = Math.sin(newAngle) * speed;
        }
    }
    
    update(deltaTime, playerX = null, playerY = null) {
        if (!this.isActive) return;
        
        if (this.isFlashing) {
            this.flashTimer -= deltaTime;
            if (this.flashTimer <= 0) {
                this.isFlashing = false;
            }
        }
        
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        if (this.isHoming && playerX !== null && playerY !== null) {
            this.updateHoming(Utils.getTimestamp(), playerX, playerY);
        }
        
        this.x += this.vx;
        this.y += this.vy;
        
        if (CollisionSystem.isOutOfBounds(this, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT, 30)) {
            this.isActive = false;
        }
    }
    
    draw(ctx) {
        if (!this.isActive) return;
        
        ctx.save();
        
        const x = this.x;
        const y = this.y;
        const color = this.color;
        
        if (this.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.lineTo(x, y);
            ctx.strokeStyle = color;
            ctx.lineWidth = this.fromBoss ? 2 : 1;
            ctx.globalAlpha = 0.3;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        
        if (this.isPlayerBullet) {
            const bulletSize = this.isCharged ? 4.5 : (this.isPiercing ? 3 : 3);
            const bulletHeight = this.isCharged ? 15 : (this.isPiercing ? 12 : 10);
            
            ctx.shadowColor = color;
            ctx.shadowBlur = this.isPiercing ? 15 : 8;
            
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x, y, bulletSize, bulletHeight, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.ellipse(x, y - 2, bulletSize * 0.5, bulletHeight * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            
            if (this.isPiercing) {
                const angle = Math.atan2(this.vy, this.vx) + Math.PI / 2;
                const cosA = Math.cos(angle);
                const sinA = Math.sin(angle);
                
                for (let i = 1; i <= 3; i++) {
                    const alpha = 0.35 - i * 0.08;
                    const dist = i * 8;
                    const px = x + dist * sinA;
                    const py = y + dist * cosA;
                    
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.ellipse(px, py, bulletSize * (1 - i * 0.15), bulletHeight * (1 - i * 0.12), 0, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            
            if (this.isCharged) {
                const time = Utils.getTimestamp();
                const chargePulse = 0.6 + Math.sin(time / 50) * 0.4;
                ctx.shadowBlur = 20;
                ctx.shadowColor = color;
                ctx.strokeStyle = `rgba(255, 255, 255, ${chargePulse})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(x, y, bulletSize * 1.3, bulletHeight * 1.2, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            
            ctx.shadowBlur = 0;
            
        } else {
            const hpRatio = this.hp / this.maxHp;
            
            if (this.fromBoss) {
                const baseRadius = 5 + (this.hp - 1) * 3;
                const flashColor = this.isFlashing ? '#ffffff' : color;
                
                ctx.shadowColor = flashColor;
                ctx.shadowBlur = 10;
                
                ctx.fillStyle = flashColor;
                ctx.beginPath();
                ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
                ctx.fill();
                
                if (this.hp >= 2) {
                    ctx.strokeStyle = '#ffd700';
                    ctx.lineWidth = 2;
                    ctx.shadowColor = '#ffd700';
                    ctx.shadowBlur = 8;
                    ctx.beginPath();
                    ctx.arc(x, y, baseRadius + 3, 0, Math.PI * 2);
                    ctx.stroke();
                }
                
                if (this.isHoming) {
                    ctx.strokeStyle = '#ff00ff';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([4, 4]);
                    ctx.shadowColor = '#ff00ff';
                    ctx.shadowBlur = 6;
                    ctx.beginPath();
                    ctx.arc(x, y, baseRadius + 12, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
                
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(x, y, baseRadius * 0.4, 0, Math.PI * 2);
                ctx.fill();
                
                if (this.maxHp > 1) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 9px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.shadowColor = '#000000';
                    ctx.shadowBlur = 2;
                    ctx.fillText(this.hp.toString(), x, y);
                }
                
                ctx.shadowBlur = 0;
                
            } else {
                const flashColor = this.isFlashing ? '#ffffff' : color;
                
                ctx.shadowColor = flashColor;
                ctx.shadowBlur = 6;
                
                ctx.fillStyle = flashColor;
                ctx.beginPath();
                ctx.arc(x, y, 5, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(x, y, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }
}

Bullet.createBlank = function() {
    return new Bullet();
};

Bullet.resetBullet = function(bullet, x, y, speed, damage, color, isPlayerBullet, vx, vy, fromBoss) {
    bullet.reset(x, y, speed, damage, color, isPlayerBullet, vx, vy, fromBoss);
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Bullet;
}
