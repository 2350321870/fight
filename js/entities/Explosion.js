class Explosion extends Entity {
    constructor(x, y, size = 30, duration = 500) {
        super(x, y, size, size);
        
        this.size = size;
        this.duration = duration;
        this.startTime = Utils.getTimestamp();
        this.progress = 0;
        
        this.particles = this.createParticles();
    }
    
    createParticles() {
        const particles = [];
        const count = 8 + Math.floor(this.size / 10);
        
        for (let i = 0; i < count; i++) {
            particles.push({
                angle: (i / count) * Math.PI * 2,
                speed: Utils.random(2, 5),
                size: Utils.random(3, 8),
                color: this.getRandomColor()
            });
        }
        
        return particles;
    }
    
    getRandomColor() {
        const colors = [
            '#ffff00',
            '#ffaa00',
            '#ff6600',
            '#ff3300',
            '#ffffff'
        ];
        return Utils.pickRandom(colors);
    }
    
    update(deltaTime) {
        if (!this.isActive) return;
        
        const elapsed = Utils.getTimestamp() - this.startTime;
        this.progress = Math.min(elapsed / this.duration, 1);
        
        if (this.progress >= 1) {
            this.isActive = false;
        }
    }
    
    draw(ctx) {
        if (!this.isActive) return;
        
        const x = this.x;
        const y = this.y;
        const progress = this.progress;
        const size = this.size * (1 + progress);
        const alpha = 1 - progress;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 0, 1)');
        gradient.addColorStop(0.6, 'rgba(255, 100, 0, 1)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        
        for (const particle of this.particles) {
            const dist = particle.speed * size * progress;
            const px = Math.cos(particle.angle) * dist;
            const py = Math.sin(particle.angle) * dist;
            const pSize = particle.size * (1 - progress);
            
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = alpha * 0.8;
            ctx.beginPath();
            ctx.arc(px, py, pSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Explosion;
}
