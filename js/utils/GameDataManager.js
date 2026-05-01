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
                pilot: this.pilot
            };
            localStorage.setItem('thunderFighterData', JSON.stringify(data));
        } catch (e) {
            console.log('Failed to save data');
        }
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
            const pStats = this.pilot.stats;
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
