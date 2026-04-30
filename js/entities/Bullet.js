class Bullet extends Entity {
    constructor(
        x,
        y,
        speed = 10,
        damage = 1,
        color = '#00ff00',
        isPlayerBullet = true,
        vx = 0,
        vy = -10
    ) {
        super(x, y, isPlayerBullet ? 6 : 10, isPlayerBullet ? 20 : 10);
        
        this.speed = speed;
        this.damage = damage;
        this.color = color;
        this.isPlayerBullet = isPlayerBullet;
        
        this.vx = vx;
        this.vy = vy;
        
        this.trail = [];
        this.maxTrailLength = 5;
    }
    
    update(deltaTime) {
        if (!this.isActive) return;
        
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        this.x += this.vx;
        this.y += this.vy;
        
        if (CollisionSystem.isOutOfBounds(this, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT, 20)) {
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
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.3;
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
            ctx.fillStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 8;
            
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(0, 0, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Bullet;
}
