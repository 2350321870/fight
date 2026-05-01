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
        
        if (this.trail.length > 0) {
            ctx.beginPath();
            ctx.moveTo(this.trail[0].x, this.trail[0].y);
            for (let i = 1; i < this.trail.length; i++) {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.fromBoss ? 3 : 2;
            ctx.globalAlpha = 0.4;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        if (this.isPlayerBullet) {
            ctx.fillStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            
            ctx.beginPath();
            ctx.ellipse(0, 0, 3, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.ellipse(0, 0, 1.5, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            
        } else {
            const hpRatio = this.hp / this.maxHp;
            
            if (this.fromBoss) {
                const baseRadius = 5 + (this.hp - 1) * 3;
                const flashColor = this.isFlashing ? '#ffffff' : this.color;
                
                const auraRadius = baseRadius + 8 + hpRatio * 8;
                const gradient = ctx.createRadialGradient(0, 0, baseRadius, 0, 0, auraRadius);
                gradient.addColorStop(0, this.color + '80');
                gradient.addColorStop(0.5, this.color + '40');
                gradient.addColorStop(1, this.color + '00');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
                ctx.fill();
                
                if (this.hp >= 2) {
                    ctx.strokeStyle = '#ffd700';
                    ctx.lineWidth = 2;
                    ctx.shadowColor = '#ffd700';
                    ctx.shadowBlur = 10;
                    ctx.beginPath();
                    ctx.arc(0, 0, baseRadius + 3, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                }
                
                if (this.isHoming) {
                    ctx.strokeStyle = '#ff00ff';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.arc(0, 0, baseRadius + 12, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
                
                ctx.fillStyle = flashColor;
                ctx.shadowColor = flashColor;
                ctx.shadowBlur = 15;
                ctx.beginPath();
                ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(0, 0, baseRadius * 0.4, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = '#000000';
                ctx.shadowBlur = 2;
                ctx.fillText(this.hp.toString(), 0, 0);
                
            } else {
                const flashColor = this.isFlashing ? '#ffffff' : this.color;
                
                ctx.fillStyle = flashColor;
                ctx.shadowColor = flashColor;
                ctx.shadowBlur = 8;
                
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(0, 0, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Bullet;
}
