class GameDataManager {
    constructor() {
        this.equipment = {
            weapon: null,
            armor: null,
            engine: null,
            chip: null
        };
        
        this.pilot = null;
        
        this.inventory = {
            equipment: [],
            pilots: []
        };
        
        this.currency = 500;
        
        this.highestWaveIndex = 0;
        
        this.loadData();
    }
    
    loadData() {
        try {
            const saved = localStorage.getItem('thunderFighterData');
            if (saved) {
                const data = JSON.parse(saved);
                this.currency = data.currency || 500;
                this.inventory = data.inventory || { equipment: [], pilots: [] };
                this.equipment = data.equipment || { weapon: null, armor: null, engine: null, chip: null };
                this.pilot = data.pilot || null;
                this.highestWaveIndex = data.highestWaveIndex || 0;
            }
        } catch (e) {
            console.log('No saved data found');
        }
    }
    
    saveData() {
        try {
            const data = {
                currency: this.currency,
                inventory: this.inventory,
                equipment: this.equipment,
                pilot: this.pilot,
                highestWaveIndex: this.highestWaveIndex
            };
            localStorage.setItem('thunderFighterData', JSON.stringify(data));
        } catch (e) {
            console.log('Failed to save data');
        }
    }
    
    updateHighestWave(waveIndex) {
        if (waveIndex > this.highestWaveIndex) {
            this.highestWaveIndex = waveIndex;
            this.saveData();
            return true;
        }
        return false;
    }
    
    getHighestLevel() {
        return Math.floor(this.highestWaveIndex / Constants.DIFFICULTY_CONFIG.wavesPerLevel) + 1;
    }
    
    addCurrency(amount) {
        this.currency += amount;
        this.saveData();
    }
    
    spendCurrency(amount) {
        if (this.currency >= amount) {
            this.currency -= amount;
            this.saveData();
            return true;
        }
        return false;
    }
    
    gachaSingle() {
        if (!this.spendCurrency(Constants.GACHA_COST.single)) {
            return null;
        }
        
        return this.getRandomPilot();
    }
    
    gachaTen() {
        if (!this.spendCurrency(Constants.GACHA_COST.ten)) {
            return null;
        }
        
        const results = [];
        let hasSRorAbove = false;
        
        for (let i = 0; i < 9; i++) {
            const pilot = this.getRandomPilot();
            results.push(pilot);
            if (['SR', 'SSR', 'UR'].includes(pilot.rarity)) {
                hasSRorAbove = true;
            }
        }
        
        if (!hasSRorAbove) {
            const srPilots = Constants.PILOT_DATA.filter(p => p.rarity === 'SR');
            const guaranteed = { ...srPilots[Utils.randomInt(0, srPilots.length - 1)] };
            guaranteed.isNew = true;
            results.push(guaranteed);
        } else {
            results.push(this.getRandomPilot());
        }
        
        return results;
    }
    
    getRandomPilot() {
        const roll = Math.random();
        let cumulative = 0;
        let selectedRarity = 'R';
        
        for (const rarity in Constants.PILOT_RARITY) {
            cumulative += Constants.PILOT_RARITY[rarity].dropRate;
            if (roll <= cumulative) {
                selectedRarity = rarity;
                break;
            }
        }
        
        const pilotsOfRarity = Constants.PILOT_DATA.filter(p => p.rarity === selectedRarity);
        const pilot = { ...pilotsOfRarity[Utils.randomInt(0, pilotsOfRarity.length - 1)] };
        
        const existing = this.inventory.pilots.find(p => p.id === pilot.id);
        pilot.isNew = !existing;
        
        if (existing) {
            existing.duplicates = (existing.duplicates || 0) + 1;
            const refund = { R: 10, SR: 30, SSR: 80, UR: 200 }[pilot.rarity];
            this.addCurrency(refund);
        } else {
            pilot.duplicates = 0;
            pilot.level = 1;
            pilot.stars = 0;
            this.inventory.pilots.push(pilot);
        }
        
        this.saveData();
        return pilot;
    }
    
    equipPilot(pilotId) {
        const pilot = this.inventory.pilots.find(p => p.id === pilotId);
        if (pilot) {
            this.pilot = pilot;
            this.saveData();
            return true;
        }
        return false;
    }
    
    unequipPilot() {
        this.pilot = null;
        this.saveData();
    }
    
    getPilotUpgradeCost(pilot) {
        if (!pilot || pilot.level >= Constants.PILOT_MAX_LEVEL) {
            return null;
        }
        const config = Constants.PILOT_UPGRADE_CONFIG;
        const baseCost = config.baseCost[pilot.rarity] || 20;
        const cost = Math.floor(baseCost * Math.pow(config.costMultiplier, pilot.level - 1));
        return Math.max(cost, baseCost);
    }
    
