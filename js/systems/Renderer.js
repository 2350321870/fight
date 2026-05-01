class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.particleSystem = new ParticleSystem();
        this.screenFlash = 0;
        this.screenShake = { x: 0, y: 0, intensity: 0 };
    }
    
    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        if (this.screenFlash > 0) {
            this.ctx.save();
            this.ctx.globalAlpha = this.screenFlash * 0.3;
            this.ctx.fillStyle = '#fff';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.restore();
            this.screenFlash *= 0.9;
            if (this.screenFlash < 0.01) this.screenFlash = 0;
        }
        
        if (this.screenShake.intensity > 0) {
            this.ctx.save();
            this.ctx.translate(this.screenShake.x, this.screenShake.y);
            this.screenShake.intensity *= 0.9;
            this.screenShake.x = (Math.random() - 0.5) * this.screenShake.intensity;
            this.screenShake.y = (Math.random() - 0.5) * this.screenShake.intensity;
            if (this.screenShake.intensity < 0.1) {
                this.screenShake.intensity = 0;
                this.screenShake.x = 0;
                this.screenShake.y = 0;
            }
            this.ctx.restore();
        }
        
        this.particleSystem.update();
    }
    
    triggerFlash(intensity = 1) {
        this.screenFlash = Math.max(this.screenFlash, intensity);
    }
    
    triggerShake(intensity = 10) {
        this.screenShake.intensity = Math.max(this.screenShake.intensity, intensity);
    }
    
    drawStars(stars) {
        const time = Utils.getTimestamp();
        
        for (const star of stars) {
            const twinkle = 0.5 + Math.sin(time * 0.003 + star.x * 0.01) * 0.5;
            const brightness = star.brightness * twinkle;
            
            if (star.size > 2) {
                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(200, 220, 255, ${brightness * 0.1})`;
                this.ctx.fill();
            }
            
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
            this.ctx.fill();
        }
    }
    
    drawEntity(entity) {
        if (!entity || !entity.isActive) return;
        entity.draw(this.ctx);
    }
    
    drawEntities(entities) {
        if (!entities) return;
        for (const entity of entities) {
            this.drawEntity(entity);
        }
    }
    
    drawPlayer(player) {
        if (!player || !player.isActive) return;
        
        const x = player.x;
        const y = player.y;
        const w = player.width;
        const h = player.height;
        const color = player.color || '#00ff00';
        const time = Utils.getTimestamp();
        
        if (player.hasMagnet) {
            const pulse = 0.3 + Math.sin(time / 150) * 0.1;
            
            this.ctx.save();
            this.ctx.setLineDash([5, 8]);
            this.ctx.beginPath();
            this.ctx.arc(x, y, player.magnetRange, 0, Math.PI * 2);
            this.ctx.strokeStyle = `rgba(255, 0, 170, ${pulse})`;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, player.magnetRange);
            gradient.addColorStop(0, `rgba(255, 0, 170, ${pulse * 0.3})`);
            gradient.addColorStop(0.7, `rgba(255, 0, 170, ${pulse * 0.1})`);
            gradient.addColorStop(1, 'rgba(255, 0, 170, 0)');
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, player.magnetRange, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            this.ctx.setLineDash([]);
            this.ctx.restore();
        }
        
        if (player.hasShield) {
            this.drawAdvancedShield(x, y, w, time);
        }
        
        if (player.isRage) {
            this.drawRageEffect(x, y, w, h, time);
        }
        
        if (player.invincible && time % 200 < 100) {
            if (time % 400 < 200) {
                return;
            }
            this.ctx.save();
            this.ctx.globalAlpha = 0.5;
        }
        
        for (const particle of player.trailParticles) {
            const trailColor = player.isRage ? '#ff6600' : color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${player.isRage ? '255, 100, 0' : '0, 255, 100'}, ${particle.alpha * 0.5})`;
            this.ctx.fill();
        }
        
        this.drawAdvancedShip(x, y, w, h, color, time, player.isRage);
        
        this.drawAdvancedFlame(x, y, w, h, time, player.isRage);
        
        if (player.invincible && time % 200 < 100) {
            this.ctx.restore();
        }
        
        if (player.isCharging && player.chargeLevel > 0) {
            this.drawAdvancedChargeBar(player);
        }
        
        if (player.wingmen.length > 0) {
            this.drawAdvancedWingmen(player, time);
        }
    }
    
    drawAdvancedShip(x, y, w, h, color, time, isRage) {
        this.ctx.save();
        this.ctx.translate(x, y);
        
        const glowIntensity = isRage ? 25 : 15;
        const bodyColor = isRage ? '#ff6600' : color;
        
        this.ctx.shadowColor = bodyColor;
        this.ctx.shadowBlur = glowIntensity;
        
        this.ctx.fillStyle = bodyColor;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 2);
        this.ctx.lineTo(-w / 2, h / 2);
        this.ctx.lineTo(-w / 3, h / 4);
        this.ctx.lineTo(-w / 4, h / 3);
        this.ctx.lineTo(0, h / 2.5);
        this.ctx.lineTo(w / 4, h / 3);
        this.ctx.lineTo(w / 3, h / 4);
        this.ctx.lineTo(w / 2, h / 2);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.shadowBlur = glowIntensity * 0.5;
        this.ctx.fillStyle = this.lightenColor(bodyColor, 40);
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 2);
        this.ctx.lineTo(-w / 4, h / 6);
        this.ctx.lineTo(0, 0);
        this.ctx.lineTo(w / 4, h / 6);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
        
        this.ctx.fillStyle = this.lightenColor(bodyColor, 20);
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 3);
        this.ctx.lineTo(-w / 8, h / 8);
        this.ctx.lineTo(0, h / 12);
        this.ctx.lineTo(w / 8, h / 8);
        this.ctx.closePath();
        this.ctx.fill();
        
        const cockpitGlow = 0.5 + Math.sin(time / 300) * 0.3;
        this.ctx.fillStyle = `rgba(150, 220, 255, ${cockpitGlow})`;
        this.ctx.beginPath();
        this.ctx.ellipse(0, -h / 4, w / 10, h / 8, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 8;
        this.ctx.fillStyle = `rgba(100, 200, 255, ${cockpitGlow * 0.7})`;
        this.ctx.beginPath();
        this.ctx.ellipse(0, -h / 4, w / 16, h / 12, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
        
        this.ctx.restore();
    }
    
    drawAdvancedFlame(x, y, w, h, time, isRage) {
        this.ctx.save();
        this.ctx.translate(x, y);
        
        const baseFlameSize = isRage ? 18 : 12;
        const flamePulse = baseFlameSize + Math.sin(time / 50) * 5;
        const flamePulse2 = baseFlameSize * 0.8 + Math.sin(time / 40) * 4;
        
        if (isRage) {
            for (let i = 0; i < 3; i++) {
                const offsetX = Math.sin(time / 100 + i * 2) * 8;
                const offsetY = i * 3;
                const flameSize = flamePulse * (1 - i * 0.15);
                
                const outerGradient = this.ctx.createRadialGradient(
                    offsetX, h / 3 + offsetY + flameSize * 0.5, 0,
                    offsetX, h / 3 + offsetY + flameSize * 0.5, flameSize
                );
                outerGradient.addColorStop(0, 'rgba(255, 200, 0, 0.9)');
                outerGradient.addColorStop(0.3, 'rgba(255, 100, 0, 0.6)');
                outerGradient.addColorStop(0.7, 'rgba(255, 50, 0, 0.3)');
                outerGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
                
                this.ctx.fillStyle = outerGradient;
                this.ctx.beginPath();
                this.ctx.moveTo(-w / 6 + offsetX, h / 3 + offsetY);
                this.ctx.lineTo(offsetX, h / 3 + offsetY + flameSize);
                this.ctx.lineTo(w / 6 + offsetX, h / 3 + offsetY);
                this.ctx.closePath();
                this.ctx.fill();
            }
            
            const innerGradient = this.ctx.createRadialGradient(
                0, h / 3 + flamePulse2 * 0.3, 0,
                0, h / 3 + flamePulse2 * 0.3, flamePulse2
            );
            innerGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
            innerGradient.addColorStop(0.4, 'rgba(255, 255, 0, 0.8)');
            innerGradient.addColorStop(1, 'rgba(255, 200, 0, 0)');
            
            this.ctx.fillStyle = innerGradient;
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 10, h / 3);
            this.ctx.lineTo(0, h / 3 + flamePulse2);
            this.ctx.lineTo(w / 10, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
        } else {
            const outerGradient = this.ctx.createRadialGradient(
                0, h / 3 + flamePulse * 0.4, 0,
                0, h / 3 + flamePulse * 0.4, flamePulse
            );
            outerGradient.addColorStop(0, 'rgba(255, 150, 0, 0.9)');
            outerGradient.addColorStop(0.4, 'rgba(255, 80, 0, 0.5)');
            outerGradient.addColorStop(1, 'rgba(255, 30, 0, 0)');
            
            this.ctx.fillStyle = outerGradient;
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 6, h / 3);
            this.ctx.lineTo(0, h / 3 + flamePulse);
            this.ctx.lineTo(w / 6, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
            const innerGradient = this.ctx.createRadialGradient(
                0, h / 3 + flamePulse2 * 0.3, 0,
                0, h / 3 + flamePulse2 * 0.3, flamePulse2
            );
            innerGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
            innerGradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.7)');
            innerGradient.addColorStop(1, 'rgba(255, 200, 0, 0)');
            
            this.ctx.fillStyle = innerGradient;
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 10, h / 3);
            this.ctx.lineTo(0, h / 3 + flamePulse2);
            this.ctx.lineTo(w / 10, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawAdvancedShield(x, y, w, time) {
        const pulse = 0.5 + Math.sin(time / 150) * 0.3;
        const shieldSize = w * 0.8;
        
        const outerGradient = this.ctx.createRadialGradient(
            x, y, 0,
            x, y, shieldSize
        );
        outerGradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
        outerGradient.addColorStop(0.6, `rgba(0, 255, 255, ${0.1 * pulse})`);
        outerGradient.addColorStop(0.9, `rgba(0, 255, 255, ${0.3 * pulse})`);
        outerGradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
        
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(x, y, shieldSize, 0, Math.PI * 2);
        this.ctx.fillStyle = outerGradient;
        this.ctx.fill();
        
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 15;
        this.ctx.strokeStyle = `rgba(0, 255, 255, ${0.7 + pulse * 0.3})`;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, shieldSize, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.strokeStyle = `rgba(150, 255, 255, ${0.3 * pulse})`;
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([4, 8]);
        this.ctx.lineDashOffset = -time / 50;
        this.ctx.beginPath();
        this.ctx.arc(x, y, shieldSize * 0.9, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.setLineDash([]);
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawRageEffect(x, y, w, h, time) {
        const pulse = 0.8 + Math.sin(time / 80) * 0.2;
        const haloSize = w * 1.3;
        
        for (let i = 0; i < 3; i++) {
            const offset = Math.sin(time / 100 + i * 2) * 5;
            const flameGradient = this.ctx.createRadialGradient(
                x + offset, y + h / 2 + offset * 0.5, 0,
                x + offset, y + h / 2 + offset * 0.5, 45
            );
            flameGradient.addColorStop(0, `rgba(255, 100, 0, ${0.6 * pulse})`);
            flameGradient.addColorStop(0.5, `rgba(255, 200, 0, ${0.3 * pulse})`);
            flameGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
            
            this.ctx.save();
            this.ctx.beginPath();
            this.ctx.arc(x + offset, y + h / 2 + offset * 0.5, 45, 0, Math.PI * 2);
            this.ctx.fillStyle = flameGradient;
            this.ctx.fill();
            this.ctx.restore();
        }
        
        const auraGradient = this.ctx.createRadialGradient(x, y, 0, x, y, haloSize);
        auraGradient.addColorStop(0, `rgba(255, 100, 0, ${0.3 * pulse})`);
        auraGradient.addColorStop(0.5, `rgba(255, 50, 0, ${0.15 * pulse})`);
        auraGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
        
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(x, y, haloSize, 0, Math.PI * 2);
        this.ctx.fillStyle = auraGradient;
        this.ctx.fill();
        
        this.ctx.strokeStyle = `rgba(255, 150, 0, ${0.4 * pulse})`;
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([8, 4]);
        this.ctx.lineDashOffset = time / 30;
        this.ctx.beginPath();
        this.ctx.arc(x, y, haloSize, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.setLineDash([]);
        this.ctx.restore();
    }
    
    drawAdvancedChargeBar(player) {
        const x = player.x;
        const y = player.y - player.height / 2 - 35;
        const time = Utils.getTimestamp();
        
        let barColor, barText, maxLevel;
        switch (player.chargeLevel) {
            case 1:
                barColor = '#ffffff';
                barText = '蓄力 I';
                maxLevel = 1;
                break;
            case 2:
                barColor = '#00ffff';
                barText = '蓄力 II';
                maxLevel = 2;
                break;
            case 3:
            default:
                barColor = '#ffff00';
                barText = '满蓄力!';
                maxLevel = 3;
                break;
        }
        
        const barWidth = 70;
        const barHeight = 10;
        const fillPercent = player.chargeLevel / 3;
        
        this.ctx.save();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.strokeStyle = barColor;
        this.ctx.lineWidth = 2;
        this.roundRect(x - barWidth / 2 - 5, y - 8, barWidth + 10, barHeight + 28, 5);
        this.ctx.fill();
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(x - barWidth / 2, y, barWidth, barHeight);
        
        const gradient = this.ctx.createLinearGradient(x - barWidth / 2, y, x + barWidth / 2, y);
        gradient.addColorStop(0, barColor);
        gradient.addColorStop(0.5, this.lightenColor(barColor, 30));
        gradient.addColorStop(1, barColor);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x - barWidth / 2, y, barWidth * fillPercent, barHeight);
        
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x - barWidth / 2, y, barWidth, barHeight);
        
        this.ctx.shadowColor = barColor;
        this.ctx.shadowBlur = 10;
        this.ctx.fillStyle = barColor;
        this.ctx.font = 'bold 13px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(barText, x, y + barHeight + 15);
        
        if (player.chargeLevel >= 3) {
            const pulse = 0.5 + Math.sin(time / 60) * 0.5;
            this.ctx.strokeStyle = `rgba(255, 255, 0, ${pulse})`;
            this.ctx.lineWidth = 2;
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = '#ffff00';
            this.roundRect(x - barWidth / 2 - 7, y - 10, barWidth + 14, barHeight + 32, 7);
            this.ctx.stroke();
            
            this.ctx.fillStyle = `rgba(255, 255, 0, ${pulse * 0.2})`;
            this.roundRect(x - barWidth / 2 - 7, y - 10, barWidth + 14, barHeight + 32, 7);
            this.ctx.fill();
        }
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawAdvancedWingmen(player, time) {
        player.wingmen.forEach((wingman, index) => {
            const x = wingman.x;
            const y = wingman.y;
            const w = wingman.width;
            const h = wingman.height;
            const color = wingman.color;
            const side = index === 0 ? -1 : 1;
            
            this.ctx.save();
            this.ctx.globalAlpha = 0.85;
            this.ctx.translate(x, y);
            
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 10;
            
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.moveTo(0, -h / 2);
            this.ctx.lineTo(-w / 2, h / 2);
            this.ctx.lineTo(0, h / 3);
            this.ctx.lineTo(w / 2, h / 2);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = this.lightenColor(color, 30);
            this.ctx.beginPath();
            this.ctx.moveTo(0, -h / 3);
            this.ctx.lineTo(-w / 6, h / 8);
            this.ctx.lineTo(0, 0);
            this.ctx.lineTo(w / 6, h / 8);
            this.ctx.closePath();
            this.ctx.fill();
            
            const flameSize = 6 + Math.sin(time / 60 + index) * 3;
            const flameGradient = this.ctx.createRadialGradient(
                0, h / 3 + flameSize * 0.4, 0,
                0, h / 3 + flameSize * 0.4, flameSize
            );
            flameGradient.addColorStop(0, 'rgba(255, 200, 0, 0.9)');
            flameGradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.5)');
            flameGradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
            
            this.ctx.fillStyle = flameGradient;
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 8, h / 3);
            this.ctx.lineTo(0, h / 3 + flameSize);
            this.ctx.lineTo(w / 8, h / 3);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.globalAlpha = 1;
            this.ctx.restore();
        });
    }
    
    drawEnemy(enemy) {
        if (!enemy || !enemy.isActive) return;
        
        const x = enemy.x;
        const y = enemy.y;
        const w = enemy.width;
        const h = enemy.height;
        const color = enemy.color;
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 12;
        
        if (enemy.type === 'boss') {
            this.drawAdvancedBoss(w, h, color, time, enemy);
            
        } else if (enemy.type === 'large') {
            this.drawAdvancedLargeEnemy(w, h, color, time);
            
        } else if (enemy.type === 'medium') {
            this.drawAdvancedMediumEnemy(w, h, color, time);
            
        } else {
            this.drawAdvancedSmallEnemy(w, h, color, time);
        }
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawAdvancedBoss(w, h, color, time, enemy) {
        const pulse = 0.5 + Math.sin(time / 120) * 0.3;
        
        const haloGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.7);
        haloGradient.addColorStop(0, `rgba(255, 0, 100, ${0.2 * pulse})`);
        haloGradient.addColorStop(1, 'rgba(255, 0, 100, 0)');
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w * 0.7, 0, Math.PI * 2);
        this.ctx.fillStyle = haloGradient;
        this.ctx.fill();
        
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
        
        this.ctx.fillStyle = this.lightenColor(color, 20);
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h / 3);
        this.ctx.lineTo(-w / 4, 0);
        this.ctx.lineTo(0, h / 6);
        this.ctx.lineTo(w / 4, 0);
        this.ctx.closePath();
        this.ctx.fill();
        
        const eyeGlow = 0.5 + Math.sin(time / 80) * 0.5;
        
        this.ctx.shadowColor = '#ff0000';
        this.ctx.shadowBlur = 15;
        this.ctx.fillStyle = `rgba(255, ${Math.floor(100 + eyeGlow * 150)}, 0, 1)`;
        this.ctx.beginPath();
        this.ctx.arc(-w / 4, -h / 6, 10, 0, Math.PI * 2);
        this.ctx.arc(w / 4, -h / 6, 10, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = `rgba(255, 255, ${Math.floor(100 + eyeGlow * 150)}, 1)`;
        this.ctx.beginPath();
        this.ctx.arc(-w / 4, -h / 6, 4, 0, Math.PI * 2);
        this.ctx.arc(w / 4, -h / 6, 4, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
        
        const hpPercent = enemy.hp / enemy.maxHp;
        const barWidth = w * 1.1;
        const barHeight = 10;
        const barY = -h / 2 - 22;
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(-barWidth / 2, barY - 2, barWidth, barHeight + 4);
        
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(-barWidth / 2, barY, barWidth, barHeight);
        
        const hpColor = hpPercent > 0.6 ? '#00ff00' : hpPercent > 0.3 ? '#ffff00' : '#ff0000';
        const hpGradient = this.ctx.createLinearGradient(-barWidth / 2, barY, barWidth / 2, barY);
        hpGradient.addColorStop(0, hpColor);
        hpGradient.addColorStop(0.5, this.lightenColor(hpColor, 30));
        hpGradient.addColorStop(1, hpColor);
        
        this.ctx.fillStyle = hpGradient;
        this.ctx.fillRect(-barWidth / 2, barY, barWidth * hpPercent, barHeight);
        
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(-barWidth / 2, barY, barWidth, barHeight);
        
        this.ctx.shadowColor = hpColor;
        this.ctx.shadowBlur = 8;
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`HP: ${enemy.hp}/${enemy.maxHp}`, 0, barY + barHeight + 12);
    }
    
    drawAdvancedLargeEnemy(w, h, color, time) {
        const pulse = 0.5 + Math.sin(time / 150) * 0.3;
        
        const glowGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.6);
        glowGradient.addColorStop(0, `rgba(${this.hexToRgb(color)}, ${0.3 * pulse})`);
        glowGradient.addColorStop(1, `rgba(${this.hexToRgb(color)}, 0)`);
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w * 0.6, 0, Math.PI * 2);
        this.ctx.fillStyle = glowGradient;
        this.ctx.fill();
        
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
        
        this.ctx.fillStyle = this.lightenColor(color, 25);
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 3);
        this.ctx.lineTo(-w / 4, 0);
        this.ctx.lineTo(0, -h / 6);
        this.ctx.lineTo(w / 4, 0);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w / 6, 0, Math.PI * 2);
        this.ctx.fill();
        
        const coreGlow = 0.6 + Math.sin(time / 100) * 0.4;
        this.ctx.shadowColor = '#fff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillStyle = `rgba(255, 255, 255, ${coreGlow * 0.8})`;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w / 10, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawAdvancedMediumEnemy(w, h, color, time) {
        const pulse = 0.5 + Math.sin(time / 180) * 0.3;
        
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 2);
        this.ctx.lineTo(-w / 2, -h / 3);
        this.ctx.lineTo(0, -h / 2);
        this.ctx.lineTo(w / 2, -h / 3);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = this.lightenColor(color, 30);
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 3);
        this.ctx.lineTo(-w / 4, 0);
        this.ctx.lineTo(0, -h / 4);
        this.ctx.lineTo(w / 4, 0);
        this.ctx.closePath();
        this.ctx.fill();
        
        const coreGlow = 0.5 + Math.sin(time / 120) * 0.3;
        this.ctx.fillStyle = `rgba(255, 255, 255, ${0.4 * coreGlow})`;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w / 8, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawAdvancedSmallEnemy(w, h, color, time) {
        const pulse = 0.5 + Math.sin(time / 200) * 0.3;
        
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 2);
        this.ctx.lineTo(-w / 2, -h / 2);
        this.ctx.lineTo(w / 2, -h / 2);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = this.lightenColor(color, 40);
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 3);
        this.ctx.lineTo(-w / 4, -h / 4);
        this.ctx.lineTo(0, -h / 3);
        this.ctx.lineTo(w / 4, -h / 4);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawBullet(bullet) {
        if (!bullet || !bullet.isActive) return;
        
        const x = bullet.x;
        const y = bullet.y;
        const color = bullet.color;
        const size = bullet.size || (bullet.isPlayerBullet ? 6 : 10);
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.translate(x, y);
        
        if (bullet.isPlayerBullet) {
            const bulletSize = bullet.isCharged ? size * 1.5 : (bullet.isPiercing ? size : 3);
            const bulletHeight = bullet.isCharged ? 20 : (bullet.isPiercing ? 16 : 12);
            const glowSize = bullet.isPiercing ? 25 : 12;
            
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = glowSize;
            
            const mainGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, bulletSize * 2);
            mainGradient.addColorStop(0, color);
            mainGradient.addColorStop(1, `${color}00`);
            
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, bulletSize, bulletHeight, 0, 0, Math.PI * 2);
            this.ctx.fillStyle = mainGradient;
            this.ctx.fill();
            
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, bulletSize * 0.7, bulletHeight * 0.7, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            this.ctx.shadowBlur = 0;
            this.ctx.beginPath();
            this.ctx.ellipse(0, -2, bulletSize * 0.4, bulletHeight * 0.5, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            if (bullet.isPiercing) {
                const angle = Math.atan2(bullet.vy, bullet.vx) + Math.PI / 2;
                this.ctx.rotate(angle);
                
                for (let i = 1; i <= 4; i++) {
                    const alpha = 0.4 - i * 0.08;
                    const dist = i * 10;
                    
                    this.ctx.globalAlpha = alpha;
                    this.ctx.fillStyle = color;
                    this.ctx.beginPath();
                    this.ctx.ellipse(0, dist, bulletSize * (1 - i * 0.15), bulletHeight * (1 - i * 0.12), 0, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                
                this.ctx.globalAlpha = 1;
            }
            
            if (bullet.isCharged) {
                const chargePulse = 0.6 + Math.sin(time / 50) * 0.4;
                this.ctx.shadowBlur = 30;
                this.ctx.shadowColor = color;
                this.ctx.strokeStyle = `rgba(255, 255, 255, ${chargePulse})`;
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.ellipse(0, 0, bulletSize * 1.3, bulletHeight * 1.2, 0, 0, Math.PI * 2);
                this.ctx.stroke();
            }
            
        } else {
            const pulse = 0.7 + Math.sin(time / 100 + x * 0.01) * 0.3;
            
            this.ctx.shadowColor = color;
            this.ctx.shadowBlur = 10;
            
            const outerGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 7);
            outerGradient.addColorStop(0, color);
            outerGradient.addColorStop(1, `${color}44`);
            
            this.ctx.fillStyle = outerGradient;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 6, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawPowerUp(powerUp) {
        if (!powerUp || !powerUp.isActive) return;
        
        const x = powerUp.x;
        const y = powerUp.y + (powerUp.floatOffset || 0);
        const color = powerUp.color;
        const symbol = powerUp.symbol;
        const time = Utils.getTimestamp();
        const pulse = 1 + Math.sin(time / 200) * 0.25;
        const rotation = powerUp.rotationAngle || 0;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(pulse, pulse);
        
        const glowGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
        glowGradient.addColorStop(0, `${color}66`);
        glowGradient.addColorStop(0.5, `${color}33`);
        glowGradient.addColorStop(1, `${color}00`);
        
        this.ctx.fillStyle = glowGradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 25, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.rotate(rotation);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 20;
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 16, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.shadowBlur = 15;
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([3, 3]);
        this.ctx.lineDashOffset = -time / 40;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.35;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 14, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;
        
        this.ctx.rotate(-rotation);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 10;
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(symbol, 0, 1);
        
        const sparkleAngle = time / 300;
        for (let i = 0; i < 4; i++) {
            const angle = sparkleAngle + (i * Math.PI / 2);
            const dist = 18 + Math.sin(time / 200 + i) * 2;
            const sparkX = Math.cos(angle) * dist;
            const sparkY = Math.sin(angle) * dist;
            const sparkAlpha = 0.4 + Math.sin(time / 150 + i * 0.8) * 0.3;
            
            this.ctx.fillStyle = `rgba(255, 255, 255, ${sparkAlpha})`;
            this.ctx.beginPath();
            this.ctx.arc(sparkX, sparkY, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawExplosion(explosion) {
        if (!explosion || !explosion.isActive) return;
        
        const x = explosion.x;
        const y = explosion.y;
        const progress = explosion.progress;
        const baseSize = explosion.size;
        const size = baseSize * (1 + progress * 2);
        const alpha = 1 - progress;
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.globalAlpha = alpha;
        
        const mainGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        mainGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        mainGradient.addColorStop(0.1, 'rgba(255, 255, 150, 0.95)');
        mainGradient.addColorStop(0.25, 'rgba(255, 200, 50, 0.85)');
        mainGradient.addColorStop(0.45, 'rgba(255, 100, 0, 0.6)');
        mainGradient.addColorStop(0.7, 'rgba(255, 50, 0, 0.3)');
        mainGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = mainGradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2 + progress * 3;
            const dist = size * (0.25 + progress * 0.75);
            const px = Math.cos(angle) * dist;
            const py = Math.sin(angle) * dist;
            const particleSize = baseSize * 0.15 * (1 - progress);
            const particleAlpha = alpha * (0.6 + Math.sin(time / 100 + i) * 0.2);
            
            this.ctx.globalAlpha = particleAlpha;
            this.ctx.fillStyle = `rgba(255, ${Utils.randomInt(150, 255)}, ${Utils.randomInt(0, 100)}, 1)`;
            this.ctx.beginPath();
            this.ctx.arc(px, py, particleSize, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.globalAlpha = alpha * 0.7;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 - progress * 2;
            const innerDist = size * 0.15;
            const outerDist = size * (0.7 + progress * 0.3);
            
            this.ctx.strokeStyle = `rgba(255, 220, 100, ${0.7 * (1 - progress)})`;
            this.ctx.lineWidth = 3 * (1 - progress);
            this.ctx.beginPath();
            this.ctx.moveTo(Math.cos(angle) * innerDist, Math.sin(angle) * innerDist);
            this.ctx.lineTo(Math.cos(angle) * outerDist, Math.sin(angle) * outerDist);
            this.ctx.stroke();
        }
        
        if (progress < 0.3) {
            const ringAlpha = 1 - progress * 3;
            const ringSize = baseSize * (0.5 + progress);
            
            this.ctx.globalAlpha = ringAlpha;
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, ringSize, 0, Math.PI * 2);
            this.ctx.stroke();
        }
        
        this.ctx.globalAlpha = 1;
        this.ctx.restore();
    }
    
    drawBombEffect(progress) {
        const alpha = 1 - progress;
        const size = this.width * (0.3 + progress * 0.8);
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        this.ctx.globalAlpha = alpha * 0.95;
        
        const mainGradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, 0,
            this.width / 2, this.height / 2, size
        );
        mainGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        mainGradient.addColorStop(0.08, 'rgba(255, 255, 200, 1)');
        mainGradient.addColorStop(0.2, 'rgba(255, 220, 100, 0.9)');
        mainGradient.addColorStop(0.4, 'rgba(255, 150, 0, 0.7)');
        mainGradient.addColorStop(0.6, 'rgba(255, 80, 0, 0.4)');
        mainGradient.addColorStop(0.85, 'rgba(255, 30, 0, 0.15)');
        mainGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        this.ctx.fillStyle = mainGradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + progress * 4;
            const dist = size * progress;
            const x = this.width / 2 + Math.cos(angle) * dist;
            const y = this.height / 2 + Math.sin(angle) * dist;
            
            const ringSize = 40 * (1 - progress);
            const ringGradient = this.ctx.createRadialGradient(x, y, 0, x, y, ringSize);
            ringGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.6})`);
            ringGradient.addColorStop(1, 'rgba(255, 200, 0, 0)');
            
            this.ctx.fillStyle = ringGradient;
            this.ctx.beginPath();
            this.ctx.arc(x, y, ringSize, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        if (progress < 0.4) {
            const waveAlpha = 1 - progress * 2.5;
            const waveSize = size * 0.5;
            
            this.ctx.globalAlpha = waveAlpha * 0.8;
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            this.ctx.lineWidth = 5;
            this.ctx.beginPath();
            this.ctx.arc(this.width / 2, this.height / 2, waveSize, 0, Math.PI * 2);
            this.ctx.stroke();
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
        let indicatorY = 130;
        const indicatorX = 10;
        
        if (player.isRage) {
            const remaining = player.getRageRemaining();
            const percent = remaining / 10000;
            
            this.drawAdvancedStatusIndicator(
                indicatorX, indicatorY,
                '暴走', '#ff6600', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
            indicatorY += 28;
        }
        
        if (player.hasShield) {
            const remaining = player.getShieldRemaining();
            const percent = remaining / 8000;
            
            this.drawAdvancedStatusIndicator(
                indicatorX, indicatorY,
                '护盾', '#00ffff', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
            indicatorY += 28;
        }
        
        if (player.hasMagnet) {
            const remaining = player.getMagnetRemaining();
            const percent = remaining / 8000;
            
            this.drawAdvancedStatusIndicator(
                indicatorX, indicatorY,
                '磁铁', '#ff00aa', percent,
                `${Math.ceil(remaining / 1000)}秒`
            );
        }
    }
    
    drawAdvancedStatusIndicator(x, y, label, color, percent, valueText) {
        const barWidth = 85;
        const barHeight = 8;
        const time = Utils.getTimestamp();
        
        this.ctx.save();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        this.roundRect(x, y, barWidth + 50, barHeight + 10, 3);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#222';
        this.ctx.fillRect(x + 28, y + 4, barWidth, barHeight);
        
        const gradient = this.ctx.createLinearGradient(x + 28, y + 4, x + 28 + barWidth, y + 4);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, this.lightenColor(color, 20));
        gradient.addColorStop(1, color);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x + 28, y + 4, barWidth * percent, barHeight);
        
        this.ctx.strokeStyle = '#555';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x + 28, y + 4, barWidth, barHeight);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 6;
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 11px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(label, x + 3, y + 11);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.shadowBlur = 0;
        this.ctx.textAlign = 'right';
        this.ctx.fillText(valueText, x + barWidth + 47, y + 11);
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawComboEffect(player) {
        if (player.combo <= 1) return;
        
        const combo = player.combo;
        const x = this.width - 60;
        const y = 500;
        const time = Utils.getTimestamp();
        
        let color, scale;
        if (combo >= 20) {
            color = '#ff0000';
            scale = 1.5;
        } else if (combo >= 10) {
            color = '#ff6600';
            scale = 1.3;
        } else if (combo >= 5) {
            color = '#ffff00';
            scale = 1.1;
        } else {
            color = '#ff00ff';
            scale = 1;
        }
        
        const pulse = 1 + Math.sin(time / 100) * 0.1;
        scale *= pulse;
        
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(scale, scale);
        
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 20;
        
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${combo}`, 0, 0);
        
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillText('COMBO', 0, 20);
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    drawHPBar(player) {
        if (!player || !player.isActive) return;
        
        const barWidth = 120;
        const barHeight = 8;
        const x = this.width / 2 - barWidth / 2;
        const y = 55;
        
        const currentHP = player.hp || 0;
        const maxHP = player.maxHpPerLife || 100;
        const hpPercent = Math.max(0, Math.min(1, currentHP / maxHP));
        
        this.ctx.save();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.fillRect(x - 2, y - 2, barWidth + 4, barHeight + 4);
        
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(x, y, barWidth, barHeight);
        
        let barColor;
        if (hpPercent > 0.6) {
            barColor = '#00ff00';
        } else if (hpPercent > 0.3) {
            barColor = '#ffff00';
        } else {
            barColor = '#ff4400';
        }
        
        const gradient = this.ctx.createLinearGradient(x, y, x + barWidth, y);
        gradient.addColorStop(0, barColor);
        gradient.addColorStop(0.5, this.lightenColor(barColor, 30));
        gradient.addColorStop(1, barColor);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, barWidth * hpPercent, barHeight);
        
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, barWidth, barHeight);
        
        this.ctx.shadowColor = barColor;
        this.ctx.shadowBlur = 8;
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 11px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`HP: ${Math.floor(currentHP)}/${Math.floor(maxHP)}`, this.width / 2, y + barHeight + 14);
        
        this.ctx.shadowBlur = 0;
        this.ctx.restore();
    }
    
    lightenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
        }
        return '255, 255, 255';
    }
    
    roundRect(x, y, width, height, radius) {
        const r = x + width;
        const b = y + height;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(r - radius, y);
        this.ctx.quadraticCurveTo(r, y, r, y + radius);
        this.ctx.lineTo(r, b - radius);
        this.ctx.quadraticCurveTo(r, b, r - radius, b);
        this.ctx.lineTo(x + radius, b);
        this.ctx.quadraticCurveTo(x, b, x, b - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }
    
    createExplosionParticles(x, y, size, color) {
        this.particleSystem.createExplosion(x, y, size, color);
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 200;
    }
    
    update() {
        this.particles = this.particles.filter(p => {
            p.life -= p.decay;
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.98;
            p.vy *= 0.98;
            p.vy += 0.02;
            return p.life > 0;
        });
    }
    
    createExplosion(x, y, size, color) {
        const count = Math.min(20, this.maxParticles - this.particles.length);
        
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const speed = 1 + Math.random() * 3;
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 4,
                life: 1,
                decay: 0.02 + Math.random() * 0.02,
                color: color || '#ff6600'
            });
        }
    }
    
    createTrail(x, y, color) {
        if (this.particles.length >= this.maxParticles) return;
        
        this.particles.push({
            x: x + (Math.random() - 0.5) * 5,
            y: y,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.5 + Math.random(),
            size: 2 + Math.random() * 3,
            life: 0.8,
            decay: 0.03,
            color: color
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
