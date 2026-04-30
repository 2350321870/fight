class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
    
    drawStars(stars) {
        for (const star of stars) {
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
            this.ctx.fill();
        }
    }
    
    drawEntity(entity) {
        if (!entity.isActive) return;
        entity.draw(this.ctx);
    }
    
    drawEntities(entities) {
        for (const entity of entities) {
            this.drawEntity(entity);
        }
    }
    
    drawPlayer(player) {
        if (!player.isActive) return;
        
        const x = player.x;
        const y = player.y;
        const w = player.width;
        const h = player.height;
        const color = player.color || '#00ff00';
        
        if (player.hasShield) {
            this.ctx.beginPath();
            this.ctx.arc(x, y, w * 0.8, 0, Math.PI * 2);
            this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.5 + Math.sin(Date.now() / 100) * 0.3})`;
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
        
        if (player.invincible && Utils.getTimestamp() % 200 < 100) {
            return;
        }
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 2);
        this.ctx.lineTo(-w / 2, h / 2);
        this.ctx.lineTo(-w / 4, h / 3);
        this.ctx.lineTo(0, h / 2.5);
        this.ctx.lineTo(w / 4, h / 3);
        this.ctx.lineTo(w / 2, h / 2);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 3);
        this.ctx.lineTo(-w / 6, h / 6);
        this.ctx.lineTo(0, 0);
        this.ctx.lineTo(w / 6, h / 6);
        this.ctx.closePath();
        this.ctx.fill();
        
        const flameSize = 10 + Math.sin(Utils.getTimestamp() / 50) * 5;
        this.ctx.fillStyle = '#ff6600';
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 6, h / 3);
        this.ctx.lineTo(0, h / 3 + flameSize);
        this.ctx.lineTo(w / 6, h / 3);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = '#ffff00';
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 10, h / 3);
        this.ctx.lineTo(0, h / 3 + flameSize * 0.6);
        this.ctx.lineTo(w / 10, h / 3);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawEnemy(enemy) {
        if (!enemy.isActive) return;
        
        const x = enemy.x;
        const y = enemy.y;
        const w = enemy.width;
        const h = enemy.height;
        const color = enemy.color;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        if (enemy.type === 'boss') {
            this.ctx.fillStyle = color;
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, -h / 2);
            this.ctx.lineTo(-w / 2, -h / 4);
            this.ctx.lineTo(-w / 2, h / 4);
            this.ctx.lineTo(-w / 3, h / 2);
            this.ctx.lineTo(w / 3, h / 2);
            this.ctx.lineTo(w / 2, h / 4);
            this.ctx.lineTo(w / 2, -h / 4);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.fillStyle = '#ff0000';
            this.ctx.beginPath();
            this.ctx.arc(-w / 4, -h / 6, 8, 0, Math.PI * 2);
            this.ctx.arc(w / 4, -h / 6, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            const hpPercent = enemy.hp / enemy.maxHp;
            const barWidth = w;
            const barHeight = 6;
            const barY = -h / 2 - 15;
            
            this.ctx.fillStyle = '#333';
            this.ctx.fillRect(-barWidth / 2, barY, barWidth, barHeight);
            
            this.ctx.fillStyle = hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000';
            this.ctx.fillRect(-barWidth / 2, barY, barWidth * hpPercent, barHeight);
            
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(-barWidth / 2, barY, barWidth, barHeight);
            
        } else if (enemy.type === 'large') {
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.moveTo(0, h / 2);
            this.ctx.lineTo(-w / 2, -h / 2);
            this.ctx.lineTo(-w / 4, -h / 4);
            this.ctx.lineTo(0, -h / 3);
            this.ctx.lineTo(w / 4, -h / 4);
            this.ctx.lineTo(w / 2, -h / 2);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, w / 6, 0, Math.PI * 2);
            this.ctx.fill();
            
        } else if (enemy.type === 'medium') {
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.moveTo(0, h / 2);
            this.ctx.lineTo(-w / 2, -h / 3);
            this.ctx.lineTo(0, -h / 2);
            this.ctx.lineTo(w / 2, -h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
        } else {
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.moveTo(0, h / 2);
            this.ctx.lineTo(-w / 2, -h / 2);
            this.ctx.lineTo(w / 2, -h / 2);
            this.ctx.closePath();
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawBullet(bullet) {
        if (!bullet.isActive) return;
        
        const x = bullet.x;
        const y = bullet.y;
        const color = bullet.color;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        if (bullet.isPlayerBullet) {
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 10;
            
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, 3, 12, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, 1.5, 8, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
        } else {
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 8;
            
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawPowerUp(powerUp) {
        if (!powerUp.isActive) return;
        
        const x = powerUp.x;
        const y = powerUp.y;
        const color = powerUp.color;
        const symbol = powerUp.symbol;
        const pulse = 1 + Math.sin(Utils.getTimestamp() / 200) * 0.2;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(pulse, pulse);
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 15, 0, Math.PI * 2);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.3;
        this.ctx.fill();
        this.ctx.globalAlpha = 1;
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(symbol, 0, 0);
        
        this.ctx.restore();
    }
    
    drawExplosion(explosion) {
        if (!explosion.isActive) return;
        
        const x = explosion.x;
        const y = explosion.y;
        const progress = explosion.progress;
        const size = explosion.size * (1 + progress);
        const alpha = 1 - progress;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.globalAlpha = alpha;
        
        const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 0, 1)');
        gradient.addColorStop(0.6, 'rgba(255, 100, 0, 1)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const dist = size * (0.5 + progress * 0.5);
            const px = Math.cos(angle) * dist;
            const py = Math.sin(angle) * dist;
            
            this.ctx.fillStyle = `rgba(255, ${Utils.randomInt(100, 200)}, 0, ${alpha * 0.8})`;
            this.ctx.beginPath();
            this.ctx.arc(px, py, size * 0.2 * (1 - progress), 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawBombEffect(progress) {
        const alpha = 1 - progress;
        const size = this.width * (0.5 + progress * 0.5);
        
        this.ctx.save();
        this.ctx.globalAlpha = alpha * 0.8;
        
        const gradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, 0,
            this.width / 2, this.height / 2, size
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 0, 1)');
        gradient.addColorStop(0.6, 'rgba(255, 100, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.restore();
    }
    
    drawFlash(alpha = 1) {
        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, 0, this.width, this.height);
        this.ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