    getPilotPromoteCost(pilot) {
        if (!pilot || pilot.stars >= Constants.PILOT_MAX_STARS) {
            return null;
        }
        const config = Constants.PILOT_PROMOTE_CONFIG;
        const baseCost = config.baseCost[pilot.rarity] || 100;
        const pilotCost = pilot.stars + 1;
        const diamondCost = Math.floor(baseCost * Math.pow(config.costPerStar, pilot.stars));
        
        return {
            pilotsNeeded: pilotCost,
            diamondsNeeded: Math.max(diamondCost, baseCost)
        };
    }
    
    getPilotTotalStats(pilot) {
        if (!pilot) {
            return { hp: 0, atk: 0, def: 0, speed: 0, critRate: 0, critDmg: 0 };
        }
        
        const baseStats = pilot.stats || {};
        const level = pilot.level || 1;
        const stars = pilot.stars || 0;
        
        const upgradeConfig = Constants.PILOT_UPGRADE_CONFIG;
        const promoteConfig = Constants.PILOT_PROMOTE_CONFIG;
        const rarityMultiplier = upgradeConfig.rarityMultiplier[pilot.rarity] || 1;
        
        const levelBonus = 1 + (level - 1) * upgradeConfig.statBonusPerLevel * rarityMultiplier;
        const starBonus = 1 + stars * promoteConfig.statBonusPerStar * rarityMultiplier;
        const totalMultiplier = levelBonus * starBonus;
        
        return {
            hp: baseStats.hp ? Math.floor(baseStats.hp * totalMultiplier) : 0,
            atk: baseStats.atk ? Math.floor(baseStats.atk * totalMultiplier) : 0,
            def: baseStats.def ? Math.floor(baseStats.def * totalMultiplier) : 0,
            speed: baseStats.speed ? parseFloat((baseStats.speed * totalMultiplier).toFixed(1)) : 0,
            critRate: baseStats.critRate ? parseFloat((baseStats.critRate * totalMultiplier).toFixed(4)) : 0,
            critDmg: baseStats.critDmg ? parseFloat((baseStats.critDmg * totalMultiplier).toFixed(4)) : 0
        };
    }
    
    upgradePilot(pilotId) {
        const pilot = this.inventory.pilots.find(p => p.id === pilotId);
        if (!pilot || pilot.level >= Constants.PILOT_MAX_LEVEL) {
            return { success: false, reason: 'pilot_not_found_or_max_level' };
        }
        
        const cost = this.getPilotUpgradeCost(pilot);
        if (!cost || !this.spendCurrency(cost)) {
            return { success: false, reason: 'not_enough_diamonds', cost: cost };
        }
        
        pilot.level++;
        this.saveData();
        
        if (this.pilot && this.pilot.id === pilotId) {
            this.pilot = pilot;
            this.saveData();
        }
        
        return {
            success: true,
            pilot: pilot,
            previousLevel: pilot.level - 1,
            newLevel: pilot.level
        };
    }
    
    promotePilot(pilotId) {
        const pilot = this.inventory.pilots.find(p => p.id === pilotId);
        if (!pilot || pilot.stars >= Constants.PILOT_MAX_STARS) {
            return { success: false, reason: 'pilot_not_found_or_max_stars' };
        }
        
        const cost = this.getPilotPromoteCost(pilot);
        if (!cost) {
            return { success: false, reason: 'pilot_not_found_or_max_stars' };
        }
        
        const availableDuplicates = pilot.duplicates || 0;
        if (availableDuplicates < cost.pilotsNeeded) {
            return {
                success: false,
                reason: 'not_enough_duplicate_pilots',
                pilotsNeeded: cost.pilotsNeeded,
                pilotsAvailable: availableDuplicates
            };
        }
        
        if (!this.spendCurrency(cost.diamondsNeeded)) {
            return { success: false, reason: 'not_enough_diamonds', cost: cost.diamondsNeeded };
        }
        
        pilot.duplicates -= cost.pilotsNeeded;
        pilot.stars++;
        this.saveData();
        
        if (this.pilot && this.pilot.id === pilotId) {
            this.pilot = pilot;
            this.saveData();
        }
        
        return {
            success: true,
            pilot: pilot,
            previousStars: pilot.stars - 1,
            newStars: pilot.stars
        };
    }
    
    getRandomEquipment(slot) {
        const roll = Math.random();
        let rarity = 'COMMON';
        
        if (roll < 0.03) rarity = 'ORANGE';
        else if (roll < 0.12) rarity = 'PURPLE';
        else if (roll < 0.3) rarity = 'BLUE';
        else if (roll < 0.55) rarity = 'GREEN';
        
        const equipments = Constants.EQUIPMENT_DATA[slot].filter(e => e.rarity === rarity);
        if (equipments.length === 0) {
            const commonEquipments = Constants.EQUIPMENT_DATA[slot].filter(e => e.rarity === 'COMMON');
            return { ...commonEquipments[Utils.randomInt(0, commonEquipments.length - 1)] };
        }
        
        return { ...equipments[Utils.randomInt(0, equipments.length - 1)] };
    }
    
