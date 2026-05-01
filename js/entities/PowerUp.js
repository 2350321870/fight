class PowerUp extends Entity {
    constructor(type, x, y, extraData = null) {
        const powerUpData = type || Utils.getRandomPowerUpType();
        
        super(x, y, 30, 30);
        
        this.name = powerUpData.name;
        this.color = powerUpData.color;
        this.symbol = powerUpData.symbol;
        this.duration = powerUpData.duration;
        this.extraData = extraData;
        
        this.speed = 2;
        this.rotationAngle = 0;
        this.floatOffset = 0;
    }
    
    update(deltaTime) {
        if (!this.isActive) return;
        
        this.y += this.speed;
        this.rotationAngle += 0.05;
        this.floatOffset = Math.sin(Utils.getTimestamp() / 200) * 5;
        
        if (CollisionSystem.isBelowScreen(this, Constants.CANVAS_HEIGHT, 20)) {
            this.isActive = false;
        }
    }
    
    draw(ctx) {
        if (!this.isActive) return;
        
        const x = this.x;
        const y = this.y + this.floatOffset;
        const pulse = 1 + Math.sin(Utils.getTimestamp() / 200) * 0.2;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(this.rotationAngle);
        ctx.scale(pulse, pulse);
        
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.3;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        ctx.rotate(-this.rotationAngle);
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
        
        ctx.restore();
    }
    
    applyEffect(player) {
        switch (this.name) {
            case 'life':
                player.addLife();
                break;
            case 'weapon':
                player.upgradeWeapon();
                break;
            case 'shield':
                player.setShield(this.duration);
                break;
            case 'bomb':
                player.addBomb();
                break;
            case 'score':
                player.addScore(500);
                break;
            case 'rage':
                player.setRage(this.duration);
                break;
            case 'wingman':
                player.addWingman();
                break;
            case 'magnet':
                player.setMagnet(this.duration);
                break;
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PowerUp;
}
