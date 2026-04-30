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
        const time = Utils.getTimestamp();
        
        if (player.hasMagnet) {
            this.ctx.beginPath();
            this.ctx.arc(x, y, player.magnetRange, 0, Math.PI * 2);
            this.ctx.strokeStyle = `rgba(255, 0, 170, ${0.2 + Math.sin(time / 200) * 0.1})`;
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        if (player.hasShield) {
            const shieldPulse = 0.5 + Math.sin(time / 150) * 0.3;
            
            const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, w * 0.8);
            gradient.addColorStop(0, `rgba(0, 255, 255, 0)`);
            gradient.addColorStop(0.7, `rgba(0, 255, 255, ${0.1 * shieldPulse})`);
            gradient.addColorStop(1, `rgba(0, 255, 255, ${0.4 * shieldPulse})`);
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, w * 0.8, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, w * 0.8, 0, Math.PI * 2);
            this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.6 + Math.sin(time / 100) * 0.2})`;
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
        
        if (player.isRage) {
            const ragePulse = 0.8 + Math.sin(time / 80) * 0.2;
            
            for (let i = 0; i < 3; i++) {
                const offset = Math.sin(time / 100 + i * 2) * 5;
                const flameGradient = this.ctx.createRadialGradient(
                    x, y + h / 2 + offset, 0,
                    x, y + h / 2 + offset, 40
                );
                flameGradient.addColorStop(0, `rgba(255, 100, 0, ${0.6 * ragePulse})`);
                flameGradient.addColorStop(0.5, `rgba(255, 200, 0, ${0.3 * ragePulse})`);
                flameGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
                
                this.ctx.beginPath();
                this.ctx.arc(x, y + h / 2 + offset, 40, 0, Math.PI * 2);
                this.ctx.fillStyle = flameGradient;
                this.ctx.fill();
            }
            
            const auraGradient = this.ctx.createRadialGradient(x, y, 0, x, y, w * 1.2);
            auraGradient.addColorStop(0, `rgba(255, 100, 0, ${0.2 * ragePulse})`);
            auraGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, w * 1.2, 0, Math.PI * 2);
            this.ctx.fillStyle = auraGradient;
            this.ctx.fill();
        }
        
        if (player.invincible && time % 200 < 100) {
            return;
        }
        
        for (const particle of player.trailParticles) {
            const trailColor = player.isRage ? '#ff6600' : color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${player.isRage ? '255, 100, 0' : '0, 255, 100'}, ${particle.alpha * 0.5})`;
            this.ctx.fill();
        }
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        const bodyColor = player.isRage ? '#ff6600' : color;
        const glowIntensity = player.isRage ? 20 : 10;
        
        this.ctx.shadowColor = bodyColor;
        this.ctx.shadowBlur = glowIntensity;
        
        this.ctx.fillStyle = bodyColor;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 2);
        this.ctx.lineTo(-w / 2, h / 2);
        this.ctx.lineTo(-w / 4, h / 3);
        this.ctx.lineTo(0, h / 2.5);
        this.ctx.lineTo(w / 4, h / 3);
        this.ctx.lineTo(w / 2, h / 2);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 3);
        this.ctx.lineTo(-w / 6, h / 6);
        this.ctx.lineTo(0, 0);
        this.ctx.lineTo(w / 6, h / 6);
        this.ctx.closePath();
        this.ctx.fill();
        
        const flameSize = 12 + Math.sin(time / 50) * 6;
        
        if (player.isRage) {
            this.ctx.fillStyle = '#ff3300';
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 5, h / 3);
            this.ctx.lineTo(0, h / 3 + flameSize * 1.5);
            this.ctx.lineTo(w / 5, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.fillStyle = '#ffff00';
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 10, h / 3);
            this.ctx.lineTo(0, h / 3 + flameSize * 0.8);
            this.ctx.lineTo(w / 10, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
        } else {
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
        }
        
        this.ctx.restore();
        
        if (player.isCharging && player.chargeLevel > 0) {
            this.drawChargeBar(player);
        }
        
        if (player.wingmen.length > 0) {
            this.drawWingmen(player);
        }
    }
    
    drawChargeBar(player) {
        const x = player.x;
        const y = player.y - player.height / 2 - 30;
        const time = Utils.getTimestamp();
        
        let barColor, barText;
        switch (player.chargeLevel) {
            case 1:
                barColor = '#ffffff';
                barText = '蓄力 I';
                break;
            case 2:
                barColor = '#00ffff';
                barText = '蓄力 II';
                break;
            case 3:
                barColor = '#ffff00';
                barText = '满蓄力!';
                break;
            default:
                return;
        }
        
        const barWidth = 60;
        const barHeight = 8;
        const fillPercent = player.chargeLevel / 3;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(x - barWidth / 2, y - 5, barWidth, barHeight + 20);
        
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x - barWidth / 2, y, barWidth, barHeight);
        
        const gradient = this.ctx.createLinearGradient(x - barWidth / 2, y, x + barWidth / 2, y);
        gradient.addColorStop(0, barColor);
        gradient.addColorStop(1, player.isRage ? '#ff6600' : barColor);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x - barWidth / 2, y, barWidth * fillPercent, barHeight);
        
        this.ctx.fillStyle = barColor;
        this.ctx.font = 'bold 12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(barText, x, y + barHeight + 12);
        
        if (player.chargeLevel >= 3) {
            const pulse = 0.5 + Math.sin(time / 80) * 0.5;
            this.ctx.strokeStyle = `rgba(255, 255, 0, ${pulse})`;
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x - barWidth / 2 - 2, y - 2, barWidth + 4, barHeight + 4);
        }
    }
    
    drawWingmen(player) {
        const time = Utils.getTimestamp();
        
        player.wingmen.forEach((wingman, index) => {
            const x = wingman.x;
            const y = wingman.y;
            const w = wingman.width;
            const h = wingman.height;
            const color = wingman.color;
            
            this.ctx.save();
            this.ctx.translate(x, y);
            
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 8;
            
            this.ctx.fillStyle = color;
            this.ctx.globalAlpha = 0.8;
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, -h / 2);
            this.ctx.lineTo(-w / 2, h / 2);
            this.ctx.lineTo(0, h / 3);
            this.ctx.lineTo(w / 2, h / 2);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.globalAlpha = 1;
            
            const flameSize = 6 + Math.sin(time / 60 + index) * 3;
            this.ctx.fillStyle = '#ff6600';
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 8, h / 3);
            this.ctx.lineTo(0, h / 3 + flameSize);
            this.ctx.lineTo(w / 8, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.restore();
        });
    }
    
    drawEnemy(enemy) {
        if (!enemy.isActive) return;
        
        const x = enemy.x;
        const y = enemy.y;
        const w = enemy.width;
        const h = enemy.height;
        const color = enemy.color;
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 8;
        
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
            
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.beginPath();
            this.ctx.moveTo(0, -h / 3);
            this.ctx.lineTo(-w / 4, 0);
            this.ctx.lineTo(0, h / 6);
            this.ctx.lineTo(w / 4, 0);
            this.ctx.closePath();
            this.ctx.fill();
            
            const eyeGlow = 0.5 + Math.sin(time / 100) * 0.5;
            this.ctx.fillStyle = `rgba(255, ${Math.floor(100 + eyeGlow * 100)}, 0, 1)`;
            this.ctx.beginPath();
            this.ctx.arc(-w / 4, -h / 6, 8, 0, Math.PI * 2);
            this.ctx.arc(w / 4, -h / 6, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            const hpPercent = enemy.hp / enemy.maxHp;
            const barWidth = w;
            const barHeight = 8;
            const barY = -h / 2 - 18;
            
            this.ctx.fillStyle = '#222';
            this.ctx.fillRect(-barWidth / 2, barY, barWidth, barHeight);
            
            const hpColor = hpPercent > 0.6 ? '#00ff00' : hpPercent > 0.3 ? '#ffff00' : '#ff0000';
            const hpGradient = this.ctx.createLinearGradient(-barWidth / 2, barY, barWidth / 2, barY);
            hpGradient.addColorStop(0, hpColor);
            hpGradient.addColorStop(1, hpPercent > 0.5 ? hpColor : '#ff4400');
            
            this.ctx.fillStyle = hpGradient;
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
            
            this.ctx.shadowBlur = 0;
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
            
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, w / 8, 0, Math.PI * 2);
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
        const size = bullet.size || (bullet.isPlayerBullet ? 6 : 10);
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        if (bullet.isPlayerBullet) {
            const bulletSize = bullet.isCharged ? size * 1.5 : (bullet.isPiercing ? size : 3);
            const bulletHeight = bullet.isCharged ? 18 : (bullet.isPiercing ? 15 : 12);
            const glowSize = bullet.isPiercing ? 20 : 10;
            
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = glowSize;
            
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, bulletSize, bulletHeight, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            this.ctx.shadowBlur = 0;
            this.ctx.beginPath();
            this.ctx.ellipse(0, -2, bulletSize * 0.5, bulletHeight * 0.6, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            if (bullet.isPiercing) {
                const angle = Math.atan2(bullet.vy, bullet.vx) + Math.PI / 2;
                this.ctx.rotate(angle);
                
                for (let i = 1; i <= 3; i++) {
                    this.ctx.globalAlpha = 0.3 - i * 0.08;
                    this.ctx.fillStyle = color;
                    this.ctx.beginPath();
                    this.ctx.ellipse(0, i * 8, bulletSize * (1 - i * 0.2), bulletHeight * (1 - i * 0.15), 0, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
            
        } else {
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 8;
            
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.shadowBlur = 0;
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
        const y = powerUp.y + (powerUp.floatOffset || 0);
        const color = powerUp.color;
        const symbol = powerUp.symbol;
        const time = Utils.getTimestamp();
        const pulse = 1 + Math.sin(time / 200) * 0.2;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(pulse, pulse);
        this.ctx.rotate(powerUp.rotationAngle || 0);
        
        const glowGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
        glowGradient.addColorStop(0, color + '60');
        glowGradient.addColorStop(1, color + '00');
        
        this.ctx.fillStyle = glowGradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 20, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 15;
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 15, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.3;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;
        
        this.ctx.rotate(-(powerUp.rotationAngle || 0));
        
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
        const size = explosion.size * (1 + progress * 1.5);
        const alpha = 1 - progress;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.globalAlpha = alpha;
        
        const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.15, 'rgba(255, 255, 100, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 0, 1)');
        gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.8)');
        gradient.addColorStop(0.8, 'rgba(255, 50, 0, 0.4)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + progress * 2;
            const dist = size * (0.3 + progress * 0.7);
            const px = Math.cos(angle) * dist;
            const py = Math.sin(angle) * dist;
            const particleSize = size * 0.15 * (1 - progress);
            
            this.ctx.fillStyle = `rgba(255, ${Utils.randomInt(150, 255)}, ${Utils.randomInt(0, 100)}, ${alpha * 0.8})`;
            this.ctx.beginPath();
            this.ctx.arc(px, py, particleSize, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.globalAlpha = alpha * 0.6;
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 - progress;
            const innerDist = size * 0.2;
            const outerDist = size * (0.8 + progress * 0.2);
            
            this.ctx.strokeStyle = `rgba(255, 200, 0, ${0.6 * (1 - progress)})`;
            this.ctx.lineWidth = 2 * (1 - progress);
            this.ctx.beginPath();
            this.ctx.moveTo(Math.cos(angle) * innerDist, Math.sin(angle) * innerDist);
            this.ctx.lineTo(Math.cos(angle) * outerDist, Math.sin(angle) * outerDist);
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    drawBombEffect(progress) {
        const alpha = 1 - progress;
        const size = this.width * (0.3 + progress * 0.8);
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.globalAlpha = alpha * 0.9;
        
        const gradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, 0,
            this.width / 2, this.height / 2, size
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.1, 'rgba(255, 255, 150, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 200, 0, 1)');
        gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.6)');
        gradient.addColorStop(0.8, 'rgba(255, 50, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + progress * 3;
            const dist = size * progress;
            const x = this.width / 2 + Math.cos(angle) * dist;
            const y = this.height / 2 + Math.sin(angle) * dist;
            
            const ringSize = 30 * (1 - progress);
            const ringGradient = this.ctx.createRadialGradient(x, y, 0, x, y, ringSize);
            ringGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.5})`);
            ringGradient.addColorStop(1, 'rgba(255, 200, 0, 0)');
            
            this.ctx.fillStyle = ringGradient;
            this.ctx.beginPath();
            this.ctx.arc(x, y, ringSize, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawFlash(alpha = 1) {
        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, 0, this.width, this.height);
        this.ctx.restore();
    }
    
    drawStatusIndicators(player) {
        const time = Utils.getTimestamp();
        let indicatorY = 80;
        const indicatorX = 10;
        
        if (player.isRage) {
            const remaining = player.getRageRemaining();
            const percent = remaining / 10000;
            
            this.drawStatusIndicator(
                indicatorX, indicatorY,
                '暴走', '#ff6600', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
            indicatorY += 25;
        }
        
        if (player.hasShield) {
            const remaining = player.getShieldRemaining();
            const percent = remaining / 8000;
            
            this.drawStatusIndicator(
                indicatorX, indicatorY,
                '护盾', '#00ffff', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
            indicatorY += 25;
        }
        
        if (player.hasMagnet) {
            const remaining = player.getMagnetRemaining();
            const percent = remaining / 8000;
            
            this.drawStatusIndicator(
                indicatorX, indicatorY,
                '磁铁', '#ff00aa', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
        }
    }
    
    drawStatusIndicator(x, y, label, color, percent, valueText) {
        const barWidth = 80;
        const barHeight = 8;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(x, y, barWidth + 50, barHeight + 8);
        
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x + 25, y + 4, barWidth, barHeight);
        
        const gradient = this.ctx.createLinearGradient(x + 25, y + 4, x + 25 + barWidth, y + 4);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, color + '88');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x + 25, y + 4, barWidth * percent, barHeight);
        
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(label, x + 2, y + 11);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(valueText, x + barWidth + 48, y + 11);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