    addEquipment(slot, item) {
        const newItem = {
            ...item,
            id: Date.now() + Math.random(),
            slot: slot,
            level: item.level || 1,
            maxLevel: 5
        };
        this.inventory.equipment.push(newItem);
        this.saveData();
        return newItem;
    }
    
    equipItem(slot, itemId) {
        const item = this.inventory.equipment.find(e => e.id === itemId);
        if (item && item.slot === slot) {
            this.equipment[slot] = item;
            this.saveData();
            return true;
        }
        return false;
    }
    
    unequipItem(slot) {
        this.equipment[slot] = null;
        this.saveData();
    }
    
    upgradeItem(itemId) {
        const item = this.inventory.equipment.find(e => e.id === itemId);
        if (!item || item.level >= item.maxLevel) {
            return false;
        }
        
        const cost = item.level * 50;
        if (!this.spendCurrency(cost)) {
            return false;
        }
        
        item.level++;
        
        const upgradeMultiplier = 1 + (item.level - 1) * 0.2;
        if (item.atk) item.atk = Math.floor(item.atk * upgradeMultiplier);
        if (item.def) item.def = Math.floor(item.def * upgradeMultiplier);
        if (item.hp) item.hp = Math.floor(item.hp * upgradeMultiplier);
        if (item.speed) item.speed = Math.floor(item.speed * upgradeMultiplier);
        
        this.saveData();
        
        if (this.equipment[item.slot] && this.equipment[item.slot].id === itemId) {
            this.equipment[item.slot] = item;
            this.saveData();
        }
        
        return true;
    }
    
    getSellPrice(item) {
        const basePrice = {
            'COMMON': 20,
            'GREEN': 50,
            'BLUE': 120,
            'PURPLE': 300,
            'ORANGE': 800
        };
        
        let price = basePrice[item.rarity] || 20;
        price += (item.level - 1) * Math.floor(price * 0.3);
        
        return price;
    }
    
    sellItem(itemId) {
        const itemIndex = this.inventory.equipment.findIndex(e => e.id === itemId);
        if (itemIndex === -1) {
            return false;
        }
        
        const item = this.inventory.equipment[itemIndex];
        
        for (const slot in this.equipment) {
            if (this.equipment[slot] && this.equipment[slot].id === itemId) {
                this.equipment[slot] = null;
            }
        }
        
        const sellPrice = this.getSellPrice(item);
        this.addCurrency(sellPrice);
        
        this.inventory.equipment.splice(itemIndex, 1);
        this.saveData();
        
        return {
            success: true,
            item: item,
            price: sellPrice
        };
    }
    
    sellAllUnequipped() {
        const equippedIds = new Set();
        for (const slot in this.equipment) {
            if (this.equipment[slot]) {
                equippedIds.add(this.equipment[slot].id);
            }
        }
        
        const soldItems = [];
        let totalPrice = 0;
        
        for (let i = this.inventory.equipment.length - 1; i >= 0; i--) {
            const item = this.inventory.equipment[i];
            if (!equippedIds.has(item.id)) {
                const sellPrice = this.getSellPrice(item);
                totalPrice += sellPrice;
                soldItems.push(item);
                this.inventory.equipment.splice(i, 1);
            }
        }
        
        if (soldItems.length > 0) {
            this.addCurrency(totalPrice);
            this.saveData();
        }
        
        return {
            success: true,
            count: soldItems.length,
            totalPrice: totalPrice,
            items: soldItems
        };
    }
    
    getTotalStats() {
        const stats = {
            hp: 0,
            atk: 0,
            def: 0,
            speed: 0,
            critRate: 0,
            critDmg: 0
        };
        
        for (const slot in this.equipment) {
            const item = this.equipment[slot];
            if (item) {
                if (item.hp) stats.hp += item.hp;
                if (item.atk) stats.atk += item.atk;
                if (item.def) stats.def += item.def;
                if (item.speed) stats.speed += item.speed;
                if (item.critRate) stats.critRate += item.critRate;
                if (item.critDmg) stats.critDmg += item.critDmg;
            }
        }
        
        if (this.pilot) {
            const pStats = this.getPilotTotalStats(this.pilot);
            if (pStats.hp) stats.hp += pStats.hp;
            if (pStats.atk) stats.atk += pStats.atk;
            if (pStats.def) stats.def += pStats.def;
            if (pStats.speed) stats.speed += pStats.speed;
            if (pStats.critRate) stats.critRate += pStats.critRate;
            if (pStats.critDmg) stats.critDmg += pStats.critDmg;
        }
        
        return stats;
    }
    
    applyToPlayer(player) {
        for (const slot in this.equipment) {
            const item = this.equipment[slot];
            if (item) {
                player.equipItem(slot, item);
            }
        }
        
        if (this.pilot) {
            player.setPilot(this.pilot);
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameDataManager;
}
