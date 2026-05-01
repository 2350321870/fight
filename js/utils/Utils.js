const Utils = {
    random(min, max) {
        return Math.random() * (max - min) + min;
    },
    
    randomInt(min, max) {
        return Math.floor(this.random(min, max + 1));
    },
    
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },
    
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },
    
    lerp(start, end, t) {
        return start + (end - start) * t;
    },
    
    degToRad(deg) {
        return deg * Math.PI / 180;
    },
    
    radToDeg(rad) {
        return rad * 180 / Math.PI;
    },
    
    formatScore(score) {
        return score.toString().padStart(8, '0');
    },
    
    getTimestamp() {
        return Date.now();
    },
    
    chance(probability) {
        return Math.random() < probability;
    },
    
    pickRandom(array) {
        return array[Math.floor(Math.random() * array.length)];
    },
    
    weightedRandom(options) {
        const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const option of options) {
            random -= option.weight;
            if (random <= 0) return option.value;
        }
        
        return options[options.length - 1].value;
    },
    
    createStars(count, width, height) {
        const stars = [];
        for (let i = 0; i < count; i++) {
            stars.push({
                x: this.random(0, width),
                y: this.random(0, height),
                size: this.random(1, 3),
                speed: this.random(
                    Constants.STAR_SPEED_MIN,
                    Constants.STAR_SPEED_MAX
                ),
                brightness: this.random(0.3, 1)
            });
        }
        return stars;
    },
    
    updateStars(stars, width, height, speedMultiplier = 1) {
        for (const star of stars) {
            star.y += star.speed * speedMultiplier;
            if (star.y > height) {
                star.y = 0;
                star.x = this.random(0, width);
            }
        }
    },
    
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    },
    
    easeOutElastic(t) {
        return t === 0 ? 0 : t === 1 ? 1 :
            Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
    },
    
    getEnemySpawnPosition(canvasWidth, enemyWidth) {
        return {
            x: this.random(enemyWidth / 2, canvasWidth - enemyWidth / 2),
            y: -50
        };
    },
    
    shouldSpawnPowerUp(score) {
        const baseChance = 0.1;
        const bonusChance = Math.min(score / 50000, 0.1);
        return this.chance(baseChance + bonusChance);
    },
    
    getRandomPowerUpType() {
        const types = [
            { type: 'LIFE', weight: 10 },
            { type: 'WEAPON', weight: 15 },
            { type: 'SHIELD', weight: 8 },
            { type: 'BOMB', weight: 10 },
            { type: 'SCORE', weight: 12 },
            { type: 'RAGE', weight: 5 },
            { type: 'WINGMAN', weight: 4 },
            { type: 'MAGNET', weight: 6 }
        ];
        
        const totalWeight = types.reduce((sum, t) => sum + t.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const typeData of types) {
            random -= typeData.weight;
            if (random <= 0) {
                return Constants.POWERUP_TYPES[typeData.type];
            }
        }
        
        return Constants.POWERUP_TYPES.LIFE;
    },
    
    getRandomEquipmentSlot() {
        const slots = ['weapon', 'armor', 'engine', 'chip'];
        return this.pickRandom(slots);
    },
    
    getRandomRarityFromConfig(rarityConfig) {
        const roll = Math.random();
        let cumulative = 0;
        
        for (const rarity in rarityConfig) {
            if (rarityConfig[rarity] <= 0) continue;
            
            cumulative += rarityConfig[rarity];
            if (roll <= cumulative) {
                return rarity;
            }
        }
        
        return 'COMMON';
    },
    
    getEquipmentBySlotAndRarity(slot, rarity) {
        const slotLower = slot.toLowerCase();
        console.log('[调试] 查找装备 - slot:', slotLower, 'rarity:', rarity);
        console.log('[调试] EQUIPMENT_DATA 键:', Object.keys(Constants.EQUIPMENT_DATA));
        
        if (!Constants.EQUIPMENT_DATA[slotLower]) {
            console.error('[错误] 找不到装备槽位:', slotLower);
            return null;
        }
        
        let equipments = Constants.EQUIPMENT_DATA[slotLower].filter(e => e.rarity === rarity);
        console.log('[调试] 找到', equipments.length, '件', rarity, '品质装备');
        
        if (equipments.length === 0) {
            console.log('[调试] 无该品质装备，使用普通品质代替');
            equipments = Constants.EQUIPMENT_DATA[slotLower].filter(e => e.rarity === 'COMMON');
        }
        
        const result = equipments.length > 0 ? this.deepClone(this.pickRandom(equipments)) : null;
        console.log('[调试] 返回装备:', result);
        return result;
    },
    
    storage: {
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                return defaultValue;
            }
        },
        
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                return false;
            }
        },
        
        remove(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                return false;
            }
        }
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}
