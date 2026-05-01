const Constants = {
    CANVAS_WIDTH: 640,
    CANVAS_HEIGHT: 960,
    
    GAME_STATES: {
        MENU: 'menu',
        SELECT: 'select',
        PLAYING: 'playing',
        PAUSED: 'paused',
        GAMEOVER: 'gameover'
    },
    
    SHIP_TYPES: [
        {
            name: '猎鹰 I',
            color: '#00ff00',
            speed: 12,
            fireRate: 200,
            maxHp: 1,
            bulletType: 'single',
            bulletSpeed: 10,
            bulletDamage: 1,
            bulletColor: '#00ff00',
            baseStats: {
                hp: 100,
                atk: 10,
                def: 0,
                critRate: 0.05,
                critDmg: 1.5
            }
        },
        {
            name: '闪电 II',
            color: '#00aaff',
            speed: 11,
            fireRate: 180,
            maxHp: 2,
            bulletType: 'double',
            bulletSpeed: 9,
            bulletDamage: 1,
            bulletColor: '#00aaff',
            baseStats: {
                hp: 150,
                atk: 12,
                def: 3,
                critRate: 0.08,
                critDmg: 1.6
            }
        },
        {
            name: '烈焰 III',
            color: '#ff6600',
            speed: 10,
            fireRate: 160,
            maxHp: 3,
            bulletType: 'triple',
            bulletSpeed: 8,
            bulletDamage: 2,
            bulletColor: '#ff6600',
            baseStats: {
                hp: 200,
                atk: 15,
                def: 5,
                critRate: 0.1,
                critDmg: 1.8
            }
        }
    ],
    
    RARITY: {
        COMMON: { name: '普通', color: '#aaaaaa', bgColor: '#555555' },
        GREEN: { name: '精良', color: '#00ff00', bgColor: '#005500' },
        BLUE: { name: '稀有', color: '#00aaff', bgColor: '#003366' },
        PURPLE: { name: '史诗', color: '#aa00ff', bgColor: '#440066' },
        ORANGE: { name: '传说', color: '#ff6600', bgColor: '#662200' }
    },
    
    EQUIPMENT_TYPES: {
        WEAPON: { name: '武器', icon: '🔫', mainStat: 'atk' },
        ARMOR: { name: '护甲', icon: '🛡️', mainStat: 'def' },
        ENGINE: { name: '引擎', icon: '⚡', mainStat: 'speed' },
        CHIP: { name: '芯片', icon: '💎', mainStat: 'critRate' }
    },
    
    EQUIPMENT_DATA: {
        weapon: [
            { name: '激光炮', rarity: 'COMMON', atk: 5, level: 1 },
            { name: '脉冲炮', rarity: 'GREEN', atk: 10, level: 1 },
            { name: '离子炮', rarity: 'BLUE', atk: 18, level: 1 },
            { name: '等离子炮', rarity: 'PURPLE', atk: 28, level: 1 },
            { name: '量子炮', rarity: 'ORANGE', atk: 45, level: 1 }
        ],
        armor: [
            { name: '轻型护甲', rarity: 'COMMON', def: 2, hp: 20, level: 1 },
            { name: '强化护甲', rarity: 'GREEN', def: 5, hp: 40, level: 1 },
            { name: '重型护甲', rarity: 'BLUE', def: 10, hp: 70, level: 1 },
            { name: '能量护盾', rarity: 'PURPLE', def: 16, hp: 120, level: 1 },
            { name: '量子护盾', rarity: 'ORANGE', def: 25, hp: 200, level: 1 }
        ],
        engine: [
            { name: '基础引擎', rarity: 'COMMON', speed: 1, level: 1 },
            { name: '涡轮引擎', rarity: 'GREEN', speed: 2, level: 1 },
            { name: '脉冲引擎', rarity: 'BLUE', speed: 3, level: 1 },
            { name: '离子引擎', rarity: 'PURPLE', speed: 4, level: 1 },
            { name: '超光速引擎', rarity: 'ORANGE', speed: 6, level: 1 }
        ],
        chip: [
            { name: '基础芯片', rarity: 'COMMON', critRate: 0.02, atk: 2, level: 1 },
            { name: '瞄准芯片', rarity: 'GREEN', critRate: 0.05, atk: 4, level: 1 },
            { name: '精准芯片', rarity: 'BLUE', critRate: 0.08, atk: 7, level: 1 },
            { name: '致命芯片', rarity: 'PURPLE', critRate: 0.12, critDmg: 0.1, level: 1 },
            { name: '神级芯片', rarity: 'ORANGE', critRate: 0.18, critDmg: 0.25, level: 1 }
        ]
    },
    
    PILOT_RARITY: {
        R: { name: 'R', color: '#aaaaaa', bgColor: '#333333', dropRate: 0.6 },
        SR: { name: 'SR', color: '#00aaff', bgColor: '#003366', dropRate: 0.25 },
        SSR: { name: 'SSR', color: '#ff00ff', bgColor: '#660066', dropRate: 0.12 },
        UR: { name: 'UR', color: '#ff6600', bgColor: '#662200', dropRate: 0.03 }
    },
    
    PILOT_DATA: [
        { id: 1, name: '小雪', rarity: 'R', stats: { atk: 3, def: 1 }, skill: '基础训练', avatar: 'imgs/tx1.jpeg' },
        { id: 2, name: '美玲', rarity: 'R', stats: { hp: 15, speed: 0.5 }, skill: '敏捷训练', avatar: 'imgs/tx2.jpeg' },
        { id: 3, name: '小燕', rarity: 'R', stats: { critRate: 0.03, atk: 2 }, skill: '精准训练', avatar: 'imgs/tx3.jpeg' },
        { id: 4, name: '琳娜', rarity: 'SR', stats: { atk: 8, def: 3 }, skill: '火力支援', avatar: 'imgs/tx4.jpeg' },
        { id: 5, name: '艾拉', rarity: 'SR', stats: { hp: 40, def: 5 }, skill: '防御姿态', avatar: 'imgs/tx5.jpeg' },
        { id: 6, name: '菲奥娜', rarity: 'SR', stats: { critRate: 0.06, critDmg: 0.15 }, skill: '致命一击', avatar: 'imgs/tx6.jpeg' },
        { id: 7, name: '塞丽娜', rarity: 'SSR', stats: { atk: 15, critRate: 0.05 }, skill: '歼灭模式', avatar: 'imgs/tx7.jpeg' },
        { id: 8, name: '露娜', rarity: 'SSR', stats: { def: 10, hp: 60, speed: 1 }, skill: '生存本能', avatar: 'imgs/tx8.jpeg' },
        { id: 9, name: '艾琳娜', rarity: 'SSR', stats: { critRate: 0.1, critDmg: 0.25 }, skill: '暴击精通', avatar: 'imgs/tx9.jpeg' },
        { id: 10, name: '蕾娜斯', rarity: 'UR', stats: { atk: 25, critRate: 0.08, critDmg: 0.15 }, skill: '绝对火力', avatar: 'imgs/tx10.jpeg' },
        { id: 11, name: '雅典娜', rarity: 'UR', stats: { def: 18, hp: 100, speed: 2 }, skill: '战争女神', avatar: 'imgs/tx11.jpeg' },
        { id: 12, name: '阿尔忒弥斯', rarity: 'UR', stats: { critRate: 0.15, critDmg: 0.35, atk: 10 }, skill: '月神之怒', avatar: 'imgs/tx12.jpeg' }
    ],
    
    PILOT_MAX_LEVEL: 255,
    PILOT_MAX_STARS: 25,
    
    PILOT_UPGRADE_CONFIG: {
        baseCost: {
            'R': 20,
            'SR': 50,
            'SSR': 100,
            'UR': 200
        },
        costMultiplier: 1.08,
        statBonusPerLevel: 0.02,
        rarityMultiplier: {
            'R': 1.0,
            'SR': 1.2,
            'SSR': 1.5,
            'UR': 2.0
        }
    },
    
    PILOT_PROMOTE_CONFIG: {
        baseCost: {
            'R': 100,
            'SR': 300,
            'SSR': 800,
            'UR': 2000
        },
        costPerStar: 1.2,
        pilotCostPerStar: 1,
        statBonusPerStar: 0.10,
        rarityMultiplier: {
            'R': 1.0,
            'SR': 1.2,
            'SSR': 1.5,
            'UR': 2.0
        }
    },
    
    GACHA_COST: {
        single: 100,
        ten: 900
    },
    
    PLAYER_DIMENSIONS: {
        WIDTH: 32,
        HEIGHT: 40
    },
    
    ENEMY_TYPES: {
        SMALL: {
            name: 'small',
            width: 24,
            height: 24,
            hp: 15,
            speed: 1.2,
            score: 150,
            color: '#ff4444',
            fireRate: 2500,
            bulletSpeed: 3,
            bulletDamage: 8
        },
        MEDIUM: {
            name: 'medium',
            width: 32,
            height: 32,
            hp: 35,
            speed: 1.0,
            score: 400,
            color: '#ffaa00',
            fireRate: 2000,
            bulletSpeed: 4,
            bulletDamage: 12
        },
        LARGE: {
            name: 'large',
            width: 48,
            height: 48,
            hp: 80,
            speed: 0.8,
            score: 1500,
            color: '#aa00ff',
            fireRate: 1500,
            bulletSpeed: 5,
            bulletDamage: 18
        },
        MINI_BOSS: {
            name: 'miniboss',
            width: 70,
            height: 60,
            hp: 300,
            speed: 1.0,
            score: 5000,
            color: '#ff00aa',
            fireRate: 800,
            bulletSpeed: 6,
            bulletDamage: 25
        },
        BOSS: {
            name: 'boss',
            width: 100,
            height: 80,
            hp: 800,
            speed: 1.2,
            score: 15000,
            color: '#ff0066',
            fireRate: 500,
            bulletSpeed: 7,
            bulletDamage: 35
        }
    },
    
    DIFFICULTY_CONFIG: {
        wavesPerLevel: 30,
        
        normalEnemyScaling: {
            hp: { levelMultiplier: 0.40, waveMultiplier: 0.06 },
            bulletDamage: { levelMultiplier: 0.25, waveMultiplier: 0.04 },
            speed: { levelMultiplier: 0.10, waveMultiplier: 0.02 },
            score: { levelMultiplier: 0.50, waveMultiplier: 0.08 }
        },
        
        bossScaling: {
            hp: { levelMultiplier: 0.60, waveMultiplier: 0.10 },
            bulletDamage: { levelMultiplier: 0.40, waveMultiplier: 0.06 },
            speed: { levelMultiplier: 0.15, waveMultiplier: 0.03 },
            score: { levelMultiplier: 0.80, waveMultiplier: 0.12 }
        }
    },
    
    POWERUP_TYPES: {
        LIFE: {
            name: 'life',
            color: '#ff0000',
            symbol: '❤',
            duration: 0
        },
        WEAPON: {
            name: 'weapon',
            color: '#ffff00',
            symbol: 'P',
            duration: 0
        },
        SHIELD: {
            name: 'shield',
            color: '#00ffff',
            symbol: 'S',
            duration: 8000
        },
        BOMB: {
            name: 'bomb',
            color: '#ff00ff',
            symbol: 'B',
            duration: 0
        },
        SCORE: {
            name: 'score',
            color: '#00ff00',
            symbol: '$',
            duration: 0
        },
        RAGE: {
            name: 'rage',
            color: '#ff6600',
            symbol: '火',
            duration: 10000
        },
        WINGMAN: {
            name: 'wingman',
            color: '#66ff00',
            symbol: '僚',
            duration: 0
        },
        MAGNET: {
            name: 'magnet',
            color: '#ff00aa',
            symbol: '磁',
            duration: 8000
        },
        EQUIPMENT_BOX: {
            name: 'equipmentBox',
            color: '#ffaa00',
            symbol: '箱',
            duration: 0
        }
    },
    
    EQUIPMENT_DROP_CONFIG: {
        SMALL: {
            dropChance: 0.08,
            rarities: {
                COMMON: 0.85,
                GREEN: 0.15,
                BLUE: 0,
                PURPLE: 0,
                ORANGE: 0
            }
        },
        MEDIUM: {
            dropChance: 0.12,
            rarities: {
                COMMON: 0.5,
                GREEN: 0.35,
                BLUE: 0.15,
                PURPLE: 0,
                ORANGE: 0
            }
        },
        LARGE: {
            dropChance: 0.2,
            rarities: {
                COMMON: 0.25,
                GREEN: 0.4,
                BLUE: 0.25,
                PURPLE: 0.1,
                ORANGE: 0
            }
        },
        MINI_BOSS: {
            dropChance: 1,
            rarities: {
                COMMON: 0,
                GREEN: 0.15,
                BLUE: 0.45,
                PURPLE: 0.35,
                ORANGE: 0.05
            },
            dropCount: [1, 2]
        },
        BOSS: {
            dropChance: 1,
            rarities: {
                COMMON: 0,
                GREEN: 0,
                BLUE: 0.1,
                PURPLE: 0.6,
                ORANGE: 0.3
            },
            dropCount: [2, 3]
        }
    },
    
    WAVE_REWARD_CONFIG: {
        everyNthWave: 5,
        reward: {
            type: 'equipmentBox',
            count: 1,
            guaranteedRarity: 'BLUE'
        }
    },
    
    WEAPON_LEVELS: [
        { name: 'LV.1', fireRate: 250, bulletCount: 1, bulletSpacing: 0 },
        { name: 'LV.2', fireRate: 235, bulletCount: 1, bulletSpacing: 0 },
        { name: 'LV.3', fireRate: 220, bulletCount: 1, bulletSpacing: 0 },
        { name: 'LV.4', fireRate: 210, bulletCount: 1, bulletSpacing: 0 },
        { name: 'LV.5', fireRate: 200, bulletCount: 1, bulletSpacing: 0 },
        { name: 'LV.6', fireRate: 190, bulletCount: 2, bulletSpacing: 18 },
        { name: 'LV.7', fireRate: 180, bulletCount: 2, bulletSpacing: 18 },
        { name: 'LV.8', fireRate: 170, bulletCount: 2, bulletSpacing: 20 },
        { name: 'LV.9', fireRate: 165, bulletCount: 2, bulletSpacing: 20 },
        { name: 'LV.10', fireRate: 160, bulletCount: 2, bulletSpacing: 22 },
        { name: 'LV.11', fireRate: 155, bulletCount: 3, bulletSpacing: 20 },
        { name: 'LV.12', fireRate: 150, bulletCount: 3, bulletSpacing: 20 },
        { name: 'LV.13', fireRate: 145, bulletCount: 3, bulletSpacing: 22 },
        { name: 'LV.14', fireRate: 140, bulletCount: 3, bulletSpacing: 22 },
        { name: 'LV.15', fireRate: 135, bulletCount: 3, bulletSpacing: 24 },
        { name: 'LV.16', fireRate: 130, bulletCount: 4, bulletSpacing: 18 },
        { name: 'LV.17', fireRate: 125, bulletCount: 4, bulletSpacing: 18 },
        { name: 'LV.18', fireRate: 120, bulletCount: 4, bulletSpacing: 20 },
        { name: 'LV.19', fireRate: 115, bulletCount: 4, bulletSpacing: 20 },
        { name: 'LV.20', fireRate: 110, bulletCount: 4, bulletSpacing: 22 },
        { name: 'LV.21', fireRate: 105, bulletCount: 5, bulletSpacing: 18 },
        { name: 'LV.22', fireRate: 100, bulletCount: 5, bulletSpacing: 18 },
        { name: 'LV.23', fireRate: 95, bulletCount: 5, bulletSpacing: 20 },
        { name: 'LV.24', fireRate: 90, bulletCount: 5, bulletSpacing: 20 },
        { name: 'LV.25', fireRate: 80, bulletCount: 5, bulletSpacing: 22 }
    ],
    
    WAVE_CONFIG: [
        { enemies: [{ type: 'SMALL', count: 5 }], delay: 1000 },
        { enemies: [{ type: 'SMALL', count: 8 }], delay: 800 },
        { enemies: [{ type: 'SMALL', count: 6 }, { type: 'MEDIUM', count: 2 }], delay: 900 },
        { enemies: [{ type: 'MEDIUM', count: 5 }], delay: 1000 },
        { enemies: [{ type: 'MEDIUM', count: 5 }, { type: 'LARGE', count: 1 }], delay: 1000 },
        { enemies: [{ type: 'SMALL', count: 10 }, { type: 'MEDIUM', count: 3 }], delay: 700 },
        { enemies: [{ type: 'MEDIUM', count: 6 }, { type: 'LARGE', count: 2 }], delay: 900 },
        { enemies: [{ type: 'LARGE', count: 3 }], delay: 1100 },
        { enemies: [{ type: 'MINI_BOSS', count: 1 }], delay: 0 },
        { enemies: [{ type: 'SMALL', count: 12 }, { type: 'MEDIUM', count: 4 }], delay: 650 },
        { enemies: [{ type: 'MEDIUM', count: 8 }], delay: 800 },
        { enemies: [{ type: 'MEDIUM', count: 6 }, { type: 'LARGE', count: 3 }], delay: 800 },
        { enemies: [{ type: 'LARGE', count: 4 }], delay: 1000 },
        { enemies: [{ type: 'SMALL', count: 15 }, { type: 'MEDIUM', count: 5 }], delay: 600 },
        { enemies: [{ type: 'MEDIUM', count: 8 }, { type: 'LARGE', count: 3 }], delay: 750 },
        { enemies: [{ type: 'LARGE', count: 5 }], delay: 900 },
        { enemies: [{ type: 'MEDIUM', count: 10 }, { type: 'LARGE', count: 4 }], delay: 700 },
        { enemies: [{ type: 'MINI_BOSS', count: 1 }], delay: 0 },
        { enemies: [{ type: 'SMALL', count: 18 }, { type: 'MEDIUM', count: 6 }], delay: 550 },
        { enemies: [{ type: 'MEDIUM', count: 10 }], delay: 700 },
        { enemies: [{ type: 'MEDIUM', count: 8 }, { type: 'LARGE', count: 4 }], delay: 700 },
        { enemies: [{ type: 'LARGE', count: 6 }], delay: 850 },
        { enemies: [{ type: 'SMALL', count: 20 }, { type: 'MEDIUM', count: 8 }], delay: 500 },
        { enemies: [{ type: 'MEDIUM', count: 10 }, { type: 'LARGE', count: 5 }], delay: 650 },
        { enemies: [{ type: 'LARGE', count: 7 }], delay: 800 },
        { enemies: [{ type: 'MEDIUM', count: 12 }, { type: 'LARGE', count: 6 }], delay: 600 },
        { enemies: [{ type: 'MINI_BOSS', count: 1 }], delay: 0 },
        { enemies: [{ type: 'LARGE', count: 8 }], delay: 700 },
        { enemies: [{ type: 'MEDIUM', count: 15 }, { type: 'LARGE', count: 8 }], delay: 500 },
        { enemies: [{ type: 'BOSS', count: 1 }], delay: 0 }
    ],
    
    PLAYER_START_X: 320,
    PLAYER_START_Y: 850,
    PLAYER_INITIAL_LIVES: 3,
    PLAYER_INITIAL_BOMBS: 3,
    PLAYER_MAX_WEAPON_LEVEL: 25,
    
    STAR_COUNT: 150,
    STAR_SPEED_MIN: 1,
    STAR_SPEED_MAX: 4,
    
    COMBO_TIMEOUT: 2000,
    
    KEYS: {
        UP: ['ArrowUp', 'KeyW'],
        DOWN: ['ArrowDown', 'KeyS'],
        LEFT: ['ArrowLeft', 'KeyA'],
        RIGHT: ['ArrowRight', 'KeyD'],
        SHOOT: ['Space'],
        BOMB: ['KeyB'],
        PAUSE: ['KeyP', 'Escape']
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Constants;
}
